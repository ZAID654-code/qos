// QOS 6 · games · © 2026 Zaid
// Game logic from QOS 5, running inside the QOS 6 window system through a small adapter.
const APPG = {};
HW.beep = (f, d, v) => HW.tone(f, d, v, 'square'); HW.click = () => HW.tap();
// ---------- tiny 1-bit canvas engine ----------
const best = (id, v) => { const k = 'best:' + id, b = Store.get(k, 0); if (v != null && v > b) { Store.set(k, v); return v; } return b; };
function gameBox(w, id, W, H, ctlHTML = '') {
  w.body.classList.add('game'); w.body.innerHTML = `<div class="gtop"><b class="mono" data-sc>0</b><small>BEST <b class="mono" data-best>${best(id)}</b></small></div><div class="gwrap"><canvas width="${W}" height="${H}"></canvas></div><div class="gctl">${ctlHTML}</div>`;
  const c = $('canvas', w.body), x = c.getContext('2d'), wrap = $('.gwrap', w.body);
  const fit = () => { const r = wrap.getBoundingClientRect(), k = Math.max(1, Math.min((r.width - 22) / W, (r.height - 22) / H)); c.style.width = Math.floor(W * k) + 'px'; c.style.height = Math.floor(H * k) + 'px'; }; new ResizeObserver(fit).observe(wrap); requestAnimationFrame(fit); x.imageSmoothingEnabled = false; x.font = '10px VT323, monospace'; x.textBaseline = 'top';
  const G = { c, x, W, H, sc: 0, score(v) { G.sc = v; $('[data-sc]', w.body).textContent = v; }, over() { const b = best(id, G.sc); $('[data-best]', w.body).textContent = b; HW.buzz([60, 40, 60]); },
    cls() { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000'; }, R: (a, b, ww, hh) => x.fillRect(Math.round(a), Math.round(b), ww, hh),
    text(t, a, b, size = 10, center) { x.font = size + 'px VT323, monospace'; x.textAlign = center ? 'center' : 'left'; x.fillText(t, a, b); },
    dither(a, b, ww, hh) { for (let yy = 0; yy < hh; yy++) for (let xx = (yy % 2); xx < ww; xx += 2) x.fillRect(a + xx, b + yy, 1, 1); },
    pos(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; } };
  let raf = 0, last = 0; G.loop = fn => { cancelAnimationFrame(raf); const step = t => { if (!w.el.isConnected) return; if (WM.cur === id && !w.el.hidden) { const dt = Math.min(50, t - (last || t)); fn(dt / 16.67); } last = t; raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  G.stop = () => cancelAnimationFrame(raf); w.stopGame = G.stop; return G; }
const banner = (G, a, b) => { G.x.fillStyle = '#fff'; G.R(G.W / 2 - 56, G.H / 2 - 18, 112, 36); G.x.fillStyle = '#000'; G.x.strokeStyle = '#000'; G.x.lineWidth = 2; G.x.strokeRect(G.W / 2 - 56, G.H / 2 - 18, 112, 36); G.text(a, G.W / 2, G.H / 2 - 14, 14, true); G.text(b, G.W / 2, G.H / 2 + 2, 10, true); };
const gameClose = { close(w) { w.stopGame && w.stopGame(); } };

// ---------- Blocks ----------
const PIECES = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
APPG.blocks = Object.assign({ open(w) { this.start(w); },
  start(w) { const G = gameBox(w, 'blocks', 120, 168, `<button data-k="L">◀</button><button data-k="T">⟳</button><button data-k="R">▶</button><button data-k="D">▼</button><button data-k="X">⤓</button>`);
    const B = Array.from({ length: 21 }, () => Array(10).fill(0)); let cur, nx = PIECES[Math.floor(Math.random() * 7)], px, py, t = 0, lines = 0, dead = false;
    const rot = p => p[0].map((_, i) => p.map(r => r[i]).reverse()), fits = (p, a, b) => p.every((r, i) => r.every((v, j) => !v || (b + i < 21 && a + j >= 0 && a + j < 10 && (b + i < 0 || !B[b + i][a + j]))));
    const spawn = () => { cur = nx; nx = PIECES[Math.floor(Math.random() * 7)]; px = 5 - Math.ceil(cur[0].length / 2); py = -1; if (!fits(cur, px, py + 1)) { dead = true; G.over(); } };
    const lock = () => { cur.forEach((r, i) => r.forEach((v, j) => { if (v && py + i >= 0) B[py + i][px + j] = 1; })); let n = 0; for (let y = 20; y >= 0; y--) if (B[y].every(Boolean)) { B.splice(y, 1); B.unshift(Array(10).fill(0)); n++; y++; }
      if (n) { lines += n; G.score(G.sc + [0, 100, 300, 500, 800][n] * (1 + Math.floor(lines / 10))); HW.beep(520 + n * 120, .08, .1); } else HW.click(); spawn(); };
    const act = k => { if (dead) { if (k === 'T' || k === 'X') this.start(w); return; } if (k === 'L' && fits(cur, px - 1, py)) px--; if (k === 'R' && fits(cur, px + 1, py)) px++;
      if (k === 'T') { const r = rot(cur); for (const dx of [0, -1, 1, -2, 2]) if (fits(r, px + dx, py)) { cur = r; px += dx; break; } }
      if (k === 'D') { if (fits(cur, px, py + 1)) { py++; G.score(G.sc + 1); } else lock(); } if (k === 'X') { while (fits(cur, px, py + 1)) { py++; G.score(G.sc + 2); } lock(); } };
    $$('.gctl [data-k]', w.body).forEach(b => press(b, () => act(b.dataset.k)));
    let s0 = null; G.c.onpointerdown = e => s0 = [e.clientX, e.clientY, Date.now()]; G.c.onpointerup = e => { if (!s0) return; const dx = e.clientX - s0[0], dy = e.clientY - s0[1]; s0 = null; if (Math.abs(dx) < 15 && Math.abs(dy) < 15) act('T'); else if (Math.abs(dx) > Math.abs(dy)) for (let i = 0; i < Math.min(5, Math.round(Math.abs(dx) / 24) || 1); i++) act(dx > 0 ? 'R' : 'L'); else if (dy > 0) act('X'); };
    w.key = e => { const k = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'T', ArrowDown: 'D', ' ': 'X' }[e.key]; if (k) { e.preventDefault(); act(k); } };
    spawn(); G.score(0);
    G.loop(dt => { if (!dead) { t += dt; if (t > Math.max(6, 40 - Math.floor(lines / 10) * 4)) { t = 0; if (fits(cur, px, py + 1)) py++; else lock(); } }
      G.cls(); G.R(80, 0, 1, 168); for (let y = 1; y < 21; y++) for (let x = 0; x < 10; x++) if (B[y][x]) { G.R(x * 8, (y - 1) * 8, 7, 7); }
      if (cur && !dead) { let gy = py; while (fits(cur, px, gy + 1)) gy++; cur.forEach((r, i) => r.forEach((v, j) => { if (v && gy + i > 0) G.dither(( px + j) * 8, (gy + i - 1) * 8, 7, 7); if (v && py + i > 0) G.R((px + j) * 8, (py + i - 1) * 8, 7, 7); })); }
      G.text('NEXT', 86, 2, 10); nx.forEach((r, i) => r.forEach((v, j) => v && G.R(88 + j * 6, 16 + i * 6, 5, 5)));
      G.text('LINES', 86, 44, 10); G.text(String(lines), 86, 54, 14); G.text('LEVEL', 86, 76, 10); G.text(String(1 + Math.floor(lines / 10)), 86, 86, 14);
      if (dead) banner(G, 'GAME OVER', 'tap ⟳ to restart'); }); } }, gameClose);

// ---------- Flappy ----------
APPG.flappy = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'flappy', 144, 220);
  let y = 100, v = 0, pipes = [], t = 0, state = 'ready';
  const flap = () => { if (state === 'dead') { if (Date.now() - G.deadAt > 500) this.start(w); return; } if (state === 'ready') state = 'play'; v = -3.4; HW.beep(700, .04, .05); };
  G.c.onpointerdown = e => { e.preventDefault(); flap(); }; w.key = e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } }; G.score(0);
  G.loop(dt => { G.cls(); if (state === 'play') { v += .2 * dt; y += v * dt; t += dt; if (t > 85) { t = 0; pipes.push({ x: 144, g: 40 + Math.random() * 110, s: false }); }
      pipes.forEach(p => { p.x -= 1.3 * dt; if (!p.s && p.x < 30) { p.s = true; G.score(G.sc + 1); HW.beep(900, .05, .06); } }); pipes = pipes.filter(p => p.x > -24);
      if (y > 206 || y < 0 || pipes.some(p => p.x < 38 && p.x + 22 > 28 && (y < p.g - 26 || y + 8 > p.g + 26))) { state = 'dead'; G.deadAt = Date.now(); G.over(); } }
    else if (state === 'ready') y = 100 + Math.sin(Date.now() / 200) * 4;
    pipes.forEach(p => { G.R(p.x, 0, 22, p.g - 26); G.R(p.x - 2, p.g - 32, 26, 6); G.R(p.x, p.g + 26, 22, 220); G.R(p.x - 2, p.g + 26, 26, 6); });
    G.dither(0, 210, 144, 10); G.R(0, 210, 144, 1);
    G.R(28, y, 10, 8); G.x.fillStyle = '#fff'; G.R(34, y + 1, 2, 2); G.R(29, y + (v < 0 ? 3 : 5), 4, 2); G.x.fillStyle = '#000'; G.R(38, y + 4, 3, 2);
    G.text(String(G.sc), 72, 10, 20, true); if (state === 'ready') banner(G, 'FLAPPY', 'tap to fly'); if (state === 'dead') banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);

// ---------- Bricks ----------
APPG.bricks = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'bricks', 160, 220);
  let px = 60, bx = 80, by = 180, vx = 1.4, vy = -1.8, lives = 3, br = [], stuck = true, lvl = 1;
  const build = () => { br = []; for (let r = 0; r < 5 + Math.min(lvl, 3); r++) for (let c = 0; c < 8; c++) br.push({ x: c * 20 + 1, y: 20 + r * 8, a: 1 }); }; build();
  const mv = e => { px = Math.max(0, Math.min(124, G.pos(e)[0] - 18)); if (stuck) bx = px + 18; };
  G.c.onpointermove = mv; G.c.onpointerdown = e => { mv(e); if (stuck) { stuck = false; } if (lives <= 0) this.start(w); }; G.score(0);
  w.key = e => { if (e.key === 'ArrowLeft') px = Math.max(0, px - 10); if (e.key === 'ArrowRight') px = Math.min(124, px + 10); if (e.key === ' ') stuck = false; };
  G.loop(dt => { G.cls(); if (lives > 0) { if (stuck) { bx = px + 18; by = 200; } else { bx += vx * dt; by += vy * dt;
      if (bx < 2 || bx > 156) { vx = -vx; bx = Math.max(2, Math.min(156, bx)); HW.click(); } if (by < 2) { vy = Math.abs(vy); HW.click(); }
      if (by > 202 && by < 208 && bx > px - 2 && bx < px + 38) { vy = -Math.abs(vy); vx = (bx - px - 18) / 9; HW.beep(440, .03, .05); }
      if (by > 222) { lives--; stuck = true; vx = 1.4; vy = -1.8 - lvl * .2; HW.buzz(120); if (lives <= 0) G.over(); }
      for (const b of br) if (b.a && bx > b.x && bx < b.x + 18 && by > b.y && by < b.y + 6) { b.a = 0; vy = -vy; G.score(G.sc + 10); HW.beep(660 + (b.y % 40) * 5, .03, .05); break; }
      if (br.every(b => !b.a)) { lvl++; build(); stuck = true; } } }
    br.forEach((b, i) => { if (b.a) (Math.floor(i / 8) % 2 ? G.dither(b.x, b.y, 18, 6) : G.R(b.x, b.y, 18, 6)); });
    G.R(px, 206, 36, 4); G.R(bx - 2, by - 2, 4, 4); for (let i = 0; i < lives; i++) G.R(150 - i * 8, 4, 5, 5); G.text('L' + lvl, 4, 2, 10);
    if (stuck && lives > 0) G.text('tap to launch', 80, 150, 10, true); if (lives <= 0) banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);

// ---------- Pong ----------
APPG.pong = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'pong', 160, 220);
  let px = 60, cx = 60, bx = 80, by = 110, vx = 1.2, vy = 1.8, me = 0, cpu = 0, wait = 60;
  G.c.onpointermove = e => px = Math.max(0, Math.min(124, G.pos(e)[0] - 18)); G.c.onpointerdown = e => { G.c.onpointermove(e); if (me >= 7 || cpu >= 7) this.start(w); };
  w.key = e => { if (e.key === 'ArrowLeft') px = Math.max(0, px - 12); if (e.key === 'ArrowRight') px = Math.min(124, px + 12); };
  const serve = d => { bx = 80; by = 110; vx = (Math.random() - .5) * 2.4; vy = d * (1.8 + (me + cpu) * .08); wait = 50; };
  G.loop(dt => { G.cls(); for (let x = 0; x < 160; x += 8) G.R(x, 110, 4, 1);
    if (me < 7 && cpu < 7) { cx += Math.sign(bx - 18 - cx) * Math.min(Math.abs(bx - 18 - cx), 1.35 * dt);
      if (wait > 0) wait -= dt; else { bx += vx * dt; by += vy * dt; if (bx < 2 || bx > 158) { vx = -vx; HW.click(); }
        if (vy > 0 && by > 202 && by < 210 && bx > px - 2 && bx < px + 38) { vy = -Math.abs(vy) * 1.04; vx = (bx - px - 18) / 8; HW.beep(500, .03, .05); }
        if (vy < 0 && by < 18 && by > 10 && bx > cx - 2 && bx < cx + 38) { vy = Math.abs(vy) * 1.04; vx = (bx - cx - 18) / 8; HW.beep(380, .03, .05); }
        if (by > 224) { cpu++; HW.buzz(80); serve(-1); } if (by < -4) { me++; G.score(me); HW.beep(880, .08, .08); serve(1); } } }
    G.R(px, 206, 36, 4); G.R(cx, 10, 36, 4); G.R(bx - 2, by - 2, 4, 4); G.text(String(cpu), 6, 92, 16); G.text(String(me), 6, 114, 16);
    if (me >= 7 || cpu >= 7) { if (!G.done) { G.done = 1; G.sc = me; G.over(); } banner(G, me >= 7 ? 'YOU WIN' : 'CPU WINS', 'tap to play again'); } }); } }, gameClose);

