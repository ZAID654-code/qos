# QOS changelog

## 4.2 — QOS Store + a cleaner shell
**QOS Store (new, on the taskbar)**
1. **Thousands of free apps** (Flathub) in the QOS sky look: Discord, Spotify, Chrome, Steam, OBS, GIMP, Minecraft launchers, VS Code…
2. **Discover** with an *App of the month*, **Trending**, and 8 categories: Games, Music & Video, Photo & Design, Office, Internet & Chat, Learning, Developer, Tools.
3. **Search** (Ctrl+F), and from anywhere: type **`install spotify`** or **`get discord`** in the launcher.
4. **One tap Get** with a live %; then **Open** — the app also appears in your launcher.
5. **No password:** apps install just for you.
6. **App pages:** screenshots, description, developer, licence, website, Remove.
7. **Installed** (open or remove any Flatpak app) and **Updates** (update all with one tap).
8. Opens instantly the second time (it keeps a small cache) and says so clearly when you're offline.

**Shell fixes you'll see**
9. **Quick settings:** the blurred square behind the panel is gone — the glass is now properly rounded (the same fix for the calendar pop-up).
10. **Quick settings:** "on" tiles (white) now have blue titles and icons — no more white-on-white "Dark Style".
11. **Widgets** take your theme colour (Settings › Appearance) and the sticky note stays yellow.

## 4.1 — QOS Drop Web: any phone, any distance
1. **QOS Drop is now a website too:** https://project55541.websitepublisher.ai/drop.html — open it on **any** phone or computer (iPhone, Android, Windows, Mac), no app, no account.
2. **Works 100 km away (or 10 000):** pick files → "Get a code" → the other person types the 6-letter code or scans the QR, anywhere in the world.
3. **Direct and private:** files go straight from device to device (WebRTC, encrypted); nothing is uploaded or kept on a server.
4. **Messages and links** too — a link opens with one tap on the other side.
5. **Live progress** on both sides, photo previews, "Save" for each file, a buzz on Android when it's done.
6. **Share button** on phones (send the code through WhatsApp, Messages…).
7. **QOS Drop › Far away button** (the globe-people icon) and **`far`** in the launcher open it.
8. The page's source is in the repo (extras/web/drop.html).

## 4.0 — QOS Drop 2: Bluetooth, no internet needed
**Bluetooth (no Wi-Fi, no internet)**
1. **Nearby phones and PCs show up over Bluetooth** in QOS Drop's radar — no QOS, no app and no Wi-Fi needed on the other device.
2. **Send over Bluetooth:** tap a device and it gets its own **"Accept file?" notification** (Android, Windows, other Linux PCs), with a live progress bar here.
3. **Receive over Bluetooth:** a phone sharing to "Bluetooth" → your PC asks *Accept / Decline* and saves to Downloads — even with the QOS Drop window closed.
4. **Text over Bluetooth:** "Text or link" is sent as a little .txt file.
5. **Bluetooth button** in Drop: turns Bluetooth on and starts looking. While Drop is open the PC is visible to phones.
6. Bluetooth speakers, mice etc. are hidden — only phones and computers show.

**iPhone (Apple blocks Bluetooth files from non-Apple devices, so QOS uses its own Wi-Fi instead)**
7. **Tapping an iPhone in the radar** opens Phone link automatically.
8. **No Wi-Fi around? "Hotspot":** the PC makes its own Wi-Fi; the QR code joins the iPhone to it, the second QR opens the page — **no router and no internet needed**.
9. **Fixed: sending from the PC to the phone.** Files you send now stay on the phone page (before, choosing new files could wipe the list), and there's a **"Send files to the phone…"** button.
10. **The phone shows a banner** "2 new files from the PC — tap to save" (and buzzes on Android) the moment you send.
11. **The phone appears in the radar** while its page is open (as "iPhone", "Android phone"…) — tap it to send what you picked, like AirDrop.

## 3.9 — Things other systems don't do
1. **Screenshot → Copy text:** every screenshot pops up "Copy text" — QOS reads the words in it (English and Arabic) and puts them on your clipboard. Works on photos of homework, error messages, videos, anything.
2. **Screenshot → Send to phone:** the same pop-up opens Phone link with that screenshot ready for your iPhone.
3. **`copy text` in the launcher:** pick any area of the screen and its text is copied straight away (no file to deal with).
4. **`reopen` / `oops`:** closed an app by mistake? It comes back.
5. **Focus sounds:** type `noise` for soft rain, or `brown noise`, `pink noise`, `white noise` — made live on your PC, nothing to download; type it again to stop.
6. **`recent`:** the last 6 files you opened or saved in any app, one click to open.
7. **Sticky note widget:** your pinned QOS Note sits on the desktop as a yellow note (QOS Settings › Widgets › Sticky note).

## 3.8 — Widgets 2 (big desktop update)
The desktop widgets are rebuilt from scratch and switched ON (turn them off or change them in **QOS Settings › Widgets**).
1. **Weather widget with the live QOS sky** — the same moving sky as QOS Weather and the Living wallpaper (rain falls, snow drifts, stars twinkle), with rounded glass corners.
2. **Next 5 hours** in the weather widget: time, icon, temperature.
3. **City, high / low and "feels like"** on the sky.
4. **Up next widget:** your next 3 calendar events (today, tomorrow, this week) with their colours.
5. **Today's tasks** in Up next — tap to open Tasks.
6. **Now playing widget:** song, artist, cover, previous / play-pause / next — works with QOS Music, Spotify, browsers (any MPRIS player); hides when nothing plays.
7. **Clock widget** shows your next alarm.
8. **New sky-glass look** for all widgets (matches the QOS apps).
9. **QOS Settings › Widgets:** switch each widget on/off, change the order, left or right side, live sky on/off.
10. **Fits any screen:** on small screens the column shrinks so it never goes under the taskbar.
11. **Calm on battery:** meters pause while a game/film is full screen or the PC is locked; the weather comes from QOS Weather's shared file (no extra downloads).
12. Click any widget to open its app (Clock, Weather, Calendar, Tasks, Monitor).

## 3.7 — Phone link 2, auto-tidy, fixes in one word (22 features)
**Phone link 2 (iPhone, no app)**
1. **PC clipboard → phone:** tap "Get what's copied on the PC" — it lands in the iPhone clipboard too.
2. **Latest photos & screenshots** from the PC show on the phone as a grid — tap to save.
3. The "From PC" list **updates live** while the page is open.
4. **Files › right-click › Send to my phone (no app)** — opens the QR with those files ready.

