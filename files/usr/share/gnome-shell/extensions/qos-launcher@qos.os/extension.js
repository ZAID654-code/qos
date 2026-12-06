// QOS Launcher (c) 2026 Zaid. Aurora-style pop-up app launcher for the QOS bar (Dash to Panel start button).
import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import GLib from 'gi://GLib';
import Gio from 'gi://Gio';
import Shell from 'gi://Shell';
import St from 'gi://St';
import Meta from 'gi://Meta';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// GNOME 48 replaced St.BoxLayout 'vertical' with 'orientation' (and newer GNOME drops 'vertical'): use whichever this shell has
const VBOX = (() => { try { new St.BoxLayout({orientation: Clutter.Orientation.VERTICAL}).destroy(); return {orientation: Clutter.Orientation.VERTICAL}; } catch (_e) { return {vertical: true}; } })();

const COLS = 6;
const RADIUS = 28;
const f = v => Number(v) + 1e-4; // float uniforms

// Frosted glass: GNOME blurs whatever is behind the launcher (windows too), a tiny shader rounds the corners.
const Corners = GObject.registerClass(class QosLauncherCorners extends Clutter.ShaderEffect {
    _init(src) { super._init(); this.set_shader_source(src); }
    vfunc_paint_target(node, ctx) {
        const [w, h] = this.get_actor().get_size();
        const sf = St.ThemeContext.get_for_stage(global.stage).scale_factor;
        this.set_uniform_value('W', f(w)); this.set_uniform_value('H', f(h)); this.set_uniform_value('rad', f(RADIUS * sf));
        super.vfunc_paint_target(node, ctx);
    }
});

function frost(actor, shaderPath) {
    let src = null;
    try { src = new TextDecoder().decode(GLib.file_get_contents(shaderPath)[1]); } catch (_e) {}
    try {
        if (src) actor.add_effect_with_name('qos-corners', new Corners(src)); // added first = applied last (outermost)
        const blur = new Shell.BlurEffect({mode: Shell.BlurMode.BACKGROUND, brightness: 1.0});
        try { blur.radius = 64; } catch (_e) {}
        try { blur.sigma = 32; } catch (_e) {}
        actor.add_effect_with_name('qos-blur', blur);
    } catch (e) { console.warn('QOS launcher glass: ' + e.message); }
}

// unit conversion: "5 km to mi", "70 f in c", "2 gb to mb", "90 min to h"
const UNITS = {
    mm: ['len', 0.001], cm: ['len', 0.01], m: ['len', 1], km: ['len', 1000], in: ['len', 0.0254], ft: ['len', 0.3048], yd: ['len', 0.9144], mi: ['len', 1609.344],
    mg: ['mass', 1e-6], g: ['mass', 0.001], kg: ['mass', 1], t: ['mass', 1000], oz: ['mass', 0.028349523], lb: ['mass', 0.45359237],
    ml: ['vol', 0.001], l: ['vol', 1], gal: ['vol', 3.785411784], cup: ['vol', 0.2365882],
    b: ['data', 1], kb: ['data', 1e3], mb: ['data', 1e6], gb: ['data', 1e9], tb: ['data', 1e12],
    s: ['time', 1], sec: ['time', 1], min: ['time', 60], h: ['time', 3600], hr: ['time', 3600], day: ['time', 86400], days: ['time', 86400], week: ['time', 604800],
    kmh: ['speed', 1 / 3.6], mph: ['speed', 0.44704], ms: ['speed', 1],
    c: ['temp'], f: ['temp'], k: ['temp'],
};
function convert(src) {
    const m = /^\s*(-?[\d.,]+)\s*([a-z/]+)\s+(?:to|in|=|->)\s+([a-z/]+)\s*$/i.exec(src);
    if (!m) return null;
    const v = parseFloat(m[1].replace(',', '.')), a = m[2].toLowerCase().replace('/', ''), b = m[3].toLowerCase().replace('/', '');
    const ua = UNITS[a], ub = UNITS[b];
    if (!ua || !ub || ua[0] !== ub[0] || !Number.isFinite(v)) return null;
    let r;
    if (ua[0] === 'temp') {
        const toK = {c: x => x + 273.15, f: x => (x - 32) * 5 / 9 + 273.15, k: x => x}[a](v);
        r = {c: toK - 273.15, f: (toK - 273.15) * 9 / 5 + 32, k: toK}[b];
    } else r = v * ua[1] / ub[1];
    return {value: Math.abs(r) >= 1 ? Math.round(r * 100) / 100 : Math.round(r * 1e6) / 1e6, unit: ({c: '°C', f: '°F', k: 'K'})[b] ?? m[3]};
}

// quick actions: say what you want ("dark", "lock", "timer 10m tea", "wifi off", ":fire")
const ACTIONS = [
    {k: ['dark', 'dark mode', 'night'], t: 'Switch to dark mode', i: 'weather-clear-night-symbolic', run: () => spawn(['gsettings', 'set', 'org.gnome.desktop.interface', 'color-scheme', 'prefer-dark'])},
    {k: ['light', 'light mode', 'day'], t: 'Switch to light mode', i: 'weather-clear-symbolic', run: () => spawn(['gsettings', 'set', 'org.gnome.desktop.interface', 'color-scheme', 'default'])},
    {k: ['phone', 'iphone', 'send to phone', 'phone link'], t: 'Phone link — send photos between your phone and this PC', i: 'phone-symbolic', run: () => spawn(['qos-drop', '--phone'])},
    {k: ['tidy', 'tidy downloads', 'clean downloads', 'sort downloads'], t: 'Tidy Downloads into folders', i: 'folder-download-symbolic', run: () => spawn(['qos-auto', '--tidy'])},
    {k: ['night light on', 'night light', 'warm screen'], t: 'Night light on (warmer screen)', i: 'night-light-symbolic', run: () => spawn(['gsettings', 'set', 'org.gnome.settings-daemon.plugins.color', 'night-light-enabled', 'true'])},
    {k: ['night light off'], t: 'Night light off', i: 'night-light-disabled-symbolic', run: () => spawn(['gsettings', 'set', 'org.gnome.settings-daemon.plugins.color', 'night-light-enabled', 'false'])},
    {k: ['airplane mode', 'airplane', 'flight mode', 'airplane on'], t: 'Airplane mode on (Wi-Fi and Bluetooth off)', i: 'airplane-mode-symbolic', run: () => { spawn(['nmcli', 'radio', 'all', 'off']); spawn(['bluetoothctl', 'power', 'off']); }},
    {k: ['airplane off', 'airplane mode off', 'flight mode off'], t: 'Airplane mode off', i: 'network-wireless-symbolic', run: () => { spawn(['nmcli', 'radio', 'all', 'on']); spawn(['bluetoothctl', 'power', 'on']); }},
    {k: ['fix wifi', 'restart wifi', 'wifi not working', 'reset wifi'], t: 'Fix Wi-Fi (turn it off and on again)', i: 'network-wireless-symbolic', run: () => spawn(['sh', '-c', 'nmcli radio wifi off; sleep 2; nmcli radio wifi on; notify-send -a QOS -i network-wireless-symbolic "Wi-Fi restarted" "It reconnects by itself in a few seconds"'])},
    {k: ['fix sound', 'no sound', 'restart sound', 'fix audio'], t: 'Fix sound (restart the sound system)', i: 'audio-speakers-symbolic', run: () => spawn(['sh', '-c', 'systemctl --user restart wireplumber pipewire pipewire-pulse; notify-send -a QOS -i audio-speakers-symbolic "Sound restarted" "Try playing something again"'])},
    {k: ['fix', 'fix problems', 'something is wrong', 'doctor'], t: 'Fix problems (QOS Doctor)', i: 'emblem-system-symbolic', run: () => spawn(['sh', '-c', 'qos-doctor --fix >/dev/null 2>&1; notify-send -a QOS -i emblem-ok-symbolic "QOS Doctor" "Checked and fixed what it could"'])},
    {k: ['hotspot', 'share internet', 'hotspot on', 'tether'], t: 'Hotspot: share this PC\'s internet over Wi-Fi', i: 'network-wireless-hotspot-symbolic', run: () => {
        const pw = Array.from({length: 10}, () => 'abcdefghjkmnpqrstuvwxyz23456789'[GLib.random_int_range(0, 31)]).join('');
        spawn(['sh', '-c', `if nmcli device wifi hotspot ssid "QOS-$(hostname | cut -c1-12)" password ${pw} >/dev/null 2>&1; then notify-send -a QOS -i network-wireless-hotspot-symbolic "Hotspot on: QOS-$(hostname | cut -c1-12)" "Password: ${pw} · type 'hotspot off' to stop"; else notify-send -a QOS "Hotspot didn't start" "Your Wi-Fi card may not support it while connected — try with a cable"; fi`]);
    }},
    {k: ['hotspot off', 'stop hotspot'], t: 'Turn the hotspot off', i: 'network-wireless-offline-symbolic', run: () => spawn(['nmcli', 'connection', 'down', 'Hotspot'])},
    {k: ['copy text', 'ocr', 'text from screen', 'read text', 'copy text from screen'], t: 'Copy text from the screen — pick an area', i: 'edit-select-all-symbolic', run: () => {
        GLib.file_set_contents(GLib.build_filenamev([GLib.get_user_runtime_dir(), 'qos-ocr-next']), '1');
        GLib.timeout_add(GLib.PRIORITY_DEFAULT, 350, () => { try { Main.screenshotUI.open(); } catch (_e) { spawn(['gnome-screenshot', '-a']); } return GLib.SOURCE_REMOVE; });
    }},
    {k: ['reopen', 'reopen app', 'undo close', 'reopen closed app', 'oops'], t: 'Reopen the app you just closed', i: 'edit-undo-symbolic', run: () => {
        try {
            const l = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_runtime_dir(), 'qos-closed.json']))[1]));
            const app = l.map(id => Shell.AppSystem.get_default().lookup_app(id)).find(a => a && a.get_n_windows() === 0);
            if (app) app.activate(); else Main.notify('Nothing to reopen', 'Close an app first');
        } catch (_e) { Main.notify('Nothing to reopen', 'Close an app first'); }
    }},
    {k: ['noise', 'rain sound', 'focus sound', 'rain sounds', 'sleep sound'], t: 'Focus sound: soft rain (on / off)', i: 'audio-speakers-symbolic', run: () => spawn(['qos-noise', 'rain'])},
    {k: ['brown noise'], t: 'Focus sound: brown noise (on / off)', i: 'audio-speakers-symbolic', run: () => spawn(['qos-noise', 'brown'])},
    {k: ['white noise'], t: 'Focus sound: white noise (on / off)', i: 'audio-speakers-symbolic', run: () => spawn(['qos-noise', 'white'])},
    {k: ['pink noise'], t: 'Focus sound: pink noise (on / off)', i: 'audio-speakers-symbolic', run: () => spawn(['qos-noise', 'pink'])},
    {k: ['noise off', 'stop noise', 'stop sound'], t: 'Focus sound off', i: 'audio-volume-muted-symbolic', run: () => spawn(['qos-noise', 'off'])},
    {k: ['far', 'send far', 'drop web', 'qos drop web', 'send to anyone', 'send over internet'], t: 'QOS Drop Web — send files to anyone, anywhere', i: 'network-workgroup-symbolic', run: () => spawn(['xdg-open', 'https://project55541.websitepublisher.ai/drop.html'])},
    {k: ['lock', 'lock screen'], t: 'Lock the screen', i: 'system-lock-screen-symbolic', run: () => Main.screenShield?.lock(true)},
    {k: ['dnd', 'do not disturb', 'focus', 'silence'], t: 'Do not Disturb on / off', i: 'notifications-disabled-symbolic', run: () => {
        const n = new Gio.Settings({schema_id: 'org.gnome.desktop.notifications'}); n.set_boolean('show-banners', !n.get_boolean('show-banners')); }},
    {k: ['wifi on'], t: 'Turn Wi-Fi on', i: 'network-wireless-symbolic', run: () => spawn(['nmcli', 'radio', 'wifi', 'on'])},
    {k: ['wifi off'], t: 'Turn Wi-Fi off', i: 'network-wireless-offline-symbolic', run: () => spawn(['nmcli', 'radio', 'wifi', 'off'])},
    {k: ['bluetooth on', 'bt on'], t: 'Turn Bluetooth on', i: 'bluetooth-active-symbolic', run: () => spawn(['bluetoothctl', 'power', 'on'])},
    {k: ['bluetooth off', 'bt off'], t: 'Turn Bluetooth off', i: 'bluetooth-disabled-symbolic', run: () => spawn(['bluetoothctl', 'power', 'off'])},
    {k: ['screenshot', 'screen shot', 'capture'], t: 'Take a screenshot', i: 'camera-photo-symbolic', run: () => GLib.timeout_add(GLib.PRIORITY_DEFAULT, 350, () => { Main.screenshotUI?.open?.(); return GLib.SOURCE_REMOVE; })},
    {k: ['wallpaper', 'next wallpaper'], t: 'Next wallpaper', i: 'preferences-desktop-wallpaper-symbolic', run: () => spawn(['qos', 'wallpaper'])},
    {k: ['settings', 'qos settings', 'theme', 'themes'], t: 'Open QOS Settings', i: 'qos-appearance', run: () => spawn(['qos-appearance'])},
    {k: ['update', 'update qos'], t: 'Update QOS', i: 'software-update-available-symbolic', run: () => spawn(['qos-appearance', '--updates'])},
    {k: ['empty trash', 'trash'], t: 'Empty the trash', i: 'user-trash-symbolic', run: () => spawn(['gio', 'trash', '--empty'])},
    {k: ['log out', 'logout', 'sign out'], t: 'Log out…', i: 'system-log-out-symbolic', run: () => spawn(['gnome-session-quit', '--logout'])},
    {k: ['restart', 'reboot'], t: 'Restart…', i: 'system-reboot-symbolic', run: () => spawn(['gnome-session-quit', '--reboot'])},
    {k: ['shut down', 'shutdown', 'power off'], t: 'Shut down…', i: 'system-shutdown-symbolic', run: () => spawn(['gnome-session-quit', '--power-off'])},
];
function spawn(argv) { try { GLib.spawn_async(null, argv, null, GLib.SpawnFlags.SEARCH_PATH, null); } catch (e) { logError(e); } }

