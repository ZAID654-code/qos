// QOS Rain sky (c) 2026 Zaid. The lock-screen weather scene: soft 3D capsule raindrops falling on a slant through
// a deep blue night, puffy clouds drifting, thin rain streaks and tiny stars.
// Smooth: every shape is drawn ONCE; each frame only moves them (GPU transforms on the display's own frame clock,
// so it runs at your screen's refresh rate — 60, 120, 144 Hz — with almost no CPU).
import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import St from 'gi://St';
import GObject from 'gi://GObject';
import Cairo from 'cairo';

const ANG = -0.92;                                  // slant: rising to the right, like "/"
const VX = -Math.cos(ANG) * 0.42, VY = 1.0;          // they fall down and a little to the left

function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// a shape painted once into its own actor
function painted(w, h, paint) {
    const a = new St.DrawingArea({width: Math.ceil(w), height: Math.ceil(h), reactive: false});
    a.connect('repaint', area => {
        const cr = area.get_context();
        try { paint(cr, ...area.get_surface_size()); } catch (e) { logError(e, 'QOS rain'); }
        cr.$dispose();
    });
    return a;
}

function pillPath(cr, L, Wd, cx, cy) {
    const R = Wd / 2;
    cr.newPath();
    cr.arc(cx - L / 2 + R, cy, R, Math.PI / 2, 3 * Math.PI / 2);
    cr.arc(cx + L / 2 - R, cy, R, -Math.PI / 2, Math.PI / 2);
    cr.closePath();
}

// Every weather QOS can paint, from no clouds at all to a blizzard. Same names in QOS Weather and QOS Settings.
export const SCENES = [['clear-day', 'Sunny'], ['clear-night', 'Clear night'], ['partly-day', 'Partly cloudy'], ['partly-night', 'Partly cloudy night'],
    ['cloud', 'Cloudy'], ['cloud-night', 'Cloudy night'], ['overcast', 'Very cloudy'], ['fog', 'Fog'],
    ['drizzle', 'Drizzle'], ['rain-light', 'Light rain'], ['rain', 'Rain'], ['rain-heavy', 'Heavy rain'],
    ['storm-light', 'Thunder showers'], ['storm', 'Thunderstorm'], ['sleet', 'Sleet'], ['hail', 'Hail'],
    ['snow-light', 'Light snow'], ['snow', 'Snow'], ['snow-heavy', 'Heavy snow'], ['blizzard', 'Blizzard']];

// night = after the real sunset and before the real sunrise (from the weather file), not just 6 pm–6 am
export function isNight(w) {
    const now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
    const parse = t => { const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(t ?? ''); if (!m) return null; let h = +m[1] % 12; if (m[3].toUpperCase() === 'PM') h += 12; return h * 60 + +m[2]; };
    const a = w?.weather?.[0]?.astronomy?.[0], rise = parse(a?.sunrise), set = parse(a?.sunset);
    if (rise === null || set === null) return mins < 360 || mins >= 1080;
    return mins < rise || mins >= set;
}

// wttr.in / WWO weather code → scene, with the real intensity
export function skyKind(code, night) {
    const c = +code || 113, has = (...l) => l.includes(c);
    if (has(389, 395)) return 'storm';
    if (has(200, 386, 392)) return 'storm-light';
    if (c === 230) return 'blizzard';
    if (has(227, 335, 338, 371)) return 'snow-heavy';
    if (has(329, 332)) return 'snow';
    if (has(179, 323, 326, 368)) return 'snow-light';
    if (has(350, 374, 377)) return 'hail';
    if (has(182, 185, 281, 284, 311, 314, 317, 320, 362, 365)) return 'sleet';
    if (has(305, 308, 356, 359)) return 'rain-heavy';
    if (has(299, 302)) return 'rain';
    if (has(293, 296, 353)) return 'rain-light';
    if (has(176, 263, 266)) return 'drizzle';
    if (has(143, 248, 260)) return 'fog';
    if (c === 122) return 'overcast';
    if (c === 119) return night ? 'cloud-night' : 'cloud';
    if (c === 116) return night ? 'partly-night' : 'partly-day';
    return night ? 'clear-night' : 'clear-day';
}

