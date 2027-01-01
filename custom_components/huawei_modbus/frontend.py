"""Serve the Huawei Modbus card and tell it which of this integration's sensors to show."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import json
import logging
import zlib

import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.loader import async_get_integration

from .const import CONF_FAST_INTERVAL, CONF_LANGUAGE, DEFAULT_LANGUAGE, CONF_TIME_ZONE, CONF_HAS_EMMA, CONF_PV_STRINGS, CONF_TOWERS, DEFAULT_FAST_INTERVAL, DOMAIN

_LOGGER = logging.getLogger(__name__)

URL_BASE = f"/{DOMAIN}_static"
CARD_FILE = "huawei-modbus-card.js"
STATS_FILE = "huawei-modbus-stats-card.js"
SIDEBAR_FILE = "huawei-modbus-sidebar.js"
FRONTEND_DIR = Path(__file__).parent / "frontend"

# The page in the sidebar. The address is also what huawei-modbus-sidebar.js looks for to make the entry blink.
PANEL_PATH = "huawei-modbus"
PANEL_ELEMENT = "huawei-modbus-panel"  # defined in huawei-modbus-stats-card.js
PANEL_ICON = "mdi:solar-power-variant"
DATA_PANEL = f"{DOMAIN}_panel"  # set while the sidebar page is ours

# Which register (first one that exists wins) feeds each part of the card.
ROLE_KEYS: dict[str, tuple[str, ...]] = {
    "solar": ("emma_solar_power", "inverter_dc_power"),
    "house": ("emma_house_power",),
    "grid": ("emma_grid_power",),
    "battery": ("emma_battery_power", "battery_power"),
    "soc": ("emma_battery_soc", "battery_soc"),
    "inverter": ("inverter_ac_power",),
    "pv_total": ("inverter_energy_total", "emma_solar_energy_total"),
    "pv_today": ("inverter_energy_today", "emma_solar_energy_today"),
    "import_today": ("emma_grid_import_today",),
    "export_today": ("emma_grid_export_today",),
}

CARD_DEFAULTS: dict[str, Any] = {
    "max_power_w": 10000,
    "deadband_w": 30,
    "language": "en",
    "invert_grid": False,
    "invert_battery": False,
    "co2_kg_per_kwh": 0.475,
    "coal_kg_per_kwh": 0.4,
    "co2_kg_per_tree_year": 18.3,
    "gas_m3_per_kwh": 0.19,
    "oil_l_per_kwh": 0.25,
}


def _stamps(version: str) -> dict[str, str]:
    """Cache-busting stamp of each card file: the version plus a checksum of the file.

    Reads the files, so it must run in an executor, never on the event loop.
    (The modification time is not used: it can stay the same when files are copied over a network share.)
    """
    stamps: dict[str, str] = {}
    for name in (CARD_FILE, STATS_FILE, SIDEBAR_FILE):
        try:
            stamps[name] = f"{version}-{zlib.crc32((FRONTEND_DIR / name).read_bytes()):08x}"
        except OSError:
            stamps[name] = version
    return stamps


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Serve the card and its pictures, load the card in the browser, add the websocket command."""
    version = (await async_get_integration(hass, DOMAIN)).version
    await hass.http.async_register_static_paths([StaticPathConfig(URL_BASE, str(FRONTEND_DIR), False)])
    # A checksum of each file is part of its URL, so a changed card is always fetched again (no stale browser cache).
    stamps = await hass.async_add_executor_job(_stamps, version)
    for name in (CARD_FILE, STATS_FILE, SIDEBAR_FILE):
        add_extra_js_url(hass, f"{URL_BASE}/{name}?v={stamps[name]}")
    websocket_api.async_register_command(hass, websocket_get_config)
    websocket_api.async_register_command(hass, websocket_alarm_log)


async def async_register_panel(hass: HomeAssistant) -> None:
    """Add "Huawei Modbus" to the sidebar: a page that shows the statistics card.

    An address that is already taken (for example a dashboard the user made by hand) is left alone.
    """
    if hass.data.get(DATA_PANEL):
        return
    version = (await async_get_integration(hass, DOMAIN)).version
    stamps = await hass.async_add_executor_job(_stamps, version)
    try:
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_PATH,
            webcomponent_name=PANEL_ELEMENT,
            sidebar_title="Huawei Modbus",
            sidebar_icon=PANEL_ICON,
            module_url=f"{URL_BASE}/{STATS_FILE}?v={stamps[STATS_FILE]}",
            require_admin=False,
        )
    except ValueError:
        _LOGGER.info("The address /%s is already in use, so no sidebar page was added (the card can still be used in a dashboard)", PANEL_PATH)
        return
    hass.data[DATA_PANEL] = True


