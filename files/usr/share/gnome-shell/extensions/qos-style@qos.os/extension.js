// QOS Style: GNOME loads stylesheet.css while this is on. It also marks the shell "qos-light" when the system is in
// light mode, so menus and quick settings can turn light like the reference (GNOME's own shell stays dark otherwise).
import Gio from 'gi://Gio';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class QosStyle extends Extension {
    enable() {
        this._s = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'});
        const sync = () => {
            const light = this._s.get_string('color-scheme') !== 'prefer-dark';
            for (const a of [Main.uiGroup]) {
                if (light) a.add_style_class_name('qos-light'); else a.remove_style_class_name('qos-light');
            }
        };
        this._id = this._s.connect('changed::color-scheme', sync);
        sync();
    }

    disable() {
        if (this._id) this._s.disconnect(this._id);
        this._id = 0; this._s = null;
        Main.uiGroup.remove_style_class_name('qos-light');
    }
}
