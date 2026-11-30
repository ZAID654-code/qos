#!/bin/bash
# Build QOS-Linux.iso from rootfs + base + overlay + shell
set -e
cd /home/claude/qos-linux; R=rootfs
for d in dev/pts dev sys proc; do umount -l $R/$d 2>/dev/null || true; done
cp -a base/. $R/
[ -d overlay ] && cp -a overlay/. $R/
mkdir -p $R/usr/share/qos/www
if [ -f /home/claude/qos/v7/dist/app/index.html ]; then cp -a /home/claude/qos/v7/dist/app/. $R/usr/share/qos/www/; fi
chmod +x $R/usr/local/bin/* 2>/dev/null || true
chroot $R chown -R qos:qos /home/qos
cat > $R/etc/os-release <<'X'
PRETTY_NAME="QOS Linux 1.0 (based on Debian 12)"
NAME="QOS Linux"
VERSION_ID="1.0"
VERSION="1.0"
ID=qos
ID_LIKE=debian
HOME_URL="https://project55541.websitepublisher.ai"
X
echo 'QOS Linux 1.0 \n \l' > $R/etc/issue
rm -rf iso && mkdir -p iso/live iso/boot/grub
cp $(ls -1 $R/boot/vmlinuz-* | tail -1) iso/live/vmlinuz
cp $(ls -1 $R/boot/initrd.img-* | tail -1) iso/live/initrd.img
cp grub-bg.png iso/boot/grub/bg.png
cat > iso/boot/grub/grub.cfg <<'X'
set timeout=4
set default=0
insmod all_video
insmod gfxterm
insmod png
set gfxmode=auto
terminal_output gfxterm
background_image /boot/grub/bg.png
set color_normal=white/black
set color_highlight=black/white
set menu_color_normal=white/black
set menu_color_highlight=black/light-gray
menuentry "QOS Linux" {
  linux /live/vmlinuz boot=live components quiet splash loglevel=3
  initrd /live/initrd.img
}
menuentry "QOS Linux (safe graphics)" {
  linux /live/vmlinuz boot=live components nomodeset
  initrd /live/initrd.img
}
X
rm -f iso/live/filesystem.squashfs
mksquashfs $R iso/live/filesystem.squashfs -comp xz -b 1M -noappend -wildcards -e 'boot/vmlinuz-*' 'boot/initrd.img-*' 'var/cache/apt/archives/*.deb' 'tmp/*' >/tmp/mksq.log 2>&1
grub-mkrescue -o QOS-Linux.iso iso -- -volid QOS_LINUX >/tmp/mkrescue.log 2>&1
ls -la QOS-Linux.iso
