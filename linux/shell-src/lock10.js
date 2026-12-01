// QOS 7.4 · Focus Lock (stay inside QOS) + scripts for pages that need JavaScript · © 2026 Zaid
const IOSDEV = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
S.kFull = S.kFull || false;
function applyFocus() { if (NAT && NAT.immersive) NAT.immersive(!!S.kFull); }
const _resume10 = window.QOS_resume; window.QOS_resume = function () { applyFocus(); _resume10 && _resume10(); };
addEventListener('qos-ready', () => { applyFocus(); });
G.app_kiosk = '<rect x="2" y="2" width="20" height="20" rx="5" fill="#1c1c1e" stroke="none"/><rect x="7" y="10.5" width="10" height="8" rx="2" fill="#fff" stroke="none"/><path d="M9 10.5V8.5a3 3 0 0 1 6 0v2" stroke="#fff" stroke-width="2" fill="none"/><circle cx="12" cy="14.5" r="1.3" fill="#1c1c1e" stroke="none"/>';
app({ id: 'kiosk', name: 'Focus Lock', icon: 'app_kiosk', color: ['#3a3a3c', '#1c1c1e'], core: true, group: 'Tools', desc: 'Keep this phone inside QOS', open(ctx) { ctx.push({ title: 'Focus Lock', render(b, v) {
  const draw = () => { const pinned = NAT && NAT.pinned && NAT.pinned();
    if (NAT) { b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Stay inside QOS</b><p>Full screen hides Android’s bars. Lock on screen pins QOS so Home and Back can’t leave it. To leave later: hold Back and Overview together (or the gesture Android shows), then enter your phone PIN.</p></div>
      <div class="group"><div class="row"><span class="tx"><b>Full screen</b><small>Hide status and navigation bars</small></span><button class="toggle ${S.kFull ? 'on' : ''}" data-full aria-label="Full screen"></button></div>
      <div class="row"><span class="tx"><b>Lock QOS on screen</b><small>${pinned ? 'On · QOS is pinned' : 'Android asks you to confirm once'}</small></span><button class="toggle ${pinned ? 'on' : ''}" data-pin aria-label="Lock on screen"></button></div>
      <button class="row" data-home><span class="tx"><b>Make QOS the home screen</b><small>Pressing Home always comes back to QOS</small></span>${svg('chev', 'class="chev"')}</button></div>
      <div class="note">For a phone you hand to someone else, also turn on “Ask for PIN before unpinning” in Android Settings → Security → App pinning.</div>`;
      $('[data-full]', b).onclick = () => { S.kFull = !S.kFull; save(); applyFocus(); draw(); };
      $('[data-pin]', b).onclick = () => { NAT.pin(!pinned); setTimeout(draw, 900); };
      $('[data-home]', b).onclick = () => NAT.settings('home'); return; }
    if (IOSDEV) { b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Stay inside QOS on iPhone</b><p>Websites can’t block the iPhone’s Home gesture, but iOS has a built-in lock for exactly this: <b>Guided Access</b>. With it on, nobody can leave QOS without your code or Face ID.</p></div>
      <div class="lab">${STANDALONE ? 'Step 1 done · QOS is on your Home Screen' : 'Step 1 · Put QOS on your Home Screen'}</div><div class="group"><div class="row"><span class="tx"><b>${STANDALONE ? '✓ Running full screen' : 'In Safari: Share → Add to Home Screen'}</b><small>${STANDALONE ? 'No Safari bars, real status bar on top.' : 'Then open QOS from its icon. It runs full screen.'}</small></span></div></div>
      <div class="lab">Step 2 · Turn on Guided Access (once)</div><div class="group"><div class="row"><span class="tx"><b>Settings → Accessibility → Guided Access</b><small>Turn it on, then Passcode Settings → set a code or Face ID.</small></span></div></div>
      <div class="lab">Step 3 · Lock QOS</div><div class="group"><div class="row"><span class="tx"><b>Open QOS, triple-click the side button</b><small>Tap Start. To leave: triple-click again and enter your code.</small></span></div></div>
      <div class="note">This is Apple’s own lock, so it’s the real thing: Home, Control Center and notifications are blocked until you end it.</div>`; return; }
    b.innerHTML = `<div class="netoff">${svg('lock', 'style="width:30px;height:30px;color:var(--accent)"')}<b>Full screen</b><p>Hide the browser so only QOS shows. Press Esc to leave on a computer.</p><button class="btn pri" data-fs>${document.fullscreenElement ? 'Exit full screen' : 'Go full screen'}</button></div><div class="note">For a phone that can’t leave QOS, use the QOS Android app (screen pinning) or iPhone Guided Access.</div>`;
    $('[data-fs]', b).onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen || (() => toast('Full screen isn’t available here'))).call(document.documentElement); setTimeout(draw, 400); }; };
  draw(); v.onShow = draw; } }); } });

// Pages that only work with JavaScript: keep their scripts (in a sandbox, with safe storage) instead of showing a blank page
if (typeof proxyDoc === 'function') { const _pd = proxyDoc;
  proxyDoc = function (html, u, bare) { const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (text.length > 600) return _pd(html, u, bare);
    const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('base,meta[http-equiv]').forEach(e => e.remove());
    const head = d.head || d.documentElement.insertBefore(d.createElement('head'), d.body); const b = d.createElement('base'); b.href = u;
    const shim = d.createElement('script'); shim.textContent = `(function(){function M(){var s={};return{getItem:function(k){return k in s?s[k]:null},setItem:function(k,v){s[k]=String(v)},removeItem:function(k){delete s[k]},clear:function(){s={}},key:function(i){return Object.keys(s)[i]||null},get length(){return Object.keys(s).length}}}try{Object.defineProperty(window,'localStorage',{value:M()})}catch(e){}try{Object.defineProperty(window,'sessionStorage',{value:M()})}catch(e){}try{var c='';Object.defineProperty(document,'cookie',{get:function(){return c},set:function(v){c=(c?c+'; ':'')+String(v).split(';')[0]}})}catch(e){}try{var P=history.pushState.bind(history),R=history.replaceState.bind(history);history.pushState=function(){try{P.apply(null,arguments)}catch(e){}};history.replaceState=function(){try{R.apply(null,arguments)}catch(e){}}}catch(e){}})();document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_self'&&0)return;var r=a.getAttribute('href')||'';if(r.charAt(0)==='#'||/^javascript:/i.test(r))return;e.preventDefault();parent.postMessage({qosnav:a.href},'*')},true);`;
    head.prepend(shim); head.prepend(b); return '<!DOCTYPE html>' + d.documentElement.outerHTML; };
}
