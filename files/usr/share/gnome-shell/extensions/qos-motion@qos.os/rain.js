// QOS Rain sky (c) 2026 Zaid. The lock-screen weather scene: soft 3D capsule raindrops falling on a slant through
// a deep blue night, puffy clouds drifting, thin rain streaks and tiny stars. Drawn with Cairo, ~30 fps, only while shown.
import GLib from 'gi://GLib';
import St from 'gi://St';
import GObject from 'gi://GObject';
import Cairo from 'cairo';

const ANG = -0.92;            // capsule slant (radians): rising to the right, like "/"
const DIRX = -Math.cos(-ANG) * 0.55, DIRY = Math.sin(-ANG) * 1.0;   // they fall down and to the left

function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export const RainSky = GObject.registerClass(class QosRainSky extends St.DrawingArea {
    _init(params = {}) {
        super._init({reactive: false, ...params});
        const r = rnd(7);
        this._t0 = GLib.get_monotonic_time() / 1e6;
        // depth layers: far (small, faint), mid, near (big, bright)
        this._drops = [];
        for (const [n, scale, alpha, speed] of [[20, 0.45, 0.30, 0.05], [15, 0.72, 0.55, 0.08], [11, 1.0, 0.92, 0.12]])
            for (let i = 0; i < n; i++)   // spread evenly (jittered), so they never clump
                this._drops.push({x: (i + 0.15 + r() * 0.7) / n, y: ((i * 0.618) % 1 + r() * 0.2) % 1, len: (0.55 + r() * 0.6) * scale,
                    wid: (0.8 + r() * 0.3) * scale, a: alpha, sp: speed * (0.8 + r() * 0.5)});
        this._clouds = [];
        for (let i = 0; i < 5; i++) this._clouds.push({x: (i + r() * 0.6) / 5, y: 0.1 + ((i * 0.37) % 1) * 0.75, s: 0.5 + r() * 0.45, sp: 0.004 + r() * 0.006});
        this._streaks = [];
        for (let i = 0; i < 26; i++) this._streaks.push({x: r(), y: r(), l: 0.5 + r(), sp: 0.35 + r() * 0.3});
        this._stars = [];
        for (let i = 0; i < 90; i++) this._stars.push({x: r(), y: r(), s: r(), p: r() * 6});
        this._tick = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 33, () => {
            if (this.mapped) this.queue_repaint();
            return GLib.SOURCE_CONTINUE;
        });
        this.connect('destroy', () => { if (this._tick) GLib.source_remove(this._tick); this._tick = 0; });
    }

    vfunc_repaint() {
        const cr = this.get_context();
        const [W, H] = this.get_surface_size();
        const t = GLib.get_monotonic_time() / 1e6 - this._t0;
        const U = Math.min(W, H) / 1000;   // size unit

        // deep blue night
        const sky = new Cairo.LinearGradient(0, 0, W * 0.3, H);
        sky.addColorStopRGB(0, 0.11, 0.24, 0.40);
        sky.addColorStopRGB(1, 0.07, 0.15, 0.28);
        cr.setSource(sky); cr.paint();

        // stars
        for (const s of this._stars) {
            const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * (0.6 + s.s) + s.p));
            cr.setSourceRGBA(0.85, 0.92, 1, a); cr.arc(s.x * W, s.y * H, 0.6 + s.s * 1.1, 0, 2 * Math.PI); cr.fill();
        }

        // thin streaks
        cr.setLineWidth(1.2 * Math.max(1, U)); cr.setLineCap(1);
        for (const s of this._streaks) {
            const k = (s.y + t * s.sp) % 1.3 - 0.15;
            const x = ((s.x - k * 0.55) % 1.4 + 1.4) % 1.4 * W - 0.2 * W, y = k * H, L = 160 * U * s.l;
            cr.setSourceRGBA(0.75, 0.86, 1, 0.16);
            cr.moveTo(x, y); cr.lineTo(x + Math.cos(ANG) * L, y + Math.sin(ANG) * L); cr.stroke();
        }

        const drawDrop = (d, far) => {
            const k = (d.y + t * d.sp) % 1.35 - 0.2;
            const cx = ((d.x * 1.5 + DIRX * k) % 1.5 + 1.5) % 1.5 * W - 0.25 * W, cy = k * H;
            const L = 300 * U * d.len, Wd = 92 * U * d.wid, R = Wd / 2;
            cr.save(); cr.translate(cx, cy); cr.rotate(ANG);
            const pill = (dx, dy) => {
                cr.newPath();
                cr.arc(-L / 2 + R + dx, dy, R, Math.PI / 2, 3 * Math.PI / 2);
                cr.arc(L / 2 - R + dx, dy, R, -Math.PI / 2, Math.PI / 2);
                cr.closePath();
            };
            if (far) {   // out of focus: three soft, slightly bigger passes instead of a sharp shape
                for (const [grow, a] of [[1.18, 0.25], [1.08, 0.35], [1.0, 0.45]]) {
                    cr.save(); cr.scale(grow, grow); pill(0, 0); cr.restore();
                    cr.setSourceRGBA(0.55, 0.70, 0.86, d.a * a); cr.fill();
                }
                cr.restore(); return;
            }
            // underside (the 3D edge)
            pill(Wd * 0.08, Wd * 0.16);
            cr.setSourceRGBA(0.36, 0.52, 0.72, d.a * 0.95); cr.fill();
            // body
            pill(0, 0);
            const g = new Cairo.LinearGradient(0, -R, 0, R);
            g.addColorStopRGBA(0, 0.64, 0.78, 0.91, d.a);
            g.addColorStopRGBA(1, 0.52, 0.68, 0.85, d.a);
            cr.setSource(g); cr.fill();
            // soft top highlight
            if (!far) {
                cr.newPath();
                cr.arc(-L / 2 + R * 1.2, -R * 0.35, R * 0.38, Math.PI, 1.5 * Math.PI);
                cr.lineTo(L / 2 - R * 1.4, -R * 0.73);
                cr.setLineWidth(R * 0.18); cr.setSourceRGBA(1, 1, 1, 0.18 * d.a); cr.stroke();
            }
            cr.restore();
        };
        // far drops, clouds, then mid and near drops (depth)
        for (const d of this._drops) if (d.a < 0.4) drawDrop(d, true);
        for (const c of this._clouds) {
            const x = ((c.x - t * c.sp) % 1.3 + 1.3) % 1.3 * W - 0.15 * W, y = c.y * H, s = 95 * U * c.s;
            const puffs = [[0, 0, 0.62], [0.55, -0.28, 0.5], [1.05, 0.05, 0.55], [0.45, 0.25, 0.55], [-0.45, 0.2, 0.42]];
            cr.newPath();
            for (const [dx, dy, r] of puffs) { cr.newSubPath(); cr.arc(x + dx * s, y + dy * s, r * s, 0, 2 * Math.PI); }
            const g = new Cairo.LinearGradient(0, y - s, 0, y + s);
            g.addColorStopRGBA(0, 0.62, 0.77, 0.91, 0.80); g.addColorStopRGBA(1, 0.48, 0.65, 0.84, 0.70);
            cr.setSource(g); cr.fill();
        }
        for (const d of this._drops) if (d.a >= 0.4) drawDrop(d, false);
        cr.$dispose();
    }
});
