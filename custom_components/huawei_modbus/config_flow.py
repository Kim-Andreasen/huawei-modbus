"""Config flow: ask for the address, detect what is there, let the user confirm."""

from __future__ import annotations

from typing import Any
from zoneinfo import available_timezones

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    CONF_EMMA_UNIT,
    CONF_FAST_INTERVAL,
    CONF_TIME_ZONE,
    CONF_HAS_EMMA,
    CONF_INVERTER_UNIT,
    CONF_LANGUAGE,
    CONF_PV_STRINGS,
    CONF_TOWERS,
    DEFAULT_FAST_INTERVAL,
    DEFAULT_LANGUAGE,
    DEFAULT_PORT,
    LANGUAGES,
    LEGACY_DOMAINS,
    DOMAIN,
    MAX_FAST_INTERVAL,
    MIN_FAST_INTERVAL,
)
from .notifier import CONF_NOTIFY_HA, CONF_NOTIFY_WARNINGS
from .detect import CannotConnect, NothingFound, detect
from .registers import MAX_MODULES, MAX_PV_STRINGS


def _number(minimum: int, maximum: int) -> selector.NumberSelector:
    return selector.NumberSelector(
        selector.NumberSelectorConfig(min=minimum, max=maximum, step=1, mode=selector.NumberSelectorMode.BOX)
    )


def _language_selector() -> selector.SelectSelector:
    return selector.SelectSelector(
        selector.SelectSelectorConfig(options=LANGUAGES, mode=selector.SelectSelectorMode.DROPDOWN, translation_key="language")
    )


def _legacy_defaults(hass) -> dict[str, Any]:
    """Address / port / language of an older Huawei integration, offered as the default in the form."""
    for domain in LEGACY_DOMAINS:
        for entry in hass.config_entries.async_entries(domain):
            conf = {**entry.data, **entry.options}
            if conf.get(CONF_HOST):
                return {k: conf[k] for k in (CONF_HOST, CONF_PORT, CONF_LANGUAGE) if k in conf}
    return {}


class HuaweiModbusConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self) -> None:
        self._host = ""
        self._port = DEFAULT_PORT
        self._found: dict[str, Any] = {}
        self._language = DEFAULT_LANGUAGE
        self._prefilled = False

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is None and not self._prefilled:
            old = _legacy_defaults(self.hass)  # take over the settings of an older integration
            self._host = old.get(CONF_HOST, self._host)
            self._port = int(old.get(CONF_PORT, self._port))
            self._language = old.get(CONF_LANGUAGE, self._language)
            self._prefilled = True
        if user_input is not None:
            self._host = user_input[CONF_HOST].strip()
            self._port = int(user_input[CONF_PORT])
            self._language = user_input.get(CONF_LANGUAGE, DEFAULT_LANGUAGE)
            try:
                self._found = await detect(self._host, self._port)
            except CannotConnect:
                errors["base"] = "cannot_connect"
            except NothingFound:
                errors["base"] = "no_inverter"
            else:
                unique = self._found.get("serial") or f"{self._host}:{self._port}"
                await self.async_set_unique_id(unique)
                self._abort_if_unique_id_configured()
                return await self.async_step_confirm()
        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=self._host): str,
                vol.Required(CONF_PORT, default=self._port): _number(1, 65535),
                vol.Required(CONF_LANGUAGE, default=self._language): _language_selector(),
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        found = self._found
        if user_input is not None:
            towers = {}
            for tower in (1, 2):
                modules = int(user_input.get(f"tower{tower}_modules", 0) or 0)
                if user_input.get(f"tower{tower}_present", modules > 0):
                    towers[str(tower)] = modules
            data = {
                CONF_HOST: self._host,
                CONF_PORT: self._port,
                CONF_HAS_EMMA: bool(user_input[CONF_HAS_EMMA]),
                CONF_EMMA_UNIT: int(user_input[CONF_EMMA_UNIT]),
                CONF_INVERTER_UNIT: int(user_input[CONF_INVERTER_UNIT]),
                CONF_PV_STRINGS: int(user_input[CONF_PV_STRINGS]),
                CONF_TOWERS: towers,
            }
            title = f"{found.get('model') or 'Huawei solar'} ({self._host})"
            return self.async_create_entry(title=title, data=data, options={CONF_LANGUAGE: self._language})

        towers = found.get("towers", {})
        schema = vol.Schema(
            {
                vol.Required(CONF_HAS_EMMA, default=found["has_emma"]): bool,
                vol.Required(CONF_EMMA_UNIT, default=found["emma_unit"]): _number(0, 247),
                vol.Required(CONF_INVERTER_UNIT, default=found["inverter_unit"]): _number(0, 247),
                vol.Required(CONF_PV_STRINGS, default=found["pv_strings"]): _number(1, MAX_PV_STRINGS),
                vol.Required("tower1_present", default=1 in towers): bool,
                vol.Required("tower1_modules", default=towers.get(1, 0)): _number(0, MAX_MODULES),
                vol.Required("tower2_present", default=2 in towers): bool,
                vol.Required("tower2_modules", default=towers.get(2, 0)): _number(0, MAX_MODULES),
            }
        )
        return self.async_show_form(
            step_id="confirm",
            data_schema=schema,
            description_placeholders={
                "model": found.get("model") or "unknown",
                "towers": str(len(towers)),
                "modules": str(sum(towers.values())),
            },
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return HuaweiModbusOptionsFlow()


DEFAULT_ZONE = "default"


class HuaweiModbusOptionsFlow(OptionsFlow):
    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            zone = user_input.get(CONF_TIME_ZONE, DEFAULT_ZONE)
            return self.async_create_entry(data={
                CONF_LANGUAGE: user_input.get(CONF_LANGUAGE, DEFAULT_LANGUAGE),
                CONF_NOTIFY_HA: bool(user_input.get(CONF_NOTIFY_HA, True)),
                CONF_NOTIFY_WARNINGS: bool(user_input.get(CONF_NOTIFY_WARNINGS, True)),
                CONF_FAST_INTERVAL: int(user_input[CONF_FAST_INTERVAL]),
                CONF_TIME_ZONE: "" if zone == DEFAULT_ZONE else zone,
            })
        opts = self.config_entry.options
        current = opts.get(CONF_FAST_INTERVAL, DEFAULT_FAST_INTERVAL)
        zones = sorted(await self.hass.async_add_executor_job(available_timezones))
        options = [selector.SelectOptionDict(value=DEFAULT_ZONE, label=f"Home Assistant time zone ({self.hass.config.time_zone})")]
        options += [selector.SelectOptionDict(value=z, label=z) for z in zones]
        chosen = opts.get(CONF_TIME_ZONE) or DEFAULT_ZONE
        if chosen not in zones:
            chosen = DEFAULT_ZONE
        schema = vol.Schema(
            {
                vol.Required(CONF_LANGUAGE, default=opts.get(CONF_LANGUAGE, DEFAULT_LANGUAGE)): _language_selector(),
                vol.Optional(CONF_NOTIFY_HA, default=opts.get(CONF_NOTIFY_HA, True)): selector.BooleanSelector(),
                vol.Optional(CONF_NOTIFY_WARNINGS, default=opts.get(CONF_NOTIFY_WARNINGS, True)): selector.BooleanSelector(),
                vol.Required(CONF_FAST_INTERVAL, default=current): _number(MIN_FAST_INTERVAL, MAX_FAST_INTERVAL),
                vol.Required(CONF_TIME_ZONE, default=chosen): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=options, mode=selector.SelectSelectorMode.DROPDOWN)
                ),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
