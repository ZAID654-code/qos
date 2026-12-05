#!/bin/bash
# QOS Switch update: download the newest QOS Switch and update QOS files. Your settings and choices stay.
#   qos-switch-update           update now
#   qos-switch-update --check   only tell me if a new version is out
set -e
MINE=$(. /etc/qos-release 2>/dev/null; echo "${QOS_VERSION:-0}")
if [ "$1" = "--check" ] || [ "$1" = "--check-quiet" ]; then
  NEW=$(curl -fsSL --max-time 15 https://raw.githubusercontent.com/ZAID654-code/qos/switch/VERSION 2>/dev/null | tr -d '[:space:]')
  if [ -n "$NEW" ] && [ "$NEW" != "$MINE" ] && [ "$(printf '%s\n%s\n' "$MINE" "$NEW" | sort -V | tail -1)" = "$NEW" ]; then
    echo "QOS $NEW is out (you have $MINE). Run: qos-switch-update"
    command -v notify-send >/dev/null && notify-send -a QOS -i software-update-available "QOS $NEW is ready" "You have $MINE. Open QOS Settings › Updates, or run qos-switch-update." 2>/dev/null
    [ "$1" = "--check" ] && exit 10; exit 0
  fi
  [ "$1" = "--check" ] && echo "QOS $MINE is the newest."
  exit 0
fi
T=$(mktemp -d)
echo "Downloading the newest QOS Switch..."
wget -q --show-progress -O "$T/switch.zip" https://github.com/ZAID654-code/qos/archive/refs/heads/switch.zip
unzip -q -o "$T/switch.zip" -d "$T"
bash "$T/qos-switch/install.sh"
