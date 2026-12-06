#!/bin/bash
# QOS Switch undo: put your Ubuntu settings back exactly as they were before the first switch.
S="$HOME/.config/qos-switch"
[ -f "$S/original.dconf" ] || { echo "No backup found in $S. Nothing to undo."; exit 1; }
read -r -p "Restore your Ubuntu look and settings from before QOS? [y/N] " a
case "$a" in y|Y) ;; *) echo "Cancelled."; exit 0;; esac
dconf dump / > "$S/qos-before-undo-$(date +%Y%m%d-%H%M%S).dconf"
dconf reset -f /
dconf load / < "$S/original.dconf"
sudo rm -f /etc/xdg/autostart/qos-welcome.desktop /etc/default/grub.d/99-qos.cfg && sudo update-grub >/dev/null 2>&1
# boot logo back to Ubuntu's
if [ -f /usr/share/plymouth/themes/qos/qos.plymouth ]; then
  sudo update-alternatives --remove default.plymouth /usr/share/plymouth/themes/qos/qos.plymouth >/dev/null 2>&1 && sudo update-initramfs -u >/dev/null 2>&1
fi
# app style off
[ -f "$HOME/.config/gtk-4.0/gtk.css" ] && sed -i '\#qos/gtk4/qos.css#d' "$HOME/.config/gtk-4.0/gtk.css"
# login screen back to Ubuntu's
[ -x /usr/local/lib/qos/qos-gdm ] && sudo /usr/local/lib/qos/qos-gdm remove
# Office: put LibreOffice back if QOS removed it
if [ -f "${STATE:-$HOME/.config/qos-switch}/libreoffice-removed" ]; then
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq libreoffice >/dev/null 2>&1 && echo "LibreOffice restored"
  rm -f "${STATE:-$HOME/.config/qos-switch}/libreoffice-removed"
fi
[ -x /usr/local/bin/qos ] && /usr/local/bin/qos lite off --no-system >/dev/null 2>&1
for u in ModemManager.service cups-browsed.service kerneloops.service whoopsie.service apport.service ubuntu-advantage-desktop-daemon.service motd-news.timer; do sudo systemctl enable "$u" >/dev/null 2>&1; done
echo "Done. Log out and back in to see Ubuntu again. QOS apps stay installed (harmless); your files were never touched."
systemctl --user disable --now qos-update-check.timer qos-weather-refresh.timer qos-auto.timer >/dev/null 2>&1; rm -f "$HOME/.config/systemd/user/qos-update-check."* "$HOME/.config/systemd/user/qos-weather-refresh."* "$HOME/.config/systemd/user/qos-auto."*

D="$HOME/.config/burn-my-windows/profiles"; rm -f "$D/00-qos.conf"; [ -d "$D.qos-backup" ] && mv "$D.qos-backup"/*.conf "$D/" 2>/dev/null; rmdir "$D.qos-backup" 2>/dev/null
# QOS Clock/Calculator overrides and alarm timers
for id in org.gnome.Calculator org.gnome.clocks org.gnome.Weather; do grep -q "^NoDisplay=true" "$HOME/.local/share/applications/$id.desktop" 2>/dev/null && rm -f "$HOME/.local/share/applications/$id.desktop"; done
for u in $(systemctl --user list-units --all --plain --no-legend "qos-alarm-*" 2>/dev/null | cut -d" " -f1); do systemctl --user stop "$u" >/dev/null 2>&1; done
# QOS Drop
rm -f "$HOME/.local/share/nautilus/scripts/Send with QOS Drop"; pkill -f "qos-drop" 2>/dev/null
gsettings reset org.gnome.shell.keybindings toggle-message-tray 2>/dev/null
# names back to Ubuntu
[ -x /usr/local/bin/qos-brand ] && sudo /usr/local/bin/qos-brand --undo >/dev/null 2>&1 || true
# background helpers start again
for f in org.gnome.Software.desktop gnome-software-service.desktop org.gnome.Evolution-alarm-notify.desktop; do grep -qs '^Hidden=true' "$HOME/.config/autostart/$f" && rm -f "$HOME/.config/autostart/$f"; done
