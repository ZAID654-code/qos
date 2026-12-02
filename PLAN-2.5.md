# QOS 2.5 plan

## 1. QOS Kernel (half QOS, half Linux)
QOS gets its own kernel: Linux 6.1 (Debian's source) built with a QOS desktop setup, named `6.1-qos`.
- Fully preemptive (the desktop never waits for background work) and 1000 Hz timer: smoother mouse, windows, animations.
- Fast memory reclaim (MGLRU on), zram ready, BBR network, zstd-compressed modules.
- QOS name in `uname`, QOS boot menu entry.
- Debian's kernel stays as a "Safe kernel" entry in the boot menu, so if QOS Kernel fails on some PC it still boots.
- Honest note: writing a kernel from zero takes years. This is a QOS-built and QOS-tuned Linux kernel, which is what most "own OS" distros do.

## 2. Smoother everything
- KWin set to prefer smoothness over latency, triple buffering.
- One shared animation speed and easing (spring feel) across windows, dock, menus, apps.
- Dock: softer magnify, bounce on launch, glass.
- Apps: 60 fps spring transitions, no layout jumps.
- Low Power mode keeps it smooth on weak PCs by dropping heavy effects first.

## 3. LunariaOS-style UI (QOS Night look)
- Default look becomes the QOS Night style (navy/blue, wave wallpaper, one floating glass dock with Start, tray and clock, no top bar), like 2.0, but with all the 2.4 apps and glass.
- The Mac layout (top bar + global menu) stays one click away: Control Center → Layout → Mac / Night.

## 4. More features (found in other OSes, cheap and useful)
- Layout switcher (Night / Mac) in Control Center
- Kernel info in About
- Safe kernel boot entry
- Faster boot (no wait for network)

## Order
Kernel build runs in the background (about 1–2 hours on this machine) while the UI work happens. Then one ISO build, boot test, push as iso25.
