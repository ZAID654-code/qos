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
    _init(params = {}) {
        super._init({reactive: false, clip_to_allocation: true, layout_manager: new Clutter.FixedLayout(), ...params});
        const W = params.width, H = params.height, U = Math.min(W, H) / 1000, r = rnd(7);
        this._W = W; this._H = H;

        // 1. the night sky + stars: one static picture
        this.add_child(painted(W, H, (cr, w, h) => {
            const g = new Cairo.LinearGradient(0, 0, w * 0.3, h);
            g.addColorStopRGB(0, 0.11, 0.24, 0.40); g.addColorStopRGB(1, 0.07, 0.15, 0.28);
            cr.setSource(g); cr.paint();
            const rs = rnd(3);
            for (let i = 0; i < 110; i++) {
                cr.setSourceRGBA(0.85, 0.92, 1, 0.12 + rs() * 0.4);
                cr.arc(rs() * w, rs() * h, 0.6 + rs() * 1.2, 0, 2 * Math.PI); cr.fill();
            }
        }));

        this._movers = [];
        const add = (actor, x0, y0, vx, vy) => { this.add_child(actor); this._movers.push({actor, x0, y0, vx, vy}); };

        // 2. thin streaks
        for (let i = 0; i < 26; i++) {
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
        layer(20, 0.45, 0.30, 0.05, true);
        for (let i = 0; i < 5; i++) {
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
        layer(15, 0.72, 0.55, 0.08, false);
        layer(11, 1.0, 0.92, 0.12, false);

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
