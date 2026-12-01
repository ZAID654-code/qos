# QOS: handoff for a new chat (1 Dec 2026)

Owner: Zaid (Jordan). Wants terse, honest answers, no yes-man. Low on credits: few steps.

## What QOS is
- **Linux**: Debian 12 live ISO. Openbox plus Chromium kiosk shows the QOS shell. User qos/qos.
- **Web**: https://project55541.websitepublisher.ai (loads app/qos.css and app/qos.js via jsDelivr @sha).
- **Phone**: Android APK and iPhone web app.

## Code (branch main)
- `linux/shell-src/`: shell source plus `build.py` (concatenates into dist/linux/index.html and dist/app/index.html). Later files override earlier ones. Linux-only code is gated on `linuxMode()` (html.qoslinux). The 1.3 desktop is `desk13-*` (html.desk13).
- `linux/build.sh`: builds the ISO (Linux or WSL, root, ~15 GB). mksquashfs zstd 19, xz initrd, ISO ~2.13 GB.
- `linux/overlay/usr/local/bin/qos-daemon.py`: daemon on 127.0.0.1:7777, X-QOS-Token. Endpoints: /launch /run (Wine) /apps /icon /sys /hw /set /power /wifi /flatpak /install /updates.

## Versions
- **1.2**, branch `iso12`: preinstalled apps (LibreOffice, GIMP, VSCodium, Firefox, VLC, Wine…), new Store, Software Update, Lite mode in VMs.
- **1.3**, branch `iso13`, current: laptop desktop instead of the phone UI.
  - Menu bar, dock, Launchpad.
  - Real draggable/resizable windows.
  - Desktop Control Centre drop-down.
  - Desktop login screen.
  - New icons, with a letter fallback for Linux app icons.
  - Get it: download the iso13 ZIP, unzip, run join-windows.bat. Boots in QEMU.

- **1.4**, branch `claude/qos-1.4` (code only, ISO NOT built yet):
  - Setup wizard: centred two-pane card on the desktop (`desk13-wide.css`).
  - App pages: centred column, desktop-size rows/buttons. Settings/Notes/Reminders: sidebar + detail pane (`desk13-wide.js`, `D13_SPLIT`).
  - Shortcuts: Ctrl+M minimise, Ctrl+` next window, Ctrl+Alt+L lock, Super = Launchpad (plus existing Ctrl+Q/W, F4).
  - Install-to-disk fix in `build.sh`: kernel no longer excluded from the squashfs (installed disk had no kernel → GRUB prompt); GRUB BIOS+UEFI packages ensured in rootfs. Untested until an ISO is built and installed in a VM.

- 1.4 also: own window style (buttons on the right, monochrome, not macOS), flatter dock; Settings → Bluetooth / Printers / USB & drives (open blueman, system-config-printer, file manager at /media); licence cleanup + /usr/share/qos/SOURCE.txt (GPL written offer, 3 years).
- Trademark (Dec 2026 quick search, not legal advice): no live US "QOS" mark for an OS found; "Q-OS" (US serial 87821140) lists operating systems, status unconfirmed; "Q:OS" (QOMPLX, registered) is business SaaS. EU not checked. Check USPTO TSDR + EUIPO eSearch before a wide release.

## Zaid's PC (Windows)
- VirtualBox VM "QOS": 4 GB, 4 CPU, VMSVGA, 3D acceleration on.
- It still has the 1.2 ISO attached. Attach the joined 1.3 ISO in Settings → Storage.
- Don't accept the QOS Terms for him.

## Known problems / next
- Build the 1.4 ISO (needs the rootfs at /home/claude/qos-linux, not in this repo) and test install-to-disk in VirtualBox (BIOS and EFI).
- Other app pages (Store, Files, Music…) still single-column; add them to D13_SPLIT only if their first page is a list.
- Ideas: a file manager with desktop icons, keyboard shortcuts.
- GitHub Releases are blocked (403) and assets must be under 2 GiB, so the ISO is split into parts.
