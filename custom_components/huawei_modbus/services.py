"""Services of Huawei Modbus. Nothing here writes to the inverter."""

from __future__ import annotations

import voluptuous as vol

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN

SERVICE_ACK = "acknowledge_alarms"
_ACK_SCHEMA = vol.Schema({vol.Optional("key"): str, vol.Optional("id"): vol.Coerce(int)})


def async_register_services(hass: HomeAssistant) -> None:
    """Register the services (called once, from async_setup)."""

    async def _ack(call: ServiceCall) -> None:
        # only marks entries as checked in Home Assistant: the inverter is not touched
        for entry in hass.config_entries.async_entries(DOMAIN):
            data = getattr(entry, "runtime_data", None)
            if entry.state is ConfigEntryState.LOADED and data is not None and data.alarms is not None:
                data.alarms.acknowledge(call.data.get("key"), call.data.get("id"))
                return
        raise HomeAssistantError("The alarm log is not available")

    hass.services.async_register(DOMAIN, SERVICE_ACK, _ack, schema=_ACK_SCHEMA)