**Automatic (all opt-in, in QOS Settings)**
5. **Tidy Downloads:** files older than 2 days sorted into Pictures, Videos, Music, Documents, Archives, Installers (unfinished downloads and folders are never touched).
6. **Tidy Downloads now** — one tap in Settings › Storage, or type `tidy` in the launcher.
7. **Tell me at 80%:** a note to unplug once the battery is charged to 80% (it lasts more years).
8. **Eye breaks (20-20-20):** after 50 minutes on the PC, look far away for 20 seconds.
9. **Quiet while full screen (on):** games and movies — pop-ups wait until you leave full screen.

**One word in the launcher**
10. `fix wifi` — turns Wi-Fi off and on again.
11. `fix sound` — restarts the sound system.
12. `fix` — runs QOS Doctor's fixes.
13. `hotspot` — shares the PC's internet over Wi-Fi, tells you the password.
14. `hotspot off`.
15. `airplane` / `airplane off`.
16. `night light` / `night light off`.
17. `tidy` — Tidy Downloads now.

**Gallery**
18. **Save a smaller copy** — 1600 px JPEG for email and chats (shows how many KB it saved).

**Under the hood**
19. Notifications from QOS Auto can't crash it any more.
20. Phone link only shows pictures from Pictures and Pictures/Screenshots — nothing else on the PC.
21. Phone link shares the PC clipboard only while Phone link is running (Stop ends it).
22. All new switches default OFF except Quiet while full screen.

## 3.6 — 10 more launcher answers
1. `split 120 4` — what each person pays.
2. `tip 15 40` — tip and total.
3. `age 2008-05-14` — age and days to the next birthday.
4. `words <text>` — word and character count.
5. `upper` / `lower` / `title <text>` — change the case, click to copy.
6. `base64 <text>` and `unbase64 <text>`.
7. `uuid` — a fresh random ID.
8. `epoch` — Unix time now.
9. `ts 1700000000` — Unix time → your date and time.
10. All of them copy with one click.

## 3.5 — Living sky + Phone link (31 real features)
No new apps — things you'd use every day, inside what's already there.

**Living wallpaper**
1. **The Weather app's sky is now your wallpaper:** the same soft painted clouds, sun glow, crescent moon, stars, rain, snow, lightning, fog — full screen (Settings › Appearance › Living wallpaper).
2. **It follows the real day:** golden sunrise and sunset, heatwave shimmer, windy streaks and dust days are picked automatically; it re-checks every 5 minutes.
3. **5 new skies to pick:** Sunrise, Sunset, Heatwave, Windy, Dust (25 in total).
4. **Light on the PC:** every cloud and rain/snow layer is painted once; the GPU only slides them — almost no CPU.

**QOS Drop + iPhone (no app needed)**
5. **Phone link:** tap the phone button in QOS Drop (or type "phone" in the launcher), scan the QR code with the iPhone camera — a private page opens in Safari.
6. **Phone → PC:** pick photos, videos or files on the phone; they land in Downloads with a progress bar.
7. **PC → phone:** files you add in Drop show up on the phone to download.
8. **Text/links from the phone go straight to the PC clipboard.**
9. **Private:** a random link only for your Wi-Fi; it stops by itself after 20 idle minutes or when you press Stop.
10. Android works the same way; the free LocalSend app (iPhone, Android, Mac, Windows) still works for AirDrop-style sending.

**Launcher answers (type them)**
11. `pw` / `pw 32` — a strong password, click to copy.
12. `wifi password` — the password of the Wi-Fi you're on (to tell a friend).
13. `qr <link or text>` — a QR code to scan with your phone.
14. `time in tokyo` — world time for 50+ cities, with how many hours ahead/behind.
15. `days until 25 dec` — countdown to any date.
16. `in 30 days` / `100 days ago` — the date.
17. `week` — this week's number.
18. `sunrise` / `sunset` — today's times for your city.
19. `#3584e4` — colour code → rgb and hsl.
20. `vol 40`, `mute`, `unmute` — sound without the menu.
21. `bright 70` — screen brightness.
22. `awake` — Keep awake: the screen won't dim or lock until you type it again.
23. `online` — is the internet working, or just the Wi-Fi?
24. `coin`, `dice`, `roll d20`, `random 1 100`.
25. `phone` — opens Phone link.

**Apps**
26. **Gallery › Copy picture (Ctrl+C)** — paste a photo straight into WhatsApp Web, Discord or an email.
27. **Gallery › Send** — sends the photo with QOS Drop (to a phone or another PC).
28. **Calendar › Import .ics** — school timetables, work or Google/Outlook/iPhone calendars.
29. **Calendar › Export .ics** — opens in Google Calendar, Outlook or iPhone.
30. **Calendar opens invites:** double-click a .ics file and its events are added (no duplicates).
31. **Tasks › Copy as text** — the list as ☐/✓ lines to paste into a chat.

## 3.4 — 20 things better
Planned around one idea: QOS should show you your day without you asking.
1. **Live sky (new default):** the sky behind every QOS app follows the real sun — dawn pinks, blue day, golden hour, dusk purple, night — updated every few minutes.
2. **Launcher "Today" strip:** open the launcher and the top shows the weather, what's next in your calendar and how many tasks are due — tap any to open it.
3. **Good-morning note** now also says how many tasks are due and the first thing in your calendar.
4. **Calendar › Coming up:** the next few events of the week under the day you picked (tap to jump there).
5. **Calendar › Tasks:** the day's tasks, tick them off in Calendar (from 3.0, now with times).
6. **Clock:** the next alarm shows under the time ("⏰ Mon 07:00").
7. **Tasks › progress ring:** how much of today you've done (2/5) next to the title.
8. **Tasks › Upcoming** is grouped by day (Tomorrow, Friday, …).
9. **Notes › colours:** give any note a colour (yellow, green, blue, purple, pink, orange) — it gets a coloured stripe in the list.
10. **Music › dancing bars** next to the song that's playing (they stop when you pause).
11. **Gallery › On this day:** photos from this date in earlier years.
12. **Files › New in Downloads:** this week's downloads at the top of Recents.
13. **Monitor › Battery:** charge, charging or not, time left/to full, with a live graph.
14. **Settings › About › Up for:** how long since the last restart.
15. **Super+Shift+T** opens Tasks, **Super+Shift+C** opens Calendar.
16. **Live** is also a choice in App look (with the 8 colour skies).
17. **Shell:** the sky glass launcher shows the Today strip in your theme's colour.
18. **Every QOS app re-checked** for crashes on start: none.
19. **Smarter refresh:** the Live sky only rewrites the look when the phase of the day changes.
20. **Notes:** the colour sits in the More (+) menu, right above Checklist item.

