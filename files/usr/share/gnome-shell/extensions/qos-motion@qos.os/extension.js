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
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as OsdWindow from 'resource:///org/gnome/shell/ui/osdWindow.js';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';
import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import {RainSky} from './rain.js';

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
        GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { try { this._living(); } catch (e) { logError(e, 'QOS living wallpaper'); } return GLib.SOURCE_REMOVE; });
        guard('speed', () => this._applySpeed());
        guard('menus', () => this._menus());
        guard('toggles', () => this._toggles());
        guard('notifications', () => this._notifications());
        guard('lock screen', () => this._lock());
        guard('battery', () => this._battery());
        guard('frosted menus', () => this._frost());
        guard('settings watch', () => this._watchConf());
        guard('menu stagger', () => this._stagger());
        guard('osd', () => this._osd());
        guard('unlock zoom', () => this._unlockZoom());
        guard('startup intro', () => this._intro());
        guard('effects', () => this._effects());
        guard('mode reveal', () => this._modeReveal());
        guard('settings button', () => this._settingsButton());
        guard('performance toggle', () => this._perfToggle());
        guard('spaces tile', () => this._spacesTile());
        guard('desktop menu', () => this._desktopMenu());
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
            if (f.get_basename() === 'effects.json') { guard('effects', () => this._effects()); return; }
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
        this._inj.overrideMethod(BoxPointer.BoxPointer.prototype, 'close', orig => function (animate, onComplete) {
            if (animate & BoxPointer.PopupAnimation.SLIDE) this.ease({scale_x: 0.94, scale_y: 0.94, duration: 150, mode: Clutter.AnimationMode.EASE_IN_QUAD});
            orig.call(this, animate, () => { this.set_scale(1, 1); onComplete?.(); });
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
                // switching on: the tile's icon pops
                tile.connect('notify::checked', () => {
                    if (!tile.checked || !tile.mapped) return;
                    const ic = tile._icon ?? tile.get_first_child()?.get_first_child?.();
                    if (!ic?.set_pivot_point) return;
                    ic.set_pivot_point(0.5, 0.5); ic.set_scale(1.35, 1.35);
                    ic.ease({scale_x: 1, scale_y: 1, duration: 380, mode: SPRING});
                });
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
        tray.bannerAlignment = Clutter.ActorAlign.CENTER;
        // QOS Island: a notification grows out of a small pill at the top centre, then shrinks back into it
        this._inj.overrideMethod(tray, '_showNotification', orig => function (...args) {
            orig.apply(this, args);
            const bin = this._bannerBin;
            if (!bin) return;
            bin.add_style_class_name('qos-island');
            bin.set_pivot_point(0.5, 0);
            bin.remove_all_transitions();
            bin.set_scale(0.22, 0.32); bin.opacity = 0; bin.translation_y = -18;
            bin.ease({opacity: 255, duration: 140, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
            bin.ease({scale_x: 1, scale_y: 1, translation_y: 0, duration: 520, mode: SPRING});
        });
        this._inj.overrideMethod(tray, '_hideNotification', orig => function (animate) {
            orig.call(this, animate);
            const bin = this._bannerBin;
            if (bin && animate) {
                bin.set_pivot_point(0.5, 0);
                bin.ease({scale_x: 0.25, scale_y: 0.3, duration: 220, mode: Clutter.AnimationMode.EASE_IN_QUAD});
            }
        });
    }

    // ---- lock screen, LunariaOS style: sharp wallpaper, date + big clock top-left,
    //      avatar + name + password pill at the bottom right away, settings bottom-left, power bottom-right
    _lock() {
        const shield = Main.screenShield;
        if (!shield) throw new Error('no screen shield');
        const play = () => {
            const d = shield._dialog;
            if (!d || d._qosLunaria) return GLib.SOURCE_REMOVE;
            d._qosLunaria = true;
            guard('lock status', () => {   // top-right like the reference: Wi-Fi + battery only, no keyboard layout label
                const kb = Main.panel.statusArea.keyboard?.container;
                if (kb) { kb.hide(); d.connect('destroy', () => kb.show()); }
            });
            const clock = d._clock, prompt = d._promptBox;
            const mon = () => Main.layoutManager.primaryMonitor;
            // Lunaria-style layouts from Appearance › Lock Screen: centered, classic, inverted, stacked, text, one
            let cfg = {};
            try { cfg = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'lockscreen.json']))[1])); } catch (_e) {}
            const layout = cfg.layout || 'classic'; // default = reference layout: date + clock top-left, small sign-in at the bottom
            const qosl = layout === 'qos';
            const centered = layout === 'centered' || qosl;   // both sit in the middle of the screen
            d.add_style_class_name(`qos-lock-layout-${layout}`);
            d.add_style_class_name(`qos-clock-${cfg.clockStyle || 'thin'}`);
            const yFrac = {top: 0.09, upper: 0.18, center: 0.30}[cfg.clockPos || 'upper'] ?? 0.18;

            // 1. no blur, no dimming: show the wallpaper as it is
            guard('lock wallpaper', () => {
                const sharpen = () => {
                    for (const w of d._backgroundGroup?.get_children() ?? []) {
                        for (const e of w.get_effects()) {
                            if (!(e instanceof Shell.BlurEffect)) continue;
                            try { e.radius = 0; } catch (_e) {}
                            try { e.brightness = 0.96; } catch (_e) {}
                            e.enabled = false;
                        }
                    }
                };
                if (typeof d._updateBackgroundEffects === 'function') {
                    const orig = d._updateBackgroundEffects;
                    d._updateBackgroundEffects = function () { orig.call(this); sharpen(); };
                }
                sharpen();
                d._backgroundGroup?.connect('child-added', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { sharpen(); return GLib.SOURCE_REMOVE; }));
                GLib.timeout_add(GLib.PRIORITY_DEFAULT, 400, () => { sharpen(); return GLib.SOURCE_REMOVE; });
            });

            // 1b. the QOS rain scene behind everything (QOS Settings › Lock Screen › Background: Rain / Wallpaper)
            // Weather (default): the scene follows the real weather — rain, storm, snow, clear night/day, clouds. Rain: always rain.
            const bgMode = cfg.background ?? 'weather';
            if (bgMode === 'rain' || bgMode === 'weather') guard('lock rain', () => {
                const m = mon();
                let kind = 'rain';
                if (bgMode === 'weather') {
                    try {
                        const w = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']))[1]));
                        const c = +(w.current_condition?.[0]?.weatherCode ?? 113), hr = new Date().getHours(), night = hr < 6 || hr >= 18;
                        kind = [200, 386, 389, 392, 395].includes(c) ? 'storm'
                            : [179, 227, 230, 323, 326, 329, 332, 335, 338, 350, 368, 371, 374, 377].includes(c) ? 'snow'
                            : [176, 182, 185, 263, 266, 281, 284, 293, 296, 299, 302, 305, 308, 311, 314, 317, 320, 353, 356, 359, 362, 365].includes(c) ? 'rain'
                            : [143, 248, 260].includes(c) ? 'fog' : [116, 119, 122].includes(c) ? (night ? 'cloud-night' : 'cloud') : (night ? 'clear-night' : 'clear-day');
                    } catch (_e) { kind = 'rain'; }
                }
                const rain = new RainSky({x: m.x, y: m.y, width: m.width, height: m.height}, GLib.getenv('QOS_LOCK_SKY') || kind);
                if (d._backgroundGroup) d.insert_child_above(rain, d._backgroundGroup); else d.insert_child_at_index(rain, 0);
                rain.opacity = 0; rain.ease({opacity: 255, duration: 700, mode: SETTLE});
            });

            // 2. clock top-left, always visible
            const ok = (...v) => v.every(Number.isFinite);
            const placeClock = () => {
                if (!clock) return;
                const m = mon();
                const [cx, cy] = clock.get_transformed_position();
                const tx = centered ? m.x + Math.round((m.width - clock.width) / 2) : m.x + 56;
                const ty = centered ? m.y + Math.round(m.height * (qosl ? yFrac : 0.20)) : m.y + 40;
                if (!ok(cx, cy, tx, ty, clock.width)) return;
                clock._qosTx = clock.translation_x + tx - cx;
                clock._qosTy = clock.translation_y + ty - cy;
            };
            // 3. prompt at the bottom centre
            const placePrompt = () => {
                if (!prompt || !d._stack) return;
                const m = mon();
                const [, sy] = d._stack.get_transformed_position();
                const top = sy + prompt.allocation.y1;
                if (!ok(top, prompt.height)) return;
                prompt._qosTy = (m.y + m.height - 90 - prompt.height) - top;
            };
            // 3a. QOS: info chips under the clock (date · battery · weather)
            let chips = null;
            if (qosl && cfg.chips !== false) guard('lock chips', () => {
                chips = new St.BoxLayout({style_class: 'qos-lock-chips', reactive: false});
                const chip = (icon, text) => {
                    const b = new St.BoxLayout({style_class: 'qos-lock-chip'});
                    if (icon) b.add_child(new St.Icon({icon_name: icon, style_class: 'qos-lock-chip-icon', y_align: Clutter.ActorAlign.CENTER}));
                    b.add_child(new St.Label({text, y_align: Clutter.ActorAlign.CENTER}));
                    chips.add_child(b);
                };
                chip('x-office-calendar-symbolic', GLib.DateTime.new_now_local().format('%A, %-d %B'));
                for (const n of ['BAT0', 'BAT1']) {
                    try {
                        const cap = new TextDecoder().decode(GLib.file_get_contents(`/sys/class/power_supply/${n}/capacity`)[1]).trim();
                        const st = new TextDecoder().decode(GLib.file_get_contents(`/sys/class/power_supply/${n}/status`)[1]).trim();
                        chip(st === 'Charging' ? 'battery-good-charging-symbolic' : 'battery-good-symbolic', `${cap}%`);
                        break;
                    } catch (_e) {}
                }
                try {
                    const j = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']))[1]));
                    const c = j.current_condition[0];
                    chip('weather-few-clouds-symbolic', `${c.temp_C}° ${c.weatherDesc[0].value}`);
                } catch (_e) {}
                d.add_child(chips);
                chips.opacity = 0;
            });
            // 3a+. now playing on the lock screen: title + play/pause/skip, in a glass pill under the chips
            let media = null;
            guard('lock media', () => {
                const names = Gio.DBus.session.call_sync('org.freedesktop.DBus', '/org/freedesktop/DBus', 'org.freedesktop.DBus', 'ListNames',
                    null, null, Gio.DBusCallFlags.NONE, 800, null).deep_unpack()[0].filter(n => n.startsWith('org.mpris.MediaPlayer2.'));
                let player = null;
                for (const n of names) {
                    const pr = Gio.DBusProxy.new_for_bus_sync(Gio.BusType.SESSION, Gio.DBusProxyFlags.NONE, null, n, '/org/mpris/MediaPlayer2', 'org.mpris.MediaPlayer2.Player', null);
                    const st = pr.get_cached_property('PlaybackStatus')?.unpack();
                    if (st === 'Playing' || (st === 'Paused' && !player)) player = pr;
                    if (st === 'Playing') break;
                }
                if (!player) return;
                media = new St.BoxLayout({style_class: 'qos-lock-media', reactive: true});
                media.add_child(new St.Icon({icon_name: 'audio-x-generic-symbolic', style_class: 'qos-lock-chip-icon', y_align: Clutter.ActorAlign.CENTER}));
                const title = new St.Label({style_class: 'qos-lock-media-title', y_align: Clutter.ActorAlign.CENTER});
                media.add_child(title);
                const btn = (icon, method) => {
                    const b = new St.Button({style_class: 'qos-lock-media-btn', can_focus: true, child: new St.Icon({icon_name: icon, icon_size: 16})});
                    b.connect('clicked', () => player.call(method, null, Gio.DBusCallFlags.NONE, -1, null, null));
                    media.add_child(b); return b;
                };
                btn('media-skip-backward-symbolic', 'Previous');
                const pp = btn('media-playback-pause-symbolic', 'PlayPause');
                btn('media-skip-forward-symbolic', 'Next');
                const sync = () => {
                    const md = player.get_cached_property('Metadata')?.deep_unpack() ?? {};
                    const t = md['xesam:title']?.unpack?.() ?? md['xesam:title'] ?? '';
                    const a = md['xesam:artist']?.deep_unpack?.()?.[0] ?? '';
                    title.text = (a ? `${t} · ${a}` : t) || 'Playing';
                    const playing = player.get_cached_property('PlaybackStatus')?.unpack() === 'Playing';
                    pp.child.icon_name = playing ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic';
                };
                sync();
                const id = player.connect('g-properties-changed', sync);
                media.connect('destroy', () => player.disconnect(id));
                d.add_child(media);
                media.opacity = 0;
            });
            const placeMedia = () => {
                if (!media || !clock || clock._qosTx === undefined) return;
                const m = mon();
                const [, cy] = clock.get_transformed_position();
                const y = chips ? chips.y + chips.height + 12 : cy + clock.height + 14;
                if (!ok(y, media.width)) return;
                media.set_position(m.x + Math.round((m.width - media.width) / 2), Math.round(y));
            };
            const placeChips = () => {
                if (!chips || !clock || clock._qosTx === undefined) return;
                const m = mon();
                const [, cy] = clock.get_transformed_position();
                if (!ok(cy, chips.width, clock.height)) return;
                chips.set_position(m.x + Math.round((m.width - chips.width) / 2), Math.round(cy + clock.height + 14));
            };
            // 3b. notifications sit under the clock, like LunariaOS
            const nb = d._notificationsBox;
            const placeNotes = () => {
                if (!nb || !clock || clock._qosTx === undefined) return;
                const m = mon();
                const [nx, ny] = nb.get_transformed_position();
                const [, cy] = clock.get_transformed_position();
                if (!ok(nx, ny, cy, nb.width, clock.height)) return;
                nb._qosTx = nb.translation_x + (centered ? m.x + Math.round((m.width - nb.width) / 2) : m.x + 48) - nx;
                nb._qosTy = nb.translation_y + (cy + clock.height + 20 + (chips ? chips.height + 18 : 0) + (media ? media.height + 14 : 0)) - ny;
                nb.translation_x = nb._qosTx; nb.translation_y = nb._qosTy;
            };
            // top-left layouts: our own date + time (GNOME's clock is clipped by its box when moved to the corner)
            let corner = null;
            if (!centered && clock) guard('lock corner clock', () => {
                corner = new St.BoxLayout({vertical: true, style_class: 'qos-lock-corner', reactive: false});
                const dl = new St.Label({style_class: 'qos-lock-corner-date'}), tl = new St.Label({style_class: 'qos-lock-corner-time'});
                corner.add_child(dl); corner.add_child(tl); d.add_child(corner);
                const W = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
                const upd = () => {
                    const now = GLib.DateTime.new_now_local(), h = now.get_hour(), m = now.get_minute(), p2 = n => String(n).padStart(2, '0');
                    dl.text = now.format('%A, %B %-d');
                    tl.text = layout === 'stacked' ? `${p2(h)}\n${p2(m)}` : layout === 'text' ? `${W[h % 12]}\n${p2(m)}` : `${h}:${p2(m)}`;
                    dl.visible = layout !== 'one';
                    if (layout === 'inverted') corner.set_child_above_sibling(dl, tl); else corner.set_child_below_sibling(dl, tl);
                    const mm = mon(); if (mm) corner.set_position(mm.x + 56, mm.y + 44);
                };
                upd(); clock._wallClock?.connect('notify::clock', () => guard('lock corner clock', upd));
                corner.opacity = 0; corner.translation_y = 10;
                corner.ease({opacity: 255, translation_y: 0, delay: 80, duration: 600, mode: SETTLE});
            });
            const fix = () => {
                if (clock && corner) { clock.visible = false; }
                else if (clock) {
                    clock.visible = true;   // always shown (GNOME hides it when the password box opens)
                    clock.set({opacity: 255, scale_x: 1, scale_y: 1});
                    if (Number.isFinite(clock._qosTx) && Number.isFinite(clock._qosTy)) clock.set({translation_x: clock._qosTx, translation_y: clock._qosTy});
                    else GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { guard('lock place', () => { placeClock(); placeChips?.(); }); return GLib.SOURCE_REMOVE; });
                }
                if (prompt && Number.isFinite(prompt._qosTy))
                    prompt.translation_y = prompt._qosTy + (prompt._qosAnim ?? 0);
            };
            if (clock) guard('lock clock', () => {
                for (const l of [clock._time, clock._date]) if (l) l.x_align = centered ? Clutter.ActorAlign.CENTER : Clutter.ActorAlign.START;
                if (clock._hint) clock._hint.hide();
                if (clock._date && clock._time) clock.set_child_below_sibling(clock._date, clock._time);
                const W = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
                const M = {0: "o'clock", 5: 'oh five', 10: 'ten', 15: 'fifteen', 20: 'twenty', 25: 'twenty five', 30: 'thirty', 35: 'thirty five', 40: 'forty', 45: 'forty five', 50: 'fifty', 55: 'fifty five'};
                const apply = () => {
                    const t = clock._time; if (!t) return;
                    const now = GLib.DateTime.new_now_local(); const h = now.get_hour(), m = now.get_minute();
                    const p2 = n => String(n).padStart(2, '0');
                    if (layout === 'stacked') t.text = `${p2(h)}\n${p2(m)}`;
                    else if (layout === 'text') t.text = `${W[h % 12]}\n${M[m - m % 5]}`;
                    if (layout === 'stacked' || layout === 'text') { t.clutter_text.line_wrap = false; t.clutter_text.set_line_alignment?.(0); }
                    t.add_style_class_name(`qos-lock-${layout}`);
                    if (qosl && cfg.size) t.set_style(`font-size: ${Math.round(cfg.size * 1.5)}pt;`);
                    if (centered && clock._date) clock._date.text = now.format('%a %-d %b'); // "Thu 7 Mar", like LunariaOS
                    if (clock._date) clock._date.visible = layout !== 'one' && !qosl; // QOS layout shows the date in a chip
                    if (layout === 'inverted' && clock._date) clock.set_child_above_sibling(clock._date, t);
                };
                clock._wallClock?.connect('notify::clock', () => {
                    guard('lock layout', apply); // runs after GNOME's own update
                    const t = clock._time; if (!t) return;   // the new minute rolls in from below
                    t.remove_transition('translation-y'); t.translation_y = 18; t.opacity = 90;
                    t.ease({translation_y: 0, opacity: 255, duration: 520, mode: SETTLE});
                });
                apply();
            });
            guard('lock transition', () => {
                const orig = d._setTransitionProgress;
                if (typeof orig !== 'function') return;
                d._setTransitionProgress = function (progress) {
                    orig.call(this, progress);
                    if (prompt) prompt._qosAnim = prompt.translation_y; // GNOME's own slide, kept on top of ours
                    fix();
                };
            });
            for (const a of [clock, prompt, d._stack, d._notificationsBox]) if (a) a.connect('notify::allocation', () =>
                GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { guard('lock place', () => { placeClock(); placePrompt(); fix(); placeChips(); placeMedia(); placeNotes(); }); return GLib.SOURCE_REMOVE; }));

            // 4. avatar + name in one row above a slim password pill
            guard('lock user row', () => {
                const sync = () => {
                    const well = d._authPrompt?._userWell;
                    if (well && !well._qosHooked) { well._qosHooked = true; well.connect('notify::child', () => guard('lock user row', sync)); }
                    const uw = well?.get_child();
                    const ent = d._authPrompt?._entry;
                    if (ent && !ent._qosHint) { ent._qosHint = true; try { ent.hint_text = 'Enter password'; } catch (_e) {} }
                    if (qosl && cfg.card !== false) d._authPrompt?.add_style_class_name('qos-signin-card');
                    const ap = d._authPrompt;
                    if (ap && !ap._qosShake) {
                        ap._qosShake = true;
                        ap.connect('failed', () => {
                            const seq = [16, -14, 10, -8, 5, 0]; let i = 0;
                            const step = () => { if (i >= seq.length) return; ap.ease({translation_x: seq[i++], duration: 55, mode: Clutter.AnimationMode.EASE_OUT_QUAD, onComplete: step}); };
                            step();
                        });
                    }
                    if (uw && uw.orientation !== Clutter.Orientation.HORIZONTAL) {
                        uw.orientation = Clutter.Orientation.HORIZONTAL;
                        uw.x_align = Clutter.ActorAlign.CENTER;
                        uw.add_style_class_name('qos-lock-user');
                    }
                };
                const origShow = d._showPrompt;
                if (typeof origShow === 'function')
                    d._showPrompt = function (...args) { const r = origShow.apply(this, args); guard('lock user row', sync); return r; };
            });

            // 5. round buttons: quick settings bottom-left, power bottom-right
            guard('lock buttons', () => {
                const mk = (icon, x, cb, top = false) => {
                    const b = new St.Button({style_class: 'qos-lock-round', can_focus: true, reactive: true,
                        child: new St.Icon({icon_name: icon, icon_size: 22})});
                    b.connect('clicked', cb);
                    d.add_child(b);
                    const pos = () => {
                        const m = mon();
                        b.set_position(x(m, b), top ? m.y + 24 : m.y + m.height - 24 - b.height);
                    };
                    b.connect('notify::width', pos);
                    GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { pos(); return GLib.SOURCE_REMOVE; });
                    return b;
                };
                if (!centered || qosl) mk('emblem-system-symbolic', m => m.x + 22, () => Main.panel.statusArea.quickSettings?.menu?.open());
                if (!centered || qosl) mk('system-shutdown-symbolic', (m, b) => m.x + m.width - 22 - b.width, () => {
                    import('resource:///org/gnome/shell/misc/systemActions.js')
                        .then(S => S.getDefault().activatePowerOff()).catch(logError);
                }); // centered: power stays in the top-right status pill, like LunariaOS
            });

            // 6. password ready right away, with a soft rise
            guard('lock prompt', () => {
                if (typeof d._showPrompt === 'function') d._showPrompt();
            });
            GLib.idle_add(GLib.PRIORITY_DEFAULT, () => {
                guard('lock place', () => { placeClock(); placePrompt(); fix(); placeChips(); placeMedia(); placeNotes(); });
                if (clock && !corner) { clock.opacity = 0; clock.ease({opacity: 255, delay: 80, duration: 600, mode: SETTLE}); }
                if (chips) {   // chips float up one by one
                    chips.opacity = 255;
                    chips.get_children().forEach((c, i) => { c.opacity = 0; c.translation_y = 14; c.ease({opacity: 255, translation_y: 0, delay: 260 + i * 90, duration: 520, mode: SETTLE}); });
                }
                if (media) { media.translation_y = 16; media.ease({opacity: 255, translation_y: 0, delay: 520, duration: 520, mode: SETTLE}); }
                const card = d._authPrompt;
                if (card && qosl) { card.set_pivot_point(0.5, 1); card.set_scale(0.92, 0.92); card.ease({scale_x: 1, scale_y: 1, delay: 180, duration: 560, mode: SPRING}); }
                return GLib.SOURCE_REMOVE;
            });
            return GLib.SOURCE_REMOVE;
        };
        this._ids.push([shield, shield.connect('locked-changed', () => {
            if (shield.locked) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 60, play);
        })]);
        if (shield.locked) play();

        // unlock: a halo ring bursts out of the sign-in card, the lock screen zooms past you, the desktop settles in
        this._inj.overrideMethod(shield, '_continueDeactivate', orig => function (animate) {
            const group = this._lockDialogGroup;
            const card = this._dialog?._authPrompt;
            let cx = global.stage.width / 2, cy = global.stage.height * 0.72;
            try { if (card?.mapped) { const [x, y] = card.get_transformed_position(); cx = x + card.width / 2; cy = y + card.height / 2; } } catch (_e) {}
            orig.call(this, animate);
            if (!animate || !group?.get_transition?.('translation-y')) return;
            group.remove_transition('translation-y');
            group.translation_y = 0;
            group.set_pivot_point(cx / Math.max(1, global.stage.width), cy / Math.max(1, global.stage.height));
            // the ring
            const ring = new St.Widget({style_class: 'qos-unlock-ring', width: 120, height: 120, reactive: false});
            Main.layoutManager.uiGroup.add_child(ring);
            ring.set_position(Math.round(cx - 60), Math.round(cy - 60));
            ring.set_pivot_point(0.5, 0.5); ring.set_scale(0.4, 0.4); ring.opacity = 255;
            ring.ease({scale_x: 9, scale_y: 9, opacity: 0, duration: 700, mode: Clutter.AnimationMode.EASE_OUT_CUBIC, onComplete: () => ring.destroy()});
            // the lock screen flies past, the desktop comes forward
            group.ease({scale_x: 1.18, scale_y: 1.18, opacity: 0, duration: 520, mode: Clutter.AnimationMode.EASE_IN_QUAD,
                onComplete: () => { group.set_scale(1, 1); group.opacity = 255; this._completeDeactivate(); }});
            for (const a of [global.window_group, Main.layoutManager._backgroundGroup]) {
                if (!a) continue;
                a.set_pivot_point(0.5, 0.5); a.remove_transition('scale-x'); a.remove_transition('scale-y');
                a.set_scale(0.9, 0.9); a.opacity = 0;
                a.ease({scale_x: 1, scale_y: 1, opacity: 255, delay: 140, duration: 620, mode: SETTLE});
            }
            Main.screenShield._qosZoomed = true;
        });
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
        const was = this._onBattery;
        this._onBattery = v ? v.unpack() : false;
        if (this._powerSeen && was === true && this._onBattery === false) guard('charging', () => this._chargePop());
        this._powerSeen = true;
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

    // ---- menu items cascade in, one after another (panel menus, quick settings tiles)
    _stagger() {
        this._inj.overrideMethod(PopupMenu.PopupMenu.prototype, 'open', orig => function (animate) {
            const was = this.isOpen;
            orig.call(this, animate);
            if (was || !this.isOpen || !animate) return;
            const box = this._grid ?? this.box;
            if (!box) return;
            const kids = box.get_children().filter(k => k.visible).slice(0, 18);
            kids.forEach((k, i) => {
                k.remove_transition('opacity'); k.remove_transition('translation-y');
                k.opacity = 0; k.translation_y = -8;
                k.ease({opacity: 255, translation_y: 0, delay: 30 + i * 16, duration: 260, mode: SETTLE});
            });
        });
    }

    // ---- volume / brightness pop-up springs in instead of fading
    _osd() {
        this._inj.overrideMethod(OsdWindow.OsdWindow.prototype, 'show', orig => function () {
            const was = this.visible;
            orig.call(this);
            const b = this._hbox;
            if (was || !b) return;
            b.set_pivot_point(0.5, 0.5);
            b.remove_all_transitions();
            b.set_scale(0.82, 0.82); b.translation_y = 18;
            b.ease({scale_x: 1, scale_y: 1, translation_y: 0, duration: 340, mode: SPRING});
        });
    }

    // ---- unlocking: the desktop zooms gently into place
    _unlockZoom() {
        const shield = Main.screenShield;
        if (!shield) return;
        this._ids.push([shield, shield.connect('locked-changed', () => {
            if (shield.locked || this._onBattery) return;
            if (shield._qosZoomed) { shield._qosZoomed = false; return; } // the unlock animation already did it
            for (const a of [global.window_group, Main.layoutManager._backgroundGroup]) {
                if (!a) continue;
                a.set_pivot_point(0.5, 0.5);
                a.remove_transition('scale-x'); a.remove_transition('scale-y');
                a.set_scale(1.05, 1.05);
                a.ease({scale_x: 1, scale_y: 1, duration: 620, mode: SETTLE});
            }
        })]);
    }

    // ---- after login: wallpaper settles from a slight zoom
    _intro() {
        const lm = Main.layoutManager;
        if (!lm._startingUp) return;
        const id = lm.connect('startup-complete', () => {
            lm.disconnect(id);
            const bg = lm._backgroundGroup;
            if (!bg) return;
            bg.set_pivot_point(0.5, 0.5);
            bg.set_scale(1.08, 1.08);
            bg.ease({scale_x: 1, scale_y: 1, duration: 1400, mode: SETTLE});
        });
    }

    // ---- plug in the charger: a glowing capsule fills up to your battery level
    _chargePop() {
        Gio.DBusProxy.new_for_bus(Gio.BusType.SYSTEM, Gio.DBusProxyFlags.DO_NOT_AUTO_START, null,
            'org.freedesktop.UPower', '/org/freedesktop/UPower/devices/DisplayDevice', 'org.freedesktop.UPower.Device', null,
            (_o, res) => {
                let pct = 0;
                try { pct = Gio.DBusProxy.new_for_bus_finish(res).get_cached_property('Percentage')?.unpack() ?? 0; } catch (_e) {}
                pct = Math.round(pct);
                this._chargeCapsule?.destroy();
                const mon = Main.layoutManager.primaryMonitor;
                const cap = this._chargeCapsule = new St.BoxLayout({style_class: 'qos-charge', reactive: false});
                const fill = new St.Widget({style_class: 'qos-charge-fill'});
                const track = new St.Widget({style_class: 'qos-charge-track', layout_manager: new Clutter.BinLayout()});
                fill.x_align = Clutter.ActorAlign.START;
                track.add_child(fill);
                cap.add_child(new St.Icon({icon_name: 'battery-full-charging-symbolic', style_class: 'qos-charge-icon'}));
                const col = new St.BoxLayout({vertical: true, y_align: Clutter.ActorAlign.CENTER, style: 'spacing: 6px;'});
                col.add_child(new St.Label({style_class: 'qos-charge-label', text: pct ? `Charging · ${pct}%` : 'Charging'}));
                col.add_child(track);
                cap.add_child(col);
                Main.layoutManager.uiGroup.add_child(cap);
                cap.set_pivot_point(0.5, 0.5);
                const place = () => cap.set_position(Math.round(mon.x + (mon.width - cap.width) / 2), Math.round(mon.y + mon.height - 90 - cap.height));
                place();
                cap.opacity = 0; cap.set_scale(0.6, 0.6);
                cap.ease({opacity: 255, scale_x: 1, scale_y: 1, duration: 420, mode: SPRING, onComplete: () => {
                    fill.ease({width: Math.max(6, track.width * (pct || 100) / 100), duration: 900, mode: SETTLE});
                }});
                fill.width = 6;
                GLib.timeout_add(GLib.PRIORITY_DEFAULT, 2900, () => {
                    if (this._chargeCapsule !== cap) return GLib.SOURCE_REMOVE;
                    cap.ease({opacity: 0, scale_x: 0.85, scale_y: 0.85, duration: 260, mode: Clutter.AnimationMode.EASE_IN_QUAD,
                        onComplete: () => { cap.destroy(); if (this._chargeCapsule === cap) this._chargeCapsule = null; }});
                    return GLib.SOURCE_REMOVE;
                });
            });
    }

    // ---- Appearance › Additional settings (LunariaOS "Visual effects"): blur strength + rounded screen corners
    _effects() {
        let e = {};
        try { e = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'effects.json']))[1])); } catch (_e) {}
        const blurOn = e.blur ?? true, strength = Math.max(1, Math.min(10, e.blurStrength ?? 6));
        for (const b of this._frosted ?? []) {
            const fx = b.get_effect('qos-blur');
            if (!fx) continue;
            fx.enabled = blurOn;
            try { fx.radius = strength * 10; } catch (_e) {}
            try { fx.sigma = strength * 5; } catch (_e) {}
        }
        // rounded screen corners ("virtual radius")
        for (const a of this._cornerActors ?? []) a.destroy();
        this._cornerActors = [];
        if (this._cornerMonId) { Main.layoutManager.disconnect(this._cornerMonId); this._cornerMonId = 0; }
        if (!e.corners) return;
        const r = Math.max(4, Math.min(160, e.cornerRadius ?? 20));
        const build = () => {
            for (const a of this._cornerActors) a.destroy();
            this._cornerActors = [];
            for (const m of Main.layoutManager.monitors) {
                for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
                    const d = new St.DrawingArea({width: r, height: r, reactive: false});
                    d.connect('repaint', area => {
                        const cr = area.get_context();
                        cr.setSourceRGBA(0, 0, 0, 1);
                        cr.setFillRule(1); // even-odd: the square minus the quarter circle facing the screen centre
                        cr.rectangle(0, 0, r, r);
                        cr.arc(cx ? 0 : r, cy ? 0 : r, r, 0, 2 * Math.PI);
                        cr.fill();
                        cr.$dispose?.();
                    });
                    d.set_position(m.x + cx * (m.width - r), m.y + cy * (m.height - r));
                    // GNOME 50 dropped "affectsInputRegion"; corners never take clicks anyway (reactive: false)
                    try { Main.layoutManager.addTopChrome(d, {affectsInputRegion: false, trackFullscreen: true}); }
                    catch (_e) { d.get_parent()?.remove_child(d); Main.layoutManager.addTopChrome(d, {trackFullscreen: true}); } // hidden over fullscreen games/videos
                    this._cornerActors.push(d);
                }
            }
        };
        build();
        this._cornerMonId = Main.layoutManager.connect('monitors-changed', build);
    }

    // ---- light <-> dark: the new look spreads out in a glowing circle from where you clicked
    _modeReveal() {
        const src = new TextDecoder().decode(GLib.file_get_contents(this.path + '/reveal.glsl')[1]);
        const Reveal = GObject.registerClass(class QosReveal extends Clutter.ShaderEffect {
            _init() { super._init(); this.set_shader_source(src); this.r = 0; this.cx = 0; this.cy = 0; }
            vfunc_paint_target(node, ctx) {
                const [w, h] = this.get_actor().get_size();
                for (const [k, v] of [['W', w], ['H', h], ['cx', this.cx], ['cy', this.cy], ['r', this.r]]) this.set_uniform_value(k, fl(v));
                super.vfunc_paint_target(node, ctx);
            }
        });
        const snap = (x, y) => {
            if (this._snapBusy) return;
            this._snapBusy = true;
            try {
                new Shell.Screenshot().screenshot_stage_to_content((o, res) => {
                    this._snapBusy = false;
                    try { const [content] = o.screenshot_stage_to_content_finish(res); this._snap = {content, x, y, t: GLib.get_monotonic_time()}; } catch (_e) {}
                });
            } catch (_e) { this._snapBusy = false; }
        };
        // 1. the Dark Style button in quick settings: take the picture when it is pressed
        const hookQs = () => {
            for (const t of Main.panel.statusArea.quickSettings?.menu?._grid?.get_children() ?? []) {
                const name = t.constructor?.name ?? '';
                if (t._qosReveal || !(name.includes('DarkMode') || t.title === 'Dark Style' || t.title === 'Dark Mode')) continue;
                t._qosReveal = true;
                t.connect('notify::pressed', () => { if (t.pressed) { const [x, y] = t.get_transformed_position(); snap(x + t.width / 2, y + t.height / 2); } });
            }
        };
        hookQs();
        const qsm = Main.panel.statusArea.quickSettings?.menu;
        if (qsm) this._ids.push([qsm, qsm.connect('open-state-changed', (_m, open) => { if (open) hookQs(); })]);
        // 2. QOS Settings (mode cards, themes): take the picture on each click inside it
        // (listen to clicks only while QOS Settings is the focused window: no work on other input)
        let capId = 0;
        const syncCapture = () => {
            const w = global.display.get_focus_window();
            const want = !!w && (w.get_wm_class() ?? '').toLowerCase().includes('qos.appearance');
            if (want && !capId) capId = global.stage.connect('captured-event', (_a, ev) => {
                if (ev.type() === Clutter.EventType.BUTTON_PRESS) { const [x, y] = ev.get_coords(); snap(x, y); }
                return Clutter.EVENT_PROPAGATE;
            });
            else if (!want && capId) { global.stage.disconnect(capId); capId = 0; }
        };
        this._ids.push([global.display, global.display.connect('notify::focus-window', syncCapture)]);
        this._uncap = () => { if (capId) { global.stage.disconnect(capId); capId = 0; } };
        syncCapture();
        // 3. when the mode really changes, play the reveal over the old picture
        this._iface = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'});
        this._bgs = new Gio.Settings({schema_id: 'org.gnome.desktop.background'});
        const play = () => {
            const sn = this._snap; this._snap = null;
            if (!sn || GLib.get_monotonic_time() - sn.t > 2500000 || !this._iface.get_boolean('enable-animations')) return;
            const cover = new Clutter.Actor({content: sn.content, reactive: false, x: 0, y: 0, width: global.stage.width, height: global.stage.height});
            const fx = new Reveal(); fx.cx = sn.x; fx.cy = sn.y; fx.r = 0;
            cover.add_effect(fx);
            Main.layoutManager.uiGroup.add_child(cover);
            Main.layoutManager.uiGroup.set_child_above_sibling(cover, null);
            const far = Math.hypot(Math.max(sn.x, global.stage.width - sn.x), Math.max(sn.y, global.stage.height - sn.y)) + 40;
            const tl = new Clutter.Timeline({actor: cover, duration: 820});
            tl.set_progress_mode(Clutter.AnimationMode.EASE_IN_OUT_CUBIC);
            tl.connect('new-frame', () => { fx.r = far * tl.get_progress(); cover.queue_redraw(); });
            tl.connect('completed', () => cover.destroy());
            // a short wait so apps (and a new wallpaper) can paint underneath before the circle opens
            GLib.timeout_add(GLib.PRIORITY_DEFAULT, 140, () => { tl.start(); return GLib.SOURCE_REMOVE; });
        };
        // light/dark, a new theme or a new wallpaper: all reveal the same way
        this._ids.push([this._iface, this._iface.connect('changed::color-scheme', play)]);
        this._ids.push([this._bgs, this._bgs.connect('changed::picture-uri', play)]);
        this._ids.push([this._bgs, this._bgs.connect('changed::picture-uri-dark', play)]);
    }

    // ---- the gear in quick settings opens QOS Settings (GNOME Settings stays one click away inside it)
    _settingsButton(tries = 0) {
        const qs = Main.panel.statusArea.quickSettings;
        const app = Shell.AppSystem.get_default().lookup_app('os.qos.Appearance.desktop');
        if (!qs || !app) return;
        const find = a => {
            if (!a) return null;
            if (a.constructor?.name === 'SettingsItem' || a.constructor?.name?.endsWith('SettingsItem')) return a;
            for (const c of a.get_children?.() ?? []) { const r = find(c); if (r) return r; }
            return null;
        };
        const item = find(qs.menu?.box ?? qs.menu?.actor);
        if (!item) {
            if (tries < 10) GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 2, () => { this._settingsButton(tries + 1); return GLib.SOURCE_REMOVE; });
            return;
        }
        if (item._qosOrig === undefined) item._qosOrig = item._settingsApp ?? null;
        item._settingsApp = app;
        try { item.child.gicon = app.get_icon(); item.accessible_name = app.get_name(); } catch (_e) {}
        this._settingsItem = item;
        console.log('QOS: quick settings gear opens QOS Settings');
    }

    // ---- quick settings: "Performance" — every heavy effect off in one tap, back on in one tap
    _perfToggle() {
        const HEAVY = ['compiz-windows-effect@hermes83.github.com', 'desktop-cube@schneegans.github.com', 'CoverflowAltTab@palatis.blogspot.com',
            'compiz-alike-magic-lamp-effect@hermes83.github.com', 'burn-my-windows@schneegans.github.com', 'ding@rastersoft.com'];
        const file = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'performance.json']);
        const read = () => { try { return JSON.parse(new TextDecoder().decode(GLib.file_get_contents(file)[1])); } catch (_e) { return {}; } };
        const write = d => { try { GLib.mkdir_with_parents(GLib.path_get_dirname(file), 0o755); GLib.file_set_contents(file, JSON.stringify(d)); } catch (_e) {} };
        const effectsFile = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'effects.json']);
        const setBlur = on => {
            let e = {}; try { e = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(effectsFile)[1])); } catch (_e) {}
            e.blur = on; try { GLib.file_set_contents(effectsFile, JSON.stringify(e, null, 1)); } catch (_e) {}
        };
        const toggle = new QuickSettings.QuickToggle({title: 'Performance', subtitle: 'Effects on', iconName: 'power-profile-performance-symbolic', toggleMode: true});
        const sync = () => { toggle.subtitle = toggle.checked ? 'Effects paused' : 'Effects on'; };
        toggle.checked = !!read().on; sync();
        toggle.connect('notify::checked', () => {
            const em = Main.extensionManager;
            if (toggle.checked) {
                const was = HEAVY.filter(u => em.lookup(u)?.state === 1 /* ACTIVE */);
                write({on: true, was});
                for (const u of was) { try { em.disableExtension(u); } catch (_e) {} }
                setBlur(false);
                Main.notify('Performance on', 'Heavy effects are paused. Tap Performance again to bring them back.');
            } else {
                const d = read();
                for (const u of d.was ?? []) { try { em.enableExtension(u); } catch (_e) {} }
                write({on: false}); setBlur(true);
            }
            sync();
        });
        const ind = this._perfInd = new QuickSettings.SystemIndicator();
        ind.quickSettingsItems.push(toggle);
        Main.panel.statusArea.quickSettings.addExternalIndicator(ind);
    }

    // ---- quick settings: Spaces tile (tap = last space again, arrow = pick one)
    _spacesTile() {
        const cfg = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'spaces.json']);
        const curF = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'space']);
        const read = p => { try { return new TextDecoder().decode(GLib.file_get_contents(p)[1]); } catch (_e) { return ''; } };
        const t = new QuickSettings.QuickMenuToggle({title: 'Spaces', iconName: 'view-grid-symbolic', toggleMode: false});
        t.menu.setHeader('view-grid-symbolic', 'Spaces', 'Switch your whole PC into a mode');
        const run = name => { try { Gio.Subprocess.new(['qos-space', name], Gio.SubprocessFlags.NONE); } catch (e) { logError(e); } Main.panel.closeQuickSettings?.(); };
        const fill = () => {
            t.menu.removeAll();
            let sp = []; try { sp = JSON.parse(read(cfg)); } catch (_e) {}
            const cur = read(curF).trim(); t.subtitle = cur || 'Off'; t.checked = !!cur;
            for (const x of sp) {
                const it = t.menu.addAction(x.name, () => { run(x.name); GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => { fill(); return GLib.SOURCE_REMOVE; }); });
                if (x.name === cur) it.setOrnament(PopupMenu.Ornament.CHECK);
            }
            t.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            t.menu.addAction('Leave space', () => {
                try { GLib.unlink(curF); } catch (_e) {}
                new Gio.Settings({schema_id: 'org.gnome.desktop.notifications'}).set_boolean('show-banners', true); fill();
            });
            t.menu.addAction('Edit Spaces…', () => { try { Gio.Subprocess.new(['qos-appearance', '--spaces'], Gio.SubprocessFlags.NONE); } catch (_e) {} Main.panel.closeQuickSettings?.(); });
        };
        t.connect('clicked', () => { const cur = read(curF).trim(); if (cur) run(cur); else t.menu.open(); });
        t.menu.connect('open-state-changed', (_m, open) => { if (open) fill(); });
        fill();
        const ind = this._spacesInd = new QuickSettings.SystemIndicator();
        ind.quickSettingsItems.push(t);
        Main.panel.statusArea.quickSettings.addExternalIndicator(ind);
    }

    // ---- right-click the desktop: QOS menu (wallpaper, themes, QOS Settings, display)
    _desktopMenu() {
        const spawn = argv => { try { GLib.spawn_async(null, argv, null, GLib.SpawnFlags.SEARCH_PATH, null); } catch (e) { logError(e); } };
        const decorate = actor => {
            const menu = actor?._backgroundMenu;
            if (!menu || menu._qos) return;
            menu._qos = true;
            menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem(), 0);
            const items = [['Next wallpaper', () => spawn(['qos', 'wallpaper'])], ['Themes…', () => spawn(['qos-appearance', '--themes'])],
                ['QOS Settings', () => spawn(['qos-appearance'])], ['Light or dark', () => spawn(['qos', 'dark'])]];
            items.forEach(([label, cb]) => menu.addAction(label, cb, undefined));
            // move our four to the top
            for (let i = 0; i < 4; i++) { const it = menu._getMenuItems().at(-1); if (it) menu.moveMenuItem(it, 0); }
        };
        const hook = () => {
            for (const bm of Main.layoutManager._bgManagers ?? []) {
                decorate(bm.backgroundActor);
                if (!bm._qosHooked) { bm._qosHooked = true; bm.connect('changed', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { decorate(bm.backgroundActor); return GLib.SOURCE_REMOVE; })); }
            }
        };
        hook();
        this._ids.push([Main.layoutManager, Main.layoutManager.connect('monitors-changed', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { hook(); return GLib.SOURCE_REMOVE; }))]);
    }

    // Living wallpaper: the desktop sky follows the real weather (QOS Settings › Appearance). Off unless you turn it on.
    _living() {
        const path = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'living.json']);
        const kindNow = () => {
            try {
                const w = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']))[1]));
                const c = +(w.current_condition?.[0]?.weatherCode ?? 113), hr = new Date().getHours(), night = hr < 6 || hr >= 18;
                return [200, 386, 389, 392, 395].includes(c) ? 'storm' : [179, 227, 230, 323, 326, 329, 332, 335, 338, 350, 368, 371, 374, 377].includes(c) ? 'snow'
                    : c >= 176 && ![248, 260].includes(c) ? 'rain' : [143, 248, 260].includes(c) ? 'fog' : [116, 119, 122].includes(c) ? (night ? 'cloud-night' : 'cloud') : (night ? 'clear-night' : 'clear-day');
            } catch (_e) { return new Date().getHours() >= 18 || new Date().getHours() < 6 ? 'clear-night' : 'clear-day'; }
        };
        const clear = () => { for (const a of this._skies ?? []) a.destroy(); this._skies = []; };
        const build = () => {
            clear();
            let on = false;
            try { on = !!JSON.parse(new TextDecoder().decode(GLib.file_get_contents(path)[1])).on; } catch (_e) {}
            if (!on) return;
            const kind = kindNow();
            for (const m of Main.layoutManager.monitors) {
                const sky = new RainSky({x: m.x, y: m.y, width: m.width, height: m.height}, kind);
                Main.layoutManager._backgroundGroup.add_child(sky); this._skies.push(sky);
                sky.opacity = 0; sky.ease({opacity: 255, duration: 900, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
            }
            this._skyKind = kind;
        };
        this._livMon = Gio.File.new_for_path(path).monitor_file(Gio.FileMonitorFlags.NONE, null);
        this._livMon.connect('changed', () => GLib.timeout_add(GLib.PRIORITY_DEFAULT, 300, () => { build(); return GLib.SOURCE_REMOVE; }));
        this._livMonId = Main.layoutManager.connect('monitors-changed', build);
        this._livTick = GLib.timeout_add_seconds(GLib.PRIORITY_LOW, 600, () => { if ((this._skies ?? []).length && kindNow() !== this._skyKind) build(); return GLib.SOURCE_CONTINUE; });
        build(); this._livClear = clear;
    }

    disable() {
        this._livClear?.(); this._livMon?.cancel(); this._livMon = null;
        if (this._livMonId) Main.layoutManager.disconnect(this._livMonId); this._livMonId = 0;
        if (this._livTick) GLib.source_remove(this._livTick); this._livTick = 0;
        this._chargeCapsule?.destroy(); this._chargeCapsule = null;
        this._uncap?.(); this._uncap = null;
        if (this._spacesInd) { this._spacesInd.quickSettingsItems.forEach(i => i.destroy()); this._spacesInd.destroy(); this._spacesInd = null; }
        if (this._perfInd) { this._perfInd.quickSettingsItems.forEach(i => i.destroy()); this._perfInd.destroy(); this._perfInd = null; }
        const si = this._settingsItem;
        if (si && si._qosOrig !== undefined) { si._settingsApp = si._qosOrig; try { si.child.gicon = si._qosOrig?.get_icon() ?? null; } catch (_e) {} delete si._qosOrig; }
        this._settingsItem = null;
        for (const a of this._cornerActors ?? []) a.destroy();
        this._cornerActors = [];
        if (this._cornerMonId) { Main.layoutManager.disconnect(this._cornerMonId); this._cornerMonId = 0; }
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
