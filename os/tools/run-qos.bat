@echo off
rem QOS kernel edition + QOS Web Engine (any website). Needs QEMU (https://qemu.weilnetz.de/w64/) and Python 3 (python.org).
cd /d "%~dp0.."
set KERNEL=build\kernel\unixos.elf
if not exist %KERNEL% set KERNEL=qos-kernel.elf
python -c "import playwright, PIL" 2>nul || (python -m pip install playwright pillow && python -m playwright install chromium)
start "QOS Web Engine" /min python tools\qos-web-bridge.py --port 8090
timeout /t 3 >nul
"C:\Program Files\qemu\qemu-system-aarch64.exe" -M virt,gic-version=3 -cpu max -m 512M -global virtio-mmio.force-legacy=false -device ramfb -device virtio-keyboard-device -device virtio-tablet-device -device virtio-net-device,netdev=net0 -netdev user,id=net0 -serial stdio -kernel %KERNEL%
taskkill /fi "WINDOWTITLE eq QOS Web Engine*" >nul 2>&1
