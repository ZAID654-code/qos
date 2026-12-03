// QOS shell extension (c) 2026 Zaid: start on the desktop, and real liquid glass (lens refraction) on the bottom bar.
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Background from 'resource:///org/gnome/shell/ui/background.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import {ActivityBar} from './activitybar.js';

const f = v => Number(v) + 1e-4; // force float uniforms

const LensEffect = GObject.registerClass(class QosLensEffect extends Clutter.ShaderEffect {
    _init(source) { super._init(); this.set_shader_source(source); }
    setRect(W, H, x, y, w, h, r) {
        for (const [k, v] of Object.entries({W, H, rx: x, ry: y, rw: w, rh: h, rad: r, bend: 0.9, rim: 18}))
            this.set_uniform_value(k, f(v));
    }
});

export default class QosExtension extends Extension {
    enable() {
        if (Main.layoutManager._startingUp)
            this._startId = Main.layoutManager.connect('startup-complete', () => Main.overview.hide());
        else
            Main.overview.hide();
        try { this._activity = new ActivityBar(); } catch (e) { logError(e, 'QOS activity bar'); }
        try {
            this._src = new TextDecoder().decode(GLib.file_get_contents(this.path + '/lens.glsl')[1]);
        } catch (e) { logError(e, 'QOS glass'); return; }
        this._glass = [];
        this._tries = 0;
        this._poll = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
            if (global.dashToPanel?.panels) {
                this._dtpId = global.dashToPanel.connect('panels-created', () => this._apply());
                this._apply();
                this._menuGlass();
                this._poll = 0;
                return GLib.SOURCE_REMOVE;
            }
            if (++this._tries > 30) { this._poll = 0; return GLib.SOURCE_REMOVE; }
            return GLib.SOURCE_CONTINUE;
        });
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

    disable() {
        if (this._startId) Main.layoutManager.disconnect(this._startId);
        if (this._poll) GLib.source_remove(this._poll);
        if (this._dtpId && global.dashToPanel) global.dashToPanel.disconnect(this._dtpId);
        this._activity?.destroy(); this._activity = null;
        this._startId = this._poll = this._dtpId = 0;
        this._clear();
        for (const m of this._menus ?? []) {
            for (const [o, id] of m.ids) { try { o.disconnect(id); } catch (_) {} }
            try { m.bgm.destroy(); m.group.destroy(); } catch (_) {}
        }
        this._menus = [];
    }
}
