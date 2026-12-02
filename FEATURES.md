# QOS 2.4: 100 features

✅ = in the ISO now. ⏳ = planned, not built yet.

## Look and glass
1. ✅ QOS Liquid Glass on dock, top bar, menus, popups, notifications (own KWin lens shader) — Apple Liquid Glass
2. ✅ Glass always on, lighter lens when there is no 3D
3. ✅ Stronger lens (bend 2.2, rim 32) so refraction is visible
4. ✅ Dock background almost clear so the glass itself is the dock — macOS Tahoe
5. ✅ WebGL liquid glass in every QOS app
6. ✅ Liquid Glass on/off toggle (Control Center, app)
7. ✅ Auto light/dark by time of day — macOS Auto appearance
8. ✅ Day/night dynamic wallpaper — deepin / macOS
9. ✅ Night Light 7 pm–7 am, warm screen — macOS Night Shift
10. ✅ Traffic-light window buttons on the left — macOS
11. ✅ Inter font, squircle QOS icons
12. ✅ Animated boot splash and startup chime
13. ✅ Kvantum rounded widgets
14. ✅ Accent colour picker (System Settings → Colours)
15. ✅ Live animated wallpapers (Hunyango, Haenau, Picture of the Day)

## Animations
16. ✅ Magic Lamp minimise — macOS genie
17. ✅ Wobbly windows when dragging — Compiz / LunariaOS
18. ✅ Glide open / close — LunariaOS
19. ✅ Sheet dialogs slide from the title bar — macOS
20. ✅ Morphing popups (tooltips glide between items) — KDE
21. ✅ Window aperture show-desktop (windows fly to corners)
22. ✅ Windows go see-through while moving — Compiz
23. ✅ Maximise / fullscreen animations
24. ✅ Login and logout fades
25. ✅ Frozen app goes grey — macOS beachball idea
26. ✅ Parent window dims behind dialogs
27. ✅ Desktop slides between spaces
28. ✅ Fading popups
29. ✅ Dock magnify + bounce on launch — macOS
30. ✅ Spring entrance animations in all QOS apps (staggered)
31. ✅ Press-squish + springy release on every app button
32. ✅ Tab/panel switch animation in apps
33. ✅ Spinning disc in Music
34. ✅ Respects reduced-motion setting
35. ⏳ Cube desktop switch (needs newer KDE)

