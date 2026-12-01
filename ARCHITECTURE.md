# QOS Linux: architecture (as of 1.4, Dec 2026)

## Base
- **Distro:** Debian 12.15 (bookworm), amd64. **Init:** systemd.
- **Live system:** live-boot (squashfs, zstd). The user `qos` logs in automatically.
- **ISO:** `linux/build.sh` builds it. It debootstraps the rootfs, copies `linux/base/` + `linux/overlay/` + the web shell, runs `mksquashfs`, then `grub-mkrescue`. The result is a hybrid ISO that boots on BIOS and UEFI. The ISO is ~2.3 GB and gets split into 90 MB parts on `iso*` branches, because GitHub release uploads are blocked from the build environment.
- **Installer:** Calamares 3.2.61 is present but **broken**: the installed disk boots to a GRUB prompt.

## Display stack
- **X11** (Xorg 21.1), started by `startx` from tty1 (`~/.bash_profile` → `~/.xinitrc`).
- **Window manager / compositor:** xfwm4 4.18 with its built-in XRender compositor. It has no backdrop blur and no shader hooks.
- **Desktop:** XFCE 4.18 (xfdesktop, xfce4-panel at the top, whiskermenu, xfce4-settings). Plank is the dock. Config lives in `linux/xfce14/`.
- **Theme:** WhiteSur-Light/Dark-solid (third-party GTK theme). The icons are Papirus and the font is Inter.
- **QOS web shell** (`linux/shell-src/`, vanilla JS, built by `build.py`):
  - Up to 1.3 it was the whole desktop, running as a Chromium kiosk.
  - Since 1.4 it is the "QOS Apps" window.
  - It talks to `qos-daemon.py` on 127.0.0.1:7777 (Store/Flatpak, Wine `.exe`, system info, power). The API is described in `CONTRACT.md`.
  - Its glass is the SVG `feDisplacementMap` refraction in `lglass.js`, plus the WebGL kit `liquid-glass-webgl.js`.

## UI surfaces today
| Surface | Implementation | State |
|---|---|---|
| Boot splash | none (GRUB menu, then kernel text) | missing |
| Login | none (autologin) | missing |
| Menu bar | xfce4-panel: whiskermenu, window menu, systray, clock, actions | basic, no blur, no global menu |
| Dock | Plank (WhiteSur theme) | magnification works; no glass/blur |
| Windows | xfwm4 + WhiteSur traffic lights | works; no genie effect or Spaces |
| Launcher | whiskermenu / xfce4-appfinder | not Spotlight-like |
| Control/Notification Center | xfce4-notifyd, panel plugins | no real Control Center |
| Apps | Thunar, xfce4-terminal, Chromium, Firefox ESR, VSCodium, LibreOffice, GIMP, VLC… | preinstalled; real apps |
| App Store | QOS web Store (Flatpak via daemon) | inside QOS Apps only |

## Hard limits found
- **Blur and refraction:** xfwm4 can't blur or bend what's behind a window. Real Liquid Glass on the desktop needs a different compositor.
- **Global menus:** not available in XFCE without extra plugins (vala-panel-appmenu, which is unmaintained).
- **Performance:** good in VirtualBox (native GTK, no Chromium desktop).
