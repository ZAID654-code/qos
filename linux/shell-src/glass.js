// QOS · Liquid Glass helpers · © 2026 Zaid
(() => {
  // refraction filter (used by Chromium via backdrop-filter:url(#qos-glass))
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true'); defs.style.position = 'absolute';
  defs.innerHTML = `<defs><filter id="qos-glass" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/>
    <feGaussianBlur in="n" stdDeviation="2.5" result="nb"/>
    <feDisplacementMap in="SourceGraphic" in2="nb" scale="38" xChannelSelector="R" yChannelSelector="G"/>
  </filter></defs>`;
  document.body.prepend(defs);
  const chromium = !!window.chrome && /Chrom(e|ium)\//.test(navigator.userAgent) && !/Edg\/|OPR\//.test(navigator.userAgent) || /; wv\)/.test(navigator.userAgent);
  if (chromium && !matchMedia('(prefers-reduced-transparency: reduce)').matches) document.documentElement.classList.add('lg-refract');

  // segmented controls: one glass thumb that slides to the selected segment
  const place = (seg, instant) => { const on = seg.querySelector(':scope > button.on'); let th = seg.querySelector(':scope > .lg-thumb');
    if (!on) { if (th) th.style.opacity = 0; return; }
    if (!th) { th = document.createElement('i'); th.className = 'lg-thumb'; seg.prepend(th); instant = true; }
    if (!on.offsetWidth) return;
    if (instant) th.style.transition = 'none';
    th.style.opacity = 1; th.style.width = on.offsetWidth + 'px'; th.style.transform = `translateX(${on.offsetLeft}px)`;
    if (instant) { void th.offsetWidth; th.style.transition = ''; }
    seg.classList.add('lg-on'); };
  const scan = root => { (root.querySelectorAll ? root : document).querySelectorAll('.seg').forEach(s => place(s, !s.classList.contains('lg-on'))); };
  let raf = 0; const queue = () => { if (raf || !document.querySelector('.seg')) return; raf = requestAnimationFrame(() => { raf = 0; document.querySelectorAll('.seg').forEach(s => place(s, !s.classList.contains('lg-on'))); }); };
  new MutationObserver(queue)
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', queue); scan(document);
})();
