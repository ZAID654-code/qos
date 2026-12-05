# QOS Beta 1.02 — features

## New in Beta 1: Lite mode + more animations
- **Lite mode** (on by default, `qos lite off` to undo): stops background helpers nobody uses — Software's background updater, file indexer (Index uses its own fast search), contacts service, smartcard/tablet helpers, modem manager, network-printer discovery, crash reporters, Ubuntu ads. `qos lite status` shows memory and the biggest programs.
- **Wrong password**: the sign-in card shakes.
- **Clocks roll**: the lock-screen and desktop clocks roll in each new minute.
- **Menus** shrink softly when they close; **quick-settings icons pop** when you switch something on.
- **Unread badge** pops when a notification arrives; the **music capsule** bumps and the title slides in on a new song.
- Taskbar: app icons animate on launch and when switching apps.
- The gear button in quick settings now opens **QOS Settings**.
- **Launcher answers**: type a sum (`12*(3+4)`, `2^10`, `15%`) and get the result, click to copy; when no app matches, "Search the web" opens your browser.
- **Unit conversion** in the launcher: `5 km to mi`, `70 f to c`, `2 gb to mb`, `90 min to h`, `100 kmh to mph`, `3 kg to lb`.
- **Overview in QOS glass**: glass search pill, app icons lift onto glass cards, glass search results, rounded workspaces, window titles in pills.
- **Super+/** shows every shortcut, **Super+I** opens QOS Settings. The Shortcuts page now lists exactly what each key does.
- People without a picture get a QOS gradient circle on the lock and login screens.
- **Lock screen now playing**: the song and artist with previous / play-pause / next, in a glass pill under the clock.

## New in Beta 1: real animations
- **Unlock**: after your password, a glowing halo ring bursts out of the sign-in card, the lock screen flies past you and the desktop settles in.
- **Light / dark, themes and wallpapers**: the new look spreads out in a glowing circle from where you clicked (quick settings Dark Style, QOS Settings mode cards, themes, wallpapers).
- **Launching an app** from the launcher: its icon grows out and dissolves while the app opens.
- **Lock screen**: chips float up one by one, the sign-in card springs in.
- **Wallpaper style** in QOS Settings › Appearance: Dim, Blur, Day and night (made on a copy, your pictures stay the same).
- **New QOS app icons**: QOS Settings, Weather, Music, Index, Hub, Welcome.
- Sharper wallpapers (2560 px, high quality) and icons that always show up after an update.

## New: QOS Halo (our own identity)
- **Halo wallpapers**: a glowing ring rising like a planet horizon, light spilling into the sky. QOS's own artwork, 5 moods (night, violet, light, ember, mint).
- **QOS lock screen** (new default): a big light clock, info chips under it (date · battery · weather), one glass **sign-in card** (picture, name, password), settings and power in the corners. Chips float up one by one, the card springs in.
- Lock designer: **QOS layout** + **clock style** (Thin / Bold / Glass), **clock position** (Top / Upper / Middle), info chips and sign-in card on/off, size, fonts.
- **QOS Settings** sidebar: colourful icon tiles and **search** across every setting.
- 5 Halo themes added (Halo is the new default); all themes still one click.

## New: QOS Settings
- One app with a LunariaOS-style sidebar: **Themes, Appearance, Taskbar, Lock Screen, Effects**, then the everyday system pages:
  **Wi-Fi & Network** (networks, connect with password, Wi-Fi QR), **Bluetooth** (on/off, connect paired devices), **Display** (brightness, Night Light warmth, text size),
  **Sound** (volume, microphone, above-100%, system sounds, per-app volume), **Power & Battery** (battery %, health, 80% charge limit, power mode, screen-off time),
  **Notifications** (Do not Disturb, lock screen, per-app), **Default Apps**, **Shortcuts**, **Updates** (update QOS, update everything, clean up, check-up), **About QOS**.
- Themes now also **paint the bar, menus, quick settings, launcher and widgets** in the theme's colours, and **"Colours from your wallpaper"** builds a theme from any picture.
- Lighter: desktop widgets repaint only when something visible changes and pause when locked or in fullscreen.
- Fixed: a loop that could make GNOME Shell use lots of CPU when a custom lock style was saved.

## New: QOS Customization + Themes
- **QOS Customization** app (was Appearance): a **Themes** gallery at the top. One click changes mode, accent, wallpapers, lock layout, glass strength, screen corners and taskbar.
- 7 themes: **Silk Violet** (default, like the LunariaOS lock screen), Silk Blue, Daylight, Ember, Mint, Graphite, Tide.
- **QOS Silk** wallpapers: soft folds of light in 6 moods (violet, blue, dawn, ember, mint, graphite).

## New: Lunaria 3 (checked against the LunariaOS trailers)
| LunariaOS | QOS now |
|---|---|
| Signature curved-wave wallpaper | **QOS Tide**: our own layered wave wallpaper, dark + light versions that switch with the theme (desktop, lock and login) |
| Bar with status pills (Do not Disturb, wifi/volume/battery, clock) | Status pill around wifi · volume · battery %, a **Do not Disturb pill** that springs in when DND is on (click to turn off), bold clock |
| Lock screen designer: Layout & Fonts (Classic, Inverted, Stacked, Text, One + font picker) | **Same in Appearance › Lock Screen**: 5 layouts incl. "twelve o'clock" text mode and stacked hours, font picker, live preview |
| Notifications under the lock clock | Lock-screen notifications move under the clock, top-left |
| Desktop icons (Trash, files) | Desktop icons on (Trash, your files) |
| Window buttons grouped in a pill, big rounded windows, floating cards | App style: window buttons in one pill, 18px corners, floating cards, round progress bars |
| New and original apps: Weather with a live sky | **QOS Weather**: full-window animated sky (rain falls, snow drifts, clouds glide, stars twinkle, storms flash), hourly strip, 3-day cards, wind/humidity/UV/pressure glass tiles |
| Index Search ("2 photos and 0 videos") | **Index 2**: big search pill, type chips (Documents, Photos, Videos, Music, Folders), count line, photo thumbnails, recent files, show-in-folder |
| Launcher categories with full names that scroll sideways ("Multimedia", "Games") | Same: full-name chips in a sideways-scrolling row (mouse wheel works) |
| Notification pop-ups at the top | QOS Island: dark rounded card at the top centre |
| Blue folders with white symbols, colourful rounded app icons | **QOS icons 2**: LunariaOS-style blue folders (Desktop, Downloads, Pictures, Videos, Documents, Music) + QOS's own app icons for Files, Settings, Terminal, Calculator, Clocks, Text Editor, System Monitor, Music, Weather, Index, Hub, Appearance |
| Settings › Appearance: Light/Dark cards, Taskbar, Lock screen, Accent colour, Additional settings, Background + Add image + Your images | **Same in QOS Appearance**, plus "Add image" copies your picture into Your images |
| Taskbar page: Bottom / Top / Left / Right cards, Compact mode, Snap to screen edges, Auto-hide | **Same**: position cards with previews, Compact mode (half height), Snap to screen edges (off = floating bar), Auto-hide |
| Additional settings: Blur effects (strength), Virtual radius (rounded screen corners), Developer › UI test | **Same**: blur on/off + strength 1-10 (launcher, quick settings, calendar), rounded screen corners 4-160 px, Interface test page with every component |
| Lock screen: short date ("Thu 7 Mar") over a huge see-through clock, centred, name + "Enter Password to begin" at the bottom, violet wave | **Centered lock layout (new default)** + **QOS Tide Violet** wallpaper (dark mode, lock and login). Tested on a real locked GNOME Shell |
| Launcher above the bar | Alt+Space launcher always sits above the bar |

## New: Depth (LunariaOS layered glass)
1. **Glass that bends light**: the launcher, quick settings and calendar now refract what is behind them at the edges, with a coloured rim and light from the top-left (like LunariaOS "Aero glass").
2. **Lit edges + deep shadows** on every menu, dialog, notification, widget and lock-screen control: bright top edge, darker bottom edge, soft shadow underneath.
3. **Raised controls**: quick-settings tiles and buttons float above the glass; active tiles glow in your accent colour.
4. **LunariaOS chips**: thick bright outlines on the launcher categories, glowing when selected.
5. **DM Sans**: the same font LunariaOS uses, everywhere.

## New: QOS identity (the whole OS looks different)
1. **QOS icons**: a full rounded icon set for every app and folder.
2. **QOS cursor**: smooth rounded cursor with an animated spinner.
3. **QOS font**: Inter everywhere (menus, apps, titles).
4. **QOS Island**: notifications grow out of a small pill at the top centre and shrink back into it.

## New: Motion 2 (more animation)
1. **Menus cascade**: every panel menu and the quick settings tiles slide in one after another.
2. **Volume / brightness pop-up** springs up instead of fading.
3. **Unlock zoom**: after the password, your desktop zooms gently into place.
4. **Login intro**: the wallpaper settles from a slight zoom when you sign in.
5. **Desktop widgets float in** one after another.
6. **Charger capsule**: plug in and a glowing green capsule pops up and fills to your battery %.
(Speed follows QOS Appearance → Motion. The unlock zoom skips itself on battery.)

## New in the last update
1. **Lock screen like LunariaOS**: sharp wallpaper (no blur), date + big clock top-left, avatar + name + password pill at the bottom, ready to type straight away, settings button bottom-left, power button bottom-right.
2. **Login screen**: QOS wallpaper through Ubuntu's own login-screen setting and the QOS login theme.
3. **Office**: ONLYOFFICE, Word, Excel and PowerPoint style editors with the Microsoft-style ribbon. Opens .docx .xlsx .pptx by default. LibreOffice is removed (undo puts it back).
4. **Music**: every song, free, in a light QOS window (YouTube Music). No Spotify, nothing to import. Keeps playing when closed. Ctrl+F search, Ctrl+Space play/pause, Ctrl+Q quit.
5. **Index in the launcher**: type in the launcher and your files show up under the apps; click to open.

## LunariaOS list, matched
| LunariaOS | QOS |
|---|---|
| Lively animations on every component | QOS Motion: springs on menus, toggles, banners, launcher, lock |
| Customizable interface | QOS Appearance app (motion speed, lock designer, wallpapers) |
| Dynamic wallpapers | QOS Daylight: wallpaper changes with the time of day |
| Multitasking with one keybind | Alt+Space launcher, Super overview, tiling |
| Index: find any file | Index app + files in the launcher |
| Activity Bar for media | Activity Bar capsule (play morph, artwork) |
| Customizable lock screen | Lunaria-style lock + lock designer |
| Windows apps out of the box | Wine installed |

## Still included
Frosted quick settings and calendar, desktop widgets (clock, weather, system meters), QOS Hub (OCR, colour picker, battery charge limit, Wi-Fi QR, phone sharing, care), 30+ `qos` commands, 17 Files actions, boot logo, Plymouth theme, `qos-doctor`, `qos-switch-update`, `qos-switch-undo`.
