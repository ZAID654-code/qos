// QOS shell extension (c) 2026 Zaid: start on the desktop, and real liquid glass (lens refraction) on the bottom bar.
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import Gio from 'gi://Gio';
import St from 'gi://St';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Background from 'resource:///org/gnome/shell/ui/background.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import {ActivityBar} from './activitybar.js';

const f = v => Number(v) + 1e-4; // force float uniforms
const QOS_GLASS = false; // lens on the bar; off because the bar is solid slate (saves GPU)

const LensEffect = GObject.registerClass(class QosLensEffect extends Clutter.ShaderEffect {
    _init(source) { super._init(); this.set_shader_source(source); }
    setRect(W, H, x, y, w, h, r) {
        for (const [k, v] of Object.entries({W, H, rx: x, ry: y, rw: w, rh: h, rad: r, bend: 0.9, rim: 18}))
            this.set_uniform_value(k, f(v));
    }
});

export default class QosExtension extends Extension {
    enable() {
        // never two of the same pill: drop any left behind by an earlier run (lock/unlock re-enables extensions)
        try {
            const sweep = actor => { for (const c of actor?.get_children?.() ?? []) {
                if (c.has_style_class_name?.('qos-wx-pill') || c.has_style_class_name?.('qos-dnd-pill')) c.destroy(); else if (c.get_n_children?.() && !c._delegate) sweep(c); } };
            sweep(Main.panel._rightBox); sweep(Main.panel); for (const p of global.dashToPanel?.panels ?? []) sweep(p.panel ?? p);
        } catch (e) { logError(e, 'QOS sweep'); }
        // Screenshot actions: a new screenshot offers "Copy text" (reads the words in it, English + Arabic) and "Send to phone"
        try {
            const pics = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_PICTURES) ?? GLib.build_filenamev([GLib.get_home_dir(), 'Pictures']);
            const dir = Gio.File.new_for_path(GLib.build_filenamev([pics, 'Screenshots']));
            try { dir.make_directory_with_parents(null); } catch (_e) {}
            this._shotMon = dir.monitor_directory(Gio.FileMonitorFlags.WATCH_MOVES, null);
            this._shotMon.connect('changed', (_m, f, _o, ev) => {
                if (ev !== Gio.FileMonitorEvent.CHANGES_DONE_HINT && ev !== Gio.FileMonitorEvent.MOVED_IN) return;
                const path = f.get_path(); if (!/\.png$/i.test(path ?? '') || this._lastShot === path) return;
                this._lastShot = path;
                const flag = GLib.build_filenamev([GLib.get_user_runtime_dir(), 'qos-ocr-next']);
                if (GLib.file_test(flag, GLib.FileTest.EXISTS)) { try { Gio.File.new_for_path(flag).delete(null); } catch (_e) {} this._ocr(path); return; }
                const acts = (GLib.find_program_in_path('tesseract') ? ['--action=ocr=Copy text'] : []).concat(['--action=phone=Send to phone']);
                try {
                    const p = Gio.Subprocess.new(['notify-send', '-a', 'Screenshot', '-i', 'camera-photo-symbolic', '--wait', ...acts, 'Screenshot saved', 'Copy the text in it, or send it to your phone'],
                        Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
                    p.communicate_utf8_async(null, null, (pp, r) => {
                        let out = ''; try { [, out] = pp.communicate_utf8_finish(r); } catch (_e) {}
                        out = (out ?? '').trim();
                        if (out === 'phone') Gio.Subprocess.new(['qos-drop', '--phone', path], Gio.SubprocessFlags.NONE);
                        if (out === 'ocr') this._ocr(path);
                    });
                } catch (e) { logError(e, 'QOS screenshot'); }
            });
        } catch (e) { logError(e, 'QOS screenshot watch'); }
        // Reopen closed app: remember the last apps you closed (the launcher's "reopen")
        try {
            this._closed = [];
            this._wmId = global.window_manager.connect('destroy', (_wm, actor) => {
                try {
                    const w = actor.meta_window, app = Shell.WindowTracker.get_default().get_window_app(w);
                    if (!app || w.get_window_type() !== Meta.WindowType.NORMAL || app.get_n_windows() > 1) return;
                    const id = app.get_id(); if (!id || id.startsWith('window:')) return;
                    this._closed = [id, ...this._closed.filter(x => x !== id)].slice(0, 5);
                    GLib.file_set_contents(GLib.build_filenamev([GLib.get_user_runtime_dir(), 'qos-closed.json']), JSON.stringify(this._closed));
                } catch (_e) {}
            });
        } catch (e) { logError(e, 'QOS reopen'); }
        // Game & movie mode: while an app is full screen, notifications wait quietly (QOS Settings › Notifications)
        try {
            const nset = new Gio.Settings({schema_id: 'org.gnome.desktop.notifications'});
            const on = () => { try { return JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'auto.json']))[1])).fullscreenQuiet !== false; } catch (_e) { return true; } };
            const fs = () => { for (let i = 0; i < global.display.get_n_monitors(); i++) if (global.display.get_monitor_in_fullscreen(i)) return true; return false; };
            this._fsSync = () => {
                if (fs() && on() && nset.get_boolean('show-banners') && !this._fsQuiet) { this._fsQuiet = true; nset.set_boolean('show-banners', false); }
                else if (!fs() && this._fsQuiet) { this._fsQuiet = false; nset.set_boolean('show-banners', true); }
            };
            this._fsNset = nset; this._fsId = global.display.connect('in-fullscreen-changed', () => this._fsSync());
        } catch (e) { logError(e, 'QOS fullscreen quiet'); }
        if (Main.layoutManager._startingUp)
            this._startId = Main.layoutManager.connect('startup-complete', () => Main.overview.hide());
        else
            Main.overview.hide();
        try { this._activity = new ActivityBar(); } catch (e) { logError(e, 'QOS activity bar'); }
        this._userCss();
        try { this._dndPill(); } catch (e) { logError(e, 'QOS focus pill'); }
        try { this._shortClock(); } catch (e) { logError(e, 'QOS clock'); }
        try { this._weatherPill(); } catch (e) { logError(e, 'QOS weather pill'); }
        try { this._screenTime(); } catch (e) { logError(e, 'QOS screen time'); }
        // the reference bar shows no keyboard-layout label and no bell next to the clock
        for (const a of [Main.panel.statusArea.keyboard?.container, Main.panel.statusArea.dateMenu?._indicator])
            if (a) { a.hide(); (this._hidden ??= []).push(a); }
        Main.panel.statusArea.quickSettings?.add_style_class_name('qos-status-pill'); // wifi · volume · battery in one LunariaOS pill
        // Bar is solid slate now: the per-frame glass lens is off (lighter on GPU and battery).
        this._glass = [];
        if (!QOS_GLASS) return;
        try {
            this._src = new TextDecoder().decode(GLib.file_get_contents(this.path + '/lens.glsl')[1]);
        } catch (e) { logError(e, 'QOS glass'); return; }
        this._glass = [];
        this._tries = 0;
        this._poll = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
            if (global.dashToPanel?.panels) {
                this._dtpId = global.dashToPanel.connect('panels-created', () => this._apply());
                this._apply();
                /* menu glass removed: panels are solid slate now (it drew a square behind rounded menus) */
                this._poll = 0;
                return GLib.SOURCE_REMOVE;
            }
            if (++this._tries > 30) { this._poll = 0; return GLib.SOURCE_REMOVE; }
            return GLib.SOURCE_CONTINUE;
        });
    }

    // LunariaOS-style "Do not Disturb" pill in the bar: appears (with a spring) when notifications are silenced, click to turn off
    _dndPill() {
        const settings = new Gio.Settings({schema_id: 'org.gnome.desktop.notifications'});
        const box = new St.BoxLayout({style: 'spacing: 6px;'});
        const dot = new St.Bin({style_class: 'qos-dnd-dot', y_align: Clutter.ActorAlign.CENTER,
            child: new St.Icon({icon_name: 'list-remove-symbolic', icon_size: 12})});
        box.add_child(dot);
        box.add_child(new St.Label({text: 'Do not Disturb', y_align: Clutter.ActorAlign.CENTER}));
        const pill = this._dnd = new St.Button({style_class: 'qos-dnd-pill', child: box, can_focus: true, y_align: Clutter.ActorAlign.CENTER});
        pill.connect('clicked', () => settings.set_boolean('show-banners', true));
        const sync = (animate) => {
            const on = !settings.get_boolean('show-banners');
            if (on && !pill.visible) {
                pill.show();
                if (animate) { pill.set_pivot_point(0.5, 0.5); pill.set_scale(0.6, 0.6); pill.opacity = 0; pill.ease({scale_x: 1, scale_y: 1, opacity: 255, duration: 320, mode: Clutter.AnimationMode.EASE_OUT_BACK}); }
            } else if (!on && pill.visible) {
                if (animate) pill.ease({scale_x: 0.6, scale_y: 0.6, opacity: 0, duration: 180, mode: Clutter.AnimationMode.EASE_IN_QUAD, onComplete: () => pill.hide()});
                else pill.hide();
            }
        };
        pill.hide();
        this._dndSettings = settings;
        this._dndId = settings.connect('changed::show-banners', () => sync(true));
        const right = Main.panel._rightBox;
        right.insert_child_at_index(pill, 0);
        sync(false);
    }

    // Screen time: every minute you are active, the app in front gets one minute (QOS Settings › Screen Time shows it).
    // Only app names and minutes, kept on this PC (~/.local/share/qos/screentime.json, last 30 days).
    _screenTime() {
        const path = GLib.build_filenamev([GLib.get_user_data_dir(), 'qos', 'screentime.json']);
        let data = {};
        try { data = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(path)[1])); } catch (_e) {}
        let dirty = 0;
        this._stSave = () => {
            const keep = Object.keys(data).sort().slice(-30), out = {};
            for (const k of keep) out[k] = data[k];
            data = out;
            try { GLib.mkdir_with_parents(GLib.path_get_dirname(path), 0o755); GLib.file_set_contents(path, JSON.stringify(data)); } catch (e) { logError(e); }
            dirty = 0;
        };
        const idle = global.backend.get_core_idle_monitor();
        this._stTick = GLib.timeout_add_seconds(GLib.PRIORITY_LOW, 60, () => {
            if (Main.screenShield?.locked || idle.get_idletime() > 120000) return GLib.SOURCE_CONTINUE;
            const app = Shell.WindowTracker.get_default().focus_app;
            const id = app ? app.get_id().replace(/\.desktop$/, '') : '(desktop)';
            const day = GLib.DateTime.new_now_local().format('%Y-%m-%d');
            const d = data[day] ??= {apps: {}, total: 0, first: GLib.DateTime.new_now_local().format('%H:%M')};
            d.apps[id] = (d.apps[id] ?? 0) + 1; d.total++; d.last = GLib.DateTime.new_now_local().format('%H:%M');
            // daily limits (QOS Settings › Screen Time): a gentle heads-up when you reach one
            try {
                const lim = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'limits.json']))[1]));
                const L = lim[id] ?? 0, T = lim['*total'] ?? 0;
                if (L && d.apps[id] === L) Main.notify('Time limit reached', `You've used ${app?.get_name() ?? id} for ${L >= 60 ? `${Math.floor(L / 60)} h ${L % 60} min` : `${L} min`} today.`);
                if (T && d.total === T) Main.notify('Screen time goal reached', 'Maybe take a break: stretch, drink water, look outside.');
            } catch (_e) {}
            if (++dirty >= 5) this._stSave();
            return GLib.SOURCE_CONTINUE;
        });
    }

    // weather in the bar: "☁ 6°" from the shared weather file (refreshed every 30 min); click opens Weather
    _weatherPill() {
        const lbl = new St.Label({text: '', y_align: Clutter.ActorAlign.CENTER});
        const icon = new St.Icon({icon_size: 14, y_align: Clutter.ActorAlign.CENTER});
        const box = new St.BoxLayout({style: 'spacing: 6px;'}); box.add_child(icon); box.add_child(lbl);
        const pill = this._wx = new St.Button({style_class: 'qos-wx-pill', child: box, can_focus: true, y_align: Clutter.ActorAlign.CENTER, visible: false});
        pill.connect('clicked', () => { try { Gio.Subprocess.new(['qos-weather'], Gio.SubprocessFlags.NONE); } catch (e) { logError(e); } });
        const file = Gio.File.new_for_path(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']));
        const KIND = c => [200, 386, 389, 392, 395].includes(c) ? 'weather-storm-symbolic'
            : [179, 227, 230, 323, 326, 329, 332, 335, 338, 350, 368, 371, 374, 377].includes(c) ? 'weather-snow-symbolic'
            : [143, 248, 260].includes(c) ? 'weather-fog-symbolic' : [116, 119, 122].includes(c) ? 'weather-overcast-symbolic'
            : c >= 176 ? 'weather-showers-symbolic' : (new Date().getHours() < 6 || new Date().getHours() >= 18 ? 'weather-clear-night-symbolic' : 'weather-clear-symbolic');
        const load = () => {
            try {
                const d = JSON.parse(new TextDecoder().decode(file.load_contents(null)[1]));
                const cur = d.current_condition[0];
                icon.icon_name = KIND(+cur.weatherCode); lbl.text = `${cur.temp_C}°`; pill.visible = true;
            } catch (_e) { pill.visible = false; }
        };
        this._wxMon = file.monitor_file(Gio.FileMonitorFlags.NONE, null);
        this._wxMon.connect('changed', (_m, _f, _o, ev) => { if (ev === Gio.FileMonitorEvent.CHANGES_DONE_HINT || ev === Gio.FileMonitorEvent.CREATED) load(); });
        Main.panel._rightBox.insert_child_at_index(pill, 0);
        load();
    }

    // bar clock like the reference: "Sat 21 22:57" (weekday, day, time; no month)
    _shortClock() {
        const dm = Main.panel.statusArea.dateMenu;
        const lbl = dm?._clockDisplay, wc = dm?._clock;
        if (!lbl || !wc) return;
        const set = () => {
            const now = GLib.DateTime.new_now_local();
            const use24 = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'}).get_string('clock-format') !== '12h';
            lbl.text = now.format(use24 ? '%a %-d  %H:%M' : '%a %-d  %-I:%M %p');
        };
        this._clockId = wc.connect('notify::clock', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { set(); return GLib.SOURCE_REMOVE; }));
        this._clockWc = wc; set();
    }

    // Your own styles from Appearance (lock screen designer): ~/.config/qos/shell.css, live-reloaded.
    _userCss() {
        // theme.css (QOS Customization › Themes) then shell.css (lock designer), both live-reloaded
        const dir = GLib.build_filenamev([GLib.get_user_config_dir(), 'qos']);
        this._cssFiles = ['theme.css', 'shell.css'].map(n => Gio.File.new_for_path(GLib.build_filenamev([dir, n])));
        this._cssFile = this._cssFiles[1];
        const ctx = St.ThemeContext.get_for_stage(global.stage);
        const load = () => {
            const theme = ctx.get_theme();
            if (!theme || this._loading) return;
            this._loading = true;
            try { loadInner(theme); } finally { this._loading = false; }
        };
        const loadInner = theme => {
            for (const f of this._cssFiles) { try { if (this._loadedOn === theme) theme.unload_stylesheet(f); } catch (_e) {} }
            this._loadedOn = null;
            for (const f of this._cssFiles) {
                if (!f.query_exists(null)) continue;
                try { theme.load_stylesheet(f); this._loadedOn = theme; } catch (e) { logError(e, 'QOS user css'); }
            }
        };
        // reload only when GNOME swaps in a new theme object (loading our own sheet also emits 'changed': never loop)
        this._ctxId = ctx.connect('changed', () => {
            if (this._loading || ctx.get_theme() === this._loadedOn) return;
            GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { load(); return GLib.SOURCE_REMOVE; });
        });
        try {
            this._mon = this._cssFiles[0].get_parent().monitor_directory(Gio.FileMonitorFlags.NONE, null);
            this._monId = this._mon.connect('changed', (_m, f) => { if (['shell.css', 'theme.css'].includes(f.get_basename())) load(); });
        } catch (_e) {}
        load();
    }

    _apply() {
        this._clear();
        for (const p of global.dashToPanel.panels ?? []) {
            try { this._glassFor(p.panel); } catch (e) { logError(e, 'QOS glass'); }
        }
    }

    _glassFor(panel) {
        let box = panel.get_parent();
        if (!box.name) box = box.get_parent();
        const monitor = Main.layoutManager.findMonitorForActor(panel);
        if (!monitor) return;
        const group = new Meta.BackgroundGroup({name: 'qos-glass', width: 0, height: 0});
        const bgm = new Background.BackgroundManager({container: group, monitorIndex: monitor.index, controlPosition: false});
        const actor = bgm.backgroundActor;
        const lens = new LensEffect(this._src);
        actor.add_effect_with_name('qos-lens', lens);
        box.insert_child_at_index(group, 0);
        const item = {group, bgm, panel, box, ids: []};
        const update = () => {
            const [w, h] = box.get_size();
            const [bx, by] = box.get_position();
            const [px, py] = box.get_parent().get_position();
            const x = bx + px - monitor.x + (w - panel.width) / 2;
            const y = by + py - monitor.y + (h - panel.height) / 2;
            actor.set_clip(x, y, panel.width, panel.height);
            actor.x = (w - panel.width) / 2 - x;
            actor.y = (h - panel.height) / 2 - y;
            lens.setRect(monitor.width, monitor.height, x, y, panel.width, panel.height, Math.min(18, panel.height / 2));
        };
        item.ids.push([box, box.connect('notify::size', update)], [box, box.connect('notify::position', update)], [panel, box.connect('notify::position', update)]);
        update();
        this._glass.push(item);
    }

    // Liquid glass behind Quick Settings and the calendar popup
    _menuGlass() {
        const menus = [Main.panel.statusArea.quickSettings?.menu, Main.panel.statusArea.dateMenu?.menu].filter(Boolean);
        this._menus = [];
        for (const menu of menus) {
            try {
                const monitor = Main.layoutManager.primaryMonitor;
                const group = new Meta.BackgroundGroup({name: 'qos-menu-glass', width: 0, height: 0, visible: false});
                const bgm = new Background.BackgroundManager({container: group, monitorIndex: monitor.index, controlPosition: false});
                const actor = bgm.backgroundActor;
                const lens = new LensEffect(this._src);
                actor.add_effect_with_name('qos-lens', lens);
                Main.layoutManager.uiGroup.insert_child_below(group, menu.actor);
                const target = menu.box;
                const update = () => {
                    if (!menu.isOpen) { group.hide(); return; }
                    const [x, y] = target.get_transformed_position();
                    const [w, h] = target.get_transformed_size();
                    if (!w || !h || isNaN(x)) return;
                    group.set_position(monitor.x, monitor.y);
                    actor.set_position(0, 0);
                    actor.set_clip(x - monitor.x, y - monitor.y, w, h);
                    lens.setRect(monitor.width, monitor.height, x - monitor.x, y - monitor.y, w, h, 24);
                    group.show();
                };
                const ids = [[menu, menu.connect('open-state-changed', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { update(); return GLib.SOURCE_REMOVE; }))],
                    [target, target.connect('notify::allocation', update)]];
                this._menus.push({group, bgm, ids});
            } catch (e) { logError(e, 'QOS menu glass'); }
        }
    }

    _clear() {
        for (const g of this._glass ?? []) {
            for (const [o, id] of g.ids) { try { o.disconnect(id); } catch (_) {} }
            try { g.bgm.destroy(); g.group.destroy(); } catch (_) {}
        }
        this._glass = [];
    }

    _ocr(path) {
        const run = langs => {
            const p = Gio.Subprocess.new(['tesseract', path, '-', '-l', langs], Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
            p.communicate_utf8_async(null, null, (pp, r) => {
                let out = ''; try { [, out] = pp.communicate_utf8_finish(r); } catch (_e) {}
                out = (out ?? '').replace(/\f/g, '').trim();
                if (!out && langs !== 'eng') { run('eng'); return; }
                if (out) { St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, out); Main.notify('Text copied', out.length > 90 ? out.slice(0, 90) + '…' : out); }
                else Main.notify('No text found', 'There were no words QOS could read in that screenshot');
            });
        };
        try { run('eng+ara'); } catch (e) { logError(e, 'QOS ocr'); }
    }

    disable() {
        try { this._shotMon?.cancel(); this._shotMon = null; } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._wmId) global.window_manager.disconnect(this._wmId); this._wmId = 0; } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._fsId) global.display.disconnect(this._fsId); this._fsId = 0; if (this._fsQuiet) { this._fsNset.set_boolean('show-banners', true); this._fsQuiet = false; } } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._startId) Main.layoutManager.disconnect(this._startId); } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._poll) GLib.source_remove(this._poll); } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._dtpId && global.dashToPanel) global.dashToPanel.disconnect(this._dtpId); } catch (e) { logError(e, 'QOS disable'); }
        try { this._activity?.destroy(); this._activity = null; } catch (e) { logError(e, 'QOS disable'); }
        try { for (const a of this._hidden ?? []) a.show(); this._hidden = null; } catch (e) { logError(e, 'QOS disable'); }
        try { this._wxMon?.cancel(); this._wxMon = null; this._wx?.destroy(); this._wx = null; } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._stTick) { GLib.source_remove(this._stTick); this._stTick = 0; this._stSave?.(); } } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._clockId) { this._clockWc.disconnect(this._clockId); this._clockId = 0; Main.panel.statusArea.dateMenu?._clockDisplay && (Main.panel.statusArea.dateMenu._clockDisplay.text = this._clockWc.clock); } } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._dndId) { this._dndSettings.disconnect(this._dndId); this._dndId = 0; } } catch (e) { logError(e, 'QOS disable'); }
        try { this._dnd?.destroy(); this._dnd = null; this._dndSettings = null; } catch (e) { logError(e, 'QOS disable'); }
        try { Main.panel.statusArea.quickSettings?.remove_style_class_name('qos-status-pill'); } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._monId) { this._mon.disconnect(this._monId); this._mon.cancel(); this._monId = 0; } } catch (e) { logError(e, 'QOS disable'); }
        try { if (this._ctxId) { St.ThemeContext.get_for_stage(global.stage).disconnect(this._ctxId); this._ctxId = 0; } } catch (e) { logError(e, 'QOS disable'); }
        try { for (const f of this._cssFiles ?? []) { try { this._loadedOn?.unload_stylesheet(f); } catch (_) {} } } catch (e) { logError(e, 'QOS disable'); }
        try { this._loadedOn = null; } catch (e) { logError(e, 'QOS disable'); }
        try { this._startId = this._poll = this._dtpId = 0; } catch (e) { logError(e, 'QOS disable'); }
        try { this._clear(); } catch (e) { logError(e, 'QOS disable'); }
        try {
            for (const m of this._menus ?? []) {
                for (const [o, id] of m.ids) { try { o.disconnect(id); } catch (_) {} }
                try { m.bgm.destroy(); m.group.destroy(); } catch (_) {}
            }
        } catch (e) { logError(e, 'QOS disable'); }
        try { this._menus = []; } catch (e) { logError(e, 'QOS disable'); }
    }
}
