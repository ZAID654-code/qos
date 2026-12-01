// QOS 7.4 · new apps: Code (runs Java, Python, C, C++, JavaScript, HTML), Reminders, Books, Podcasts, Magnifier, Level, more web apps · © 2026 Zaid
(() => {
  const css = document.createElement('style'); css.id = 'apps10-css';
  css.textContent = `
.cd-top{display:flex;gap:8px;align-items:center;padding:0 16px 8px;flex-wrap:wrap}
.cd-chip{font-size:13px;font-weight:700;padding:5px 11px;border-radius:999px;background:var(--sunk);color:var(--ink2)}
.cd-wrap{margin:0 12px;border-radius:18px;background:#16161a;display:flex;overflow:hidden;height:46vh;min-height:220px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.cd-gut{flex:none;width:40px;padding:12px 6px 12px 0;text-align:right;color:#5b5b66;font:13px/22px var(--mono);overflow:hidden;user-select:none;background:#121215;white-space:pre}
.cd-ta{flex:1;min-width:0;border:0;outline:none;resize:none;background:none;color:#e7e7ea;font:14px/22px var(--mono)!important;padding:12px 12px 40px;white-space:pre;overflow:auto;tab-size:4;caret-color:#0a84ff;-webkit-user-select:text;user-select:text}
html.ios .cd-ta{font-size:16px!important}
.cd-keys{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;scrollbar-width:none}.cd-keys::-webkit-scrollbar{display:none}
.cd-keys button{flex:none;min-width:38px;height:36px;padding:0 10px;border-radius:10px;background:var(--surface);box-shadow:var(--sh-1);font:600 15px var(--mono);color:var(--ink)}
.cd-out{margin:4px 12px 20px;border-radius:18px;background:#0c0c0e;color:#d4d4d8;font:13px/1.5 var(--mono);padding:12px 14px;white-space:pre-wrap;word-break:break-word;min-height:90px;max-height:40vh;overflow:auto;-webkit-user-select:text;user-select:text}
.cd-out .err{color:#ff6b6b}.cd-out .ok{color:#5ee08a}.cd-out .dim{color:#77777f}
.cd-stdin{margin:0 12px 6px;width:calc(100% - 24px);border-radius:12px;border:0;background:var(--surface);box-shadow:var(--sh-1);padding:10px 12px;font:14px var(--mono);color:var(--ink);resize:vertical;min-height:40px}
.cd-prev{margin:4px 12px 20px;border-radius:18px;overflow:hidden;height:46vh;background:#fff;box-shadow:var(--sh-1)}
.rm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 16px 6px}
.rm-card{background:var(--surface);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--sh-1);text-align:left}
.rm-card .top{display:flex;justify-content:space-between;align-items:center}.rm-card .dot{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff}.rm-card .dot svg{width:18px;height:18px}
.rm-card b{font-size:28px;font-weight:700}.rm-card span{font-weight:600;color:var(--ink2)}
.rm-chk{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--ink3);display:grid;place-items:center}
.rm-chk.on{background:var(--c,#0a84ff);border-color:var(--c,#0a84ff)}.rm-chk.on:after{content:"";width:8px;height:8px;border-radius:50%;background:#fff}
.rm-row.done .tx b{color:var(--ink3);text-decoration:line-through}
.rm-due{color:var(--bad)!important}
.bk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;padding:0 16px}
.bk{display:flex;flex-direction:column;gap:6px;text-align:left;min-width:0}.bk .cv{aspect-ratio:2/3;border-radius:8px;background:var(--sunk) center/cover;box-shadow:0 6px 16px rgba(0,0,0,.18);display:grid;place-items:center;padding:6px;font-size:12px;font-weight:700;color:var(--ink2);text-align:center;overflow:hidden}
.bk b{font-size:13px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.bk small{color:var(--ink2);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-read{padding:4px 22px 60px;font-family:"Iowan Old Style","Palatino Linotype",Georgia,serif;line-height:1.6;color:var(--ink)}
.bk-read p{margin:0 0 1em;text-indent:1.4em}.bk-read h3{text-align:center;margin:1.6em 0 .8em;font-family:var(--font)}
.pd-art{width:100%;aspect-ratio:1;border-radius:22px;background:var(--sunk) center/cover;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.pd-ctl{display:flex;justify-content:center;align-items:center;gap:34px;margin:8px 0}.pd-ctl button svg{width:30px;height:30px}.pd-ctl .big{width:70px;height:70px;border-radius:50%;background:var(--ink);color:var(--bg);display:grid;place-items:center}.pd-ctl .big svg{width:32px;height:32px}
.pd-mini{position:sticky;bottom:96px;margin:10px 12px 0;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:18px;background:var(--glass);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);box-shadow:var(--sh-2);z-index:5}
.pd-mini img{width:44px;height:44px;border-radius:10px;object-fit:cover}.pd-mini .tx{flex:1;min-width:0}.pd-mini b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
.mg-v{position:absolute;inset:0;background:#000;overflow:hidden}.mg-v video{width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}
.mg-bar{position:absolute;left:16px;right:16px;bottom:110px;display:flex;gap:12px;align-items:center;padding:12px 16px;border-radius:24px;background:rgba(30,30,32,.55);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);color:#fff}
.mg-bar input{flex:1;accent-color:#fff}.mg-bar button{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;color:#fff}.mg-bar button.on{background:#fff;color:#000}
.lv{position:absolute;inset:0;background:#000;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px}
.lv .ring{width:260px;height:260px;border-radius:50%;border:2px solid rgba(255,255,255,.35);position:relative}
.lv .ring:before{content:"";position:absolute;inset:110px;border-radius:50%;border:2px solid rgba(255,255,255,.6)}
.lv .bub{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#fff;transition:transform .08s linear;mix-blend-mode:difference}
.lv b{font-size:64px;font-weight:300;font-variant-numeric:tabular-nums}.lv.flat{background:#30d158}`;
  document.head.append(css);

  // ---------- icons (iOS-style, full bleed) ----------
  const BG = (id, a, b2) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs><rect x="-10" y="-10" width="44" height="44" fill="url(#${id})"/>`;
  G.app_code = BG('g10code', '#2b2d42', '#0d0e17') + '<path d="M8 7l-5 5 5 5" stroke="#5eead4" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 7l5 5-5 5" stroke="#a78bfa" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6 4.5l-3.2 15" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
  G.app_reminders = BG('g10rem', '#ffffff', '#ececf0') + '<circle cx="4.5" cy="5" r="2.6" fill="#0a84ff" stroke="none"/><circle cx="4.5" cy="12" r="2.6" fill="#ff3b30" stroke="none"/><circle cx="4.5" cy="19" r="2.6" fill="#ff9f0a" stroke="none"/><path d="M9.5 5h12M9.5 12h12M9.5 19h12" stroke="#c7c7cc" stroke-width="2" stroke-linecap="round"/>';
  G.app_books = BG('g10bk', '#ff9f0a', '#f2700f') + '<path d="M3 5.5c3-1.5 6-1.5 9 .5v14c-3-2-6-2-9-.5z" fill="#fff" stroke="none"/><path d="M21 5.5c-3-1.5-6-1.5-9 .5v14c3-2 6-2 9-.5z" fill="#fff5e6" stroke="none"/><path d="M12 6v14" stroke="#f2700f" stroke-width="1.2"/>';
  G.app_podcasts = BG('g10pd', '#c77dff', '#7b2cbf') + '<circle cx="12" cy="10" r="3.2" fill="#fff" stroke="none"/><path d="M10.4 14.6h3.2l-.6 7h-2z" fill="#fff" stroke="none"/><path d="M6.6 15.6a7.5 7.5 0 1 1 10.8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M3.6 18a11 11 0 1 1 16.8 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>';
  G.app_magnifier = BG('g10mg', '#3a3a3c', '#1c1c1e') + '<circle cx="10.5" cy="10.5" r="6.5" stroke="#fff" stroke-width="2.6" fill="rgba(255,255,255,.12)"/><path d="M15.5 15.5l5.5 5.5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 10.5h5M10.5 8v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
  G.app_level = BG('g10lv', '#1c1c1e', '#000') + '<rect x="1.5" y="9" width="21" height="6" rx="3" fill="#30d158" stroke="none"/><circle cx="12" cy="12" r="2.2" fill="#fff" stroke="none"/><path d="M8.5 9v6M15.5 9v6" stroke="#000" stroke-width="1.2" opacity=".5"/>';
  G.list = G.list || '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/>';
  G.calendar = G.calendar || '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>';
  G.text = G.text || '<path d="M4 7V5h12v2M10 5v14M7 19h6"/><path d="M15 13v-1.5h6V13M18 11.5V19M16.5 19h3"/>';
  G.podcast = G.podcast || '<circle cx="12" cy="10" r="2.5"/><path d="M11 14h2l-.5 6h-1z" fill="currentColor"/><path d="M7.5 15a6 6 0 1 1 9 0"/>';
  G.play10 = '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>';
  G.pause10 = '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>';
  G.back15 = '<path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none"/><path d="M4 4v4h4"/><text x="12" y="15.5" font-size="7" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="Inter,system-ui">15</text>';
  G.fwd30 = '<path d="M20 12a8 8 0 1 1-2.4-5.7" fill="none"/><path d="M20 4v4h-4"/><text x="12" y="15.5" font-size="7" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="Inter,system-ui">30</text>';

  // =====================================================================
  // CODE — real compilers via Wandbox (Java, Python, C, C++), JavaScript + HTML run here
  // =====================================================================
  const LANGS = {
    java: { n: 'Java', ext: 'java', tpl: `import java.util.*;\n\nclass Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from QOS!");\n        int sum = 0;\n        for (int i = 1; i <= 10; i++) sum += i;\n        System.out.println("1 + 2 + ... + 10 = " + sum);\n    }\n}\n` },
    python: { n: 'Python', ext: 'py', tpl: `name = "QOS"\nprint(f"Hello from {name}!")\n\nsquares = [n * n for n in range(1, 8)]\nprint("Squares:", squares)\n` },
    c: { n: 'C', ext: 'c', tpl: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello from QOS!\\n");\n    for (int i = 1; i <= 5; i++) printf("%d x 7 = %d\\n", i, i * 7);\n    return 0;\n}\n` },
    cpp: { n: 'C++', ext: 'cpp', tpl: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<string> apps = {"Code", "Books", "Podcasts"};\n    for (auto &a : apps) cout << "QOS app: " << a << "\\n";\n    return 0;\n}\n` },
    js: { n: 'JavaScript', ext: 'js', tpl: `// Runs right here in QOS\nconst greet = name => \`Hello, \${name}!\`;\nconsole.log(greet('QOS'));\nconsole.log([3, 1, 2].sort(), Math.max(4, 9, 2));\n` },
    html: { n: 'HTML', ext: 'html', tpl: `<!DOCTYPE html>\n<html>\n<body style="font-family:system-ui;padding:20px">\n  <h1>Hello from QOS</h1>\n  <button onclick="this.textContent='Clicked!'">Tap me</button>\n</body>\n</html>\n` }
  };
  const WB_DEF = { java: 'openjdk-jdk-21+35', python: 'cpython-3.12.7', c: 'gcc-13.2.0-c', cpp: 'gcc-13.2.0' };
  let wbList = null;
  async function compilers() { if (wbList) return wbList; const c = Store.get('wb_list', null); if (c && Date.now() - c.at < 864e5) return (wbList = c.m);
    const m = { ...WB_DEF }; try { const r = await fetch('https://wandbox.org/api/list.json'); const l = (await r.json()).map(x => x.name).filter(n => !/head/.test(n));
      const ver = n => (n.match(/\d+(\.\d+)*/) || ['0'])[0].split('.').map(Number); const best = arr => arr.sort((a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < 4; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0); } return 0; })[0];
      const j = best(l.filter(n => /^openjdk-jdk-/.test(n))), p = best(l.filter(n => /^cpython-3\./.test(n))), c2 = best(l.filter(n => /^gcc-\d.*-c$/.test(n))), cp = best(l.filter(n => /^gcc-\d[\d.]*$/.test(n)));
      if (j) m.java = j; if (p) m.python = p; if (c2) m.c = c2; if (cp) m.cpp = cp; Store.set('wb_list', { at: Date.now(), m }); } catch (e) {} return (wbList = m); }
  async function runRemote(lang, code, stdin) { if (lang === 'java') code = code.replace(/public\s+((?:final\s+)?class\s)/g, '$1');
    const m = await compilers(); const t0 = performance.now();
    try { const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 30000);
      const r = await fetch('https://wandbox.org/api/compile.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ compiler: m[lang], code, stdin: stdin || '', 'compiler-option-raw': lang === 'cpp' ? '-std=c++17' : '' }) });
      clearTimeout(to); if (!r.ok) throw new Error('HTTP ' + r.status); const d = await r.json();
      return { out: d.program_output || '', err: [d.compiler_error, d.program_error].filter(Boolean).join('\n'), status: d.status, signal: d.signal, ms: performance.now() - t0, via: m[lang] }; }
    catch (e) { // backup runner
      const pl = { java: 'java', python: 'python', c: 'c', cpp: 'c++' }[lang];
      const r = await fetch('https://emkc.org/api/v2/piston/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: pl, version: '*', files: [{ name: lang === 'java' ? 'Main.java' : 'main', content: code }], stdin: stdin || '' }) });
      if (!r.ok) throw new Error(e.name === 'AbortError' ? 'The compiler took too long' : 'Couldn’t reach the compiler (' + (e.message || 'network') + ')');
      const d = await r.json(); return { out: (d.run && d.run.stdout) || '', err: [(d.compile && d.compile.stderr), (d.run && d.run.stderr)].filter(Boolean).join('\n'), status: d.run ? String(d.run.code) : '1', ms: performance.now() - t0, via: 'piston ' + pl }; } }
  function runJS(code, stdin) { return new Promise(res => { const t0 = performance.now(), id = 'r' + Math.random().toString(36).slice(2), lines = []; let errs = [];
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.display = 'none';
    const fin = () => { removeEventListener('message', on); f.remove(); clearTimeout(to); res({ out: lines.join('\n'), err: errs.join('\n'), status: errs.length ? '1' : '0', ms: performance.now() - t0, via: 'QOS JavaScript' }); };
    const on = e => { if (!e.data || e.data.id !== id) return; if (e.data.k === 'log') lines.push(e.data.v); else if (e.data.k === 'err') errs.push(e.data.v); else if (e.data.k === 'end') fin(); };
    addEventListener('message', on); const to = setTimeout(() => { errs.push('Stopped: the program ran for more than 5 seconds'); fin(); }, 5000);
    const src = `<script>const id=${JSON.stringify(id)};const P=(k,v)=>parent.postMessage({id,k,v},'*');const F=a=>a.map(x=>typeof x==='string'?x:(()=>{try{return JSON.stringify(x)}catch(e){return String(x)}})()).join(' ');console.log=console.info=(...a)=>P('log',F(a));console.warn=console.error=(...a)=>P('err',F(a));const __in=${JSON.stringify(stdin || '')}.split('\\n');let __i=0;window.prompt=()=>__in[__i++]||'';window.onerror=(m,s,l)=>{P('err',m+(l?' (line '+(l-0)+')':''));P('end')};<\/script><script>try{${code.replace(/<\/script/gi, '<\\/script')}\n}catch(e){P('err',e.name+': '+e.message)}P('end')<\/script>`;
    f.srcdoc = src; document.body.append(f); }); }
  const files = () => Store.get('code_files', null) || (() => { const s = ['java', 'python', 'c', 'js'].map((l, i) => ({ id: Date.now() + i, name: (l === 'java' ? 'Main' : 'hello') + '.' + LANGS[l].ext, lang: l, code: LANGS[l].tpl, at: Date.now() - i })); Store.set('code_files', s); return s; })();
  const saveFile = f => { const a = files(), k = a.findIndex(x => x.id === f.id); if (k >= 0) a[k] = f; else a.unshift(f); Store.set('code_files', a); };
  async function newFile(ctx) { const keys = Object.keys(LANGS); const r = await sheet('New file', keys.map(k => ({ t: LANGS[k].n }))); if (r == null || r < 0) return; const l = keys[r];
    const n = await dialog('File name', '', { input: (l === 'java' ? 'Main' : 'untitled') + '.' + LANGS[l].ext, ok: 'Create', cancel: 'Cancel' }); if (!n) return;
    const f = { id: Date.now(), name: n.trim(), lang: l, code: LANGS[l].tpl, at: Date.now() }; saveFile(f); ctx.push(codeEditor(ctx, f.id)); }
  function codeList(ctx) { return { title: 'Code', actions: [{ icon: 'plus', fn: () => newFile(ctx) }], render(b, v) {
    const draw = () => { const a = files().sort((x, y) => y.at - x.at);
      b.innerHTML = `<div class="netoff" style="margin-bottom:10px"><b>Write and run real code</b><p>Java, Python, C and C++ compile on free Wandbox servers. JavaScript and HTML run right here.</p></div>
        <div class="lab">Files</div><div class="group">${a.map(f => `<button class="row" data-f="${f.id}"><span class="cd-chip" style="min-width:58px;text-align:center">${LANGS[f.lang].n}</span><span class="tx"><b>${esc(f.name)}</b><small>${new Date(f.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · ${f.code.split('\n').length} lines</small></span>${svg('chev', 'class="chev"')}</button>`).join('')}</div>
        <div style="padding:14px 16px"><button class="btn pri blk" data-new>${svg('plus')} New file</button></div>`;
      $('[data-new]', b).onclick = () => newFile(ctx);
      $$('[data-f]', b).forEach(x => press(x, () => ctx.push(codeEditor(ctx, +x.dataset.f)), async () => { const f = files().find(y => y.id === +x.dataset.f); const r = await sheet(f.name, [{ t: 'Rename', icon: 'edit' }, { t: 'Duplicate', icon: 'plus' }, { t: 'Delete', icon: 'trash', danger: true }]);
        if (r === 0) { const n = await dialog('Rename', '', { input: f.name, ok: 'Save', cancel: 'Cancel' }); if (n) { f.name = n.trim(); saveFile(f); } }
        if (r === 1) saveFile({ ...f, id: Date.now(), name: f.name.replace(/(\.\w+)?$/, ' copy$1'), at: Date.now() });
        if (r === 2 && await ask('Delete ' + f.name + '?', '', { ok: 'Delete', danger: true })) Store.set('code_files', files().filter(y => y.id !== f.id)); draw(); })); };
    draw(); v.onShow = draw; } }; }
  function codeEditor(ctx, id) { const f = files().find(x => x.id === id); let running = false;
    const v = { title: f.name, large: false, actions: [{ icon: 'play10', label: 'Run', fn: () => run() }, { icon: 'more', fn: async () => { const r = await sheet(f.name, [{ t: 'Reset to example', icon: 'refresh' }, { t: 'Copy code', icon: 'link' }, { t: 'Share', icon: 'share' }, { t: 'Rename', icon: 'edit' }]);
        if (r === 0 && await ask('Replace with the example?', 'Your code in this file will be replaced.', { ok: 'Replace', danger: true })) { $('.cd-ta', v.b).value = LANGS[f.lang].tpl; sync(); }
        if (r === 1) { copy($('.cd-ta', v.b).value); toast('Copied'); } if (r === 2) navigator.share ? navigator.share({ title: f.name, text: $('.cd-ta', v.b).value }).catch(() => {}) : copy($('.cd-ta', v.b).value);
        if (r === 3) { const n = await dialog('Rename', '', { input: f.name, ok: 'Save', cancel: 'Cancel' }); if (n) { f.name = n.trim(); saveFile(f); v.setTitle && v.setTitle(f.name); } } } }],
      render(b, vv) { v.b = b; const L = LANGS[f.lang], remote = !/^(js|html)$/.test(f.lang);
        b.innerHTML = `<div class="cd-top"><span class="cd-chip">${L.n}</span><span class="cd-chip" data-via style="background:none;padding-left:0">${remote ? 'Compiles on Wandbox' : 'Runs on this phone'}</span><span style="flex:1"></span><button class="btn sm pri" data-run>${svg('play10')} Run</button></div>
          <div class="cd-wrap"><div class="cd-gut"></div><textarea class="cd-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code editor"></textarea></div>
          <div class="cd-keys">${['⇥', '{', '}', '(', ')', '[', ']', ';', '"', "'", '=', '<', '>', '+', '-', '*', '/', '%', '&', '|', '!', ':', '.', ','].map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
          ${f.lang === 'html' ? '<div class="cd-prev"></div>' : `${remote || f.lang === 'js' ? `<textarea class="cd-stdin" placeholder="Input (stdin) — optional" rows="1"></textarea>` : ''}<div class="cd-out"><span class="dim">Tap Run to see the output.</span></div>`}`;
        const ta = $('.cd-ta', b), gut = $('.cd-gut', b); ta.value = f.code;
        const lines = () => { const n = ta.value.split('\n').length; gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
        let tm; const sync0 = () => { lines(); clearTimeout(tm); tm = setTimeout(() => { f.code = ta.value; f.at = Date.now(); saveFile(f); }, 300); }; v.sync = sync0;
        ta.addEventListener('input', sync0); ta.addEventListener('scroll', () => { gut.scrollTop = ta.scrollTop; }); lines();
        const ins = (txt, back = 0) => { const s = ta.selectionStart, e = ta.selectionEnd; ta.setRangeText(txt, s, e, 'end'); if (back) ta.selectionStart = ta.selectionEnd = ta.selectionEnd - back; sync0(); };
        const PAIR = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
        ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); ins('    '); return; }
          if (e.key === 'Enter') { e.preventDefault(); const s = ta.selectionStart, before = ta.value.slice(0, s), line = before.split('\n').pop(), ind = (line.match(/^\s*/) || [''])[0], last = before.trimEnd().slice(-1), next = ta.value[s];
            const extra = /[{([:]/.test(last) ? '    ' : ''; if (extra && '})]'.includes(next || '')) { ins('\n' + ind + extra + '\n' + ind, ind.length + 1); } else ins('\n' + ind + extra); return; }
          if (PAIR[e.key] && ta.selectionStart === ta.selectionEnd && !(e.key === "'" && f.lang === 'java')) { e.preventDefault(); ins(e.key + PAIR[e.key], 1); return; }
          if ('})]'.includes(e.key) && ta.value[ta.selectionStart] === e.key) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = ta.selectionStart + 1; } });
        $$('[data-k]', b).forEach(k => k.addEventListener('pointerdown', e => { e.preventDefault(); HW.tap(); const c = k.dataset.k; ta.focus(); if (c === '⇥') ins('    '); else if (PAIR[c]) ins(c + PAIR[c], 1); else ins(c); }));
        $('[data-run]', b).onclick = () => run(); vv.onLeave = () => { f.code = ta.value; saveFile(f); }; if (f.lang === 'html') run(); } };
    const sync = () => v.sync && v.sync();
    async function run() { const b = v.b; if (!b || running) return; const ta = $('.cd-ta', b); f.code = ta.value; saveFile(f); HW.tap();
      if (f.lang === 'html') { const p = $('.cd-prev', b); p.innerHTML = ''; const fr = document.createElement('iframe'); fr.setAttribute('sandbox', 'allow-scripts allow-modals'); fr.style.cssText = 'width:100%;height:100%;border:0;background:#fff'; fr.srcdoc = f.code; p.append(fr); return; }
      const out = $('.cd-out', b), stdin = ($('.cd-stdin', b) || {}).value || ''; running = true; const btn = $('[data-run]', b); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Running';
      out.innerHTML = `<span class="dim">${f.lang === 'js' ? 'Running…' : 'Compiling and running on Wandbox…'}</span>`; v.progress && v.progress(30);
      try { const r = f.lang === 'js' ? await runJS(f.code, stdin) : await runRemote(f.lang, f.code, stdin); const ok = String(r.status) === '0' && !r.signal;
        out.innerHTML = `${r.out ? esc(r.out) : ''}${r.err ? `<span class="err">${esc(r.err)}</span>` : ''}${!r.out && !r.err ? '<span class="dim">(no output)</span>' : ''}\n<span class="${ok ? 'ok' : 'err'}">${ok ? '✓ Finished' : '✕ Exited with ' + (r.signal || 'code ' + r.status)}</span> <span class="dim">· ${(r.ms / 1000).toFixed(2)} s · ${esc(r.via)}</span>`; }
      catch (e) { out.innerHTML = `<span class="err">${esc(e.message || 'Couldn’t run the code')}</span>\n<span class="dim">Check your internet connection and try again.</span>`; }
      running = false; btn.disabled = false; btn.innerHTML = svg('play10') + ' Run'; v.progress && v.progress(null); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    return v; }
  app({ id: 'code', name: 'Code', icon: 'app_code', color: ['#2b2d42', '#0d0e17'], group: 'Tools', net: false, desc: 'Write and run Java, Python, C, C++, JavaScript', size: '64 KB', more: 'A pocket code editor. Java, Python, C and C++ compile on the free Wandbox service; JavaScript and HTML run on your phone. Files save automatically.',
    open(ctx) { ctx.push(codeList(ctx)); } });

  // =====================================================================
  // REMINDERS
  // =====================================================================
  const RL = () => Store.get('rem_lists', null) || (() => { const l = [{ id: 1, n: 'Reminders', c: '#0a84ff' }, { id: 2, n: 'School', c: '#ff9f0a' }]; Store.set('rem_lists', l); return l; })();
  const RS = () => Store.get('rems', []); const RSset = a => Store.set('rems', a);
  const dayEnd = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return +d; };
  const fmtDue = t => { const d = new Date(t), today = new Date(); const same = d.toDateString() === today.toDateString(); const tm = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); return (same ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })) + ', ' + tm; };
  setInterval(() => { const a = RS(); let ch = false; a.forEach(r => { if (!r.done && r.due && !r.nt && r.due <= Date.now()) { r.nt = true; ch = true; notify({ app: 'reminders', title: r.t, body: 'Reminder · ' + fmtDue(r.due) }); HW.chime && HW.chime(); } }); if (ch) RSset(a); }, 15000);
  const SMART = [['today', 'Today', '#0a84ff', 'calendar', r => !r.done && r.due && r.due <= dayEnd()], ['sched', 'Scheduled', '#ff3b30', 'clock', r => !r.done && r.due], ['all', 'All', '#3a3a3c', 'list', r => !r.done], ['done', 'Completed', '#8e8e93', 'check', r => r.done]];
  function remRow(r, lists) { const l = lists.find(x => x.id === r.list) || lists[0]; const late = r.due && !r.done && r.due < Date.now();
    return `<div class="row rm-row ${r.done ? 'done' : ''}" style="--c:${l.c}"><button class="rm-chk ${r.done ? 'on' : ''}" data-chk="${r.id}" aria-label="Complete"></button><button class="tx" data-ed="${r.id}" style="text-align:left"><b>${esc(r.t)}</b>${r.note ? `<small>${esc(r.note)}</small>` : ''}${r.due ? `<small class="${late ? 'rm-due' : ''}">${fmtDue(r.due)}</small>` : ''}</button></div>`; }
  function remEdit(ctx, id) { return { title: 'Details', large: false, render(b, v) { const a = RS(), r = a.find(x => x.id === id); if (!r) { b.innerHTML = empty('check', 'Reminder deleted', ''); return; } const lists = RL();
    const local = t => { const d = new Date(t - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
    b.innerHTML = `<div style="padding:0 16px"><div class="fgroup"><label><span>Title</span><input data-t value="${esc(r.t)}" maxlength="120"></label><label><span>Notes</span><input data-n value="${esc(r.note || '')}" placeholder="Optional"></label></div>
      <div class="fgroup" style="margin-top:14px"><label><span>Remind me</span><input data-d type="datetime-local" value="${r.due ? local(r.due) : ''}"></label><label><span>List</span><select data-l>${lists.map(l => `<option value="${l.id}" ${l.id === r.list ? 'selected' : ''}>${esc(l.n)}</option>`).join('')}</select></label></div>
      <div style="display:flex;gap:8px;padding:14px 0;flex-wrap:wrap">${[['In 1 hour', 36e5], ['Tonight', 'ton'], ['Tomorrow 9 AM', 'tom'], ['No date', 0]].map(([n, x]) => `<button class="chip" data-q="${x}">${n}</button>`).join('')}</div>
      <button class="btn blk" data-del style="color:var(--bad)">Delete reminder</button></div>`;
    const sv = () => { const a2 = RS(), k = a2.findIndex(x => x.id === id); if (k < 0) return; a2[k].t = $('[data-t]', b).value.trim() || 'Reminder'; a2[k].note = $('[data-n]', b).value.trim(); const dv = $('[data-d]', b).value; const nd = dv ? +new Date(dv) : 0; if (nd !== a2[k].due) { a2[k].due = nd; a2[k].nt = false; } a2[k].list = +$('[data-l]', b).value; RSset(a2); };
    b.onchange = sv; b.oninput = e => { if (e.target.matches('[data-t],[data-n]')) sv(); };
    $$('[data-q]', b).forEach(c => c.onclick = () => { const q = c.dataset.q, d = new Date(); let t = 0; if (q === 'ton') { d.setHours(20, 0, 0, 0); t = +d; } else if (q === 'tom') { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); t = +d; } else if (+q) t = Date.now() + +q; $('[data-d]', b).value = t ? local(t) : ''; sv(); HW.tap(); });
    $('[data-del]', b).onclick = () => { RSset(RS().filter(x => x.id !== id)); ctx.pop(); }; v.onLeave = sv; } }; }
  function remListView(ctx, key) { const lists = RL(); const sm = SMART.find(s => s[0] === key), lst = lists.find(l => l.id === key);
    return { title: sm ? sm[1] : lst ? lst.n : 'Reminders', render(b, v) {
      const draw = () => { const lists = RL(), all = RS(); const items = all.filter(sm ? sm[4] : r => r.list === key && (!r.done || Store.get('rem_showdone', false))).sort((x, y) => (x.done - y.done) || ((x.due || 9e15) - (y.due || 9e15)) || (y.at - x.at));
        b.innerHTML = `${items.length ? `<div class="group">${items.map(r => remRow(r, lists)).join('')}</div>` : `<div style="padding-top:30px">${empty('check', sm && key === 'done' ? 'Nothing completed yet' : 'All done', sm ? '' : 'Add a reminder below.')}</div>`}
          ${sm && key === 'done' ? '' : `<div style="padding:14px 16px"><div class="fgroup"><label><span style="width:auto;color:${lst ? lst.c : 'var(--accent)'}">${svg('plus')}</span><input data-new placeholder="New Reminder" enterkeyhint="done" maxlength="120"></label></div></div>`}
          ${!sm ? `<div style="padding:0 16px"><button class="chip" data-sd>${Store.get('rem_showdone', false) ? 'Hide completed' : 'Show completed'}</button></div>` : ''}`;
        const nw = $('[data-new]', b); if (nw) nw.onkeydown = e => { if (e.key === 'Enter' && nw.value.trim()) { const a = RS(); a.push({ id: Date.now(), t: nw.value.trim(), list: lst ? lst.id : (RL()[0] || {}).id, due: key === 'today' ? dayEnd() - 3 * 36e5 : 0, done: false, at: Date.now() }); RSset(a); HW.tap(); draw(); setTimeout(() => { const x = $('[data-new]', b); x && x.focus(); }, 30); } };
        const sd = $('[data-sd]', b); if (sd) sd.onclick = () => { Store.set('rem_showdone', !Store.get('rem_showdone', false)); draw(); };
        $$('[data-chk]', b).forEach(c => c.onclick = () => { const a = RS(), r = a.find(x => x.id === +c.dataset.chk); r.done = !r.done; r.doneAt = Date.now(); RSset(a); HW.tap(); c.classList.toggle('on', r.done); setTimeout(draw, r.done ? 600 : 0); });
        $$('[data-ed]', b).forEach(c => c.onclick = () => ctx.push(remEdit(ctx, +c.dataset.ed))); };
      draw(); v.onShow = draw; } }; }
  function remHome(ctx) { return { title: 'Reminders', actions: [{ icon: 'plus', fn: async () => { const n = await dialog('New list', '', { input: '', ok: 'Add', cancel: 'Cancel', placeholder: 'List name' }); if (n && n.trim()) { const l = RL(); const cols = ['#0a84ff', '#ff9f0a', '#30d158', '#bf5af2', '#ff375f', '#64d2ff', '#ffd60a']; l.push({ id: Date.now(), n: n.trim(), c: cols[l.length % cols.length] }); Store.set('rem_lists', l); v.onShow && v.onShow(); } } }], render(b, vv) {
    const draw = () => { const all = RS(), lists = RL();
      b.innerHTML = `<div class="rm-grid">${SMART.map(([k, n, c, ic, f]) => `<button class="rm-card" data-sm="${k}"><span class="top"><span class="dot" style="background:${c}">${svg(ic)}</span><b>${all.filter(f).length}</b></span><span>${n}</span></button>`).join('')}</div>
        <div class="lab">My Lists</div><div class="group">${lists.map(l => `<button class="row" data-l="${l.id}"><span class="dot" style="width:30px;height:30px;border-radius:50%;background:${l.c};display:grid;place-items:center;color:#fff;flex:none">${svg('list', 'style="width:16px;height:16px"')}</span><span class="tx"><b>${esc(l.n)}</b></span><span class="end num" style="color:var(--ink2)">${all.filter(r => r.list === l.id && !r.done).length}</span>${svg('chev', 'class="chev"')}</button>`).join('')}</div>
        <div class="note">Reminders alert you while QOS is open.</div>`;
      $$('[data-sm]', b).forEach(x => x.onclick = () => { HW.tap(); ctx.push(remListView(ctx, x.dataset.sm)); });
      $$('[data-l]', b).forEach(x => press(x, () => ctx.push(remListView(ctx, +x.dataset.l)), async () => { const l = RL(), k = l.findIndex(y => y.id === +x.dataset.l); const r = await sheet(l[k].n, [{ t: 'Rename', icon: 'edit' }, { t: 'Delete list', icon: 'trash', danger: true }]);
        if (r === 0) { const n = await dialog('Rename list', '', { input: l[k].n, ok: 'Save', cancel: 'Cancel' }); if (n) { l[k].n = n.trim(); Store.set('rem_lists', l); } }
        if (r === 1 && l.length > 1 && await ask('Delete “' + l[k].n + '”?', 'Its reminders will be deleted too.', { ok: 'Delete', danger: true })) { const id = l[k].id; Store.set('rem_lists', l.filter(y => y.id !== id)); RSset(RS().filter(y => y.list !== id)); } draw(); })); };
    const v = vv; draw(); vv.onShow = draw; } }; }
  app({ id: 'reminders', name: 'Reminders', icon: 'app_reminders', color: ['#ffffff', '#ececf0'], group: 'Tools', desc: 'Lists, due times and alerts', size: '22 KB', open(ctx) { ctx.push(remHome(ctx)); } });

  // =====================================================================
  // BOOKS — 70,000 free classics (Project Gutenberg via Gutendex)
  // =====================================================================
  const GD = 'https://gutendex.com/books/';
  async function gdx(q) { const u = GD + '?' + q; try { const c = new AbortController(); setTimeout(() => c.abort(), 15000); const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } catch (e) { return NET.json(u, { ttl: 36e5 }); } }
  const cover = b => (b.formats && (b.formats['image/jpeg'])) || '';
  const PAL = [['#1e3a8a', '#3b82f6'], ['#7c2d12', '#ea580c'], ['#14532d', '#22c55e'], ['#581c87', '#a855f7'], ['#831843', '#ec4899'], ['#134e4a', '#14b8a6'], ['#3f3f46', '#a1a1aa'], ['#78350f', '#f59e0b']];
  const cvHTML = b => { const c = PAL[b.id % PAL.length], au = ((b.authors || [])[0] || {}).name || ''; return `<span class="cv" style="background:linear-gradient(160deg,${c[1]},${c[0]});color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:10px 8px;position:relative;text-align:left"><b style="font-family:Georgia,serif;font-size:13px;line-height:1.2;-webkit-line-clamp:5;color:#fff">${esc(b.title.slice(0, 80))}</b><small style="color:rgba(255,255,255,.85);font-size:10px">${esc(au.split(',').reverse().join(' ').trim())}</small>${cover(b) ? `<img src="${esc(cover(b))}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit" onerror="this.remove()">` : ''}</span>`; };
  const bookCard = b => `<button class="bk" data-bk="${b.id}">${cvHTML(b)}<b>${esc(b.title)}</b><small>${esc((b.authors[0] || {}).name || 'Unknown')}</small></button>`;
  const CLASSICS = [[1342, 'Pride and Prejudice', 'Jane Austen'], [1661, 'The Adventures of Sherlock Holmes', 'Arthur Conan Doyle'], [84, 'Frankenstein', 'Mary Shelley'], [11, 'Alice’s Adventures in Wonderland', 'Lewis Carroll'], [2701, 'Moby Dick', 'Herman Melville'], [345, 'Dracula', 'Bram Stoker'], [174, 'The Picture of Dorian Gray', 'Oscar Wilde'], [64317, 'The Great Gatsby', 'F. Scott Fitzgerald'], [1260, 'Jane Eyre', 'Charlotte Brontë'], [768, 'Wuthering Heights', 'Emily Brontë'], [120, 'Treasure Island', 'Robert Louis Stevenson'], [43, 'Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson'], [35, 'The Time Machine', 'H. G. Wells'], [36, 'The War of the Worlds', 'H. G. Wells'], [1184, 'The Count of Monte Cristo', 'Alexandre Dumas'], [2554, 'Crime and Punishment', 'Fyodor Dostoyevsky'], [74, 'The Adventures of Tom Sawyer', 'Mark Twain'], [76, 'Adventures of Huckleberry Finn', 'Mark Twain'], [16, 'Peter Pan', 'J. M. Barrie'], [55, 'The Wonderful Wizard of Oz', 'L. Frank Baum'], [1400, 'Great Expectations', 'Charles Dickens'], [98, 'A Tale of Two Cities', 'Charles Dickens'], [2600, 'War and Peace', 'Leo Tolstoy'], [1497, 'The Republic', 'Plato']]
    .map(([id, title, a]) => ({ id, title, authors: [{ name: a }], languages: ['en'], subjects: [], download_count: 0, formats: { 'image/jpeg': `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`, 'text/plain; charset=utf-8': `https://www.gutenberg.org/ebooks/${id}.txt.utf-8` } }));
  const BKC = {}; const remember = list => list.forEach(b => BKC[b.id] = b);
  const h2t = x => /<(html|pre|body)[\s>]/i.test(x.slice(0, 500)) ? new DOMParser().parseFromString(x, 'text/html').body.textContent : x;
  async function bookText(b) { const c = Store.get('bk_txt_' + b.id, null); if (c) return c;
    const f = b.formats || {}; const tu = f['text/plain; charset=utf-8'] || f['text/plain; charset=us-ascii'] || f['text/plain'] || `https://www.gutenberg.org/ebooks/${b.id}.txt.utf-8`;
    let t = ''; const tries = [];
    if (NET.canNative && NET.canNative()) tries.push(NET.page(tu, { ms: 25000 }));
    tries.push(NET.f('https://r.jina.ai/' + tu, { ms: 30000, headers: { 'X-Return-Format': 'html', 'X-Engine': 'direct' } }).then(r => r.text()).then(h2t).then(x => { if (/Temporarily Down|Access Denied|^\s*$/i.test(x.slice(0, 300))) throw new Error('Project Gutenberg is busy right now. Try again in a minute.'); return x; }));
    const ds = String(b.id).length > 1 ? String(b.id).slice(0, -1).split('').join('/') : '0', bad = x => { if (/Temporarily Down|Access Denied|404 Not Found|^\s*$/i.test(x.slice(0, 400)) || x.length < 2000) throw new Error('not found'); return x; };
    const mir = (m, f) => NET.f('https://r.jina.ai/' + m + ds + '/' + b.id + '/' + f, { ms: 30000, headers: { 'X-Return-Format': 'html', 'X-Engine': 'direct' } }).then(r => r.text()).then(h2t).then(bad);
    tries.push(mir('https://mirrors.xmission.com/gutenberg/', b.id + '-0.txt').catch(() => mir('https://mirrors.xmission.com/gutenberg/', b.id + '.txt')));
    tries.push(sleep(800).then(() => mir('https://mirror.csclub.uwaterloo.ca/gutenberg/', b.id + '-0.txt')).catch(() => mir('https://mirror.csclub.uwaterloo.ca/gutenberg/', b.id + '.txt')));
    try { t = await NET.any(tries); } catch (e) { throw new Error('Couldn’t download this book right now. Try again in a minute.'); }
    const s = t.search(/\*\*\*\s*START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i); if (s >= 0) t = t.slice(t.indexOf('\n', s) + 1); const e = t.search(/\*\*\*\s*END OF (THE|THIS) PROJECT GUTENBERG/i); if (e > 0) t = t.slice(0, e);
    t = t.replace(/\r/g, '').trim(); try { if (t.length < 2.5e6) Store.set('bk_txt_' + b.id, t); } catch (x) {} return t; }
  function bookReader(ctx, b) { const PER = 140; const v = { title: b.title.length > 28 ? b.title.slice(0, 26) + '…' : b.title, large: false, actions: [{ icon: 'text', label: 'Text size', fn: async () => { const r = await sheet('Text size', ['Smaller', 'Larger', 'Reset']); let z = Store.get('bk_fs', 18); if (r === 0) z = Math.max(14, z - 2); if (r === 1) z = Math.min(28, z + 2); if (r === 2) z = 18; Store.set('bk_fs', z); const art = $('.bk-read', v.b); if (art) art.style.fontSize = z + 'px'; } }], render(bd, vv) { v.b = bd;
    bd.innerHTML = `<div style="padding:60px 0;display:grid;place-items:center;gap:12px"><span class="spin"></span><small style="color:var(--ink2)">Opening “${esc(b.title)}”…</small></div>`;
    bookText(b).then(t => { const paras = t.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(x => x && !/^\[Illustration/i.test(x)); const pos = Store.get('bk_pos', {}); let part = Math.min((pos[b.id] || {}).p || 0, Math.ceil(paras.length / PER) - 1);
      const mine = Store.get('bk_mine', []); if (!mine.find(x => x.id === b.id)) { mine.unshift({ id: b.id, title: b.title, authors: b.authors, formats: { 'image/jpeg': cover(b) } }); Store.set('bk_mine', mine.slice(0, 40)); }
      const parts = Math.ceil(paras.length / PER);
      const show = (p, y = 0) => { part = p; const chunk = paras.slice(p * PER, (p + 1) * PER);
        bd.innerHTML = `<div class="bk-read" dir="auto" style="font-size:${Store.get('bk_fs', 18)}px">${p === 0 ? `<h3>${esc(b.title)}</h3><p style="text-align:center;text-indent:0;color:var(--ink2)">${esc((b.authors[0] || {}).name || '')}</p>` : ''}${chunk.map(x => /^(CHAPTER|BOOK|PART|ACT|SCENE|[IVXLC]+\.)\b/.test(x) && x.length < 80 ? `<h3>${esc(x)}</h3>` : `<p>${esc(x)}</p>`).join('')}</div>
          <div style="display:flex;gap:10px;padding:0 16px 40px;align-items:center"><button class="btn" data-pv ${p === 0 ? 'disabled' : ''}>Previous</button><small style="flex:1;text-align:center;color:var(--ink2)" class="num">Part ${p + 1} of ${parts} · ${Math.round((p + 1) / parts * 100)}%</small><button class="btn pri" data-nx ${p >= parts - 1 ? 'disabled' : ''}>Next</button></div>`;
        $('[data-pv]', bd).onclick = () => { show(part - 1); vv.vb.scrollTop = 0; }; $('[data-nx]', bd).onclick = () => { show(part + 1); vv.vb.scrollTop = 0; };
        requestAnimationFrame(() => { vv.vb.scrollTop = y; }); };
      show(part, (pos[b.id] || {}).y || 0);
      const savePos = () => { const p2 = Store.get('bk_pos', {}); p2[b.id] = { p: part, y: vv.vb.scrollTop, at: Date.now() }; Store.set('bk_pos', p2); };
      let st; vv.vb.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(savePos, 400); }, { passive: true }); vv.onLeave = savePos; })
      .catch(e => { bd.innerHTML = ''; bd.append(errBox(e, () => ctx.replace(bookReader(ctx, b)))); }); } }; return v; }
  function bookDetail(ctx, b) { return { title: '', large: false, render(bd) { const subj = (b.subjects || []).slice(0, 4).map(s => s.split(' -- ')[0]);
    bd.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:0 24px;text-align:center"><span class="bk" style="width:150px">${cvHTML(b)}</span><b style="font-size:22px;line-height:1.2">${esc(b.title)}</b><span style="color:var(--ink2)">${esc((b.authors || []).map(a => a.name).join(', ') || 'Unknown author')}</span>
      <button class="btn pri blk" data-read style="max-width:320px">${(Store.get('bk_pos', {})[b.id]) ? 'Continue reading' : 'Read now'}</button></div>
      <div class="kv" style="margin-top:16px"><div><small>LANGUAGE</small><b>${esc((b.languages || []).join(', ').toUpperCase() || '—')}</b></div>${b.download_count ? `<div><small>DOWNLOADS</small><b class="num">${b.download_count.toLocaleString()}</b></div>` : '<div><small>SOURCE</small><b>Gutenberg</b></div>'}<div><small>PRICE</small><b>Free</b></div></div>
      ${subj.length ? `<div class="lab">Subjects</div><div style="display:flex;flex-wrap:wrap;gap:8px;padding:0 16px">${subj.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>` : ''}<div class="note">Public-domain book from Project Gutenberg.</div>`;
    $('[data-read]', bd).onclick = () => ctx.push(bookReader(ctx, b)); } }; }
  function booksHome(ctx) { return { title: 'Books', render(b, v) { let tab = 'top';
    const shelf = async () => { const box = $('.bx', b); const q = $('.sbar input', b).value.trim();
      if (!q && tab === 'mine') { const m = Store.get('bk_mine', []); remember(m); box.innerHTML = m.length ? `<div class="bk-grid">${m.map(bookCard).join('')}</div>` : empty('book', 'No books yet', 'Books you open show up here.'); return; }
      if (!q && tab === 'top') { remember(CLASSICS); box.innerHTML = `<div class="bk-grid">${CLASSICS.map(bookCard).join('')}</div>`; return; }
      box.innerHTML = `<div class="bk-grid">${Array.from({ length: 9 }, () => '<span class="bk"><span class="cv skel"></span><span class="skel" style="height:12px"></span></span>').join('')}</div>`;
      try { const d = await gdx(q ? 'search=' + encodeURIComponent(q) : tab === 'ar' ? 'languages=ar' : tab === 'kids' ? 'topic=children' : tab === 'myst' ? 'topic=detective' : 'sort=popular'); remember(d.results || []);
        if ($('.sbar input', b).value.trim() !== q) return; box.innerHTML = (d.results || []).length ? `<div class="bk-grid">${d.results.map(bookCard).join('')}</div>` : empty('search', 'No books found', ''); }
      catch (e) { box.innerHTML = ''; box.append(errBox(e, shelf)); } };
    b.innerHTML = `${field('Title or author')}<div class="seg">${[['top', 'Popular'], ['myst', 'Mystery'], ['kids', 'Children'], ['ar', 'عربي'], ['mine', 'Library']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="bx" style="padding-bottom:30px"></div>`;
    let tm; bindField(b, { onInput: () => { clearTimeout(tm); tm = setTimeout(shelf, 450); }, onSubmit: shelf });
    $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); shelf(); });
    b.addEventListener('click', e => { const c = e.target.closest('[data-bk]'); if (c && BKC[c.dataset.bk]) { HW.tap(); ctx.push(bookDetail(ctx, BKC[c.dataset.bk])); } }); shelf(); } }; }
  app({ id: 'books', name: 'Books', icon: 'app_books', color: ['#ff9f0a', '#f2700f'], group: 'Media', net: true, desc: '70,000 free classic books', size: '30 KB', more: 'Free public-domain books from Project Gutenberg, found with Gutendex. Your place is saved.', open(ctx) { ctx.push(booksHome(ctx)); } });

  // =====================================================================
  // PODCASTS — iTunes directory, plays in the background, shows in the island
  // =====================================================================
  const PA = new Audio(); PA.preload = 'metadata'; let PCUR = null, PLAST = 0;
  const ppos = () => Store.get('pod_pos', {});
  const savePP = () => { if (!PCUR) return; const p = ppos(); p[PCUR.id] = { t: PA.currentTime, d: PA.duration || 0 }; Store.set('pod_pos', p); };
  PA.addEventListener('timeupdate', () => { if (Date.now() - PLAST > 5000) { PLAST = Date.now(); savePP(); } document.dispatchEvent(new CustomEvent('pod-t')); });
  ['play', 'pause', 'ended'].forEach(ev => PA.addEventListener(ev, () => { savePP(); document.dispatchEvent(new CustomEvent('pod-t')); }));
  function podPlay(ep, show) { if (PCUR && PCUR.id === ep.id) { PA.paused ? PA.play() : PA.pause(); return; } savePP(); PCUR = ep; PA.src = ep.url; const p = ppos()[ep.id]; PA.currentTime = 0;
    PA.addEventListener('loadedmetadata', () => { if (p && p.t > 5 && p.t < (PA.duration || 1e9) - 10) PA.currentTime = p.t; }, { once: true });
    PA.playbackRate = Store.get('pod_rate', 1); PA.play().catch(() => toast('Tap play to start'));
    if ('mediaSession' in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: ep.t, artist: ep.show, artwork: [{ src: ep.art, sizes: '600x600' }] }); navigator.mediaSession.setActionHandler('seekbackward', () => PA.currentTime -= 15); navigator.mediaSession.setActionHandler('seekforward', () => PA.currentTime += 30); } catch (e) {} }
    try { if (window.RADIO && RADIO.st && RADIO.a && !RADIO.a.paused) RADIO.a.pause(); } catch (e) {} }
  const _np = window.NowPlaying, _npt = window.NowPlayingToggle;
  window.NowPlaying = () => { const o = _np ? _np() : null; if (PCUR && (!PA.paused || !(o && o.playing))) return { title: PCUR.t, sub: PCUR.show, playing: !PA.paused }; return o; };
  window.NowPlayingToggle = () => { if (PCUR && (!PA.paused || !(_np && _np() && _np().playing))) { PA.paused ? PA.play() : PA.pause(); } else _npt && _npt(); };
  const fmtT = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  async function itunes(q) { const u = 'https://itunes.apple.com/' + q; try { const r = await fetch(u); if (!r.ok) throw 0; return await r.json(); } catch (e) {
      return new Promise((res, rej) => { const id = 'it' + Math.random().toString(36).slice(2), s = document.createElement('script'); const t = setTimeout(() => { delete window[id]; s.remove(); rej(new Error('Couldn’t reach the podcast directory')); }, 12000); window[id] = d => { clearTimeout(t); delete window[id]; s.remove(); res(d); }; s.src = u + '&callback=' + id; s.onerror = () => { clearTimeout(t); rej(new Error('Couldn’t reach the podcast directory')); }; document.head.append(s); }); } }
  const art = (u, n = 300) => (u || '').replace(/\/\d+x\d+bb\./, `/${n}x${n}bb.`);
  function podPlayer() { return { title: '', large: false, render(b, v) { const draw = () => { if (!PCUR) { b.innerHTML = empty('podcast', 'Nothing playing', ''); return; } const r = Store.get('pod_rate', 1);
      b.innerHTML = `<div style="padding:0 30px;display:flex;flex-direction:column;gap:14px"><div class="pd-art" style="background-image:url('${esc(art(PCUR.art, 600))}')"></div><div><b style="font-size:20px;display:block">${esc(PCUR.t)}</b><span style="color:var(--ink2)">${esc(PCUR.show)}</span></div>
        <input type="range" min="0" max="1000" value="0" data-sk style="width:100%;accent-color:var(--ink)"><div style="display:flex;justify-content:space-between;color:var(--ink2);font-size:13px" class="num"><span data-c>0:00</span><span data-r>-0:00</span></div>
        <div class="pd-ctl"><button data-b aria-label="Back 15 seconds">${svg('back15')}</button><button class="big" data-p aria-label="Play or pause">${svg(PA.paused ? 'play10' : 'pause10')}</button><button data-f aria-label="Forward 30 seconds">${svg('fwd30')}</button></div>
        <div style="display:flex;justify-content:center"><button class="chip" data-rate>${r}× speed</button></div>${PCUR.desc ? `<p style="color:var(--ink2);font-size:14px;line-height:1.5;margin:6px 0 30px">${esc(PCUR.desc.slice(0, 600))}</p>` : ''}</div>`;
      $('[data-p]', b).onclick = () => { HW.tap(); PA.paused ? PA.play() : PA.pause(); }; $('[data-b]', b).onclick = () => PA.currentTime = Math.max(0, PA.currentTime - 15); $('[data-f]', b).onclick = () => PA.currentTime += 30;
      $('[data-rate]', b).onclick = () => { const rs = [1, 1.25, 1.5, 2, 0.75], n = rs[(rs.indexOf(Store.get('pod_rate', 1)) + 1) % rs.length]; Store.set('pod_rate', n); PA.playbackRate = n; draw(); };
      const sk = $('[data-sk]', b); let drag = false; sk.oninput = () => { drag = true; }; sk.onchange = () => { if (PA.duration) PA.currentTime = sk.value / 1000 * PA.duration; drag = false; }; tick(); };
    const tick = () => { const sk = $('[data-sk]', b); if (!sk) return; if (PA.duration && document.activeElement !== sk) sk.value = PA.currentTime / PA.duration * 1000; const c = $('[data-c]', b), r = $('[data-r]', b); if (c) c.textContent = fmtT(PA.currentTime); if (r) r.textContent = '-' + fmtT((PA.duration || 0) - PA.currentTime); const p = $('[data-p]', b); if (p) p.innerHTML = svg(PA.paused ? 'play10' : 'pause10'); };
    draw(); document.addEventListener('pod-t', tick); v.onLeave = () => document.removeEventListener('pod-t', tick); } }; }
  const mini = () => PCUR ? `<div class="pd-mini"><img src="${esc(art(PCUR.art, 100))}" alt=""><button class="tx" data-open style="text-align:left"><b>${esc(PCUR.t)}</b><small style="color:var(--ink2)">${esc(PCUR.show)}</small></button><button data-mp aria-label="Play or pause" style="width:40px;height:40px;display:grid;place-items:center">${svg(PA.paused ? 'play10' : 'pause10')}</button></div>` : '';
  function bindMini(b, ctx) { const o = $('[data-open]', b), p = $('[data-mp]', b); if (o) o.onclick = () => ctx.push(podPlayer()); if (p) p.onclick = () => { PA.paused ? PA.play() : PA.pause(); }; }
  function podShow(ctx, s) { return { title: s.n.length > 26 ? s.n.slice(0, 24) + '…' : s.n, large: false, render(b, v) {
    b.innerHTML = `<div style="display:flex;gap:14px;padding:0 16px 14px;align-items:center"><img src="${esc(art(s.art, 300))}" alt="" style="width:110px;height:110px;border-radius:16px;box-shadow:var(--sh-2)"><div style="min-width:0"><b style="font-size:20px;line-height:1.2;display:block">${esc(s.n)}</b><span style="color:var(--ink2)">${esc(s.a || '')}</span><div style="margin-top:8px"><button class="btn sm ${Store.get('pod_subs', []).find(x => x.id === s.id) ? '' : 'pri'}" data-sub>${Store.get('pod_subs', []).find(x => x.id === s.id) ? 'Following' : 'Follow'}</button></div></div></div><div class="eps"><div style="padding:30px;display:grid;place-items:center"><span class="spin"></span></div></div><div class="mn"></div>`;
    $('[data-sub]', b).onclick = e => { let subs = Store.get('pod_subs', []); if (subs.find(x => x.id === s.id)) subs = subs.filter(x => x.id !== s.id); else subs.unshift(s); Store.set('pod_subs', subs); e.target.textContent = subs.find(x => x.id === s.id) ? 'Following' : 'Follow'; e.target.classList.toggle('pri', !subs.find(x => x.id === s.id)); };
    const pos = ppos();
    itunes(`lookup?id=${s.id}&media=podcast&entity=podcastEpisode&limit=60`).then(d => { const eps = (d.results || []).filter(x => x.wrapperType === 'podcastEpisode' && x.episodeUrl).map(x => ({ id: x.trackId, t: x.trackName, url: x.episodeUrl, date: x.releaseDate, dur: (x.trackTimeMillis || 0) / 1000, desc: x.description || x.shortDescription || '', show: s.n, art: x.artworkUrl600 || s.art }));
      if (!eps.length) { $('.eps', b).innerHTML = empty('podcast', 'No episodes', ''); return; }
      const box = $('.eps', b); const drawE = () => { box.innerHTML = `<div class="group">${eps.map((e, i) => { const p = pos[e.id], pct = p && p.d ? Math.min(100, p.t / p.d * 100) : 0, playing = PCUR && PCUR.id === e.id && !PA.paused;
        return `<div class="row"><button class="tx" data-ep="${i}" style="text-align:left"><small>${new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</small><b>${esc(e.t)}</b><small>${esc(e.desc.slice(0, 110))}</small><small class="num">${e.dur ? fmtT(e.dur) : ''}${pct > 2 ? ` · ${pct > 95 ? 'Played' : Math.round(100 - pct) + '% left'}` : ''}</small></button><button data-pl="${i}" aria-label="Play" style="width:40px;height:40px;border-radius:50%;background:var(--sunk);display:grid;place-items:center;flex:none">${svg(playing ? 'pause10' : 'play10', 'style="width:18px;height:18px"')}</button></div>`; }).join('')}</div>`;
        $$('[data-pl]', box).forEach(x => x.onclick = () => { HW.tap(); podPlay(eps[+x.dataset.pl]); setTimeout(() => { drawE(); $('.mn', b).innerHTML = mini(); bindMini(b, ctx); }, 120); });
        $$('[data-ep]', box).forEach(x => x.onclick = () => { podPlay(eps[+x.dataset.ep]); ctx.push(podPlayer()); }); };
      drawE(); const upd = () => { if (!b.isConnected) return document.removeEventListener('pod-t', upd); }; document.addEventListener('pod-t', upd); })
      .catch(e => { $('.eps', b).innerHTML = ''; $('.eps', b).append(errBox(e, () => ctx.replace(podShow(ctx, s)))); });
    $('.mn', b).innerHTML = mini(); bindMini(b, ctx); } }; }
  const showRow = s => `<button class="row" data-sh="${s.id}"><img src="${esc(art(s.art, 100))}" alt="" style="width:56px;height:56px;border-radius:12px;flex:none;background:var(--sunk)"><span class="tx"><b>${esc(s.n)}</b><small>${esc(s.a || '')}${s.g ? ' · ' + esc(s.g) : ''}</small></span>${svg('chev', 'class="chev"')}</button>`;
  const SH = {}; const toShow = x => (SH[x.collectionId] = { id: x.collectionId, n: x.collectionName, a: x.artistName, art: x.artworkUrl600 || x.artworkUrl100, g: x.primaryGenreName });
  function podHome(ctx) { return { title: 'Podcasts', render(b, v) { let tab = 'top';
    const draw = async () => { const box = $('.px', b), q = $('.sbar input', b).value.trim();
      if (!q && tab === 'mine') { const subs = Store.get('pod_subs', []); subs.forEach(s => SH[s.id] = s); box.innerHTML = subs.length ? `<div class="group">${subs.map(showRow).join('')}</div>` : empty('podcast', 'Not following any shows', 'Find a show and tap Follow.'); return; }
      box.innerHTML = '<div style="padding:30px;display:grid;place-items:center"><span class="spin"></span></div>';
      const term = q || { top: 'podcast', news: 'news', learn: 'learning', ar: 'بودكاست', sport: 'football' }[tab];
      try { const d = await itunes(`search?media=podcast&limit=30&term=${encodeURIComponent(term)}${tab === 'ar' && !q ? '&country=jo' : ''}`); const list = (d.results || []).map(toShow);
        if ($('.sbar input', b).value.trim() !== q) return; box.innerHTML = list.length ? `<div class="group">${list.map(showRow).join('')}</div>` : empty('search', 'No shows found', ''); }
      catch (e) { box.innerHTML = ''; box.append(errBox(e, draw)); } };
    b.innerHTML = `${field('Search podcasts')}<div class="seg">${[['top', 'Top'], ['news', 'News'], ['learn', 'Learn'], ['sport', 'Sport'], ['ar', 'عربي'], ['mine', 'Following']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="px"></div><div class="mn"></div>`;
    let tm; bindField(b, { onInput: () => { clearTimeout(tm); tm = setTimeout(draw, 450); }, onSubmit: draw });
    $$('[data-t]', b).forEach(x => x.onclick = () => { tab = x.dataset.t; $$('[data-t]', b).forEach(y => y.classList.toggle('on', y === x)); draw(); });
    b.addEventListener('click', e => { const s = e.target.closest('[data-sh]'); if (s && SH[s.dataset.sh]) { HW.tap(); ctx.push(podShow(ctx, SH[s.dataset.sh])); } });
    const mn = () => { $('.mn', b).innerHTML = mini(); bindMini(b, ctx); }; draw(); mn(); v.onShow = mn; } }; }
  app({ id: 'podcasts', name: 'Podcasts', icon: 'app_podcasts', color: ['#c77dff', '#7b2cbf'], group: 'Media', net: true, desc: 'Millions of free shows', size: '28 KB', more: 'Search the Apple Podcasts directory, follow shows and listen in the background. Your place in every episode is saved.', open(ctx) { ctx.push(podHome(ctx)); } });

  // =====================================================================
  // MAGNIFIER + LEVEL
  // =====================================================================
  app({ id: 'magnifier', name: 'Magnifier', icon: 'app_magnifier', color: ['#3a3a3c', '#1c1c1e'], group: 'Tools', desc: 'Zoom in on small text with the camera', size: '8 KB', open(ctx) { let stream = null; ctx.push({ title: 'Magnifier', large: false, render(b, v) {
    v.vb.style.overflow = 'hidden'; b.style.height = '100%'; b.innerHTML = `<div class="mg-v"><video playsinline muted autoplay></video><div class="mg-bar"><button data-frz aria-label="Freeze">${svg('pause10')}</button><input type="range" min="1" max="8" step="0.1" value="2" data-z aria-label="Zoom"><button data-tc aria-label="Light">${svg('torch')}</button></div></div>`;
    const vd = $('video', b), z = $('[data-z]', b); let track = null, frozen = false, torch = false;
    const zoom = () => { const n = +z.value, cap = track && track.getCapabilities ? track.getCapabilities() : {}; if (cap.zoom) { track.applyConstraints({ advanced: [{ zoom: Math.min(cap.zoom.max, Math.max(cap.zoom.min, n)) }] }).catch(() => {}); vd.style.transform = ''; } else vd.style.transform = `scale(${n})`; };
    z.oninput = zoom;
    $('[data-frz]', b).onclick = e => { frozen = !frozen; frozen ? vd.pause() : vd.play(); e.currentTarget.classList.toggle('on', frozen); e.currentTarget.innerHTML = svg(frozen ? 'play10' : 'pause10'); };
    $('[data-tc]', b).onclick = e => { const cap = track && track.getCapabilities ? track.getCapabilities() : {}; if (cap.torch) { torch = !torch; track.applyConstraints({ advanced: [{ torch }] }).catch(() => {}); e.currentTarget.classList.toggle('on', torch); } else if (NAT && NAT.torch) { HW.torch = !HW.torch; NAT.torch(HW.torch); e.currentTarget.classList.toggle('on', HW.torch); } else toast('No light on this camera'); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { b.innerHTML = empty('camera', 'No camera here', 'Magnifier needs a camera.'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false }).then(s => { stream = s; track = s.getVideoTracks()[0]; vd.srcObject = s; zoom(); })
      .catch(() => { b.innerHTML = `<div style="padding-top:40px">${empty('camera', 'Camera not allowed', 'Allow camera access for QOS to use Magnifier.')}</div>`; });
    v.onLeave = () => { stream && stream.getTracks().forEach(t => t.stop()); }; } }); },
    hide() { $$('.mg-v video').forEach(v => v.srcObject && v.srcObject.getTracks().forEach(t => t.stop())); } });
  app({ id: 'level', name: 'Level', icon: 'app_level', color: ['#1c1c1e', '#000'], group: 'Tools', desc: 'Spirit level using the motion sensor', size: '5 KB', open(ctx) { ctx.push({ title: 'Level', large: false, render(b, v) {
    v.vb.style.overflow = 'hidden'; b.style.height = '100%'; b.innerHTML = `<div class="lv"><div class="ring"><div class="bub"></div></div><b class="num">0°</b><small style="opacity:.7" data-msg>Lay the phone flat</small></div>`;
    const lv = $('.lv', b), bub = $('.bub', b), deg = $('b', b), msg = $('[data-msg]', b); let got = false;
    const on = e => { if (e.beta == null) return; got = true; const x = Math.max(-45, Math.min(45, e.gamma || 0)), y = Math.max(-45, Math.min(45, (e.beta || 0)));
      const flat = Math.abs(e.beta) < 50; let a; if (flat) { bub.style.transform = `translate(${-x * 2.6}px,${-y * 2.6}px)`; a = Math.round(Math.hypot(x, y)); } else { bub.style.transform = `translate(${-x * 2.6}px,0)`; a = Math.round(Math.abs(e.gamma || 0)); }
      deg.textContent = a + '°'; lv.classList.toggle('flat', a === 0); msg.textContent = a === 0 ? 'Level' : flat ? 'Lay the phone flat' : 'Hold the phone upright'; if (a === 0) HW.tap(); };
    const start = () => { addEventListener('deviceorientation', on); setTimeout(() => { if (!got) msg.textContent = 'No motion sensor here. Open QOS on a phone.'; }, 2000); };
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { msg.innerHTML = '<button class="btn" style="background:#fff;color:#000" data-ok>Allow motion sensor</button>'; $('[data-ok]', b).onclick = () => DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') { msg.textContent = 'Lay the phone flat'; start(); } else msg.textContent = 'Motion access was not allowed'; }).catch(() => msg.textContent = 'Motion access was not allowed'); }
    else start(); v.onLeave = () => removeEventListener('deviceorientation', on); } }); } });

  // =====================================================================
  // MORE WEB APPS (each checked: allows embedding and renders inside QOS)
  // =====================================================================
  const MORE = [
    ['pixlr', 'Pixlr', 'https://pixlr.com/x/', 'Quick photo editor with AI tools', 'Create'],
    ['sketchio', 'Sketchpad', 'https://sketch.io/sketchpad', 'Draw, paint and design', 'Create'],
    ['stellarium', 'Stellarium', 'https://stellarium-web.org', 'Planetarium: the night sky, live', 'Learn'],
    ['earth', 'Earth Wind Map', 'https://earth.nullschool.net', 'Live winds and weather on a globe', 'Learn'],
    ['geo3d', 'GeoGebra 3D', 'https://www.geogebra.org/3d', 'Graph in three dimensions', 'Learn'],
    ['desmossci', 'Scientific Calc', 'https://www.desmos.com/scientific', 'Desmos scientific calculator', 'Tools'],
    ['seterra', 'Seterra', 'https://www.seterra.com', 'Geography map quizzes', 'Learn'],
    ['blockly', 'Blockly Games', 'https://blockly.games', 'Learn to code with blocks', 'Learn'],
    ['kahoot', 'Kahoot!', 'https://kahoot.it', 'Join a game with a PIN', 'Learn'],
    ['sporcle', 'Sporcle', 'https://www.sporcle.com', 'Trivia quizzes on everything', 'Games'],
    ['crossword', 'Crossword Labs', 'https://crosswordlabs.com', 'Play and make crosswords', 'Games'],
    ['solitr', 'Solitaire', 'https://www.solitr.com', 'Klondike, Spider and FreeCell', 'Games'],
    ['minesweeper', 'Minesweeper Online', 'https://www.minesweeperonline.com', 'The classic, with leaderboards', 'Games'],
    ['psudoku', 'Sudoku Puzzles', 'https://www.puzzle-sudoku.com', 'New sudoku every day', 'Games'],
    ['drawasaurus', 'Drawasaurus', 'https://www.drawasaurus.org', 'Draw and guess with players online', 'Games'],
    ['playpager', 'Playpager', 'https://playpager.com', 'Board, card and puzzle games', 'Games'],
    ['mathgames', 'Math Is Fun Games', 'https://www.mathsisfun.com/games/', 'Puzzle, logic and math games', 'Games']];
  MORE.forEach(([id, name, url, desc, cat]) => { const aid = 'w_' + id; if (APPS[aid]) return; G['wa_' + id] = `<image href="${logo(url)}" x="-1" y="-1" width="26" height="26"/>`;
    app({ id: aid, name, icon: 'wa_' + id, color: ['#ffffff', '#f2f2f4'], group: cat === 'Games' ? 'Games' : 'Apps', net: true, web: url, desc, size: 'Web app', more: `Runs ${host(url)} inside QOS. Its own terms and privacy policy apply.`,
      open(ctx) { ctx.push({ title: name, large: false, actions: [{ icon: 'refresh', fn: () => { const f = $('iframe', ctx.top().body); if (f) f.src = f.src; } }], render(b, v) { v.vb.style.overflow = 'hidden'; v.vb.style.paddingBottom = '0'; b.style.height = '100%';
        b.innerHTML = `<iframe data-wa src="${esc(url)}" sandbox="${SANDBOX}" allow="fullscreen; autoplay; clipboard-read; clipboard-write; encrypted-media; gamepad; accelerometer; gyroscope; microphone; camera" style="width:100%;height:100%;border:0;background:#fff"></iframe>`; } }); } }); });

  if (!S.apps10) { ['code', 'reminders', 'books', 'podcasts'].forEach(id => { if (!S.installed.includes(id)) S.installed.push(id); }); S.apps10 = true; save(); }
})();
