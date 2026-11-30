#!/bin/sh
[ -f /etc/X11/Xsession.d/90x11-common_ssh-agent ] || true
exec dbus-launch --exit-with-session openbox-session
