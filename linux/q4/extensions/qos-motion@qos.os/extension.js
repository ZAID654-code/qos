// QOS Motion (c) 2026 Zaid. One motion language for the whole desktop, and battery-aware effects.
// Every part is optional: if GNOME changes an internal, that part switches itself off and the rest keeps working.
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import GObject from 'gi://GObject';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as BoxPointer from 'resource:///org/gnome/shell/ui/boxpointer.js';
import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';

const SPRING = Clutter.AnimationMode.EASE_OUT_BACK;   // the QOS "spring": quick, with a small overshoot
const SETTLE = Clutter.AnimationMode.EASE_OUT_QUINT;  // for things that should glide to rest
const SPEEDS = {calm: 1.3, normal: 1.0, snappy: 0.75};
const HEAVY = ['compiz-windows-effect@hermes83.github.com', 'desktop-cube@schneegans.github.com', 'blur-my-shell@aunetx'];

const fl = v => Number(v) + 1e-4;
const Corners = GObject.registerClass(class QosMotionCorners extends Clutter.ShaderEffect {
    _init(src, rad) { super._init(); this._rad = rad; this.set_shader_source(src); }
    vfunc_paint_target(node, ctx) {
        const [w, h] = this.get_actor().get_size();
        this.set_uniform_value('W', fl(w)); this.set_uniform_value('H', fl(h)); this.set_uniform_value('rad', fl(this._rad));
        super.vfunc_paint_target(node, ctx);
    }
});

const CONF = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'motion.json']);

function readConf() {
    const d = {speed: 'normal', batterySaver: true, paused: []};
    try {
        const [, bytes] = GLib.file_get_contents(CONF);
        Object.assign(d, JSON.parse(new TextDecoder().decode(bytes)));
    } catch (_e) {}
    return d;
}

function writeConf(d) {
    try {
        GLib.mkdir_with_parents(GLib.path_get_dirname(CONF), 0o755);
        GLib.file_set_contents(CONF, JSON.stringify(d, null, 1));
    } catch (_e) {}
}

function guard(name, fn) {
    try { return fn(); } catch (e) { console.warn(`QOS Motion: ${name} off (${e.message})`); return null; }
}

export default class QosMotion extends Extension {
    enable() {
        this._inj = new InjectionManager();
        this._ids = [];
        this._conf = readConf();
        guard('speed', () => this._applySpeed());
        guard('menus', () => this._menus());
        guard('toggles', () => this._toggles());
        guard('notifications', () => this._notifications());
        guard('lock screen', () => this._lock());
        guard('battery', () => this._battery());
        guard('frosted menus', () => this._frost());
        guard('settings watch', () => this._watchConf());
    }

    // ---- speed: Calm / Normal / Snappy for every GNOME animation
    _applySpeed() {
        St.Settings.get().slow_down_factor = SPEEDS[this._conf.speed] ?? 1.0;
    }

    _watchConf() {
        const file = Gio.File.new_for_path(CONF);
        GLib.mkdir_with_parents(GLib.path_get_dirname(CONF), 0o755);
        this._mon = file.get_parent().monitor_directory(Gio.FileMonitorFlags.NONE, null);
        this._monId = this._mon.connect('changed', (_m, f) => {
            if (f.get_basename() !== 'motion.json') return;
            const paused = this._conf.paused;
            this._conf = readConf();
            this._conf.paused = paused;
            guard('speed', () => this._applySpeed());
            guard('battery', () => this._onPower());
        });
    }

    // ---- menus: pop open from their button with a spring (GNOME 46-50 BoxPointer)
    _menus() {
        this._inj.overrideMethod(BoxPointer.BoxPointer.prototype, 'open', orig => function (animate, onComplete) {
            orig.call(this, animate, onComplete);
            if (!(animate & BoxPointer.PopupAnimation.SLIDE)) return;
            this.set_scale(0.9, 0.9);
            this.ease({scale_x: 1, scale_y: 1, duration: 260, mode: SPRING});
        });
    }

