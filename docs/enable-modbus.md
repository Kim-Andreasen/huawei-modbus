# How to turn on Modbus on your Huawei solar system

**Time needed:** about 5 minutes. **Difficulty:** easy. You only click and choose from lists. You do not type any code.

Huawei Modbus (the integration in this repository) reads your solar data directly from your Huawei system over your home network.
For that to work, one switch must be turned on in Huawei's own web portal. This guide shows you exactly where it is.

---

## Before you start

You need:

1. **A computer** on the same home network as your solar system (a phone also works, but a computer is easier).
2. **Your normal FusionSolar login** (the same one you use to look at your solar data). No special account is needed.
   If you do not see the **Configuration** tab in step 3, your account may not have enough rights on this plant. In that case ask the company that installed your system.
3. **Nothing else reading the system at the same time.**
   The Huawei controller (EMMA) accepts **one** Modbus client at a time. If you already use another integration or program that talks Modbus to the system (for example another Home Assistant integration or a charger), turn it off first. Otherwise one of them will be disconnected over and over.

> **Good to know:** Turning Modbus on does not change how your system works. It only allows other programs on your home network to read the values.

---

## Step 1 - Log in to FusionSolar

1. Open the **FusionSolar web portal** for your region in your web browser.
2. Log in with your normal FusionSolar account.

---

## Step 2 - Open "Monitoring"

At the top of the page, move the mouse over **Monitoring**. A small box opens. Click **Monitoring** inside that box.

![The FusionSolar top menu with the Monitoring box open](images/step1_monitoring_menu.png)

You now see a list with your plant (your solar installation). **Click the name of your plant.**

---

## Step 3 - Find the right device and open "Configuration"

1. On the left side you see a tree with your plant and the devices below it.
   Click the **controller** (the EMMA). It is the entry **above** `Inverter-1`. It does not have the word "Inverter" in its name.
   *(If you do not have an EMMA, click your inverter instead. The next steps look almost the same.)*
2. At the top of the page you see these tabs: **Details, Device Management, Alarm Management, Historical Information, Configuration**.
   Click **Configuration**.

![The tabs on the device page. Click Configuration](images/step3_configuration_tab.png)

If there is no **Configuration** tab, see "Before you start" above: your account may not have enough rights on this plant.

---

## Step 4 - Turn Modbus-TCP on

1. Scroll **all the way down** the page until you see the heading **Modbus-TCP**.
2. Set the three fields exactly like this:

| | Field | Set it to |
|---|---|---|
| 1 | **Connection** | **Enable** (on some versions it is called **Enable (unrestricted)**. Choose that one) |
| 2 | **TLS encryption** | **Disable** |
| 3 | **Client IP address** | **0.0.0.0** (this means "allow any device on my home network") |

3. Click **Save** (number 4 in the picture).

![The Modbus-TCP section with the three fields and the Save button marked 1 to 4](images/step4_modbus_tcp.png)

The **Save** button is grey while nothing has changed (as in the picture). It becomes clickable when you change a field. After you click it, wait a few seconds and click **Refresh** to check that your settings are still there.

**That is it. Modbus is on.**

---

## Step 5 - Find the IP address of your system

The next program needs to know where on your home network your system is. This is its **IP address**. It looks like `192.168.1.50`.

- Log in to your **router** (the box that gives you internet). Look for a list called *Connected devices* or *Network clients*.
- Find your Huawei device (the EMMA or the inverter) and write down its IP address.

Tip: ask your router to always give this device the same address ("fixed IP" or "static lease"). Then the address never changes.

The port number is **502**. Almost everybody uses that one.

---

## Safety note

Modbus has **no password**. Anyone who can reach port 502 on your network can read your system.

- Keep it inside your home network.
- **Never** open or forward port 502 in your router to the internet.

---

## If something does not work

| Problem | What to do |
|---|---|
| I cannot see the **Configuration** tab | Your account may not have enough rights on this plant. Ask your installer. |
| I cannot see a **Modbus-TCP** heading | Scroll further down. If it is still not there, your system may need a software update from your installer. |
| The connection keeps dropping | Something else is also talking Modbus to the system. Turn the other program off. Only one at a time works. |
| Nothing connects at all | Check that the IP address is right and that **TLS encryption** is **Disable**. |

---

## Next step

Install the **Huawei Modbus** integration in Home Assistant and enter the IP address from step 5 and port `502`. See the main [README](../README.md) for how.
