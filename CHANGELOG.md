# QOS changelog

## 1.04
- **Fixed: windows opening and closing in flames.** The window-effects add-on burned every window by default; windows now open and close with a quick, smooth glide.
- **Fixed: opening an app from the launcher opened a second window** when it was already running. It now brings the open one to the front.
- **Fixed: QOS Settings pages could freeze for seconds** (Wi-Fi scan, Bluetooth, sound): slow checks now give up after 3 seconds and Wi-Fi shows the saved list instantly.
- **Faster QOS Settings**: the Themes page opens instantly (small preview instead of the full wallpaper).
- **Fixed: QOS Music could fail to start** on new Ubuntu.
- Tested every QOS app on Ubuntu 26.04's own GTK 4 and libadwaita: Settings, Weather, Index, Hub, Welcome, Music.
- The feature list is now 100 numbered features.

## 1.03
- **Quick actions in the launcher**: type what you want — dark, light, lock, dnd, wifi on/off, bluetooth on/off, screenshot, wallpaper, settings, update, empty trash, log out, restart, shut down.
- **Timers from the launcher**: "timer 10m tea" or "5 min timer" starts a timer with a notification when it is done.
- **Emoji picker**: type ":" and a word (":fire", ":heart") or "emoji cat"; click to copy.

## 1.02
- **Update check**: QOS looks for a new version once a day and tells you with a notification. `qos-switch-update --check` checks by hand.
- **QOS Settings › Updates**: your version, "Check for updates", and What's new for every version.
- **QOS Settings › About** shows the real version.
- `qos version` prints the QOS version.

## 1.01
- Launcher answers: sums, unit conversion (km/mi, °C/°F, GB/MB, min/h, km/h/mph, kg/lb), web search.
- Lock screen now playing with previous / play-pause / next.
- Overview in QOS glass. Super+/ shows every shortcut, Super+I opens QOS Settings.
- Quick settings gear opens QOS Settings.
- Lite mode (less memory in the background), more animations (password shake, rolling clocks, menu close, icon pops, badge pop, song bump).
- Unlock halo burst, light/dark circle reveal, launch burst, wallpaper style (dim, blur, day and night).
- QOS Halo look, QOS lock screen, QOS Settings with themes, new QOS app icons.
