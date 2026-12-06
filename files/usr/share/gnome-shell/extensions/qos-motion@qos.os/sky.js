// QOS Sky (c) 2026 Zaid. The Living wallpaper: the same soft painted sky as QOS Weather, full screen.
// Cheap on purpose: every cloud, star field and rain/snow layer is painted ONCE into its own texture;
// each frame only slides those textures around on the GPU (no repainting), so it costs almost no CPU.
import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import St from 'gi://St';
import GObject from 'gi://GObject';
import Cairo from 'cairo';

const TAU = Math.PI * 2;
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function painted(w, h, paint) {
    const a = new St.DrawingArea({width: Math.max(2, Math.ceil(w)), height: Math.max(2, Math.ceil(h)), reactive: false});
    a.connect('repaint', area => {
        const cr = area.get_context();
        try { paint(cr, ...area.get_surface_size()); } catch (e) { logError(e, 'QOS sky'); }
        cr.$dispose();
    });
    return a;
}

// top / bottom colour of every sky (same numbers as QOS Weather)
export const SKY = {
    'clear-day': [[0.31, 0.56, 0.93], [0.62, 0.79, 0.98]], 'partly-day': [[0.33, 0.57, 0.90], [0.64, 0.79, 0.96]],
    'clear-night': [[0.20, 0.33, 0.78], [0.42, 0.58, 0.91]], 'partly-night': [[0.19, 0.30, 0.68], [0.40, 0.54, 0.86]],
    'cloud': [[0.42, 0.55, 0.74], [0.70, 0.78, 0.88]], 'cloud-night': [[0.20, 0.27, 0.48], [0.38, 0.46, 0.66]],
    'overcast': [[0.48, 0.52, 0.58], [0.66, 0.69, 0.74]], 'fog': [[0.62, 0.65, 0.70], [0.80, 0.82, 0.85]],
    'drizzle': [[0.52, 0.60, 0.70], [0.74, 0.79, 0.86]], 'rain-light': [[0.48, 0.56, 0.67], [0.72, 0.77, 0.85]],
    'rain': [[0.44, 0.52, 0.64], [0.70, 0.76, 0.84]], 'rain-heavy': [[0.33, 0.40, 0.51], [0.58, 0.64, 0.73]],
    'storm-light': [[0.34, 0.40, 0.51], [0.64, 0.70, 0.79]], 'storm': [[0.30, 0.36, 0.47], [0.62, 0.68, 0.78]],
    'sleet': [[0.50, 0.57, 0.67], [0.74, 0.79, 0.86]], 'hail': [[0.36, 0.42, 0.52], [0.64, 0.69, 0.77]],
    'snow-light': [[0.60, 0.69, 0.82], [0.82, 0.87, 0.93]], 'snow': [[0.62, 0.68, 0.76], [0.82, 0.85, 0.90]],
    'snow-heavy': [[0.62, 0.66, 0.72], [0.80, 0.82, 0.86]], 'blizzard': [[0.72, 0.75, 0.79], [0.88, 0.89, 0.91]],
    'sunrise': [[0.38, 0.46, 0.78], [1.00, 0.76, 0.56]], 'sunset': [[0.30, 0.28, 0.62], [1.00, 0.58, 0.44]],
    'heat': [[0.26, 0.56, 0.96], [1.00, 0.86, 0.62]], 'windy': [[0.36, 0.56, 0.86], [0.68, 0.80, 0.94]],
    'dust': [[0.74, 0.60, 0.42], [0.90, 0.78, 0.58]],
};
// rain: [far, mid, near, speed] · snow: [flakes, size, speed, wind]
export const PRESET = {
    'clear-day': {sun: 1, clouds: 4}, 'clear-night': {moon: 1, clouds: 4, twinkle: 1},
    'partly-day': {sun: 1, clouds: 6}, 'partly-night': {moon: 1, clouds: 6, twinkle: 1},
    'cloud': {clouds: 8}, 'cloud-night': {clouds: 8, stars: 1}, 'overcast': {clouds: 14, grey: 1}, 'fog': {clouds: 9, fog: 5},
    'drizzle': {clouds: 6, rain: [90, 45, 12, 0.75]}, 'rain-light': {clouds: 8, dark: 1, rain: [110, 60, 20, 0.85]},
    'rain': {clouds: 9, dark: 1, rain: [160, 110, 60, 1.0]}, 'rain-heavy': {clouds: 11, dark: 1, rain: [260, 190, 120, 1.35]},
    'storm-light': {clouds: 10, dark: 1, rain: [150, 100, 50, 1.05], bolt: [7, 9]},
    'storm': {clouds: 11, dark: 1, rain: [240, 170, 100, 1.3], bolt: [3, 6]},
    'sleet': {clouds: 8, rain: [130, 80, 30, 0.95], snow: [200, 0.8, 2.2, 0.3]}, 'hail': {clouds: 10, dark: 1, hail: 170, rain: [60, 30, 0, 1.1]},
    'snow-light': {clouds: 5, snow: [230, 0.95, 0.75, 0]}, 'snow': {clouds: 6, snow: [420, 1, 1, 0]},
    'snow-heavy': {clouds: 8, grey: 1, snow: [700, 1.25, 1.25, 0.15]}, 'blizzard': {clouds: 8, grey: 1, snow: [760, 1.05, 2.2, 1.7]},
    'sunrise': {lowSun: 1, clouds: 4, warm: 1}, 'sunset': {lowSun: 1, clouds: 4, warm: 1},
    'heat': {sun: 1, shimmer: 1, clouds: 2}, 'windy': {clouds: 7, gust: 1, windLines: 16},
    'dust': {clouds: 5, tone: [0.86, 0.74, 0.56], dust: 420, haze: 1},
};

