# QOS Beta 1 (QOS Switch) · QOS Aurora 1.0 beta — turn your Ubuntu into QOS

Keeps **all your files, apps, Wi-Fi, accounts and Windows dual boot**. No reinstall, no USB.

Needs Ubuntu 24.04 or newer (GNOME 46+) with the normal Ubuntu desktop.

## Install
```
cd ~/Downloads
wget -O qos-switch.zip https://github.com/ZAID654-code/qos/archive/refs/heads/switch.zip
unzip -o qos-switch.zip && cd qos-switch && bash install.sh
```
Or download the zip in the browser, unzip, open a terminal in the `qos-switch` folder and run `bash install.sh`.

It asks for your password once and takes a few minutes. It never logs you out: the look and apps apply right away, the glass bar and animations start next time you restart.

## QOS Aurora design
One design across the whole desktop: slate glass with a soft top light and deep shadow on the bar, menus, quick settings,
calendar, notifications, volume pop-ups, Alt-Tab, power/password dialogs, overview, app grid, folders and search;
Aurora-style apps (accent pill sidebars, rounded cards, Aurora light/dark palette); Papirus icons;
the Daylight wallpaper (dawn, sky, dusk, starry midnight with slow fades); tuned motion (elegant wobble, glide, lamp).

### Aurora 2 (from the videos)
- Launcher is real frosted glass: whatever is behind it (windows too) is blurred, with glass-edged chips and big icons
- Quick settings: rounded-square tiles with a glass edge, sliders in their own rounded boxes
- Lock screen: small date above a big clock, top-left; bold clock type
- Orbit wallpaper for dark mode; Alt+Space opens search

### Frosted glass (new)
Quick settings and the calendar are real frosted glass now, like the launcher: whatever is behind them shows through, blurred.

### Desktop widgets and QOS Hub (new)
Glass widgets on the desktop: big clock and date, live weather, CPU, memory, battery and disk.
QOS Hub app: every tool as a button (copy text from screen, colour picker, screenshot, focus, timer, battery health and charge limit,
power mode, Wi-Fi QR for your phone, send a file to your phone, update, clean, backup).

### Login screen (new)
After a restart, the login screen is QOS too: Orbit wallpaper, glass user card, pill password box, round buttons. Built from your own Ubuntu login theme, so it matches your GNOME version; `qos-switch-undo` restores Ubuntu's.

### Toolkit (new): 30+ real tools
Type `qos` in a terminal. Copy text from anywhere on screen (Super+Shift+T), pick colours (Super+Shift+C), focus mode, pomodoro,
battery health and an 80% charge limit, share Wi-Fi as a QR code, send files to your phone, update and clean everything,
convert/compress/merge files, and 17 Files right-click actions. Full list: FEATURES-AURORA.md on the main branch (110 features).

## What changes
- QOS Motion: menus pop open with a spring, quick-settings tiles squish when pressed, notifications slide in from the right, the lock-screen clock rises in while the wallpaper drifts, the play button morphs
- Bar icons bounce on hover; launcher icons ripple in, with a Recent row and arrow-key navigation
- Animation speed (Calm / Normal / Snappy) and Battery saver for heavy effects, in Appearance › Motion
- QOS boot logo: the moon glows on slate while the laptop starts
- 3 new wallpapers: Dawn, Dusk, Midnight
- QOS app style: Settings, Files and every GTK 4 app get the QOS Aurora look (accent pill sidebar, rounded cards, pill fields, springy switches)
- `qos-doctor` shows which QOS parts are running and any errors
- QOS look: Manrope font, sky dynamic wallpaper, floating glass bar (Dash to Panel + QOS lens), QOS shell theme, lock screen
- Aurora-style launcher: the start button opens a glass pop-up with search and category chips
- Animations: wobbly windows when you drag, 3D Coverflow Alt-Tab, windows glide in/out, Magic Lamp minimise, 3D desktop cube, blur
- QOS apps: Appearance (light/dark, taskbar, accent, wallpaper, design your own lock screen), Welcome, Index (Super+F), Import Files (Windows/Ubuntu drives, Restart into Windows), Install VS Code (native, VM-safe)
- Extensions: Extension Manager, Tweaks, GSConnect, Caffeine, clipboard history (Super+V), tiling, tray icons
- Flathub in Software; boot menu shows Windows for 5 seconds
- Ubuntu Dock and desktop icons are switched off (the QOS bar replaces them)

## Update
```
qos-switch-update
```
Gets the newest version. Your settings, dock and extension choices stay as they are.

## Undo
```
qos-switch-undo
```
Restores your exact Ubuntu settings from before the first switch (backup in `~/.config/qos-switch`).


## Credits
Bundled open-source GNOME Shell extensions, unchanged, under their own licences (GPL): Dash to Panel, Blur my Shell, Burn My Windows, Desktop Cube, Compiz alike Magic Lamp, Compiz windows effect, Coverflow Alt-Tab, Caffeine. Papirus icons, Manrope font (OFL). QOS's own code, design and wallpapers © 2026 Zaid.
