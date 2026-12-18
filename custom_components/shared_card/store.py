"""Persistent storage for shared card definitions."""

from __future__ import annotations

from collections.abc import Callable
import json
import logging
from typing import Any

import yaml

from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util, slugify

from .const import CARD_TYPE, STORAGE_KEY, STORAGE_VERSION

_LOGGER = logging.getLogger(__name__)

type CardListener = Callable[[str, dict[str, Any]], None]


class SharedCardError(HomeAssistantError):
    """Error raised for invalid shared card operations."""

    def __init__(
        self, code: str, message: str, mark: dict[str, int] | None = None
    ) -> None:
        super().__init__(message)
        self.code = code
        # Where a YAML syntax error is, as 0-based line/column of the original text.
        self.mark = mark


def _dedent(text: str) -> tuple[str, int]:
    """Remove the common leading indentation (code copied from a dashboard).

    Returns the dedented text and how many columns were cut from each line.
    """
    lines = text.expandtabs(2).splitlines()
    indents = [len(line) - len(line.lstrip()) for line in lines if line.strip()]
    cut = min(indents, default=0)
    return "\n".join(line[cut:] for line in lines), cut


def yaml_to_config(text: str) -> dict[str, Any]:
    """Parse a YAML (or JSON) string into a plain card config dict.

    Tolerates code pasted straight from a dashboard: indented blocks and a
    single list item (``- type: ...``) are accepted.
    """
    try:
        # Plain safe loader: card configs need no HA tags, and HA's loader logs
        # every syntax error (noisy while the preview parses as you type).
        dedented, cut = _dedent(text)
        parsed = yaml.safe_load(dedented)
    except yaml.YAMLError as err:
        mark = getattr(err, "problem_mark", None) or getattr(err, "context_mark", None)
        raise SharedCardError(
            "invalid_yaml",
            str(err),
            {"line": mark.line, "column": mark.column + cut} if mark else None,
        ) from err
    if isinstance(parsed, list):
        if len(parsed) == 1 and isinstance(parsed[0], dict):
            parsed = parsed[0]
        else:
            raise SharedCardError(
                "invalid_config",
                "Cole um card só. Para vários, use um 'vertical-stack' ou 'grid' "
                "com eles em 'cards:'.",
            )
    if not isinstance(parsed, dict):
        raise SharedCardError(
            "invalid_config", "A configuração do card deve ser um objeto YAML (mapa)."
        )
    # Round-trip through JSON to drop the YAML loader's node subclasses.
    return json.loads(json.dumps(parsed))


class _IndentedDumper(yaml.SafeDumper):
    """Indent list items under their key, like the Home Assistant frontend's editors.

    PyYAML (and HA's own dumper) writes ``key:\n- item``; HA's YAML editors show
    ``key:\n  - item``, which is easier to read.
    """

    def increase_indent(self, flow: bool = False, indentless: bool = False) -> None:
        return super().increase_indent(flow, False)


def config_to_yaml(config: dict[str, Any]) -> str:
    """Dump a card config to YAML."""
    return yaml.dump(
        config,
        Dumper=_IndentedDumper,
        default_flow_style=False,
        allow_unicode=True,
        sort_keys=False,
    )


def _replace_ref(value: Any, old_id: str, new_id: str) -> Any:
    """Return a copy of value with shared-card references to old_id pointing to new_id."""
    if isinstance(value, list):
        return [_replace_ref(v, old_id, new_id) for v in value]
    if isinstance(value, dict):
        out = {k: _replace_ref(v, old_id, new_id) for k, v in value.items()}
        if out.get("type") == CARD_TYPE and out.get("card_id") == old_id:
            out["card_id"] = new_id
        return out
    return value


def validate_config(card_id: str | None, config: Any) -> dict[str, Any]:
    """Validate a card config and return it."""
    if not isinstance(config, dict):
        raise SharedCardError("invalid_config", "A configuração deve ser um objeto.")
    card_type = config.get("type")
    if not isinstance(card_type, str) or not card_type:
        raise SharedCardError(
            "invalid_config", "A configuração do card precisa de uma chave 'type'."
        )
    if card_id and card_type == CARD_TYPE and config.get("card_id") == card_id:
        raise SharedCardError(
            "invalid_config", "Um shared card não pode referenciar a si mesmo."
        )
    return config