const EMOJI = ('smile 😄,grin 😁,joy 😂,rofl 🤣,wink 😉,blush 😊,heart_eyes 😍,kiss 😘,cool 😎,think 🤔,neutral 😐,eyeroll 🙄,sad 😢,cry 😭,angry 😠,rage 😡,' +
    'skull 💀,clown 🤡,ghost 👻,alien 👽,robot 🤖,poop 💩,fire 🔥,sparkles ✨,star ⭐,boom 💥,100 💯,heart ❤️,blue_heart 💙,purple_heart 💜,broken_heart 💔,' +
    'thumbsup 👍,thumbsdown 👎,clap 👏,pray 🙏,muscle 💪,wave 👋,ok 👌,point_right 👉,eyes 👀,brain 🧠,check ✅,x ❌,warning ⚠️,question ❓,party 🎉,gift 🎁,' +
    'cake 🎂,coffee ☕,pizza 🍕,burger 🍔,fries 🍟,taco 🌮,apple 🍎,water 💧,sun ☀️,moon 🌙,rainbow 🌈,snow ❄️,cloud ☁️,zap ⚡,rocket 🚀,car 🚗,plane ✈️,' +
    'house 🏠,phone 📱,laptop 💻,keyboard ⌨️,game 🎮,music 🎵,headphones 🎧,camera 📷,book 📖,pencil ✏️,money 💰,gem 💎,trophy 🏆,medal 🏅,soccer ⚽,' +
    'basketball 🏀,dog 🐶,cat 🐱,fox 🦊,panda 🐼,unicorn 🦄,butterfly 🦋,flower 🌸,tree 🌳,earth 🌍,flag_jo 🇯🇴,lock 🔒,key 🔑,bell 🔔,mega 📣,link 🔗,clock ⏰,' +
    'hourglass ⏳,calendar 📅,pin 📌,bulb 💡,tools 🛠️,bug 🐛,shrug 🤷,facepalm 🤦,salute 🫡,melt 🫠,hug 🤗,sleep 😴,sick 🤢,nerd 🤓,star_eyes 🤩,devil 😈')
    .split(',').map(x => x.trim().split(' '));

function calc(src) {
    const s = src.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.');
    if (!/^[-+*/%^().0-9]+$/.test(s) || !/[-+*/%^]/.test(s.replace(/^-/, '')) || !/\d/.test(s)) return null;
    let i = 0;
    const peek = () => s[i];
    const num = () => {
        if (peek() === '(') { i++; const v = add(); if (s[i++] !== ')') throw 0; return v; }
        if (peek() === '-') { i++; return -num(); }
        if (peek() === '+') { i++; return num(); }
        const m = /^\d*\.?\d+/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]);
    };
    const pow = () => { const b = num(); if (peek() === '^') { i++; return Math.pow(b, pow()); } return b; };
    const pct = () => { let v = pow(); while (peek() === '%' && !/\d|\(/.test(s[i + 1] ?? '')) { i++; v /= 100; } return v; };
    const mul = () => { let v = pct(); while ('*/%'.includes(peek() ?? 'x')) { const o = s[i++]; const r = pct(); v = o === '*' ? v * r : o === '/' ? v / r : v % r; } return v; };
    const add = () => { let v = mul(); while ('+-'.includes(peek() ?? 'x')) { const o = s[i++]; const r = mul(); v = o === '+' ? v + r : v - r; } return v; };
    try { const v = add(); return i === s.length && Number.isFinite(v) ? v : null; } catch (_e) { return null; }
}

const CATS = [
    ['All Apps', null],
    ['Productivity', ['Office', 'TextEditor', 'Calendar', 'Utility', 'Accessories', 'FileManager', 'Archiving', 'Network', 'WebBrowser', 'Email', 'Chat']],
    ['Developing', ['Development', 'IDE', 'TerminalEmulator', 'System', 'Monitor']],
    ['Multimedia', ['AudioVideo', 'Audio', 'Video', 'Graphics', 'Photography']],
    ['Games', ['Game']],
];

