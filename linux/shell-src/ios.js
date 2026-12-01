// QOS on a real phone: hide the pretend status bar (the phone has a real one), respect safe areas
(() => { const d = document.documentElement, ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const real = !NAT && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (ios) d.classList.add('ios'); if (real) d.classList.add('realphone'); if (standalone) d.classList.add('standalone');
  // iOS: no Vibration API; keep taps silent rather than erroring
  if (ios && !navigator.vibrate) navigator.vibrate = () => false;
  // no double-tap zoom on the OS (touch-action in ios.css)
})();
