"""Alarm log: when each inverter alarm / warning came and went, and whether somebody has checked it.

The SUN2000 reports its active alarms as three 16-bit masks (registers 32008, 32009 and 32010). Each bit is one alarm.
The log is kept in Home Assistant's own storage (.storage/huawei_modbus.alarms), so it survives restarts and the
recorder purge. "Check" only marks an entry as seen in Home Assistant - nothing is ever written to the inverter.
"""

from __future__ import annotations

import logging
import time
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY = f"{DOMAIN}.alarms"
STORAGE_VERSION = 1
MAX_EVENTS = 500
EVENT_ALARM = f"{DOMAIN}_alarm"

# (register key, bit, id, text, severity). id = Huawei alarm number where it is known (None = not confirmed).
# The bit layout follows Huawei's public Modbus interface definitions (register 32008-32010); the texts are our own.
# Alarm 1 and 2 are confirmed in part against public sources; alarm 3 has NOT been verified on a real inverter.
ALARM_BITS: list[tuple[str, int, int | None, str, str]] = [
    ("inverter_alarm_1", 0, 2001, "String input voltage too high", "Alarm"),
    ("inverter_alarm_1", 1, 2002, "DC arc fault", "Alarm"),
    ("inverter_alarm_1", 2, 2011, "String connected the wrong way round", "Alarm"),
    ("inverter_alarm_1", 3, 2012, "Current flowing back into a string", "Warning"),
    ("inverter_alarm_1", 4, 2013, "String power abnormal", "Warning"),
    ("inverter_alarm_1", 5, 2021, "Arc protection self-test failed", "Alarm"),
    ("inverter_alarm_1", 6, 2031, "Phase wire shorted to earth", "Alarm"),
    ("inverter_alarm_1", 7, 2032, "Grid failure", "Alarm"),
    ("inverter_alarm_1", 8, 2033, "Grid voltage too low", "Alarm"),
    ("inverter_alarm_1", 9, 2034, "Grid voltage too high", "Alarm"),
    ("inverter_alarm_1", 10, 2035, "Grid voltage unbalanced", "Alarm"),
    ("inverter_alarm_1", 11, 2036, "Grid frequency too high", "Alarm"),
    ("inverter_alarm_1", 12, 2037, "Grid frequency too low", "Alarm"),
    ("inverter_alarm_1", 13, 2038, "Grid frequency unstable", "Alarm"),
    ("inverter_alarm_1", 14, 2039, "Output overcurrent", "Alarm"),
    ("inverter_alarm_1", 15, 2040, "DC component in the output current too large", "Alarm"),
    ("inverter_alarm_2", 0, 2051, "Leakage current abnormal", "Alarm"),
    ("inverter_alarm_2", 1, 2061, "Earthing abnormal", "Alarm"),
    ("inverter_alarm_2", 2, 2062, "Insulation resistance too low", "Alarm"),
    ("inverter_alarm_2", 3, 2063, "Overtemperature", "Alarm"),
    ("inverter_alarm_2", 4, 2064, "Device abnormal", "Alarm"),
    ("inverter_alarm_2", 5, 2065, "Firmware upgrade failed", "Warning"),
    ("inverter_alarm_2", 6, 2066, "License expired", "Warning"),
    ("inverter_alarm_2", 7, None, "Monitoring unit faulty", "Alarm"),
    ("inverter_alarm_2", 8, 2067, "Power collector faulty", "Alarm"),
    ("inverter_alarm_2", 9, 2068, "Battery abnormal", "Alarm"),
    ("inverter_alarm_2", 10, 2070, "Active islanding detected", "Alarm"),
    ("inverter_alarm_2", 11, 2071, "Passive islanding detected", "Alarm"),
    ("inverter_alarm_2", 12, 2072, "Transient AC overvoltage", "Alarm"),
    ("inverter_alarm_2", 13, 2075, "Short circuit on a peripheral port", "Alarm"),
    ("inverter_alarm_2", 14, 2077, "Off-grid output overloaded", "Alarm"),
    ("inverter_alarm_2", 15, 2080, "PV module configuration abnormal", "Alarm"),
    ("inverter_alarm_3", 0, 2081, "Optimizer fault", "Alarm"),
    ("inverter_alarm_3", 1, None, "Built-in PID operation abnormal", "Warning"),
    ("inverter_alarm_3", 2, 2014, "String voltage to earth too high", "Alarm"),
    ("inverter_alarm_3", 3, None, "External fan abnormal", "Warning"),
    ("inverter_alarm_3", 4, None, "Battery connected the wrong way round", "Alarm"),
    ("inverter_alarm_3", 5, None, "On-grid / off-grid controller abnormal", "Alarm"),
    ("inverter_alarm_3", 6, 2015, "PV string lost", "Warning"),
    ("inverter_alarm_3", 7, None, "Internal fan abnormal", "Warning"),
    ("inverter_alarm_3", 8, None, "DC protection unit abnormal", "Alarm"),
]
ALARM_KEYS = {f"{reg}_bit{bit}": (reg, bit, code, text, kind) for reg, bit, code, text, kind in ALARM_BITS}
ALARM_REGISTERS = tuple(dict.fromkeys(reg for reg, *_ in ALARM_BITS))
# Per register: the bits we know. Any other bit that is set is reported in the log (see AlarmLog).
KNOWN_MASKS: dict[str, int] = {}
for _reg, _bit, *_rest in ALARM_BITS:
    KNOWN_MASKS[_reg] = KNOWN_MASKS.get(_reg, 0) | (1 << _bit)


