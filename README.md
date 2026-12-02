# QOS
© 2026 Zaid. All rights reserved.

QOS Mobile, a 1-bit pocket OS. Open the site on your phone and add it to your home screen.
Android app: QOS.apk

## QOS Linux 2.5

Download: https://github.com/ZAID654-code/qos/archive/refs/heads/iso25.zip (unzip, run join-windows.bat, boot the ISO).

![desktop](docs/qos25-desktop.png)

- **QOS Kernel:** Linux 6.1 built by QOS (`6.1.192-qos`): fully preemptive, 1000 Hz, MGLRU, BBR, zstd modules. Debian's kernel stays in the boot menu as "safe kernel". Config: `linux/kernel/`.
- **Style first:** dark glass top bar and dark theme (Mac layout × LunariaOS dark), full animations and full glass even without 3D.
- **Black screen fix:** on software graphics (VirtualBox/QEMU without 3D) Plasma now draws in software, so the desktop and bars always appear.
- **Layout switch:** Control Center → Mac Layout off = LunariaOS-style single floating dock with Start.
- **Smoother compositor:** KWin set to prefer smooth animations.

## QOS Linux 2.4

Download: https://github.com/ZAID654-code/qos/archive/refs/heads/iso24.zip (unzip, run join-windows.bat, boot the ISO).
VirtualBox: Display → Graphics Controller **VMSVGA**, **Enable 3D Acceleration**, 128 MB video memory.

![installed](docs/qos24-installed.png)
![apps](docs/qos24-apps.png)

- **Install to disk fixed and tested:** the installed system had no initramfs (would not boot). Fixed in `qos-postinstall`; an installed system was then booted to the desktop with its new user auto-logged in.
- **New glass apps:** Calculator, Photos, Calendar, Keyboard Shortcuts (Meta+/).
- **Control Center:** Low Power mode, Phone (KDE Connect: Android and iPhone).
- **Backup app:** one click, your home folder to USB or any folder.
- **Search:** unit and currency conversion. **Live wallpapers** available. Two new QOS wallpapers: Lagoon and Dune.
- **Faster start:** duplicate network, polkit and accessibility helpers no longer autostart.
- **[FEATURES.md](FEATURES.md): 95 of 100 built.**

## QOS Linux 2.3

Download: https://github.com/ZAID654-code/qos/archive/refs/heads/iso23.zip (unzip, run join-windows.bat, boot the ISO).

![desktop](docs/qos23-desktop.png)
![control center](docs/qos23-control.png)

- **Chromium gone.** Epiphany (WebKit) is the browser and all QOS apps run on a tiny WebKit runtime (`qos-webapp`). ISO is 92 MB smaller and apps open much faster.
- **Glass dock and top bar:** dock background is almost clear, stronger lens, so the real QOS Liquid Glass is the dock.
- **Animations everywhere:** spring entrances, press-squish, window aperture, morphing popups, see-through moving windows, maximise/fullscreen/login animations, plus magic lamp, wobbly, glide, sheet.
- **Control Center is a real popover:** no title bar, top-right, closes when you click away.
- **100 features list:** see [FEATURES.md](FEATURES.md) (85 built, 15 planned).
- Config: `linux/kde23/`.

## QOS Linux 2.21

Download: https://github.com/ZAID654-code/qos/archive/refs/heads/iso221.zip (unzip, run join-windows.bat, boot the ISO).

![control center](docs/qos221-control.png)
![music](docs/qos221-music.png)

- **Control Center (Meta+C or dock):** liquid-glass tiles for Liquid Glass, Dark Mode, Tiling, Auto Look, Focus (do not disturb), UI sounds; display and sound sliders; sleep / restart / shut down. Reads the real system state.
- **Music:** iPod-style player for your Music folder (syaOS / ryOS idea), spinning disc, seek, next/prev, space to play.
- **Auto Look:** light theme + aurora by day, dark theme + night wallpaper after 7 pm (macOS / deepin).
- **Spotlight:** centered search on Meta+Space or Alt+Space, or just start typing on the desktop.
- **Dock:** Notes, Clock, Paint, Music, Control Center; duplicate search icon removed.

## QOS Linux 2.1

