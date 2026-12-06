#!/bin/bash
# QOS Switch (c) 2026 Zaid — turn Ubuntu (GNOME 46+) into QOS. Keeps your files, apps and Windows.
# Undo any time:  qos-switch-undo
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
STATE="$HOME/.config/qos-switch"
B='\033[1m'; G='\033[32m'; Y='\033[33m'; R='\033[31m'; X='\033[0m'
step(){ echo -e "\n${B}▸ $*${X}"; }
ok(){ echo -e "  ${G}✓${X} $*"; }
warn(){ echo -e "  ${Y}!${X} $*"; }
die(){ echo -e "\n${R}✗ $*${X}"; exit 1; }

clear 2>/dev/null
echo -e "${B}QOS Switch${X}  —  Ubuntu → QOS"
echo "Keeps: your files, apps, Wi-Fi, accounts and Windows. Changes: the look, extensions, animations, QOS apps."
echo "Undo later with: qos-switch-undo"

# ---- checks
step "Checking this PC"
[ "$(id -u)" = 0 ] && die "Run it as your normal user, not with sudo. It asks for your password when needed."
command -v apt-get >/dev/null || die "This needs Ubuntu or Debian (apt not found)."
command -v gnome-shell >/dev/null || die "This needs the GNOME desktop (Ubuntu's default). gnome-shell not found."
GV=$(gnome-shell --version | grep -oE '[0-9]+' | head -1)
[ "${GV:-0}" -ge 46 ] || die "GNOME $GV is too old. Needs GNOME 46+ (Ubuntu 24.04 or newer)."
. /etc/os-release; ok "$PRETTY_NAME, GNOME $GV"
[ -d "$HERE/files/usr" ] || die "Files missing next to install.sh. Unzip the whole folder first."
sudo -v || die "Password needed to install."
( while true; do sudo -n true; sleep 50; kill -0 $$ 2>/dev/null || exit; done ) 2>/dev/null &

# ---- backup
step "Backing up your current settings"
mkdir -p "$STATE"
UPDATE=0; [ -f "$STATE/original.dconf" ] && UPDATE=1
[ -f "$STATE/original.dconf" ] || dconf dump / > "$STATE/original.dconf"
dconf dump / > "$STATE/before-$(date +%Y%m%d-%H%M%S).dconf"
ok "Saved to $STATE"

# ---- packages (best effort: a missing package never stops the switch)
step "Installing GNOME extensions and apps (a few minutes)"
sudo apt-get update -qq || warn "apt update had problems, continuing"
PKGS="gnome-shell-extensions gnome-shell-extension-dash-to-panel gnome-shell-extension-blur-my-shell
gnome-shell-extension-appindicator gnome-shell-extension-gsconnect gnome-shell-extension-caffeine
gnome-shell-extensions-gpaste gnome-shell-extension-gpaste gpaste-2 gnome-shell-extension-manager gnome-tweaks
libglib2.0-bin unzip plocate python3-gi gir1.2-adw-1 gir1.2-gtk-4.0 gir1.2-gstreamer-1.0 gir1.2-gst-plugins-base-1.0 gstreamer1.0-plugins-good python3-pil qrencode bluez-obexd tesseract-ocr tesseract-ocr-ara gstreamer1.0-tools zip unzip poppler-utils zenity flatpak openssl gir1.2-webkit-6.0 rsync udisks2 ntfs-3g exfatprogs dislocker os-prober
libglib2.0-dev-bin tesseract-ocr tesseract-ocr-ara qrencode imagemagick ghostscript ffmpeg wl-clipboard p7zip-full timeshift pavucontrol power-profiles-daemon fwupd libnotify-bin
wine flatpak gnome-software gnome-software-plugin-flatpak papirus-icon-theme gnote ptyxis
gnome-weather gnome-calendar gnome-system-monitor gnome-text-editor
fonts-inter python3-gi-cairo gir1.2-webkit-6.0 gstreamer1.0-plugins-good gstreamer1.0-plugins-bad gstreamer1.0-libav"
for p in $PKGS; do
  if dpkg -s "$p" >/dev/null 2>&1; then continue; fi
  if sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "$p" >/dev/null 2>&1; then ok "$p"; else warn "$p not available here, skipped"; fi
done
sudo flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo >/dev/null 2>&1 && ok "Flathub added to Software"

# ---- QOS files
step "Installing QOS (theme, wallpapers, animations, apps)"
sudo cp -r --no-preserve=ownership "$HERE/files/." / || die "Copy failed"
sudo chmod 755 /usr/local/bin/qos /usr/local/bin/qos-* /usr/local/bin/code /usr/local/lib/qos/qos-root /usr/local/lib/qos/qos-gdm
# login screen (GDM): Aurora design on top of this system's own login theme, rebuilt every install/update
sudo /usr/local/lib/qos/qos-gdm install 2>&1 | sed "s/^/  /"
# app icons: refresh the icon cache every time (new QOS icons show up), and put QOS's own icons into the QOS icon theme
sudo gtk-update-icon-cache -q -f /usr/share/icons/hicolor 2>/dev/null
for v in QOS QOS-dark QOS-light; do
  D="$HOME/.local/share/icons/$v/scalable/apps"
  [ -d "$D" ] && cp -f /usr/share/qos/icons/apps/*.svg "$D/" 2>/dev/null && gtk-update-icon-cache -q -f "$HOME/.local/share/icons/$v" 2>/dev/null
done
[ -x /usr/local/bin/qos-icons ] && /usr/local/bin/qos-icons --refresh >/dev/null 2>&1   # Colloid/Fluent styles: new QOS apps get matching icons
# QOS look is a layer inside the QOS extension (works on top of Ubuntu Yaru or GNOME Adwaita), no theme swap needed
# bundled extensions Ubuntu doesn't package (Dash to Panel, Blur my Shell, Caffeine); never replace a newer system copy
qos_ext(){ # $1 = zip, $2 = uuid
  local z="$1" u="$2" d=/usr/share/gnome-shell/extensions/$2
  if [ ! -d "$d" ] || [ -f "$d/.qos-bundled" ]; then
    sudo rm -rf "$d.new"; sudo mkdir -p "$d.new" && sudo unzip -qo "$z" -d "$d.new" && sudo touch "$d.new/.qos-bundled" \
    && { [ ! -d "$d.new/schemas" ] || sudo glib-compile-schemas "$d.new/schemas"; } && sudo rm -rf "$d" && sudo mv "$d.new" "$d" && sudo chmod -R a+rX "$d" && ok "$u"
  fi
}
for z in "$HERE"/extras/*.zip; do qos_ext "$z" "$(basename "$z" .zip)"; done
# per-GNOME-version builds: extras/<uuid>/<version>.zip, take yours or the newest older one
for dir in "$HERE"/extras/*/; do
  u=$(basename "$dir"); pick=""
  for v in $(ls "$dir" | sed 's/\.zip$//' | sort -n); do [ "$v" -le "$GV" ] && pick=$v; done
  [ -n "$pick" ] && qos_ext "$dir$pick.zip" "$u"