@callback
def async_remove_panel(hass: HomeAssistant) -> None:
    """Take the sidebar page away again - only if it is ours."""
    if hass.data.pop(DATA_PANEL, False):
        frontend.async_remove_panel(hass, PANEL_PATH, warn_if_unknown=False)


def resolve_entities(hass: HomeAssistant, entry) -> dict[str, str]:
    """entity_id of the sensor behind each part of the card (parts without a sensor are left out)."""
    registry = er.async_get(hass)
    found: dict[str, str] = {}
    for role, keys in ROLE_KEYS.items():
        for key in keys:
            entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}")
            reg_entry = registry.async_get(entity_id) if entity_id else None
            if reg_entry and not reg_entry.disabled:
                found[role] = entity_id
                break
    return found


def resolve_all(hass: HomeAssistant, entry) -> dict[str, str]:
    """entity_id of every enabled sensor of this entry, by register key (the statistics card looks them up)."""
    registry = er.async_get(hass)
    prefix = f"{entry.entry_id}_"
    return {
        reg_entry.unique_id[len(prefix):]: reg_entry.entity_id
        for reg_entry in er.async_entries_for_config_entry(registry, entry.entry_id)
        if reg_entry.domain == "sensor" and reg_entry.unique_id.startswith(prefix) and not reg_entry.disabled
    }



def _entity_texts(language: str) -> tuple[dict[str, str], dict[str, dict[str, str]]]:
    """Entity names and state texts by register key in the given language (falls back to English)."""
    folder = Path(__file__).parent / "translations"
    path = folder / f"{language}.json"
    if not path.is_file():
        path = folder / "en.json"
    try:
        entities = json.loads(path.read_text(encoding="utf-8")).get("entity", {})
    except (OSError, ValueError):
        return {}, {}
    names: dict[str, str] = {}
    states: dict[str, dict[str, str]] = {}
    for platform in entities.values():
        for key, item in platform.items():
            if "name" in item:
                names[key] = item["name"]
            if item.get("state"):
                states[key] = item["state"]
    return names, states

@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/config", vol.Optional("language"): str})
@websocket_api.async_response
async def websocket_get_config(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entries = [e for e in hass.config_entries.async_entries(DOMAIN) if e.state is ConfigEntryState.LOADED]
    if not entries:
        connection.send_error(msg["id"], "not_configured", "Huawei Modbus is not set up")
        return
    entry = entries[0]
    settings: dict[str, Any] = dict(CARD_DEFAULTS)
    data = getattr(getattr(entry, "runtime_data", None), "coordinator", None)
    values = (data.data or {}) if data else {}
    rated = values.get("emma_inverter_rated_power") or values.get("inverter_rated_power")
    if rated:
        settings["max_power_w"] = rated
    settings["entities"] = resolve_entities(hass, entry)
    settings["keys"] = resolve_all(hass, entry)
    conf = {**entry.data, **entry.options}
    settings["topology"] = {
        "has_emma": conf.get(CONF_HAS_EMMA, True),
        "pv_strings": int(conf.get(CONF_PV_STRINGS, 2)),
        "towers": {str(t): int(m) for t, m in conf.get(CONF_TOWERS, {}).items()},
    }
    settings["fast_interval"] = int(conf.get(CONF_FAST_INTERVAL, DEFAULT_FAST_INTERVAL))
    settings["time_zone"] = (conf.get(CONF_TIME_ZONE) or "").strip() or hass.config.time_zone
    settings["title"] = entry.title
    chosen = conf.get(CONF_LANGUAGE, DEFAULT_LANGUAGE)
    forced = chosen in ("en", "da")  # set in the integration options; "auto" follows the Home Assistant user language
    language = chosen if forced else str(msg.get("language") or "en")[:2].lower()
    names, states = await hass.async_add_executor_job(_entity_texts, language)
    regs = getattr(getattr(entries[0], "runtime_data", None), "registers", None) or []
    by_key = {r["key"]: r for r in regs}  # texts are filed under the translation key; the card asks by register key
    names = {k: names[r["tkey"]].replace("{index}", str(r.get("index", ""))) for k, r in by_key.items() if r["tkey"] in names}
    states = {k: states[r["tkey"]] for k, r in by_key.items() if r["tkey"] in states}
    settings.update({"names": names, "states": states, "language": language, "forced": forced})
    connection.send_result(msg["id"], settings)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/alarm_log"})
@callback
def websocket_alarm_log(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Alarm history, newest first (time stamps in epoch seconds)."""
    for entry in hass.config_entries.async_entries(DOMAIN):
        data = getattr(entry, "runtime_data", None)
        if entry.state is ConfigEntryState.LOADED and data is not None and data.alarms is not None:
            connection.send_result(msg["id"], {"events": data.alarms.events(), "signals": data.alarms.signals()})
            return
    connection.send_result(msg["id"], {"events": [], "signals": []})