// the same sharpening QOS Weather does: golden hour, heatwave, strong wind, dust days
export function liveKind(w, base, night) {
    let k = base;
    try {
        const cur = w.current_condition[0], now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
        const p = t => { const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(t ?? ''); if (!m) return null; let h = +m[1] % 12; if (m[3].toUpperCase() === 'PM') h += 12; return h * 60 + +m[2]; };
        const a = w.weather?.[0]?.astronomy?.[0] ?? {}, rise = p(a.sunrise), set = p(a.sunset);
        const temp = +cur.temp_C || 0, wind = +cur.windspeedKmph || 0, vis = +(cur.visibility ?? 10), hum = +(cur.humidity ?? 50);
        const calm = ['clear-day', 'partly-day', 'cloud', 'clear-night', 'partly-night', 'fog', 'overcast'].includes(k);
        if (calm && vis <= 4 && hum < 45 && wind >= 20) return 'dust';
        if (calm && rise !== null && Math.abs(mins - rise) <= 40) return 'sunrise';
        if (calm && set !== null && Math.abs(mins - set) <= 40) return 'sunset';
        if (['clear-day', 'partly-day', 'cloud'].includes(k) && wind >= 40) return 'windy';
        if (k === 'clear-day' && temp >= 37) return 'heat';
    } catch (_e) {}
    return k;
}

