# QOS Switch — handoff (for Zaid, or any new chat that continues QOS)

Status as of **QOS Beta 3.5** (6 Dec 2026). Owner: Zaid (Jordan). Repo: https://github.com/ZAID654-code/qos

## What it is
QOS Switch turns **Ubuntu 26.04 (GNOME 50, Wayland)** into QOS: its own shell look, apps and settings. One command installs
or updates it: `qos-switch-update` (or `bash install.sh` from the repo). `bash undo.sh` puts Ubuntu back.

## Where everything is (branch `switch`; `main` only has the README)
- `install.sh` — installs packages, copies `files/` to `/`, applies `qos-look.dconf`, and runs one-time steps.
  Each step is a function `qos_xxx` guarded by a flag in `~/.config/qos-switch/known-extensions`
  (e.g. `drop-v1`, `keys-v3`). **To add a new one-time step:** write `qos_new(){…}`, add
  `if ! grep -qx "new-v1" …; then echo new-v1 >> …; qos_new; fi` before the `bmw-v1` line, add the flag to the
  fresh-install `printf` list, and call it in the fresh-install list after `qos_keys3`.
- `undo.sh` — reverses install. `update.sh` — `--check` compares `VERSION` on GitHub with `/etc/qos-release` using `sort -V`.
- `VERSION`, `CHANGELOG.md` (newest first; `## x.yy` headings — QOS What's New reads these), `FEATURES.md`.
- `files/usr/local/bin/` — every QOS app (Python 3, GTK 4 + libadwaita 1.8):
  `qos-appearance` (QOS Settings), `qos-notes`, `qos-music`, `qos-files`, `qos-photos` (Gallery), `qos-clock`, `qos-calc`,
  `qos-weather`, `qos-calendar` (events in ~/.config/qos/calendar.json, reminders = systemd-run user timers `qos-cal-*`, re-synced at login), `qos-tasks` (to-dos in ~/.config/qos/tasks.json, natural-language `parse()`, reminders = `qos-task-*` user timers, `--add` used by the launcher, Calendar shows a day's tasks), `qos-monitor` (task manager, /proc only), `qos-recorder` (GStreamer voice memos), `qos-drop` (AirDrop; `--background` = headless receiver without GTK, asks via notify-send actions, pid in $XDG_RUNTIME_DIR/qos-drop-bg.pid; the window stops it and restarts it on close, LocalSend v2 protocol on port 53317), `qos-webapp`, `qos-exe`, `qos-auto`
  (background automation, timer every 5 min), `qos-whatsnew`, `qos-space` (Spaces), `qos-index`, `qos-hub`, `qos-welcome`, `qos` (CLI), `qos-doctor`.
- `files/usr/share/qos/split.css` + `split-dark.css` — the two-card window look (3.1 motion = keyframes at the end of split.css; lists that re-render often get class `qs-static`; 2.2 'Sky' look at the end of split.css/split-dark.css: window gradient + frosted panes, white text, Adw CSS variables overridden on window.qos-split; boxed-list rows are overridden in gtk4/qos.css because that file loads at USER priority above split.css; Settings › App look writes ~/.config/qos/applook.css (look_css in qos-appearance) and imports it from ~/.config/gtk-4.0/gtk.css); apps load it with `qos_split_style()`.
  `qos_winbuttons(win)` draws the white − ❐ ✕ pill. Copy both helpers from any app when making a new one.
- `files/usr/share/gnome-shell/extensions/` — shell side (GJS, ES modules):
  - `qos-launcher@qos.os` — launcher, quick answers (`_quick`), clipboard history, right-click app menu,
    D-Bus `os.qos.Launcher.Open(query)` at `/os/qos/Launcher` (used by Super+V / Super+.).
  - `qos-motion@qos.os` — lock screen (layouts, `rain.js` weather sky: `SCENES`, `skyKind(code, night)`, `PRESET` per scene — every scene is a variant of the rain style (capsule drops, puffy clouds via `puff()`, 3D `ball()` for snow/hail); Zaid wants it that way, keep it; QOS Weather mirrors it in `PRESET`/`kind_of`; preview with `QOS_SKY=blizzard qos-weather`), Living wallpaper (`~/.config/qos/living.json`), unlock animation, effects.
  - `qos@qos.os` — bar pills (song, weather, Do not Disturb), short clock, Screen Time counter (`~/.local/share/qos/screentime.json`).
  - `qos-style@qos.os` — all shell CSS (quick settings, notifications, lock, bar). `qos-light` class = light mode.
- Settings pages live in `qos-appearance`: `SECTIONS` (sidebar order), `INNER` (pages opened from inside another),
  and the `build = {...}[key]` table in `open_section`.

QOS Clock reuses QOS Weather's `Sky` by loading `/usr/local/bin/qos-weather` as a module (`_weather_mod()` in qos-clock) — one sky painter for both.

Zaid's choices on skies: lock screen = the rain style (rain.js); QOS Weather app, Clock's sky and (since 3.5) the Living wallpaper = the LunariaOS-video style (soft painted clouds; Living uses sky.js `WeatherSky`).
Never name a window attribute after a Gtk.Widget method (`pick`, `show`, `get_*`…): `getattr(self, 'pick')` returned Widget.pick and broke the Weather sky in 1.49.
GNOME 50: never use St.BoxLayout `vertical: true` — use the `VBOX` helper (orientation).

install.sh keeps the user's optional effects (OPTFX list) across updates; on GNOME 50+ wobbly + cube start off (freeze suspects). `qos-boot-iso` = GRUB loopback entry in /etc/grub.d/42_qos_iso.

Zaid dual-boots QOS (Ubuntu) + Windows and does NOT want a third system: never add boot entries for him; qos-boot-iso exists but is opt-in.

`qos-brand` rewrites /etc/os-release (NAME/PRETTY_NAME=QOS, keeps ID=ubuntu + codename), lsb-release description, /etc/issue; backups *.ubuntu; apt hook /etc/apt/apt.conf.d/99qos-brand re-applies after upgrades; install runs it every update.

wttr.in astronomy is wrong for Jordan (UTC+2 vs real UTC+3): qos-weather `fix_sun()` rewrites sunrise/sunset in the cache from lat/lon + local tz. Clock prayer times = `prayer_times()` in qos-clock (same sun maths); Calendar Hijri = tabular `hijri()` in qos-calendar. Zaid: religious extras (prayer times, Hijri, Islamic holidays) must stay OFF by default (clock.json prayer.show, calendar.json hijri/islamic).

Icons: `qos-icons qos|colloid|fluent|--refresh` (git clone vinceliuice theme, its install.sh into ~/.local/share/icons as QOS-Colloid / QOS-Fluent, then `map_icons` copies the theme's icon for each QOS app as qos-*.svg; choice in ~/.config/qos/icons). Default since 3.2 = colloid (one-time step icons-v3).

Shell colours come from ~/.config/qos/theme.css (theme_css() in qos-appearance, rebuilt every update) which loads ABOVE the extensions' stylesheets — style the shell there or with a more specific selector (the launcher uses `.qos-launcher.qos-sky`).

Live sky: App look preset 'live' (default) — `live_phase()`/`LIVE_SKIES` in qos-appearance, refreshed by qos-auto via `qos-appearance --refresh-look`. Launcher Today strip = `_today()` in qos-launcher (reads weather cache, calendar.json, tasks.json).

## How things were tested (no real PC here)
- Apps: an Ubuntu 26.04 chroot, run under Xvfb, screenshots with `import`.
- Shell: a Debian GNOME 48 headless shell with a screenshot extension. GNOME 50 differences show up only on Zaid's PC —
  `qos-doctor` output is the best bug report (it caught the GNOME 50 `affectsInputRegion` bug in 1.31).
- Never tested on real hardware: motion smoothness, battery/Wi-Fi bits, QOS Drop between two real devices, live weather.

## Rules Zaid set
- Commit only to ZAID654-code/qos. Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Every update gets a new version, a CHANGELOG entry, branch `v1.xx`, and the README title on `main`.
- Look follows LunariaOS screenshots/videos exactly, **but never copy their name, logo, wallpapers or files**.
- Don't touch his wallpapers. Effects on by default; heavy ones optional (Performance tile). Keep RAM around 1.2–1.3 GB.

## Version numbers
`update.sh` uses `sort -V`, so after 3.5 the next must be **bigger**: 3.6, 4.0 … "1.2" would look *older* than
3.5 and nobody would get it.

## Ideas not done yet
- QOS Drop: folders as zip; Phone link over HTTPS.
- Notes sync between PCs over QOS Drop. Music: playlists you can make and edit.
- A real "QOS Store" front page for Flathub. Install to a USB as a live QOS.


## 3.5 notes
- Living wallpaper now uses `qos-motion@qos.os/sky.js` (`WeatherSky`, port of qos-weather's Sky: PRESET/SKY identical, `liveKind()` = kind_of_now). Lock screen still uses rain.js (`RainSky`).
  Falling layers are seamless wrap-around tiles (each item painted at 9 offsets) shown 2×2 and translated. Harness scene `wx:<kind>`.
- QOS Drop Phone link: `PhoneLink` in qos-drop, HTTP on port 53318, URL token, raw-body upload (`POST /<tok>/up?name=`), `/text` → clipboard, `/f/<i>` downloads, 20-min idle stop. QR via `qrencode` (added to apt list). `qos-drop --phone` opens it.
- Name check (Dec 2026): plain "QOS" US mark 77115786 is cancelled; similar live marks exist (Q-OS robotics OS software, Q:OS by QOMPLX, QOS CONNECT web portal). Kept the name; rename only if it goes commercial.

## 3.6–4.1 notes
- Widgets 2 (qos-widgets@qos.os): live WeatherSky via dynamic import from qos-motion; rounded with Shell.GLSLEffect snippet (card must have NO box-shadow or the offscreen texture is bigger than the card). Config ~/.config/qos/widgets.json; Settings › Widgets. install step widgets2-v1; qos-widgets is in OPTFX (keeps user choice).
- qos@qos.os: screenshot watcher (Copy text via tesseract eng+ara, Send to phone), reopen-closed-app list in $XDG_RUNTIME_DIR/qos-closed.json, quiet-while-fullscreen.
- qos-drop: Bluetooth class (BlueZ discovery, OBEX OPP send, obex Agent1 receive), hotspot Phone link, phone shows in radar.
- QOS Drop Web: WebsitePublisher project 55541, page drop.html (https://project55541.websitepublisher.ai/drop.html), source extras/web/drop.html. PeerJS 1.5.4 public broker + its STUN/TURN; peer id qosdrop-v1-<CODE>. Tested end-to-end with Playwright (byte-identical).
- 4.2 QOS Store: qos-store (Flathub API v2: collection/popular|trending|category/<cat> need `page=1&per_page=N` or they 400; POST /search {"query"}; /appstream/<id>), installs `flatpak install --user`, cache ~/.cache/qos-store. install step store-v1 (taskbar). Launcher "install X"/"get X" → `qos-store X`.
- Quick settings frosted glass: the corners shader needs the panel with NO box-shadow (same rule as the widgets). Checked QS tiles: title/icon in accent colour (theme_css).