// ---------- Runner ----------
APPG.runner = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'runner', 220, 110);
  let y = 0, v = 0, obs = [], t = 0, sp = 2.2, dist = 0, state = 'ready', duck = false;
  const jump = () => { if (state === 'dead') { if (Date.now() - G.deadAt > 400) this.start(w); return; } state = 'play'; if (y === 0) { v = 4.4; HW.beep(620, .04, .05); } };
  G.c.onpointerdown = e => { e.preventDefault(); const [, py] = G.pos(e); if (py > 80 && state === 'play') duck = true; else jump(); }; G.c.onpointerup = () => duck = false;
  w.key = e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } if (e.key === 'ArrowDown') duck = e.type === 'keydown'; };
  G.loop(dt => { G.cls(); if (state === 'play') { v -= .25 * dt; y = Math.max(0, y + v * dt); if (y === 0) v = 0; dist += sp * dt; sp = 2.2 + dist / 1500; G.score(Math.floor(dist / 10));
      t -= sp * dt; if (t <= 0) { const bird = dist > 800 && Math.random() < .3; obs.push({ x: 230, b: bird, h: bird ? 0 : 10 + Math.random() * 10, w: bird ? 12 : 6 + Math.random() * 8 }); t = 90 + Math.random() * 120; }
      obs.forEach(o => o.x -= sp * dt); obs = obs.filter(o => o.x > -20);
      const dh = duck && y === 0 ? 8 : 16; if (obs.some(o => o.x < 34 && o.x + o.w > 22 && (o.b ? (y + dh > 18 && y < 30) : y < o.h))) { state = 'dead'; G.deadAt = Date.now(); G.over(); } }
    G.R(0, 96, 220, 1); for (let i = 0; i < 220; i += 9) G.R((i - dist) % 220 + (((i - dist) % 220) < 0 ? 220 : 0), 99 + (i % 3), 2, 1);
    obs.forEach(o => { if (o.b) { G.R(o.x, 96 - 26, o.w, 4); G.R(o.x + 2, 96 - 30 + (Math.floor(dist / 20) % 2) * 6, 6, 3); } else { G.R(o.x, 96 - o.h, o.w, o.h); G.R(o.x - 2, 96 - o.h + 4, 2, 4); G.R(o.x + o.w, 96 - o.h + 2, 2, 4); } });
    const dk = duck && y === 0, py = 96 - y - (dk ? 8 : 16); G.R(22, py, dk ? 16 : 10, dk ? 8 : 12); G.R(dk ? 34 : 28, py - (dk ? 0 : 4), 6, 5); const leg = Math.floor(dist / 8) % 2; if (y === 0) { G.R(24 + leg * 4, 96 - 4, 2, 4); } else G.R(24, py + (dk ? 8 : 12), 2, 3);
    G.x.fillStyle = '#fff'; G.R(dk ? 37 : 31, py - (dk ? -1 : 3), 1, 1); G.x.fillStyle = '#000';
    if (state === 'ready') banner(G, 'RUNNER', 'tap to jump · tap low to duck'); if (state === 'dead') banner(G, 'GAME OVER', 'tap to run again'); }); } }, gameClose);

