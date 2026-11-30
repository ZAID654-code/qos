# QOS — kernel edition

A real operating system: its own ARM64 kernel, drivers, memory manager, scheduler, file system,
TCP/IP stack and a windowed GUI — now with a real web browser. Based on Vib-OS (MIT, see NOTICE.md).

## Run it
Needs `clang`, `lld`, `llvm` and `qemu-system-aarch64`.

    make kernel -j8
    make run-gui        # macOS (Homebrew QEMU)

Linux, no sound:

    qemu-system-aarch64 -M virt,gic-version=3 -cpu max -m 512M -global virtio-mmio.force-legacy=false \
      -device ramfb -device virtio-keyboard-device -device virtio-tablet-device \
      -device virtio-net-device,netdev=net0 -netdev user,id=net0 -serial stdio -kernel build/kernel/unixos.elf

Real hardware: Raspberry Pi 4/5 (see README.vib-os.md) or x86_64 PCs via `vib-os-x86_64/` (Limine, UEFI).

## Any website (QOS Web Engine)
The QOS browser has two engines:

- **QOS Web Engine (default when available):** any website (Instagram, YouTube, Google, Wikipedia…).
  A real Chromium runs on the computer that hosts QOS (`tools/qos-web-bridge.py`), renders the page,
  and streams it into QOS as JPEG frames over QOS's own TCP/IP stack (http://10.0.2.2:8090 inside QEMU).
  Your clicks, scrolling and typing are sent back. Logins are kept in `~/.qos-web-profile`.
  This is the same idea as Opera Mini and cloud browsers: the heavy engine runs on the host, QOS shows it.
  Video plays as a slideshow (about one frame a second) with no sound.
- **Native engine (fallback):** QOS's own HTML renderer, used when the bridge isn't running. Plain http://
  pages load directly; https and search go through the FrogFind gateway.

Start everything with one command: `tools/run-qos.sh` (macOS/Linux) or `tools\run-qos.bat` (Windows).
It installs the bridge on first run (Python 3, Playwright, Pillow; uses your installed Chrome when present
because it has the video codecs), starts it, then boots QOS in QEMU.
