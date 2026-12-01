"""Shared Cards: define a dashboard card once, use it in any dashboard."""

from __future__ import annotations

import json
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import (
    DOMAIN,
    FRONTEND_FILE,
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL_PATH,
    STATIC_URL,
)
from .store import SharedCardsManager
from .websocket import async_register_websocket_commands

_LOGGER = logging.getLogger(__name__)

FRONTEND_DIR = Path(__file__).parent / "frontend"
_DATA_STATIC_REGISTERED = f"{DOMAIN}_static_registered"
_DATA_WS_REGISTERED = f"{DOMAIN}_ws_registered"


def _read_version() -> str:
    manifest = Path(__file__).parent / "manifest.json"
    return json.loads(manifest.read_text(encoding="utf-8"))["version"]


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Shared Cards from a config entry."""
    manager = SharedCardsManager(hass)
    await manager.async_load()
    hass.data[DOMAIN] = manager

    # Static path + WebSocket commands can't be unregistered, so do them once.
    if not hass.data.get(_DATA_STATIC_REGISTERED):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), False)]
        )
        hass.data[_DATA_STATIC_REGISTERED] = True
    if not hass.data.get(_DATA_WS_REGISTERED):
        async_register_websocket_commands(hass)
        hass.data[_DATA_WS_REGISTERED] = True

    version = await hass.async_add_executor_job(_read_version)
    module_url = f"{STATIC_URL}/{FRONTEND_FILE}?v={version}"
    hass.data[f"{DOMAIN}_module_url"] = module_url

    # Load the card in every frontend so it works in any dashboard.
    frontend.add_extra_js_url(hass, module_url)

    # Sidebar panel to manage the cards (admins only).
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_COMPONENT,
        frontend_url_path=PANEL_URL_PATH,
        module_url=module_url,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        require_admin=True,
        config={},
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    frontend.async_remove_panel(hass, PANEL_URL_PATH)
    if module_url := hass.data.pop(f"{DOMAIN}_module_url", None):
        frontend.remove_extra_js_url(hass, module_url)
    hass.data.pop(DOMAIN, None)
    return True
