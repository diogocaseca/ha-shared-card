"""Constants for Shared Cards."""

from __future__ import annotations

DOMAIN = "shared_cards"

STORAGE_KEY = DOMAIN
STORAGE_VERSION = 1

# Frontend
STATIC_URL = "/shared_cards_static"
FRONTEND_FILE = "shared-cards.js"
PANEL_URL_PATH = "shared-cards"
PANEL_COMPONENT = "shared-cards-panel"
PANEL_TITLE = "Shared Cards"
PANEL_ICON = "mdi:card-multiple-outline"

# The custom card type users put in their dashboards
CARD_TYPE = "custom:shared-card"
