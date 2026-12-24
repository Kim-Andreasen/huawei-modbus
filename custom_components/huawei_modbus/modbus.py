"""Minimal async Modbus TCP client (read holding registers only) and register decoding.

No external dependencies on purpose: one TCP connection, requests serialized by a lock,
automatic reconnect on error.
"""

from __future__ import annotations

import asyncio
import logging
import struct
from datetime import datetime, timezone
from typing import Any

from .const import REQUEST_GAP, REQUEST_TIMEOUT

_LOGGER = logging.getLogger(__name__)

EXCEPTIONS = {
    1: "Illegal function",
    2: "Illegal data address",
    3: "Illegal data value",
    4: "Slave device failure",
    5: "Acknowledge",
    6: "Slave device busy",
    11: "Gateway target device failed to respond",
}

# Raw values meaning "not available"
INVALID = {
    "u16": 0xFFFF,
    "i16": 0x7FFF,
    "u32": 0xFFFFFFFF,
    "i32": 0x7FFFFFFF,
    "u64": 0xFFFFFFFFFFFFFFFF,
    "i64": 0x7FFFFFFFFFFFFFFF,
    "epoch": 0xFFFFFFFF,
}


class ModbusError(Exception):
    """Communication error."""


class ModbusException(ModbusError):
    """The device answered with a Modbus exception."""

    def __init__(self, code: int) -> None:
        super().__init__(f"Modbus exception {code}: {EXCEPTIONS.get(code, 'unknown')}")
        self.code = code


class ModbusTcpClient:
    """Tiny Modbus TCP client."""

    def __init__(self, host: str, port: int) -> None:
        self.host = host
        self.port = port
        self._reader: asyncio.StreamReader | None = None
        self._writer: asyncio.StreamWriter | None = None
        self._lock = asyncio.Lock()
        self._tid = 0

    @property
    def connected(self) -> bool:
        return self._writer is not None and not self._writer.is_closing()

    async def _connect(self) -> None:
        _LOGGER.debug("Connecting to %s:%s", self.host, self.port)
        self._reader, self._writer = await asyncio.wait_for(
            asyncio.open_connection(self.host, self.port), timeout=REQUEST_TIMEOUT
        )

    async def close(self) -> None:
        async with self._lock:
            await self._close()

    async def _close(self) -> None:
        if self._writer is not None:
            self._writer.close()
            try:
                await self._writer.wait_closed()
            except Exception:  # noqa: BLE001
                pass
        self._reader = self._writer = None

    async def read_holding(self, unit: int, address: int, count: int) -> list[int]:
        """Read `count` holding registers (function 3). Retries once on connection problems."""
        async with self._lock:
            for attempt in (1, 2):
                try:
                    if not self.connected:
                        await self._connect()
                    regs = await self._request(unit, address, count)
                    await asyncio.sleep(REQUEST_GAP)
                    return regs
                except ModbusException:
                    await asyncio.sleep(REQUEST_GAP)
                    raise
                except (OSError, asyncio.TimeoutError, asyncio.IncompleteReadError, ModbusError) as err:
                    await self._close()
                    if attempt == 2:
                        raise ModbusError(f"{self.host}:{self.port} unit {unit} @{address}: {err!r}") from err
                    await asyncio.sleep(0.5)
        raise ModbusError("unreachable")

    async def _request(self, unit: int, address: int, count: int) -> list[int]:
        assert self._reader and self._writer
        self._tid = (self._tid + 1) & 0xFFFF
        pdu = struct.pack(">BHH", 3, address, count)
        self._writer.write(struct.pack(">HHHB", self._tid, 0, len(pdu) + 1, unit) + pdu)
        await self._writer.drain()
        while True:
            header = await asyncio.wait_for(self._reader.readexactly(7), timeout=REQUEST_TIMEOUT)
            tid, _proto, length, _unit = struct.unpack(">HHHB", header)
            body = await asyncio.wait_for(self._reader.readexactly(length - 1), timeout=REQUEST_TIMEOUT)
            if tid != self._tid:
                _LOGGER.debug("Discarding stale response tid=%s (want %s)", tid, self._tid)
                continue
            break
        fc = body[0]
        if fc & 0x80:
            raise ModbusException(body[1])
        if fc != 3:
            raise ModbusError(f"Unexpected function code {fc}")
        data = body[2 : 2 + body[1]]
        if len(data) != count * 2:
            raise ModbusError(f"Short response: {len(data)} bytes, expected {count * 2}")
        return list(struct.unpack(f">{count}H", data))


def decode(reg: dict[str, Any], words: list[int]) -> Any:
    """Decode raw register words for one register definition."""
    t = reg["type"]
    if t == "str":
        raw = b"".join(struct.pack(">H", w) for w in words)
        return raw.split(b"\x00", 1)[0].decode("ascii", errors="ignore").strip() or None
    value = 0
    for w in words:
        value = (value << 16) | w
    if value == INVALID.get(t):
        return None
    bits = 16 * len(words)
    if t in ("i16", "i32", "i64") and value >= 1 << (bits - 1):
        value -= 1 << bits
    if t == "epoch":
        if value == 0:
            return None
        return datetime.fromtimestamp(value, tz=timezone.utc)
    gain = reg.get("gain") or 1
    if gain != 1:
        return round(value / gain, 4)
    return value
