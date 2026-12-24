"""One coordinator for the whole system.

A single scheduler reads every block that is due in one pass over a single TCP connection:
fast blocks every tick, medium blocks once a minute, info blocks every six hours. A block that
the device refuses is skipped with an increasing back-off instead of being retried every tick.
"""

from __future__ import annotations

import logging
import time
from collections import deque
from datetime import timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    BACKOFF_BASE,
    BACKOFF_MAX,
    BATTERY_AVG_SECONDS,
    BATTERY_OFF_W,
    BATTERY_ON_W,
    DOMAIN,
    INFO_INTERVAL,
    MEDIUM_INTERVAL,
)
from .modbus import ModbusError, ModbusException, ModbusTcpClient, decode

_LOGGER = logging.getLogger(__name__)

_GROUP_INTERVAL = {"medium": MEDIUM_INTERVAL.total_seconds(), "info": INFO_INTERVAL.total_seconds()}


class HuaweiCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        client: ModbusTcpClient,
        blocks: list[dict],
        regs: list[dict],
        units: dict[str, int],
        fast_interval: int,
    ) -> None:
        super().__init__(hass, _LOGGER, name=DOMAIN, update_interval=timedelta(seconds=fast_interval),
                         config_entry=entry)
        self.client = client
        self.blocks = blocks
        self.units = units
        self.calc_regs = [r for r in regs if r["type"] == "calc"]
        self.block_errors: dict[str, str] = {}
        self._next_due: dict[str, float] = {}
        self._retry_at: dict[str, float] = {}
        self._failures: dict[str, int] = {}
        self._interval_s = fast_interval
        self._avg_window = max(BATTERY_AVG_SECONDS, fast_interval)
        self._power_history: deque[tuple[float, float]] = deque()
        self._flow = 0  # 0 idle, 1 charging, 2 discharging
        self.battery_extra: dict[str, Any] = {}
        self.alarms = None  # AlarmLog, set by async_setup_entry

    async def _async_update_data(self) -> dict[str, Any]:
        now = time.monotonic()
        data: dict[str, Any] = dict(self.data or {})
        attempted = ok = 0
        last_err: Exception | None = None
        for block in self.blocks:
            key = block["key"]
            if now < self._next_due.get(key, 0) or now < self._retry_at.get(key, 0):
                continue
            attempted += 1
            try:
                words = await self.client.read_holding(self.units[block["unit_ref"]], block["start"], block["count"])
            except ModbusException as err:
                # The device answered but refuses this block: keep going with the others.
                n = self._failures[key] = self._failures.get(key, 0) + 1
                delay = min(BACKOFF_BASE * 2 ** (n - 1), BACKOFF_MAX)
                self._retry_at[key] = now + delay
                if self.block_errors.get(key) != str(err):
                    _LOGGER.warning("Block %s (@%s x%s) refused: %s; retrying in %s s",
                                    key, block["start"], block["count"], err, delay)
                self.block_errors[key] = str(err)
                last_err = err
                continue
            except ModbusError as err:
                raise UpdateFailed(f"Modbus connection error: {err}") from err
            self.block_errors.pop(key, None)
            self._failures.pop(key, None)
            self._retry_at.pop(key, None)
            ok += 1
            interval = _GROUP_INTERVAL.get(block["group"])
            if interval:
                self._next_due[key] = now + interval
            for reg in block["regs"]:
                off = reg["addr"] - block["start"]
                try:
                    data[reg["key"]] = decode(reg, words[off : off + reg["words"]])
                except Exception as err:  # noqa: BLE001
                    _LOGGER.debug("Decode failed for %s: %s", reg["key"], err)
                    data[reg["key"]] = None
        if attempted and ok == 0:
            raise UpdateFailed(f"All {attempted} blocks failed: {last_err}")
        for reg in self.calc_regs:  # PV string power = voltage x current
            if reg["key"].startswith("inverter_pv"):
                v = data.get(f"inverter_pv{reg['index']}_voltage")
                i = data.get(f"inverter_pv{reg['index']}_current")
                data[reg["key"]] = round(v * i, 1) if v is not None and i is not None else None
        if any(r["key"] == "battery_flow_state" for r in self.calc_regs):
            self._battery_estimate(data, now)
        if self.alarms is not None:
            self.alarms.update(data)
        return data

    def _battery_estimate(self, data: dict[str, Any], now: float) -> None:
        """State (charging / discharging / idle), averaged power, usable level and time to full or empty.

        The levels you set in FusionSolar (end-of-discharge and end-of-charge level) are 0 % and 100 % of the usable
        range. The power is averaged over a few minutes, and never counted above the battery's maximum power, so the
        time is steady and realistic.
        """
        power, soc = data.get("battery_power"), data.get("battery_soc")
        keys = ("battery_flow_state", "battery_power_avg", "battery_usable_level", "battery_time_to_limit")
        self.battery_extra = {"window_s": self._avg_window}
        if power is None or soc is None:
            for key in keys:
                data[key] = None
            return
        hist = self._power_history
        hist.append((now, float(power)))
        while hist and now - hist[0][0] > self._avg_window:
            hist.popleft()
        avg = sum(v for _, v in hist) / len(hist)
        flow = self._flow
        if flow == 1:
            flow = 1 if avg > BATTERY_OFF_W else (2 if avg < -BATTERY_ON_W else 0)
        elif flow == 2:
            flow = 2 if avg < -BATTERY_OFF_W else (1 if avg > BATTERY_ON_W else 0)
        else:
            flow = 1 if avg > BATTERY_ON_W else (2 if avg < -BATTERY_ON_W else 0)
        self._flow = flow
        lo, hi = data.get("battery_discharge_cutoff_soc"), data.get("battery_charge_cutoff_soc")
        if lo is None or hi is None or not 0 <= lo < hi <= 100:
            lo, hi = 0.0, 100.0
        usable = min(100.0, max(0.0, (soc - lo) / (hi - lo) * 100))
        data["battery_flow_state"] = flow
        data["battery_power_avg"] = round(avg)
        data["battery_usable_level"] = round(usable, 1)
        data["battery_time_to_limit"] = None
        capacity = data.get("battery_rated_capacity")  # Wh
        # Wait until half the window is filled (updates slower than the window need only one reading).
        if flow == 0 or not capacity or (self._avg_window > self._interval_s and now - hist[0][0] < self._avg_window / 2):
            return
        limit = data.get("battery_maximum_charge_power" if flow == 1 else "battery_maximum_discharge_power")
        watts = abs(avg)
        if limit:
            watts = min(watts, float(limit))
        target = hi if flow == 1 else lo
        energy_wh = max(0.0, (target - soc) if flow == 1 else (soc - target)) / 100 * capacity
        if watts <= 0:
            return
        data["battery_time_to_limit"] = round(energy_wh / watts * 60)
        self.battery_extra |= {
            "target": "full" if flow == 1 else "empty",
            "energy_to_target_kwh": round(energy_wh / 1000, 2),
            "power_used_w": round(watts),
            "target_level": round(target, 1),
        }
