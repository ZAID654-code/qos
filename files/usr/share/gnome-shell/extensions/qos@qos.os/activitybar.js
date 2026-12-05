// QOS Activity Bar (c) 2026 Zaid: a small capsule in the bar with what is playing, and back / play-pause / next.
import St from 'gi://St';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const PREFIX = 'org.mpris.MediaPlayer2.';

export class ActivityBar {
    constructor() {
        this.actor = new St.BoxLayout({style_class: 'qos-activity-bar', reactive: true, visible: false, y_align: Clutter.ActorAlign.CENTER});
        this._art = new St.Icon({icon_name: 'audio-x-generic-symbolic', style_class: 'qos-activity-icon'});
        this._label = new St.Label({style_class: 'qos-activity-label', y_align: Clutter.ActorAlign.CENTER});
        this._label.clutter_text.ellipsize = 3;
        const btn = (icon, fn) => {
            const b = new St.Button({style_class: 'qos-activity-button', child: new St.Icon({icon_name: icon, icon_size: 14})});
            b.connect('clicked', fn); return b;
        };
        this._play = btn('media-playback-start-symbolic', () => this._call('PlayPause'));
        // capsule grows a little on hover (album art first)
        this.actor.track_hover = true; this.actor.reactive = true;
        this.actor.connect('notify::hover', () => {
            this._art.set_pivot_point(0.5, 0.5);
            this._art.ease({scale_x: this.actor.hover ? 1.18 : 1, scale_y: this.actor.hover ? 1.18 : 1, duration: 240, mode: Clutter.AnimationMode.EASE_OUT_BACK});
        });
        this.actor.add_child(this._art);
        this.actor.add_child(this._label);
        // compact like the reference (art + title); the controls slide in while you hover
        this._ctl = [btn('media-skip-backward-symbolic', () => this._call('Previous')), this._play, btn('media-skip-forward-symbolic', () => this._call('Next'))];
        for (const b of this._ctl) { b.visible = false; this.actor.add_child(b); }
        this.actor.connect('notify::hover', () => {
            for (const b of this._ctl) {
                b.remove_all_transitions();
                if (this.actor.hover) { b.visible = true; b.opacity = 0; b.ease({opacity: 255, duration: 180, mode: Clutter.AnimationMode.EASE_OUT_QUAD}); }
                else b.ease({opacity: 0, duration: 140, mode: Clutter.AnimationMode.EASE_OUT_QUAD, onComplete: () => { b.visible = false; }});
            }
        });
        this._players = new Map();
        this._bus = Gio.DBus.session;
        this._sub = this._bus.signal_subscribe('org.freedesktop.DBus', 'org.freedesktop.DBus', 'NameOwnerChanged', '/org/freedesktop/DBus', null, Gio.DBusSignalFlags.NONE,
            (_c, _s, _p, _i, _sig, params) => {
                const [name, , owner] = params.deep_unpack();
                if (!name.startsWith(PREFIX)) return;
                if (owner) this._add(name); else this._remove(name);
            });
        this._bus.call('org.freedesktop.DBus', '/org/freedesktop/DBus', 'org.freedesktop.DBus', 'ListNames', null, null, Gio.DBusCallFlags.NONE, -1, null, (c, res) => {
            try { const [names] = c.call_finish(res).deep_unpack(); names.filter(n => n.startsWith(PREFIX)).forEach(n => this._add(n)); } catch (e) {}
        });
        // place it in the main panel (Dash to Panel shows the centre box on the right side of the bar)
        Main.panel._centerBox.insert_child_at_index(this.actor, 0);
    }

    _add(name) {
        if (this._players.has(name)) return;
        Gio.DBusProxy.new(this._bus, Gio.DBusProxyFlags.NONE, null, name, '/org/mpris/MediaPlayer2', 'org.mpris.MediaPlayer2.Player', null, (_o, res) => {
            try {
                const proxy = Gio.DBusProxy.new_finish(res);
                const id = proxy.connect('g-properties-changed', () => this._update());
                this._players.set(name, {proxy, id});
                this._update();
            } catch (e) {}
        });
    }

    _remove(name) {
        const p = this._players.get(name);
        if (p) { p.proxy.disconnect(p.id); this._players.delete(name); }
        this._update();
    }

    _current() {
        let best = null;
        for (const p of this._players.values()) {
            const st = p.proxy.get_cached_property('PlaybackStatus')?.unpack();
            if (st === 'Playing') return p;
            if (st === 'Paused' && !best) best = p;
        }
        return best;
    }

    _update() {
        const p = this._current();
        if (!p) { this._hide(); return; }
        const md = p.proxy.get_cached_property('Metadata')?.deep_unpack() ?? {};
        const get = k => { const v = md[k]; if (!v) return ''; const u = v.deep_unpack ? v.deep_unpack() : v; return Array.isArray(u) ? u.join(', ') : String(u); };
        const title = get('xesam:title'), artist = get('xesam:artist');
        const art = get('mpris:artUrl');
        this._art.gicon = art ? Gio.icon_new_for_string(art) : null;
        if (!art) this._art.icon_name = 'audio-x-generic-symbolic';
        const txt = title || artist || 'Playing';   // title only, like the reference
        if (this._label.text !== txt) {   // new song: the capsule gives a little bump and the title slides in
            const had = !!this._label.text;
            this._label.text = txt;
            if (had && this.actor.mapped) {
                this.actor.set_pivot_point(0.5, 0.5); this.actor.set_scale(1.08, 1.08);
                this.actor.ease({scale_x: 1, scale_y: 1, duration: 380, mode: Clutter.AnimationMode.EASE_OUT_BACK});
                this._label.translation_x = 12; this._label.opacity = 0;
                this._label.ease({translation_x: 0, opacity: 255, duration: 360, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
            }
        }
        const playing = p.proxy.get_cached_property('PlaybackStatus')?.unpack() === 'Playing';
        const want = playing ? 'media-playback-pause-symbolic' : 'media-playback-start-symbolic';
        if (this._play.child.icon_name !== want) {
            // morph: shrink + fade out, swap glyph, spring back in
            const ic = this._play.child;
            ic.set_pivot_point(0.5, 0.5);
            ic.remove_all_transitions();
            ic.ease({scale_x: 0.4, scale_y: 0.4, opacity: 0, duration: 90, mode: Clutter.AnimationMode.EASE_IN_QUAD, onComplete: () => {
                ic.icon_name = want;
                ic.ease({scale_x: 1, scale_y: 1, opacity: 255, duration: 260, mode: Clutter.AnimationMode.EASE_OUT_BACK});
            }});
        }
        if (!this.actor.visible) {
            this.actor.show(); this.actor.opacity = 0; this.actor.scale_x = 0.6; this.actor.set_pivot_point(0.5, 0.5);
            this.actor.ease({opacity: 255, scale_x: 1, duration: 380, mode: Clutter.AnimationMode.EASE_OUT_BACK});
        }
    }

    _hide() {
        if (!this.actor.visible) return;
        this.actor.ease({opacity: 0, scale_x: 0.6, duration: 220, mode: Clutter.AnimationMode.EASE_IN_QUAD, onComplete: () => this.actor.hide()});
    }

    _call(method) {
        const p = this._current();
        if (p) p.proxy.call(method, null, Gio.DBusCallFlags.NONE, -1, null, null);
    }

    destroy() {
        if (this._sub) this._bus.signal_unsubscribe(this._sub);
        for (const p of this._players.values()) p.proxy.disconnect(p.id);
        this._players.clear();
        this.actor.destroy();
    }
}
