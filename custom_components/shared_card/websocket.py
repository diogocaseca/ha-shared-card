"""WebSocket API for Shared Card."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .store import (
    SharedCardError,
    SharedCardManager,
    config_to_yaml,
    yaml_to_config,
)

WS_PREFIX = DOMAIN


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    """Register WebSocket commands (once per HA run)."""
    for command in (
        ws_list,
        ws_subscribe,
        ws_create,
        ws_update,
        ws_delete,
        ws_parse_yaml,
        ws_dump_yaml,
    ):
        websocket_api.async_register_command(hass, command)


def _manager(hass: HomeAssistant) -> SharedCardManager | None:
    return hass.data.get(DOMAIN)


def _not_loaded(connection: websocket_api.ActiveConnection, msg_id: int) -> None:
    connection.send_error(
        msg_id, "not_loaded", "A integração Shared Card não está configurada."
    )


def _config_from_msg(msg: dict[str, Any]) -> dict[str, Any] | None:
    if "yaml" in msg:
        return yaml_to_config(msg["yaml"])
    return msg.get("config")


@websocket_api.websocket_command({vol.Required("type"): f"{WS_PREFIX}/list"})
@callback
def ws_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """List all shared cards."""
    if (manager := _manager(hass)) is None:
        return _not_loaded(connection, msg["id"])
    connection.send_result(msg["id"], {"cards": manager.async_list()})


@websocket_api.websocket_command({vol.Required("type"): f"{WS_PREFIX}/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Subscribe to shared card changes. Sends the full list first."""
    if (manager := _manager(hass)) is None:
        return _not_loaded(connection, msg["id"])

    @callback
    def forward(action: str, card: dict[str, Any]) -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"action": action, "card": card})
        )

    connection.subscriptions[msg["id"]] = manager.async_add_listener(forward)
    connection.send_result(msg["id"])
    connection.send_message(
        websocket_api.event_message(
            msg["id"], {"action": "init", "cards": manager.async_list()}
        )
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{WS_PREFIX}/create",
        vol.Required("name"): str,
        vol.Optional("card_id"): str,
        vol.Exclusive("yaml", "config"): str,
        vol.Exclusive("config", "config"): dict,
    }
)
@websocket_api.require_admin
@callback
def ws_create(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Create a shared card."""
    if (manager := _manager(hass)) is None:
        return _not_loaded(connection, msg["id"])
    try:
        config = _config_from_msg(msg)
        if config is None:
            raise SharedCardError("invalid_config", "Informe 'yaml' ou 'config'.")
        card = manager.async_create(msg["name"], config, msg.get("card_id") or None)
    except SharedCardError as err:
        return connection.send_error(msg["id"], err.code, str(err))
    connection.send_result(msg["id"], card)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{WS_PREFIX}/update",
        vol.Required("card_id"): str,
        vol.Optional("new_card_id"): str,
        vol.Optional("name"): str,
        vol.Exclusive("yaml", "config"): str,
        vol.Exclusive("config", "config"): dict,
    }
)
@websocket_api.require_admin
@callback
def ws_update(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Update a shared card."""
    if (manager := _manager(hass)) is None:
        return _not_loaded(connection, msg["id"])
    try:
        card = manager.async_update(
            msg["card_id"],
            name=msg.get("name"),
            config=_config_from_msg(msg),
            new_card_id=msg.get("new_card_id") or None,
        )
    except SharedCardError as err:
        return connection.send_error(msg["id"], err.code, str(err))
    connection.send_result(msg["id"], card)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{WS_PREFIX}/delete", vol.Required("card_id"): str}
)
@websocket_api.require_admin
@callback
def ws_delete(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Delete a shared card."""
    if (manager := _manager(hass)) is None:
        return _not_loaded(connection, msg["id"])
    try:
        manager.async_delete(msg["card_id"])
    except SharedCardError as err:
        return connection.send_error(msg["id"], err.code, str(err))
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{WS_PREFIX}/parse_yaml",
        vol.Required("yaml"): str,
        # With details, errors come back as a result with their position.
        vol.Optional("details", default=False): bool,
    }
)
@callback
def ws_parse_yaml(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Parse YAML into a config object (used for live previews)."""
    try:
        config = yaml_to_config(msg["yaml"])
    except SharedCardError as err:
        if not msg["details"]:
            return connection.send_error(msg["id"], err.code, str(err))
        return connection.send_result(
            msg["id"],
            {
                "config": None,
                "error": {"code": err.code, "message": str(err), "mark": err.mark},
            },
        )
    connection.send_result(msg["id"], {"config": config})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{WS_PREFIX}/dump_yaml", vol.Required("config"): dict}
)
@callback
def ws_dump_yaml(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Turn a config object into YAML (used when switching from the visual editor)."""
    connection.send_result(msg["id"], {"yaml": config_to_yaml(msg["config"])})
