// QOS Widgets 2 (c) 2026 Zaid. Widgets on the desktop, below your windows:
// clock · weather with the live QOS sky · up next (calendar + tasks) · now playing · this PC.
// Pick which ones, their order and the side in QOS Settings › Widgets (~/.config/qos/widgets.json).
import Clutter from 'gi://Clutter';
import Cogl from 'gi://Cogl';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import St from 'gi://St';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const VBOX = (() => { try { new St.BoxLayout({orientation: Clutter.Orientation.VERTICAL}).destroy(); return {orientation: Clutter.Orientation.VERTICAL}; } catch (_e) { return {vertical: true}; } })();
const W = 340, BAR_W = 170, MOTION = '/usr/share/gnome-shell/extensions/qos-motion@qos.os';
const CONF = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'widgets.json']);
const WXFILE = GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']);
const DEFAULT = {widgets: ['clock', 'weather', 'upnext', 'music', 'pc'], side: 'right', sky: true};
const WX = [[[113], 'weather-clear'], [[116], 'weather-few-clouds'], [[119, 122], 'weather-overcast'],
    [[143, 248, 260], 'weather-fog'], [[176, 263, 266, 293, 296, 299, 302, 305, 308, 311, 314, 353, 356, 359], 'weather-showers'],
    [[200, 386, 389, 392, 395], 'weather-storm'], [[179, 182, 185, 227, 230, 317, 320, 323, 326, 329, 332, 335, 338, 350, 362, 365, 368, 371, 374, 377], 'weather-snow']];
const wxIcon = (code, night) => {
    let i = (WX.find(([c]) => c.includes(+code)) ?? [null, 'weather-few-clouds'])[1];
    if (night && i === 'weather-clear') i = 'weather-clear-night'; if (night && i === 'weather-few-clouds') i = 'weather-few-clouds-night';
    return i + '-symbolic';
};
const read = p => { try { return new TextDecoder().decode(GLib.file_get_contents(p)[1]); } catch (_e) { return null; } };
const readJson = (p, d) => { try { return JSON.parse(read(p)) ?? d; } catch (_e) { return d; } };
const label = (cls, text = '', extra = {}) => new St.Label({style_class: cls, text, ...extra});

// rounded corners for the live sky (a GLSL snippet, the way GNOME's own effects do it)
const Round = GObject.registerClass(class QosWidgetRound extends Shell.GLSLEffect {
    _init(rad) { super._init(); this._rad = rad; }
    vfunc_build_pipeline() {
        const hook = Shell.SnippetHook?.FRAGMENT ?? Cogl.SnippetHook.FRAGMENT;
        this.add_glsl_snippet(hook, 'uniform float W; uniform float H; uniform float rad;',
            'vec2 size = vec2(W, H); vec2 p = cogl_tex_coord_in[0].xy * size - size * 0.5; vec2 q = abs(p) - size * 0.5 + rad;' +
            'float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - rad; cogl_color_out *= clamp(0.5 - d, 0.0, 1.0);', false);
    }
    vfunc_paint_target(node, ctx) {
        const [w, h] = this.get_actor().get_size();
        this.set_uniform_float(this.get_uniform_location('W'), 1, [w]);
        this.set_uniform_float(this.get_uniform_location('H'), 1, [h]);
        this.set_uniform_float(this.get_uniform_location('rad'), 1, [this._rad]);
        super.vfunc_paint_target(node, ctx);
    }
});

class Meter {
    constructor(name) {
        this.actor = new St.BoxLayout({style_class: 'qos-w-row', y_align: Clutter.ActorAlign.CENTER});
        this.actor.add_child(label('qos-w-label', name, {y_align: Clutter.ActorAlign.CENTER}));
        this._bar = new St.Widget({style_class: 'qos-w-bar', width: BAR_W, y_align: Clutter.ActorAlign.CENTER});
        this._fill = new St.Widget({style_class: 'qos-w-fill', width: 0}); this._bar.add_child(this._fill); this.actor.add_child(this._bar);
        this._val = label('qos-w-value', '…', {y_align: Clutter.ActorAlign.CENTER}); this.actor.add_child(this._val);
    }

