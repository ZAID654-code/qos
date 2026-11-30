# QOS Linux edition — shared contract (ISO agent <-> shell agent)
- Base: Debian 12 bookworm amd64 live ISO (BIOS + UEFI hybrid), boots from USB / QEMU.
- Session: autologin user `qos` (sudo NOPASSWD), Xorg + openbox, no other desktop.
- QOS shell: Chromium in app/kiosk mode showing file:///usr/share/qos/www/index.html full screen as the desktop
  (openbox keeps it below other windows, no decorations). Native app windows (Chromium browser, Wine programs,
  terminal, files) open ABOVE it with openbox decorations themed dark/rounded.
- Shell files: built from /home/claude/qos/v7 (python3 build.py → dist/app/index.html) — copied by the ISO agent to
  overlay/usr/share/qos/www/.
- QOS daemon: /usr/local/bin/qos-daemon.py (python3 stdlib only), listens 127.0.0.1:7777, started by the session.
  CORS: Access-Control-Allow-Origin: * (shell is a file:// page). JSON responses.
  GET /ping → {"ok":true,"host":"qos-linux","version":"1"}
  GET /launch?app=browser&url=URL   (real Chromium window, separate profile ~/.config/qos-browser)
  GET /launch?app=files&path=P | app=terminal | app=desktop&id=<desktop-file-id>
  GET /run?path=/path/to/file.exe   (wine; .msi via msiexec, .bat/.cmd via wine cmd)
  GET /open?path=P (xdg-open; .exe/.msi/.bat → wine)   GET /log → last daemon log lines       GET /apps → [{id,name,icon(data: url or ""),exec}]
  GET /ls?path=P → [{name,dir,size,mtime}]       GET /read?path=P (text, ≤2MB)   POST /write?path=P (body)
  GET /sys → {cpu,mem_used,mem_total,disk_used,disk_total,battery,charging,wifi_ssid,wifi_signal,ip,volume,brightness,uptime}
  GET /wifi/scan → [{ssid,signal,secure}]  GET /wifi/connect?ssid=&pass=   (nmcli)
  GET /set?volume=0-100 | brightness=0-100
  GET /power?action=shutdown|reboot|suspend
- Default home/search for the real browser: https://www.google.com

- SECURITY (shell agent): every endpoint except /ping needs header `X-QOS-Token: <token>` (or `?t=`), and requests with an
  http(s) Origin are refused. The daemon creates the token at ~/.config/qos/token (0600) on first start (or uses $QOS_TOKEN).
  ISO session MUST start the daemon first, then open the shell as
  file:///usr/share/qos/www/index.html#qtoken=$(cat ~/.config/qos/token)   (the shell stores it and strips it from the URL).