## 3.3 — Sky shell
The desktop itself now has the sky look the QOS apps have:
- **Quick settings:** a sky-glass panel in your theme's colour — bright at the top, deep at the bottom — with white text, glass buttons and white "on" toggles.
- **Launcher:** sky glass instead of grey, a round glass search bar, white category chips when picked.
- **Calendar, menus, notifications:** the same sky glass, white type, glass cards for each notification.
- **Taskbar:** blue-tinted glass that floats a little further from the screen edges.
- It follows your theme: Halo is blue, Halo Violet is violet, Ember is orange, Mint is teal… (QOS Settings › Appearance › Themes).

## 3.2 — New icons for everything
- **New default icon style: Colloid** — rounded, detailed and colourful, for *every* app on the PC (Files, Settings, Firefox, Terminal, VS Code…), and the QOS apps get the matching Colloid icon for what they do, so the taskbar finally looks like one set.
- **Pick your style:** QOS Settings › Appearance › App look › **Icons** — Colloid, Fluent (clean and modern) or the QOS icons. Or from a terminal: `qos-icons colloid`, `qos-icons fluent`, `qos-icons qos`. Your choice is kept across updates.
- The icon themes are the open ones by vinceliuice (GPL-3.0), downloaded once from GitHub; no fruit logos.
- A richer sky behind the QOS apps (deeper blue) and glass panes with a bright top edge.
- `qos-doctor` now shows your QOS version, whether the new look is installed and which icon theme is on — paste it if something looks unchanged.

## 3.1 — Motion
Every QOS app now moves:
- **Opening:** the two panes float up into place, the content pane a beat after the sidebar.
- **Lists:** rows rise in one after another — sidebars, notes, songs, files, settings pages, calendar events.
- **Touch:** cards lift a little under the pointer, buttons and pills press in when clicked, the item you pick in a sidebar and the tool you switch on give a small springy pop.
- **Photos and grids:** gallery photos and app tiles grow a touch under the pointer; calendar days lift; today's date pops in.
- Switches slide smoothly. Lists that update by themselves (Monitor, Tasks) stay still so nothing flickers.
- All of it is quick (under 0.4 s) and follows the system's "Animations" setting.

## 3.0 — QOS 3.0
The biggest one yet: QOS now runs your day — Tasks, Calendar, Clock, Notes and Weather work together.
- **New app: QOS Tasks.** To-dos that understand you: type “call mum tomorrow 5pm”, “gym on friday”, “pay rent in 3 days”, “movie tonight” and the date and time fill themselves in.
  - **Today** (with anything overdue in red), **Upcoming**, **All tasks**, **Done**, and your own **lists** with colours (Personal, Work, Shopping to start; add, rename, delete).
  - Tick a task and it slides away — with **Undo**. Edit title, date, time, list and notes. **Reminders** pop up at the task's time, even with Tasks closed.
  - Keys: Ctrl+N or / to add.
- **Calendar ↔ Tasks:** the day you pick in QOS Calendar also lists that day's tasks, and you can tick them off right there.
- **Launcher:** type `todo buy milk tomorrow` (or `task …`) to add a task without opening anything.
- New Tasks icon in the QOS icon set.
- Since 2.0: Monitor, Recorder, the Sky look for every app, App look settings, Gallery editing, Hijri/holiday calendar options, prayer times (optional), correct sunrise/sunset for Jordan, and a much lighter background.

