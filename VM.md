# Running QOS Linux in a virtual machine

## Recommended settings
| | VirtualBox | VMware | QEMU/KVM, UTM |
|---|---|---|---|
| Type | Linux, Debian (64-bit) | Debian 12 64-bit | x86_64 |
| RAM | 4 GB (minimum 3 GB) | 4 GB | 4 GB |
| CPUs | 2–4 | 2–4 | 2–4 (`-enable-kvm`) |
| Display | VMSVGA, 128 MB, **3D acceleration on** | Accelerate 3D graphics on | `-vga virtio` (+ `-display gtk,gl=on` for virgl) |
| Firmware | BIOS or EFI | BIOS or UEFI | BIOS or UEFI |

The ISO is hybrid: it boots on both BIOS and UEFI, from a CD drive or a USB stick (Rufus: DD mode).

## What QOS does by itself
- **Guest tools:** qemu-guest-agent, spice-vdagent (clipboard and auto-resize on QEMU/SPICE) and open-vm-tools (VMware). Each one only starts on its own hypervisor. VirtualBox's own guest additions aren't packaged in Debian 12. The kernel's vboxvideo/vmwgfx drivers still give auto-resize with VMSVGA.
- **No 3D acceleration:** if the graphics are software-rendered (llvmpipe), QOS turns on *Reduced Transparency* at login. That means no Liquid Glass lens, solid menus and faster animations, so it never looks broken or crawls. Turn 3D acceleration on to get the glass.
- **Live session:** user `qos`, password `qos`.

## Install to the virtual disk
Run "Install QOS" from the menu. The 1.5 installer puts the kernel back on the installed system and generates GRUB's config. Both were missing before, which is why installs used to boot to a `grub>` prompt. This hasn't been tested end-to-end in a VM yet.
