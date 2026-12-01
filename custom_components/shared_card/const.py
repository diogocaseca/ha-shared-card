"""Constants for Shared Card."""

from __future__ import annotations

DOMAIN = "shared_card"

STORAGE_KEY = DOMAIN
STORAGE_VERSION = 1

# Frontend
STATIC_URL = "/shared_card_static"
FRONTEND_FILE = "shared-card.js"
PANEL_URL_PATH = "shared-card"
PANEL_COMPONENT = "shared-card-panel"
PANEL_TITLE = "Shared Card"
PANEL_ICON = "mdi:card-multiple-outline"

# The custom card type users put in their dashboards
CARD_TYPE = "custom:shared-card"