// a soft painted cloud: many wide puffs, painted at quarter size and scaled up so the edges come out soft
function cloudActor(w, h, base, dark, seed) {
    const K = 4, a = painted(w / K, h / K, (cr, sw, sh) => {
        const r_ = rnd(seed);
        for (let i = 0; i < 26; i++) {
            const r = sh * (0.14 + r_() * 0.16);
            const x = 1.7 * r + r_() * Math.max(1, sw - 3.4 * r);
            const y = Math.min(sh - r - 1, Math.max(r + 1, sh * (0.45 + r_() * 0.25 - 0.18 * Math.sin(Math.PI * x / sw))));
            const top = base.map(v => Math.min(1, v + (dark ? 0.04 : 0.06)));
            const g = new Cairo.RadialGradient(x, y - r * 0.2, 0, x, y, r);
            g.addColorStopRGBA(0, ...top, dark ? 0.7 : 0.55); g.addColorStopRGBA(0.7, ...base, dark ? 0.5 : 0.35); g.addColorStopRGBA(1, ...base, 0);
            cr.save(); cr.translate(x, y); cr.scale(1.6, 1.0); cr.translate(-x, -y);
            cr.setSource(g); cr.arc(x, y, r, 0, TAU); cr.fill(); cr.restore();
        }
    });
    a.set_content_scaling_filters(Clutter.ScalingFilter.TRILINEAR, Clutter.ScalingFilter.LINEAR);
    a.set_pivot_point(0, 0); a.set_scale(K, K);
    return a;
}