    set(pct, text, warnHigh = true) {
        const p = Math.max(0, Math.min(100, pct)), txt = text ?? `${Math.round(p)}%`;
        if (this._last !== undefined && Math.abs(this._last - p) < 2 && this._val.text === txt) return;
        this._last = p;
        this._fill.ease({width: Math.round(BAR_W * p / 100), duration: 600, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        this._fill.remove_style_class_name('warn'); this._fill.remove_style_class_name('bad');
        const bad = warnHigh ? p > 90 : p < 15, warn = warnHigh ? p > 75 : p < 30;
        if (bad) this._fill.add_style_class_name('bad'); else if (warn) this._fill.add_style_class_name('warn');
        if (this._val.text !== txt) this._val.text = txt;
    }
}

// does a QOS Calendar event happen on this day? (same rules as qos-calendar occurs())
function occurs(ev, day) {
    const [y, m, d] = (ev.date ?? '').split('-').map(Number); if (!y) return false;
    const s = new Date(y, m - 1, d); if (day < s) return false;
    const r = ev.repeat ?? 'none';
    if (r === 'none') return day.getTime() === s.getTime();
    if (r === 'weekly') return Math.round((day - s) / 864e5) % 7 === 0;
    if (r === 'monthly') return day.getDate() === s.getDate();
    if (r === 'yearly') return day.getDate() === s.getDate() && day.getMonth() === s.getMonth();
    return false;
}

export default class QosWidgets extends Extension {
    enable() {
        this._timers = []; this._ids = [];
        this._conf = {...DEFAULT, ...readJson(CONF, {})};
        this._build();
        // settings changed in QOS Settings → rebuild
        this._mon = Gio.File.new_for_path(CONF).monitor_file(Gio.FileMonitorFlags.NONE, null);
        this._mon.connect('changed', () => {
            if (this._reb) GLib.source_remove(this._reb);
            this._reb = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 400, () => { this._reb = 0; this._conf = {...DEFAULT, ...readJson(CONF, {})}; this._teardown(); this._build(); return GLib.SOURCE_REMOVE; });
        });
        this._wxMon = Gio.File.new_for_path(WXFILE).monitor_file(Gio.FileMonitorFlags.NONE, null);
        this._wxMon.connect('changed', () => GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => { this._weatherShow(); return GLib.SOURCE_REMOVE; }));
    }

    _build() {
        this.box = new St.BoxLayout({style_class: 'qos-widgets', ...VBOX, reactive: true});
        this._parts = {};
        const mk = {note: () => this._note(), clock: () => this._clock(), weather: () => this._weather(), upnext: () => this._upnext(), music: () => this._music(), pc: () => this._pc()};
        for (const k of this._conf.widgets ?? []) if (mk[k]) { const a = mk[k](); a.reactive = true; a.track_hover = true; this.box.add_child(a); }
        Main.layoutManager._backgroundGroup.add_child(this.box);
        this._place = () => {
            const mon = Main.layoutManager.primaryMonitor; if (!mon || !this.box) return;
            const x = this._conf.side === 'left' ? mon.x + 36 : mon.x + mon.width - this.box.width - 36;
            this.box.set_position(x, mon.y + 52);
            // small screens: shrink the column so it never runs under the taskbar
            const avail = mon.height - 52 - 96, k = this.box.height > avail ? Math.max(0.6, avail / this.box.height) : 1;
            this.box.set_pivot_point(this._conf.side === 'left' ? 0 : 1, 0); this.box.set_scale(k, k);
        };
        this._bids_h = this.box.connect('notify::height', () => this._place());
        this._bids = [[this.box, this._bids_h], [this.box, this.box.connect('notify::width', this._place)], [Main.layoutManager, Main.layoutManager.connect('monitors-changed', this._place)]];
        this.box.get_children().forEach((c, i) => {
            c.set_pivot_point(0.5, 0.5);
            c.connect('notify::hover', () => c.ease({scale_x: c.hover ? 1.025 : 1, scale_y: c.hover ? 1.025 : 1, duration: 260, mode: Clutter.AnimationMode.EASE_OUT_QUINT}));
            c.opacity = 0; c.translation_y = 20;
            c.ease({opacity: 255, translation_y: 0, delay: 250 + i * 110, duration: 650, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        });
        this._tick(); this._sys(); this._weatherShow(); this._upnextShow(); this._musicWatch(); this._noteShow();
        this._btimers = [];
        const every = (s, fn) => this._btimers.push(GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, s, () => { try { fn(); } catch (e) { logError(e, 'QOS widgets'); } return GLib.SOURCE_CONTINUE; }));
        const busy = () => Main.sessionMode.isLocked || global.display.get_focus_window()?.is_fullscreen?.();
        every(5, () => this._tick());
        every(6, () => { if (!busy()) this._sys(); });
        every(60, () => { if (!busy()) { this._upnextShow(); this._noteShow(); } });
        every(1800, () => this._weatherFetch());
        if (!read(WXFILE) || GLib.get_real_time() / 1e6 - (Gio.File.new_for_path(WXFILE).query_info('time::modified', 0, null).get_attribute_uint64('time::modified')) > 1800) this._weatherFetch();
        GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { this._place(); return GLib.SOURCE_REMOVE; });
    }

