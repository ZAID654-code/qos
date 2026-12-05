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

export const RainSky = GObject.registerClass(class QosRainSky extends St.Widget {
    _init(params = {}, kind = 'rain') {
        super._init({reactive: false, clip_to_allocation: true, layout_manager: new Clutter.FixedLayout(), ...params});
        const W = params.width, H = params.height, U = Math.min(W, H) / 1000, r = rnd(7);
        this._W = W; this._H = H; this._kind = kind;
        const SKY = {rain: [[0.11, 0.24, 0.40], [0.07, 0.15, 0.28]], storm: [[0.09, 0.15, 0.27], [0.15, 0.22, 0.34]],
            snow: [[0.40, 0.48, 0.62], [0.64, 0.70, 0.80]], 'clear-night': [[0.17, 0.29, 0.74], [0.40, 0.56, 0.90]],
            'clear-day': [[0.30, 0.55, 0.93], [0.62, 0.79, 0.98]], cloud: [[0.40, 0.52, 0.72], [0.68, 0.76, 0.87]],
            'cloud-night': [[0.17, 0.24, 0.45], [0.35, 0.43, 0.63]], fog: [[0.60, 0.63, 0.68], [0.80, 0.82, 0.85]]}[kind] ?? [[0.11, 0.24, 0.40], [0.07, 0.15, 0.28]];
        const night = kind === 'clear-night' || kind === 'cloud-night' || kind === 'rain' || kind === 'storm';

        // 1. the night sky + stars: one static picture
        this.add_child(painted(W, H, (cr, w, h) => {
            const g = new Cairo.LinearGradient(0, 0, w * 0.3, h);
            g.addColorStopRGB(0, ...SKY[0]); g.addColorStopRGB(1, ...SKY[1]);
            cr.setSource(g); cr.paint();
            const rs = rnd(3);
            if (night) for (let i = 0; i < 130; i++) {
                cr.setSourceRGBA(0.85, 0.92, 1, 0.12 + rs() * 0.45);
                cr.arc(rs() * w, rs() * h * (kind.startsWith('clear') ? 0.85 : 1), 0.6 + rs() * 1.2, 0, 2 * Math.PI); cr.fill();
            }
            if (kind === 'clear-night') {   // glowing crescent moon
                const mx = w * 0.82, my = h * 0.2, rr = 26 * U;
                const glow = new Cairo.RadialGradient(mx, my, 0, mx, my, rr * 5);
                glow.addColorStopRGBA(0, 1, 1, 1, 0.40); glow.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(glow); cr.arc(mx, my, rr * 5, 0, 2 * Math.PI); cr.fill();
                cr.setSourceRGBA(0.97, 0.97, 1, 0.97); cr.arc(mx, my, rr, 0, 2 * Math.PI); cr.fill();
                cr.setSourceRGBA(...SKY[0], 0.92); cr.arc(mx + rr * 0.45, my - rr * 0.25, rr * 0.88, 0, 2 * Math.PI); cr.fill();
            }
            if (kind === 'clear-day') {      // warm sun glow
                const sx = w * 0.82, sy = h * 0.18;
                const glow = new Cairo.RadialGradient(sx, sy, 0, sx, sy, w * 0.4);
                glow.addColorStopRGBA(0, 1, 0.97, 0.86, 0.6); glow.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(glow); cr.paint();
            }
        }));

        this._movers = [];
        const add = (actor, x0, y0, vx, vy) => { this.add_child(actor); this._movers.push({actor, x0, y0, vx, vy}); };

        const wet = kind === 'rain' || kind === 'storm';
        // 2. thin streaks
        for (let i = 0; i < (wet ? 26 : 0); i++) {
            const L = 160 * U * (0.5 + r()), w = Math.abs(Math.cos(ANG)) * L + 4, h = Math.abs(Math.sin(ANG)) * L + 4;
            const s = painted(w, h, (cr, pw, ph) => {
                cr.setLineWidth(Math.max(1, 1.2 * U)); cr.setLineCap(1); cr.setSourceRGBA(0.75, 0.86, 1, 0.18);
                cr.moveTo(2, ph - 2); cr.lineTo(pw - 2, 2); cr.stroke();
            });
            const sp = (0.35 + r() * 0.3) * H;
            add(s, r() * 1.4 * W, r() * H, VX * sp, VY * sp);
        }

        // 3. drops: far (out of focus) → clouds → mid → near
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
                const [a, box] = drop(scale, alpha, far);
                const sp = speed * (0.8 + r() * 0.5) * H;
                add(a, ((i + 0.15 + r() * 0.7) / n) * 1.5 * W - box / 2, ((((i * 0.618) % 1) + r() * 0.2) % 1) * 1.35 * H - box, VX * sp, VY * sp);
            }
        };
        if (wet) layer(20, 0.45, 0.30, 0.05, true);
        for (let i = 0; i < (wet ? 5 : 0); i++) {
            const s = 95 * U * (0.5 + r() * 0.45), w = s * 2.9, h = s * 1.9;
            const c = painted(w, h, (cr, pw, ph) => {
                const ox = s * 0.95, oy = ph * 0.55;
                cr.newPath();
                for (const [dx, dy, rr] of [[0, 0, 0.62], [0.55, -0.28, 0.5], [1.05, 0.05, 0.55], [0.45, 0.25, 0.55], [-0.45, 0.2, 0.42]]) {
                    cr.newSubPath(); cr.arc(ox + dx * s, oy + dy * s, rr * s, 0, 2 * Math.PI);
                }
                const g = new Cairo.LinearGradient(0, 0, 0, ph);
                g.addColorStopRGBA(0, 0.62, 0.77, 0.91, 0.80); g.addColorStopRGBA(1, 0.48, 0.65, 0.84, 0.70);
                cr.setSource(g); cr.fill();
            });
            add(c, ((i + r() * 0.6) / 5) * 1.3 * W, (0.1 + ((i * 0.37) % 1) * 0.75) * H, -(0.004 + r() * 0.006) * W, 0);
        }
        if (wet) { layer(15, 0.72, 0.55, 0.08, false); layer(11, 1.0, 0.92, 0.12, false); }

        // soft painted clouds for clear / cloudy / snow skies (like QOS Weather)
        if (!wet) {
            const n = {cloud: 7, 'cloud-night': 7, fog: 8, snow: 5}[kind] ?? 4;
            const dark = kind === 'cloud-night';
            for (let i = 0; i < n; i++) {
                const w = W * (0.35 + r() * 0.35), h = w * 0.36;
                const c = painted(w, h, (cr, pw, ph) => {
                    const rs = rnd(i * 13 + 5);
                    for (let j = 0; j < 24; j++) {
                        const rr = ph * (0.14 + rs() * 0.16), x = 1.7 * rr + rs() * Math.max(1, pw - 3.4 * rr);
                        const y = Math.min(ph - rr - 1, Math.max(rr + 1, ph * (0.45 + rs() * 0.25 - 0.18 * Math.sin(Math.PI * x / pw))));
                        const g = new Cairo.RadialGradient(x, y - rr * 0.2, 0, x, y, rr);
                        const base = dark ? [0.45, 0.52, 0.70] : [0.88, 0.92, 0.99];
                        g.addColorStopRGBA(0, base[0] + 0.05, base[1] + 0.05, Math.min(1, base[2] + 0.02), 0.5);
                        g.addColorStopRGBA(0.7, ...base, 0.32); g.addColorStopRGBA(1, ...base, 0);
                        cr.save(); cr.translate(x, y); cr.scale(1.6, 1); cr.translate(-x, -y);
                        cr.setSource(g); cr.arc(x, y, rr, 0, 2 * Math.PI); cr.fill(); cr.restore();
                    }
                });
                const y = (kind.startsWith('clear') ? (i % 2 ? 0.62 : 0.08) + r() * 0.12 : r() * 0.6) * H;
                add(c, r() * (W + w) - w, y, (0.006 + r() * 0.01) * W, 0);   // drift right, slowly
            }
        }
        // snow: soft round flakes swaying down
        this._flakes = [];
        if (kind === 'snow') for (let i = 0; i < 160; i++) {
            const sz = (2 + r() * 5) * Math.max(1, U), f = painted(sz * 2 + 2, sz * 2 + 2, (cr, pw, ph) => {
                const g = new Cairo.RadialGradient(pw / 2, ph / 2, 0, pw / 2, ph / 2, sz);
                g.addColorStopRGBA(0, 1, 1, 1, 0.95); g.addColorStopRGBA(1, 1, 1, 1, 0);
                cr.setSource(g); cr.arc(pw / 2, ph / 2, sz, 0, 2 * Math.PI); cr.fill();
            });
            this.add_child(f);
            this._flakes.push({actor: f, x: r() * W, y: r() * H, sp: (0.03 + r() * 0.06) * H * (0.6 + sz / 8), sw: 8 + r() * 22, ph: r() * 6, fr: 0.4 + r()});
        }
        // storm: a jagged bolt and a flash every few seconds
        if (kind === 'storm') {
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
            this._nextBolt = 2.5;
        }

        // 4. motion on the display's frame clock: only translation changes, nothing is redrawn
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
            f.actor.translation_x = (f.x + Math.sin(t * f.fr + f.ph) * f.sw + W) % W;
            f.actor.translation_y = (f.y + f.sp * t) % (H + 20) - 10;
        }
        if (this._bolt && t > this._nextBolt) {
            this._nextBolt = t + 3 + Math.random() * 6;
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
