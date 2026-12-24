"""Constants for the Huawei Modbus integration."""

from datetime import timedelta

DOMAIN = "huawei_modbus"
NAME = "Huawei Modbus"

CONF_EMMA_UNIT = "emma_unit_id"
CONF_INVERTER_UNIT = "inverter_unit_id"
CONF_HAS_EMMA = "has_emma"
CONF_PV_STRINGS = "pv_strings"
CONF_TOWERS = "towers"  # {"1": modules, "2": modules}
CONF_FAST_INTERVAL = "fast_interval"
CONF_LANGUAGE = "language"
LANGUAGES = ["auto", "en", "da"]  # auto = follow the Home Assistant user language
DEFAULT_LANGUAGE = "auto"
LEGACY_DOMAINS = ("huawei_emma", "huawei_solar")  # older integrations: their address / language are offered as defaults
CONF_TIME_ZONE = "time_zone"  # shown clock times; empty = Home Assistant's time zone

DEFAULT_PORT = 502
DEFAULT_EMMA_UNIT = 0
DEFAULT_INVERTER_UNIT = 2
DEFAULT_FAST_INTERVAL = 15
MIN_FAST_INTERVAL = 5
MAX_FAST_INTERVAL = 300

# Poll groups. "fast" follows the configured interval.
MEDIUM_INTERVAL = timedelta(seconds=60)
INFO_INTERVAL = timedelta(hours=6)

# Gentle on the EMMA: pause between requests and per-request timeout (seconds).
REQUEST_GAP = 0.05
REQUEST_TIMEOUT = 5.0

# A block the device refuses is retried after 1, 2, 4 ... minutes, at most every hour.
BACKOFF_BASE = 60
BACKOFF_MAX = 3600

# Battery estimate: the power is averaged over this many seconds so the time does not jump.
BATTERY_AVG_SECONDS = 60  # at least this long; never shorter than one update interval
BATTERY_ON_W = 50  # an average beyond this starts charging / discharging
BATTERY_OFF_W = 30  # ... and has to fall back below this to stop (hysteresis)