    // ---- quick settings toggles squish when pressed
    _toggles() {
        const qs = Main.panel.statusArea.quickSettings;
        const menu = qs?.menu;
        if (!menu?._grid) throw new Error('no quick settings grid');
        const hook = () => {
            for (const tile of menu._grid.get_children()) {
                if (tile._qosSquish) continue;
                tile._qosSquish = true;
                tile.set_pivot_point(0.5, 0.5);
                const btns = [tile, ...tile.get_children()].filter(a => a instanceof St.Button);
                for (const b of btns) {
                    b.connect('notify::pressed', () => tile.ease({
                        scale_x: b.pressed ? 0.94 : 1, scale_y: b.pressed ? 0.94 : 1,
                        duration: b.pressed ? 90 : 220, mode: b.pressed ? Clutter.AnimationMode.EASE_OUT_QUAD : SPRING,
                    }));
                }
            }
        };
        this._ids.push([menu, menu.connect('open-state-changed', (_m, open) => { if (open) hook(); })]);
        hook();
    }

    // ---- notifications: right side, slide in from the edge with a spring
    _notifications() {
        const tray = Main.messageTray;
        this._oldAlign = tray.bannerAlignment;
        tray.bannerAlignment = Clutter.ActorAlign.END;
        this._inj.overrideMethod(tray, '_showNotification', orig => function (...args) {
            orig.apply(this, args);
            const bin = this._bannerBin;
            if (!bin) return;
            bin.translation_x = 120;
            bin.ease({translation_x: 0, duration: 380, mode: SPRING});
        });
    }

