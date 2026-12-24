"""Sensors for every register of the installation."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from . import HuaweiConfigEntry
from .const import DOMAIN
from .coordinator import HuaweiCoordinator
from .frontend import async_register_frontend
from .registers import ENUMS


async def async_setup_entry(
    hass: HomeAssistant, entry: HuaweiConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    # Serve the card once per Home Assistant run, however many entries there are.
    if not hass.data.get(f"{DOMAIN}_frontend"):
        hass.data[f"{DOMAIN}_frontend"] = True
        await async_register_frontend(hass)
    data = entry.runtime_data
    async_add_entities(HuaweiSensor(data.coordinator, entry.entry_id, reg) for reg in data.registers)


class HuaweiSensor(CoordinatorEntity[HuaweiCoordinator], SensorEntity):
    _attr_has_entity_name = True

    def __init__(self, coordinator: HuaweiCoordinator, entry_id: str, reg: dict[str, Any]) -> None:
        super().__init__(coordinator)
        self.reg = reg
        self._attr_unique_id = f"{entry_id}_{reg['key']}"
        self._attr_translation_key = reg["tkey"]
        if reg["tkey"].startswith("inverter_pv_"):
            self._attr_translation_placeholders = {"index": str(reg["index"])}
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, f"{entry_id}_{reg['device']}")})
        self._attr_native_unit_of_measurement = reg["unit"]
        if reg["device_class"]:
            self._attr_device_class = SensorDeviceClass(reg["device_class"])
        if reg["state_class"]:
            self._attr_state_class = SensorStateClass(reg["state_class"])
        if reg["precision"] is not None:
            self._attr_suggested_display_precision = reg["precision"]
        if reg["diagnostic"]:
            self._attr_entity_category = EntityCategory.DIAGNOSTIC
            self._attr_entity_registry_enabled_default = reg["type"] != "str" and not reg.get("disabled")

    @property
    def available(self) -> bool:
        if not super().available:
            return False
        return self.reg.get("block") not in self.coordinator.block_errors and self.reg["key"] in (
            self.coordinator.data or {}
        )

    @property
    def native_value(self) -> Any:
        value = (self.coordinator.data or {}).get(self.reg["key"])
        if value is None:
            return None
        enum = self.reg["enum"]
        if enum:
            return ENUMS[enum].get(value, f"Unknown ({value})")
        if isinstance(value, datetime):
            # Huawei stores the inverter's local wall-clock time as epoch seconds. Subtract the
            # inverter's own time zone (register 43006, minutes); fall back to HA's time zone.
            tz_min = (self.coordinator.data or {}).get("inverter_time_zone")
            if tz_min is not None:
                return value - timedelta(minutes=tz_min)
            return value.replace(tzinfo=dt_util.get_default_time_zone())
        return value

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        if self.reg["enum"]:
            return {"raw_value": (self.coordinator.data or {}).get(self.reg["key"])}
        if self.reg["key"] == "battery_time_to_limit":
            return dict(self.coordinator.battery_extra) or None
        return None
