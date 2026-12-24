"""Diagnostics for Huawei Modbus."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.const import CONF_HOST

from . import HuaweiConfigEntry

REDACT = {CONF_HOST, "serial", "inverter_serial_number"} | {f"{t}_serial_number" for t in ("tower1", "tower2")}


async def async_get_config_entry_diagnostics(hass, entry: HuaweiConfigEntry) -> dict[str, Any]:
    data = entry.runtime_data
    coordinator = data.coordinator
    return {
        "entry": async_redact_data({**entry.data}, REDACT),
        "options": dict(entry.options),
        "topology": data.topology,
        "blocks": [
            {"key": b["key"], "start": b["start"], "count": b["count"], "group": b["group"],
             "registers": len(b["regs"]), "error": coordinator.block_errors.get(b["key"])}
            for b in coordinator.blocks
        ],
        "last_update_success": coordinator.last_update_success,
        "values": {k: ("**redacted**" if "serial" in k else v) for k, v in (coordinator.data or {}).items()},
    }
