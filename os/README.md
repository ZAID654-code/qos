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
