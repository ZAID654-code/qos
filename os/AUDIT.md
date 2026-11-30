# QOS app audit (kernel edition)

Every app, dock icon, menu item, desktop item and terminal command was checked in QEMU.
REAL = already worked. FIXED = was fake/partly fake, now real. REMOVED = was fake and is gone.

| Item | Before | Now |
|---|---|---|
| Terminal (window, typing, history) | REAL | REAL |
| File Manager (list, open, New Folder, New File, Rename, Back) | REAL | REAL |
| Desktop icons + right-click menu (open, cut/copy/paste, delete, rename, new folder/file, sort, refresh, open terminal, change background) | REAL | REAL |
| Image viewer / `view` | REAL | REAL |
| Snake | REAL | REAL |
| DOOM | REAL (embedded doomgeneric + doom1.wad) | REAL |
| Browser (dock) | REAL (other agent) | REAL |
| Wallpaper picker | REAL | REAL, + 4 Jordan photos (Wadi Rum default, Petra, Aqaba, Amman) with credits in About |
| **Notepad** | FAKE: cursor stuck at end, fake line numbers 1–20, only one hidden toolbar spot saved (and only files opened from disk), Open/Cut/Copy/Paste buttons did nothing, Save never truncated | FIXED (kernel/gui/qapps.c): real New/Open/Save/Save as/Cut/Copy/Paste, arrows/Home/End/PgUp/PgDn/Delete, Shift+arrows selection, mouse click places cursor, real line numbers + scrolling, auto-indent, Ctrl+S/O/N/A/C/X/V, saves with O_TRUNC (added to ramfs) |
| **Calculator** | PARTLY FAKE: integers only, "." ignored | FIXED: decimal fixed-point arithmetic (6 places), chaining, %, +/-, backspace, keyboard input, Error on ÷0/overflow |
| **Settings** | FAKE: static text ("Audio: Disabled", "Network: Not connected" while online), About button dead | FIXED: live date/time, time zone −/+ (default UTC+3 Jordan), 12/24-hour toggle, wallpaper button, real network + audio status, real resolution, About button |
| **About** | FAKE: hardcoded "252 MB", "Vib Kernel 0.5" | FIXED: real CPU (MIDR), memory used/total (PMM), uptime, display, network, wallpaper credit, Vib-OS credit |
| **Clock** | FAKE: drawn at fixed 12:10 (a real clock existed but was unreachable) | FIXED: analog + digital + date, real RTC, uses Settings time zone/format |
| Menu bar clock | Hardcoded UTC−5 | FIXED: Settings time zone + format |
| Menu bar Wi-Fi icon | FAKE: always "connected" (drawn twice) | FIXED: shows real network state |
| **Help** | Partly outdated | FIXED: accurate content |
| Menu → Restart | FAKE: halted the CPU | FIXED: real reboot (PSCI SYSTEM_RESET) |
| Menu → Shut Down | missing | ADDED: real power off (PSCI SYSTEM_OFF) |
| Terminal `date`, `uptime`, `free`, `ps`, `neofetch`, `uname` | FAKE fixed text ("Thu Jan 16 2026", "252 MB", fake PIDs) | FIXED: real RTC, timer, PMM, process table, CPU |
| Terminal `ifconfig`, `nslookup` | FAKE (made-up packet counts, fixed 93.184.216.34) | FIXED: real stack state; real DNS lookup |
| Terminal `ping` | FAKE (4 invented replies) / broken ICMP on old stack | FIXED: real round-trip over TCP/HTTP port 80 (QEMU user net has no ICMP) |
| Terminal `head`, `tail`, `wc` | "coming soon" | FIXED: real |
| Terminal `cat <file>` | BROKEN (always "No such file" because of an earlier match) | FIXED |
| Terminal `browser` | BROKEN (window without input handlers) | FIXED |
| Terminal `exit` | FAKE (printed Goodbye) | FIXED: closes the window |
| Terminal `edit <file>` | missing | ADDED: opens Notepad |
| Terminal `reboot`, `shutdown` | missing | ADDED |
| Terminal `run` (.py/.nano) | FAKE: printed only print("…") strings and a hardcoded Fibonacci list | REMOVED |
| Terminal `python`, `nanoc`, `cpp`/`g++`, `languages`, `man` | FAKE: host build instructions pretending to be commands | REMOVED |
| Terminal `netstat` | FAKE (invented sockets) | REMOVED |
| Dead Paint and "Game" window code | unreachable placeholders | REMOVED |
| Keyboard | no Home/End/Delete, no Shift+arrows | ADDED (drivers/input/virtio_input.c) |
