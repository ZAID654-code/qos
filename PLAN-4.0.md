# QOS 4.0 plan: something you'd pick over Windows

## Why 3.x feels bad (honest)
1. **Mixed parts.** KDE apps, GTK apps, web apps, a macOS theme, Kvantum and my glass apps each draw differently, so fonts, colours, corners and motion don't match.
2. **Old base.** Debian 12 ships KDE Plasma 5.27 (2023). Newer desktops are much smoother and have native blur, rounded corners and floating panels.
3. **No 3D in the VM.** Without 3D acceleration everything is drawn by the CPU. Nothing will feel smooth like that, on any OS.

## The fix: rebuild on one modern base, one design language
- **Base:** Debian 13 with **KDE Plasma 6** (2025): smoother compositor, Wayland, native floating panels, better effects. Or **GNOME 48**: the smoothest and most consistent desktop on Linux today, with one app style everywhere.
- **One look:** one font (Inter), one colour palette, one corner radius, one icon set (the QOS icons), one animation curve, used by every part: shell, apps, settings, dialogs, login and boot.
- **Native apps, not web pages:** use the desktop's own apps (Files, Settings, Text Editor, Music, Photos, Calendar, Clock, Calculator, Weather) themed to QOS. Keep only the QOS apps that have no native match (Launchpad, Store, Control Center).
- **Liquid glass:** native blur plus my lens effect ported to the new compositor, on the panel, dock, menus and Launchpad.

## Best features from other OSes (only ones that make daily use better)
- **macOS:** Spotlight, Launchpad, dock magnify, Quick Look (Space to preview), window genie, Mission Control, hot corners
- **Windows 11:** snap layouts, Win+key shortcuts, clipboard history, quick settings, Task Manager, screen recorder, run .exe (Wine), Store, firewall on
- **LunariaOS / elementary:** calm dark palette, single floating dock, clean settings
- **COSMIC / Pop!_OS:** auto-tiling toggle
- **GNOME:** Activities overview with workspaces, gestures
- **ChromeOS:** fast boot and auto updates
- **Garuda:** zram, system snapshots before updates (Timeshift)
- **Android / iPhone:** KDE Connect / GSConnect phone link

## How it gets tested
- Every build: boot, then screenshots of desktop, Launchpad, Settings, Files and Store, sent to you before upload.
- A VirtualBox setup guide with 3D on, plus a check screen that warns if 3D is off.
