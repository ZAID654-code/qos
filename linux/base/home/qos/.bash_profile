# QOS Linux: start the graphical session on tty1
if [ -z "$DISPLAY" ] && [ "$(tty)" = /dev/tty1 ]; then exec startx -- -keeptty >/tmp/qos-x.log 2>&1; fi