class SharedCardManager:
    """Keeps shared card definitions and notifies listeners on change."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._cards: dict[str, dict[str, Any]] = {}
        self._listeners: set[CardListener] = set()

    async def async_load(self) -> None:
        """Load cards from storage."""
        data = await self._store.async_load()
        if data and isinstance(data.get("cards"), dict):
            self._cards = data["cards"]
        _LOGGER.debug("Loaded %d shared cards", len(self._cards))

    @callback
    def _async_save(self) -> None:
        self._store.async_delay_save(lambda: {"cards": self._cards}, 1)

    @callback
    def async_add_listener(self, listener: CardListener) -> Callable[[], None]:
        """Register a change listener; returns an unsubscribe callable."""
        self._listeners.add(listener)

        @callback
        def remove() -> None:
            self._listeners.discard(listener)

        return remove

    @callback
    def _notify(self, action: str, card: dict[str, Any]) -> None:
        for listener in list(self._listeners):
            try:
                listener(action, card)
            except Exception:  # noqa: BLE001
                _LOGGER.exception("Error in shared cards listener")

    @staticmethod
    def serialize(card: dict[str, Any]) -> dict[str, Any]:
        """Return the representation sent to the frontend."""
        return {**card, "yaml": config_to_yaml(card["config"])}

    @callback
    def async_list(self) -> list[dict[str, Any]]:
        """Return all cards sorted by name."""
        return [
            self.serialize(card)
            for card in sorted(self._cards.values(), key=lambda c: c["name"].lower())
        ]

    def get(self, card_id: str) -> dict[str, Any]:
        """Return a card or raise."""
        if card_id not in self._cards:
            raise SharedCardError("not_found", f"Card '{card_id}' não encontrado.")
        return self._cards[card_id]

    def _unique_id(self, base: str) -> str:
        base = slugify(base) or "card"
        candidate, index = base, 2
        while candidate in self._cards:
            candidate = f"{base}_{index}"
            index += 1
        return candidate

    def _check_new_id(self, card_id: str) -> None:
        if slugify(card_id) != card_id:
            raise SharedCardError(
                "invalid_id",
                "O ID só pode conter letras minúsculas, números e '_'.",
            )
        if card_id in self._cards:
            raise SharedCardError("id_exists", f"Já existe um card '{card_id}'.")

    @callback
    def async_create(
        self, name: str, config: dict[str, Any], card_id: str | None = None
    ) -> dict[str, Any]:
        """Create a new shared card."""
        name = name.strip()
        if not name:
            raise SharedCardError("invalid_name", "O nome não pode ficar vazio.")
        if card_id:
            self._check_new_id(card_id)
        else:
            card_id = self._unique_id(name)
        validate_config(card_id, config)
        now = dt_util.utcnow().isoformat()
        card = {
            "id": card_id,
            "name": name,
            "config": config,
            "created_at": now,
            "updated_at": now,
        }
        self._cards[card_id] = card
        self._async_save()
        serialized = self.serialize(card)
        self._notify("created", serialized)
        return serialized

    @callback
    def async_update(
        self,
        card_id: str,
        name: str | None = None,
        config: dict[str, Any] | None = None,
        new_card_id: str | None = None,
    ) -> dict[str, Any]:
        """Update a shared card's name, config and/or ID."""
        card = dict(self.get(card_id))
        if new_card_id and new_card_id != card_id:
            self._check_new_id(new_card_id)
            if config is None:
                config = card["config"]
        else:
            new_card_id = None
        if name is not None:
            name = name.strip()
            if not name:
                raise SharedCardError("invalid_name", "O nome não pode ficar vazio.")
            card["name"] = name
        target_id = new_card_id or card_id
        if config is not None:
            card["config"] = validate_config(target_id, config)
        card["updated_at"] = dt_util.utcnow().isoformat()
        if new_card_id is None:
            self._cards[card_id] = card
            self._async_save()
            serialized = self.serialize(card)
            self._notify("updated", serialized)
            return serialized

        # Rename: move the card and point nested references to the new ID.
        card["id"] = new_card_id
        card["config"] = _replace_ref(card["config"], card_id, new_card_id)
        del self._cards[card_id]
        self._cards[new_card_id] = card
        changed = []
        for other_id, other in list(self._cards.items()):
            if other_id == new_card_id:
                continue
            new_config = _replace_ref(other["config"], card_id, new_card_id)
            if new_config != other["config"]:
                self._cards[other_id] = {**other, "config": new_config}
                changed.append(other_id)
        self._async_save()
        serialized = self.serialize(card)
        self._notify("deleted", {"id": card_id})
        self._notify("created", serialized)
        for other_id in changed:
            self._notify("updated", self.serialize(self._cards[other_id]))
        return serialized

    @callback
    def async_delete(self, card_id: str) -> None:
        """Delete a shared card."""
        card = self.get(card_id)
        del self._cards[card_id]
        self._async_save()
        self._notify("deleted", {"id": card["id"]})
