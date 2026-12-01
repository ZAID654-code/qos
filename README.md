# QOS
© 2026 Zaid. All rights reserved.

QOS Mobile, a 1-bit pocket OS. Open the site on your phone and add it to your home screen.
Android app: QOS.apk

## QOS Linux 1.5: macOS-style desktop with Liquid Glass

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
