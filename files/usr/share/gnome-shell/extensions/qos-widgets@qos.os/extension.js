// QOS Widgets (c) 2026 Zaid. Glass widgets on the desktop, below your windows.
import Clutter from 'gi://Clutter';
import GLib from 'gi://GLib';
import Gio from 'gi://Gio';
import St from 'gi://St';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// GNOME 48 replaced St.BoxLayout 'vertical' with 'orientation' (and newer GNOME drops 'vertical'): use whichever this shell has
const VBOX = (() => { try { new St.BoxLayout({orientation: Clutter.Orientation.VERTICAL}).destroy(); return {orientation: Clutter.Orientation.VERTICAL}; } catch (_e) { return {vertical: true}; } })();

const BAR_W = 170;
// wttr.in weather codes -> symbolic icons
const WX = [[[113], 'weather-clear'], [[116], 'weather-few-clouds'], [[119, 122], 'weather-overcast'],
    [[143, 248, 260], 'weather-fog'], [[176, 263, 266, 293, 296, 299, 302, 305, 308, 311, 314, 353, 356, 359], 'weather-showers'],
    [[200, 386, 389, 392, 395], 'weather-storm'], [[179, 182, 185, 227, 230, 317, 320, 323, 326, 329, 332, 335, 338, 350, 362, 365, 368, 371, 374, 377], 'weather-snow']];

function read(path) {
    try { return new TextDecoder().decode(GLib.file_get_contents(path)[1]); } catch (_e) { return null; }
}

class Meter {
    constructor(label) {
        this.actor = new St.BoxLayout({style_class: 'qos-w-row', y_align: Clutter.ActorAlign.CENTER});
        this.actor.add_child(new St.Label({style_class: 'qos-w-label', text: label, y_align: Clutter.ActorAlign.CENTER}));
        this._bar = new St.Widget({style_class: 'qos-w-bar', width: BAR_W, y_align: Clutter.ActorAlign.CENTER});
        this._fill = new St.Widget({style_class: 'qos-w-fill', width: 0});
        this._bar.add_child(this._fill);
        this.actor.add_child(this._bar);
        this._val = new St.Label({style_class: 'qos-w-value', text: '…', y_align: Clutter.ActorAlign.CENTER});
        this.actor.add_child(this._val);
    }