export const WeatherSky = GObject.registerClass(class QosWeatherSky extends St.Widget {
    _init(params = {}, kind = 'clear-day') {
        super._init({reactive: false, clip_to_allocation: true, layout_manager: new Clutter.FixedLayout(), ...params});
        this._kind = PRESET[kind] ? kind : 'clear-day';
        this._movers = []; this._t0 = GLib.get_monotonic_time();
        this._build();
        this._timeline = new Clutter.Timeline({actor: this, duration: 1000, repeat_count: -1});
        this._timeline.connect('new-frame', () => this._frame());
        this._timeline.start();
        this.connect('destroy', () => { this._timeline?.stop(); this._timeline = null; });
    }

    _build() {
        const W = this.width, H = this.height, k = this._kind, P = PRESET[k], R = rnd(11);
        const [top, bot] = SKY[k] ?? SKY['clear-day'];
        // the still sky: gradient, stars, moon, sun glow, golden-hour sun, dust haze
        this.add_child(painted(W, H, (cr, w, h) => {
            const g = new Cairo.LinearGradient(0, 0, 0, h); g.addColorStopRGB(0, ...top); g.addColorStopRGB(1, ...bot); cr.setSource(g); cr.paint();
            const r2 = rnd(5);
            if (P.moon || P.stars) for (let i = 0; i < (P.moon ? 140 : 60); i++) {
                cr.setSourceRGBA(1, 1, 1, 0.25 + r2() * 0.6); cr.arc(r2() * w, r2() * h * 0.8, 0.6 + r2() * 1.1, 0, TAU); cr.fill();
            }
            if (P.moon) {
                const mx = w * 0.84, my = h * 0.22, s = Math.max(1, h / 700);
                const rg = new Cairo.RadialGradient(mx, my, 0, mx, my, 70 * s); rg.addColorStopRGBA(0, 1, 1, 1, 0.45); rg.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(rg); cr.arc(mx, my, 70 * s, 0, TAU); cr.fill();
                cr.pushGroup(); cr.setSourceRGBA(0.96, 0.97, 1, 0.95); cr.arc(mx, my, 16 * s, 0, TAU); cr.fill();
                cr.setOperator(Cairo.Operator.CLEAR); cr.arc(mx + 7 * s, my - 4 * s, 14 * s, 0, TAU); cr.fill();
                cr.setOperator(Cairo.Operator.OVER); cr.popGroupToSource(); cr.paint();
            }
            if (P.lowSun) {
                const sx = w * 0.7, sy = h * 0.82;
                for (const [rad, a] of [[w * 0.7, 0.35], [w * 0.32, 0.45], [w * 0.12, 0.6]]) {
                    const rg = new Cairo.RadialGradient(sx, sy, 0, sx, sy, rad); rg.addColorStopRGBA(0, 1, 0.9, 0.62, a); rg.addColorStopRGBA(1, 1, 0.7, 0.45, 0);
                    cr.setSource(rg); cr.paint();
                }
                cr.setSourceRGBA(1, 0.95, 0.78, 0.95); cr.arc(sx, sy, Math.min(w, h) * 0.05, 0, TAU); cr.fill();
            }
            if (P.haze) {
                const lg = new Cairo.LinearGradient(0, 0, 0, h); lg.addColorStopRGBA(0, 0.95, 0.82, 0.6, 0); lg.addColorStopRGBA(1, 0.92, 0.78, 0.55, 0.45);
                cr.setSource(lg); cr.paint();
            }
            if (P.sun) {
                const sx = w * 0.84, sy = h * 0.2, rg = new Cairo.RadialGradient(sx, sy, 0, sx, sy, w * 0.35);
                rg.addColorStopRGBA(0, 1, 0.97, 0.85, 0.55); rg.addColorStopRGBA(1, 1, 1, 1, 0); cr.setSource(rg); cr.paint();
            }
        }));
        // a slow breathing glow on the sun / moon
        if (P.sun || P.moon) {
            const gs = Math.min(W, H) * 0.42, glow = painted(gs, gs, (cr, w, h) => {
                const rg = new Cairo.RadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
                rg.addColorStopRGBA(0, 1, P.sun ? 0.97 : 1, P.sun ? 0.86 : 1, 0.28); rg.addColorStopRGBA(1, 1, 1, 1, 0); cr.setSource(rg); cr.paint();
            });
            glow.set_position(W * 0.84 - gs / 2, H * (P.sun ? 0.2 : 0.22) - gs / 2); glow.set_pivot_point(0.5, 0.5); this.add_child(glow);
            this._movers.push(t => { const s = 1 + 0.06 * Math.sin(t * 0.5); glow.set_scale(s, s); glow.opacity = 200 + 55 * Math.sin(t * 0.5); });
        }
        // twinkling stars
        if (P.twinkle) for (let i = 0; i < 18; i++) {
            const x = R() * W, y = R() * H * 0.7, sz = 0.6 + R() * 1.6, ph = R() * 6, fr = 1.2 + R() * 1.8, d = sz * 6;
            const st = painted(d, d, (cr, w, h) => {
                const rg = new Cairo.RadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); rg.addColorStopRGBA(0, 1, 1, 1, 1); rg.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(rg); cr.arc(w / 2, h / 2, w / 2, 0, TAU); cr.fill();
            });
            st.set_position(x - d / 2, y - d / 2); this.add_child(st);
            this._movers.push(t => { st.opacity = 255 * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * fr + ph)) ** 2); });
        }
        // soft clouds drifting to the right
        const tone = P.tone ?? (P.grey ? [0.70, 0.73, 0.79] : P.warm ? [1.0, 0.80, 0.72] : null);
        for (let i = 0; i < (P.clouds ?? 0); i++) {
            const w = W * (0.45 + R() * 0.45), h = w * (0.32 + R() * 0.12);
            const dark = !tone && P.dark && R() < 0.7, base = tone ?? (dark ? [0.30, 0.36, 0.48] : [0.86, 0.91, 0.99]);
            const c = cloudActor(w, h, base, dark, i * 7 + 3);
            const y = ((P.sun || P.moon) ? (0.05 + 0.6 * (i % 2)) + R() * 0.15 : R() * (P.grey ? 0.8 : 0.45)) * H;
            const sp = (6 + R() * 14) * (1 + 3 * (P.snow?.[3] ?? 0)) * (P.gust ? 6 : 1), x0 = R() * (W + w) - w;
            this.add_child(c);
            this._movers.push(t => c.set_position(((x0 + t * sp) % (W + w) + (W + w)) % (W + w) - w, y));
        }
        // fog bands
        for (let i = 0; i < (P.fog ?? 0); i++) {
            const y = (0.3 + i / P.fog * 0.65) * H, h = H * (0.14 + R() * 0.1), sp = (i % 2 ? 1 : -1) * (8 + R() * 10), x0 = R() * W;
            const band = painted(W * 2, h, (cr, w, hh) => {
                const lg = new Cairo.LinearGradient(0, 0, 0, hh);
                lg.addColorStopRGBA(0, 0.93, 0.94, 0.96, 0); lg.addColorStopRGBA(0.5, 0.93, 0.94, 0.96, 0.35); lg.addColorStopRGBA(1, 0.93, 0.94, 0.96, 0);
                cr.setSource(lg); cr.rectangle(0, 0, w, hh); cr.fill();
            });
            this.add_child(band); this._movers.push(t => band.set_position((((x0 + t * sp) % W) + W) % W - W, y - h / 2));
        }
        // falling things: one pre-painted tile per depth, two copies stacked, sliding down forever
        // falling things: one tile per depth that wraps seamlessly both ways (painted once), shown 2×2 and slid diagonally
        const mod = (v, m) => ((v % m) + m) % m;
        const tiles = (n, speed, dx, paintOne, seed, sway) => {
            if (n <= 0) return;
            const mk = () => painted(W, H, (cr, w, h) => {
                const r_ = rnd(seed);
                for (let i = 0; i < n; i++) {
                    const x = r_() * w, y = r_() * h, s = r_();
                    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) paintOne(cr, x + ox, y + oy, s);
                }
            });
            const q = [mk(), mk(), mk(), mk()]; q.forEach(a => this.add_child(a));
            this._movers.push(t => {
                const dy = t * speed, ox = mod(-dy * dx + (sway ? Math.sin(t * 0.6 + seed) * sway : 0), W), oy = mod(dy, H);
                q[0].set_position(ox - W, oy - H); q[1].set_position(ox, oy - H); q[2].set_position(ox - W, oy); q[3].set_position(ox, oy);
            });
        };
        const rp = P.rain;
        if (rp) {
            [[0.35, 10, 700, 1.0], [0.6, 16, 1000, 1.3], [0.85, 24, 1400, 1.7]].forEach(([al, len, spd, wd], d) => {
                const kk = rp[3], L = len * kk, sl = 0.08 + 0.08 * kk;
                tiles(rp[d], spd * kk, sl, (cr, x, y) => {
                    cr.setLineCap(Cairo.LineCap.ROUND); cr.setLineWidth(wd * (0.7 + 0.3 * kk)); cr.setSourceRGBA(1, 1, 1, al);
                    cr.moveTo(x, y); cr.lineTo(x - L * sl, y + L); cr.stroke();
                }, 100 + d, 0);
            });
        }
        if (P.hail) tiles(P.hail, 750, 0.05, (cr, x, y, s) => {
            const r = 1.6 + s * 2.4, rg = new Cairo.RadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
            rg.addColorStopRGBA(0, 1, 1, 1, 1); rg.addColorStopRGBA(1, 0.8, 0.88, 1, 0.5); cr.setSource(rg); cr.arc(x, y, r, 0, TAU); cr.fill();
        }, 200, 0);
        if (P.snow) {
            const [n, size, speed, wind] = P.snow;
            [[0.0, 0.4], [0.4, 0.75], [0.75, 1.0]].forEach(([lo, hi], d) => {
                const s = (lo + hi) / 2;
                tiles(Math.round(n / 3), (25 + s * 55) * speed, -wind * 0.6 * (0.6 + s), (cr, x, y, r) => {
                    const ss = lo + r * (hi - lo); cr.setSourceRGBA(1, 1, 1, 0.55 + 0.45 * ss); cr.arc(x, y, (0.8 + ss * 2.2) * size, 0, TAU); cr.fill();
                }, 300 + d, (8 + s * 18) / (1 + wind));
            });
        }
        if (P.dust) {
            const tw = W + 40, mk = () => painted(tw, H, (cr, w, h) => {
                const r_ = rnd(400); for (let i = 0; i < P.dust; i++) { const x = r_() * w, y = r_() * h, s = r_(); cr.setSourceRGBA(0.98, 0.88, 0.70, 0.25 + 0.4 * s); cr.arc(x, y, 0.6 + s * 1.6, 0, TAU); cr.fill(); }
            });
            const a = mk(), b = mk(); this.add_child(a); this.add_child(b);
            this._movers.push(t => { const off = (t * 150) % tw, bob = Math.sin(t * 0.9) * 8; a.set_position(off - tw, bob); b.set_position(off, bob); });
        }
        for (let i = 0; i < (P.windLines ?? 0); i++) {
            const s = 0.5 + R(), L = W * (0.12 + 0.12 * s), y = (0.1 + R() * 0.75) * H, x0 = R(), ph = R() * 6;
            const line = painted(L, 16, (cr, w, h) => {
                cr.setLineCap(Cairo.LineCap.ROUND); cr.setLineWidth(1.2 + s); cr.setSourceRGBA(1, 1, 1, 1);
                cr.moveTo(2, h / 2); cr.curveTo(w * 0.35, h / 2 - 6, w * 0.65, h / 2 + 6, w - 2, h / 2); cr.stroke();
            });
            this.add_child(line);
            this._movers.push(t => { line.set_position((x0 * (W + L * 2) + t * (380 + s * 300)) % (W + L * 2) - L, y - 8); line.opacity = 255 * (0.10 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph))); });
        }
        if (P.shimmer) for (let i = 0; i < 7; i++) {
            const y = H * (0.62 + i * 0.055), band = painted(W + 40, 20, (cr, w, h) => {
                const lg = new Cairo.LinearGradient(0, 0, 0, h); lg.addColorStopRGBA(0, 1, 0.95, 0.8, 0); lg.addColorStopRGBA(0.5, 1, 0.95, 0.8, 0.09); lg.addColorStopRGBA(1, 1, 0.95, 0.8, 0);
                cr.setSource(lg); cr.rectangle(0, 0, w, h); cr.fill();
            });
            this.add_child(band); this._movers.push(t => { band.set_position(-20 + Math.sin(t * 1.7 + i) * 14, y - 10 + Math.sin(t * 2.3 + i * 0.7) * 3); band.opacity = 255 * (0.55 + 0.45 * Math.sin(t * 2 + i)); });
        }
        if (P.bolt) {
            this._bolt = painted(W, H, (cr, w, h) => {
                const pts = this._boltPts; if (!pts) return;
                for (const [lw, a] of [[9, 0.18], [4, 0.4], [1.8, 1.0]]) {
                    cr.setLineWidth(lw); cr.setSourceRGBA(1, 1, 1, a); cr.moveTo(...pts[0]); for (const p of pts.slice(1)) cr.lineTo(...p); cr.stroke();
                }
            });
            this._flash = new St.Widget({style: 'background-color: white;', width: W, height: H, opacity: 0});
            this._bolt.opacity = 0; this.add_child(this._bolt); this.add_child(this._flash); this._nextBolt = 3;
            this._movers.push(t => {
                if (t > this._nextBolt) {
                    let x = W * (0.25 + Math.random() * 0.6), y = 0; const pts = [[x, y]];
                    while (y < H * (0.55 + Math.random() * 0.25)) { y += H * (0.03 + Math.random() * 0.05); x += (Math.random() - 0.5) * W * 0.06; pts.push([x, y]); }
                    this._boltPts = pts; this._bolt.queue_repaint(); this._boltAt = t; this._fl = 1;
                    this._nextBolt = t + P.bolt[0] + Math.random() * P.bolt[1];
                }
                this._bolt.opacity = this._boltAt !== undefined && t - this._boltAt < 0.22 ? 255 : 0;
                this._flash.opacity = Math.round(255 * 0.35 * (this._fl ?? 0)); this._fl = (this._fl ?? 0) * 0.86;
            });
        }
        this._frame();
    }

    _frame() {
        const t = (GLib.get_monotonic_time() - this._t0) / 1e6;
        for (const m of this._movers) m(t);
    }
});
