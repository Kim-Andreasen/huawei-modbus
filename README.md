<p align="center"><img src="docs/branding/GitHub_README_Banner_1280x320.png" alt="Andreasen Studios" width="100%"></p>

# Huawei Modbus

Home Assistant integration that reads a Huawei solar system **locally over Modbus TCP** - no cloud, no account.

> [!WARNING]
> ## BETA SOFTWARE - USE AT YOUR OWN RISK
> This integration is **beta software**. It is under active development, has been tested on a very limited set of hardware, and **may contain bugs, show wrong values or stop working after an update**.
> - **You use it entirely at your own risk.** It is provided "as is", without warranty of any kind (see the [licence](LICENSE)). The authors are not responsible for any damage, data loss, wrong readings, lost savings or problems with your Home Assistant, inverter, battery or electrical installation.
> - It is **read-only**: it never writes to your plant. Even so, a Modbus connection can disturb other software that talks to the same device - only one program should talk to the EMMA at a time.
> - Do **not** use it for safety-critical decisions or for automations where a wrong value could cause harm. Check important values in the official FusionSolar app.
> - This is an independent, unofficial project. It is **not affiliated with, endorsed by or supported by Huawei**. "Huawei", "SUN2000", "LUNA2000" and "EMMA" are trademarks of their owners.
> - Found a problem? Please open an [issue](https://github.com/Kim-Andreasen/huawei-modbus/issues) and include the diagnostics file (addresses and serial numbers are redacted).

![Overview](docs/images/shot_overview.png)

## What it reads
- **EMMA** (optional): solar, house, grid and battery power, daily / monthly / yearly / total energy.
- **Meter** (EMMA built-in): per-phase voltage, current, power, energy.
- **Inverter** (SUN2000): AC/DC power, PV strings (voltage, current, power), temperatures, status, alarms.
- **Battery** (LUNA2000-S0): the whole battery plus up to **2 towers with up to 3 modules each** (max. 6 modules): state of charge, power, voltage, current, temperatures, energy counters.

What exists in your system is detected while you add the integration, and you can correct it before saving.
- **Battery estimate** (calculated): charging / discharging / idle, 1-minute average power, usable level (your end-of-discharge and end-of-charge levels count as 0 % and 100 %) and the time until full or empty. It respects the battery's maximum charge / discharge power.

## Dashboard included
The integration brings its own dashboard, so there is nothing to install or configure. Setting up the integration adds a **Huawei Modbus** page to the sidebar, and removing or disabling the integration takes it away again. If you already have a dashboard at the address `/huawei-modbus`, the integration leaves yours alone and adds no page of its own; you can then add the card `custom:huawei-modbus-stats-card` to any dashboard yourself. The page is built like the IGLU Modbus card: a menu on the left (Overview, Statistics, EMMA, Inverter, Battery, **Alarms**), a header with the logo, a **Live** counter, a theme button (follow Home Assistant / light / dark) and a 24 hours / 7 days selector. Graphs keep the last value and only show a gap when a sensor really is unavailable. The card follows the chosen **language** (Automatic / English / Dansk), including state names.

## Alarms
The inverter reports its alarms as three bit masks. The integration decodes each bit and keeps an **alarm log** in Home Assistant with start time, end time and duration.
- **Check** on one entry, or **Check all**, only marks it as seen in Home Assistant. Nothing is written to the plant.
- Service `huawei_modbus.acknowledge_alarms` does the same from automations (optional `id`).
- Every alarm that starts or ends fires the event `huawei_modbus_alarm` (`key`, `type`, `state`, `text`) for your automations.

### Alarm messages
Every alarm or warning also creates a **Home Assistant notification** (title "Huawei alarm" / "Huawei warning", text "<name> since 17 Dec, 10:47." and a hint to press **Check**). The text follows the **language** option and the time follows the integration's **time zone** setting.
- One message per signal until it is checked: if a signal ends and comes back while it is unchecked, nothing new is sent. After **Check** (or **Check all**) the message disappears and the next occurrence sends again.
- Alarms that are still active and unchecked are repeated every 12 hours. Warnings are sent once.
- Nothing is sent when an alarm ends.
- Options **Send alarm messages to Home Assistant** and **Also send messages for warnings** (both on by default) are in the integration options.
- Everything happens inside Home Assistant. Nothing is written to the plant.

## Requirements
- Modbus TCP enabled on the EMMA (or on the inverter if you have no EMMA). Not sure how? See the step-by-step guide: [How to turn on Modbus](docs/enable-modbus.md).
- The IP address of that device (port 502).

## Installation
1. **Home Assistant 2026.11 or newer (Marketplace):** press the button below, then download **Huawei Modbus**. Until it is in the default catalog, the Marketplace needs a connected GitHub account for this.

   [![Add to Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Kim-Andreasen&repository=huawei-modbus&category=integration)

   **Older Home Assistant (HACS):** open HACS, menu (three dots) > **Custom repositories**, add `https://github.com/Kim-Andreasen/huawei-modbus` as category **Integration**, then download **Huawei Modbus**.

   **Manually:** follow the [install guide](docs/install-and-setup.md), or copy `custom_components/huawei_modbus` to your Home Assistant `custom_components` folder.
2. Restart Home Assistant.
3. Add the integration **Huawei Modbus** and enter the IP address.

Only one program should talk to the EMMA at a time: disable other Huawei Modbus integrations first.

## Options
- Language: Automatic (follow Home Assistant), English or Dansk. Used by entity names, state names and the dashboard.
- Update interval for live values (default 15 s, minimum 5 s). Slower values (module data every minute, device information every 6 hours) are read less often.
- Time zone for the shown clock times (default: Home Assistant's own time zone).

## Known limitations
- Read-only: writing to the plant (for example battery control) is not supported.
- The meaning of some alarm bits is taken from public documentation and not verified on every hardware version; alarm mask 3 in particular. Unknown bits are logged as a warning with their register and bit number, once each time they appear.
- Time until full / empty is an estimate from the recent average power; it is not shown when the battery is idle.
- Only one program should talk to the EMMA at a time.
- One system per Home Assistant: a second system cannot be added.

## Notes
- A block of registers that the device refuses is retried with an increasing delay (1 min up to 1 h) instead of every update.
- Diagnostics can be downloaded from the device page; addresses and serial numbers are redacted.

## Contact
Write to me through the [contact form on ka-studios.dk](https://www.ka-studios.dk/en/contact/). For bugs, please open an [issue](https://github.com/Kim-Andreasen/huawei-modbus/issues).

## Screenshots

![Statistics](docs/images/shot_stats.png)
*Statistics: today's yield, consumption, energy flow and a day/month/year/lifetime energy chart.*

![Inverter](docs/images/shot_inverter.png)
*Inverter: PV strings, 24-hour power, grid output and device details.*

![Battery](docs/images/shot_battery.png)
*Battery: every tower and module with state of charge, power, voltage and temperature.*

![EMMA](docs/images/shot_emma.png)
*EMMA: live values, energy counters and meter data per phase.*

![Integration options](docs/images/shot_options.png)
*Options: language, update interval, time zone (and the two alarm message switches).*