Download: https://github.com/ZAID654-code/qos/archive/refs/heads/iso21.zip (unzip, run join-windows.bat, boot the ISO).

![desktop](docs/qos21-desktop.png)
![apps](docs/qos21-apps.png)

- **Layout:** glass top bar with global menu, magnifying + bouncing Latte dock, traffic-light windows, Launchpad grid (Super+F1).
- **QOS Liquid Glass, always on:** KWin lens effect on top bar, dock, menus, popups, notifications. Lighter lens on software graphics. Toggle: "Liquid Glass" app.
- **From other OSes:** wobbly windows + glide (LunariaOS smooth motion), auto-tiling toggle (COSMIC, Bismuth), hot corners: top-left overview, bottom-right desktop (elementary / Nitrux), day/night dynamic wallpaper (deepin), zram swap (Garuda), global menu + centered dock (Cutefish / Lingmo).
- **New apps:** Notes, Clock (world clock, stopwatch, timer), Paint (daedalOS / ryOS style), all with WebGL liquid glass.
- **Chromium fix:** software-GL flags in VMs.
- **Lighter:** file indexing off, Discover notifier off.
- **Config and source:** `linux/kde21/`, `linux/apps21/`.

## QOS Linux 2.0: QOS Night

![desktop](docs/qos20-desktop.png)
![start](docs/qos20-start.png)
![weather](docs/qos20-weather.png)

- **QOS Night design:** navy and blue colour scheme, original wave wallpaper, Papirus-Dark icons, and nothing macOS-styled.
- **Dock:** one floating glass dock with the start button, pinned apps, tray, clock and trash. No top bar.
- **Start menu:** a glass grid launcher with categories and search. Super opens it.
- **QOS Liquid Glass:** the KWin effect refracts real windows behind the dock, menus, popups and notifications.
- **New app, QOS Weather:** a real forecast (Open-Meteo, no key), with WebGL liquid-glass cards and saved cities.
- **No lock screen:** autologin, never locks.
- **Black-screen fixes:** a working splash, software Plasma drawing on VirtualBox, and a "no 3D" boot entry.
- **Config:** `linux/kde20/`.

## QOS Linux 1.5 (previous)

![QOS 1.5 desktop](docs/qos15-desktop.png)
![QOS icons](docs/qos15-icons.png)

**Desktop and apps**
- **Desktop:** KDE Plasma 5.27 on X11, styled like macOS, with a menu bar that shows the open app's menus (global menu), a floating dock and a trash.
- **QOS Liquid Glass:** a custom KWin effect (`linux/qosglass`) that blurs and *refracts* real windows behind the dock, menu bar, menus, popups and notifications. It bends light at the curved edges, splits it into a rainbow fringe and adds a specular rim.
- **QOS Welcome:** a first-run page built with the WebGL liquid-glass kit.
- **Icons:** an original QOS icon set (`linux/icons/gen.py`), with Papirus filling in the rest. No Apple assets.
- **Theme:** WhiteSur-Liquid (Plasma, Kvantum, window decorations) with traffic-light buttons, and the Inter font.
- **Apps:** Dolphin (Files), Konsole, Kate, Okular (Preview), Gwenview (Photos), Spectacle, KCalc, Ark, Chromium.

**Store and system**
- **App Store:** Discover + Flathub. Google Chrome, Microsoft VS Code and thousands of other apps install with one click. Updates come through Discover.
- **Shortcuts:** Super+Space search (KRunner), Super+W Overview, Super+Tab switcher, Shift+Super+3/4/5 screenshots.
- **Boot:** Plymouth splash (QOS logo, thin progress bar), quiet boot, SDDM, original startup chime.
- **VM support:** see [VM.md](VM.md).

**Build:** `linux/build.sh` (Debian 12 rootfs), then copy `linux/kde15/` over it, build `linux/qosglass` with `kwin-dev`, then mksquashfs + grub-mkrescue.
**Download:** branch `iso15`: Code → Download ZIP, unzip, run `join-windows.bat`.

QOS © 2026 Zaid. QOS Liquid Glass is based on KWin's blur effect (GPL-2.0-or-later, KDE contributors). Theme by vinceliuice (WhiteSur, GPL-3.0). Glass kit by DivveFlow.