// ---------- Invaders ----------
APPG.invaders = Object.assign({ open(w) { this.start(w); }, start(w) { const G = gameBox(w, 'invaders', 160, 220, '<button data-k="F" style="flex:1">FIRE</button>');
  let px = 74, shots = [], bombs = [], al = [], dir = 1, t = 0, lives = 3, wave = 1, cool = 0;
  const build = () => { al = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) al.push({ x: 14 + c * 16, y: 24 + r * 14, a: 1 }); }; build();
  const fire = () => { if (lives <= 0) return this.start(w); if (cool <= 0) { shots.push({ x: px + 6, y: 196 }); cool = 14; HW.beep(980, .03, .04); } };
  G.c.onpointermove = e => px = Math.max(0, Math.min(147, G.pos(e)[0] - 6)); G.c.onpointerdown = e => { G.c.onpointermove(e); fire(); };
  press($('[data-k="F"]', w.body), fire); w.key = e => { if (e.key === 'ArrowLeft') px = Math.max(0, px - 8); if (e.key === 'ArrowRight') px = Math.min(147, px + 8); if (e.key === ' ') { e.preventDefault(); fire(); } };
  G.loop(dt => { G.cls(); if (lives > 0) { cool -= dt; t += dt; const live = al.filter(a => a.a), speed = Math.max(4, 30 - (32 - live.length) - wave * 3);
      if (t > speed) { t = 0; const edge = live.some(a => (dir > 0 && a.x > 146) || (dir < 0 && a.x < 4)); live.forEach(a => { if (edge) a.y += 6; else a.x += dir * 3; }); if (edge) dir = -dir; HW.beep(120, .02, .03);
        if (live.length && Math.random() < .5 + wave * .1) { const s = live[Math.floor(Math.random() * live.length)]; bombs.push({ x: s.x + 5, y: s.y + 8 }); } }
      shots.forEach(s => s.y -= 4 * dt); bombs.forEach(b => b.y += 1.8 * dt);
      shots = shots.filter(s => { if (s.y < 0) return false; const h = al.find(a => a.a && s.x > a.x - 1 && s.x < a.x + 12 && s.y > a.y && s.y < a.y + 9); if (h) { h.a = 0; G.score(G.sc + 10 * wave); HW.beep(300, .05, .06); return false; } return true; });
      bombs = bombs.filter(b => { if (b.y > 220) return false; if (b.y > 200 && b.y < 210 && b.x > px && b.x < px + 13) { lives--; HW.buzz(150); if (lives <= 0) G.over(); return false; } return true; });
      if (al.some(a => a.a && a.y > 186)) { lives = 0; G.over(); } if (!al.some(a => a.a)) { wave++; build(); } }
    const fr = Math.floor(Date.now() / 400) % 2; al.forEach(a => { if (!a.a) return; G.R(a.x + 2, a.y, 8, 2); G.R(a.x, a.y + 2, 12, 4); G.R(a.x + (fr ? 0 : 2), a.y + 6, 2, 2); G.R(a.x + (fr ? 10 : 8), a.y + 6, 2, 2); G.x.fillStyle = '#fff'; G.R(a.x + 3, a.y + 3, 2, 1); G.R(a.x + 7, a.y + 3, 2, 1); G.x.fillStyle = '#000'; });
    shots.forEach(s => G.R(s.x, s.y, 1, 4)); bombs.forEach(b => { G.R(b.x, b.y, 2, 2); G.R(b.x + 1, b.y + 2, 1, 2); });
    G.R(px, 204, 13, 4); G.R(px + 5, 201, 3, 3); G.R(0, 212, 160, 1); for (let i = 0; i < lives; i++) G.R(4 + i * 10, 215, 7, 3); G.text('W' + wave, 140, 2, 10);
    if (lives <= 0) banner(G, 'GAME OVER', 'tap to play again'); }); } }, gameClose);

