"""Messages for alarms and warnings: a Home Assistant notification (other channels may come later).

Rules (agreed with the user, identical to IGLU Modbus):
- One message per alarm/warning signal until somebody has pressed "Check" - a signal that comes back after a
  minute or an hour does not send again.
- Alarms: reminder every 12 hours while the alarm is still active and not checked. Warnings: only once.
- Nothing is sent when an alarm ends. "Check" removes the message in Home Assistant.
Nothing is read from or written to the inverter here.
"""

from __future__ import annotations

import json
import logging
import time
from datetime import datetime
from pathlib import Path
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .const import CONF_LANGUAGE, CONF_TIME_ZONE, DEFAULT_LANGUAGE, DOMAIN

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry

_LOGGER = logging.getLogger(__name__)

CONF_NOTIFY_HA = "notify_ha"
CONF_NOTIFY_WARNINGS = "notify_warnings"
REMIND_SECONDS = 12 * 3600
_LANG_DIR = Path(__file__).parent / "frontend" / "lang"

_TEXT = {
    "en": {
        "Alarm": "Huawei alarm", "Warning": "Huawei warning",
        "since": "since", "again": "Still not checked since", "how": "Press Check on the Alarms page to acknowledge.",
        "mon": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    },
    "da": {
        "Alarm": "Huawei alarm", "Warning": "Huawei advarsel",
        "since": "siden", "again": "Stadig ikke tjekket siden", "how": "Tryk Tjek på alarmsiden for at kvittere.",
        "mon": ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"],
    },
}


def _read_names(lang: str) -> dict[str, str]:
    """English alarm text -> text in `lang` (read from the card's language file; runs in an executor)."""
    try:
        with open(_LANG_DIR / f"{lang}.json", encoding="utf-8") as f:
            return dict((json.load(f).get("ui") or {}).get("exact") or {})
    except Exception:  # noqa: BLE001
        return {}


class AlarmNotifier:
    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self._hass = hass
        self._entry = entry
        self.log: Any = None  # AlarmLog (set by the log)
        self.notified: dict[str, float] = {}  # key -> time of the last message; kept until the key is checked
        self._names: dict[str, dict[str, str]] = {}

    # ---- settings -------------------------------------------------------------------------------
    @property
    def _opts(self) -> dict[str, Any]:
        return self._entry.options

    def _lang(self) -> str:
        code = self._opts.get(CONF_LANGUAGE, DEFAULT_LANGUAGE)
        if code not in _TEXT:
            code = str(self._hass.config.language or "en")[:2]
        return code if code in _TEXT else "en"

    async def _name(self, key: str, lang: str) -> str:
        from .alarms import ALARM_KEYS  # late import: alarms refers to this module's log

        text = ALARM_KEYS[key][3] if key in ALARM_KEYS else key
        if lang == "en":
            return text
        if lang not in self._names:  # the file is read once, outside the event loop
            self._names[lang] = await self._hass.async_add_executor_job(_read_names, lang)
        return self._names[lang].get(text, text)

    async def _when(self, ts: float, lang: str) -> str:
        """Clock time in the chosen time zone. The zone data is loaded by Home Assistant outside the event loop."""
        name = self._opts.get(CONF_TIME_ZONE) or self._hass.config.time_zone
        tz = await dt_util.async_get_time_zone(name) if name else None
        if tz is None:  # unknown name: use Home Assistant's own time zone
            tz = dt_util.get_default_time_zone()
        d = datetime.fromtimestamp(ts, tz)
        return f"{d.day} {_TEXT[lang]['mon'][d.month - 1]}, {d:%H:%M}"

    @staticmethod
    def _nid(key: str) -> str:
        return f"{DOMAIN}_alarm_{key}"

    # ---- events from the alarm log ----------------------------------------------------------------
    async def async_started(self, ev: dict[str, Any]) -> None:
        """A new alarm/warning entry was logged."""
        key = ev["key"]
        if ev["type"] == "Warning" and not self._opts.get(CONF_NOTIFY_WARNINGS, True):
            return
        if key in self.notified:
            return  # already sent and not checked yet: no new message
        if await self._send(ev, reminder=False):
            self.notified[key] = time.time()
            self.log.save()

    async def async_remind(self, _now: Any = None) -> None:
        """Alarms only: again every 12 hours while still active and not checked."""
        if self.log is None:
            return
        for key, ev in list(self.log.open_events().items()):
            if ev["type"] != "Alarm" or ev.get("ack") is not None or key not in self.notified:
                continue
            if time.time() - self.notified[key] >= REMIND_SECONDS and await self._send(ev, reminder=True):
                self.notified[key] = time.time()
                self.log.save()

    async def async_checked(self, keys: set[str]) -> None:
        """Checked: the signal may send again, and the messages disappear."""
        for key in keys:
            self.notified.pop(key, None)
            try:
                await self._hass.services.async_call("persistent_notification", "dismiss", {"notification_id": self._nid(key)})
            except Exception:  # noqa: BLE001
                pass
        if keys:
            self.log.save()

    # ---- sending ---------------------------------------------------------------------------------
    async def _send(self, ev: dict[str, Any], reminder: bool) -> bool:
        """The one place that sends (other channels may be added here later)."""
        lang = self._lang()
        t = _TEXT[lang]
        key, kind = ev["key"], ev["type"]
        name = await self._name(key, lang)
        title = t[kind]
        since = await self._when(ev["on"], lang)
        head = f"{name} - {t['again']} {since}." if reminder else f"{name} {t['since']} {since}."
        message = f"{head}\n{t['how']}"
        ok = False
        if self._opts.get(CONF_NOTIFY_HA, True):
            try:
                await self._hass.services.async_call(
                    "persistent_notification", "create", {"title": title, "message": message, "notification_id": self._nid(key)}
                )
                ok = True
            except Exception:  # noqa: BLE001
                _LOGGER.warning("Could not create the Home Assistant notification", exc_info=True)
        return ok
