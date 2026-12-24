"""Services of Huawei Modbus. Nothing here writes to the inverter."""

from __future__ import annotations

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN

SERVICE_ACK = "acknowledge_alarms"
_ACK_SCHEMA = vol.Schema({vol.Optional("key"): str, vol.Optional("id"): vol.Coerce(int)})


def async_register_services(hass: HomeAssistant) -> None:
    """Register the services once per HA run."""
    if hass.services.has_service(DOMAIN, SERVICE_ACK):
        return

    async def _ack(call: ServiceCall) -> None:
        # only marks entries as checked in Home Assistant: the inverter is not touched
        entries = [e for e in hass.config_entries.async_entries(DOMAIN) if getattr(e, "runtime_data", None) is not None]
        if not entries or entries[0].runtime_data.alarms is None:
            raise HomeAssistantError("The alarm log is not available")
        entries[0].runtime_data.alarms.acknowledge(call.data.get("key"), call.data.get("id"))

    hass.services.async_register(DOMAIN, SERVICE_ACK, _ack, schema=_ACK_SCHEMA)