// ---------- Sudoku ----------
APPG.sudoku = { open(w) { const s = Store.get('sudoku', null); if (s && !s.done) { Object.assign(w, s); this.draw(w); } else this.pick(w); },
  async pick(w) { const r = await sheet('New Sudoku', ['Easy', 'Medium', 'Hard']); if (r == null || r < 0) { if (!w.p) return closeApp('sudoku'); return; } this.gen(w, [40, 32, 26][r]); this.draw(w); },
  gen(w, givens) { const g = Array(81).fill(0), ok = (i, n) => { const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3; for (let k = 0; k < 9; k++) if (g[r * 9 + k] === n || g[k * 9 + c] === n || g[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === n) return false; return true; };
    const fill = i => { if (i === 81) return true; const ns = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - .5); for (const n of ns) if (ok(i, n)) { g[i] = n; if (fill(i + 1)) return true; g[i] = 0; } return false; }; fill(0);
    const sol = g.slice(), keep = new Set(); const idx = [...Array(81).keys()].sort(() => Math.random() - .5); idx.slice(0, givens).forEach(i => keep.add(i));
    Object.assign(w, { sol, p: g.map((v, i) => keep.has(i) ? v : 0), giv: g.map((v, i) => keep.has(i)), sel: -1, err: 0, done: false, t0: Date.now() }); this.save(w); },
  save(w) { Store.set('sudoku', { sol: w.sol, p: w.p, giv: w.giv, err: w.err, done: w.done, t0: w.t0 }); },
  draw(w) { w.action('New', () => this.pick(w));
    w.body.innerHTML = `<div class="pad" style="align-items:center;gap:8px"><small>Mistakes ${w.err}/3</small><div class="sgrid">${w.p.map((v, i) => { const r = Math.floor(i / 9), c = i % 9, sameN = w.sel >= 0 && v && v === w.p[w.sel];
      return `<button data-i="${i}" class="${w.giv[i] ? 'g' : ''} ${i === w.sel ? 'sel' : ''} ${sameN ? 'same' : ''} ${c % 3 === 2 && c < 8 ? 'br' : ''} ${r % 3 === 2 && r < 8 ? 'bb' : ''} ${v && !w.giv[i] && v !== w.sol[i] ? 'bad' : ''}">${v || ''}</button>`; }).join('')}</div>
      <div class="npad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}<small>${9 - w.p.filter(v => v === n).length || ''}</small></button>`).join('')}<button data-n="0">⌫</button></div></div>`;
    $$('.sgrid [data-i]', w.body).forEach(b => b.onclick = () => { w.sel = +b.dataset.i; HW.click(); this.draw(w); });
    $$('.npad [data-n]', w.body).forEach(b => press(b, () => { const i = w.sel, n = +b.dataset.n; if (i < 0 || w.giv[i] || w.done) return; w.p[i] = n; HW.click();
      if (n && n !== w.sol[i]) { w.err++; HW.buzz(80); if (w.err >= 3) { w.done = true; this.save(w); this.draw(w); return alertBox('Too many mistakes', 'Tap New for another puzzle.'); } }
      this.save(w); this.draw(w); if (w.p.every((v, k) => v === w.sol[k])) { w.done = true; this.save(w); const s = Math.round((Date.now() - w.t0) / 1000); HW.chime && HW.chime(); alertBox('Solved!', `Done in ${Math.floor(s / 60)} min ${s % 60} s.`); } })); } };

// ---------- Tic-tac-toe ----------
APPG.ttt = { open(w) { w.mode = 'cpu'; w.score = { x: 0, o: 0, d: 0 }; this.reset(w); },
  reset(w) { w.b = Array(9).fill(''); w.turn = 'X'; w.over = false; this.draw(w); },
  win(b) { for (const [a, c, d] of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) if (b[a] && b[a] === b[c] && b[a] === b[d]) return [b[a], [a, c, d]]; return b.every(Boolean) ? ['D', []] : null; },
  mm(b, me) { const r = this.win(b); if (r) return { s: r[0] === 'O' ? 1 : r[0] === 'X' ? -1 : 0 }; let bestM = { s: me === 'O' ? -2 : 2 };
    b.forEach((v, i) => { if (v) return; b[i] = me; const s = this.mm(b, me === 'O' ? 'X' : 'O').s; b[i] = ''; if (me === 'O' ? s > bestM.s : s < bestM.s) bestM = { s, i }; }); return bestM; },
  move(w, i) { if (w.over || w.b[i]) return; w.b[i] = w.turn; HW.click(); const r = this.win(w.b);
    if (r) return this.end(w, r); w.turn = w.turn === 'X' ? 'O' : 'X'; this.draw(w);
    if (w.mode === 'cpu' && w.turn === 'O') setTimeout(() => { const free = w.b.map((v, k) => v ? -1 : k).filter(k => k >= 0); const pick = Math.random() < .15 ? free[Math.floor(Math.random() * free.length)] : this.mm(w.b.slice(), 'O').i; this.move(w, pick); }, 350); },
  end(w, r) { w.over = true; w.line = r[1]; w.score[r[0] === 'D' ? 'd' : r[0].toLowerCase()]++; HW.beep(r[0] === 'X' ? 880 : 300, .1, .1); this.draw(w); },
  draw(w) { const r = this.win(w.b); w.body.innerHTML = `<div class="pad" style="align-items:center;gap:10px"><div class="tabs" style="align-self:stretch"><button data-m="cpu" class="${w.mode === 'cpu' ? 'on' : ''}">vs Computer</button><button data-m="2p" class="${w.mode === '2p' ? 'on' : ''}">2 players</button></div>
      <b class="mono" style="font-size:22px">X ${w.score.x} · O ${w.score.o} · Draw ${w.score.d}</b><div class="tttb">${w.b.map((v, i) => `<button data-i="${i}" class="${r && r[1].includes(i) ? 'win' : ''}">${v}</button>`).join('')}</div>
      <b>${r ? (r[0] === 'D' ? 'Draw!' : r[0] + ' wins!') : w.turn + '’s turn'}</b>${w.over ? '<button class="btn def" data-again>Play again</button>' : ''}</div>`;
    $$('[data-i]', w.body).forEach(b => b.onclick = () => { if (w.mode === 'cpu' && w.turn === 'O') return; this.move(w, +b.dataset.i); });
    $$('[data-m]', w.body).forEach(b => b.onclick = () => { w.mode = b.dataset.m; this.reset(w); }); const a = $('[data-again]', w.body); if (a) a.onclick = () => this.reset(w); } };

// ---------- Memory ----------
APPG.memory = { open(w) { this.reset(w); }, reset(w) { const pics = ['blocks', 'bird', 'run', 'alien', 'cloud', 'music', 'camera', 'clock'];
    w.cards = [...pics, ...pics].sort(() => Math.random() - .5).map(p => ({ p, up: false, done: false })); w.flips = 0; w.pick = []; w.t0 = Date.now(); this.draw(w); },
  draw(w) { w.body.innerHTML = `<div class="pad" style="align-items:center;gap:10px"><b class="mono" style="font-size:22px">Moves ${w.flips} · Best ${best('memory') ? 99 - best('memory') : '–'}</b><div class="memb">${w.cards.map((c, i) => `<button data-i="${i}" class="${c.up || c.done ? 'up' : ''} ${c.done ? 'done' : ''}">${c.up || c.done ? svg(c.p) : ''}</button>`).join('')}</div><button class="btn" data-n>New game</button></div>`;
    $('[data-n]', w.body).onclick = () => this.reset(w);
    $$('[data-i]', w.body).forEach(b => b.onclick = () => { const c = w.cards[b.dataset.i]; if (c.up || c.done || w.pick.length === 2) return; c.up = true; w.pick.push(c); HW.click(); this.draw(w);
      if (w.pick.length === 2) { w.flips++; const [a, d] = w.pick; setTimeout(() => { if (a.p === d.p) { a.done = d.done = true; HW.beep(880, .06, .08); } a.up = d.up = false; w.pick = []; this.draw(w);
        if (w.cards.every(x => x.done)) { best('memory', 99 - w.flips); alertBox('All pairs found!', `${w.flips} moves.`); } }, a.p === d.p ? 250 : 700); } }); } };

// ---------- Word ----------
const WORDS = 'about above actor adapt admit adult after again agent agree ahead alarm album alert alive allow alone along alter amber angel anger angle angry apart apple apply arena argue arise armor array arrow aside asset audio audit avoid award aware badge baker basic beach beard beast begin being below bench berry birth black blade blame blank blast blend bless blind block blood bloom board boost bound brain brand brave bread break brick bride brief bring broad brown brush build bunch burst buyer cabin cable camel candy cargo carry catch cause chain chair chalk charm chart chase cheap check cheek chess chest chief child chill civil claim class clean clear clerk click cliff climb clock close cloud coach coast color couch could count court cover craft crane crash cream crime crisp cross crowd crown crush curve cycle daily dance dealt death debut delay depth diary dirty doubt dough draft drain drama dream dress drink drive eager eagle early earth eight elbow elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fancy feast fence fever field fifth fight final flame flash fleet flesh float flood floor flour fluid focus force forge forth found frame fresh front frost fruit funny ghost giant given glass globe glory glove grace grade grain grand grant grape graph grass great green greet grief group guard guess guest guide habit happy harsh heart heavy hello hobby honey honor horse hotel house human humor ideal image index inner input issue jelly jewel joint judge juice knife knock known label large laser later laugh layer learn lemon level light limit linen lions local logic loose lucky lunch magic major maker march match maybe mayor medal media melon metal meter might minor model money month moral motor mount mouse mouth movie music nerve never night noble noise north novel nurse ocean offer often olive onion opera orbit order organ other ought outer owner paint panel paper party pasta patch peace peach pearl phase phone photo piano piece pilot pitch pixel pizza place plain plane plant plate point polar pound power press price pride prime print prize proof proud queen quick quiet quite radio raise rally range rapid ratio reach ready realm relax reply rider ridge right river roast robot rocky round route royal rural salad sauce scale scene scope score scout sense serve seven shade shake shape share shark sharp sheep shelf shell shift shine shirt shock shore short shout sight skill skirt sleep slice smart smile smoke snake solar solid solve sound south space spare spark speak speed spend spice spine sport staff stage stamp stand start state steam steel stick still stone store storm story strip study style sugar suite sunny super sweet swift sword table taste teach thank theme thick thing think third throw tiger title toast today topic total touch tough tower track trade train treat trend trial tribe truck trust truth twice uncle under union unity upper urban usual valid value video virus visit vital vivid vocal voice waste watch water whale wheat wheel where white whole woman world worry worth would write wrong yield young youth zebra'.split(' ');
APPG.word = { open(w) { const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), s = Store.get('word', null);
    if (s && s.day === day) Object.assign(w, s); else Object.assign(w, { day, ans: WORDS[(day * 7919) % WORDS.length], rows: [], cur: '', done: false, practice: false }); this.draw(w);
    w.key = e => { if (e.ctrlKey || e.metaKey) return; if (/^[a-z]$/i.test(e.key)) this.k(w, e.key.toLowerCase()); if (e.key === 'Backspace') this.k(w, '⌫'); if (e.key === 'Enter') this.k(w, '↵'); }; },
  save(w) { if (!w.practice) Store.set('word', { day: w.day, ans: w.ans, rows: w.rows, cur: '', done: w.done }); },
  marks(g, a) { const r = Array(5).fill('x'), left = a.split(''); g.split('').forEach((c, i) => { if (c === a[i]) { r[i] = 'g'; left[i] = null; } }); g.split('').forEach((c, i) => { if (r[i] === 'g') return; const j = left.indexOf(c); if (j >= 0) { r[i] = 'y'; left[j] = null; } }); return r; },
  k(w, c) { if (w.done) return; HW.click(); if (c === '⌫') w.cur = w.cur.slice(0, -1); else if (c === '↵') { if (w.cur.length < 5) return HW.buzz(40); w.rows.push(w.cur); const won = w.cur === w.ans; w.cur = '';
      if (won || w.rows.length === 6) { w.done = true; setTimeout(() => alertBox(won ? 'You got it!' : 'Out of tries', won ? `In ${w.rows.length} of 6.${w.practice ? '' : ' New word tomorrow.'}` : `The word was ${w.ans.toUpperCase()}.`), 400); if (won) best('word', (best('word') || 0) + 1); } this.save(w); }
    else if (w.cur.length < 5) w.cur += c; this.draw(w); },
  draw(w) { w.action(w.practice ? 'Daily' : 'Practice', () => { if (w.practice) { w.key = null; this.open(w); } else { Object.assign(w, { practice: true, ans: WORDS[Math.floor(Math.random() * WORDS.length)], rows: [], cur: '', done: false }); this.draw(w); } });
    const st = {}; w.rows.forEach(g => this.marks(g, w.ans).forEach((m, i) => { const c = g[i]; if (st[c] !== 'g') st[c] = m === 'g' ? 'g' : (st[c] === 'y' ? 'y' : m); }));
    const rows = [...w.rows.map(g => [g, this.marks(g, w.ans)]), ...(w.done ? [] : [[w.cur.padEnd(5), null]])]; while (rows.length < 6) rows.push(['     ', null]);
    w.body.innerHTML = `<div class="pad" style="align-items:center;gap:8px;padding-top:6px"><small>${w.practice ? 'PRACTICE' : 'WORD OF THE DAY'} · wins ${best('word')}</small><div class="wgrid">${rows.map(([g, m]) => g.split('').map((c, i) => `<span class="${m ? m[i] : (c.trim() ? 'on' : '')}">${c.trim().toUpperCase()}</span>`).join('')).join('')}</div>
      <div class="kb">${['qwertyuiop', 'asdfghjkl', '↵zxcvbnm⌫'].map(r => `<div>${[...r].map(c => `<button data-c="${c}" class="${st[c] || ''} ${c.length > 0 && '↵⌫'.includes(c) ? 'wide' : ''}">${c.toUpperCase()}</button>`).join('')}</div>`).join('')}</div>
      <small>■ right place · ▧ in the word · □ not in it</small></div>`;
    $$('[data-c]', w.body).forEach(b => press(b, () => this.k(w, b.dataset.c))); } };

// ---------- Simon ----------
APPG.simon = { open(w) { w.seq = []; w.i = 0; w.busy = false; this.draw(w); },
  draw(w) { w.body.innerHTML = `<div class="pad" style="align-items:center;gap:12px"><b class="mono" style="font-size:24px" data-s>Score ${Math.max(0, w.seq.length - 1)} · Best ${best('simon')}</b><div class="simon">${[0, 1, 2, 3].map(i => `<button data-p="${i}" aria-label="Pad ${i + 1}"></button>`).join('')}</div><button class="btn def" data-start>${w.seq.length ? 'Restart' : 'Start'}</button></div>`;
    $('[data-start]', w.body).onclick = () => { w.seq = []; this.next(w); };
    $$('[data-p]', w.body).forEach(b => b.onpointerdown = e => { e.preventDefault(); if (w.busy || !w.seq.length) return; const p = +b.dataset.p; this.flash(w, p);
      if (p !== w.seq[w.i]) { HW.buzz([100, 50, 200]); best('simon', w.seq.length - 1); $('[data-s]', w.body).textContent = 'Wrong! Score ' + (w.seq.length - 1); w.seq = []; return; }
      if (++w.i === w.seq.length) { w.busy = true; setTimeout(() => this.next(w), 700); } }); },
  flash(w, p) { const b = $(`[data-p="${p}"]`, w.body); if (!b) return; b.classList.add('lit'); HW.beep([330, 440, 554, 659][p], .25, .12); setTimeout(() => b.classList.remove('lit'), 260); },
  async next(w) { w.seq.push(Math.floor(Math.random() * 4)); w.i = 0; w.busy = true; const s = $('[data-s]', w.body); if (s) s.textContent = `Score ${w.seq.length - 1} · Best ${best('simon')}`;
    await sleep(500); for (const p of w.seq) { this.flash(w, p); await sleep(Math.max(220, 520 - w.seq.length * 20)); } w.busy = false; } };

// ---------- 2048 ----------
APPG.g2048 = { open(w) { w.action('New', () => this.reset(w)); const s = Store.get('g2048', null); if (s) Object.assign(w, s); else this.reset(w, true); this.draw(w); this.keys(w); },
  reset(w, quiet) { w.b = Array(16).fill(0); w.sc = 0; this.add(w); this.add(w); if (!quiet) this.draw(w); },
  add(w) { const e = w.b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) w.b[e[Math.floor(Math.random() * e.length)]] = Math.random() < .9 ? 2 : 4; },
  move(w, d) { const b = w.b, old = b.join(); let gain = 0;
    for (let r = 0; r < 4; r++) { const idx = [0, 1, 2, 3].map(c => d === 'L' ? r * 4 + c : d === 'R' ? r * 4 + 3 - c : d === 'U' ? c * 4 + r : (3 - c) * 4 + r);
      let line = idx.map(i => b[i]).filter(Boolean); for (let i = 0; i < line.length - 1; i++) if (line[i] === line[i + 1]) { line[i] *= 2; gain += line[i]; line.splice(i + 1, 1); }
      idx.forEach((i, k) => b[i] = line[k] || 0); }
    if (b.join() === old) return HW.buzz(20); w.sc += gain; w.best = Math.max(w.best || 0, w.sc); this.add(w); HW.click(); Store.set('g2048', { b, sc: w.sc, best: w.best }); this.draw(w);
    const over = !b.includes(0) && ![0, 1, 2, 3].some(r => [0, 1, 2].some(c => b[r * 4 + c] === b[r * 4 + c + 1] || b[c * 4 + r] === b[(c + 1) * 4 + r]));
    if (over) setTimeout(() => alertBox('Game over', 'Score ' + w.sc + '. Tap New to play again.'), 200); if (b.includes(2048) && !w.won) { w.won = true; alertBox('2048!', 'You did it. Keep going?'); } },
  draw(w) { w.body.innerHTML = `<div class="pad" style="align-items:center"><div style="display:flex;gap:10px"><div class="hero" style="display:block;text-align:center;min-width:110px"><small>SCORE</small><div class="mono" style="font-size:28px">${w.sc}</div></div><div class="hero" style="display:block;text-align:center;min-width:110px"><small>BEST</small><div class="mono" style="font-size:28px">${w.best || 0}</div></div></div><div class="b2048">${w.b.map(v => `<div class="t v${v}">${v || ''}</div>`).join('')}</div><small>Swipe to slide the tiles.</small></div>`;
    const bd = $('.b2048', w.body); let s = null; bd.onpointerdown = e => { s = [e.clientX, e.clientY]; bd.setPointerCapture(e.pointerId); }; bd.onpointerup = e => { if (!s) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; s = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; this.move(w, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }; },
  keys(w) { addEventListener('keydown', e => { if (WM.cur !== 'g2048') return; const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (m) { e.preventDefault(); this.move(w, m); } }); } };

// ---------- Mines ----------
APPG.mines = { open(w) { w.action('New', () => this.reset(w)); this.reset(w); },
  reset(w) { w.n = 9; w.m = 10; w.g = null; w.flag = false; w.over = false; w.t0 = 0; this.draw(w); },
  gen(w, safe) { const N = w.n * w.n, g = Array.from({ length: N }, () => ({ b: 0, o: 0, f: 0, c: 0 })); let k = 0; while (k < w.m) { const i = Math.floor(Math.random() * N); if (i === safe || g[i].b || this.nb(w, safe).includes(i)) continue; g[i].b = 1; k++; }
    g.forEach((c, i) => c.c = this.nb(w, i).filter(j => g[j].b).length); w.g = g; w.t0 = Date.now(); },
  nb(w, i) { const n = w.n, r = Math.floor(i / n), c = i % n, o = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const rr = r + a, cc = c + b; if ((a || b) && rr >= 0 && cc >= 0 && rr < n && cc < n) o.push(rr * n + cc); } return o; },
  open1(w, i) { const c = w.g[i]; if (c.o || c.f) return; c.o = 1; if (!c.c && !c.b) this.nb(w, i).forEach(j => this.open1(w, j)); },
  tap(w, i, long) { if (w.over) return; if (!w.g) this.gen(w, i); const c = w.g[i];
    if (long || w.flag) { if (!c.o) { c.f = !c.f; HW.buzz(20); } return this.draw(w); }
    if (c.f) return; if (c.b) { w.over = true; w.g.forEach(x => { if (x.b) x.o = 1; }); HW.buzz([100, 50, 100]); this.draw(w); return setTimeout(() => alertBox('Boom', 'You hit a mine. Tap New to try again.'), 300); }
    this.open1(w, i); HW.click();
    if (w.g.every(x => x.b || x.o)) { w.over = true; const s = Math.round((Date.now() - w.t0) / 1000), best = Store.get('minesBest', 0); if (!best || s < best) Store.set('minesBest', s); this.draw(w); return setTimeout(() => alertBox('You win!', `Cleared in ${s} s.${!best || s < best ? ' New best!' : ''}`), 200); }
    this.draw(w); },
  draw(w) { const g = w.g || Array.from({ length: w.n * w.n }, () => ({ o: 0, f: 0 })), left = w.m - g.filter(x => x.f).length;
    w.body.innerHTML = `<div class="pad" style="align-items:center"><div style="display:flex;gap:10px;align-items:center"><b class="mono" style="font-size:26px">✸ ${left}</b><button class="btn ${w.flag ? 'def' : ''}" data-flag>⚑ Flag mode</button><small>Best ${Store.get('minesBest', 0) || '–'} s</small></div><div class="mgrid" style="grid-template-columns:repeat(${w.n},1fr)">${g.map((c, i) => `<button data-i="${i}" class="${c.o ? 'o' : ''} ${c.o && c.b ? 'b' : ''}">${c.f && !c.o ? '⚑' : c.o ? (c.b ? '✸' : c.c || '') : ''}</button>`).join('')}</div><small>Tap to open. Hold (or Flag mode) to flag a mine.</small></div>`;
    $('[data-flag]', w.body).onclick = () => { w.flag = !w.flag; this.draw(w); };
    $$('.mgrid button', w.body).forEach(b => press(b, () => this.tap(w, +b.dataset.i), () => this.tap(w, +b.dataset.i, true))); } };