done
sudo fc-cache -f >/dev/null 2>&1
sudo updatedb >/dev/null 2>&1 &
# VS Code repo (one-click install via "Install VS Code")
if [ ! -f /etc/apt/sources.list.d/vscode.sources ] && ! ls /etc/apt/sources.list.d/ | grep -qi vscode; then
  sudo install -d /etc/apt/keyrings
  curl -fsSL https://packages.microsoft.com/keys/microsoft.asc 2>/dev/null | sudo gpg --dearmor -o /etc/apt/keyrings/microsoft.gpg 2>/dev/null \
  && printf 'Types: deb\nURIs: https://packages.microsoft.com/repos/code\nSuites: stable\nComponents: main\nArchitectures: amd64\nSigned-By: /etc/apt/keyrings/microsoft.gpg\n' | sudo tee /etc/apt/sources.list.d/vscode.sources >/dev/null
fi
command -v code >/dev/null && [ -x /usr/share/code/code ] && sudo rm -f /usr/local/share/applications/qos-get-code.desktop
# dual boot: keep Windows in the menu, allow "Restart into Windows"
if [ -f /etc/default/grub ]; then
  sudo install -d /etc/default/grub.d
  printf 'GRUB_DEFAULT=saved\nGRUB_TIMEOUT_STYLE=menu\nGRUB_TIMEOUT=5\nGRUB_DISABLE_OS_PROBER=false\nGRUB_DISTRIBUTOR="QOS"\n' | sudo tee /etc/default/grub.d/99-qos.cfg >/dev/null
  sudo update-grub >/dev/null 2>&1 && ok "Boot menu: QOS + Windows, 5 seconds"