    // ---- lock screen: clock rises in, wallpaper slowly drifts closer
    _lock() {
        const shield = Main.screenShield;
        if (!shield) throw new Error('no screen shield');
        const play = () => {
            const d = shield._dialog;
            if (!d) return GLib.SOURCE_REMOVE;
            const clock = d._clock;
            if (clock) guard('lock layout', () => {
                // layout: small date above a big clock, top-left of the screen
                for (const l of [clock._time, clock._date, clock._hint]) if (l) l.x_align = Clutter.ActorAlign.START;
                if (clock._date && clock._time) clock.set_child_below_sibling(clock._date, clock._time);
                const place = (animate) => {
                    const mon = Main.layoutManager.primaryMonitor;
                    const [cx, cy] = clock.get_transformed_position();
                    const tx = clock.translation_x + (mon.x + 64) - cx;
                    const ty = clock.translation_y - (clock._qosGnomeTy ?? 0) + (mon.y + 44) - cy;
                    clock._qosTx = tx; clock._qosTy = ty;
                    clock.remove_all_transitions();
                    if (animate) {
                        clock.translation_x = tx; clock.translation_y = ty + 34; clock.opacity = 0;
                        clock.ease({opacity: 255, translation_y: ty, delay: 120, duration: 700, mode: SETTLE});
                    } else {
                        clock.translation_x = tx; clock.translation_y = ty;
                    }
                };
                if (!d._qosWrapped && typeof d._setTransitionProgress === 'function') {
                    // GNOME slides the clock while switching to the password page: keep our top-left offset underneath
                    d._qosWrapped = true;
                    const orig = d._setTransitionProgress;
                    d._setTransitionProgress = function (progress) {
                        orig.call(this, progress);
                        if (clock._qosTy === undefined) return;
                        clock._qosGnomeTy = clock.translation_y;
                        clock.translation_x = clock._qosTx;
                        clock.translation_y = clock._qosTy + clock._qosGnomeTy;
                    };
                }
                if (!clock._qosPlaced) {
                    clock._qosPlaced = true;
                    clock.connect('notify::allocation', () => { if (!clock.get_transition('translation-y')) GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { place(false); return GLib.SOURCE_REMOVE; }); });
                }
                place(true);
            });
            const bg = d._backgroundGroup;
            if (bg && !this._onBattery) {
                bg.set_pivot_point(0.5, 0.5);
                bg.set_scale(1.0, 1.0);
                bg.ease({scale_x: 1.05, scale_y: 1.05, duration: 14000, mode: Clutter.AnimationMode.EASE_OUT_SINE});
            }
            return GLib.SOURCE_REMOVE;
        };
        this._ids.push([shield, shield.connect('locked-changed', () => {
            if (shield.locked) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 60, play);
        })]);
    }

    // ---- frosted glass behind quick settings and the calendar (blur of whatever is behind, rounded)
    _frost() {
        const src = new TextDecoder().decode(GLib.file_get_contents(this.path + '/corners.glsl')[1]);
        this._frosted = [];
        for (const [item, rad] of [[Main.panel.statusArea.quickSettings, 30], [Main.panel.statusArea.dateMenu, 30]]) {
            const box = item?.menu?.box;
            if (!box) continue;
            box.add_style_class_name('qos-frosted');
            box.add_effect_with_name('qos-corners', new Corners(src, rad)); // first added = applied last
            const blur = new Shell.BlurEffect({mode: Shell.BlurMode.BACKGROUND, brightness: 0.78});
            try { blur.radius = 60; } catch (_e) {}
            try { blur.sigma = 30; } catch (_e) {}
            box.add_effect_with_name('qos-blur', blur);
            this._frosted.push(box);
        }
    }

    // ---- battery saver: pause the heaviest effects on battery, bring them back on power
    _battery() {
        this._onBattery = false;
        this._upower = new Gio.DBusProxy({
            g_connection: Gio.DBus.system, g_name: 'org.freedesktop.UPower',
            g_object_path: '/org/freedesktop/UPower', g_interface_name: 'org.freedesktop.UPower',
            g_flags: Gio.DBusProxyFlags.DO_NOT_AUTO_START,
        });
        this._upower.init_async(GLib.PRIORITY_DEFAULT, null, (p, res) => {
            try { p.init_finish(res); } catch (_e) { return; }
            this._upId = p.connect('g-properties-changed', () => this._onPower());
            this._onPower();
        });
    }

    _onPower() {
        const v = this._upower?.get_cached_property('OnBattery');
        this._onBattery = v ? v.unpack() : false;
        const em = Main.extensionManager;
        const enabled = () => global.settings.get_strv('enabled-extensions');
        if (this._onBattery && this._conf.batterySaver) {
            const now = HEAVY.filter(u => enabled().includes(u) && !this._conf.paused.includes(u));
            for (const u of now) em.disableExtension(u);
            if (now.length) { this._conf.paused = [...this._conf.paused, ...now]; writeConf(this._conf); }
        } else if (this._conf.paused.length) {
            for (const u of this._conf.paused) em.enableExtension(u);
            this._conf.paused = [];
            writeConf(this._conf);
        }
    }

    disable() {
        for (const b of this._frosted ?? []) { try { b.remove_effect_by_name('qos-blur'); b.remove_effect_by_name('qos-corners'); b.remove_style_class_name('qos-frosted'); } catch (_e) {} }
        this._frosted = [];
        this._inj?.clear();
        this._inj = null;
        for (const [o, id] of this._ids ?? []) { try { o.disconnect(id); } catch (_e) {} }
        this._ids = [];
        if (this._oldAlign !== undefined) { try { Main.messageTray.bannerAlignment = this._oldAlign; } catch (_e) {} }
        if (this._monId) { this._mon.disconnect(this._monId); this._mon.cancel(); this._monId = 0; }
        if (this._upId) { this._upower.disconnect(this._upId); this._upId = 0; }
        this._upower = null;
        // never leave effects paused, and never leave GNOME slowed down, once Motion is off (or the screen locks: Motion stays on there)
        if (this._conf?.paused?.length && !Main.sessionMode.isLocked) {
            for (const u of this._conf.paused) Main.extensionManager.enableExtension(u);
            this._conf.paused = []; writeConf(this._conf);
        }
        St.Settings.get().slow_down_factor = 1.0;
    }
}