class Launcher {
    constructor(shaderPath) {
        this._cat = 0;
        this._open = false;
        this._backdrop = new St.Widget({reactive: true, visible: false, x: 0, y: 0});
        this._backdrop.connect('button-press-event', () => { this.close(); return Clutter.EVENT_STOP; });
        this._backdrop.connect('touch-event', () => { this.close(); return Clutter.EVENT_STOP; });

        this.actor = new St.BoxLayout({style_class: 'qos-launcher qos-sky', ...VBOX, reactive: true, visible: false, width: COLS * 110 + 44, height: 616});
        this.actor.set_pivot_point(0, 1);
        frost(this.actor, shaderPath);
        this.actor.connect('key-press-event', (_a, e) => this._key(e));

        this._entry = new St.Entry({style_class: 'qos-launcher-search', hint_text: 'Search anything', can_focus: true, x_expand: true});
        this._entry.clutter_text.connect('text-changed', () => this._fill());
        this._entry.clutter_text.connect('activate', () => { const f = this._shown[0]; if (f) this._launch(f); });
        this.actor.add_child(this._entry);

        const chips = new St.BoxLayout({style_class: 'qos-launcher-chips'});
        this._chips = CATS.map(([name], i) => {
            const b = new St.Button({style_class: 'qos-chip', label: name, toggle_mode: true, checked: i === 0, can_focus: true});
            b.connect('clicked', () => { this._cat = i; this._chips.forEach((c, j) => c.set_checked(j === i)); this._fill(); });
            b.get_child()?.clutter_text?.set_ellipsize(0); // full names, the row scrolls
            b.style = `min-width: ${name.length * 9 + 12}px;`;
            chips.add_child(b);
            return b;
        });
        // LunariaOS: full category names in a row that scrolls sideways (mouse wheel works too), edges fade
        const chipScroll = new St.ScrollView({x_expand: true, hscrollbar_policy: St.PolicyType.EXTERNAL, vscrollbar_policy: St.PolicyType.NEVER, overlay_scrollbars: true, style_class: 'qos-chip-scroll'});
        if (chipScroll.set_child) chipScroll.set_child(chips); else chipScroll.add_actor(chips);
        chipScroll.connect('scroll-event', (_a, ev) => {
            const adj = chipScroll.hadjustment ?? chipScroll.get_hscroll_bar?.()?.get_adjustment();
            if (!adj) return Clutter.EVENT_PROPAGATE;
            const dir = ev.get_scroll_direction();
            let d = 0;
            if (dir === Clutter.ScrollDirection.DOWN || dir === Clutter.ScrollDirection.RIGHT) d = 120;
            else if (dir === Clutter.ScrollDirection.UP || dir === Clutter.ScrollDirection.LEFT) d = -120;
            else if (dir === Clutter.ScrollDirection.SMOOTH) { const [dx, dy] = ev.get_scroll_delta(); d = (dx + dy) * 60; }
            adj.ease(Math.max(adj.lower, Math.min(adj.upper - adj.page_size, adj.value + d)), {duration: 180, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
            return Clutter.EVENT_STOP;
        });
        this.actor.add_child(chipScroll);

        this._grid = new St.BoxLayout({...VBOX, style: 'spacing: 6px;'});
        this._scroll = new St.ScrollView({x_expand: true, y_expand: true, hscrollbar_policy: St.PolicyType.NEVER, vscrollbar_policy: St.PolicyType.AUTOMATIC, overlay_scrollbars: true});
        if (this._scroll.set_child) this._scroll.set_child(this._grid); else this._scroll.add_actor(this._grid);
        this.actor.add_child(this._scroll);
        this.actor.add_child(this._footer());

        Main.layoutManager.uiGroup.add_child(this._backdrop);
        Main.layoutManager.uiGroup.add_child(this.actor);
    }

    // "Today" strip at the top of the launcher: weather, what's next in your calendar, your tasks — tap to open
    _today() {
        const read = p => { try { return JSON.parse(new TextDecoder().decode(GLib.file_get_contents(p)[1])); } catch (_e) { return null; } };
        const cfg = GLib.get_user_config_dir(), now = new Date(), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const box = new St.BoxLayout({style_class: 'qos-today', x_expand: true});
        const card = (icon, big, small, cmd) => {
            const b = new St.Button({style_class: 'qos-today-card', x_expand: true, can_focus: true});
            const v = new St.BoxLayout({...VBOX}); const h = new St.BoxLayout({style: 'spacing: 8px;'});
            h.add_child(new St.Icon({icon_name: icon, icon_size: 18, style_class: 'qos-today-icon'})); h.add_child(new St.Label({text: big, style_class: 'qos-today-big'}));
            v.add_child(h); v.add_child(new St.Label({text: small, style_class: 'qos-today-small'})); b.set_child(v);
            b.connect('clicked', () => { spawn(cmd); this.close(); }); box.add_child(b);
        };
        const w = read(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']));
        const cur = w?.current_condition?.[0];
        card('weather-few-clouds-symbolic', cur ? `${cur.temp_C}°` : now.toLocaleDateString([], {weekday: 'long'}),
             cur ? cur.weatherDesc?.[0]?.value?.trim() ?? '' : now.toLocaleDateString([], {day: 'numeric', month: 'long'}), ['qos-weather']);
        const cal = read(GLib.build_filenamev([cfg, 'qos', 'calendar.json']));
        const today = iso(now), mins = now.getHours() * 60 + now.getMinutes();
        const occurs = e => {
            const s = new Date(e.date + 'T00:00:00'); const d0 = new Date(today + 'T00:00:00');
            if (d0 < s) return false;
            const r = e.repeat ?? 'none';
            return r === 'none' ? e.date === today : r === 'weekly' ? Math.round((d0 - s) / 86400000) % 7 === 0
                : r === 'monthly' ? s.getDate() === d0.getDate() : r === 'yearly' ? s.getDate() === d0.getDate() && s.getMonth() === d0.getMonth() : false;
        };
        const evs = (cal?.events ?? []).filter(occurs).filter(e => e.allday || (+e.time.slice(0, 2) * 60 + +e.time.slice(3)) >= mins)
            .sort((a, b) => (a.allday ? '' : a.time).localeCompare(b.allday ? '' : b.time));
        card('x-office-calendar-symbolic', evs.length ? (evs[0].allday ? 'Today' : evs[0].time) : 'Free', evs.length ? evs[0].title : 'Nothing else today', ['qos-calendar']);
        const tk = read(GLib.build_filenamev([cfg, 'qos', 'tasks.json']));
        const due = (tk?.tasks ?? []).filter(t => !t.done && t.due && t.due <= today);
        card('object-select-symbolic', `${due.length}`, due.length === 1 ? 'task for today' : 'tasks for today', ['qos-tasks']);
        return box;
    }

    // bottom strip: you (avatar + name) on the left, Files / QOS Settings / Power on the right
    _footer() {
        const foot = new St.BoxLayout({style_class: 'qos-launcher-foot', x_expand: true});
        this._avatar = new St.Bin({style_class: 'qos-foot-avatar', y_align: Clutter.ActorAlign.CENTER});
        foot.add_child(this._avatar);
        const who = new St.BoxLayout({...VBOX, y_align: Clutter.ActorAlign.CENTER, x_expand: true});
        const real = GLib.get_real_name();
        who.add_child(new St.Label({style_class: 'qos-foot-name', text: real && real !== 'Unknown' ? real : GLib.get_user_name()}));
        who.add_child(new St.Label({style_class: 'qos-foot-host', text: GLib.get_host_name()}));
        foot.add_child(who);
        const btn = (icon, tip, fn) => {
            const b = new St.Button({style_class: 'qos-foot-btn', can_focus: true, reactive: true, accessible_name: tip,
                child: new St.Icon({icon_name: icon, icon_size: 16})});
            b.connect('clicked', () => { this.close(); fn(); });
            b.set_pivot_point(0.5, 0.5);
            b.connect('notify::hover', () => b.ease({scale_x: b.hover ? 1.08 : 1, scale_y: b.hover ? 1.08 : 1, duration: 160, mode: Clutter.AnimationMode.EASE_OUT_BACK}));
            foot.add_child(b);
        };
        const run = (...argv) => { try { Gio.Subprocess.new(argv, Gio.SubprocessFlags.NONE); } catch (e) { logError(e); } };
        btn('system-file-manager-symbolic', 'Files', () => {
            const a = Shell.AppSystem.get_default().lookup_app('org.gnome.Nautilus.desktop');
            if (a) a.activate(); else run('xdg-open', GLib.get_home_dir());
        });
        btn('emblem-system-symbolic', 'QOS Settings', () => run('qos-appearance'));
        btn('system-shutdown-symbolic', 'Power', () => run('gnome-session-quit', '--power-off'));
        return foot;
    }

    _face() {
        const user = GLib.get_user_name();
        for (const p of [GLib.get_home_dir() + '/.face', `/var/lib/AccountsService/icons/${user}`]) {
            if (GLib.file_test(p, GLib.FileTest.EXISTS)) {
                this._avatar.set_child(null);
                this._avatar.style = `background-image: url("file://${p}"); background-size: cover;`;
                return;
            }
        }
        this._avatar.style = null;
        this._avatar.set_child(new St.Label({text: (GLib.get_real_name() || user).trim().charAt(0).toUpperCase(), style_class: 'qos-foot-initial',
            x_align: Clutter.ActorAlign.CENTER, y_align: Clutter.ActorAlign.CENTER}));
    }

    _apps() {
        const sys = Shell.AppSystem.get_default();
        const seen = new Set();
        return sys.get_installed().filter(i => i.should_show()).map(i => sys.lookup_app(i.get_id())).filter(a => {
            if (!a || seen.has(a.get_id())) return false;
            seen.add(a.get_id()); return true;
        }).sort((a, b) => a.get_name().localeCompare(b.get_name()));
    }

    _fill() {
        this._grid.destroy_all_children();
        const q = this._entry.get_text().trim().toLowerCase();
        const cats = CATS[this._cat][1];
        this._shown = this._apps().filter(a => {
            const info = a.get_app_info();
            if (q) {
                const hay = [a.get_name(), info?.get_description?.() ?? '', (info?.get_keywords?.() ?? []).join(' '), a.get_id()].join(' ').toLowerCase();
                return hay.includes(q);
            }
            if (!cats) return true;
            const c = (info?.get_categories?.() ?? '').split(';');
            return cats.some(x => c.includes(x));
        });
        this._quick(this._entry.get_text().trim(), !this._shown.length);
        if (q.length >= 2) this._files(q);
        if (!this._shown.length) {
            if (!q) this._grid.add_child(new St.Label({style_class: 'qos-launcher-empty', text: 'Nothing here yet', x_align: Clutter.ActorAlign.CENTER}));
            return;
        }
        let row = null;
        const animate = this._ripple; this._ripple = false;
        if (!q && this._cat === 0) {
            try { this._grid.add_child(this._today()); } catch (e) { logError(e, 'QOS today strip'); }
            const recent = Shell.AppUsage.get_default().get_most_used().filter(a => a && this._shown.includes(a)).slice(0, COLS);
            if (recent.length) {
                this._grid.add_child(new St.Label({style_class: 'qos-launcher-section', text: 'Recent'}));
                const r = new St.BoxLayout({style_class: 'qos-launcher-row'});
                recent.forEach((app, i) => r.add_child(this._tile(app, animate ? i : -1)));
                this._grid.add_child(r);
                this._grid.add_child(new St.Label({style_class: 'qos-launcher-section', text: 'All apps'}));
            }
        }
        this._shown.forEach((app, i) => {
            if (i % COLS === 0) { row = new St.BoxLayout({style_class: 'qos-launcher-row'}); this._grid.add_child(row); }
            row.add_child(this._tile(app, animate ? i + COLS : -1));
        });
    }

    // Quick answers: type a sum and get the result (click copies it), or search the web when no app matches
    _quick(raw, noApps) {
        const row = (icon, title, sub, cb, accent = false) => {
            const box = new St.BoxLayout({style: 'spacing: 12px;', x_expand: true, x_align: Clutter.ActorAlign.START});
            box.add_child(new St.Icon({icon_name: icon, icon_size: 26, style_class: accent ? 'qos-quick-icon accent' : 'qos-quick-icon'}));
            const col = new St.BoxLayout({...VBOX, y_align: Clutter.ActorAlign.CENTER});
            col.add_child(new St.Label({style_class: accent ? 'qos-quick-title big' : 'qos-quick-title', text: title}));
            if (sub) col.add_child(new St.Label({style_class: 'qos-file-dir', text: sub}));
            box.add_child(col);
            const b = new St.Button({style_class: 'qos-file qos-quick', child: box, can_focus: true, reactive: true, x_expand: true});
            b.connect('clicked', cb);
            b.opacity = 0; b.translation_y = -6;
            this._grid.add_child(b);
            b.ease({opacity: 255, translation_y: 0, duration: 240, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        };
        const v = calc(raw);
        if (v !== null) {
            const txt = Number.isInteger(v) ? String(v) : String(Math.round(v * 1e10) / 1e10);
            row('accessories-calculator-symbolic', `= ${txt}`, 'Click to copy', () => {
                St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, txt);
                Main.notify('Copied', txt); this.close();
            }, true);
        }
        const low = raw.toLowerCase();
        // emoji: ":fire" or "emoji fire"
        const em = /^(?::|emoji\s+)(\S*)$/.exec(low);
        if (em) {
            const hits = EMOJI.filter(([n]) => n.includes(em[1])).slice(0, 8);
            if (hits.length) {
                const bar = new St.BoxLayout({style_class: 'qos-emoji-row'});
                for (const [n, e] of hits) {
                    const b = new St.Button({style_class: 'qos-emoji', label: e, can_focus: true, reactive: true});
                    b.tooltip_text = n;
                    b.connect('clicked', () => { St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, e); Main.notify('Copied', `${e}  ${n}`); this.close(); });
                    bar.add_child(b);
                }
                this._grid.add_child(bar);
                bar.opacity = 0; bar.ease({opacity: 255, duration: 200, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
                return;
            }
        }
        // timer: "timer 10m tea", "5 min timer"
        const tm = /^(?:timer\s+(\d+)\s*(s|sec|m|min|h|hr)?\b\s*(.*)|(\d+)\s*(s|sec|m|min|h|hr)\s+timer\s*(.*))$/.exec(low);
        let answered = false;
        if (tm) {
            answered = true;
            const n = tm[1] ?? tm[4], u = (tm[2] ?? tm[5] ?? 'm')[0], label = (tm[3] ?? tm[6] ?? '').trim();
            row('alarm-symbolic', `Start a ${n}${u} timer${label ? ' · ' + label : ''}`, 'A notification tells you when it is done', () => {
                spawn(['qos', 'timer', `${n}${u}`, ...(label ? [label] : [])]); this.close();
            }, true);
        }
        // quick note: "note buy milk" → straight into QOS Notes
        const nt = /^note[:\s]+(.+)$/i.exec(raw);
        if (nt) {
            answered = true;
            row('qos-notes', `Add a note: "${nt[1]}"`, 'Saved in Notes', () => { spawn(['qos-notes', '--add', nt[1]]); this.close(); Main.notify('Note saved', nt[1]); }, true);
        }
        // quick task: "todo call mum tomorrow 5pm" / "task pay rent friday" → QOS Tasks (it understands the date and time)
        const tk = /^(?:todo|task|to-do)[:\s]+(.+)$/i.exec(raw);
        if (tk) {
            answered = true;
            row('qos-tasks', `Add a task: "${tk[1]}"`, 'Saved in QOS Tasks — dates like “tomorrow 5pm” work', () => { spawn(['qos-tasks', '--add', tk[1]]); this.close(); Main.notify('Task added', tk[1]); }, true);
        }
        // reminder: "remind me in 20m to call mum", "remind 1h stretch"
        const rm = /^remind(?:\s+me)?\s+(?:in\s+)?(\d+)\s*(s|sec|m|min|h|hr)\b\s*(?:to\s+)?(.*)$/i.exec(raw);
        if (rm) {
            answered = true;
            const u = rm[2][0].toLowerCase(), what = rm[3].trim() || 'Reminder';
            row('alarm-symbolic', `Remind me in ${rm[1]}${u}: ${what}`, 'A notification pops up, even with every app closed', () => {
                spawn(['systemd-run', '--user', '--quiet', `--on-active=${rm[1]}${u}`, 'notify-send', '-a', 'Reminder', '-u', 'critical', '-i', 'alarm-symbolic', what]);
                Main.notify('Reminder set', `${what} · in ${rm[1]}${u}`); this.close();
            }, true);
        }
        // open a folder or a website directly: "~/Downloads", "/etc", "github.com"
        if (/^(~|\/)/.test(raw)) {
            const path = raw.replace(/^~/, GLib.get_home_dir());
            if (GLib.file_test(path, GLib.FileTest.EXISTS)) {
                answered = true;
                row('folder-symbolic', `Open ${raw}`, 'In Files', () => { this.close(); spawn(['qos-files', path]); }, true);
            }
        } else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(raw) && !/^\d+(\.\d+)*$/.test(raw)) {
            answered = true;
            row('web-browser-symbolic', `Go to ${raw}`, 'Opens in your browser', () => {
                this.close();
                try { Gio.AppInfo.launch_default_for_uri((/^https?:/.test(raw) ? '' : 'https://') + raw, global.create_app_launch_context(0, -1)); } catch (e) { logError(e); }
            }, true);
        }
        // clipboard history: "clip" (or Super+V) lists the last 30 things you copied; click one to copy it again. Kept in memory only.
        if (low === 'clip' || low === 'clipboard' || low.startsWith('clip ')) {
            answered = true;
            const f = low.startsWith('clip ') ? low.slice(5).trim() : '';
            const hist = (this._clipHist ?? []).filter(t => !f || t.toLowerCase().includes(f));
            if (!hist.length) row('edit-paste-symbolic', 'Nothing copied yet', 'Copy text anywhere (Ctrl+C) and it shows up here', () => {});
            hist.slice(0, 30).forEach((txt, i) => {
                const one = txt.replace(/\s+/g, ' ').trim(), short = one.length > 70 ? one.slice(0, 70) + '…' : one;
                row(i === 0 ? 'edit-paste-symbolic' : 'edit-copy-symbolic', short || '(spaces)', i === 0 ? 'On your clipboard now' : 'Click to copy again', () => {
                    St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, txt); this.close();
                    Main.osdWindowManager?.show?.(-1, Gio.ThemedIcon.new('edit-copy-symbolic'), 'Copied', null);
                }, i === 0);
            });
            if (hist.length) row('edit-clear-all-symbolic', 'Clear clipboard history', '', () => { this._clipHist = []; this._update?.(); this.close(); });
        }
        // everyday answers (QOS 3.5)
        const copyRow = (icon, text, sub) => row(icon, text, sub ?? 'Click to copy', () => { St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, text); this.close(); }, true);
        const sh = cmd => { try { const [, o] = GLib.spawn_command_line_sync(cmd); return new TextDecoder().decode(o).trim(); } catch (_e) { return ''; } };
        let m_;
        if ((m_ = /^(?:password|pw|pass)(?:\s+(\d{1,2}))?$/.exec(low))) {   // a strong password, made on this PC
            answered = true;
            const n = Math.min(64, Math.max(8, +(m_[1] || 20))), set = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?-_';
            const bytes = Array.from({length: n}, () => GLib.random_int_range(0, set.length));
            copyRow('dialog-password-symbolic', bytes.map(i => set[i]).join(''), `${n} characters · click to copy · type "pw 32" for longer`);
        }
        if (/^(coin|flip|flip a coin|heads or tails)$/.test(low)) { answered = true; row('emblem-default-symbolic', Math.random() < 0.5 ? 'Heads' : 'Tails', 'Type again to flip again', () => {}, true); }
        if ((m_ = /^(?:dice|roll)(?:\s+d?(\d{1,3}))?$/.exec(low))) { answered = true; const sides = +(m_[1] || 6); row('applications-games-symbolic', `🎲 ${1 + Math.floor(Math.random() * sides)}`, `Rolled a ${sides}-sided die`, () => {}, true); }
        if ((m_ = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(raw.trim())) && raw.trim().startsWith('#')) {   // colour code → rgb / hsl
            answered = true;
            let h = m_[1]; if (h.length === 3) h = [...h].map(c => c + c).join('');
            const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, L = (mx + mn) / 2;
            let H = 0, S = 0; const d = mx - mn;
            if (d) { S = d / (1 - Math.abs(2 * L - 1)); const R = r / 255, G = g / 255, B = b / 255; H = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; H = Math.round(H * 60 + 360) % 360; }
            copyRow('preferences-color-symbolic', `rgb(${r}, ${g}, ${b})`, `#${h.toUpperCase()} · hsl(${H}, ${Math.round(S * 100)}%, ${Math.round(L * 100)}%) · click to copy`);
        }
        // date maths: "in 30 days", "100 days ago", "days until 25 dec"
        const MON = {jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11};
        const fmtD = d => d.toLocaleDateString(undefined, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
        if ((m_ = /^in\s+(\d+)\s*(day|days|week|weeks|month|months)$/.exec(low)) || (m_ = /^(\d+)\s*(day|days|week|weeks|month|months)\s+ago$/.exec(low))) {
            answered = true;
            const ago = low.endsWith('ago'), n = +m_[1] * (ago ? -1 : 1), d = new Date();
            if (m_[2].startsWith('month')) d.setMonth(d.getMonth() + n); else d.setDate(d.getDate() + n * (m_[2].startsWith('week') ? 7 : 1));
            copyRow('x-office-calendar-symbolic', fmtD(d), `${raw.trim()} · click to copy`);
        }
        if ((m_ = /^(?:days?\s+(?:until|till|to)|how long until)\s+(\d{1,2})\s*([a-z]{3})[a-z]*\.?(?:\s+(\d{4}))?$/.exec(low)) ||
            (m_ = /^(?:days?\s+(?:until|till|to)|how long until)\s+([a-z]{3})[a-z]*\.?\s+(\d{1,2})(?:\s+(\d{4}))?$/.exec(low))) {
            const day = isNaN(+m_[1]) ? +m_[2] : +m_[1], mon = MON[isNaN(+m_[1]) ? m_[1] : m_[2]];
            if (mon !== undefined) {
                answered = true;
                const now = new Date(); now.setHours(0, 0, 0, 0);
                let t = new Date(m_[3] ? +m_[3] : now.getFullYear(), mon, day); if (!m_[3] && t < now) t.setFullYear(t.getFullYear() + 1);
                const n = Math.round((t - now) / 864e5);
                row('x-office-calendar-symbolic', n === 0 ? 'Today!' : `${Math.abs(n)} day${Math.abs(n) === 1 ? '' : 's'} ${n < 0 ? 'ago' : ''}`.trim(), fmtD(t), () => {}, true);
            }
        }
        // world time: "time in tokyo"
        const CITIES = {london: 'Europe/London', paris: 'Europe/Paris', berlin: 'Europe/Berlin', madrid: 'Europe/Madrid', rome: 'Europe/Rome', istanbul: 'Europe/Istanbul',
            moscow: 'Europe/Moscow', amman: 'Asia/Amman', dubai: 'Asia/Dubai', riyadh: 'Asia/Riyadh', doha: 'Asia/Qatar', cairo: 'Africa/Cairo', beirut: 'Asia/Beirut',
            baghdad: 'Asia/Baghdad', jerusalem: 'Asia/Jerusalem', damascus: 'Asia/Damascus', kuwait: 'Asia/Kuwait', tehran: 'Asia/Tehran', karachi: 'Asia/Karachi',
            delhi: 'Asia/Kolkata', mumbai: 'Asia/Kolkata', dhaka: 'Asia/Dhaka', bangkok: 'Asia/Bangkok', jakarta: 'Asia/Jakarta', singapore: 'Asia/Singapore',
            'hong kong': 'Asia/Hong_Kong', beijing: 'Asia/Shanghai', shanghai: 'Asia/Shanghai', seoul: 'Asia/Seoul', tokyo: 'Asia/Tokyo', sydney: 'Australia/Sydney',
            melbourne: 'Australia/Melbourne', auckland: 'Pacific/Auckland', 'new york': 'America/New_York', nyc: 'America/New_York', toronto: 'America/Toronto',
            chicago: 'America/Chicago', denver: 'America/Denver', 'los angeles': 'America/Los_Angeles', la: 'America/Los_Angeles', 'san francisco': 'America/Los_Angeles',
            'mexico city': 'America/Mexico_City', 'sao paulo': 'America/Sao_Paulo', 'buenos aires': 'America/Argentina/Buenos_Aires', lagos: 'Africa/Lagos',
            nairobi: 'Africa/Nairobi', johannesburg: 'Africa/Johannesburg', casablanca: 'Africa/Casablanca', amsterdam: 'Europe/Amsterdam', athens: 'Europe/Athens'};
        if ((m_ = /^(?:time\s+in|what time is it in|time)\s+(.+)$/.exec(low)) && CITIES[m_[1].trim()]) {
            answered = true;
            const tz = GLib.TimeZone.new_identifier(CITIES[m_[1].trim()]) ?? GLib.TimeZone.new(CITIES[m_[1].trim()]);
            const there = GLib.DateTime.new_now(tz), here = GLib.DateTime.new_now_local(), diff = Math.round((there.get_utc_offset() - here.get_utc_offset()) / 1.8e9) / 2;
            row('preferences-system-time-symbolic', there.format('%H:%M · %A'), `${m_[1].trim().replace(/\b\w/g, c => c.toUpperCase())} · ${diff === 0 ? 'same time as you' : `${Math.abs(diff)} h ${diff > 0 ? 'ahead' : 'behind'}`}`, () => {}, true);
        }
        // Wi-Fi password of the network you're on (to tell a friend)
        if (/^(wifi|wi-fi)\s*(password|pass|pw)$/.test(low)) {
            answered = true;
            const ssid = sh('nmcli -t -g GENERAL.CONNECTION device show') .split('\n').find(l => l && l !== 'lo' && !l.startsWith('Wired')) ?? '';
            const psk = ssid ? sh(`nmcli -s -g 802-11-wireless-security.psk connection show ${GLib.shell_quote(ssid)}`) : '';
            if (psk) copyRow('network-wireless-symbolic', psk, `${ssid} · click to copy`);
            else row('network-wireless-offline-symbolic', ssid ? 'No saved password' : 'Not on Wi-Fi', ssid || 'Connect to a Wi-Fi network first', () => {}, true);
        }
        // volume / brightness: "vol 40", "mute", "bright 70"
        if ((m_ = /^(?:vol|volume|sound)\s+(\d{1,3})%?$/.exec(low))) {
            answered = true; const v = Math.min(150, +m_[1]);
            row('audio-volume-high-symbolic', `Set volume to ${v}%`, 'Press Enter or click', () => { spawn(['wpctl', 'set-volume', '-l', '1.5', '@DEFAULT_AUDIO_SINK@', `${v}%`]); spawn(['wpctl', 'set-mute', '@DEFAULT_AUDIO_SINK@', '0']); this.close(); }, true);
        }
        if (/^(mute|unmute)$/.test(low)) { answered = true; row(low === 'mute' ? 'audio-volume-muted-symbolic' : 'audio-volume-high-symbolic', low === 'mute' ? 'Mute sound' : 'Unmute sound', '', () => { spawn(['wpctl', 'set-mute', '@DEFAULT_AUDIO_SINK@', low === 'mute' ? '1' : '0']); this.close(); }, true); }
        if ((m_ = /^(?:bright|brightness|screen)\s+(\d{1,3})%?$/.exec(low))) {
            answered = true; const v = Math.max(5, Math.min(100, +m_[1]));
            row('display-brightness-symbolic', `Set brightness to ${v}%`, 'Press Enter or click', () => {
                spawn(['gdbus', 'call', '--session', '--dest', 'org.gnome.SettingsDaemon.Power', '--object-path', '/org/gnome/SettingsDaemon/Power',
                    '--method', 'org.freedesktop.DBus.Properties.Set', 'org.gnome.SettingsDaemon.Power.Screen', 'Brightness', `<int32 ${v}>`]);
                spawn(['brightnessctl', 'set', `${v}%`]); this.close();
            }, true);
        }
        // keep awake: the screen won't dim or lock until you turn it off again
        if (/^(keep awake|awake|caffeine|stay awake|no sleep)$/.test(low)) {
            answered = true;
            const st = new Gio.Settings({schema_id: 'org.gnome.desktop.session'}), on = st.get_uint('idle-delay') === 0;
            row('preferences-desktop-screensaver-symbolic', on ? 'Turn Keep awake off' : 'Keep awake', on ? 'The screen will dim and lock as usual again' : 'The screen won\'t dim, sleep or lock until you turn this off', () => {
                if (on) { st.set_uint('idle-delay', this._awakeOld || 300); this._awakeOld = undefined; Main.notify('Keep awake is off', 'Your screen dims and locks as usual.'); }
                else { this._awakeOld = st.get_uint('idle-delay'); st.set_uint('idle-delay', 0); Main.notify('Keep awake is on', 'Type "awake" again to turn it off.'); }
                this.close();
            }, true);
        }
        if ((m_ = /^(?:random|rand|pick a number)(?:\s+(\d+)\s*(?:-|to|\s)\s*(\d+))?$/.exec(low))) {
            answered = true; const a = +(m_[1] ?? 1), b = +(m_[2] ?? 100), lo = Math.min(a, b), hi = Math.max(a, b);
            copyRow('view-refresh-symbolic', String(lo + Math.floor(Math.random() * (hi - lo + 1))), `Random number from ${lo} to ${hi} · type "random 1 6"`);
        }
        if (/^(week|week number|what week)\??$/.test(low)) {
            answered = true; const n = GLib.DateTime.new_now_local();
            row('x-office-calendar-symbolic', `Week ${n.get_week_of_year()}`, n.format('%A %e %B %Y'), () => {}, true);
        }
        if (/^(sunrise|sunset|sun|when is sunset|when is sunrise)\??$/.test(low)) {
            answered = true;
            try {
                const w = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_cache_dir(), 'qos-weather.json']))[1]));
                const a = w.weather[0].astronomy[0];
                row('weather-clear-symbolic', `Sunrise ${a.sunrise} · Sunset ${a.sunset}`, `Today in ${w.nearest_area?.[0]?.areaName?.[0]?.value ?? 'your city'}`, () => { this.close(); spawn(['qos-weather']); }, true);
            } catch (_e) { row('weather-clear-symbolic', 'Open Weather once first', 'It learns your city and sun times', () => { this.close(); spawn(['qos-weather']); }, true); }
        }
        // 3.6: money, text and dev helpers
        if ((m_ = /^split\s+([\d.]+)\s+(?:by\s+|between\s+|\/\s*)?(\d+)(?:\s*people)?$/.exec(low))) {
            answered = true; const each = (+m_[1] / +m_[2]).toFixed(2);
            copyRow('system-users-symbolic', each, `${m_[1]} split between ${m_[2]} people · click to copy`);
        }
        if ((m_ = /^tip\s+(\d+(?:\.\d+)?)%?\s+(?:on\s+|of\s+)?([\d.]+)$/.exec(low))) {
            answered = true; const tip = +m_[2] * +m_[1] / 100;
            copyRow('emblem-money-symbolic', (+m_[2] + tip).toFixed(2), `Tip ${tip.toFixed(2)} (${m_[1]}%) · total, click to copy`);
        }
        if ((m_ = /^age\s+(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(low))) {
            answered = true; const b = new Date(+m_[1], +m_[2] - 1, +m_[3]), n = new Date();
            let y = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) y--;
            const next = new Date(n.getFullYear() + (n > new Date(n.getFullYear(), b.getMonth(), b.getDate()) ? 1 : 0), b.getMonth(), b.getDate());
            row('avatar-default-symbolic', `${y} years old`, `Next birthday in ${Math.ceil((next - n) / 864e5)} days`, () => {}, true);
        }
        if ((m_ = /^(?:words|count)\s+([\s\S]+)$/i.exec(raw.trim()))) {
            answered = true; const t = m_[1].trim();
            row('accessories-text-editor-symbolic', `${t.split(/\s+/).filter(Boolean).length} words · ${t.length} characters`, `${t.replace(/\s/g, '').length} without spaces`, () => {}, true);
        }
        if ((m_ = /^(upper|lower|title)\s+([\s\S]+)$/i.exec(raw.trim()))) {
            answered = true; const t = m_[2], k = m_[1].toLowerCase();
            copyRow('format-text-bold-symbolic', k === 'upper' ? t.toUpperCase() : k === 'lower' ? t.toLowerCase() : t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()));
        }
        if ((m_ = /^(base64|b64|unbase64|decode64)\s+(.+)$/i.exec(raw.trim()))) {
            answered = true; let out = '';
            try { out = /^(un|de)/i.test(m_[1]) ? new TextDecoder().decode(GLib.base64_decode(m_[2])) : GLib.base64_encode(new TextEncoder().encode(m_[2])); } catch (_e) { out = 'Not valid base64'; }
            copyRow('dialog-password-symbolic', out);
        }
        if (/^(uuid|guid)$/.test(low)) { answered = true; copyRow('dialog-password-symbolic', GLib.uuid_string_random()); }
        if (/^(epoch|timestamp|unix time|now unix)$/.test(low)) { answered = true; copyRow('preferences-system-time-symbolic', String(Math.floor(Date.now() / 1000)), 'Unix time now · click to copy'); }
        if ((m_ = /^(?:ts|epoch|timestamp)\s+(\d{9,13})$/.exec(low))) {
            answered = true; const d = new Date(m_[1].length > 10 ? +m_[1] : +m_[1] * 1000);
            copyRow('preferences-system-time-symbolic', d.toLocaleString(), `Unix ${m_[1]} · your time`);
        }
        // "recent": the files you opened or saved last (any app)
        if (/^(recent|recent files|last files|what did i save)$/.test(low)) {
            answered = true;
            try {
                const x = new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_data_dir(), 'recently-used.xbel']))[1]);
                const items = [...x.matchAll(/<bookmark href="(file:[^"]+)"[^>]*modified="([^"]+)"/g)].map(m => [m[1], m[2]]).sort((a, b) => b[1].localeCompare(a[1]));
                let n = 0;
                for (const [uri] of items) {
                    const f = Gio.File.new_for_uri(uri); if (!f.query_exists(null)) continue;
                    const path = f.get_path(); if (!path) continue;
                    row('document-open-recent-symbolic', GLib.path_get_basename(path), GLib.path_get_dirname(path).replace(GLib.get_home_dir(), '~'), () => { this.close(); Gio.AppInfo.launch_default_for_uri(uri, null); });
                    if (++n >= 6) break;
                }
                if (!n) row('document-open-recent-symbolic', 'No recent files yet', '', () => {}, true);
            } catch (_e) { row('document-open-recent-symbolic', 'No recent files yet', '', () => {}, true); }
        }
        // "install spotify" / "get discord": find it in QOS Store
        if ((m_ = /^(?:install|get|download)\s+(.{2,40})$/i.exec(raw.trim())) && !/^(update|qos)$/i.test(m_[1])) {
            answered = true;
            row('qos-store', `Get “${m_[1]}” from QOS Store`, 'Free apps — installs with one tap', () => { this.close(); spawn(['qos-store', m_[1]]); }, true);
        }
        // "qr <link or text>": a QR code to scan with your phone's camera (needs qrencode)
        if ((m_ = /^qr\s+(.+)$/i.exec(raw.trim())) && GLib.find_program_in_path('qrencode')) {
            answered = true;
            const out = GLib.build_filenamev([GLib.get_user_runtime_dir(), `qos-qr-${GLib.compute_checksum_for_string(GLib.ChecksumType.MD5, m_[1], -1).slice(0, 8)}.png`]);
            if (!GLib.file_test(out, GLib.FileTest.EXISTS)) { try { GLib.spawn_sync(null, ['qrencode', '-o', out, '-s', '8', '-m', '2', m_[1]], null, GLib.SpawnFlags.SEARCH_PATH, null); } catch (_e) {} }
            const box = new St.BoxLayout({style: 'spacing: 16px;', x_expand: true});
            box.add_child(new St.Icon({gicon: Gio.FileIcon.new(Gio.File.new_for_path(out)), icon_size: 180, style: 'background-color: white; border-radius: 14px; padding: 6px;'}));
            const col = new St.BoxLayout({...VBOX, y_align: Clutter.ActorAlign.CENTER});
            col.add_child(new St.Label({style_class: 'qos-quick-title big', text: 'Scan with your phone'}));
            col.add_child(new St.Label({style_class: 'qos-file-dir', text: m_[1].length > 60 ? m_[1].slice(0, 60) + '…' : m_[1]}));
            box.add_child(col);
            this._grid.add_child(new St.Bin({style_class: 'qos-file qos-quick', child: box, x_expand: true}));
        }
        if (/^(online|internet|am i online|connection)\??$/.test(low)) {
            answered = true;
            const nm = Gio.NetworkMonitor.get_default(), ok = nm.get_network_available() && nm.get_connectivity() === Gio.NetworkConnectivity.FULL;
            row(ok ? 'network-transmit-receive-symbolic' : 'network-error-symbolic', ok ? 'You\'re online' : nm.get_network_available() ? 'Connected, but no internet' : 'Offline',
                ok ? (nm.get_network_metered() ? 'On a metered connection — big updates wait' : 'Internet works') : 'Click for network settings', () => { this.close(); spawn(['gnome-control-center', 'wifi']); }, true);
        }
        // system answers: battery, ip, uptime, disk, memory, "quit <app>" (force quit)
        const rd = f => { try { return new TextDecoder().decode(GLib.file_get_contents(f)[1]).trim(); } catch (_e) { return ''; } };
        if (/^(battery|bat|charge)$/.test(low)) {
            answered = true;
            const b = ['BAT0', 'BAT1', 'BATT'].map(x => `/sys/class/power_supply/${x}`).find(x => GLib.file_test(x, GLib.FileTest.EXISTS));
            if (b) {
                const cap = rd(`${b}/capacity`), st = rd(`${b}/status`), full = +(rd(`${b}/energy_full`) || rd(`${b}/charge_full`)), des = +(rd(`${b}/energy_full_design`) || rd(`${b}/charge_full_design`));
                row('battery-good-symbolic', `${cap}% · ${st}`, des ? `Battery health ${Math.round(full / des * 100)}% · click for more` : 'Click for more', () => { this.close(); spawn(['qos-appearance', '--power']); }, true);
            } else row('ac-adapter-symbolic', 'No battery', 'This PC runs on mains power', () => {}, true);
        }
        if (/^(ip|my ip|ip address)$/.test(low)) {
            answered = true;
            let ip = '';
            try { const [, out] = GLib.spawn_command_line_sync('hostname -I'); ip = new TextDecoder().decode(out).trim().split(/\s+/)[0] ?? ''; } catch (_e) {}
            row('network-wired-symbolic', ip || 'Not connected', 'Your address on this network · click to copy', () => { St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, ip); this.close(); }, true);
        }
        if (/^(uptime|on since)$/.test(low)) {
            answered = true;
            const up = Math.floor(+(rd('/proc/uptime').split(' ')[0] || 0) / 60);
            row('preferences-system-time-symbolic', `On for ${up >= 1440 ? Math.floor(up / 1440) + ' d ' : ''}${Math.floor(up % 1440 / 60)} h ${up % 60} min`, 'Since you last started the PC', () => {}, true);
        }
        if (/^(disk|storage|space left)$/.test(low)) {
            answered = true;
            try {
                const i = Gio.File.new_for_path('/').query_filesystem_info('filesystem::free,filesystem::size', null);
                const gb = n => (n / 1e9).toFixed(n > 1e11 ? 0 : 1) + ' GB';
                row('drive-harddisk-symbolic', `${gb(i.get_attribute_uint64('filesystem::free'))} free`, `of ${gb(i.get_attribute_uint64('filesystem::size'))} · click to clean up`, () => { this.close(); spawn(['qos-appearance', '--storage']); }, true);
            } catch (_e) {}
        }
        if (/^(ram|memory)$/.test(low)) {
            answered = true;
            const m = Object.fromEntries(rd('/proc/meminfo').split('\n').map(l => { const [k, v] = l.split(':'); return [k, parseInt(v)]; }));
            const used = (m.MemTotal - m.MemAvailable) / 1048576, tot = m.MemTotal / 1048576;
            row('drive-multidisk-symbolic', `${used.toFixed(1)} GB used of ${tot.toFixed(1)} GB`, 'Memory right now', () => {}, true);
        }
        const kq = /^(quit|kill|close|force quit)\s+(.+)$/.exec(low);
        if (kq) {
            const hits = Shell.AppSystem.get_default().get_running().filter(a => a.get_name().toLowerCase().includes(kq[2].trim()));
            for (const a of hits.slice(0, 4)) {
                answered = true;
                row('process-stop-symbolic', `Quit ${a.get_name()}`, 'Closes all its windows (stuck apps too)', () => {
                    this.close(); a.request_quit();
                    GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 3, () => { for (const p of a.get_pids()) try { GLib.spawn_command_line_async(`kill -9 ${p}`); } catch (_e) {} return GLib.SOURCE_REMOVE; });
                }, true);
            }
        }
        // "screen time" → today's total and top apps
        if (/^screen\s*time|^usage$/.test(low)) {
            answered = true;
            try {
                const all = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_data_dir(), 'qos', 'screentime.json']))[1]));
                const d = all[GLib.DateTime.new_now_local().format('%Y-%m-%d')] ?? {total: 0, apps: {}};
                const hm = m => m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
                const top = Object.entries(d.apps).sort((a, b) => b[1] - a[1]).slice(0, 3)
                    .map(([k, m]) => `${Shell.AppSystem.get_default().lookup_app(k + '.desktop')?.get_name() ?? k} ${hm(m)}`).join(' · ');
                row('qos-timer-symbolic', `${hm(d.total)} today`, top || 'Nothing yet', () => { this.close(); spawn(['qos-appearance', '--screentime']); }, true);
            } catch (_e) { row('qos-timer-symbolic', 'Screen Time', 'Starts counting from now', () => { this.close(); spawn(['qos-appearance', '--screentime']); }, true); }
        }
        // spaces: "work", "space gaming" → switch the whole PC into that mode
        try {
            const sp = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'spaces.json']))[1]));
            const q = low.replace(/^space\s+/, '');
            for (const x of sp) {
                if (q.length >= 3 && x.name.toLowerCase().startsWith(q) || (low.startsWith('space') && !q.trim()) )
                    row('view-grid-symbolic', `${x.name} space`, `${(x.apps ?? []).length} apps${x.dnd ? ' · Do not Disturb' : ''} — switch now`, () => {
                        this.close(); try { Gio.Subprocess.new(['qos-space', x.name], Gio.SubprocessFlags.NONE); } catch (e) { logError(e); }
                    }, true);
            }
        } catch (_e) {}
        // emoji picker: ":" alone shows popular emoji (Super+.)
        if (raw === ':') {
            answered = true;
            for (const [e, n] of [['😂', 'joy'], ['❤️', 'heart'], ['😍', 'heart eyes'], ['🔥', 'fire'], ['👍', 'thumbs up'], ['😭', 'sob'], ['🙏', 'pray'], ['😊', 'blush'],
                                  ['🥺', 'pleading'], ['✨', 'sparkles'], ['😎', 'cool'], ['🤣', 'rofl'], ['💀', 'skull'], ['👀', 'eyes'], ['🎉', 'party'], ['✅', 'check']])
                row('face-smile-symbolic', `${e}   ${n}`, 'Click to copy · type :name to search', () => { St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, e); this.close(); });
        }
        // quick actions
        if (low.length >= 2) {
            for (const a of ACTIONS.filter(a => a.k.some(k => k.startsWith(low) || low === k)).slice(0, 3))
                answered = true, row(a.i, a.t, 'Quick action', () => { this.close(); a.run(); });
        }
        const cv = v === null ? convert(raw) : null;
        if (cv) {
            const txt = `${cv.value} ${cv.unit}`;
            row('accessories-calculator-symbolic', `= ${txt}`, 'Click to copy', () => {
                St.Clipboard.get_default().set_text(St.ClipboardType.CLIPBOARD, String(cv.value));
                Main.notify('Copied', txt); this.close();
            }, true);
        }
        if (noApps && raw.length >= 2 && v === null && !cv && !answered) {
            row('web-browser-symbolic', `Search the web for "${raw}"`, 'Opens in your browser', () => {
                this.close();
                try { Gio.AppInfo.launch_default_for_uri('https://duckduckgo.com/?q=' + encodeURIComponent(raw), global.create_app_launch_context(0, -1)); } catch (e) { logError(e); }
            });
        }
    }

    // Index: files in your home folder (plocate), shown under the apps
    // QOS Settings › Search & Index: ~/.config/qos/index.json {files: bool, places: {Desktop: bool, ...}}
    _indexOk() {
        let cfg = {};
        try {
            const [, b] = GLib.file_get_contents(GLib.get_user_config_dir() + '/qos/index.json');
            cfg = JSON.parse(new TextDecoder().decode(b));
        } catch (_e) {}
        if (cfg.files === false) return null;
        const places = cfg.places ?? {};
        const D = GLib.UserDirectory, map = [];
        for (const [k, d] of [['Desktop', D.DIRECTORY_DESKTOP], ['Documents', D.DIRECTORY_DOCUMENTS], ['Downloads', D.DIRECTORY_DOWNLOAD],
            ['Music', D.DIRECTORY_MUSIC], ['Pictures', D.DIRECTORY_PICTURES], ['Videos', D.DIRECTORY_VIDEOS]]) {
            const path = GLib.get_user_special_dir(d);
            if (path) map.push([path + '/', places[k] !== false]);
        }
        const other = places.Other !== false;
        return f => { for (const [pre, on] of map) if (f.startsWith(pre)) return on; return other; };
    }

    _files(q) {
        const allow = this._indexOk();
        if (!allow) return;
        const token = this._fileToken = (this._fileToken ?? 0) + 1;
        if (this._fileTimer) GLib.source_remove(this._fileTimer);
        this._fileTimer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 140, () => {
            this._fileTimer = 0;
            let proc;
            try {
                proc = Gio.Subprocess.new(['plocate', '-i', '-l', '400', '--', q], Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
            } catch (_e) { return GLib.SOURCE_REMOVE; }
            proc.communicate_utf8_async(null, null, (p, res) => {
                let out = '';
                try { [, out] = p.communicate_utf8_finish(res); } catch (_e) { return; }
                if (token !== this._fileToken || !this._open) return;
                const home = GLib.get_home_dir() + '/';
                const hits = (out ?? '').split('\n').filter(f => f.startsWith(home) && !f.slice(home.length).split('/').some(x => x.startsWith('.')))
                    .filter(f => GLib.path_get_basename(f).toLowerCase().includes(q) && allow(f))
                    .sort((a, b) => a.length - b.length).slice(0, 6);
                if (!hits.length) return;
                this._grid.add_child(new St.Label({style_class: 'qos-launcher-section', text: 'Files'}));
                for (const f of hits) {
                    const file = Gio.File.new_for_path(f);
                    let icon = null;
                    try { icon = file.query_info('standard::icon', 0, null).get_icon(); } catch (_e) {}
                    const row = new St.BoxLayout({style: 'spacing: 12px;', x_expand: true, x_align: Clutter.ActorAlign.START});
                    row.add_child(new St.Icon({gicon: icon ?? Gio.ThemedIcon.new('text-x-generic'), icon_size: 28}));
                    const col = new St.BoxLayout({...VBOX, y_align: Clutter.ActorAlign.CENTER});
                    col.add_child(new St.Label({style_class: 'qos-file-name', text: GLib.path_get_basename(f)}));
                    col.add_child(new St.Label({style_class: 'qos-file-dir', text: '~/' + GLib.path_get_dirname(f).slice(home.length)}));
                    row.add_child(col);
                    const b = new St.Button({style_class: 'qos-file', child: row, can_focus: true, reactive: true, x_expand: true});
                    b.connect('clicked', () => {
                        this.close();
                        try { Gio.AppInfo.launch_default_for_uri(file.get_uri(), global.create_app_launch_context(0, -1)); } catch (e) { logError(e); }
                    });
                    b.opacity = 0; b.translation_y = 8;
                    this._grid.add_child(b);
                    b.ease({opacity: 255, translation_y: 0, duration: 220, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
                }
            });
            return GLib.SOURCE_REMOVE;
        });
    }

    _appMenu(app, src) {
        this._menu?.destroy();
        const fav = global.settings.get_strv('favorite-apps'), pinned = fav.includes(app.get_id());
        const m = this._menu = new PopupMenu.PopupMenu(src, 0.5, St.Side.TOP);
        m.actor.add_style_class_name('qos-app-menu');
        Main.layoutManager.uiGroup.add_child(m.actor); m.actor.hide();
        this._menuMgr ??= new PopupMenu.PopupMenuManager(this.actor);
        this._menuMgr.addMenu(m);
        m.addAction('Open', () => this._launch(app, src));
        if (app.can_open_new_window?.()) m.addAction('New window', () => { this.close(); app.open_new_window(-1); });
        m.addAction(pinned ? 'Unpin from taskbar' : 'Pin to taskbar', () => {
            const f = global.settings.get_strv('favorite-apps');
            global.settings.set_strv('favorite-apps', pinned ? f.filter(x => x !== app.get_id()) : [...f, app.get_id()]);
            Main.notify(pinned ? 'Unpinned' : 'Pinned to the taskbar', app.get_name());
        });
        m.addAction('App details', () => {
            this.close();
            try { Gio.Subprocess.new(['gnome-software', '--details', app.get_id()], Gio.SubprocessFlags.NONE); } catch (e) { logError(e); }
        });
        m.connect('menu-closed', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { if (this._menu === m) { m.destroy(); this._menu = null; } return GLib.SOURCE_REMOVE; }));
        m.open(true);
    }

    _tile(app, order) {
            const box = new St.BoxLayout({...VBOX, style: 'spacing: 6px;'});
            box.add_child(new St.Icon({gicon: app.get_icon(), icon_size: 60, x_align: Clutter.ActorAlign.CENTER}));
            const l = new St.Label({style_class: 'qos-app-label', text: app.get_name(), x_align: Clutter.ActorAlign.CENTER});
            l.clutter_text.set_ellipsize(3); box.add_child(l);
            const b = new St.Button({style_class: 'qos-app', child: box, can_focus: true, reactive: true});
            b.connect('clicked', () => this._launch(app, b));
            b.connect('button-press-event', (_a, ev) => {   // right-click: pin, new window, app details
                if (ev.get_button() !== 3) return Clutter.EVENT_PROPAGATE;
                this._appMenu(app, b); return Clutter.EVENT_STOP;
            });
            b.set_pivot_point(0.5, 0.5);
            b.connect('notify::hover', () => { if (!b.pressed) b.ease({translation_y: b.hover ? -4 : 0, duration: 200, mode: Clutter.AnimationMode.EASE_OUT_BACK}); });
            b.connect('notify::pressed', () => b.ease({scale_x: b.pressed ? 0.92 : 1, scale_y: b.pressed ? 0.92 : 1, duration: b.pressed ? 80 : 240,
                mode: b.pressed ? Clutter.AnimationMode.EASE_OUT_QUAD : Clutter.AnimationMode.EASE_OUT_BACK}));
            if (order >= 0 && order < 36) {
                b.opacity = 0; b.translation_y = 16; b.set_scale(0.92, 0.92);
                b.ease({opacity: 255, translation_y: 0, scale_x: 1, scale_y: 1, delay: 60 + order * 14, duration: 320, mode: Clutter.AnimationMode.EASE_OUT_BACK});
            }
            return b;
    }

    _launch(app, from = null) {
        // launch burst: the icon grows out of the launcher and dissolves while the app opens
        try {
            const icon = from?.get_child?.()?.get_first_child?.();
            if (icon?.mapped) {
                const [x, y] = icon.get_transformed_position();
                const c = new Clutter.Clone({source: icon, reactive: false});
                Main.layoutManager.uiGroup.add_child(c);
                c.set_position(Math.round(x), Math.round(y)); c.set_size(icon.width, icon.height);
                c.set_pivot_point(0.5, 0.5);
                c.ease({scale_x: 2.6, scale_y: 2.6, opacity: 0, duration: 460, mode: Clutter.AnimationMode.EASE_OUT_CUBIC, onComplete: () => c.destroy()});
            }
        } catch (_e) {}
        this.close();
        app.activate(); // running already: bring it to the front (no second window). Not running: open it
    }

    _key(e) {
        const k = e.get_key_symbol();
        if (k === Clutter.KEY_Escape) { this.close(); return Clutter.EVENT_STOP; }
        const dirs = {[Clutter.KEY_Down]: St.DirectionType.DOWN, [Clutter.KEY_Up]: St.DirectionType.UP,
            [Clutter.KEY_Left]: St.DirectionType.LEFT, [Clutter.KEY_Right]: St.DirectionType.RIGHT};
        const dir = dirs[k];
        if (dir !== undefined) {
            const focus = global.stage.get_key_focus();
            const inEntry = focus === this._entry.clutter_text;
            if (inEntry && dir !== St.DirectionType.DOWN) return Clutter.EVENT_PROPAGATE;
            const moved = this._grid.navigate_focus(inEntry ? null : focus, dir, false);
            if (!moved && dir === St.DirectionType.UP && !inEntry) global.stage.set_key_focus(this._entry.clutter_text);
            if (moved) {
                const f = global.stage.get_key_focus();
                try { const adj = this._scroll.vadjustment ?? this._scroll.get_vscroll_bar().get_adjustment(); const [, y] = f.get_transformed_position(); const [, sy] = this._scroll.get_transformed_position();
                    if (y + f.height > sy + this._scroll.height) adj.value += y + f.height - (sy + this._scroll.height) + 12; else if (y < sy) adj.value -= sy - y + 12; } catch (_e) {}
            }
            return Clutter.EVENT_STOP;
        }
        return Clutter.EVENT_PROPAGATE;
    }

    toggle(src) { this._open ? this.close() : this.open(src); }

    watchClipboard() {
        this._clipHist = [];
        const sel = global.display.get_selection();
        this._selId = sel.connect('owner-changed', (_s, type) => {
            if (type !== Meta.SelectionType.SELECTION_CLIPBOARD) return;
            St.Clipboard.get_default().get_text(St.ClipboardType.CLIPBOARD, (_c, t) => {
                if (!t || t.length > 20000 || !t.trim()) return;
                this._clipHist = [t, ...this._clipHist.filter(x => x !== t)].slice(0, 30);
            });
        });
    }

    openWith(text) {
        if (!this._open) this.open(null);
        this._entry.set_text(text); this._entry.clutter_text.set_cursor_position(-1);
    }

    open(src) {
        if (this._open) return;
        this._open = true;
        this._face();
        const mon = Main.layoutManager.primaryMonitor;
        const sf = St.ThemeContext.get_for_stage(global.stage).scale_factor; // HiDPI: size in real pixels
        this.actor.set_size((6 * 106 + 72) * sf, 636 * sf);
        this._backdrop.set_size(global.stage.width, global.stage.height);
        try { // Appearance › Additional settings: blur on/off + strength
            const e = JSON.parse(new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([GLib.get_user_config_dir(), 'qos', 'effects.json']))[1]));
            const fx = this.actor.get_effect('qos-blur'), k = Math.max(1, Math.min(10, e.blurStrength ?? 6));
            if (fx) { fx.enabled = e.blur ?? true; try { fx.radius = k * 10; } catch (_e) {} try { fx.sigma = k * 5; } catch (_e) {} }
        } catch (_e) {}
        this._backdrop.show();
        this._ripple = true;
        this._entry.set_text(''); this._cat = 0; this._chips.forEach((c, j) => c.set_checked(j === 0));
        this._fill();
        const wa = Main.layoutManager.getWorkAreaForMonitor(Main.layoutManager.primaryIndex); // above the bar
        let [bx, by] = src ? src.get_transformed_position() : [mon.x + 12, wa.y + wa.height];
        const [w, h] = [this.actor.width, this.actor.height];
        const x = Math.max(mon.x + 12 * sf, Math.min(bx - 12 * sf, mon.x + mon.width - w - 12 * sf));
        const y = Math.max(mon.y + 12 * sf, Math.min(src ? by : wa.y + wa.height, wa.y + wa.height) - h - 14 * sf);
        this.actor.set_position(Math.round(x), Math.round(y));

        // "index" unfold, like the reference: a search pill pops up first, then the launcher grows open above it
        this.actor.remove_all_transitions();
        const small = Math.round(86 * sf);
        this.actor.set({opacity: 0, scale_x: 0.96, scale_y: 0.96, translation_y: 10, visible: true, height: small, y: Math.round(y + h - small)});
        const rest = this.actor.get_children().filter(c => c !== this._entry);
        for (const c of rest) { c.remove_all_transitions(); c.opacity = 0; c.translation_y = 12; }
        Main.layoutManager.uiGroup.set_child_above_sibling(this._backdrop, null);
        Main.layoutManager.uiGroup.set_child_above_sibling(this.actor, null);
        this.actor.ease({opacity: 255, scale_x: 1, scale_y: 1, translation_y: 0, duration: 200, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        this.actor.ease({height: h, y: Math.round(y), delay: 90, duration: 380, mode: Clutter.AnimationMode.EASE_OUT_QUINT});
        rest.forEach((c, i) => c.ease({opacity: 255, translation_y: 0, delay: 170 + i * 50, duration: 320, mode: Clutter.AnimationMode.EASE_OUT_QUINT}));
        try { this._grab = Main.pushModal(this.actor); } catch (_e) { this._grab = null; }
        global.stage.set_key_focus(this._entry.clutter_text);
    }

    close() {
        this._menu?.destroy(); this._menu = null;
        if (this._fileTimer) { GLib.source_remove(this._fileTimer); this._fileTimer = 0; }
        if (!this._open) return;
        this._open = false;
        if (this._grab) { Main.popModal(this._grab); this._grab = null; }
        this._backdrop.hide();
        this.actor.remove_all_transitions();
        this.actor.ease({opacity: 0, scale_x: 0.96, scale_y: 0.96, translation_y: 10, duration: 160, mode: Clutter.AnimationMode.EASE_OUT_QUAD,
            onComplete: () => this.actor.hide()});
    }

    destroy() {
        this.close();
        this._backdrop.destroy();
        this.actor.destroy();
    }
}

