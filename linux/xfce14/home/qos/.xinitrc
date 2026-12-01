#!/bin/sh
# QOS Linux 1.4: native XFCE desktop (fast in VirtualBox), macOS-style theme, Plank dock
export XDG_SESSION_TYPE=x11 XDG_CURRENT_DESKTOP=XFCE GDK_BACKEND=x11
exec dbus-launch --exit-with-session startxfce4