// Every scene is a variant of the QOS rain: the same 3D capsule drops, puffy drop-coloured clouds and deep sky,
// only more or less of it. rain [far, mid, near drops, drop size, speed, streaks] · snow [far, mid, near balls, speed, wind]
const Rn = (far, mid, near, scale, speed, streaks) => ({far, mid, near, scale, speed, streaks});
const Sn = (far, mid, near, speed, wind) => ({far, mid, near, speed, wind});
const PRESET = {
    'clear-day': {sun: true, tone: 'day'},
    'clear-night': {moon: true, stars: true, twinkle: true, shoot: true, tone: 'night'},
    'partly-day': {sun: true, puffs: 3, tone: 'day'},
    'partly-night': {moon: true, stars: true, twinkle: true, puffs: 3, tone: 'night'},
    cloud: {puffs: 7, tone: 'day', hiddenSun: true},
    'cloud-night': {puffs: 7, tone: 'night', stars: true},
    overcast: {puffs: 13, tone: 'grey', big: true},
    fog: {puffs: 5, tone: 'grey', fog: 6},
    drizzle: {rain: Rn(12, 7, 0, 0.5, 0.7, 8), puffs: 3},
    'rain-light': {rain: Rn(16, 10, 4, 0.72, 0.85, 14), puffs: 4},
    rain: {rain: Rn(20, 15, 11, 1, 1, 26), puffs: 5, stars: true},
    'rain-heavy': {rain: Rn(34, 26, 18, 1.08, 1.4, 64), puffs: 7, tone: 'storm'},
    'storm-light': {rain: Rn(18, 12, 8, 0.9, 1.05, 24), puffs: 6, tone: 'storm', bolt: [7, 9]},
    storm: {rain: Rn(30, 22, 16, 1.05, 1.35, 56), puffs: 7, tone: 'storm', bolt: [2.5, 6]},
    sleet: {rain: Rn(12, 8, 3, 0.62, 0.95, 16), puffs: 4, snow: Sn(8, 10, 0, 2.2, 0.3)},
    hail: {rain: Rn(0, 0, 0, 1, 1.2, 14), puffs: 6, tone: 'storm', hail: 70},
    'snow-light': {puffs: 4, tone: 'snow', snow: Sn(12, 7, 3, 0.8, 0)},
    snow: {puffs: 5, tone: 'snow', snow: Sn(24, 16, 8, 1, 0)},
    'snow-heavy': {puffs: 7, tone: 'snow', snow: Sn(40, 28, 15, 1.2, 0.15)},
    blizzard: {puffs: 7, tone: 'snow', snow: Sn(46, 32, 18, 1.9, 1.6)},
};
// puffy cloud colours (top, bottom) for each tone — 'rain' is the original QOS rain cloud
const TONE = {rain: [[0.62, 0.77, 0.91], [0.48, 0.65, 0.84]], storm: [[0.45, 0.56, 0.68], [0.35, 0.47, 0.61]],
    day: [[0.97, 0.98, 1.0], [0.80, 0.88, 0.97]], night: [[0.42, 0.52, 0.80], [0.30, 0.39, 0.66]],
    grey: [[0.78, 0.82, 0.89], [0.62, 0.68, 0.78]], snow: [[0.93, 0.95, 0.99], [0.76, 0.82, 0.91]]};
const SKYCOL = {rain: [[0.11, 0.24, 0.40], [0.07, 0.15, 0.28]], storm: [[0.09, 0.15, 0.27], [0.15, 0.22, 0.34]],
    snow: [[0.22, 0.34, 0.52], [0.40, 0.52, 0.70]], 'snow-light': [[0.22, 0.38, 0.62], [0.42, 0.57, 0.78]],
    'snow-heavy': [[0.24, 0.32, 0.46], [0.42, 0.50, 0.63]], blizzard: [[0.34, 0.42, 0.54], [0.55, 0.62, 0.72]],
    'clear-night': [[0.17, 0.29, 0.74], [0.40, 0.56, 0.90]], 'partly-night': [[0.16, 0.26, 0.64], [0.38, 0.52, 0.84]],
    'clear-day': [[0.30, 0.55, 0.93], [0.62, 0.79, 0.98]], 'partly-day': [[0.32, 0.56, 0.90], [0.64, 0.79, 0.96]],
    cloud: [[0.27, 0.46, 0.78], [0.50, 0.66, 0.90]], 'cloud-night': [[0.12, 0.20, 0.42], [0.26, 0.35, 0.58]],
    overcast: [[0.26, 0.34, 0.47], [0.42, 0.50, 0.63]], fog: [[0.36, 0.44, 0.56], [0.58, 0.64, 0.73]],
    drizzle: [[0.28, 0.40, 0.54], [0.19, 0.29, 0.42]], 'rain-light': [[0.18, 0.31, 0.47], [0.11, 0.21, 0.34]],
    'rain-heavy': [[0.07, 0.14, 0.25], [0.05, 0.10, 0.19]], 'storm-light': [[0.10, 0.17, 0.30], [0.16, 0.23, 0.35]],
    sleet: [[0.27, 0.36, 0.49], [0.44, 0.52, 0.63]], hail: [[0.14, 0.20, 0.31], [0.30, 0.36, 0.46]]};