fi
# QOS boot logo (Plymouth): the moon glows on slate. Once per version; rebuilding the boot image takes about a minute.
qos_boot(){
  local T=/usr/share/plymouth/themes/qos
  [ -d /usr/share/plymouth/themes ] && [ -f "$T/qos.plymouth" ] && command -v update-alternatives >/dev/null || return 0
  for f in entry bullet lock capslock keyboard keymap-render; do
    [ -f "$T/$f.png" ] || { for src in spinner bgrt; do [ -f "/usr/share/plymouth/themes/$src/$f.png" ] && { sudo cp "/usr/share/plymouth/themes/$src/$f.png" "$T/"; break; }; done; }
  done
  sudo update-alternatives --install /usr/share/plymouth/themes/default.plymouth default.plymouth "$T/qos.plymouth" 150 >/dev/null 2>&1
  sudo update-alternatives --set default.plymouth "$T/qos.plymouth" >/dev/null 2>&1 || return 0
  echo "  … rebuilding boot image for the new logo (about a minute)"
  sudo update-initramfs -u >/dev/null 2>&1 && ok "Boot logo: QOS"
}
# QOS app style (QOS Aurora look) for Settings, Files and every GTK 4 app; keeps anything you already had
qos_gtk(){
  mkdir -p "$HOME/.config/gtk-4.0"; local G="$HOME/.config/gtk-4.0/gtk.css"
  grep -q "qos/gtk4/qos.css" "$G" 2>/dev/null || { printf '@import url("file:///usr/share/qos/gtk4/qos.css");\n' | cat - "$G" 2>/dev/null > "$G.qos" ; mv "$G.qos" "$G"; ok "App style: QOS"; }
}
# QOS Aurora defaults, applied once (after that your own choices stay)
qos_aurora(){
  local W=file:///usr/share/backgrounds/qos/qos-daylight.xml
  gsettings set org.gnome.desktop.background picture-uri "$W"; gsettings set org.gnome.desktop.background picture-uri-dark "$W"
  gsettings set org.gnome.desktop.screensaver picture-uri "file:///usr/share/backgrounds/qos/qos-sky.jpg" 2>/dev/null
  [ -d /usr/share/icons/Papirus ] && gsettings set org.gnome.desktop.interface icon-theme 'Papirus'
  ok "QOS Aurora: Daylight wallpaper, Papirus icons"
}
# QOS Aurora 2 : Orbit wallpaper in dark mode, Alt+Space opens Index. Once.
qos_aurora2(){
  gsettings set org.gnome.desktop.background picture-uri-dark "file:///usr/share/backgrounds/qos/qos-orbit.jpg"
  gsettings set org.gnome.desktop.wm.keybindings activate-window-menu "[]"
  local P=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/qos-search/
  dconf write ${P}name "'QOS Search'"; dconf write ${P}command "'qos-index'"; dconf write ${P}binding "'<Alt>space'"
  local L=$(gsettings get org.gnome.settings-daemon.plugins.media-keys custom-keybindings)
  case "$L" in *qos-search*) ;; *) L=$(python3 -c "import ast,sys;l=ast.literal_eval(sys.argv[1].replace('@as ',''));l.append(sys.argv[2]);print(l)" "$L" "$P"); gsettings set org.gnome.settings-daemon.plugins.media-keys custom-keybindings "$L";; esac
  ok "Orbit wallpaper for dark mode · Alt+Space opens search"
}
# QOS Toolkit: Files actions (every update) + shortcuts and handy defaults (once)
qos_files_actions(){
  mkdir -p "$HOME/.local/share/nautilus/scripts"; cp -f /usr/share/qos/nautilus-scripts/* "$HOME/.local/share/nautilus/scripts/" 2>/dev/null
  sudo systemctl daemon-reload 2>/dev/null; [ -f /etc/qos/charge-limit ] && sudo systemctl enable qos-charge-limit.service >/dev/null 2>&1
  ok "Files: right-click › Scripts has 17 QOS actions"
}
qos_kb(){ # id name command binding
  local P=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/$1/
  dconf write ${P}name "'$2'"; dconf write ${P}command "'$3'"; dconf write ${P}binding "'$4'"
  local L=$(gsettings get org.gnome.settings-daemon.plugins.media-keys custom-keybindings)
  case "$L" in *"$P"*) ;; *) L=$(python3 -c "import ast,sys;l=ast.literal_eval(sys.argv[1].replace('@as ',''));l.append(sys.argv[2]);print(l)" "$L" "$P"); gsettings set org.gnome.settings-daemon.plugins.media-keys custom-keybindings "$L";; esac
}
qos_v137(){ # Spaces ready, Screen Time starts counting (QOS Settings)
  qos-space --init >/dev/null 2>&1
  ok "Spaces, Screen Time, Living wallpaper (QOS Settings › Appearance)"
}
qos_stable50(){ # GNOME 50+: the two effects most likely to freeze the desktop start off (QOS Settings › Effects turns them back on)
  local maj; maj=$(gnome-shell --version 2>/dev/null | grep -oE '[0-9]+' | head -1)
  if [ "${maj:-0}" -ge 50 ]; then
    gnome-extensions disable compiz-windows-effect@hermes83.github.com >/dev/null 2>&1
    gnome-extensions disable desktop-cube@schneegans.github.com >/dev/null 2>&1
    ok "Steadier on GNOME $maj: wobbly windows and 3D cube are off (QOS Settings › Effects)"
  fi
}
qos_calendar(){ # QOS Calendar takes GNOME Calendar's place on the taskbar
  local F; F=$(gsettings get org.gnome.shell favorite-apps 2>/dev/null)
  case "$F" in *os.qos.Calendar*) ;;
    *org.gnome.Calendar.desktop*) gsettings set org.gnome.shell favorite-apps "$(echo "$F" | sed "s/'org.gnome.Calendar.desktop'/'os.qos.Calendar.desktop'/")";;
    *os.qos.Clock.desktop*) gsettings set org.gnome.shell favorite-apps "$(echo "$F" | sed "s/'os.qos.Clock.desktop'/'os.qos.Clock.desktop', 'os.qos.Calendar.desktop'/")";;
  esac
  qos-calendar --sync-reminders >/dev/null 2>&1 &
  ok "QOS Calendar: month, events, birthdays, reminders"
}
qos_lite21(){ # lighter: background helpers QOS doesn't need stop starting at login (each one is 30–150 MB of memory)
  mkdir -p "$HOME/.config/autostart"; local n=0
  for f in org.gnome.Software.desktop gnome-software-service.desktop org.gnome.Evolution-alarm-notify.desktop; do
    [ -f "/etc/xdg/autostart/$f" ] || continue
    printf '[Desktop Entry]\nType=Application\nName=%s\nHidden=true\n' "$f" > "$HOME/.config/autostart/$f"; n=$((n+1))
  done
  qos_kb qos-monitor "QOS Monitor" "qos-monitor" "<Control><Shift>Escape"
  ok "Lighter: $n background helpers no longer start at login (QOS Drop's receiver now uses ~40 MB instead of ~140 MB)"
}
qos_icons3(){ # QOS 3.2: the polished Colloid icon style everywhere (QOS apps matched), unless you already picked a style
  [ -f "$HOME/.config/qos/icons" ] && { qos-icons --refresh >/dev/null 2>&1; return 0; }
  qos-icons colloid >/dev/null 2>&1 && ok "Icons: Colloid everywhere (QOS Settings › Appearance › App look › Icons to change)" || warn "icon download failed — QOS icons stay; try QOS Settings › App look › Icons later"
}
qos_store(){ # 4.2 QOS Store on the taskbar, next to QOS Files
  F=$(gsettings get org.gnome.shell favorite-apps)
  case "$F" in *os.qos.Store*) ;; *) F=$(echo "$F" | sed "s/'os.qos.Files.desktop'/'os.qos.Files.desktop', 'os.qos.Store.desktop'/"); case "$F" in *os.qos.Store*) ;; *) F=$(echo "$F" | sed "s/\]$/, 'os.qos.Store.desktop']/");; esac;; esac
  gsettings set org.gnome.shell favorite-apps "$F"
  flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo >/dev/null 2>&1
  ok "QOS Store on the taskbar"
}
qos_widgets2(){ # 3.8 Widgets 2 on the desktop (QOS Settings › Widgets turns them off or picks which)
  gnome-extensions enable qos-widgets@qos.os >/dev/null 2>&1 || python3 - <<'PY' 2>/dev/null
import subprocess, ast
g = lambda k: ast.literal_eval(subprocess.run(['gsettings','get','org.gnome.shell',k],capture_output=True,text=True).stdout.replace('@as ',''))
en, dis = g('enabled-extensions'), g('disabled-extensions')
if 'qos-widgets@qos.os' not in en: en.append('qos-widgets@qos.os')
dis = [e for e in dis if e != 'qos-widgets@qos.os']
subprocess.run(['gsettings','set','org.gnome.shell','enabled-extensions',str(en)]); subprocess.run(['gsettings','set','org.gnome.shell','disabled-extensions',str(dis)])
PY
  ok "Widgets 2 on the desktop (QOS Settings › Widgets)"
}
qos_v34(){ # 3.4 shortcuts: Super+Shift+T Tasks, Super+Shift+C Calendar
  qos_kb qos-tasks "QOS Tasks" "qos-tasks" "<Super><Shift>t"
  qos_kb qos-calendar "QOS Calendar" "qos-calendar" "<Super><Shift>c"
  ok "Shortcuts: Super+Shift+T Tasks, Super+Shift+C Calendar"
}
qos_keys3(){ # Super+V clipboard history, Super+. emoji, Super+Shift+D QOS Drop (notification list stays on Super+M)
  gsettings set org.gnome.shell.keybindings toggle-message-tray "['<Super>m']" 2>/dev/null
  local Q='gdbus call --session --dest org.gnome.Shell --object-path /os/qos/Launcher --method os.qos.Launcher.Open'
  qos_kb qos-clip "Clipboard history" "$Q clip" "<Super>v"
  qos_kb qos-emoji "Emoji" "$Q :" "<Super>period"
  qos_kb qos-drop "QOS Drop" "qos-drop" "<Shift><Super>d"
  ok "Shortcuts: Super+V clipboard, Super+. emoji, Super+Shift+D QOS Drop"
}
qos_drop(){ # QOS Drop: receive in the background, "Send with QOS Drop" in GNOME Files too, open the firewall port if it is on
  mkdir -p "$HOME/.local/share/nautilus/scripts"
  printf '#!/bin/sh\nIFS="\n"; exec qos-drop $NAUTILUS_SCRIPT_SELECTED_FILE_PATHS\n' > "$HOME/.local/share/nautilus/scripts/Send with QOS Drop"
  chmod +x "$HOME/.local/share/nautilus/scripts/Send with QOS Drop"
  if command -v ufw >/dev/null && sudo -n ufw status 2>/dev/null | grep -q "Status: active"; then sudo ufw allow 53317 >/dev/null 2>&1; fi
  (setsid qos-drop --background >/dev/null 2>&1 &)
  ok "QOS Drop (AirDrop): ready"
}
qos_zorin(){ # Windows apps open with QOS (Wine/Bottles), flathub ready
  for m in application/x-ms-dos-executable application/x-msdownload application/x-msi application/vnd.microsoft.portable-executable; do xdg-mime default os.qos.WindowsApps.desktop $m 2>/dev/null; done
  flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo >/dev/null 2>&1
  ok "Windows apps, web apps, phone link, layouts"
}
qos_term(){ # Terminal in QOS colours (deep navy in dark mode, soft white in light mode)
  local P="$HOME/.local/share/org.gnome.Ptyxis/palettes"; mkdir -p "$P"; cp -f /usr/share/qos/ptyxis/qos.palette "$P/qos.palette"
  local U=$(gsettings get org.gnome.Ptyxis default-profile-uuid 2>/dev/null | tr -d "'")
  [ -n "$U" ] && dconf write "/org/gnome/Ptyxis/Profiles/$U/palette-id" "'qos'" 2>/dev/null
  ok "Terminal colours: QOS"
}
qos_photos(){ # QOS Gallery on the taskbar after Files
  F=$(gsettings get org.gnome.shell favorite-apps)
  case "$F" in *os.qos.Photos*) ;; *) gsettings set org.gnome.shell favorite-apps "$(echo "$F" | sed "s/'os.qos.Files.desktop'/'os.qos.Files.desktop', 'os.qos.Photos.desktop'/")";; esac
  ok "QOS Gallery"
}
qos_files(){ # QOS Files on the taskbar in place of GNOME Files (GNOME Files stays installed for the desktop and Open folder)
  F=$(gsettings get org.gnome.shell favorite-apps | sed "s/'org.gnome.Nautilus.desktop'/'os.qos.Files.desktop'/")
  case "$F" in *os.qos.Files*) ;; *) F=$(echo "$F" | sed "s/^\[/['os.qos.Files.desktop', /; s/, ]/]/");; esac
  gsettings set org.gnome.shell favorite-apps "$F"; ok "QOS Files"
}
qos_lunaria5(){ # Trash on the desktop; before 3.8 also: no widgets (since 3.8 the widgets keep YOUR choice, QOS Settings › Widgets)
  W2=0; grep -qx "widgets2-v1" "$STATE/known-extensions" 2>/dev/null && W2=1
  [ $W2 = 1 ] || gnome-extensions disable qos-widgets@qos.os >/dev/null 2>&1
  W2=$W2 python3 - <<'PY' 2>/dev/null
import subprocess, ast
g = lambda k: ast.literal_eval(subprocess.run(['gsettings','get','org.gnome.shell',k],capture_output=True,text=True).stdout.replace('@as ',''))
en, dis = g('enabled-extensions'), g('disabled-extensions')
import os
w2 = os.environ.get('W2') == '1'
en = [e for e in en if w2 or e != 'qos-widgets@qos.os'] + ([] if 'ding@rastersoft.com' in en else ['ding@rastersoft.com'])
dis = [e for e in dis if e != 'ding@rastersoft.com'] + ([] if w2 else ['qos-widgets@qos.os'])
subprocess.run(['gsettings','set','org.gnome.shell','enabled-extensions',str(en)]); subprocess.run(['gsettings','set','org.gnome.shell','disabled-extensions',str(dis)])
PY
  dconf write /org/gnome/shell/extensions/ding/show-trash true; dconf write /org/gnome/shell/extensions/ding/show-home false
  dconf write /org/gnome/shell/extensions/ding/show-volumes false; dconf write /org/gnome/shell/extensions/ding/icon-size "'small'"
  python3 -c "import json,os;p=os.path.expanduser('~/.config/qos/lockscreen.json');d=json.load(open(p)) if os.path.exists(p) else {};d['layout']='classic';os.makedirs(os.path.dirname(p),exist_ok=True);json.dump(d,open(p,'w'))" 2>/dev/null
  ok "Desktop: Trash and your files on the desktop, widgets off"
}
qos_apps2(){ # QOS Clock and Calculator replace the GNOME ones; duplicates hidden from the launcher
  local A="$HOME/.local/share/applications"; mkdir -p "$A"
  for id in org.gnome.Calculator org.gnome.clocks org.gnome.Weather; do
    for d in /usr/share/applications /var/lib/snapd/desktop/applications; do
      [ -f "$d/$id.desktop" ] && { grep -v '^NoDisplay=' "$d/$id.desktop" | sed '/^\[Desktop Entry\]/a NoDisplay=true' > "$A/$id.desktop"; break; }
    done
  done
  F=$(gsettings get org.gnome.shell favorite-apps | sed "s/'org.gnome.Calculator.desktop'/'os.qos.Calculator.desktop'/; s/'org.gnome.clocks.desktop'/'os.qos.Clock.desktop'/")
  case "$F" in *os.qos.Clock*) ;; *) F=$(echo "$F" | sed "s/]$/, 'os.qos.Clock.desktop', 'os.qos.Calculator.desktop']/; s/\[, /[/");; esac
  gsettings set org.gnome.shell favorite-apps "$F"
  qos-clock --sync-alarms >/dev/null 2>&1 &
  ok "QOS Clock and Calculator"
}
qos_notes(){ # QOS Notes on the taskbar, right after Music
  F=$(gsettings get org.gnome.shell favorite-apps)
  case "$F" in *os.qos.Notes*) ;; *) gsettings set org.gnome.shell favorite-apps "$(echo "$F" | sed "s/]$/, 'os.qos.Notes.desktop']/; s/\[, /[/")";; esac
  ok "QOS Notes"
}
qos_apps(){ # Office (Microsoft-style, not LibreOffice) + Music
  if ! dpkg -s onlyoffice-desktopeditors >/dev/null 2>&1; then
    if [ "$(dpkg --print-architecture)" = amd64 ]; then
      T=$(mktemp -d)
      if curl -fsSL -o "$T/office.deb" https://download.onlyoffice.com/install/desktop/editors/linux/onlyoffice-desktopeditors_amd64.deb \
         && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$T/office.deb" >/dev/null 2>&1; then
        ok "Office installed (Word, Excel and PowerPoint files)"
      else warn "Office download failed, try again later with: qos-switch-update"; fi
      rm -rf "$T"
    else warn "Office needs a 64-bit Intel/AMD PC, skipped"; fi
  fi
  if dpkg -s onlyoffice-desktopeditors >/dev/null 2>&1; then
    if dpkg -l 'libreoffice*' 2>/dev/null | grep -q '^ii'; then
      echo yes > "$STATE/libreoffice-removed"
      sudo DEBIAN_FRONTEND=noninteractive apt-get purge -y -qq 'libreoffice*' >/dev/null 2>&1 && sudo apt-get autoremove -y -qq >/dev/null 2>&1
      ok "LibreOffice removed (Office replaces it)"
    fi
    for m in application/vnd.openxmlformats-officedocument.wordprocessingml.document application/msword \
             application/vnd.openxmlformats-officedocument.spreadsheetml.sheet application/vnd.ms-excel text/csv \
             application/vnd.openxmlformats-officedocument.presentationml.presentation application/vnd.ms-powerpoint \
             application/vnd.oasis.opendocument.text application/vnd.oasis.opendocument.spreadsheet application/vnd.oasis.opendocument.presentation; do
      xdg-mime default onlyoffice-desktopeditors.desktop "$m" 2>/dev/null
    done
  fi
  sudo gtk-update-icon-cache -q /usr/share/icons/hicolor 2>/dev/null
  F=$(gsettings get org.gnome.shell favorite-apps)
  case "$F" in *os.qos.Music*) ;; *) gsettings set org.gnome.shell favorite-apps "$(echo "$F" | sed "s/]$/, 'os.qos.Music.desktop']/; s/\[, /[/")";; esac
  ok "Music app added (every song, free)"
}
qos_look2(){ # QOS identity: cursor, font, accent (icons: qos_icons2)
  T=$(mktemp -d)
  if curl -fsSL https://github.com/ful1e5/Bibata_Cursor/releases/latest/download/Bibata-Modern-Classic.tar.xz | tar -xJ -C "$T" 2>/dev/null; then
    mkdir -p "$HOME/.local/share/icons"; rm -rf "$HOME/.local/share/icons/Bibata-Modern-Classic"
    cp -r "$T/Bibata-Modern-Classic" "$HOME/.local/share/icons/" && gsettings set org.gnome.desktop.interface cursor-theme 'Bibata-Modern-Classic' && ok "QOS cursor"
  fi
  rm -rf "$T"
  if fc-list | grep -qi "Inter"; then
    gsettings set org.gnome.desktop.interface font-name 'Inter 11'
    gsettings set org.gnome.desktop.interface document-font-name 'Inter 11'
    gsettings set org.gnome.desktop.wm.preferences titlebar-font 'Inter Bold 11'
    ok "QOS font (Inter)"
  fi
  gsettings set org.gnome.desktop.interface accent-color 'blue' 2>/dev/null
  gsettings set org.gnome.desktop.interface font-antialiasing 'grayscale' 2>/dev/null
}
qos_font(){ # LunariaOS uses DM Sans: same font everywhere (falls back to Inter)
  mkdir -p "$HOME/.local/share/fonts"
  for u in "https://github.com/google/fonts/raw/main/ofl/dmsans/DMSans%5Bopsz,wght%5D.ttf" \
           "https://raw.githubusercontent.com/google/fonts/main/ofl/dmsans/DMSans%5Bopsz%2Cwght%5D.ttf"; do
    curl -fsSL -o "$HOME/.local/share/fonts/DMSans-QOS.ttf" "$u" 2>/dev/null && break
  done
  fc-cache -f "$HOME/.local/share/fonts" >/dev/null 2>&1
  if fc-list | grep -q "DM Sans"; then
    gsettings set org.gnome.desktop.interface font-name 'DM Sans 11'
    gsettings set org.gnome.desktop.interface document-font-name 'DM Sans 11'
    gsettings set org.gnome.desktop.wm.preferences titlebar-font 'DM Sans Bold 11'
    ok "QOS font (DM Sans, same as LunariaOS)"
  else rm -f "$HOME/.local/share/fonts/DMSans-QOS.ttf"; fi
}
qos_lunaria3(){ # Lunaria 3: Tide wallpaper (light + dark), status pills, battery %, desktop icons
  gsettings set org.gnome.desktop.background picture-uri "file:///usr/share/backgrounds/qos/qos-tide-light.jpg"
  gsettings set org.gnome.desktop.background picture-uri-dark "file:///usr/share/backgrounds/qos/qos-tide-dark.jpg"
  gsettings set org.gnome.desktop.background picture-options 'zoom'
  gsettings set org.gnome.desktop.screensaver picture-uri "file:///usr/share/backgrounds/qos/qos-tide-dark.jpg" 2>/dev/null
  gsettings set org.gnome.desktop.interface show-battery-percentage true
  gsettings set org.gnome.desktop.interface clock-show-weekday true
  # desktop icons like LunariaOS (Ubuntu's own desktop-icons extension)
  if gnome-extensions info ding@rastersoft.com >/dev/null 2>&1; then
    D=$(gsettings get org.gnome.shell disabled-extensions | sed "s/'ding@rastersoft.com'//; s/, ,/,/; s/\[, /[/; s/, \]/]/")
    gsettings set org.gnome.shell disabled-extensions "$D"
    gnome-extensions enable ding@rastersoft.com 2>/dev/null
    gsettings set org.gnome.shell.extensions.ding show-home false 2>/dev/null
    gsettings set org.gnome.shell.extensions.ding show-trash true 2>/dev/null
    gsettings set org.gnome.shell.extensions.ding icon-size 'small' 2>/dev/null
    ok "Desktop icons on"
  fi
  F=$(gsettings get org.gnome.shell favorite-apps | sed "s/'org.gnome.Weather.desktop'/'os.qos.Weather.desktop'/")
  case "$F" in *os.qos.Weather*) ;; *) F=$(echo "$F" | sed "s/]$/, 'os.qos.Weather.desktop']/");; esac
  gsettings set org.gnome.shell favorite-apps "$F"
  rm -f "$HOME/.config/qos-welcome-done"  # show "New in QOS" once
  ok "Tide wallpaper, status pills, battery %, QOS Weather"
}
qos_icons2(){ # QOS icons 2: LunariaOS-style blue folders with white symbols (Fluent base) + QOS's own app icons
  T=$(mktemp -d)
  if curl -fsSL https://github.com/vinceliuice/Fluent-icon-theme/archive/refs/heads/master.tar.gz | tar -xz -C "$T" 2>/dev/null; then
    rm -rf "$HOME/.local/share/icons/QOS" "$HOME/.local/share/icons/QOS-dark" "$HOME/.local/share/icons/QOS-light"
    (cd "$T"/Fluent-icon-theme-* && bash install.sh -n QOS -d "$HOME/.local/share/icons" standard >/dev/null 2>&1)
    for v in QOS QOS-dark QOS-light; do
      D="$HOME/.local/share/icons/$v/scalable/apps"
      [ -d "$D" ] || continue
      cp -f /usr/share/qos/icons/apps/*.svg "$D/" 2>/dev/null
      gtk-update-icon-cache -q -f "$HOME/.local/share/icons/$v" 2>/dev/null
    done
    gsettings set org.gnome.desktop.interface icon-theme 'QOS' && ok "QOS icons 2 (LunariaOS-style folders + QOS app icons)"
  else warn "icon download failed, try again later with qos-switch-update"; fi
  rm -rf "$T"
}
qos_lunaria4(){ # Lunaria 4: violet Tide + centered lock screen (big see-through clock)
  gsettings set org.gnome.desktop.background picture-uri-dark "file:///usr/share/backgrounds/qos/qos-tide-violet.jpg"
  gsettings set org.gnome.desktop.screensaver picture-uri "file:///usr/share/backgrounds/qos/qos-tide-violet.jpg" 2>/dev/null
  mkdir -p "$HOME/.config/qos"
  python3 - "$HOME/.config/qos/lockscreen.json" <<'PY'
import json, sys
p = sys.argv[1]
try: d = json.load(open(p))
except Exception: d = {}
d['layout'] = 'centered'
json.dump(d, open(p, 'w'), indent=1)
PY
  ok "Violet Tide + centered lock screen"
}
qos_silk(){ # Lunaria 5: Silk Violet theme by default (soft folds of light, like the LunariaOS lock screen)
  gsettings set org.gnome.desktop.background picture-uri "file:///usr/share/backgrounds/qos/qos-silk-dawn.jpg"
  gsettings set org.gnome.desktop.background picture-uri-dark "file:///usr/share/backgrounds/qos/qos-silk-violet.jpg"
  gsettings set org.gnome.desktop.screensaver picture-uri "file:///usr/share/backgrounds/qos/qos-silk-violet.jpg" 2>/dev/null
  gsettings set org.gnome.desktop.interface accent-color 'purple' 2>/dev/null
  mkdir -p "$HOME/.config/qos"; echo silk-violet > "$HOME/.config/qos/theme"
  ok "Silk Violet theme (change it in QOS Customization › Themes)"
}
qos_halo(){ # QOS Halo: the QOS signature look (own design), QOS lock layout
  if /usr/local/bin/qos-appearance --apply-theme halo-night >/dev/null 2>&1; then ok "QOS Halo theme (change it in QOS Settings › Themes)"
  else warn "Halo theme could not be applied, pick it in QOS Settings › Themes"; fi
}
qos_lite(){ # less memory: stop background helpers nobody needs (undo: qos lite off)
  /usr/local/bin/qos lite on --no-system >/dev/null 2>&1
  for u in ModemManager.service cups-browsed.service kerneloops.service whoopsie.service apport.service ubuntu-advantage-desktop-daemon.service motd-news.timer; do
    sudo systemctl disable --now "$u" >/dev/null 2>&1
  done
  ok "Lite mode: background helpers off (qos lite status shows memory)"
}
qos_bmw(){ # window open/close: a quick, smooth glide (Burn My Windows used fire on every window)
  local D="$HOME/.config/burn-my-windows/profiles"; mkdir -p "$D"
  if ls "$D"/*.conf >/dev/null 2>&1 && ! [ -f "$D/00-qos.conf" ]; then mkdir -p "$D.qos-backup"; mv "$D"/*.conf "$D.qos-backup/" 2>/dev/null; fi
  printf '[burn-my-windows-profile]\nfire-enable-effect=false\nglide-enable-effect=true\nglide-animation-time=220\n' > "$D/00-qos.conf"
  ok "Windows open and close with a smooth glide"
}
qos_smooth(){ # every effect ON; if your PC lags, tap "Performance" in quick settings (or QOS Settings › Effects)
  for e in compiz-windows-effect@hermes83.github.com ding@rastersoft.com tiling-assistant@ubuntu.com; do gnome-extensions enable "$e" 2>/dev/null; done
  ok "All effects on · Snap layouts on · lagging? tap Performance in quick settings"
}
qos_toolkit(){
  qos_kb qos-ocr "Copy text from screen" "qos ocr" "<Super><Shift>t"
  qos_kb qos-color "Pick a colour" "qos color" "<Super><Shift>c"
  qos_kb qos-focus "Focus mode" "qos focus" "<Super><Shift>f"
  qos_kb qos-pomodoro "Pomodoro" "qos pomodoro" "<Super><Alt>p"
  qos_kb qos-dark "Light or dark" "qos dark" "<Super><Alt>d"
  qos_kb qos-wall "Next wallpaper" "qos wallpaper" "<Super><Alt>w"
  qos_kb qos-mixer "Volume per app" "pavucontrol" "<Super><Alt>v"
  qos_kb qos-keys "QOS Shortcuts" "qos-appearance --keys" "<Super>slash"; qos_kb qos-settings "QOS Settings" "qos-appearance" "<Super>i"
  gsettings set org.gnome.settings-daemon.plugins.media-keys control-center "[]" 2>/dev/null
  gsettings set org.gnome.desktop.wm.keybindings always-on-top "['<Super>t']" 2>/dev/null
  gsettings set org.gnome.desktop.peripherals.touchpad tap-to-click true 2>/dev/null
  gsettings set org.gnome.desktop.interface show-battery-percentage true 2>/dev/null
  gsettings set org.gnome.mutter center-new-windows true 2>/dev/null
  gsettings set org.gnome.desktop.wm.preferences resize-with-right-button true 2>/dev/null
  gsettings set org.gtk.gtk4.Settings.FileChooser sort-directories-first true 2>/dev/null
  gsettings set org.gnome.nautilus.preferences show-create-link true 2>/dev/null
  gsettings set org.gnome.nautilus.preferences show-delete-permanently true 2>/dev/null
  gsettings set org.gnome.desktop.privacy remove-old-trash-files true 2>/dev/null
  gsettings set org.gnome.desktop.privacy remove-old-temp-files true 2>/dev/null
  gsettings set org.gnome.desktop.privacy old-files-age 30 2>/dev/null
  gsettings set org.gnome.desktop.sound allow-volume-above-100-percent true 2>/dev/null
  gsettings set org.gnome.settings-daemon.plugins.power power-button-action 'interactive' 2>/dev/null
  ok "Shortcuts: Super+Shift+T text from screen · Super+Shift+C colour · Super+Shift+F focus · Super+T on top · Super+Alt+P pomodoro"
}
# undo command
sudo install -m 755 "$HERE/undo.sh" /usr/local/bin/qos-switch-undo
sudo install -m 755 "$HERE/update.sh" /usr/local/bin/qos-switch-update
# version + what's new
QV=$(cat "$HERE/VERSION" 2>/dev/null || echo 1.0)
printf 'QOS_NAME="QOS"\nQOS_VERSION="%s"\nQOS_PRETTY_NAME="QOS Beta %s"\n' "$QV" "$QV" | sudo tee /etc/qos-release >/dev/null
# the whole system calls itself QOS (Settings › About, login, terminal); still Ubuntu-compatible underneath. 'qos-brand --undo' reverts.
sudo /usr/local/bin/qos-brand --quiet >/dev/null 2>&1 && ok "This PC is called QOS Beta $QV everywhere" || true
sudo install -D -m 644 "$HERE/CHANGELOG.md" /usr/share/qos/CHANGELOG.md
# daily "is there a new QOS?" check (a notification, never updates by itself)
U="$HOME/.config/systemd/user"; mkdir -p "$U"
printf '[Unit]\nDescription=QOS update check\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/qos-switch-update --check-quiet\n' > "$U/qos-update-check.service"
printf '[Unit]\nDescription=QOS update check\n[Timer]\nOnStartupSec=10min\nOnUnitActiveSec=1d\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > "$U/qos-update-check.timer"
printf '[Unit]\nDescription=QOS automatic features (auto dark, wallpapers, battery saver, weather alerts)\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/qos-auto\n' > "$U/qos-auto.service"
printf '[Unit]\nDescription=QOS automatic features\n[Timer]\nOnStartupSec=2min\nOnUnitActiveSec=5min\n[Install]\nWantedBy=timers.target\n' > "$U/qos-auto.timer"
printf '[Unit]\nDescription=QOS weather refresh (lock screen sky, bar, Weather)\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/qos-weather --refresh\n' > "$U/qos-weather-refresh.service"
printf '[Unit]\nDescription=QOS weather refresh\n[Timer]\nOnStartupSec=1min\nOnUnitActiveSec=30min\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > "$U/qos-weather-refresh.timer"
systemctl --user daemon-reload 2>/dev/null; systemctl --user enable --now qos-update-check.timer qos-weather-refresh.timer qos-auto.timer >/dev/null 2>&1 || true
[ "$UPDATE" = 1 ] || qos_boot
[ "$UPDATE" = 1 ] || qos_gtk
ok "QOS files in place"

if [ "$UPDATE" = 1 ]; then
  step "Update: keeping your settings, dock and extension choices as they are"
  dconf load / < "$HERE/qos-look.dconf" && ok "Aurora-style bar look applied"
  if ! grep -qx "boot-logo-v1" "$STATE/known-extensions" 2>/dev/null; then echo boot-logo-v1 >> "$STATE/known-extensions"; qos_boot; fi
  qos_gtk
  mkdir -p "$HOME/.config/burn-my-windows/profiles"; cp -f /etc/skel/.config/burn-my-windows/profiles/qos.conf "$HOME/.config/burn-my-windows/profiles/" 2>/dev/null
  if ! grep -qx "aurora-v1" "$STATE/known-extensions" 2>/dev/null; then echo aurora-v1 >> "$STATE/known-extensions"; qos_aurora; fi
  if ! grep -qx "aurora-v2" "$STATE/known-extensions" 2>/dev/null; then echo aurora-v2 >> "$STATE/known-extensions"; qos_aurora2; fi
  gsettings set org.gnome.shell disable-user-extensions false
  qos_files_actions
  if ! grep -qx "toolkit-v1" "$STATE/known-extensions" 2>/dev/null; then echo toolkit-v1 >> "$STATE/known-extensions"; qos_toolkit; rm -f "$HOME/.config/qos-welcome-done"; fi
  if ! grep -qx "apps-v1" "$STATE/known-extensions" 2>/dev/null; then echo apps-v1 >> "$STATE/known-extensions"; qos_apps; fi
  if ! grep -qx "look-v2" "$STATE/known-extensions" 2>/dev/null; then echo look-v2 >> "$STATE/known-extensions"; qos_look2; fi
  if ! grep -qx "font-v1" "$STATE/known-extensions" 2>/dev/null; then echo font-v1 >> "$STATE/known-extensions"; qos_font; fi
  if ! grep -qx "lunaria-v3" "$STATE/known-extensions" 2>/dev/null; then echo lunaria-v3 >> "$STATE/known-extensions"; qos_lunaria3; fi
  if ! grep -qx "icons-v2" "$STATE/known-extensions" 2>/dev/null; then echo icons-v2 >> "$STATE/known-extensions"; qos_icons2; fi
  if ! grep -qx "lunaria-v4" "$STATE/known-extensions" 2>/dev/null; then echo lunaria-v4 >> "$STATE/known-extensions"; qos_lunaria4; fi
  if ! grep -qx "silk-v1" "$STATE/known-extensions" 2>/dev/null; then echo silk-v1 >> "$STATE/known-extensions"; qos_silk; fi
  if ! grep -qx "halo-v1" "$STATE/known-extensions" 2>/dev/null; then echo halo-v1 >> "$STATE/known-extensions"; qos_halo; fi
  if ! grep -qx "fx-on-v1" "$STATE/known-extensions" 2>/dev/null; then echo fx-on-v1 >> "$STATE/known-extensions"; echo smooth-v1 >> "$STATE/known-extensions"; qos_smooth; fi
  if ! grep -qx "notes-v1" "$STATE/known-extensions" 2>/dev/null; then echo notes-v1 >> "$STATE/known-extensions"; qos_notes; fi
  if ! grep -qx "apps-v2" "$STATE/known-extensions" 2>/dev/null; then echo apps-v2 >> "$STATE/known-extensions"; qos_apps2; fi
  if ! grep -qx "lunaria-v5" "$STATE/known-extensions" 2>/dev/null; then echo lunaria-v5 >> "$STATE/known-extensions"; qos_lunaria5; fi
  if ! grep -qx "files-v1" "$STATE/known-extensions" 2>/dev/null; then echo files-v1 >> "$STATE/known-extensions"; qos_files; fi
  grep -qx "theme-v2" "$STATE/known-extensions" 2>/dev/null || echo theme-v2 >> "$STATE/known-extensions"
  qos-appearance --refresh-theme-css >/dev/null 2>&1 && ok "Theme colours refreshed (sky glass shell)"
  qos-appearance --refresh-look >/dev/null 2>&1 || true   # Live sky for the QOS apps (follows the sun)
  if ! grep -qx "photos-v1" "$STATE/known-extensions" 2>/dev/null; then echo photos-v1 >> "$STATE/known-extensions"; qos_photos; fi
  if ! grep -qx "term-v1" "$STATE/known-extensions" 2>/dev/null; then echo term-v1 >> "$STATE/known-extensions"; qos_term; fi
  if ! grep -qx "zorin-v1" "$STATE/known-extensions" 2>/dev/null; then echo zorin-v1 >> "$STATE/known-extensions"; qos_zorin; fi
  if ! grep -qx "drop-v1" "$STATE/known-extensions" 2>/dev/null; then echo drop-v1 >> "$STATE/known-extensions"; qos_drop; fi
  if ! grep -qx "keys-v3" "$STATE/known-extensions" 2>/dev/null; then echo keys-v3 >> "$STATE/known-extensions"; qos_keys3; fi
  if ! grep -qx "spaces-v1" "$STATE/known-extensions" 2>/dev/null; then echo spaces-v1 >> "$STATE/known-extensions"; qos_v137; fi
  if ! grep -qx "stable-v1" "$STATE/known-extensions" 2>/dev/null; then echo stable-v1 >> "$STATE/known-extensions"; qos_stable50; fi
  if ! grep -qx "cal-v1" "$STATE/known-extensions" 2>/dev/null; then echo cal-v1 >> "$STATE/known-extensions"; qos_calendar; fi
  if ! grep -qx "lite21-v1" "$STATE/known-extensions" 2>/dev/null; then echo lite21-v1 >> "$STATE/known-extensions"; qos_lite21; fi
  if ! grep -qx "icons-v3" "$STATE/known-extensions" 2>/dev/null; then echo icons-v3 >> "$STATE/known-extensions"; qos_icons3; fi
  if ! grep -qx "v34-v1" "$STATE/known-extensions" 2>/dev/null; then echo v34-v1 >> "$STATE/known-extensions"; qos_v34; fi
  if ! grep -qx "widgets2-v1" "$STATE/known-extensions" 2>/dev/null; then echo widgets2-v1 >> "$STATE/known-extensions"; qos_widgets2; fi
  if ! grep -qx "store-v1" "$STATE/known-extensions" 2>/dev/null; then echo store-v1 >> "$STATE/known-extensions"; qos_store; fi
  if ! grep -qx "bmw-v1" "$STATE/known-extensions" 2>/dev/null; then echo bmw-v1 >> "$STATE/known-extensions"; qos_bmw; fi
  if ! grep -qx "keys-v2" "$STATE/known-extensions" 2>/dev/null; then echo keys-v2 >> "$STATE/known-extensions"
    qos_kb qos-keys "QOS Shortcuts" "qos-appearance --keys" "<Super>slash"; qos_kb qos-settings "QOS Settings" "qos-appearance" "<Super>i"
    gsettings set org.gnome.settings-daemon.plugins.media-keys control-center "[]" 2>/dev/null; ok "Super+/ shows every shortcut · Super+I opens QOS Settings"; fi
  if ! grep -qx "lite-v1" "$STATE/known-extensions" 2>/dev/null; then echo lite-v1 >> "$STATE/known-extensions"; qos_lite; fi
  if ! grep -qx "beta-1" "$STATE/known-extensions" 2>/dev/null; then echo beta-1 >> "$STATE/known-extensions"; rm -f "$HOME/.config/qos-welcome-done"; ok "QOS Beta 1"; fi
  ok "Updated QOS files and apps"
  # switch on QOS parts that are new since your last update (nothing you turned off gets turned back on)
  CUR=$(gsettings get org.gnome.shell enabled-extensions)
  SEEN="$STATE/known-extensions"; touch "$SEEN"
  for e in qos-style@qos.os qos-widgets@qos.os qos-launcher@qos.os qos-motion@qos.os compiz-windows-effect@hermes83.github.com CoverflowAltTab@palatis.blogspot.com; do
    grep -qx "$e" "$SEEN" && continue
    echo "$e" >> "$SEEN"
    case "$CUR" in *"'$e'"*) ;; *) CUR=$(python3 -c "import ast,sys;l=ast.literal_eval(sys.argv[1].replace('@as ',''));l.append(sys.argv[2]);print(l)" "$CUR" "$e"); ok "New: $e";; esac
  done
  # one-time move to the bar (Dash to Panel) from other docks
  if ! grep -qx "lunaria-bar-v1" "$SEEN"; then
    echo lunaria-bar-v1 >> "$SEEN"
    CUR=$(python3 -c "import ast,sys;l=[e for e in ast.literal_eval(sys.argv[1].replace('@as ','')) if e not in ('dash2dock-lite@icedman.github.com','dash-to-dock@micxgx.gmail.com','ubuntu-dock@ubuntu.com')];l+=[] if 'dash-to-panel@jderose9.github.com' in l else ['dash-to-panel@jderose9.github.com'];print(l)" "$CUR")
    ok "Bar: QOS (Aurora-style) bar on, other docks off"
  fi
  gsettings set org.gnome.shell enabled-extensions "$CUR"
  echo -e "\n${G}${B}QOS is up to date.${X} Restart to load updated animations and extensions. After restarting, run qos-doctor if anything looks unchanged."
  exit 0
fi
# ---- settings
step "Applying the QOS look"
dconf load / < "$HERE/qos-ubuntu.dconf"
dconf load / < "$HERE/qos-look.dconf"
has(){ [ -d "/usr/share/gnome-shell/extensions/$1" ] || [ -d "$HOME/.local/share/gnome-shell/extensions/$1" ]; }
EXT=()
CUREXT=$(gsettings get org.gnome.shell enabled-extensions 2>/dev/null); GMAJ=$(gnome-shell --version 2>/dev/null | grep -oE '[0-9]+' | head -1)
OPTFX="qos-widgets@qos.os compiz-windows-effect@hermes83.github.com CoverflowAltTab@palatis.blogspot.com compiz-alike-magic-lamp-effect@hermes83.github.com burn-my-windows@schneegans.github.com desktop-cube@schneegans.github.com"
for e in qos-style@qos.os qos-widgets@qos.os qos@qos.os qos-launcher@qos.os qos-motion@qos.os compiz-windows-effect@hermes83.github.com CoverflowAltTab@palatis.blogspot.com compiz-alike-magic-lamp-effect@hermes83.github.com burn-my-windows@schneegans.github.com desktop-cube@schneegans.github.com \
         dash-to-panel@jderose9.github.com user-theme@gnome-shell-extensions.gcampax.github.com blur-my-shell@aunetx ubuntu-appindicators@ubuntu.com \
         gsconnect@andyholmes.github.io caffeine@patapon.info GPaste@gnome-shell-extensions.gnome.org; do
  has "$e" || { warn "extension $e not available"; continue; }
  # optional effects keep YOUR choice (QOS Settings › Effects) across updates; on GNOME 50+ the cube and wobbly windows start off
  case " $OPTFX " in *" $e "*)
    if echo "$CUREXT" | grep -q "qos@qos.os"; then echo "$CUREXT" | grep -q "'$e'" || continue
    elif [ "${GMAJ:-0}" -ge 50 ] && { [ "$e" = desktop-cube@schneegans.github.com ] || [ "$e" = compiz-windows-effect@hermes83.github.com ]; }; then continue; fi ;;
  esac
  EXT+=("'$e'")
done
if has tiling-assistant@leleat-on-github; then EXT+=("'tiling-assistant@leleat-on-github'"); elif has tiling-assistant@ubuntu.com; then EXT+=("'tiling-assistant@ubuntu.com'"); fi
gsettings set org.gnome.shell enabled-extensions "[$(IFS=,; echo "${EXT[*]}")]"
gsettings set org.gnome.shell disabled-extensions "['ubuntu-dock@ubuntu.com', 'ding@rastersoft.com']"
qos_lunaria5
gsettings set org.gnome.shell disable-user-extensions false
printf "%s\n" qos-style@qos.os qos-widgets@qos.os qos-launcher@qos.os qos-motion@qos.os compiz-windows-effect@hermes83.github.com CoverflowAltTab@palatis.blogspot.com lunaria-bar-v1 boot-logo-v1 aurora-v1 aurora-v2 toolkit-v1 apps-v1 look-v2 font-v1 lunaria-v3 icons-v2 lunaria-v4 silk-v1 halo-v1 beta-1 lite-v1 keys-v2 bmw-v1 smooth-v1 fx-on-v1 notes-v1 apps-v2 lunaria-v5 files-v1 theme-v2 photos-v1 term-v1 zorin-v1 drop-v1 keys-v3 spaces-v1 stable-v1 cal-v1 lite21-v1 icons-v3 v34-v1 widgets2-v1 store-v1 > "$STATE/known-extensions"
qos_aurora
qos_aurora2
qos_files_actions
qos_toolkit
FAV=()
for a in org.gnome.Nautilus firefox_firefox firefox firefox-esr google-chrome org.gnome.Ptyxis org.gnome.Terminal org.gnome.TextEditor code \
         org.gnome.Software os.qos.Weather org.gnome.Calendar org.gnome.Gnote org.gnome.SystemMonitor org.gnome.Settings; do
  for d in /usr/share/applications /usr/local/share/applications /var/lib/snapd/desktop/applications; do
    if [ -f "$d/$a.desktop" ]; then
      [ "$a" = code ] && [ ! -x /usr/share/code/code ] && break
      case "$a" in firefox) printf '%s\n' "${FAV[@]}" | grep -q firefox && break;; esac
      case "$a" in org.gnome.Terminal) printf '%s\n' "${FAV[@]}" | grep -q Ptyxis && break;; esac
      FAV+=("'$a.desktop'"); break
    fi
  done
done
gsettings set org.gnome.shell favorite-apps "[$(IFS=,; echo "${FAV[*]}")]"
qos_apps
qos_notes
qos_apps2
qos_files
qos_photos
qos_term
qos_zorin
qos_drop
qos_keys3
qos_v137
qos_stable50
qos_calendar
qos_lite21
TERM_CMD="gnome-terminal"; command -v ptyxis >/dev/null && TERM_CMD="ptyxis --new-window"
dconf write /org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/term/command "'$TERM_CMD'"
gsettings set org.gnome.desktop.interface gtk-theme 'Adwaita' 2>/dev/null
gsettings set org.gnome.desktop.interface icon-theme 'Adwaita' 2>/dev/null
qos_look2
qos_font
qos_lunaria3
qos_icons2
qos_icons3
qos_v34
qos_widgets2
qos_store
qos_lunaria4
qos_silk
qos_halo
qos_lite
qos_bmw
qos_smooth
mkdir -p "$HOME/.config/burn-my-windows/profiles"
cp -n /etc/skel/.config/burn-my-windows/profiles/* "$HOME/.config/burn-my-windows/profiles/" 2>/dev/null
rm -f "$HOME/.config/qos-welcome-done"
for d in Desktop Documents Downloads Pictures Music Videos; do mkdir -p "$HOME/$d"; done
ok "Done"

echo -e "\n${G}${B}QOS is installed.${X}"
echo "Font, wallpaper, theme, shortcuts and apps are active now. Nothing is closed, keep working."
echo "The glass bar, animations and blur start the next time you restart or sign in (GNOME loads extensions at sign-in)."
echo "Type  qos  in a terminal for 30+ tools. Super+F = Index, Super+V = clipboard, Super+A = apps.   Changed your mind?  qos-switch-undo"