    set(pct, text, warnHigh = true) {
        const p = Math.max(0, Math.min(100, pct));
        const txt = text ?? `${Math.round(p)}%`;
        if (this._last !== undefined && Math.abs(this._last - p) < 2 && this._val.text === txt) return; // nothing visible changed: no repaint
        this._last = p;
        this._fill.ease({width: Math.round(BAR_W * p / 100), duration: 600, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        this._fill.remove_style_class_name('warn'); this._fill.remove_style_class_name('bad');
        const bad = warnHigh ? p > 90 : p < 15, warn = warnHigh ? p > 75 : p < 30;
        if (bad) this._fill.add_style_class_name('bad'); else if (warn) this._fill.add_style_class_name('warn');
        if (this._val.text !== txt) this._val.text = txt;
    }
}

export default class QosWidgets extends Extension {
    enable() {
        this._timers = [];
        this.box = new St.BoxLayout({style_class: 'qos-widgets', ...VBOX, reactive: false});

        // clock
        const clock = new St.BoxLayout({style_class: 'qos-widget', ...VBOX});
        this._date = new St.Label({style_class: 'qos-w-date'});
        this._time = new St.Label({style_class: 'qos-w-time'});
        clock.add_child(this._date); clock.add_child(this._time);
        this.box.add_child(clock);

        // weather
        const wx = new St.BoxLayout({style_class: 'qos-widget', ...VBOX});
        wx.add_child(new St.Label({style_class: 'qos-w-title', text: 'WEATHER'}));
        const wrow = new St.BoxLayout({style: 'spacing: 14px;'});
        this._wicon = new St.Icon({style_class: 'qos-w-wicon', icon_name: 'weather-few-clouds-symbolic', y_align: Clutter.ActorAlign.CENTER});
        const wtext = new St.BoxLayout({...VBOX, y_align: Clutter.ActorAlign.CENTER});
        this._temp = new St.Label({style_class: 'qos-w-temp', text: '--°'});
        this._cond = new St.Label({style_class: 'qos-w-cond', text: 'Loading…'});
        this._place = new St.Label({style_class: 'qos-w-small', text: ''});
        wtext.add_child(this._temp); wtext.add_child(this._cond); wtext.add_child(this._place);
        wrow.add_child(this._wicon); wrow.add_child(wtext);
        wx.add_child(wrow);
        this.box.add_child(wx);

        // system
        const sys = new St.BoxLayout({style_class: 'qos-widget', ...VBOX, style: 'spacing: 10px;'});
        sys.add_child(new St.Label({style_class: 'qos-w-title', text: 'THIS PC'}));
        this._cpu = new Meter('CPU'); this._mem = new Meter('Memory'); this._bat = new Meter('Battery'); this._disk = new Meter('Disk');
        for (const m of [this._cpu, this._mem, this._bat, this._disk]) sys.add_child(m.actor);
        this.box.add_child(sys);

        Main.layoutManager._backgroundGroup.add_child(this.box);
        this._place_ = () => {
            const mon = Main.layoutManager.primaryMonitor;
            if (!mon) return;
            this.box.set_position(mon.x + mon.width - this.box.width - 36, mon.y + 36);
        };
        this._ids = [[this.box, this.box.connect('notify::width', this._place_)],
            [Main.layoutManager, Main.layoutManager.connect('monitors-changed', this._place_)]];

        // entrance: cards float in one after another, meters fill from empty
        this.box.get_children().forEach((c, i) => {
            c.opacity = 0; c.translation_x = 40;
            c.ease({opacity: 255, translation_x: 0, delay: 250 + i * 120, duration: 700, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        });

        // interactive: lift on hover, click opens the matching app
        const apps = ['org.gnome.clocks.desktop', 'org.gnome.Weather.desktop', 'org.gnome.SystemMonitor.desktop'];
        this.box.reactive = true;
        this.box.get_children().forEach((c, i) => {
            c.reactive = true; c.track_hover = true;
            c.connect('notify::hover', () => { c.set_pivot_point(0.5, 0.5); c.ease({scale_x: c.hover ? 1.03 : 1, scale_y: c.hover ? 1.03 : 1, duration: 220, mode: Clutter.AnimationMode.EASE_OUT_BACK}); });
            c.connect('button-release-event', () => {
                const sys = Shell.AppSystem.get_default();
                const app = (i === 1 && sys.lookup_app('os.qos.Weather.desktop')) || sys.lookup_app(apps[i]) || (i === 0 ? Shell.AppSystem.get_default().lookup_app('org.gnome.Calendar.desktop') : null);
                if (app) app.activate();
                return Clutter.EVENT_STOP;
            });
        });

        // entrance: cards float in one after another
        this.box.get_children().forEach((c, i) => {
            c.opacity = 0; c.translation_y = 18;
            c.ease({opacity: 255, translation_y: 0, delay: 300 + i * 120, duration: 600, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        });

        this._tick(); this._sys(); this._weather();
        this._every(5, () => this._tick());
        this._every(6, () => { if (!Main.sessionMode.isLocked && !global.display.get_focus_window()?.is_fullscreen?.()) this._sys(); });
        this._every(1800, () => this._weather());
        GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { this._place_(); return GLib.SOURCE_REMOVE; });
    }

    _every(s, fn) {
        this._timers.push(GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, s, () => { try { fn(); } catch (_e) {} return GLib.SOURCE_CONTINUE; }));
    }

    _tick() {
        const now = GLib.DateTime.new_now_local();
        const t = now.format('%H:%M');
        if (this._time.text !== t) {
            const first = !this._time.text;
            this._time.text = t;
            if (!first) { // new minute: roll in from below
                this._time.remove_transition('translation-y'); this._time.translation_y = 14; this._time.opacity = 80;
                this._time.ease({translation_y: 0, opacity: 255, duration: 480, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
            }
        }
        const d = now.format('%A, %B %-d');
        if (this._date.text !== d) this._date.text = d;
    }

    _sys() {
        const st = read('/proc/stat');
        if (st) {
            const f = st.split('\n')[0].trim().split(/\s+/).slice(1).map(Number);
            const idle = f[3] + (f[4] || 0), total = f.reduce((a, b) => a + b, 0);
            if (this._last) {
                const dt = total - this._last[1], di = idle - this._last[0];
                if (dt > 0) this._cpu.set(100 * (1 - di / dt));
            }
            this._last = [idle, total];
        }
        const mi = read('/proc/meminfo');
        if (mi) {
            const g = k => Number((mi.match(new RegExp(`^${k}:\\s+(\\d+)`, 'm')) || [0, 0])[1]);
            const tot = g('MemTotal'), av = g('MemAvailable');
            if (tot) this._mem.set(100 * (1 - av / tot), `${((tot - av) / 1048576).toFixed(1)} GB`);
        }
        let bat = null;
        try {
            const en = Gio.File.new_for_path('/sys/class/power_supply').enumerate_children('standard::name', 0, null);
            for (let i = en.next_file(null); i; i = en.next_file(null)) if (i.get_name().startsWith('BAT')) { bat = i.get_name(); break; }
        } catch (_e) {}
        if (bat) {
            const cap = Number(read(`/sys/class/power_supply/${bat}/capacity`)), status = (read(`/sys/class/power_supply/${bat}/status`) || '').trim();
            this._bat.set(cap, `${cap}%${status === 'Charging' ? ' ⚡' : ''}`, false);
            this._bat.actor.show();
        } else {
            this._bat.actor.hide();
        }
        try {
            const info = Gio.File.new_for_path('/').query_filesystem_info('filesystem::size,filesystem::free', null);
            const size = info.get_attribute_uint64('filesystem::size'), free = info.get_attribute_uint64('filesystem::free');
            if (size) this._disk.set(100 * (1 - free / size), `${Math.round(free / 1e9)} GB free`);
        } catch (_e) {}
    }

    _weather() {
        // wttr.in: no key needed; location from your connection
        const proc = Gio.Subprocess.new(['curl', '-fsS', '--max-time', '10', 'https://wttr.in/?format=j1'], Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
        proc.communicate_utf8_async(null, null, (p, res) => {
            try {
                const [, out] = p.communicate_utf8_finish(res);
                const j = JSON.parse(out);
                const c = j.current_condition[0];
                try { GLib.file_set_contents(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']), out); } catch (_e) {} // shared with the lock screen + QOS Weather
                const code = Number(c.weatherCode);
                const night = (() => { const h = GLib.DateTime.new_now_local().get_hour(); return h < 6 || h >= 19; })();
                let icon = (WX.find(([codes]) => codes.includes(code)) || [null, 'weather-few-clouds'])[1];
                if (night && icon === 'weather-clear') icon = 'weather-clear-night';
                if (night && icon === 'weather-few-clouds') icon = 'weather-few-clouds-night';
                this._wicon.icon_name = `${icon}-symbolic`;
                this._temp.text = `${c.temp_C}°`;
                this._cond.text = `${c.weatherDesc[0].value} · feels ${c.FeelsLikeC}°`;
                const a = j.nearest_area?.[0];
                const today = j.weather?.[0];
                this._place.text = [a?.areaName?.[0]?.value, today ? `H ${today.maxtempC}°  L ${today.mintempC}°` : ''].filter(Boolean).join('  ·  ');
            } catch (_e) {
                this._cond.text = 'Offline';
            }
        });
    }

    disable() {
        for (const t of this._timers ?? []) GLib.source_remove(t);
        this._timers = [];
        for (const [o, id] of this._ids ?? []) { try { o.disconnect(id); } catch (_e) {} }
        this._ids = [];
        this.box?.destroy();
        this.box = null;
    }
}