## 2.6 — Your choice
- Prayer times, Hijri dates and Islamic holidays are now **off by default**. Turn on what you use in QOS Settings › Date & Time › Optional (Calendar's ⋮ menu has them too).
- QOS Clock only shows the Prayer times page when you turn it on; its notifications still need their own switch.
- QOS Calendar shows public holidays (New Year, Labour Day, Independence Day, Christmas) unless you switch them off.
- Checked every QOS app again for crashes on start: none.

## 2.5 — Made for where you live
- **QOS Clock › Prayer times:** today's Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha for your city (from QOS Weather), the next one highlighted with a countdown, and optional notifications that work with Clock closed. Calculation: Jordan (Awqaf), Muslim World League, Umm al-Qura, Egyptian or ISNA.
- **QOS Calendar:** Hijri dates on every day and the Hijri months in the title, plus holidays — New Year, Labour Day, Independence Day, Christmas, Islamic New Year, the Prophet's Birthday, Isra and Mi'raj, Ramadan, Eid al-Fitr, Arafat Day and Eid al-Adha. Turn either off in the ⋮ menu. (Islamic dates are calculated and can differ by a day from the announced date.)
- **Fixed: sunrise and sunset were an hour off in Jordan.** The weather service still uses Jordan's old clock; QOS now works sunrise and sunset out itself for your PC's time zone. Weather's Sunrise/Sunset cards, the night sky, golden hour, the lock screen and auto dark mode are all right now.

## 2.4 — Edit your photos
- QOS Gallery can now edit photos (Edit button or E in the viewer):
  - **8 looks:** Original, Vivid, Warm, Cool, Fade, Dream, Mono, Noir.
  - **Sliders:** Light, Contrast, Colour and Warmth.
  - **Crop shapes:** Original, Square, 4:3, 16:9 and Story (9:16).
  - The preview updates live; **Save** changes the photo, **Save as copy** keeps the original, **Cancel** leaves it as it was.
- QOS installs the small image library it needs (python3-pil).

## 2.3 — Make it yours
- New: QOS Settings › Appearance › **App look** — customise the look of every QOS app:
  - **Background:** Sky, Sunset, Aurora, Lavender, Rose, Ocean, Forest, Graphite, or **your own two colours**.
  - **Glass strength** (clear to frosted), **roundness** of windows, panes and cards, and the **space between panes**.
  - **Sun glow** on or off, **night sky in dark mode** on or off, and **white or dark text** (dark suits light skies).
  - Settings changes right away; other apps change the next time you open them. "Back to the QOS look" undoes it all.
- Already customisable elsewhere in QOS Settings: themes, accent colour, wallpapers, desktop layout, taskbar, lock screen, Living sky, fonts, effects, keyboard shortcuts, startup apps and more.

## 2.2 — Every app on the sky
- New look for every QOS app, made like QOS Weather: one sky gradient behind the whole window (blue by day with a soft sun glow, a deep night sky in dark mode),
  frosted glass panes and cards, white type, glass pills, and a bright glass highlight for what you picked.
- Settings, Notes, Music, Files, Gallery, Clock, Calendar, Monitor, Recorder and Drop all use it; lists, settings rows, search boxes, switches, sliders and menus follow the sky too.
- QOS Weather and Calculator keep their own looks.

## 2.1 — Two new apps, and lighter
- **New app: QOS Monitor** (Ctrl+Shift+Esc). What's using your processor and memory, grouped by app with their real icons, live graphs, a plain-English tip when something hogs the PC, and End for frozen apps. Reads the system directly — no extra libraries, very light.
- **New app: QOS Recorder.** Voice memos with one big button (or Space), a live waveform, and small Opus files in Music › Recordings. Play, rename, send with QOS Drop, show in Files, delete.
- **Lighter: QOS Drop's background receiver** now runs without the window toolkit: about **40 MB instead of ~140 MB**, all day. Incoming files ask with a notification (Accept / Decline); opening QOS Drop takes over as before.
- **Lighter at login:** GNOME Software's background service and GNOME Calendar's alarm helper no longer start (QOS Calendar has its own reminders) — up to ~150 MB saved.
- New icons for Monitor and Recorder.

## 2.0 — QOS 2.0
The big one: 56 updates since 1.01, and QOS is now its own system from the boot menu to the login screen.
- **New app: QOS Calendar.** A month you can flip with arrows or the mouse wheel, coloured events, all-day events, repeats (every week, month, or year for birthdays) and reminders that ring even when the app is closed. Today's card shows your weather. Keys: ← → months, T today, N new event, double-click a day to add. It takes GNOME Calendar's place on the taskbar.
- New Calendar icon in the QOS icon set.
- Everything from 1.40–1.57 in one: hand-drawn icons, your accent colour everywhere, 25 LunariaOS-style weather skies, Clock on your live sky, smart Notes lists, Gallery zoom, Files drive bars, self-repair, update history, boot-from-ISO, and the whole PC named QOS.

## 1.57 — No "Ubuntu" on screen
- Login screen: the Ubuntu logo at the bottom is now the QOS moon and name.
- Terminal login (TTY/SSH): the welcome says QOS, without Ubuntu help links or Ubuntu news.
- Together with 1.55–1.56 (boot menu, boot logo, Settings › About, fastfetch), QOS is the name you see everywhere. `qos-brand --undo` brings Ubuntu's names back.

## 1.56 — This PC is QOS
- The whole system now calls itself **QOS Beta x.xx** instead of Ubuntu: GNOME Settings › About (with the QOS logo), the login and terminal welcome, fastfetch/neofetch, `/etc/os-release`, `lsb_release -d`.
- It stays Ubuntu-compatible underneath (same ID and codename), so apt, snaps, PPAs and system updates keep working; after a system upgrade QOS puts its name back by itself.
- `qos-brand --undo` (or uninstalling QOS) brings back the Ubuntu names. Your files and Windows are not touched.
- QOS Settings › About shows "QOS Beta x.xx · based on Ubuntu 26.04".

## 1.55
- The boot menu now says **QOS** instead of Ubuntu (still just QOS + Windows — nothing new is added to it, your files stay exactly where they are).

## 1.54 — Steadier, and boot an ISO without a USB
- Freezes: on GNOME 50 the two effects most likely to freeze the desktop — wobbly windows and the 3D cube — now start off (turn them back on in QOS Settings › Effects).
- Fixed: every update switched all the optional effects back on, even ones you had turned off. Updates now keep your choices.
- QOS Weather and Clock draw their sky at a calm 30 frames a second, so they never hog the CPU.
- New `qos-doctor --freeze`: after a freeze and restart, shows what went wrong just before it.
- New `qos-boot-iso`: start a live system straight from an .iso file on your disk — no USB stick. `qos-boot-iso file.iso` adds it to the boot menu, `--now` restarts into it once, `--remove` takes it away. Works with Ubuntu- and Debian-style ISOs (not on encrypted disks).

## 1.53 — Every update, in one place
- New: QOS Settings › About › Update history — every QOS update from 1.01 to now, newest first, each one opens to show what changed, with a search box (try "weather" or "launcher").
- What's New (after each update) has an "Every update" button that opens the full history.
- Longer changelog lines now show as one item instead of being split in two.

## 1.52 — The LunariaOS weather, with more skies
- QOS Weather's base skies are back to exactly the LunariaOS weather look: light clouds drifting on sunny days and clear nights, light clouds at night,
  dark heavy clouds when it rains, the same sun glow — nothing extra added.
- The 25 skies all build on that look: Light snow and Sleet now clearly show their flakes and rain, Heatwave gets a couple of light clouds.

## 1.51 — Weather sky fixed
- Fixed: in 1.49–1.50 QOS Weather showed a flat blue background instead of the animated sky (no clouds, rain or snow). The sky is back for every weather.
- Drizzle is a little easier to see.

## 1.50 — New icons, drawn properly
- All 14 QOS app icons redrawn by hand: a true rounded-square (superellipse) tile, quiet top-to-bottom colour, real details instead of gloss —
  a machined gear for Settings, a white dial with ticks for Clock, a real calculator with an orange operator column, a folder with a back flap,
  a sheet with a folded corner and pencil for Notes, hills and sun for Gallery, a sun behind a shaded cloud for Weather.
- Every icon reads clearly at taskbar size too.

## 1.49 — More skies, and QOS fixes itself
- QOS Weather (LunariaOS look): 5 new skies, 25 in all — Sunrise and Sunset (a big warm sun low on the horizon, pink clouds), Heatwave (the air shimmers),
  Windy (clouds race past, wind strokes sweep across) and Dust (warm haze with blowing sand — real dusty days in Jordan).
- QOS Weather picks them by itself: golden hour near the real sunrise/sunset, Windy from strong wind, Heatwave from 37°+, Dust from low visibility + dry air + wind.
- QOS Weather: new sky button — try any of the 25 skies; Live weather brings back the real one. QOS Clock's sky follows too.
- QOS repair: `qos-doctor --fix`, or QOS Settings › About › Fix problems — restarts anything that crashed, switches off optional effects your GNOME can't run, restarts the background timers and the weather.
- QOS Settings › About › Copy system report: one click copies the doctor report to paste anywhere.
- QOS now quietly repairs itself if one of its parts crashes (checked every few minutes, at most once an hour).
- Warns you once a day when your disk is almost full (under 5% or 3 GB).

## 1.48 — Launcher fix for GNOME 50
- Fixed: the QOS Launcher failed to start on GNOME 50 (ERROR in qos-doctor). New GNOME changed how vertical boxes are made; the launcher, lock screen and widgets now use whichever way your GNOME has. Its keyboard shortcuts can no longer stop it from starting.
- QOS Weather is back to the LunariaOS-style sky it was built from (soft painted clouds, fine rain streaks, gentle snow), keeping the light/heavy variants, the real crescent moon and real sunrise/sunset.
- qos-doctor now says WHY an extension failed, and shows the shell's own errors instead of install logs.

## 1.47
- QOS Settings › About: the Memory and Disk bars use your accent colour, turn amber when getting full and red when almost full (a full disk used to show green).

## 1.46 — Smarter apps
- QOS Clock: your time now sits on your live sky — the same QOS rain-style weather as the lock screen, changing with the real weather, day and night.
- QOS Notes: type like you think. "- " makes a bullet, "[] " a checklist box, "1. " a numbered line; Enter continues the list, Enter on an empty item ends it.
- QOS Gallery: zoom photos (pinch, Ctrl+scroll, + / - / 0, double-click) and swipe sideways with two fingers for the next photo.
- QOS Files: every drive shows how full it is — a thin bar and the space left (turns red when it's almost full).

## 1.45 — QOS Weather joins the rain
- QOS Weather's sky is now the QOS rain style too, the same 20 skies as the lock screen: capsule drops, puffy clouds, 3D sun, snowballs, hail, fog capsules, lightning that fades out.
- Every shape is painted once; each frame only places them, so it stays light.
- The moon is a real crescent now (the bite is cut out, no dark disc on the glow).
- Day and night follow the real sunrise and sunset of your place, not just 6 am / 6 pm (lock screen, Living wallpaper, QOS Weather).

## 1.44 — Your colour everywhere
- Fixed: the weather and Do not Disturb pills could show up twice in the bar (after locking and unlocking). QOS now cleans up fully and never adds a second one.
- Every QOS app follows your accent colour (Settings › Appearance › Accent color): selections, buttons, switches, sliders, Calculator, Clock, Drop.
- QOS Calculator: soft accent operator keys and a glowing = key.
- QOS Music: the player bar and play button take the colour of the album that is playing.
- Taskbar previews: hover an app to see its windows on a dark rounded card, title under the picture, close button in the corner; hold to peek at a window.

## 1.43 — One style for every sky
- Every sky is now a variant of the QOS rain you know: the same 3D capsule drops, puffy drop-shaded clouds and deep sky colours.
- Sunny: a round 3D sun with breathing halo rings, no clouds. Clouds of every sky use the rain cloud, tinted for day, night, storm, grey or snow.
- Snow and hail are 3D balls shaded like the raindrops, in three depths (far ones out of focus); a blizzard blows them sideways.
- Fog is long soft lying-down capsules sliding past in layers.

## 1.42 — Every weather
- 20 animated skies instead of 8, with real intensity: Sunny (no clouds, turning sun rays), Clear night (twinkling stars, shooting stars),
  Partly cloudy, Cloudy, Very cloudy, Fog (drifting fog bands), Drizzle, Light rain, Rain, Heavy rain, Thunder showers, Thunderstorm,
  Sleet, Hail, Light snow, Snow, Heavy snow and Blizzard (wind-blown snow).
- The lock screen, Living wallpaper and QOS Weather all read the real weather code, so light rain looks light and heavy snow looks heavy.
- QOS Settings › Lock Screen › Sky and Appearance › Living sky: follow the real weather, or pick the sky you love.
- Still smooth: every shape is drawn once and only moved on the screen's frame clock.

## 1.41 — Polish
- New QOS Calculator look: dark glass, big clean numbers, round keys, blue gradient operators and an orange equals.
- QOS Clock: every city gets a sky tile that shows day, sunset or night there; gradient Start/Stop buttons.
- QOS Drop: your own colourful initials bubble in the middle of the radar.
- New matching icons for QOS Windows App Support and QOS Import (no more stock icons).

## 1.40 — New look
- Brand-new QOS app icons: glossy glass squircles with bright two-tone colours (Settings, Notes, Music, Files, Gallery, Clock, Calculator, Weather, Drop, Search, Hub, Welcome).
- New app UI everywhere: coloured icon tiles in every sidebar, gradient selection pills, softer deeper cards that lift on hover, gradient buttons/switches/sliders, rounded search fields, bolder titles. Light and dark.

## 1.39
- **QOS Music playlists**: a Playlists page with New playlist; ⋯ › Add to playlist on any song; open a playlist to play or shuffle it.
- **QOS Files searches your whole PC**: type in the search box and press **Enter** — every matching file and folder in your home, instantly.
- **Launcher answers about your PC**: `battery` (charge, status, battery health), `ip` (click to copy), `disk` (free space, click to clean up), `ram`, `uptime`, and `quit <app>` to close a stuck app.
- **Automatic monthly clean-up** (QOS Settings › System › Storage, on by default): Trash items, thumbnails and caches older than 30 days go away by themselves, with a note when it freed a lot.

## 1.38
- **Spaces in quick settings**: a Spaces tile — tap to switch back to your last space, the arrow lists them all (✓ on the current one), plus Leave space and Edit Spaces.
- **Spaces that start by themselves**: give a space a time (e.g. Work at 09:00) and it switches on by itself on weekdays.
- **Time limits** (Screen Time): a daily screen-time goal and per-app limits. You get a gentle heads-up when you reach one — nothing is ever blocked.
- **Bedtime** (Screen Time): from 23:00 to 07:00 (your choice) QOS goes dark, warms the screen and keeps notifications quiet, then puts everything back in the morning.
- **Type "screen time" in the launcher**: today's total and your top apps; click for the full page.

## 1.37 — QOS's own ideas
- **Living wallpaper** (QOS Settings › Appearance › Automatic): your desktop sky follows the real weather — snow falling past soft clouds, rain and lightning, a moon and stars at night, sun glow by day. Drawn once and only moved, so it stays smooth; it changes by itself when the weather does.
- **Screen Time** (new in the sidebar): how long you used your PC today, a week of bars with your daily average, your most used apps, and when you started and stopped. Idle time and the lock screen don't count. Only app names and minutes, kept on this PC for 30 days.
- **Spaces** (new in the sidebar): one tap switches your whole PC into a mode — **Work**, **Study**, **Gaming**, **Chill** or your own. A space opens its apps and sets Do not Disturb, light or dark, volume, performance mode and wallpaper. Type its name in the launcher (`work`) to switch.

## 1.36 — the big one
- **Clipboard history (Super+V)**: the last 30 things you copied, right in the launcher. Click one to copy it again; type `clip word` to search them; one click clears it all. Kept in memory only, never saved to disk.
- **Emoji (Super+.)**: opens the launcher straight on emoji — click to copy, type `:name` to search.
- **QOS Drop sends text and links**: tap **Text or link** (it starts with what is on your clipboard), tap a device — done. Texts and links sent from a phone pop up with **Open link** / **Copy**.
- **Super+Shift+D** opens QOS Drop. The notification list moved to **Super+M**.
- **What's new** pops up once after every update (and any time from QOS Settings › System › What's new).
- QOS Settings › Keyboard lists every new shortcut and launcher trick.
- `HANDOFF.md` in the repo explains how QOS is built, so anyone can carry on.

## 1.35 — QOS Drop (AirDrop for QOS)
- **New app: QOS Drop.** Nearby devices appear on a pulsing radar around your picture. Drop files in (or press Choose files, or right-click › Send with QOS Drop in QOS Files and GNOME Files), tap a device, they tap **Accept** — done. Progress bar, sound, notification with **Show** to open the folder.
- **Works with everything**: other QOS PCs find each other by themselves; **iPhone, Android, Windows and Mac** work through the free **LocalSend** app (same open protocol), both ways.
- **Encrypted** (HTTPS with a key made on your PC), nothing goes through the internet.
- **Always ready to receive** in the background; closing the window keeps it receiving. Choose who can send you files: Everyone nearby, Only my devices, or Nobody. Your own devices can be accepted automatically. Pick where files are saved (Downloads by default).
- If the firewall is on, QOS opens QOS Drop's port for you.

## 1.34 — truly QOS + the best of Zorin OS
- **Every QOS app is named QOS**: QOS Notes, QOS Music, QOS Files, QOS Gallery, QOS Clock, QOS Calculator, QOS Weather, QOS Search, QOS Settings (launcher, taskbar, window titles). Searching "notes" or "files" still finds them.
- **Desktop layouts** (QOS Settings › Appearance): QOS, Windows 11 (full-width, apps in the middle), Classic, Dock (floating, centred) and Top bar — one click.
- **Web apps** (QOS Settings › Apps › Web apps): turn any website into an app with its own window, icon in the launcher and taskbar, and its own sign-in. One-tap ideas: YouTube, WhatsApp, Gmail, ChatGPT, Discord, Spotify, Netflix, Outlook.
- **Windows apps** (QOS Settings › Apps › Windows apps): double-click any .exe or .msi. Runs with Wine if you have it, otherwise QOS offers to install Bottles in one click.
- **Phone** (new in the sidebar): link your Android phone with KDE Connect — notifications, texts, files both ways, shared clipboard, remote.
- **Fonts** (QOS Settings › Appearance › Fonts): interface, document and monospace fonts, text size, hinting and smoothing.
- Flathub is ready for more apps in Software.

## 1.33 — 25 new features
**Automatic** (QOS Settings › Appearance / Power / Notifications)
1. **Photo of the day** — a new wallpaper every morning (kept for two weeks in Pictures › Wallpapers of the day).
2. **Wallpaper slideshow** from any folder, every 5 minutes to 24 hours.
3. **Auto dark mode** — light by day, dark after your real sunset.
4. **Battery saver at 20%**, back to normal when you plug in.
5. **Rain alerts** — a heads-up when rain is coming.
6. **Morning weather summary** the first time you use the PC each day.

**QOS Settings**
7. **Battery health** — maximum capacity vs new, charge cycles, model.
8. **Storage** — a coloured bar of what fills your disk (Documents, Downloads, Pictures, Music, Videos, apps) and one-click clean up (Trash, thumbnails, caches, old packages).
9. **Startup apps** — switch apps that open at login on or off, add your own.
10. **Back up and restore** — your whole QOS setup (look, taskbar, lock screen, shortcuts, Notes) in one file.

**Files**
11. **Path bar** — click any folder in Home › Documents › Work to jump there.
12. **Sort** by name, date, size or type.
13. **Quick Look** — press Space to preview pictures, text, code and PDFs.
14. **Compress to .zip** and **Extract here** (zip, tar, gz, xz, 7z, rar).
15. **Pin folders to the sidebar** (right-click › Add to sidebar).

**Gallery** 16. **Slideshow** (S, full screen) · 17. **Rotate** left/right (R / Shift+R), saved to the photo.

**Music** 18. **Sleep timer** (15 min to 1 hour or end of song, fades out) · 19. **Picks up where you left off** (same song, same second, same queue) · 20. **Sound presets**: Flat, Bass boost, Treble boost, Vocal, Rock, Pop, Electronic, Late night.

**Calculator** 21. **Scientific mode** (sin, cos, tan, ln, log, √, powers, factorial, π, e, brackets) · 22. **History** — tap an old answer to reuse it.

**Notes** 23. **Tick checklists** — click ☐ to make it ☑ and strike the line through.

**Weather** 24. **Saved cities** — add cities and switch between them in one tap.

**Launcher** 25. **Right-click any app**: Open, New window, Pin/Unpin from taskbar, App details.

## 1.32
- **Launcher superpowers** (just type):
  - `note buy milk` → saved straight into Notes (shows up instantly if Notes is open)
  - `remind me in 20m to call mum` → a reminder notification later, even with every app closed
  - `github.com` → opens the site; `~/Downloads` or `/etc` → opens the folder in Files
  - `clip` → what is on your clipboard (click to copy again) + clipboard history
  - (still there: maths, unit conversion, `:emoji`, `timer 10m tea`, quick actions like `dark`, `lock`, `wifi off`)
- **Weather pill in the taskbar**: the current icon and temperature next to Do not Disturb; click to open Weather. Updates by itself every 30 minutes.
- **Clock › Focus**: a focus timer with a progress ring — 25/5, 50/10 or 90/15 work/break blocks, a long break every 4 sessions, notifications between them, and Do not Disturb on while you work.

## 1.31
- **Fixed (found by qos-doctor on a real PC): QOS effects were switched off on GNOME 50.** GNOME 50 removed a setting QOS used for the rounded screen corners, and the error stopped the whole Effects part: glass blur strength, rounded screen corners and live effect settings. They work again.
- Fixed a GNOME 50 warning from the Clock alarms start-up entry.

## 1.30
- **QOS Settings now has the reference's full sidebar, in the same order**: Network, Bluetooth, Displays, Sound, Power, Appearance, Apps, Notifications, Index, Accounts, Privacy & Security, Keyboard, Mouse & Touchpad, Printers, Accessibility, Language & Region, Date & Time, System. Themes, Taskbar, Lock Screen and Effects live inside Appearance (the sidebar keeps Appearance lit); Software update lives inside System.
- New pages: **Accounts** (your picture — change it in one click —, name, password and online accounts), **Privacy & Security** (auto lock, notifications on the lock screen, location, recent files, auto-empty Trash, camera, microphone), **Mouse & Touchpad** (speed, tap to click, natural scrolling, disable while typing), **Printers**, **Accessibility** (text size, high contrast, reduce animations, scrollbars, screen reader, zoom, screen keyboard, sticky keys), **Language & Region**, **Date & Time** (24-hour/AM-PM, automatic time zone, seconds, date and week day in the bar, week numbers).
- System (About PC) has a Software update row.

## 1.29
- **Terminal in QOS colours**: deep navy background with soft bright colours in dark mode, soft white in light mode, blue cursor (Ptyxis).

## 1.28
- **New app: Gallery.** All photos, Favourites, Duplicates (finds the same picture saved twice), Screenshots and Albums (your folders, with counts) in a fast square grid with a size slider; thumbnails load in the background. Click a photo for the big viewer: next/previous (arrows or Space), favourite (F), set as wallpaper, open with, move to Trash (Delete). On the taskbar after Files.
- **Launcher opens like the reference's "Index Search"**: a search pill pops up first, then the launcher grows open above it and the categories, apps and footer float in one after another.

## 1.27
- **The lock screen sky follows the real weather**: 3D capsule rain when it rains; rain with jagged lightning and flashes in a storm; soft swaying snowflakes in snow; a glowing crescent moon, stars and drifting painted clouds on a clear night; a warm sun glow and clouds on a clear day; more clouds when cloudy. All drawn once and only moved each frame, so it stays smooth.
- QOS Settings › Lock Screen › Background: **Live weather** (default), **Rain** (always) or **Your wallpaper**.
- Weather now refreshes by itself every 30 minutes in the background (for the lock screen and the bar), even with the Weather app closed.

## 1.26
- **Weather rebuilt to match the new reference video.** The whole window is the sky: soft painted clouds drifting, stars and a glowing crescent moon at night, the sun's glow by day; **fast rain streaks in three depths**, **thunderstorms with jagged lightning and a flash**, **dense falling snow** that sways. Big temperature top-left ("Feels like" above, condition below), time top-right with today's high/low, and frosted cards along the bottom you can scroll sideways: Hourly chart, Next days, Feels Like, Sunset, Sunrise, Wind with a compass, Humidity with dew point, Pressure, UV index, Visibility. F11 for full screen.
- Smooth: the still sky is painted once; each frame only moves clouds, drops and flakes (about 4–10 ms a frame at 1080p).

## 1.25
- **Rain scene is now buttery smooth.** Every drop, cloud and streak is drawn once; each frame only moves them on the GPU, on your screen's own refresh clock (60/120/144 Hz) — no redrawing, almost no CPU. Before it redrew the whole screen 30 times a second.
- Weather's rain uses the same trick: under 1 ms per frame, every frame.

## 1.24
- **The rain scene from the reference**, live on the lock screen: soft 3D capsule raindrops falling on a slant in three depths (far ones out of focus), puffy clouds drifting, thin rain streaks and twinkling stars on a deep blue night. ~30 fps, only while the lock screen is showing. On by default; QOS Settings › Lock Screen › Background › Rain scene turns it off (your wallpaper comes back).
- **Weather uses the same rain** when it rains.

## 1.23
- Updating now rebuilds your theme colours, so the new reference look (navy notifications, bar, quick settings, launcher) shows right away. Your wallpaper and choices stay.
- Full check: all 13 QOS app pages open with no errors; the shell (desktop, quick settings, calendar, launcher, notifications, volume pop-up, overview, app grid, lock and unlock) runs with no errors.

## 1.22
- **Notifications like the reference**: navy glass card with round corners, bold name, time, small round close button; same style on the lock screen. Themes no longer tint them purple.
- **QOS Settings › Lock Screen** now previews the reference layout by default (date + clock top-left, no "click to unlock" hint, clean wallpaper).
- **QOS Settings › Taskbar**: the Bottom / Top / Left / Right cards show your own wallpaper with the bar on it, like the reference.
- Fixed: QOS Settings could crash on a page when the dconf tool was missing.

## 1.21
- **New app: Files** in the reference style: "Files" sidebar with Recents, Favorites (Home, Desktop, Downloads, Photos, Videos, Documents, Music), Applications, Drives (Computer and plugged-in disks) and Trash Bin. Recents shows Quick Access folders and your last used files; Applications is a grid of app tiles. Big blue folder grid or a list, thumbnails for pictures, back/forward, search, new folder, rename, copy/cut/paste, Move to Trash, Open with, Empty Trash, open in Terminal. It replaces GNOME Files on the taskbar (GNOME Files stays installed).

## 1.20
- **Bar colours like the reference**: navy-black floating bar with a brighter edge on every theme (themes no longer turn it grey or tinted).
- **"Do not Disturb" pill** has the white round minus badge and a dark-to-red glow, exactly like the reference; clock reads "Sat 5  19:12".

## 1.19
- **Taskbar like the reference**: floating rounded bar; slim song pill with art + title (controls slide in when you hover); red "Do not disturb" pill; status pill; clock as "Sat 21 22:57"; no keyboard-layout label, no bell and no notification counter.

## 1.18
- **Quick settings like the reference**: round pill tiles, the arrow is its own half-pill next to them, bigger tiles and text, thick blue sliders, round buttons. In light mode the panel turns light grey with grey pills and dark text (GNOME keeps it dark otherwise); in dark mode it is deep navy.
- Themes no longer tint the quick settings or the launcher, so both keep the reference colours.

## 1.17
- Lock screen tuned side by side with the reference: same clock and date size, "Enter password" pill size and colour, bigger round settings/power buttons, no keyboard-layout label in the top-right (Wi-Fi + battery % only).
- Battery percentage shown in the bar.

## 1.16
- **Lock screen now matches the reference by default**: date and a big clock in the top-left corner, small avatar + name and a slim password pill with the eye at the bottom centre, settings bottom-left, power bottom-right, wallpaper shown clean. Every Halo/Silk/Tide theme uses it.
- **Fixed: the clock disappeared** on the top-left lock layouts (Classic, Inverted, Stacked, Text, One). It now always shows, with the minute rolling in.

## 1.15
- **Launcher like the reference**: slate glass panel, "Search anything" field, categories All Apps · Productivity · Developing · Multimedia · Games, the selected one white with dark text.
- **Desktop like the reference**: Trash and your files on the desktop, the clock/weather/PC widgets off (turn them back on in QOS Settings › Effects › Desktop widgets).

## 1.14
- **Fixed: apps that would not close.** Music and Clock kept running hidden after you closed them. Closing now really quits them. Alarms still ring: they are now system timers, so they work with Clock closed and come back after a restart.
- **Every app with a sidebar gets the QOS split look** — Files, GNOME Settings, Text Editor, Software and more: sidebar and content as two floating rounded cards, big sidebar rows with a blue pill, settings rows as separate cards, window buttons in one white pill, blue accent.
- **QOS Clock and Calculator replace the GNOME ones** on the taskbar; the duplicates (GNOME Calculator, Clocks, Weather) are hidden from the launcher. Undo brings them back.
- Checked: Notes, Music, Clock, Calculator, Weather, QOS Settings, QOS Search, Hub and Welcome all open with no errors.

## 1.13
- **Music album pages** open with a banner: the album art big on the left over a blurred copy of itself, the album name in capitals, "Contains N songs · Length", and a round play button.
- **Now Playing and Lyrics sit on the album art**, blurred and dimmed, with white text, a warm highlight on the current lyric line and a dark glass player bar.
- **Lock screen sign-in like the reference**: no card, bold name next to a round avatar, and a wide dark glass password capsule with big dots and the eye button.

## 1.12
- **Weather, redesigned like the reference**: one rounded window, a big moving sky on top (sun rays, stars and moon at night in a purple sky, clouds, rain, snow, storms) with the city name, "Feels like", a huge temperature, the condition with its icon and today's high/low; a small handle, then three cards: Next days (date, day, low, high), Hourly (line chart with temperatures, icons and times, "Show more" moves ahead) and Sunrise / Sunset ("In 3 h 20 min" + the time).
- Change city with the + pill, refresh next to it; window buttons in the white pill.

## 1.11
- **New app: Clock** in the split-card style: World Clock (big live time, city cards with their time and hour difference, add or remove cities), Alarms (cards with time, name, repeat days and an on/off switch; they ring with the window closed), Stopwatch (Start/Stop, Lap/Reset, lap list) and Timer (1–30 min presets, progress bar, notification when done).
- **New app: Calculator**: small white frame, green screen, dark keys, orange =. Works from the keyboard (numbers, + − * /, Enter, Backspace, Esc, Ctrl+C copies the result).
- New Clock and Calculator icons and new sidebar icons (globe, alarm, stopwatch, hourglass).

## 1.10
- Matched Notes to the reference screenshot side by side: lighter panes, bigger card rows, regular-weight titles, big title and meta line, one tool pill (write, history, cover, search, delete) over the cover.
- Formatting dock: [B I U S] [redo undo] [H1 H2 Aa] pills plus loose f, list, pen and a + menu (checklist, date, cover, pin, export), all on one soft shadowed bar.
- New window buttons in every QOS app: − ❐ ✕ in one white pill (drawn by QOS, so they look the same everywhere).
- Bigger, darker header icons; Music song titles in regular weight.

## 1.09
- **Closer to the screenshots, everywhere.**
- Notes: the tool pill and window buttons float over the cover picture; formatting dock is separate white pills (B I U S · redo undo · H1 H2 Aa · f · list · pen · +); blue circle on the active tool.
- Window buttons sit in a white pill with bold dark icons in every QOS app.
- Music: no big heading — "Songs" in the title with song count and total time under it; blue Play, white Shuffle and Sort pills; every song has a favourite and a ⋯ menu (Play next, Add to queue, Show in folder).
- Settings: big "Settings" title with search and menu buttons; Search & Index has the description, the blue preview card, "Keybind Launch Alt + Space" and "Search Locations" with File Indexing on top; About shows the logo next to a big QOS name.
- Dark mode for the split windows now follows the system switch exactly.

## 1.08
- **New look for QOS apps: split glass windows.** Notes, Music and QOS Settings are now two floating rounded cards (sidebar + content) with your desktop showing between them, blue accent, window buttons in one soft pill. Light and dark.
- **Notes**: note cards in the sidebar (selected note gets a blue outline), Trash Bin card with count, tool pill at the top (write, history, cover, pin, search, export, delete), emoji next to the title, "Words and Characters - Edited" line, cover pictures with round corners, grouped formatting dock at the bottom.
- **Music**: same split style, big "Music" sidebar with blue selection, floating player card, mini player card, blue synced lyrics.
- **QOS Settings**: "Settings" sidebar with plain icons and big rows, every setting as its own card, search hidden behind the search button.

## 1.07
- **New app: Notes.** Every note gets an emoji and a cover. Bold, italic, underline, strike, H1/H2, bigger text, code, highlight, bullets, checklists, date; undo/redo; word and character count with "Edited 5 min ago"; search; pin to top; Trash Bin with restore; export to Markdown. Saves as you type.
- **Music, rebuilt.** Plays the songs in your Music folder: Songs, Albums, Artists, Folders, Favourites, Recent and Queue, with Play, Shuffle and Sort. Big Now Playing view, **live synced lyrics** that follow the song (click a line to jump there; lyrics come from a .lrc next to the song or are found online for you), mini player in the sidebar, shuffle and repeat, and it shows on the lock screen and the bar. "Stream anything" is still there for every song free online.
- **QOS Settings › Search & Index**: the search shortcuts, show files in search on or off, and which folders search may look in (Desktop, Documents, Downloads, Music, Pictures, Videos, other). The launcher and QOS Search follow it. Refresh the index with one button.
- **QOS Settings › About**: big QOS logo, rename your device, hardware model, processor, graphics, desktop, and memory and disk bars.
- **Launcher footer**: your picture and name, plus Files, QOS Settings and Power buttons.
- New QOS logo and Notes icon.

## 1.06
- **Every effect is on again by default** (wobbly windows, desktop icons, 3D cube, Coverflow, magic lamp, window glide).
- **Performance button in quick settings**: one tap pauses every heavy effect and the glass blur when your PC lags; tap again and they all come back exactly as they were.
- **Snap layouts**: drag a window to an edge or a corner to tile it, then pick a second window to fill the rest (on/off in QOS Settings › Effects).
- **Right-click the desktop**: Next wallpaper, Themes, QOS Settings, Light or dark — right on the desktop.
- QOS Settings › Effects explains: everything on, "Performance" when you need speed.

## 1.05
- **Smoother**: the two heaviest add-ons are off by default — wobbly windows (redraws windows constantly while you drag) and desktop icons (a full-screen window behind everything). Turn them back on in QOS Settings › Effects.
- **QOS Settings › Effects**: switches for window glide, magic lamp, wobbly windows, 3D cube, Coverflow Alt+Tab, desktop icons and desktop widgets.
- **Fixed: QOS listened to every mouse move** (for the light/dark reveal). It now only listens while QOS Settings is the window you are using.
- **Fixed: rounded screen corners stayed on top of fullscreen games and videos**, which stopped the fast fullscreen path. They hide in fullscreen now.
- **Fixed: lock screen errors** (invalid positions while it was still being laid out) and a timer error from the launcher when locking.
- Tested again on Ubuntu 26.04 GTK and in GNOME Shell: launcher, quick settings, calendar, notifications, volume pop-up, overview, app grid, search, light/dark reveal, lock screen with music.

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
