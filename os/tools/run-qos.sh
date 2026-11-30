#!/bin/sh
# QOS kernel edition + QOS Web Engine (any website).
# Needs: qemu-system-aarch64 and Python 3. macOS: brew install qemu python ; Linux: sudo apt install qemu-system-arm python3-pip
cd "$(dirname "$0")/.."
KERNEL=${KERNEL:-build/kernel/unixos.elf}; [ -f "$KERNEL" ] || KERNEL=qos-kernel.elf
if ! python3 -c "import playwright, PIL" 2>/dev/null; then
  echo "Installing the QOS Web Engine (Playwright + Pillow)..."
  python3 -m pip install --user playwright pillow 2>/dev/null || python3 -m pip install --user --break-system-packages playwright pillow
  python3 -m playwright install chromium
fi
python3 tools/qos-web-bridge.py --port 8090 > /tmp/qos-web-bridge.log 2>&1 &
BRIDGE=$!
trap 'kill $BRIDGE 2>/dev/null' EXIT INT TERM
sleep 3
qemu-system-aarch64 -M virt,gic-version=3 -cpu max -m 512M -global virtio-mmio.force-legacy=false \
  -device ramfb -device virtio-keyboard-device -device virtio-tablet-device \
  -device virtio-net-device,netdev=net0 -netdev user,id=net0 -serial stdio -kernel "$KERNEL"
