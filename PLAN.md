# QOS Linux: plan (macOS-quality + Liquid Glass)

## Stack decision (the smallest change that can do blur and glass)
xfwm4 can't blur. **Switch the desktop to KDE Plasma 5.27 on X11** (it's in Debian 12, so no custom builds):
- **KWin** has a real backdrop blur (dual-Kawase, cached), shader effects, Overview/Exposé, Spaces, window snapping, minimize animations, and GPU detection with a software (XRender) fallback.
- **Global menu** comes built in (Plasma's Global Menu applet).
- **KRunner** works as the Spotlight launcher (apps, files, calculator, web search). Plasma also has a Control-Center-style system tray, notification stacking, SDDM for the login screen, and Plymouth for the boot splash.
- **Qt and GTK apps** can be themed the same (Kvantum + Breeze GTK).
- **Liquid Glass refraction** on the desktop would be a small custom KWin effect (a GLSL shader using the same lens math as `liquid-glass-webgl.js`). It's only enabled when a real GPU is present. Without one: blur → frosted solid colours.
- **Risk:** Plasma uses more RAM than XFCE (~600 MB vs ~400 MB idle). Measure it in Phase 1; if it's too slow in a 4 GB/2-core VM, stay on XFCE and add picom blur.

## Phases (each one: build the ISO → boot in QEMU → screenshots → commit)
1. **Base and VM:**
   - Plasma (minimal), SDDM, Plymouth with a QOS logo and a thin progress bar, quiet boot.
   - Guest tools picked per hypervisor (`systemd-detect-virt`): qemu-guest-agent, spice-vdagent, virtualbox-guest-utils, open-vm-tools.
   - Auto-resize display, shared clipboard, automatic Reduced Transparency on llvmpipe.
   - Goal: under 15 s to the desktop on 4 GB / 2 cores. Write `VM.md`.
2. **Lean image and App Store:**
   - Remove from the ISO: VSCodium, LibreOffice, GIMP, Inkscape, VLC, Thunderbird, Audacity and the games.
   - Ship **Discover + Flathub**, with **Google Chrome** and **Microsoft VS Code** as one-click store installs (their licences don't allow bundling them).
   - Ship one default browser.
3. **Design tokens:**
   - One file `design/tokens.json` → generated into a Plasma colour scheme, a Kvantum theme, the GTK CSS and the QOS web shell CSS.
   - 4 glass levels, light/dark with automatic switching, accent colour, semantic colours, radii, a 4pt grid, Inter.
4. **Surfaces:**
   - A menu bar panel (glass, global menu, tray, Control Center applet).
   - A Plasma dock panel (glass, magnification via an icon-zoom task manager, running dots, trash).
   - Window decoration: an original traffic-light Aurorae theme. KWin effects for open/close/minimize animations, Overview and the app switcher.
5. **Liquid Glass:**
   - A KWin effect plugin for refraction at the edges of panels and popups.
   - Pointer-reactive shine.
   - Disabled automatically without a GPU.
6. **Icons:**
   - An original macOS-style icon set (rounded squares, lit from above) for the core apps.
   - Papirus fills in the rest, tinted to match.
   - No Apple assets.
7. **Apps:**
   - Settings sidebar layout: Plasma System Settings already has one.
   - Dolphin (Finder-like), Konsole, Kate, Okular/Gwenview (Preview), a calculator, a screenshot tool (Spectacle: Shift+Super+3/4/5).
8. **Installer:** fix Calamares (the GRUB config isn't generated) so QOS installs to disk.
9. **Further features:**
   - Desktop widgets (Plasma widgets) and a dynamic wallpaper.
   - Quick Look (Dolphin preview).
   - Hot corners, touchpad gestures.
   - Setup Assistant and OTA updates.
10. **README:** screenshots, features, build steps, VM steps.

## Status (1.5)
Done in 1.5:
- Phases 1, 2 and 4, plus a first cut of 3, 5 and 6.
- Phase 8 is fixed in code but not tested.

Not yet:
- Genie minimize (KWin Magic Lamp is enabled instead)
- Bounce on launch
- Dock magnification
- Desktop widgets and dynamic wallpaper
- Setup Assistant
- OTA updates beyond Discover

## Honest cost
Phases 1–2 are one build-and-test cycle each. Phases 4–5 (the custom KWin glass plugin) are the most work.
The whole plan won't fit in one session at the current usage level. Order by value: 1 → 2 → 4 → 3 → 6 → 8 → 5 → 7 → 9.
