"""Huawei Modbus: local Modbus TCP integration for Huawei EMMA, SUN2000 inverters and LUNA2000-S0 batteries."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT, Platform
from homeassistant.core import HomeAssistant
from datetime import timedelta

from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_EMMA_UNIT,
    CONF_FAST_INTERVAL,
    CONF_HAS_EMMA,
    CONF_INVERTER_UNIT,
    CONF_PV_STRINGS,
    CONF_TOWERS,
    DEFAULT_EMMA_UNIT,
    DEFAULT_FAST_INTERVAL,
    DEFAULT_INVERTER_UNIT,
    DEFAULT_PORT,
    DOMAIN,
)
from .alarms import AlarmLog
from .coordinator import HuaweiCoordinator
from .frontend import async_register_panel, async_remove_panel
from .services import async_register_services
from .modbus import ModbusTcpClient
from .notifier import AlarmNotifier
from .registers import build_registers, device_tree, plan_blocks

PLATFORMS = [Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


@dataclass
class HuaweiData:
    client: ModbusTcpClient
    coordinator: HuaweiCoordinator
    topology: dict
    registers: list[dict]
    alarms: AlarmLog | None = None


type HuaweiConfigEntry = ConfigEntry[HuaweiData]


def topology_from_entry(entry: ConfigEntry) -> dict:
    conf = {**entry.data, **entry.options}
    return {
        "has_emma": conf.get(CONF_HAS_EMMA, True),
        "pv_strings": conf.get(CONF_PV_STRINGS, 2),
        "towers": {int(t): int(m) for t, m in conf.get(CONF_TOWERS, {}).items()},
    }


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the services once, for the whole Home Assistant run."""
    async_register_services(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: HuaweiConfigEntry) -> bool:
    conf = {**entry.data, **entry.options}
    topology = topology_from_entry(entry)
    regs = build_registers(topology)
    blocks = plan_blocks(topology, regs)
    units = {
        "emma": conf.get(CONF_EMMA_UNIT, DEFAULT_EMMA_UNIT),
        "inverter": conf.get(CONF_INVERTER_UNIT, DEFAULT_INVERTER_UNIT),
    }
    client = ModbusTcpClient(conf[CONF_HOST], conf.get(CONF_PORT, DEFAULT_PORT))
    coordinator = HuaweiCoordinator(hass, entry, client, blocks, regs, units,
                                    conf.get(CONF_FAST_INTERVAL, DEFAULT_FAST_INTERVAL))
    try:
        await coordinator.async_config_entry_first_refresh()
    except Exception:
        await client.close()
        raise
    alarms = AlarmLog(hass)
    await alarms.async_load()
    coordinator.alarms = alarms
    notifier = AlarmNotifier(hass, entry)
    notifier.log = alarms
    notifier.notified = dict(alarms._saved_notified)
    alarms.notifier = notifier
    entry.async_on_unload(async_track_time_interval(hass, notifier.async_remind, timedelta(minutes=10)))
    alarms.update(coordinator.data or {})
    entry.runtime_data = HuaweiData(client, coordinator, topology, regs, alarms)
    _register_devices(hass, entry, topology, coordinator.data or {})
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await async_register_panel(hass)  # the sidebar page; the card files are served by the sensor platform
    entry.async_on_unload(lambda: async_remove_panel(hass))
    entry.async_on_unload(entry.add_update_listener(_async_reload))
    return True


def _register_devices(hass: HomeAssistant, entry: ConfigEntry, topology: dict, data: dict) -> None:
    """Create the devices parent-first so that via_device_id can be set."""
    reg = dr.async_get(hass)
    ids: dict[str, str] = {}
    for key, (name, model, parent) in device_tree(topology).items():
        if key == "inverter" and data.get("inverter_model"):
            model = data["inverter_model"]
        device = reg.async_get_or_create(
            config_entry_id=entry.entry_id,
            identifiers={(DOMAIN, f"{entry.entry_id}_{key}")},
            name=name,
            manufacturer="Huawei",
            model=model,
            serial_number=data.get("inverter_serial_number") if key == "inverter" else None,
            sw_version=data.get("inverter_firmware") if key == "inverter" else None,
        )
        ids[key] = device.id
        if parent and device.via_device_id != ids.get(parent):
            reg.async_update_device(device.id, via_device_id=ids[parent])


async def _async_reload(hass: HomeAssistant, entry: HuaweiConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: HuaweiConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        if entry.runtime_data.alarms is not None:
            await entry.runtime_data.alarms.async_flush()
        await entry.runtime_data.client.close()
    return unloaded
