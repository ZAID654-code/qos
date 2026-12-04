#!/bin/bash
# QOS Switch update: download the newest QOS Switch and update QOS files. Your settings and choices stay.
set -e
T=$(mktemp -d)
echo "Downloading the newest QOS Switch..."
wget -q --show-progress -O "$T/switch.zip" https://github.com/ZAID654-code/qos/archive/refs/heads/switch.zip
unzip -q -o "$T/switch.zip" -d "$T"
bash "$T/qos-switch/install.sh"