    _open(...ids) {
        const sys = Shell.AppSystem.get_default();
        for (const id of ids) { const a = sys.lookup_app(id); if (a) { a.activate(); return; } }
    }

    _card(title, onClick) {
        const c = new St.BoxLayout({style_class: 'qos-widget', ...VBOX, width: W});
        if (title) c.add_child(label('qos-w-title', title));
        if (onClick) c.connect('button-release-event', () => { onClick(); return Clutter.EVENT_STOP; });
        return c;
    }

    // ---------- clock
    _clock() {
        const c = this._card(null, () => this._open('os.qos.Clock.desktop', 'org.gnome.clocks.desktop'));
        this._date = label('qos-w-date'); this._time = label('qos-w-time'); this._alarm = label('qos-w-small', '', {visible: false});
        c.add_child(this._date); c.add_child(this._time); c.add_child(this._alarm);
        return c;
    }

    _tick() {
        if (!this._time) return;
        const now = GLib.DateTime.new_now_local(), t = now.format('%H:%M');
        if (this._time.text !== t) {
            const first = !this._time.text; this._time.text = t;
            if (!first) { this._time.translation_y = 14; this._time.opacity = 80; this._time.ease({translation_y: 0, opacity: 255, duration: 480, mode: Clutter.AnimationMode.EASE_OUT_QUINT}); }
            // next alarm from QOS Clock
            const ck = readJson(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'clock.json']), {});
            const on = (ck.alarms ?? []).filter(a => a.on !== false && a.time).map(a => a.time).sort();
            const nowHM = now.format('%H:%M'), nxt = on.find(x => x > nowHM) ?? on[0];
            this._alarm.visible = !!nxt; if (nxt) this._alarm.text = `⏰  ${nxt}`;
        }
        const d = now.format('%A, %B %-d'); if (this._date.text !== d) this._date.text = d;
    }

    // ---------- weather with the live QOS sky
    _weather() {
        const c = new St.Widget({style_class: 'qos-widget qos-w-sky', width: W, height: 212, layout_manager: new Clutter.BinLayout(), clip_to_allocation: true});
        c.connect('button-release-event', () => { this._open('os.qos.Weather.desktop', 'org.gnome.Weather.desktop'); return Clutter.EVENT_STOP; });
        this._skyHost = new St.Widget({x_expand: true, y_expand: true, layout_manager: new Clutter.FixedLayout()}); c.add_child(this._skyHost);
        const shade = new St.Widget({style_class: 'qos-w-shade', x_expand: true, y_expand: true}); c.add_child(shade);
        const fg = new St.BoxLayout({...VBOX, style: 'padding: 16px 20px; spacing: 2px;', x_expand: true, y_expand: true});
        const top = new St.BoxLayout({x_expand: true});
        const left = new St.BoxLayout({...VBOX, x_expand: true});
        this._place_ = label('qos-w-place', 'Weather'); this._temp = label('qos-w-temp', '--°'); left.add_child(this._place_); left.add_child(this._temp);
        const right = new St.BoxLayout({...VBOX, x_align: Clutter.ActorAlign.END, y_align: Clutter.ActorAlign.START});
        this._wicon = new St.Icon({style_class: 'qos-w-wicon', icon_name: 'weather-few-clouds-symbolic', x_align: Clutter.ActorAlign.END});
        this._cond = label('qos-w-cond', 'Loading…', {x_align: Clutter.ActorAlign.END}); this._hl = label('qos-w-small', '', {x_align: Clutter.ActorAlign.END});
        right.add_child(this._cond); right.add_child(this._hl);
        top.add_child(left); top.add_child(right); fg.add_child(top);
        this._hours = new St.BoxLayout({style_class: 'qos-w-hours', x_expand: true, y_expand: true, y_align: Clutter.ActorAlign.END}); fg.add_child(this._hours);
        c.add_child(fg);
        try { c.add_effect_with_name('qos-round', new Round(26)); } catch (e) { logError(e, 'QOS widgets round'); }
        return c;
    }

    _weatherFetch() {
        try {
            const p = Gio.Subprocess.new(['qos-weather', '--refresh'], Gio.SubprocessFlags.STDOUT_SILENCE | Gio.SubprocessFlags.STDERR_SILENCE);
            p.wait_async(null, () => this._weatherShow());
        } catch (_e) {}
    }

    async _weatherShow() {
        if (!this._temp) return;
        const w = readJson(WXFILE, null);
        if (!w?.current_condition) { this._cond.text = 'Offline'; return; }
        const c = w.current_condition[0];
        let night = false, kind = 'clear-day';
        try {
            const {skyKind, isNight} = await import(`file://${MOTION}/rain.js`);
            const {liveKind} = await import(`file://${MOTION}/sky.js`);
            night = isNight(w); kind = liveKind(w, skyKind(+c.weatherCode, night), night);
        } catch (_e) { const h = new Date().getHours(); night = h < 6 || h >= 19; }
        if (!this._temp) return;
        this._wicon.icon_name = wxIcon(c.weatherCode, night);
        this._temp.text = `${c.temp_C}°`;
        this._cond.text = c.weatherDesc?.[0]?.value ?? '';
        const t0 = w.weather?.[0];
        this._place_.text = w.nearest_area?.[0]?.areaName?.[0]?.value ?? 'Weather';
        this._hl.text = t0 ? `H ${t0.maxtempC}°  L ${t0.mintempC}°  · feels ${c.FeelsLikeC}°` : '';
        // the next 5 three-hour slots (today, then tomorrow)
        this._hours.destroy_all_children();
        const nowH = new Date().getHours(), slots = [];
        for (const [di, day] of (w.weather ?? []).slice(0, 2).entries())
            for (const h of day.hourly ?? []) { const hh = +h.time / 100; if (di > 0 || hh > nowH) slots.push([di ? `${String(hh).padStart(2, '0')}` : `${String(hh).padStart(2, '0')}`, h, hh]); }
        for (const [t, h, hh] of slots.slice(0, 5)) {
            const col = new St.BoxLayout({...VBOX, style_class: 'qos-w-hour', x_expand: true});
            col.add_child(label('qos-w-small', t + ':00', {x_align: Clutter.ActorAlign.CENTER}));
            col.add_child(new St.Icon({icon_name: wxIcon(h.weatherCode, hh < 6 || hh >= 19), icon_size: 20, style: 'color: white;', x_align: Clutter.ActorAlign.CENTER}));
            col.add_child(label('qos-w-htemp', `${h.tempC}°`, {x_align: Clutter.ActorAlign.CENTER}));
            this._hours.add_child(col);
        }
        // the live sky behind it (same painter as the Weather app and the Living wallpaper)
        if (this._conf.sky !== false && kind !== this._skyKind) {
            try {
                const {WeatherSky} = await import(`file://${MOTION}/sky.js`);
                if (!this._skyHost) return;
                this._skyHost.destroy_all_children();
                const sky = new WeatherSky({x: 0, y: 0, width: W, height: 212}, kind);
                this._skyHost.add_child(sky); sky.opacity = 0; sky.ease({opacity: 255, duration: 800, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
                this._skyKind = kind;
            } catch (e) { logError(e, 'QOS widgets sky'); }
        }
    }

    // ---------- up next: calendar events + tasks
    _upnext() {
        const c = this._card('UP NEXT', () => this._open('os.qos.Calendar.desktop', 'org.gnome.Calendar.desktop'));
        this._nextBox = new St.BoxLayout({...VBOX, style: 'spacing: 8px; padding-top: 4px;'}); c.add_child(this._nextBox);
        return c;
    }

    _upnextShow() {
        if (!this._nextBox) return;
        const cal = readJson(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'calendar.json']), {events: []});
        const tk = readJson(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'tasks.json']), {tasks: []});
        const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), items = [];
        const hm = now.toTimeString().slice(0, 5);
        for (let i = 0; i < 7 && items.length < 3; i++) {
            const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
            const evs = (cal.events ?? []).filter(e => occurs(e, day) && (i > 0 || e.allday || (e.time ?? '') >= hm))
                .sort((a, b) => (a.allday ? '' : a.time ?? '').localeCompare(b.allday ? '' : b.time ?? ''));
            for (const e of evs) items.push([i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : day.toLocaleDateString(undefined, {weekday: 'long'}), e.allday ? 'All day' : e.time, e.title, e.color ?? 'blue']);
        }
        const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        const due = (tk.tasks ?? []).filter(t => !t.done && t.due && t.due <= iso);
        this._nextBox.destroy_all_children();
        for (const [when, time, title, color] of items.slice(0, 3)) {
            const r = new St.BoxLayout({style: 'spacing: 10px;'});
            r.add_child(new St.Widget({style_class: `qos-w-dot c-${color}`, y_align: Clutter.ActorAlign.CENTER}));
            const col = new St.BoxLayout({...VBOX}); col.add_child(label('qos-w-ev', title)); col.add_child(label('qos-w-small', `${when} · ${time}`));
            r.add_child(col); this._nextBox.add_child(r);
        }
        if (due.length) {
            const r = new St.Button({style_class: 'qos-w-chip', label: `☐  ${due.length} task${due.length === 1 ? '' : 's'} for today: ${due[0].title}${due.length > 1 ? '…' : ''}`, x_align: Clutter.ActorAlign.START});
            r.connect('clicked', () => this._open('os.qos.Tasks.desktop')); this._nextBox.add_child(r);
        }
        if (!items.length && !due.length) this._nextBox.add_child(label('qos-w-cond', 'Nothing planned — enjoy your day ✨'));
    }

    // ---------- now playing (any player: QOS Music, Spotify, a browser…)
    _music() {
        const c = this._card('NOW PLAYING'); this._musicCard = c; c.visible = false;
        const row = new St.BoxLayout({style: 'spacing: 12px; padding-top: 4px;'});
        this._art = new St.Icon({icon_name: 'audio-x-generic-symbolic', icon_size: 54, style_class: 'qos-w-art'});
        const col = new St.BoxLayout({...VBOX, x_expand: true, y_align: Clutter.ActorAlign.CENTER});
        this._song = label('qos-w-ev', ''); this._artist = label('qos-w-small', ''); col.add_child(this._song); col.add_child(this._artist);
        const ctl = new St.BoxLayout({style: 'spacing: 6px; padding-top: 6px;'});
        this._play = null;
        for (const [icon, m] of [['media-skip-backward-symbolic', 'Previous'], ['media-playback-start-symbolic', 'PlayPause'], ['media-skip-forward-symbolic', 'Next']]) {
            const b = new St.Button({style_class: 'qos-w-btn', child: new St.Icon({icon_name: icon, icon_size: 16})});
            b.connect('clicked', () => this._player && Gio.DBus.session.call(this._player, '/org/mpris/MediaPlayer2', 'org.mpris.MediaPlayer2.Player', m, null, null, 0, -1, null, null));
            if (m === 'PlayPause') this._play = b; ctl.add_child(b);
        }
        col.add_child(ctl); row.add_child(this._art); row.add_child(col); c.add_child(row);
        return c;
    }

    _musicWatch() {
        if (!this._musicCard) return;
        const refresh = () => Gio.DBus.session.call('org.freedesktop.DBus', '/org/freedesktop/DBus', 'org.freedesktop.DBus', 'ListNames', null, null, 0, -1, null, (cn, res) => {
            let names = [];
            try { [names] = cn.call_finish(res).deep_unpack(); } catch (_e) {}
            const players = names.filter(n => n.startsWith('org.mpris.MediaPlayer2.'));
            if (!players.length) { this._player = null; if (this._musicCard) this._musicCard.visible = false; return; }
            const tryP = i => {
                if (i >= players.length || !this._musicCard) { if (this._musicCard) this._musicCard.visible = false; return; }
                Gio.DBus.session.call(players[i], '/org/mpris/MediaPlayer2', 'org.freedesktop.DBus.Properties', 'GetAll', new GLib.Variant('(s)', ['org.mpris.MediaPlayer2.Player']), null, 0, 2000, null, (c2, r2) => {
                    let p = {};
                    try { [p] = c2.call_finish(r2).recursiveUnpack(); } catch (_e) { tryP(i + 1); return; }
                    const md = p.Metadata ?? {}, st = p.PlaybackStatus;
                    if (!md['xesam:title'] || st === 'Stopped') { tryP(i + 1); return; }
                    if (!this._musicCard) return;
                    this._player = players[i]; this._musicCard.visible = true;
                    this._song.text = md['xesam:title']; this._artist.text = [].concat(md['xesam:artist'] ?? []).join(', ') || (md['xesam:album'] ?? '');
                    this._play.child.icon_name = st === 'Playing' ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic';
                    const art = md['mpris:artUrl'];
                    try { this._art.gicon = art?.startsWith('file://') ? Gio.FileIcon.new(Gio.File.new_for_uri(art)) : null; } catch (_e) { this._art.gicon = null; }
                    if (!this._art.gicon) this._art.icon_name = 'audio-x-generic-symbolic';
                });
            };
            tryP(0);
        });
        this._musicSub = Gio.DBus.session.signal_subscribe(null, 'org.freedesktop.DBus.Properties', 'PropertiesChanged', '/org/mpris/MediaPlayer2', null, 0, () => refresh());
        this._musicSub2 = Gio.DBus.session.signal_subscribe('org.freedesktop.DBus', 'org.freedesktop.DBus', 'NameOwnerChanged', '/org/freedesktop/DBus', null, 0, (_c, _s, _p, _i, _sig, v) => { if (v.deep_unpack()[0].startsWith('org.mpris.')) refresh(); });
        refresh();
    }

    // ---------- sticky note: your pinned QOS Note (or the newest one) on the desktop
    _note() {
        const c = this._card(null, () => this._open('os.qos.Notes.desktop')); c.add_style_class_name('qos-w-note');
        this._noteTitle = label('qos-w-ev'); this._noteBody = label('qos-w-notebody'); this._noteBody.clutter_text.line_wrap = true;
        c.add_child(this._noteTitle); c.add_child(this._noteBody);
        return c;
    }

    _noteShow() {
        if (!this._noteTitle) return;
        const dir = GLib.build_filenamev([GLib.get_user_data_dir(), 'qos-notes']); let best = null;
        try {
            const en = Gio.File.new_for_path(dir).enumerate_children('standard::name', 0, null);
            for (let i = en.next_file(null); i; i = en.next_file(null)) {
                if (!i.get_name().endsWith('.json')) continue;
                const n = readJson(GLib.build_filenamev([dir, i.get_name()]), null); if (!n || n.trashed) continue;
                if (!best || (!!n.pinned > !!best.pinned) || (!!n.pinned === !!best.pinned && (n.edited ?? 0) > (best.edited ?? 0))) best = n;
            }
        } catch (_e) {}
        if (!best) { this._noteTitle.text = '📝  Notes'; this._noteBody.text = 'Pin a note in QOS Notes and it sits here.'; return; }
        const text = (best.runs ?? []).map(r => r[0]).join('').trim().split('\n').filter(l => l.trim()).slice(0, 7).join('\n');
        this._noteTitle.text = `${best.emoji ?? '📝'}  ${best.title || 'Note'}`; this._noteBody.text = text.length > 320 ? text.slice(0, 320) + '…' : text;
    }

    // ---------- this PC
    _pc() {
        const c = this._card('THIS PC', () => this._open('os.qos.Monitor.desktop', 'org.gnome.SystemMonitor.desktop'));
        c.style = 'spacing: 10px;';
        this._cpu = new Meter('CPU'); this._mem = new Meter('Memory'); this._bat = new Meter('Battery'); this._disk = new Meter('Disk');
        for (const m of [this._cpu, this._mem, this._bat, this._disk]) c.add_child(m.actor);
        return c;
    }

    _sys() {
        if (!this._cpu) return;
        const st = read('/proc/stat');
        if (st) {
            const f = st.split('\n')[0].trim().split(/\s+/).slice(1).map(Number), idle = f[3] + (f[4] || 0), total = f.reduce((a, b) => a + b, 0);
            if (this._last) { const dt = total - this._last[1], di = idle - this._last[0]; if (dt > 0) this._cpu.set(100 * (1 - di / dt)); }
            this._last = [idle, total];
        }
        const mi = read('/proc/meminfo');
        if (mi) {
            const g = k => Number((mi.match(new RegExp(`^${k}:\\s+(\\d+)`, 'm')) || [0, 0])[1]), tot = g('MemTotal'), av = g('MemAvailable');
            if (tot) this._mem.set(100 * (1 - av / tot), `${((tot - av) / 1048576).toFixed(1)} GB`);
        }
        let bat = null;
        try {
            const en = Gio.File.new_for_path('/sys/class/power_supply').enumerate_children('standard::name', 0, null);
            for (let i = en.next_file(null); i; i = en.next_file(null)) if (i.get_name().startsWith('BAT')) { bat = i.get_name(); break; }
        } catch (_e) {}
        if (bat) {
            const cap = Number(read(`/sys/class/power_supply/${bat}/capacity`)), status = (read(`/sys/class/power_supply/${bat}/status`) || '').trim();
            this._bat.set(cap, `${cap}%${status === 'Charging' ? ' ⚡' : ''}`, false); this._bat.actor.show();
        } else this._bat.actor.hide();
        try {
            const info = Gio.File.new_for_path('/').query_filesystem_info('filesystem::size,filesystem::free', null);
            const size = info.get_attribute_uint64('filesystem::size'), free = info.get_attribute_uint64('filesystem::free');
            if (size) this._disk.set(100 * (1 - free / size), `${Math.round(free / 1e9)} GB free`);
        } catch (_e) {}
    }

    _teardown() {
        for (const t of this._btimers ?? []) { try { GLib.source_remove(t); } catch (_e) {} }
        this._btimers = [];
        for (const [o, id] of this._bids ?? []) { try { o.disconnect(id); } catch (_e) {} }
        this._bids = [];
        try { if (this._musicSub) Gio.DBus.session.signal_unsubscribe(this._musicSub); if (this._musicSub2) Gio.DBus.session.signal_unsubscribe(this._musicSub2); } catch (_e) {}
        this._musicSub = this._musicSub2 = 0;
        this.box?.destroy(); this.box = null;
        this._time = this._temp = this._nextBox = this._musicCard = this._cpu = this._skyHost = this._noteTitle = null; this._skyKind = null;
    }

    disable() {
        try { if (this._reb) GLib.source_remove(this._reb); this._reb = 0; } catch (_e) {}
        try { this._mon?.cancel(); this._wxMon?.cancel(); } catch (_e) {}
        this._mon = this._wxMon = null;
        this._teardown();
    }
}
