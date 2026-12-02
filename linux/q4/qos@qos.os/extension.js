// QOS shell extension (c) 2026 Zaid: open straight to the desktop after login.
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class QosExtension extends Extension {
    enable() {
        if (Main.layoutManager._startingUp) {
            this._id = Main.layoutManager.connect('startup-complete', () => Main.overview.hide());
        } else {
            Main.overview.hide();
        }
    }
    disable() {
        if (this._id) Main.layoutManager.disconnect(this._id);
        this._id = 0;
    }
}
