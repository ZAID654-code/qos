# QOS: never show a black screen. Software paths for VMs without working 3D, or when booted with qos.nogl
V=$(systemd-detect-virt 2>/dev/null)
REND=$(glxinfo -B 2>/dev/null | grep -i "OpenGL renderer")
if grep -qw qos.nogl /proc/cmdline; then
  export KWIN_COMPOSE=X LIBGL_ALWAYS_SOFTWARE=1 QT_QUICK_BACKEND=software
elif [ -z "$REND" ]; then
  export KWIN_COMPOSE=X QT_QUICK_BACKEND=software
elif [ "$V" = "oracle" ] || echo "$REND" | grep -qiE "llvmpipe|softpipe|swrast"; then
  # VirtualBox or software OpenGL: KWin keeps OpenGL (glass), Plasma's own panels draw in software so they always appear
  export QT_QUICK_BACKEND=software
fi
