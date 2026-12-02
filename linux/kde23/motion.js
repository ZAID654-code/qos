/* QOS Motion: spring entrances, press physics, panel transitions for every QOS app. Transform-only, so glass stays aligned. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SPRING = 'cubic-bezier(.2,.9,.25,1.12)', OUT = 'cubic-bezier(.23,1,.32,1)';
  const enter = (els, d0 = 0, step = 45) => els.forEach((el, i) => el.animate(
    [{ transform: 'translateY(18px) scale(.94)' }, { transform: 'none' }],
    { duration: 620, delay: d0 + i * step, easing: SPRING, fill: 'backwards' }));
  const seen = new WeakMap();
  function boot() {
    enter([...document.querySelectorAll('[data-glass]')].filter(e => e.offsetParent));
    enter([...document.querySelectorAll('.n,.city,.s,.t,.sw,.row button,.ctl button,.p button')].slice(0, 40), 180, 25);
    // watch for panels becoming visible (tabs) and new list items
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'attributes' && m.target.classList.contains('on') && m.target.matches('.panel')) enter([m.target]);
      if (m.type === 'childList') { // animate only genuinely new items, not re-renders (clock ticks, typing)
        const t = m.target, n = t.children.length, was = seen.get(t); seen.set(t, n);
        if (was !== undefined && n > was) enter([...t.children].slice(was), 0, 18);
      }
    })).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  }
  // press physics: squish on down, springy release
  addEventListener('pointerdown', e => { const b = e.target.closest('button,.t,.n,.s,.sw,.city'); if (!b) return;
    b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.94)' }], { duration: 110, easing: OUT, fill: 'forwards' });
    const up = () => { b.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 420, easing: SPRING, fill: 'forwards' }); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); }, true);
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
})();