export const RainSky = GObject.registerClass(class QosRainSky extends St.Widget {
    _init(params = {}, kind = 'rain') {
        super._init({reactive: false, clip_to_allocation: true, layout_manager: new Clutter.FixedLayout(), ...params});
        if (!PRESET[kind]) kind = 'rain';
        const W = params.width, H = params.height, U = Math.min(W, H) / 1000, r = rnd(7), P = PRESET[kind];
        this._W = W; this._H = H; this._kind = kind;
        const SKY = SKYCOL[kind] ?? SKYCOL.rain;

        // 1. the sky + stars + moon / sun glow: one static picture
        this.add_child(painted(W, H, (cr, w, h) => {
            const g = new Cairo.LinearGradient(0, 0, w * 0.3, h);
            g.addColorStopRGB(0, ...SKY[0]); g.addColorStopRGB(1, ...SKY[1]);
            cr.setSource(g); cr.paint();
            const rs = rnd(3);
            if (P.stars) for (let i = 0; i < 130; i++) {
                cr.setSourceRGBA(0.85, 0.92, 1, 0.12 + rs() * 0.45);
                cr.arc(rs() * w, rs() * h * (P.moon ? 0.85 : 1), 0.6 + rs() * 1.2, 0, 2 * Math.PI); cr.fill();
            }
            if (P.moon) {   // glowing crescent moon
                const mx = w * 0.82, my = h * 0.2, rr = 26 * U;
                const glow = new Cairo.RadialGradient(mx, my, 0, mx, my, rr * 5);
                glow.addColorStopRGBA(0, 1, 1, 1, 0.40); glow.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(glow); cr.arc(mx, my, rr * 5, 0, 2 * Math.PI); cr.fill();
                cr.pushGroup(); cr.setSourceRGBA(0.97, 0.97, 1, 0.97); cr.arc(mx, my, rr, 0, 2 * Math.PI); cr.fill();   // real crescent: bite cut out
                cr.setOperator(Cairo.Operator.CLEAR); cr.arc(mx + rr * 0.45, my - rr * 0.25, rr * 0.88, 0, 2 * Math.PI); cr.fill();
                cr.setOperator(Cairo.Operator.OVER); cr.popGroupToSource(); cr.paint();
            }
            if (P.sun) {      // warm sun glow
                const sx = w * 0.82, sy = h * 0.18;
                const glow = new Cairo.RadialGradient(sx * 0.98, sy, 0, sx * 0.98, sy, w * 0.45);
                glow.addColorStopRGBA(0, 1, 0.96, 0.82, 0.45); glow.addColorStopRGBA(0.35, 1, 0.97, 0.88, 0.22); glow.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(glow); cr.paint();
            }
            if (P.hiddenSun) {   // a hidden sun behind the clouds
                const sx = w * 0.78, sy = h * 0.16, glow = new Cairo.RadialGradient(sx, sy, 0, sx, sy, w * 0.3);
                glow.addColorStopRGBA(0, 1, 0.98, 0.9, 0.35); glow.addColorStopRGBA(1, 1, 1, 1, 0); cr.setSource(glow); cr.paint();
            }
        }));

        this._movers = []; this._halo = []; this._twinkle = []; this._flakes = [];
        const add = (actor, x0, y0, vx, vy) => { this.add_child(actor); this._movers.push({actor, x0, y0, vx, vy}); };

        // 2. the sun: a round 3D disc shaded like the raindrops, with soft rings that breathe
        if (P.sun) {
            const R = 70 * U, sx = W * 0.8, sy = H * 0.2;
            for (const [k, a] of [[3.4, 0.07], [2.5, 0.10], [1.75, 0.14]]) {
                const ring = painted(R * k * 2, R * k * 2, (cr, w, h) => { cr.setSourceRGBA(1, 0.95, 0.78, a); cr.arc(w / 2, h / 2, w / 2, 0, 2 * Math.PI); cr.fill(); });
                ring.set_position(sx - R * k, sy - R * k); ring.set_pivot_point(0.5, 0.5); this.add_child(ring); this._halo.push([ring, k]);
            }
            const disc = painted(R * 2.4, R * 2.4, (cr, w, h) => {
                const cx = w / 2, cy = h / 2;
                cr.setSourceRGBA(0.98, 0.70, 0.30, 0.9); cr.arc(cx + R * 0.06, cy + R * 0.12, R, 0, 2 * Math.PI); cr.fill();
                const g = new Cairo.LinearGradient(0, cy - R, 0, cy + R);
                g.addColorStopRGBA(0, 1, 0.94, 0.62, 1); g.addColorStopRGBA(1, 1, 0.80, 0.38, 1);
                cr.setSource(g); cr.arc(cx, cy, R, 0, 2 * Math.PI); cr.fill();
                cr.newPath(); cr.arc(cx, cy, R * 0.72, 1.08 * Math.PI, 1.42 * Math.PI);
                cr.setLineWidth(R * 0.13); cr.setLineCap(1); cr.setSourceRGBA(1, 1, 1, 0.45); cr.stroke();
            });
            disc.set_position(sx - R * 1.2, sy - R * 1.2); this.add_child(disc);
        }
        // twinkling stars and a shooting star now and then
        if (P.twinkle) for (let i = 0; i < 18; i++) {
            const sz = (5 + r() * 7) * Math.max(1, U), st = painted(sz * 2, sz * 2, (cr, w, h) => {
                const g = new Cairo.RadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
                g.addColorStopRGBA(0, 1, 1, 1, 1); g.addColorStopRGBA(0.2, 0.9, 0.95, 1, 0.6); g.addColorStopRGBA(1, 0.9, 0.95, 1, 0);
                cr.setSource(g); cr.paint();
                cr.setSourceRGBA(1, 1, 1, 0.5); cr.setLineWidth(1); cr.moveTo(w / 2, 0); cr.lineTo(w / 2, h); cr.moveTo(0, h / 2); cr.lineTo(w, h / 2); cr.stroke();
            });
            st.set_position(r() * W, r() * H * 0.7); this.add_child(st); this._twinkle.push([st, 0.6 + r() * 1.6, r() * 6]);
        }
        if (P.shoot) {
            const L = 260 * U;
            this._shoot = painted(L, L * 0.45, (cr, w, h) => {
                const g = new Cairo.LinearGradient(w, 0, 0, h);
                g.addColorStopRGBA(0, 1, 1, 1, 0.95); g.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(g); cr.setLineWidth(2.2 * Math.max(1, U)); cr.setLineCap(1); cr.moveTo(w - 3, 3); cr.lineTo(3, h - 3); cr.stroke();
            });
            this._shoot.opacity = 0; this.add_child(this._shoot); this._nextShoot = 4;
        }

        const rainP = P.rain;
        // 3. thin streaks
        for (let i = 0; i < (rainP?.streaks ?? 0); i++) {
            const L = 160 * U * (0.5 + r()) * (0.6 + 0.4 * rainP.speed), w = Math.abs(Math.cos(ANG)) * L + 4, h = Math.abs(Math.sin(ANG)) * L + 4;
            const s = painted(w, h, (cr, pw, ph) => {
                cr.setLineWidth(Math.max(1, 1.2 * U)); cr.setLineCap(1); cr.setSourceRGBA(0.75, 0.86, 1, 0.18);
                cr.moveTo(2, ph - 2); cr.lineTo(pw - 2, 2); cr.stroke();
            });
            const sp = (0.35 + r() * 0.3) * H * rainP.speed;
            add(s, r() * 1.4 * W, r() * H, VX * sp, VY * sp);
        }

        // 4. drops: far (out of focus) → clouds → mid → near
        const drop = (scale, alpha, far) => {
            const L = 300 * U * scale * (0.55 + r() * 0.6), Wd = 92 * U * scale * (0.8 + r() * 0.3);
            const box = L * 1.25 + Wd;
            const a = painted(box, box, (cr, w, h) => {
                cr.translate(w / 2, h / 2); cr.rotate(ANG);
                if (far) {
                    for (const [grow, k] of [[1.22, 0.22], [1.1, 0.32], [1.0, 0.42]]) {
                        cr.save(); cr.scale(grow, grow); pillPath(cr, L, Wd, 0, 0); cr.restore();
                        cr.setSourceRGBA(0.55, 0.70, 0.86, alpha * k); cr.fill();
                    }
                    return;
                }
                pillPath(cr, L, Wd, Wd * 0.08, Wd * 0.16);
                cr.setSourceRGBA(0.36, 0.52, 0.72, alpha * 0.95); cr.fill();
                pillPath(cr, L, Wd, 0, 0);
                const g = new Cairo.LinearGradient(0, -Wd / 2, 0, Wd / 2);
                g.addColorStopRGBA(0, 0.64, 0.78, 0.91, alpha); g.addColorStopRGBA(1, 0.52, 0.68, 0.85, alpha);
                cr.setSource(g); cr.fill();
                const R = Wd / 2;
                cr.newPath(); cr.arc(-L / 2 + R * 1.2, -R * 0.35, R * 0.38, Math.PI, 1.5 * Math.PI); cr.lineTo(L / 2 - R * 1.4, -R * 0.73);
                cr.setLineWidth(R * 0.18); cr.setSourceRGBA(1, 1, 1, 0.18 * alpha); cr.stroke();
            });
            return [a, box];
        };
        const layer = (n, scale, alpha, speed, far) => {
            for (let i = 0; i < n; i++) {
                const [a, box] = drop(scale * rainP.scale, alpha, far);
                const sp = speed * rainP.speed * (0.8 + r() * 0.5) * H;
                add(a, ((i + 0.15 + r() * 0.7) / n) * 1.5 * W - box / 2, ((((i * 0.618) % 1) + r() * 0.2) % 1) * 1.35 * H - box, VX * sp, VY * sp);
            }
        };
        if (rainP) layer(rainP.far, 0.45, 0.30, 0.05, true);
        // clouds: the puffy QOS rain cloud for every scene, tinted, with the same soft offset shadow as the drops
        const tone = TONE[P.tone ?? 'rain'];
        const puff = (s, alpha) => painted(s * 2.9, s * 1.9, (cr, pw, ph) => {
            const ox = s * 0.95, oy = ph * 0.55, shape = (dx0, dy0) => {
                cr.newPath();
                for (const [dx, dy, rr] of [[0, 0, 0.62], [0.55, -0.28, 0.5], [1.05, 0.05, 0.55], [0.45, 0.25, 0.55], [-0.45, 0.2, 0.42]]) {
                    cr.newSubPath(); cr.arc(ox + dx * s + dx0, oy + dy * s + dy0, rr * s, 0, 2 * Math.PI);
                }
            };
            shape(s * 0.04, s * 0.09); cr.setSourceRGBA(...tone[1].map(v => v * 0.82), alpha * 0.55); cr.fill();
            shape(0, 0);
            const g = new Cairo.LinearGradient(0, 0, 0, ph);
            g.addColorStopRGBA(0, ...tone[0], alpha); g.addColorStopRGBA(1, ...tone[1], alpha * 0.88);
            cr.setSource(g); cr.fill();
            cr.newPath(); cr.arc(ox, oy, 0.48 * s, 1.1 * Math.PI, 1.45 * Math.PI);
            cr.setLineWidth(s * 0.06); cr.setLineCap(1); cr.setSourceRGBA(1, 1, 1, 0.22 * alpha); cr.stroke();
        });
        const nP = P.puffs ?? 0, wind = (P.snow?.wind ?? 0) * 0.02 + (rainP ? 0.004 : 0);
        for (let i = 0; i < nP; i++) {
            const s = 95 * U * (0.5 + r() * 0.45) * (P.big ? 1.6 : rainP ? 1 : 1.3), c = puff(s, P.big ? 0.95 : 0.85);
            const y = (P.sun || P.moon ? 0.08 + (i % 2) * 0.32 + r() * 0.12 : P.big ? (((i * 0.618) % 1) * 0.85 - 0.08 + r() * 0.1) : 0.05 + ((i * 0.37) % 1) * 0.75) * H;
            const dir = rainP ? -1 : 1;
            add(c, ((i + r() * 0.6) / nP) * 1.3 * W, y, dir * (0.004 + r() * 0.006 + wind) * W * (rainP?.speed ?? 1), 0);
        }
        if (rainP) { layer(rainP.mid, 0.72, 0.55, 0.08, false); layer(rainP.near, 1.0, 0.92, 0.12, false); }

        // fog: long, soft, lying-down capsules sliding past in layers
        for (let i = 0; i < (P.fog ?? 0); i++) {
            const L = W * (0.7 + r() * 0.6), Wd = H * (0.07 + r() * 0.06), far = i % 2 === 0;
            const f = painted(L + Wd * 2, Wd * 3, (cr, pw, ph) => {
                for (const [grow, k] of far ? [[1.5, 0.05], [1.25, 0.07], [1.0, 0.09]] : [[1.3, 0.06], [1.12, 0.09], [1.0, 0.16]]) {
                    cr.save(); cr.translate(pw / 2, ph / 2); cr.scale(1, grow); pillPath(cr, L, Wd, 0, 0); cr.restore();
                    cr.setSourceRGBA(0.86, 0.90, 0.96, k); cr.fill();
                }
            });
            add(f, r() * W - L / 2, (0.15 + (i / P.fog) * 0.8) * H, (i % 2 ? 1 : -1) * (0.006 + r() * 0.008) * W, 0);
        }
        // a ball shaded exactly like the raindrops: offset shadow, top-lit gradient, a thin highlight arc. Far ones out of focus.
        const ball = (R, cols, alpha, far) => painted(R * 3, R * 3, (cr, w, h) => {
            const cx = w / 2, cy = h / 2;
            if (far) {
                for (const [grow, k] of [[1.3, 0.22], [1.12, 0.32], [1.0, 0.42]]) { cr.setSourceRGBA(...cols[1], alpha * k); cr.arc(cx, cy, R * grow, 0, 2 * Math.PI); cr.fill(); }
                return;
            }
            cr.setSourceRGBA(...cols[2], alpha * 0.95); cr.arc(cx + R * 0.08, cy + R * 0.16, R, 0, 2 * Math.PI); cr.fill();
            const g = new Cairo.LinearGradient(0, cy - R, 0, cy + R);
            g.addColorStopRGBA(0, ...cols[0], alpha); g.addColorStopRGBA(1, ...cols[1], alpha);
            cr.setSource(g); cr.arc(cx, cy, R, 0, 2 * Math.PI); cr.fill();
            cr.newPath(); cr.arc(cx, cy, R * 0.66, 1.08 * Math.PI, 1.45 * Math.PI);
            cr.setLineWidth(R * 0.16); cr.setLineCap(1); cr.setSourceRGBA(1, 1, 1, 0.5 * alpha); cr.stroke();
        });
        const SNOWC = [[1, 1, 1], [0.84, 0.90, 0.98], [0.62, 0.72, 0.86]], ICEC = [[0.95, 0.98, 1], [0.70, 0.82, 0.95], [0.45, 0.58, 0.76]];
        // hail: small icy balls coming down fast and nearly straight
        for (let i = 0; i < (P.hail ?? 0); i++) {
            const R = (7 + r() * 7) * U, far = i % 3 === 0, b = ball(R, ICEC, far ? 0.6 : 0.95, far);
            const sp = (far ? 0.55 : 0.85 + r() * 0.4) * H;
            add(b, r() * W, r() * H, -0.08 * sp, sp);
        }
        // snow: three depths of 3D snowballs (far ones out of focus), swaying down; a blizzard blows them sideways
        const sn = P.snow;
        if (sn) for (const [n, R0, alpha, sp0, far] of [[sn.far, 7, 0.55, 0.05, true], [sn.mid, 12, 0.85, 0.08, false], [sn.near, 19, 0.97, 0.12, false]]) {
            for (let i = 0; i < n; i++) {
                const R = R0 * U * (0.75 + r() * 0.5) * (P.rain ? 0.6 : 1), f = ball(R, SNOWC, alpha, far);
                this.add_child(f);
                this._flakes.push({actor: f, x: r() * W, y: r() * H, sp: sp0 * H * sn.speed * (0.8 + r() * 0.4), sw: (10 + r() * 26) * U / (1 + sn.wind),
                    ph: r() * 6, fr: 0.4 + r() * 0.8, wind: sn.wind * sp0 * 0.9 * W, pad: R * 3});
            }
        }
        // storm: a jagged bolt and a flash every few seconds
        if (P.bolt) {
            this._flash = new St.Widget({style: 'background-color: rgba(255,255,255,0.55);', width: W, height: H, opacity: 0});
            this._bolt = painted(W, H, (cr, pw, ph) => {
                if (!this._boltPts) return;
                for (const [lw, a] of [[10, 0.15], [4.5, 0.4], [2, 1]]) {
                    cr.setLineWidth(lw); cr.setSourceRGBA(1, 1, 1, a); cr.moveTo(...this._boltPts[0]);
                    for (const p of this._boltPts.slice(1)) cr.lineTo(...p);
                    cr.stroke();
                }
            });
            this._bolt.opacity = 0; this.add_child(this._bolt); this.add_child(this._flash);
            this._boltGap = P.bolt; this._nextBolt = 2.5;
        }

        // 6. motion on the display's frame clock: only transforms change, nothing is redrawn
        this._t0 = 0;
        this._timeline = new Clutter.Timeline({actor: this, duration: 1000, repeat_count: -1});
        this._timeline.connect('new-frame', () => this._step());
        this.connect('notify::mapped', () => { if (!this._timeline) return; if (this.mapped) this._timeline.start(); else this._timeline.stop(); });
        this.connect('destroy', () => { this._timeline?.stop(); this._timeline = null; });
        this._step();
    }

    _step() {
        const now = GLib.get_monotonic_time() / 1e6;
        if (!this._t0) this._t0 = now;
        const t = now - this._t0, W = this._W, H = this._H;
        for (const f of this._flakes) {
            const span = W + f.pad, spanY = H + f.pad;
            f.actor.translation_x = ((f.x + f.wind * t + Math.sin(t * f.fr + f.ph) * f.sw) % span + span) % span - f.pad;
            f.actor.translation_y = (f.y + f.sp * t) % spanY - f.pad;
        }
        for (const [a, k] of this._halo) { const z = 1 + 0.05 * Math.sin(t * 0.7 + k); a.scale_x = z; a.scale_y = z; }
        for (const [a, fr, ph] of this._twinkle) a.opacity = Math.round(255 * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * fr + ph)) ** 2));
        if (this._shoot && t > this._nextShoot) {
            this._nextShoot = t + 7 + Math.random() * 9;
            const s = this._shoot, x = W * (0.35 + Math.random() * 0.6), y = H * (0.02 + Math.random() * 0.3);
            s.remove_all_transitions(); s.translation_x = x; s.translation_y = y; s.opacity = 0;
            s.ease({opacity: 255, duration: 160, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
            s.ease({translation_x: x - W * 0.22, translation_y: y + W * 0.1, duration: 900, mode: Clutter.AnimationMode.EASE_IN_QUAD,
                onComplete: () => s.ease({opacity: 0, duration: 200})});
        }
        if (this._bolt && t > this._nextBolt) {
            this._nextBolt = t + this._boltGap[0] + Math.random() * this._boltGap[1];
            const pts = []; let x = W * (0.2 + Math.random() * 0.6), y = 0; pts.push([x, y]);
            while (y < H * (0.5 + Math.random() * 0.3)) { y += H * (0.03 + Math.random() * 0.05); x += (Math.random() - 0.5) * W * 0.06; pts.push([x, y]); }
            this._boltPts = pts; this._bolt.queue_repaint();
            this._bolt.remove_all_transitions(); this._bolt.opacity = 255;
            this._bolt.ease({opacity: 0, delay: 120, duration: 260, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
            this._flash.remove_all_transitions(); this._flash.opacity = 200;
            this._flash.ease({opacity: 0, duration: 520, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
        }
        for (const m of this._movers) {
            const a = m.actor, w = a.width, h = a.height;
            const spanX = W + w * 2 + W * 0.5, spanY = H + h * 2;
            let x = m.x0 + m.vx * t, y = m.y0 + m.vy * t;
            x = ((x + w) % spanX + spanX) % spanX - w;
            if (m.vy) y = ((y + h) % spanY + spanY) % spanY - h;
            a.translation_x = x; a.translation_y = y;
        }
    }
});
