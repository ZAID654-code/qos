# QOS Linux 1.4 desktop (native XFCE)

Copy this tree over the rootfs after installing:
xfce4-session xfwm4 xfdesktop4 xfce4-panel xfce4-settings xfconf thunar thunar-volman xfce4-terminal xfce4-whiskermenu-plugin xfce4-pulseaudio-plugin xfce4-power-manager xfce4-notifyd xfce4-screenshooter xfce4-appfinder plank papirus-icon-theme gtk2-engines-murrine gtk2-engines-pixbuf network-manager-gnome tumbler fonts-inter dconf-cli

Theme: WhiteSur-Light-solid / Dark-solid from https://github.com/vinceliuice/WhiteSur-gtk-theme (release/*.tar.xz) into /usr/share/themes, its plank/ folder into /usr/share/plank/themes/WhiteSur.
Then: `dconf update`, remove /etc/xdg/autostart/calamares-desktop-icon.desktop and xscreensaver.desktop.
Plank needs XDG_SESSION_TYPE=x11 (set in .xinitrc).