// Aurora-style notification count circle after the clock
class NotifCount {
    constructor() {
        this._dm = Main.panel.statusArea.dateMenu;
        this.label = new St.Label({style_class: 'qos-notif-count', text: '0', y_align: Clutter.ActorAlign.CENTER});
        const box = this._dm?._clockDisplay?.get_parent();
        if (box) box.add_child(this.label);
        const ind = this._dm?._indicator;
        if (ind) {
            this._ind = ind;
            ind.hide();
            this._indId = ind.connect('notify::visible', () => { if (ind.visible) ind.hide(); });
        }
        this._update();
        // event driven: update when notifications come and go (plus a slow safety tick)
        const tray = Main.messageTray;
        const later = () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { this._update(); return GLib.SOURCE_REMOVE; });
        const watch = src => { try { src.connectObject('notification-added', later, 'notification-removed', later, 'notify::count', later, this); } catch (_e) {} };
        for (const src of tray.getSources()) watch(src);
        this._trayIds = [tray.connect('source-added', (_t, src) => { watch(src); later(); }), tray.connect('source-removed', later)];
        this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 15, () => { this._update(); return GLib.SOURCE_CONTINUE; });
        this._notifyId = global.display.connect('notify::focus-window', () => this._update());
    }

    _update() {
        if (this._dead) return;
        let n = 0;
        try {
            for (const s of Main.messageTray.getSources()) n += (s.notifications?.length ?? s.count ?? 0);
        } catch (_e) {}
        const t = n > 99 ? '99' : String(n);
        if (this.label.text === t) return;
        const up = Number(t) > Number(this.label.text || 0);
        this.label.text = t;
        if (up) { this.label.set_pivot_point(0.5, 0.5); this.label.set_scale(1.45, 1.45); this.label.ease({scale_x: 1, scale_y: 1, duration: 420, mode: Clutter.AnimationMode.EASE_OUT_BACK}); }
        if (n > 0) this.label.add_style_class_name('has-new'); else this.label.remove_style_class_name('has-new');
    }

    destroy() {
        this._dead = true;
        if (this._timer) GLib.source_remove(this._timer);
        for (const id of this._trayIds ?? []) Main.messageTray.disconnect(id);
        for (const src of Main.messageTray.getSources()) { try { src.disconnectObject(this); } catch (_e) {} }
        if (this._notifyId) global.display.disconnect(this._notifyId);
        if (this._ind) { this._ind.disconnect(this._indId); }
        this.label.destroy();
    }
}

