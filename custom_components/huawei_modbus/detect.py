"""Find out what is behind a Modbus address: EMMA, inverter, battery towers and modules."""

from __future__ import annotations

from typing import Any

from .const import DEFAULT_EMMA_UNIT, DEFAULT_INVERTER_UNIT
from .modbus import ModbusError, ModbusException, ModbusTcpClient, decode
from .registers import MAX_MODULES, MAX_PV_STRINGS, MAX_TOWERS, module_serial_address, tower_serial_address

INVERTER_UNIT_CANDIDATES = (2, 1, 3, 4, 5, 6)


class CannotConnect(Exception):
    """The Modbus address does not answer."""


class NothingFound(Exception):
    """Connected, but no Huawei inverter answered."""


async def _text(client: ModbusTcpClient, unit: int, address: int, words: int) -> str | None:
    """A string register, or None if it is empty or refused."""
    try:
        return decode({"type": "str"}, await client.read_holding(unit, address, words))
    except ModbusException:
        return None


async def detect(host: str, port: int) -> dict[str, Any]:
    """Probe the device. Raises CannotConnect / NothingFound; ModbusError means no connection."""
    client = ModbusTcpClient(host, port)
    try:
        return await _detect(client)
    except ModbusError as err:
        raise CannotConnect(str(err)) from err
    finally:
        await client.close()


async def _detect(client: ModbusTcpClient) -> dict[str, Any]:
    # EMMA (unit 0): the first energy register of its block
    has_emma = False
    try:
        await client.read_holding(DEFAULT_EMMA_UNIT, 30302, 4)
        has_emma = True
    except ModbusException:
        pass

    inverter_unit = None
    for unit in ((DEFAULT_INVERTER_UNIT,) + INVERTER_UNIT_CANDIDATES):
        try:
            await client.read_holding(unit, 32064, 2)
        except ModbusException:
            continue
        inverter_unit = unit
        break
    if inverter_unit is None:
        raise NothingFound("No inverter answered on units 1-6")

    model = await _text(client, inverter_unit, 30000, 15)
    serial = await _text(client, inverter_unit, 30015, 10)

    # PV strings: the highest string with any signal, at least 2 (night readings are zero)
    pv_strings = 2
    try:
        words = await client.read_holding(inverter_unit, 32016, 2 * min(MAX_PV_STRINGS, 20))
        for n in range(1, len(words) // 2 + 1):
            if words[2 * (n - 1)] not in (0, 0x7FFF) or words[2 * (n - 1) + 1] not in (0, 0x7FFF):
                pv_strings = max(pv_strings, n)
    except ModbusException:
        pass

    towers: dict[int, int] = {}
    for tower in range(1, MAX_TOWERS + 1):
        if not await _text(client, inverter_unit, tower_serial_address(tower), 10):
            continue
        modules = 0
        for module in range(1, MAX_MODULES + 1):
            if await _text(client, inverter_unit, module_serial_address(tower, module), 10):
                modules = module
            else:
                break
        towers[tower] = modules

    return {
        "has_emma": has_emma,
        "emma_unit": DEFAULT_EMMA_UNIT,
        "inverter_unit": inverter_unit,
        "pv_strings": pv_strings,
        "towers": towers,
        "model": model,
        "serial": serial,
    }