def active_bits(values: dict[str, Any]) -> dict[str, bool | None]:
    """Alarm key -> on / off for every bit whose register was read (None = register not read)."""
    out: dict[str, bool | None] = {}
    for key, (reg, bit, *_rest) in ALARM_KEYS.items():
        raw = values.get(reg)
        out[key] = None if raw is None else bool((int(raw) >> bit) & 1)
    return out


class AlarmLog:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._events: list[dict[str, Any]] = []  # oldest first
        self._open: dict[str, dict[str, Any]] = {}
        self._next_id = 1
        self.notifier: Any = None  # AlarmNotifier (messages), set by __init__
        self._saved_notified: dict[str, float] = {}
        self._unknown_bits: set[tuple[str, int]] = set()  # unknown bits that are set right now

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        stored = [e for e in data.get("events", []) if isinstance(e, dict) and "key" in e and "on" in e]
        self._events = [e for e in stored if not e.get("sim")]  # drop test entries written by early builds
        self._next_id = max((e.get("id", 0) for e in self._events), default=0) + 1
        self._open = {e["key"]: e for e in self._events if e.get("off") is None}
        # a signal that only had test entries must not stay muted
        unchecked = {e["key"] for e in self._events if e.get("ack") is None}
        dropped = {e["key"] for e in stored if e.get("sim")} - unchecked
        self._saved_notified = {k: float(v) for k, v in (data.get("notified") or {}).items() if k not in dropped}
        if len(stored) != len(self._events):
            self._save()

    def _log_unknown_bits(self, values: dict[str, Any]) -> None:
        """Log every alarm bit that is set but that we have no text for - once when it appears, again if it comes back."""
        current = {item for item in self._unknown_bits if values.get(item[0]) is None}  # register not read: keep what we know
        for reg, known in KNOWN_MASKS.items():
            raw = values.get(reg)
            if raw is None:
                continue
            unknown = int(raw) & 0xFFFF & ~known
            current |= {(reg, bit) for bit in range(16) if (unknown >> bit) & 1}
        for reg, bit in sorted(current - self._unknown_bits):
            _LOGGER.warning("Unknown alarm bit set: register %s, bit %d (not decoded, please report it)", reg, bit)
        self._unknown_bits = current

    @callback
    def update(self, values: dict[str, Any]) -> None:
        """Compare the newest poll with the open events."""
        now = int(time.time())
        self._log_unknown_bits(values)
        changed = False
        bits = active_bits(values)
        for key, on in bits.items():
            if on is None:
                continue  # register not read: keep the state we have
            ev = self._open.get(key)
            kind = ALARM_KEYS[key][4]
            if on and ev is None:
                ev = {"id": self._next_id, "key": key, "type": kind, "on": now, "off": None, "ack": None}
                self._next_id += 1
                self._events.append(ev)
                self._open[key] = ev
                changed = True
                self._hass.bus.async_fire(EVENT_ALARM, {"key": key, "type": kind, "state": "on", "text": ALARM_KEYS[key][3]})
                if self.notifier is not None:
                    self._hass.async_create_task(self.notifier.async_started(ev))
            elif not on and ev is not None:
                ev["off"] = now
                del self._open[key]
                changed = True
                self._hass.bus.async_fire(EVENT_ALARM, {"key": key, "type": kind, "state": "off", "text": ALARM_KEYS[key][3]})
        if changed:
            self._trim()
            self._save()

    def _trim(self) -> None:
        extra = len(self._events) - MAX_EVENTS
        if extra <= 0:
            return
        # drop the oldest finished entries first (checked ones before unchecked ones)
        done = [e for e in self._events if e.get("off") is not None]
        done.sort(key=lambda e: (e.get("ack") is None, e["on"]))
        drop = {e["id"] for e in done[:extra]}
        self._events = [e for e in self._events if e["id"] not in drop]

    @callback
    def acknowledge(self, key: str | None = None, event_id: int | None = None) -> int:
        """Mark entries as checked. No argument = all of them. Returns how many were marked."""
        now = int(time.time())
        n = 0
        keys: set[str] = set()
        for e in self._events:
            if e.get("ack") is not None:
                continue
            if (key is not None and e["key"] != key) or (event_id is not None and e["id"] != event_id):
                continue
            e["ack"] = now
            keys.add(e["key"])
            n += 1
        if n:
            self._save()
            if self.notifier is not None:
                # a key is released only when no unchecked entry of it is left
                left = {e["key"] for e in self._events if e.get("ack") is None}
                self._hass.async_create_task(self.notifier.async_checked(keys - left))
        return n

    def signals(self) -> list[dict[str, Any]]:
        """Every monitored alarm bit with its number, text and type (the card lists them all, on or off)."""
        return [{"key": k, "code": v[2], "text": v[3], "type": v[4]} for k, v in ALARM_KEYS.items()]

    def events(self) -> list[dict[str, Any]]:
        """Newest first, with the alarm text and number added."""
        out = []
        for e in reversed(self._events):
            item = dict(e)
            meta = ALARM_KEYS.get(e["key"])
            if meta:
                item["code"], item["text"] = meta[2], meta[3]
            out.append(item)
        return out

    def _data(self) -> dict[str, Any]:
        return {"events": self._events, "notified": self.notifier.notified if self.notifier is not None else {}}

    def _save(self) -> None:
        self._store.async_delay_save(self._data, 2)

    def save(self) -> None:
        self._save()

    def open_events(self) -> dict[str, dict[str, Any]]:
        return dict(self._open)

    async def async_flush(self) -> None:
        await self._store.async_save(self._data())
