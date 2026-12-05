# QOS Beta 1.21

**A Linux desktop that looks and moves like it was designed, not assembled.**
Frosted glass, spring animations everywhere, and its own launcher, apps and look: **QOS Aurora**.

© 2026 Zaid. QOS's own code, designs and wallpapers: all rights reserved. Bundled open-source parts keep their own licences (see Credits).

![QOS Aurora launcher](docs/aurora/launcher-glass.jpg)

> **QOS Aurora 1.0 beta.** First public release of the Aurora design. It's been tested in a real GNOME Shell, not yet on many PCs. Please report anything that looks wrong.

---

## Get QOS

### Already on Ubuntu 24.04 or newer? Switch without reinstalling
**QOS Switch** turns your Ubuntu into QOS and keeps all your files, apps, Wi-Fi and Windows dual boot. Open a Terminal and run these one at a time:
```
cd ~/Downloads
wget -O switch.zip https://github.com/ZAID654-code/qos/archive/refs/heads/switch.zip
unzip -o switch.zip
bash qos-switch/install.sh
```
Then restart. Later: `qos-switch-update` to update, `qos-switch-undo` to go back to Ubuntu, `qos-doctor` if something looks unchanged.

### Fresh install: QOS 5.2
1. Download **[iso52.zip](https://github.com/ZAID654-code/qos/archive/refs/heads/iso52.zip)** (about 1.7 GB) and unzip it.
2. Windows: double-click **join-windows.bat**. Mac/Linux: run **join-mac-linux.sh**. You get **QOS-Linux.iso**.
3. Write it to a USB stick (balenaEtcher, Rufus) or boot it in VirtualBox.

## What's in QOS Aurora
- **One design everywhere:** slate glass on the bar, menus, quick settings, calendar, notifications, volume pop-up, Alt-Tab, dialogs, overview and search
- **Frosted glass launcher** (moon button): search, category chips, Recent row, arrow keys
- **Quick settings** with rounded-square tiles and sliders in their own boxes
- **Lock screen:** date above a big clock, top-left; design your own in Appearance › Lock Screen
- **Motion:** menus spring open, tiles squish, notifications slide in, windows glide, Magic Lamp minimise, gentle wobbly windows, 3D cube, Coverflow Alt-Tab
- **Apps match the desktop:** accent pill sidebars, rounded cards, Aurora light and dark palettes, Papirus icons
- **Wallpapers:** Daylight (dawn, sky, dusk, starry midnight through the day) and Orbit for dark mode
- **QOS apps:** Appearance, Welcome, Index (Super+F or Alt+Space), Import Files, Install VS Code
- **Desktop widgets:** glass clock, live weather, CPU, memory, battery and disk on your desktop
- **QOS Hub:** every tool as a button: screen text, colour picker, battery charge limit, Wi-Fi QR, send files to your phone, update and clean
- **Toolkit:** `qos` command with 30+ tools, screen text copy (Super+Shift+T), colour picker, focus and pomodoro, battery charge limit, Wi-Fi QR, file sharing to your phone, 17 Files right-click actions. **[All 110 features](FEATURES-AURORA.md)**
- **Light by design:** battery saver pauses heavy effects on battery; Calm / Normal / Snappy animation speed

![Quick settings](docs/aurora/quick-settings.jpg) ![Widgets](docs/aurora/widgets.jpg)

![QOS Hub](docs/aurora/hub.png)

## Older release: QOS 5.1

1. Download **[iso51.zip](https://github.com/ZAID654-code/qos/archive/refs/heads/iso51.zip)** (about 1.7 GB).
2. Unzip it.
3. Windows: double-click **join-windows.bat**. Mac/Linux: run **join-mac-linux.sh**. You get **QOS-Linux.iso**.
4. Boot it in VirtualBox or write it to a USB stick (balenaEtcher, Rufus).

**Moving from Windows or Ubuntu:** in the installer pick *Install alongside* to keep the old system (dual boot), then open **Import Files** in QOS to copy your stuff. Pick *Erase disk* only after your files are backed up.

**VirtualBox, for smooth animations:** 4 GB RAM or more · Display → Graphics Controller **VMSVGA** · tick **Enable 3D Acceleration** · Video Memory **128 MB**.

## QOS 4.0: rebuilt from scratch

QOS 4.0 is a new base: **Debian 13 + GNOME 48**, with its own design. One font (Inter), one dark palette, native apps that all look and move the same.

![Apps](docs/v4/apps.png)

- **QOS bar:** one floating glass bar at the bottom: QOS button, pinned apps with hover ripple and running dots, status pills, date and time
- **Liquid glass (4.1):** the bottom bar is a real lens: it bends and frosts the wallpaper at its edges, with colour fringing and a rim light (own shader, `linux/q4/qos@qos.os`)
- **Wine (4.1):** run Windows .exe programs
- **Blurred glass** on the, overview and app folders (Blur my Shell)
- **QOS shell theme:** pill buttons, 24 px rounded menus, quick settings, notifications and dialogs
- **QOS wave wallpaper** and new QOS mark
- **Native GNOME apps:** Files, Web, Terminal (Ptyxis), Text Editor, Software (Flathub: Chrome, VS Code, Spotify, Steam...), Weather, Calendar, Music, Clocks, Calculator, Camera, Papers, System Monitor, Settings
- **Windows-style:** snap layouts (Tiling Assistant), Super+E Files, Super+I Settings, Ctrl+Shift+Esc Task Manager, Super+Shift+S snip, Super+V clipboard history, Super+N notifications, Super+D desktop, firewall on
- **macOS-style:** Super opens the overview, Super+A all apps, hot corner, type to search, night light, Quick Settings
- **Phone link:** GSConnect (Android and iPhone via KDE Connect)
- **Light:** 1.1 GB ISO, zram, no lock screen, opens straight to the desktop
- **Installer:** Install QOS (Calamares), works offline for the bootloader
- **4.2:** Bluetooth, laptop Wi-Fi and sound drivers, power modes, Quick Look (Space), automatic security updates, restore points, backups, VPN, firewall app, scanners, gaming mode. Full list: [FEATURES-4.md](FEATURES-4.md)
- **4.3:** QOS lock screen (Super+L; live password: `live`) with QOS avatar and styled clock and password field, QOS Welcome setup on first login (dark/light, accent colour, wallpaper, apps), liquid glass behind Quick Settings and the calendar, Notes (Gnote), Paint (Drawing), To-do (Errands)

| Welcome | Lock screen |
|---|---|
| ![Welcome](docs/v4/welcome.png) | ![Lock](docs/v4/lock.png) |

- **4.4:** QOS look: light sky wallpaper with the blue orb and white arcs, light apps, dark slate glass bar, moon-and-star start button, Manrope font. Firefox is now the browser (pages load reliably). Lighter glass shader for smoother motion in VMs.
- **4.5:** Activity Bar (a capsule in the bar showing what is playing, with back / play / next, springs in and out), Index (find any file on the drive as you type, Super+F), dynamic wallpaper that changes through the day, Magic Lamp minimise animation
- **5.1:** **Import Files** app: copy Desktop, Documents, Downloads, Pictures, Music, Videos from a Windows or Ubuntu drive (read-only, BitLocker and Fast Startup explained), **Restart into Windows** in one click, dual-boot clock fix. **VS Code** installs natively from Microsoft in one click and runs with software rendering inside VMs (the Flathub version froze in VirtualBox). NTFS, exFAT, BitLocker tools. Welcome has a "Make it yours" page: Extensions, Tweaks, Import, VS Code.
- **5.0:** windows glide in and out (Burn My Windows, Glide), 3D cube when switching desktops (Desktop Cube), Magic Lamp minimise, Index fixed (Super+F), Esc closes Welcome

![Index](docs/v4/index.jpg)

- Config and sources: `linux/q4/`

## QOS 3.x tour


### Icons
One QOS icon set: same shape, same light, same glyph style for every app.

![Icons](docs/v3/icons.png)


### Welcome
A floating glass card over your wallpaper with a four-step setup the first time you log in: layout, wallpaper, accent colour, apps.

![Welcome](docs/v3/welcome.png)

| Pick your layout | Pick your wallpaper |
|---|---|
| ![Layout](docs/v3/welcome-layout.png) | ![Wallpaper](docs/v3/welcome-wallpaper.png) |

### Launchpad
Every app in one full-screen glass grid. Type to search, arrows + Enter to open, categories on top. Opens from the first dock icon or **Meta+F1**.

![Launchpad](docs/v3/launchpad.png)

### Store
QOS's own app store: Chrome, VS Code, Spotify, Discord, Steam, OBS, Blender, GIMP, LibreOffice and the whole of Flathub. One click to install, live progress, then Open.

![Store](docs/v3/store.png)

### Control Center
**Meta+C** or the dock. Liquid Glass, Dark Mode, Tiling, Auto Look, Focus, UI Sounds, Low Power, Mac / Night layout, Phone (KDE Connect), brightness, volume, sleep, restart, shut down.

![Control Center](docs/v3/control-center.png)

### Activity
Live CPU, memory, network and disk graphs, plus the running kernel.

![Activity](docs/v3/activity.png)

### Desktop widget
A clock, date and live weather card on real liquid glass, sitting on the desktop.

### Apps
Notes, Clock, Paint, Music, Calendar, Calculator, Photos, Weather, Keyboard Shortcuts, Backup. All with WebGL liquid glass and spring animations.

![Notes, Clock, Paint](docs/v3/apps-notes-clock-paint.png)
![Music](docs/v3/music.png)
![Calendar and Calculator](docs/v3/calendar-calculator.png)

### Wallpapers
Four QOS wallpapers made for the glass: Aurora, Night, Lagoon, Dune. Aurora by day, Night after 7 pm.

![Wallpapers](docs/v3/wallpapers.png)

---

## What's inside

| | |
|---|---|
| **Liquid Glass** | Own KWin effect (`linux/qosglass`): a lens shader that bends the light behind the dock, top bar, menus, popups, notifications and widgets |
| **Motion** | Magic lamp minimise, wobbly windows, glide, sheet dialogs, morphing popups, one spring curve in every QOS app |
| **Layouts** | Mac (glass top bar + magnifying dock) or Night (one floating dock with Start) |
| **QOS Kernel** | Linux 6.1 built by QOS (`6.1.192-qos`): fully preemptive, 1000 Hz, MGLRU, BBR. Debian's kernel is kept as "safe kernel" |
| **Apps runtime** | QOS apps run in a tiny WebKit window (`qos-webapp`), not Chromium |
| **Browser** | GNOME Web (Epiphany). Chrome and Firefox are in the Store |
| **Base** | Debian 12 + KDE Plasma 5.27, installer: Calamares |
| **Light** | zram swap, no file indexing, no update nagging |

Full feature list: [FEATURES.md](FEATURES.md) · Plans: [PLAN-3.0.md](PLAN-3.0.md) · Older versions: [CHANGELOG.md](CHANGELOG.md)

## Keyboard

| Keys | Does |
|---|---|
| Meta+F1 | Launchpad |
| Meta+Space | Search (Spotlight) |
| Meta+C | Control Center |
| Meta+V | Clipboard history |
| Meta+Shift+4 / Meta+Shift+S | Screenshot a region |
| Meta+/ | All shortcuts |
| Meta+W | Overview |
| Meta+T | Tile editor |

## FAQ

**Black screen?** Pick `QOS Linux (no 3D)` in the boot menu, or turn on 3D acceleration in VirtualBox.
**Glass looks flat?** It needs the background behind it to have colour; it is strongest with 3D acceleration on.
**Install to disk?** Open **Install QOS** from Launchpad.

---

QOS Mobile, a 1-bit pocket OS: open the site on your phone and add it to your home screen. Android app: QOS.apk


## Credits
QOS bundles these open-source GNOME Shell extensions, unchanged, under their own licences (GPL): Dash to Panel (jderose9 and contributors), Blur my Shell (aunetx), Burn My Windows and Desktop Cube (Simon Schneegans), Compiz alike Magic Lamp and Compiz windows effect (hermes83), Coverflow Alt-Tab (palatis and contributors), Caffeine (eonpatapon), GSConnect (Andy Holmes), AppIndicator support (Ubuntu). Icons: Papirus (Papirus Development Team). Font: Manrope (SIL Open Font License). Thank you.
