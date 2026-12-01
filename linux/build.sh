#!/bin/bash
# Build QOS-Linux.iso from rootfs + base + overlay + shell
set -e
cd /home/claude/qos-linux; R=rootfs
for d in dev/pts dev sys proc; do umount -l $R/$d 2>/dev/null || true; done
cp -a base/. $R/
[ -d overlay ] && cp -a overlay/. $R/
mkdir -p $R/usr/share/qos/www
if [ -f /home/claude/qos/v7/dist/app/index.html ]; then cp -a /home/claude/qos/v7/dist/app/. $R/usr/share/qos/www/; fi
# the Linux shell build (wallpapers as files, Linux-only code) wins over the web build
if [ -f /home/claude/qos/v7/dist/linux/index.html ]; then cp -rL /home/claude/qos/v7/dist/linux/. $R/usr/share/qos/www/; fi
chmod +x $R/usr/local/bin/* $R/usr/local/sbin/* 2>/dev/null || true
grep -q "^NoDisplay=true" $R/usr/share/applications/install-debian.desktop 2>/dev/null || echo "NoDisplay=true" >> $R/usr/share/applications/install-debian.desktop
# hide helper/duplicate launchers from the app list
for f in vlc-openbd vlc-opencda vlc-opendvd vlc-openvcd libreoffice-xsltfilter org.xfce.mousepad-settings debian-uxterm debian-xterm display-im6.q16 im-config lxterminal-preferences; do d=$R/usr/share/applications/$f.desktop; [ -f "$d" ] && (grep -q '^NoDisplay=true' "$d" || echo 'NoDisplay=true' >> "$d"); done
rm -f $R/usr/local/bin/qos-session-extras
rm -f $R/etc/resolv.conf; ln -sf /run/NetworkManager/resolv.conf $R/etc/resolv.conf
find $R/tmp -mindepth 1 -delete 2>/dev/null || true
chroot $R chown -R qos:qos /home/qos
# install-to-disk: Calamares copies the squashfs, so the kernel must be inside it (it was excluded,
# so the installed disk had no kernel and GRUB stopped at its prompt). Calamares rebuilds the initrd.
# Also make sure both GRUB flavours are in the image so it installs offline on BIOS and UEFI.
ls $R/boot/vmlinuz-* >/dev/null
# daily-driver basics: GRUB for install-to-disk, Wi-Fi/GPU firmware, printing, USB drives, Bluetooth, auto security updates
PKGS="grub-pc-bin grub-efi-amd64-bin grub-efi-amd64-signed shim-signed firmware-linux firmware-iwlwifi firmware-realtek firmware-atheros firmware-amd-graphics intel-microcode amd64-microcode cups system-config-printer printer-driver-all udisks2 gvfs ntfs-3g exfatprogs bluez blueman unattended-upgrades"
# Debian 12 keeps firmware in the non-free-firmware component
for f in $R/etc/apt/sources.list $R/etc/apt/sources.list.d/*.sources; do [ -f "$f" ] && sed -i -E '/^deb /{/non-free-firmware/!s/main( |$)/main non-free-firmware\1/}; /^Components:/{/non-free-firmware/!s/$/ non-free-firmware/}' "$f"; done
MISS=""; for p in $PKGS; do chroot $R dpkg -s $p >/dev/null 2>&1 || MISS="$MISS $p"; done
if [ -n "$MISS" ]; then
  mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys; cp -L /etc/resolv.conf $R/etc/resolv.conf.build
  mv $R/etc/resolv.conf $R/etc/resolv.conf.qos; cp $R/etc/resolv.conf.build $R/etc/resolv.conf
  chroot $R sh -c "apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends $MISS || for p in $MISS; do apt-get install -y --no-install-recommends \$p || echo WARN: could not add \$p; done; apt-get clean" || echo "WARN: apt failed"
  rm -f $R/etc/resolv.conf; mv $R/etc/resolv.conf.qos $R/etc/resolv.conf
  rm -f $R/etc/resolv.conf.build; for d in sys proc dev; do umount -l $R/$d 2>/dev/null || true; done
fi
# install security updates automatically (Debian-Security only)
mkdir -p $R/etc/apt/apt.conf.d
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > $R/etc/apt/apt.conf.d/20auto-upgrades
cat > $R/etc/os-release <<'X'
PRETTY_NAME="QOS Linux 1.4 (based on Debian 12)"
NAME="QOS Linux"
VERSION_ID="1.4"
VERSION="1.4"
ID=qos
ID_LIKE=debian
HOME_URL="https://project55541.websitepublisher.ai"
X
echo 'QOS Linux 1.4 \n \l' > $R/etc/issue
rm -rf iso && mkdir -p iso/live iso/boot/grub
cp $(ls -1 $R/boot/vmlinuz-* | tail -1) iso/live/vmlinuz
# xz initrd keeps the ISO under GitHub's 2 GiB release-asset limit
zcat $(ls -1 $R/boot/initrd.img-* | tail -1) | xz --check=crc32 -9 -T2 > iso/live/initrd.img
cp grub-bg.png iso/boot/grub/bg.png
cat > iso/boot/grub/grub.cfg <<'X'
set timeout=2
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
mksquashfs $R iso/live/filesystem.squashfs -comp zstd -Xcompression-level 19 -b 1M -noappend -wildcards -e 'boot/initrd.img-*' 'var/cache/apt/archives/*.deb' 'tmp/*' 'usr/share/help/*' 'usr/share/doc/*/changelog*' 'usr/share/doc/*/examples' 'usr/share/doc/*/NEWS*' >/tmp/mksq.log 2>&1
grub-mkrescue -o QOS-Linux.iso iso -- -volid QOS_LINUX >/tmp/mkrescue.log 2>&1
ls -la QOS-Linux.iso