export default class QosLauncher extends Extension {
    enable() {
        // notification counter removed: the reference bar has none (notifications live in the calendar)
        this._launcher = new Launcher(this.path + '/corners.glsl');
        try { this._launcher.watchClipboard(); } catch (e) { logError(e, 'QOS clipboard'); }
        // other parts of QOS (keyboard shortcuts) open the launcher over D-Bus: Super+V clipboard, Super+. emoji, Super+Space search
        const xml = '<node><interface name="os.qos.Launcher"><method name="Open"><arg type="s" direction="in" name="query"/></method></interface></node>';
        this._dbus = Gio.DBusExportedObject.wrapJSObject(xml, {Open: q => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { this._launcher?.openWith(q); return GLib.SOURCE_REMOVE; })});
        try { this._dbus.export(Gio.DBus.session, '/os/qos/Launcher'); } catch (e) { logError(e, 'QOS launcher D-Bus (shortcuts)'); } // never let a stale export stop the launcher
        this._hooked = [];
        this._tries = 0;
        this._poll = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
            this._hook();
            if (++this._tries < 30) return GLib.SOURCE_CONTINUE;
            this._poll = 0; return GLib.SOURCE_REMOVE;
        });
    }

    _hook() {
        if (global.dashToPanel && !this._dtpId) {
            this._dtp = global.dashToPanel;
            this._dtpId = this._dtp.connect('panels-created', () => GLib.idle_add(GLib.PRIORITY_DEFAULT, () => { this._hook(); return GLib.SOURCE_REMOVE; }));
        }
        this._hooked = this._hooked.filter(h => { try { return h.btn.get_stage() !== null || !h.btn.is_finalized?.(); } catch (_e) { return false; } });
        const panels = global.dashToPanel?.panels ?? [];
        for (const p of panels) {
            const btn = p?.taskbar?.showAppsButton;
            if (!btn || this._hooked.some(h => h.btn === btn)) continue;
            const toggle = btn.toggle_mode;
            btn.toggle_mode = false;
            const id = btn.connect('clicked', () => this._launcher.toggle(btn));
            this._hooked.push({btn, id, toggle});
        }
    }

    disable() {
        if (this._poll) GLib.source_remove(this._poll);
        this._poll = 0;
        if (this._dtpId) { try { this._dtp.disconnect(this._dtpId); } catch (_e) {} }
        this._dtpId = 0; this._dtp = null;
        for (const {btn, id, toggle} of this._hooked) {
            try { btn.disconnect(id); btn.toggle_mode = toggle; } catch (_e) {}
        }
        this._hooked = [];
        this._count?.destroy();
        this._count = null;
        try { this._dbus?.unexport(); } catch (_e) {} this._dbus = null;
        if (this._launcher?._selId) global.display.get_selection().disconnect(this._launcher._selId);
        this._launcher?.destroy();
        this._launcher = null;
    }
}
