# Install and set up Huawei Modbus in Home Assistant

**Time needed:** about 10 minutes. **Difficulty:** easy.

Before you start, turn on Modbus on your Huawei system: [How to turn on Modbus](enable-modbus.md).
You also need the **IP address** of your EMMA (or of your inverter if you have no EMMA).

---

## Step 1 - Install

From Home Assistant 2026.11, HACS is built in and called **Marketplace** (**Settings -> Marketplace**).

1. Press this button:

   [![Add to Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Kim-Andreasen&repository=huawei-modbus&category=integration)

2. Connect your GitHub account if Home Assistant asks for it (needed until Huawei Modbus is in the default catalog).
3. Add the repository and **Download** Huawei Modbus.
4. **Restart Home Assistant** (Settings -> System -> Restart).

> *Older than 2026.11:* open **HACS**, menu (three dots) -> **Custom repositories**, add `https://github.com/Kim-Andreasen/huawei-modbus` as category **Integration**, download **Huawei Modbus**, then restart.

> *Manual install instead:* copy the folder `custom_components/huawei_modbus` from this repository into the `custom_components` folder of your Home Assistant, then restart.

## Step 2 - Add the integration

1. Go to **Settings -> Devices & services**.
2. Click **Add integration** (bottom right).
3. Search for **Huawei Modbus** and click it.

![The Huawei Modbus integration page in Home Assistant](images/shot_integration.png)

(The picture shows the finished result: one hub with all its devices.)

4. Fill in the form:

| Field | What to enter |
|---|---|
| **IP address** | The IP address of your EMMA (or your inverter if you have no EMMA), for example `192.168.1.50` |
| **Port** | `502` (leave it as it is) |
| **Language** | `Automatic` follows Home Assistant. You can also pick `English` or `Dansk`. |

5. Click **Submit**.

The integration now connects and **finds your system by itself**.

## Step 3 - Check what was found

A second window shows what the integration detected: your model, how many battery towers and battery modules you have, and so on.

- If it matches your system, just click **Submit**.
- If something is wrong, correct it in the form. A wrong number only hides or adds a few sensors.

Done. Your sensors appear under **Settings -> Devices & services -> Huawei Modbus**.

## Step 4 - Open the dashboard

Look for **Huawei Modbus** in the Home Assistant sidebar. The live values update every 15 seconds.

If you already have a dashboard of your own at the address `/huawei-modbus`, that one stays and is shown instead of the integration's page. You can also add the card `custom:huawei-modbus-stats-card` to any dashboard.

![Overview](images/shot_overview.png)

The menu on the left has **Overview**, **Stats**, **EMMA**, **Inverter**, **Battery** and **Alarms**. The dot next to **Alarms** is green when there is nothing to look at. It blinks **red** when an alarm is active and not checked, and **yellow** when only warnings are. The **Huawei Modbus** entry in the Home Assistant sidebar blinks in the same way, on every page.

## Step 5 - Options (optional)

Go to **Settings -> Devices & services -> Huawei Modbus**, click the gear icon next to your system and change what you need:

![The options of Huawei Modbus](images/shot_options.png)

| Option | What it does |
|---|---|
| **Language of the dashboard card** | `Automatic` follows the Home Assistant user. Pick `English` or `Dansk` to always use that language, also on tablets. |
| **Update interval for live values** | How often power and battery level are read. 15 seconds is a good default (5 to 300 seconds). |
| **Time zone for shown clock times** | Leave it on the Home Assistant time zone unless that one is wrong. It is used for the "about HH:MM" time on the battery and for the times in alarm messages. |
| **Send alarm messages to Home Assistant** | Creates one Home Assistant notification for each alarm or warning. It stays until you press **Check** on the Alarms page. Alarms that are still active and unchecked are repeated every 12 hours. |
| **Also send messages for warnings** | Warnings are sent once. Turn this off to get messages for alarms only. |

## Step 6 - Alarms

Open **Alarms** in the dashboard menu. Active alarms and warnings are listed at the top, with the newest first.

- **Check** (or **Check all**) only marks an entry as seen in Home Assistant. It removes the notification and stops the blinking. Nothing is ever written to your system.
- The **Alarm history** keeps the start time, the end time, how long it lasted and when it was checked.
- **All monitored signals** lists every alarm and warning that the integration watches, and whether it is on or off right now.

---

## If something does not work

| Problem | What to do |
|---|---|
| "Could not connect" | Check the IP address and that Modbus is turned on (see the Modbus guide). TLS encryption must be **Disable**. |
| "Connected, but no Huawei inverter answered" | Check the IP. Without an EMMA use the inverter's IP. |
| It connects and drops again and again | Another program is also using Modbus. Only **one** can be connected at a time. Turn the other one off. |
| I do not see **Huawei Modbus** in the integration list | Restart Home Assistant after installing, then press Ctrl+F5 in the browser. |