## Windows and desktop
36. ✅ Overview hot corner top-left — elementary / Nitrux / GNOME
37. ✅ Show-desktop hot corner bottom-right — Windows / macOS
38. ✅ 4 Spaces (virtual desktops), Ctrl+Meta+←/→ — macOS Spaces
39. ✅ Desktop grid Meta+F8
40. ✅ Auto-tiling on/off with gaps — COSMIC / Pop!_OS
41. ✅ Tile editor Meta+T — Windows FancyZones
42. ✅ Snap to edges/corners — Windows Snap
43. ✅ New windows open centred — macOS
44. ✅ Alt+Tab thumbnail grid — macOS / Windows 11
45. ✅ Alt+` cycles windows of the same app — macOS
46. ✅ Find pointer (hold Meta+Ctrl) — macOS shake-to-find idea
47. ✅ Draw on screen (Meta+Shift+drag) — Windows Ink
48. ✅ Zoom screen Meta+= / Meta+- — macOS zoom
49. ✅ Global menu in top bar — macOS / Cutefish
50. ✅ Centered dock — Lingmo / Cutefish
51. ✅ Launchpad grid Meta+F1 — macOS
52. ✅ No lock screen
53. ⏳ Stage Manager
54. ⏳ Window tabs

## Spotlight and shortcuts
55. ✅ Centered Spotlight search Meta+Space / Alt+Space — macOS
56. ✅ Type anywhere on desktop to search
57. ✅ Calculator in search (type 2*21)
58. ✅ Unit and currency conversion in search
59. ✅ Web shortcuts in search (gg: , wp: , yt:)
60. ✅ Clipboard history Meta+V — Windows 11
61. ✅ Region screenshot Meta+Shift+4 or Meta+Shift+S — macOS / Windows
62. ✅ Full screenshot Meta+Shift+3 — macOS
63. ✅ Emoji picker Meta+. — Windows / macOS
64. ✅ Control Center Meta+C
65. ✅ Keyboard shortcut cheat sheet app (Meta+/)

## Control Center (new)
66. ✅ Glass popover top-right, closes when you click away — macOS
67. ✅ Liquid Glass, Dark Mode, Tiling, Auto Look, Focus, UI Sounds toggles
68. ✅ Brightness and volume sliders
69. ✅ Sleep / Restart / Shut Down
70. ✅ Reads the real system state
71. ✅ Notifications top-right — macOS
72. ✅ Focus = do not disturb

## Apps
73. ✅ Epiphany web browser (WebKit) replaces Chromium — much lighter
74. ✅ QOS apps run on a tiny WebKit runtime, not Chromium
75. ✅ Notes: search, autosave, word count — Apple Notes
76. ✅ Clock: world clock, stopwatch with laps, timer with chime — Apple Clock
77. ✅ Paint: colours, sizes, eraser, undo, save PNG, pen pressure — daedalOS / ryOS
78. ✅ Music: plays your Music folder, iPod-style — syaOS / ryOS
79. ✅ Weather: 7-day, hourly, wind, sun times — Apple Weather
80. ✅ App Store (Discover + Flathub): Chrome, VS Code and more — Puter app store idea
81. ✅ Welcome app
82. ✅ Terminal, Files, Text editor in dock
83. ✅ Calculator in glass
84. ✅ Photos viewer in glass (arrow keys, zoom)
85. ✅ Calendar in glass with events
86. ⏳ Voice memos

## Light and fast
87. ✅ zram compressed swap — Garuda
88. ✅ File indexing off
89. ✅ Update notifier off
90. ✅ Chromium removed (~300 MB less)
91. ✅ zstd-compressed live image
92. ✅ Animations faster on slow graphics
93. ✅ Black-screen safe boot option (no 3D)
94. ⏳ Preload most used apps
95. ✅ Low Power mode (Control Center)

## System
96. ✅ Installer (Calamares)
97. ✅ Autologin
98. ✅ Windows .exe support demo (Wine)
99. ✅ One-click Backup app (to USB or folder, zstd)
100. ✅ Phone sync with KDE Connect (Android + iPhone): files, clipboard, notifications

**Score: 95 built, 5 planned.**

## Extra in 2.4
- Two new QOS wallpapers: Lagoon and Dune (all four in the wallpaper picker)
- Dock reorganised: Files, Web, Terminal, Notes, Store, Weather, Clock, Calendar, Photos, Music, Control Center, Settings
- Fewer startup programs (duplicate network/polkit/accessibility helpers off)

## Windows features in QOS 3.2

| Windows | QOS |
|---|---|
| Start menu | Launchpad (Meta+F1, dock) |
| Taskbar | Dock with running apps and pins |
| Snap layouts | Tile editor (Meta+T), drag to edges, auto-tiling |
| Task View / desktops | Overview (Meta+W), 4 desktops (Ctrl+Meta+←/→) |
| Widgets | Glass desktop widget (clock, date, weather) |
| Quick settings (Win+A) | Control Center (Meta+A or Meta+C) |
| Notification center | Tray notifications, Focus mode |
| Search / Run (Win+S, Win+R) | Spotlight search (Meta+Space, Meta+R) |
| File Explorer (Win+E) | Dolphin with tabs, split view, previews (Meta+E) |
| Settings (Win+I) | System Settings (Meta+I) + Control Center |
| Task Manager (Ctrl+Shift+Esc) | System Monitor with processes + Activity app |
| Snipping Tool (Win+Shift+S) | Region screenshot (Meta+Shift+S) |
| Game Bar recording (Win+Alt+R) | Screen Recorder (Meta+Alt+R, saves to Videos) |
| Clipboard history (Win+V) | Meta+V |
| Emoji panel (Win+.) | Meta+. |
| Night light, Focus, Battery saver | Night light, Focus, Low Power |
| Microsoft Store | QOS Store (Flathub) |
| Phone Link | Phone (KDE Connect, Android + iPhone) |
| Windows Security firewall | Firewall on by default (ufw), settings page in System Settings |
| System Restore | Timeshift snapshots |
| Backup | QOS Backup |
| Remote Desktop | Remote desktop client (KRDC) and desktop sharing (Krfb) |
| Camera | Kamoso |
| Printers | CUPS printing + printer settings |
| Run .exe programs | Wine |
| Sticky Notes, Clock, Calculator, Photos, Paint, Media Player, Notepad | Notes, Clock, Calculator, Photos, Paint, Music/VLC, Kate |
| Magnifier, sticky keys | Zoom (Meta+=), KDE accessibility |
| Keyboard layouts | English + Arabic (Alt+Shift) |
| BitLocker, Windows Hello, Copilot, Sandbox | Not yet |
