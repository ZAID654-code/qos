#!/usr/bin/env python3
"""QOS daemon — connects the QOS shell (a file:// page) to the real Linux system.
Listens on 127.0.0.1:7777. Python 3 stdlib only. © 2026 Zaid. See CONTRACT.md.
--test : fake every launch/system change (prints instead) so it can be exercised anywhere."""
import base64, glob, json, os, re, shutil, subprocess, sys, time, configparser
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

TEST = '--test' in sys.argv
PORT = 7777
HOME = os.path.expanduser('~')
ENV = dict(os.environ, DISPLAY=os.environ.get('DISPLAY', ':0'))
LOG = []
import secrets, stat
TOKEN_FILE = os.path.join(HOME, '.config', 'qos', 'token')
def load_token():
    t = os.environ.get('QOS_TOKEN')
    if not t:
        try:
            with open(TOKEN_FILE) as f: t = f.read().strip()
        except Exception: t = None
    if not t:
        t = secrets.token_urlsafe(24)
        os.makedirs(os.path.dirname(TOKEN_FILE), exist_ok=True)
        with open(TOKEN_FILE, 'w') as f: f.write(t)
        os.chmod(TOKEN_FILE, stat.S_IRUSR | stat.S_IWUSR)
    return t
TOKEN = load_token()

def log(*a):
    line = time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a)
    LOG.append(line); del LOG[:-200]
    print(line, flush=True)

def which(*names):
    for n in names:
        p = shutil.which(n)
        if p: return p
    return None

def spawn(argv):
    """Start a program detached from the daemon. Returns (ok, error)."""
    log('launch', argv)
    if TEST: return True, None
    if not argv or not argv[0]: return False, 'program not installed'
    try:
        subprocess.Popen(argv, env=ENV, cwd=HOME, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                         stderr=subprocess.DEVNULL, start_new_session=True)
        return True, None
    except Exception as e:
        return False, str(e)

def run(argv, timeout=8):
    """Run a command and return stdout ('' if missing/failed)."""
    try:
        if not shutil.which(argv[0]): return ''
        return subprocess.run(argv, capture_output=True, text=True, timeout=timeout, env=ENV).stdout
    except Exception:
        return ''

def readf(p, default=''):
    try:
        with open(p) as f: return f.read().strip()
    except Exception:
        return default

def safe_path(p):
    p = os.path.expanduser(p or '~')
    if not os.path.isabs(p): p = os.path.join(HOME, p)
    return os.path.realpath(p)

# ---------- launches ----------
BROWSER = lambda: which('epiphany-browser', 'epiphany', 'chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'firefox-esr', 'firefox')

def browser_argv(url, app=False):
    b = BROWSER()
    if not b: return None
    if 'firefox' in b: return [b, '--new-window', url]
    prof = os.path.join(HOME, '.config', 'qos-browser')
    argv = [b, '--user-data-dir=' + prof, '--class=qos-browser', '--no-first-run', '--no-default-browser-check']
    argv += ['--app=' + url] if app else ['--new-window', url]
    return argv

def desktop_entries():
    out = {}
    dirs = ['/usr/share/applications', '/usr/local/share/applications', '/var/lib/flatpak/exports/share/applications',
            os.path.join(HOME, '.local/share/flatpak/exports/share/applications'), os.path.join(HOME, '.local/share/applications')]
    for d in dirs:
        for f in sorted(glob.glob(os.path.join(d, '*.desktop'))):
            cp = configparser.RawConfigParser(strict=False, interpolation=None)
            try:
                cp.read(f, encoding='utf-8')
            except Exception:
                continue
            if not cp.has_section('Desktop Entry'): continue
            e = dict(cp.items('Desktop Entry'))
            if e.get('nodisplay', '').lower() == 'true' or e.get('hidden', '').lower() == 'true': continue
            if e.get('type', 'Application') != 'Application' or not e.get('exec'): continue
            out[os.path.basename(f)[:-8]] = e
    return out

ICON_DIRS = ['/usr/share/icons/hicolor', '/usr/share/icons/Papirus', '/usr/share/icons/Adwaita', '/usr/share/icons/gnome', '/usr/share/pixmaps']
ICON_PATHS = {}
def icon_path(name):
    if not name: return ''
    if name in ICON_PATHS: return ICON_PATHS[name]
    path = ''
    if os.path.isabs(name) and os.path.exists(name): path = name
    else:
        for size in ('scalable', '256x256', '128x128', '96x96', '64x64', '48x48'):
            for base in ICON_DIRS + ['/var/lib/flatpak/exports/share/icons/hicolor', os.path.join(HOME, '.local/share/flatpak/exports/share/icons/hicolor')]:
                for ext in ('svg', 'png'):
                    c = os.path.join(base, size, 'apps', name + '.' + ext)
                    if os.path.exists(c): path = c; break
                if path: break
            if path: break
        if not path:
            for ext in ('svg', 'png', 'xpm'):
                c = os.path.join('/usr/share/pixmaps', name + '.' + ext)
                if os.path.exists(c) and ext != 'xpm': path = c; break
    ICON_PATHS[name] = path
    return path

CATS = [('Office', ('Office', 'WordProcessor', 'Spreadsheet', 'Presentation')), ('Internet', ('Network', 'WebBrowser', 'Email', 'Chat', 'FileTransfer', 'P2P')),
        ('Media', ('AudioVideo', 'Audio', 'Video', 'Player', 'Recorder')), ('Graphics', ('Graphics', 'Photography', '2DGraphics', 'VectorGraphics', 'RasterGraphics')),
        ('Development', ('Development', 'IDE', 'TextEditor')), ('Games', ('Game',)), ('Tools', ('Utility', 'System', 'Settings', 'Accessories', 'FileManager', 'TerminalEmulator', 'Archiving', 'Calculator', 'Monitor'))]
def category_of(cats, name=''):
    parts = [c for c in (cats or '').split(';') if c]
    for label, keys in CATS:
        if label in ('Tools',): continue
        if any(k in parts for k in keys): return label
    if 'wine' in name.lower() or 'windows' in name.lower(): return 'Windows apps'
    return 'Tools'

def icon_data(name):
    if not name: return ''
    path = None
    if os.path.isabs(name) and os.path.exists(name): path = name
    else:
        for size in ('scalable', '256x256', '128x128', '96x96', '64x64', '48x48'):
            for base in ICON_DIRS:
                for ext in ('svg', 'png'):
                    for sub in ('apps', 'categories', 'places', 'mimetypes', 'devices'):
                        c = os.path.join(base, size, sub, name + '.' + ext)
                        if os.path.exists(c): path = c; break
                    if path: break
                if path: break
            if path: break
        if not path:
            for ext in ('svg', 'png'):
                c = os.path.join('/usr/share/pixmaps', name + '.' + ext)
                if os.path.exists(c): path = c; break
    if not path: return ''
    try:
        if os.path.getsize(path) > 400000: return ''
        with open(path, 'rb') as f: data = f.read()
        mime = 'image/svg+xml' if path.endswith('.svg') else 'image/png'
        return 'data:%s;base64,%s' % (mime, base64.b64encode(data).decode())
    except Exception:
        return ''

FAKE_APPS = [('libreoffice-writer', 'LibreOffice Writer', 'Office', 'Write documents'), ('libreoffice-calc', 'LibreOffice Calc', 'Office', 'Spreadsheets'),
             ('libreoffice-impress', 'LibreOffice Impress', 'Office', 'Presentations'), ('mupdf', 'MuPDF', 'Office', 'PDF viewer'),
             ('firefox-esr', 'Firefox ESR', 'Internet', 'Web browser'), ('chromium', 'Chromium', 'Internet', 'Web browser'), ('thunderbird', 'Thunderbird', 'Internet', 'Email'),
             ('transmission-gtk', 'Transmission', 'Internet', 'Torrents'), ('vlc', 'VLC media player', 'Media', 'Plays everything'), ('audacity', 'Audacity', 'Media', 'Record and edit audio'),
             ('simplescreenrecorder', 'SimpleScreenRecorder', 'Media', 'Record your screen'), ('gimp', 'GIMP', 'Graphics', 'Edit photos'), ('inkscape', 'Inkscape', 'Graphics', 'Vector drawing'),
             ('ristretto', 'Ristretto', 'Graphics', 'Image viewer'), ('codium', 'VSCodium', 'Development', 'Code editor'), ('mousepad', 'Mousepad', 'Development', 'Text editor'),
             ('lxterminal', 'Terminal', 'Tools', 'Command line'), ('pcmanfm', 'File Manager', 'Tools', 'Files'), ('keepassxc', 'KeePassXC', 'Tools', 'Passwords'),
             ('xarchiver', 'Xarchiver', 'Tools', 'Archives'), ('baobab', 'Disk Usage', 'Tools', 'See what fills your disk'), ('xfce4-taskmanager', 'Task Manager', 'Tools', 'Running programs'),
             ('gnome-mines', 'Mines', 'Games', 'Minesweeper'), ('sol', 'Solitaire', 'Games', 'Card games'), ('gnome-sudoku', 'Sudoku', 'Games', 'Number puzzles'),
             ('wine', 'Wine', 'Windows apps', 'Run Windows programs')]
APPS_CACHE = {'t': 0, 'v': []}
def list_apps():
    if time.time() - APPS_CACHE['t'] < 60: return APPS_CACHE['v']
    v = []
    for k, e in desktop_entries().items():
        ip = icon_path(e.get('icon', ''))
        v.append({'id': k, 'name': e.get('name', k), 'icon': ('http://127.0.0.1:%d/icon?id=%s' % (PORT, k)) if ip else '', 'exec': e.get('exec', ''),
                  'comment': e.get('comment', ''), 'category': category_of(e.get('categories', ''), e.get('name', k)), 'flatpak': 'flatpak' in e.get('exec', '') or 'X-Flatpak' in str(e.keys()).lower() or bool(e.get('x-flatpak'))})
    if TEST:
        have = {a['id'] for a in v}
        for did, name, cat, com in FAKE_APPS:
            if did not in have: v.append({'id': did, 'name': name, 'icon': '', 'exec': did, 'comment': com, 'category': cat, 'flatpak': False})
    v.sort(key=lambda a: a['name'].lower())
    APPS_CACHE.update(t=time.time(), v=v)
    return v

def desktop_argv(did):
    e = desktop_entries().get(did)
    if not e: return None
    ex = re.sub(r'%[fFuUdDnNickvm]', '', e['exec']).strip()
    try:
        import shlex
        return shlex.split(ex)
    except Exception:
        return ex.split()

def wine_argv(path):
    w = which('wine', 'wine64')
    if not w: return None
    low = path.lower()
    if low.endswith('.msi'): return [w, 'msiexec', '/i', path]
    if low.endswith('.bat') or low.endswith('.cmd'): return [w, 'cmd', '/c', path]
    return [w, 'start', '/unix', path]

# ---------- system info ----------
def mem():
    m = {}
    for line in readf('/proc/meminfo').splitlines():
        k, _, v = line.partition(':')
        try: m[k] = int(v.split()[0]) * 1024
        except Exception: pass
    tot = m.get('MemTotal', 0); return tot - m.get('MemAvailable', 0), tot

def cpu_name():
    for line in readf('/proc/cpuinfo').splitlines():
        if line.lower().startswith(('model name', 'hardware', 'cpu model')): return line.split(':', 1)[1].strip()
    return os.uname().machine

def battery():
    for b in glob.glob('/sys/class/power_supply/*'):
        if readf(b + '/type') == 'Battery':
            cap = readf(b + '/capacity')
            st = readf(b + '/status')
            return (int(cap) if cap.isdigit() else None), st in ('Charging', 'Full')
    return None, None

def wifi_now():
    out = run(['nmcli', '-t', '-f', 'ACTIVE,SSID,SIGNAL', 'dev', 'wifi'])
    for line in out.splitlines():
        p = line.split(':')
        if p and p[0] == 'yes': return ':'.join(p[1:-1]), int(p[-1]) if p[-1].isdigit() else None
    return None, None

def ip_addr():
    out = run(['hostname', '-I'])
    return out.split()[0] if out.split() else None

def volume():
    out = run(['pactl', 'get-sink-volume', '@DEFAULT_SINK@'])
    m = re.search(r'(\d+)%', out)
    if not m:
        out = run(['amixer', 'get', 'Master']); m = re.search(r'\[(\d+)%\]', out)
    return int(m.group(1)) if m else None

def brightness():
    out = run(['brightnessctl', '-m'])
    m = re.search(r',(\d+)%', out)
    if m: return int(m.group(1))
    for d in glob.glob('/sys/class/backlight/*'):
        try: return round(int(readf(d + '/brightness')) * 100 / int(readf(d + '/max_brightness')))
        except Exception: pass
    return None

def sysinfo():
    used, tot = mem()
    st = os.statvfs(HOME)
    bat, chg = battery()
    ssid, sig = wifi_now()
    up = readf('/proc/uptime', '0').split()[0]
    return {'cpu': cpu_name(), 'cores': os.cpu_count(), 'kernel': os.uname().release, 'arch': os.uname().machine,
            'mem_used': used, 'mem_total': tot, 'disk_used': (st.f_blocks - st.f_bfree) * st.f_frsize,
            'disk_total': st.f_blocks * st.f_frsize, 'battery': bat, 'charging': chg, 'wifi_ssid': ssid,
            'wifi_signal': sig, 'ip': ip_addr(), 'volume': volume(), 'brightness': brightness(),
            'uptime': int(float(up)), 'hostname': os.uname().nodename,
            'os': (re.search(r'PRETTY_NAME="([^"]+)"', readf('/etc/os-release')) or [None, 'Linux'])[1]}

def wifi_scan():
    out = run(['nmcli', '-t', '-f', 'SSID,SIGNAL,SECURITY', 'dev', 'wifi', 'list', '--rescan', 'auto'], timeout=15)
    seen = {}
    for line in out.splitlines():
        p = re.split(r'(?<!\\):', line)
        if len(p) < 3 or not p[0]: continue
        ssid = p[0].replace('\\:', ':')
        sig = int(p[1]) if p[1].isdigit() else 0
        if ssid not in seen or seen[ssid]['signal'] < sig:
            seen[ssid] = {'ssid': ssid, 'signal': sig, 'secure': bool(p[2].strip() and p[2].strip() != '--')}
    return sorted(seen.values(), key=lambda x: -x['signal'])

# ---------- HTTP ----------
class H(BaseHTTPRequestHandler):
    server_version = 'QOSd/1'
    def log_message(self, *a): pass

    def send(self, obj, code=200, ctype='application/json'):
        body = obj if isinstance(obj, (bytes, bytearray)) else (obj.encode() if isinstance(obj, str) and ctype != 'application/json' else json.dumps(obj).encode())
        self.send_response(code)
        self.send_header('Content-Type', ctype + ('; charset=utf-8' if 'text' in ctype or 'json' in ctype else ''))
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers(); self.wfile.write(body)

    def do_OPTIONS(self): self.send({'ok': True})

    def do_GET(self): self.route('GET')
    def do_POST(self): self.route('POST')

    def route(self, method):
        u = urlparse(self.path); q = {k: v[0] for k, v in parse_qs(u.query, keep_blank_values=True).items()}
        try:
            fn = ROUTES.get(u.path)
            if not fn: return self.send({'ok': False, 'error': 'unknown endpoint'}, 404)
            # Only the QOS shell (a file:// page, Origin "null"/absent) holding the session token may use the daemon.
            # Web pages opened in the browser can't read the token, so they can't read files or start programs.
            origin = self.headers.get('Origin')
            if u.path not in ('/ping', '/icon'):
                if origin not in (None, 'null', 'file://'): return self.send({'ok': False, 'error': 'forbidden origin'}, 403)
                if (self.headers.get('X-QOS-Token') or q.get('t')) != TOKEN: return self.send({'ok': False, 'error': 'bad token'}, 403)
            r = fn(self, q, method)
            if r is not None: self.send(r)
        except Exception as e:
            log('error', u.path, repr(e))
            self.send({'ok': False, 'error': str(e)}, 500)

def r_ping(h, q, m): return {'ok': True, 'host': 'qos-linux', 'version': '1.3', 'test': TEST, 'home': HOME, 'user': os.environ.get('USER', '')}

def r_launch(h, q, m):
    app = q.get('app', '')
    if app == 'browser':
        url = q.get('url') or 'https://www.google.com'
        argv = browser_argv(url, app=q.get('mode') == 'app')
        if not argv: return {'ok': False, 'error': 'No browser installed'}
    elif app == 'files':
        p = safe_path(q.get('path') or HOME)
        f = which('pcmanfm', 'thunar', 'nautilus', 'xdg-open'); argv = [f, p] if f else None
    elif app == 'terminal':
        t = which('lxterminal', 'xfce4-terminal', 'gnome-terminal', 'x-terminal-emulator', 'xterm'); argv = [t] if t else None
    elif app == 'desktop':
        argv = desktop_argv(q.get('id', ''))
        if not argv: return {'ok': False, 'error': 'App not found'}
    else:
        return {'ok': False, 'error': 'unknown app'}
    if not argv or not argv[0]: return {'ok': False, 'error': 'Program not installed'}
    ok, err = spawn(argv)
    return {'ok': ok, 'error': err} if not ok else {'ok': True}

def r_run(h, q, m):
    p = safe_path(q.get('path'))
    if not os.path.isfile(p): return {'ok': False, 'error': 'File not found'}
    argv = wine_argv(p)
    if not argv: return {'ok': False, 'error': 'Wine is not installed'}
    ok, err = spawn(argv)
    return {'ok': ok, 'error': err} if not ok else {'ok': True, 'via': 'wine'}

def r_open(h, q, m):
    p = safe_path(q.get('path'))
    if not os.path.exists(p): return {'ok': False, 'error': 'File not found'}
    if p.lower().endswith(('.exe', '.msi', '.bat', '.cmd')): return r_run(h, {'path': p}, m)
    x = which('xdg-open')
    if not x: return {'ok': False, 'error': 'xdg-open not installed'}
    ok, err = spawn([x, p])
    return {'ok': ok, 'error': err} if not ok else {'ok': True}

def r_apps(h, q, m): return list_apps()

def r_ls(h, q, m):
    p = safe_path(q.get('path'))
    if not os.path.isdir(p): return {'ok': False, 'error': 'Not a folder'}
    out = []
    for n in sorted(os.listdir(p), key=lambda s: s.lower()):
        if n.startswith('.') and q.get('hidden') != '1': continue
        fp = os.path.join(p, n)
        try:
            st = os.stat(fp); out.append({'name': n, 'dir': os.path.isdir(fp), 'size': st.st_size, 'mtime': int(st.st_mtime)})
        except Exception:
            out.append({'name': n, 'dir': False, 'size': 0, 'mtime': 0})
    return out

def r_read(h, q, m):
    p = safe_path(q.get('path'))
    if not os.path.isfile(p): return {'ok': False, 'error': 'File not found'}
    if os.path.getsize(p) > 2 * 1024 * 1024: return {'ok': False, 'error': 'File is larger than 2 MB'}
    with open(p, 'rb') as f: data = f.read()
    h.send(data, 200, 'text/plain'); return None

def r_write(h, q, m):
    if m != 'POST': return {'ok': False, 'error': 'use POST'}
    p = safe_path(q.get('path'))
    n = int(h.headers.get('Content-Length') or 0)
    if n > 20 * 1024 * 1024: return {'ok': False, 'error': 'Too large'}
    data = h.rfile.read(n)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f: f.write(data)
    return {'ok': True, 'size': len(data)}

def _cpu_times():
    with open('/proc/stat') as f: v = [int(x) for x in f.readline().split()[1:]]
    return sum(v), v[3] + (v[4] if len(v) > 4 else 0)

def _net_bytes():
    rx = tx = 0
    with open('/proc/net/dev') as f:
        for l in f.readlines()[2:]:
            n, d = l.split(':', 1); d = d.split()
            if n.strip() != 'lo': rx += int(d[0]); tx += int(d[8])
    return rx, tx

def r_sys(h, q, m):
    s = sysinfo()
    try:
        t1, i1 = _cpu_times(); n1 = _net_bytes(); time.sleep(0.25); t2, i2 = _cpu_times(); n2 = _net_bytes()
        s['load'] = round(100 * (1 - (i2 - i1) / max(1, t2 - t1)), 1)
        s['net_rx'] = int((n2[0] - n1[0]) * 4); s['net_tx'] = int((n2[1] - n1[1]) * 4)
    except Exception: pass
    if TEST and s['battery'] is None: s.update(battery=76, charging=False, wifi_ssid='Home-5G', wifi_signal=82, volume=50, brightness=80)  # test mode only: lets the UI be checked on a machine without them
    return s

def r_wscan(h, q, m):
    if not which('nmcli'):
        if TEST: return [{'ssid': 'Home-5G', 'signal': 82, 'secure': True}, {'ssid': 'Orange-Fiber', 'signal': 61, 'secure': True}, {'ssid': 'Cafe Free WiFi', 'signal': 40, 'secure': False}]
        return {'ok': False, 'error': 'NetworkManager (nmcli) not available'}
    return wifi_scan()

def r_wconn(h, q, m):
    ssid = q.get('ssid', '')
    if not ssid: return {'ok': False, 'error': 'ssid required'}
    argv = ['nmcli', 'dev', 'wifi', 'connect', ssid] + (['password', q['pass']] if q.get('pass') else [])
    log('wifi connect', ssid)
    if TEST: return {'ok': True}
    if not which('nmcli'): return {'ok': False, 'error': 'NetworkManager (nmcli) not available'}
    r = subprocess.run(argv, capture_output=True, text=True, timeout=40)
    return {'ok': r.returncode == 0, 'error': (r.stderr or r.stdout).strip()[:200] if r.returncode else None}

def r_set(h, q, m):
    res = {'ok': True}
    if 'volume' in q:
        v = max(0, min(100, int(q['volume']))); log('set volume', v)
        if not TEST:
            if which('pactl'): run(['pactl', 'set-sink-volume', '@DEFAULT_SINK@', '%d%%' % v])
            elif which('amixer'): run(['amixer', 'set', 'Master', '%d%%' % v])
            else: res = {'ok': False, 'error': 'No audio mixer'}
    if 'brightness' in q:
        v = max(1, min(100, int(q['brightness']))); log('set brightness', v)
        if not TEST:
            if which('brightnessctl'): run(['brightnessctl', 'set', '%d%%' % v])
            else: res = {'ok': False, 'error': 'No backlight control'}
    return res

def r_power(h, q, m):
    a = q.get('action', '')
    cmd = {'shutdown': ['systemctl', 'poweroff'], 'reboot': ['systemctl', 'reboot'], 'suspend': ['systemctl', 'suspend']}.get(a)
    if not cmd: return {'ok': False, 'error': 'unknown action'}
    if not TEST and not which('systemctl'): return {'ok': False, 'error': 'systemctl not available'}
    ok, err = spawn(cmd)
    return {'ok': ok, 'error': err} if not ok else {'ok': True}

# ---------- v1.1: hardware, Flathub, installer ----------
import threading
def r_hw(h, q, m):
    total = 0
    for l in readf('/proc/meminfo').splitlines():
        if l.startswith('MemTotal:'): total = int(l.split()[1]) // 1024
    cores = os.cpu_count() or 1
    gpu = ''
    out = run(['lspci'])
    for l in out.splitlines():
        if re.search(r'VGA|3D|Display', l): gpu = l.split(': ', 1)[-1].strip(); break
    virt = (run(['systemd-detect-virt']) or 'none').strip() or 'none'
    gl = ''
    for l in run(['glxinfo', '-B'], timeout=6).splitlines():
        if 'renderer string' in l: gl = l.split(':', 1)[1].strip(); break
    accel = bool(gl) and not re.search(r'llvmpipe|softpipe|swrast|software', gl, re.I)
    if TEST and os.environ.get('QOS_FAKE_VIRT'): virt, gl, accel = os.environ['QOS_FAKE_VIRT'], 'llvmpipe (LLVM 15, 256 bits)', False
    return {'ok': True, 'ram_mb': total, 'cores': cores, 'cpu': cpu_name(), 'gpu': gpu, 'virt': virt, 'gl_renderer': gl, 'accel': accel,
            'lite_recommended': total < 6000 or cores <= 2 or virt != 'none' or not accel}

FP_JOBS = {}
FAKE_FP = [('org.libreoffice.LibreOffice', 'LibreOffice', 'The LibreOffice productivity suite'), ('org.gimp.GIMP', 'GNU Image Manipulation Program', 'Create images and edit photographs'),
           ('com.obsproject.Studio', 'OBS Studio', 'Live streaming and video recording software'), ('com.discordapp.Discord', 'Discord', 'Messaging, voice and video client'),
           ('com.spotify.Client', 'Spotify', 'Online music streaming service'), ('org.telegram.desktop', 'Telegram Desktop', 'Fast and secure messaging'),
           ('com.valvesoftware.Steam', 'Steam', 'Launcher for the Steam software distribution service'), ('org.blender.Blender', 'Blender', 'Free and open source 3D creation suite'),
           ('org.inkscape.Inkscape', 'Inkscape', 'Vector graphics editor'), ('org.kde.krita', 'Krita', 'Digital painting, creative freedom'),
           ('com.vscodium.codium', 'VSCodium', 'Telemetry-less code editing'), ('org.mozilla.firefox', 'Firefox', 'Fast, private and safe web browser')]
def fp_icon(i): return 'https://dl.flathub.org/repo/appstream/x86_64/icons/128x128/%s.png' % i
def fp_ok():
    return TEST or which('flatpak')
def r_fp_search(h, q, m):
    term = (q.get('q') or '').strip()
    if not term: return []
    if TEST:
        t = term.lower(); return [{'id': i, 'name': n, 'summary': d, 'icon': fp_icon(i)} for i, n, d in FAKE_FP if t in (i + n + d).lower()]
    if not which('flatpak'): return {'ok': False, 'error': 'Flatpak is not installed'}
    out = run(['flatpak', 'search', '--columns=application,name,description', term], timeout=40)
    res, seen = [], set()
    for l in out.splitlines():
        parts = l.split('\t')
        if len(parts) < 2 or parts[0] in seen or not re.match(r'^[\w.-]+\.[\w.-]+$', parts[0]): continue
        seen.add(parts[0]); res.append({'id': parts[0], 'name': parts[1], 'summary': parts[2] if len(parts) > 2 else '', 'icon': fp_icon(parts[0])})
    return res[:40]
def _fp_worker(appid, action):
    j = FP_JOBS[appid]; j['state'] = 'running'
    if TEST:
        for p in range(0, 101, 20): j['pct'] = p; time.sleep(0.4)
        j['state'] = 'done'; return
    if action == 'install': run(['flatpak', 'remote-add', '--user', '--if-not-exists', 'flathub', 'https://dl.flathub.org/repo/flathub.flatpakrepo'], timeout=60)
    argv = ['flatpak', 'install', '-y', '--noninteractive', '--user', 'flathub', appid] if action == 'install' else ['flatpak', 'uninstall', '-y', '--noninteractive', '--user', appid]
    try:
        pr = subprocess.Popen(argv, env=ENV, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
        for line in pr.stdout:
            line = line.strip()
            if not line: continue
            j['log'].append(line); del j['log'][:-20]
            mm = re.findall(r'(\d{1,3})%', line)
            if mm: j['pct'] = max(j['pct'], min(99, int(mm[-1])))
        pr.wait(); j['state'] = 'done' if pr.returncode == 0 else 'error'
        if j['state'] == 'done': j['pct'] = 100
    except Exception as e:
        j['state'] = 'error'; j['log'].append(str(e))
def r_fp_install(h, q, m, action='install'):
    appid = q.get('id', '')
    if not re.match(r'^[\w.-]+\.[\w.-]+$', appid): return {'ok': False, 'error': 'bad id'}
    if not fp_ok(): return {'ok': False, 'error': 'Flatpak is not installed'}
    j = FP_JOBS.get(appid)
    if j and j['state'] in ('queued', 'running'): return {'ok': True, 'state': j['state']}
    FP_JOBS[appid] = {'state': 'queued', 'pct': 0, 'log': [], 'action': action}
    threading.Thread(target=_fp_worker, args=(appid, action), daemon=True).start()
    log('flatpak', action, appid)
    return {'ok': True, 'state': 'queued'}
def r_fp_remove(h, q, m): return r_fp_install(h, q, m, 'remove')
def r_fp_status(h, q, m):
    j = FP_JOBS.get(q.get('id', ''))
    if not j: return {'ok': True, 'state': 'none', 'pct': 0, 'log_tail': ''}
    return {'ok': True, 'state': j['state'], 'pct': j['pct'], 'action': j['action'], 'log_tail': '\n'.join(j['log'][-3:])}
def r_fp_list(h, q, m):
    if TEST: return [{'id': i, 'name': i.split('.')[-1]} for i, jj in FP_JOBS.items() if jj['state'] == 'done' and jj['action'] == 'install']
    if not which('flatpak'): return []
    out = run(['flatpak', 'list', '--app', '--columns=application,name'], timeout=20)
    return [{'id': l.split('\t')[0], 'name': (l.split('\t') + [''])[1]} for l in out.splitlines() if '\t' in l]
def installer():
    return which('qos-install', 'calamares')
def r_inst_avail(h, q, m): return {'ok': bool(TEST or installer())}
def r_inst_start(h, q, m):
    i = installer()
    if not i and not TEST: return {'ok': False, 'error': 'Installer not available'}
    argv = ['pkexec', i] if i and os.path.basename(i) == 'calamares' and which('pkexec') and os.geteuid() != 0 else [i or 'calamares']
    if i and os.path.basename(i) == 'calamares' and which('sudo') and not which('pkexec'): argv = ['sudo', '-E', i]
    ok, err = spawn(argv)
    return {'ok': ok, 'error': err} if not ok else {'ok': True}

UPD = {'state': 'idle', 'pct': 0, 'log': [], 'debian': None, 'flatpak': None, 'checked': 0}
def _sudo(): return [] if os.geteuid() == 0 else ['sudo', '-n']
def r_upd_check(h, q, m):
    if TEST:
        UPD.update(debian=7, flatpak=2, checked=time.time()); return {'ok': True, 'debian': 7, 'flatpak': 2, 'test': True}
    deb = fp = 0
    if which('apt-get'):
        run(_sudo() + ['apt-get', 'update', '-qq'], timeout=180)
        out = run(['apt-get', '-s', 'upgrade'], timeout=60)
        deb = len([l for l in out.splitlines() if l.startswith('Inst ')])
    if which('flatpak'):
        out = run(['flatpak', 'remote-ls', '--updates', '--columns=application'], timeout=90)
        fp = len([l for l in out.splitlines() if l.strip()])
    UPD.update(debian=deb, flatpak=fp, checked=time.time())
    return {'ok': True, 'debian': deb, 'flatpak': fp}
def _upd_worker():
    UPD.update(state='running', pct=0, log=[])
    if TEST:
        for p in range(0, 101, 10): UPD['pct'] = p; UPD['log'].append('Updating package %d…' % (p // 10)); time.sleep(0.3)
        UPD.update(state='done', debian=0, flatpak=0); return
    steps = []
    if which('apt-get'): steps.append(_sudo() + ['env', 'DEBIAN_FRONTEND=noninteractive', 'apt-get', '-y', '-o', 'Dpkg::Options::=--force-confold', 'upgrade'])
    if which('flatpak'): steps.append(['flatpak', 'update', '-y', '--noninteractive'])
    ok = True
    for i, argv in enumerate(steps):
        try:
            pr = subprocess.Popen(argv, env=ENV, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
            n = 0
            for line in pr.stdout:
                line = line.strip()
                if not line: continue
                UPD['log'].append(line); del UPD['log'][:-30]; n += 1
                mm = re.findall(r'(\d{1,3})%', line)
                base, span = i * 100 // len(steps), 100 // len(steps)
                UPD['pct'] = min(99, base + (int(mm[-1]) * span // 100 if mm else min(span - 1, n // 4)))
            pr.wait(); ok = ok and pr.returncode == 0
        except Exception as e:
            ok = False; UPD['log'].append(str(e))
    UPD.update(state='done' if ok else 'error', pct=100 if ok else UPD['pct'])
    if ok: UPD.update(debian=0, flatpak=0)
def r_upd_run(h, q, m):
    if UPD['state'] == 'running': return {'ok': True, 'state': 'running'}
    threading.Thread(target=_upd_worker, daemon=True).start(); log('updates run')
    return {'ok': True, 'state': 'running'}
def r_upd_status(h, q, m):
    return {'ok': True, 'state': UPD['state'], 'pct': UPD['pct'], 'log_tail': '\n'.join(UPD['log'][-3:]), 'debian': UPD['debian'], 'flatpak': UPD['flatpak'], 'checked': UPD['checked']}

def r_icon(h, q, m):
    e = desktop_entries().get(q.get('id', ''))
    p = icon_path(e.get('icon', '')) if e else ''
    if not p or os.path.getsize(p) > 1500000: return h.send({'ok': False}, 404)
    with open(p, 'rb') as f: data = f.read()
    h.send_response(200); h.send_header('Content-Type', 'image/svg+xml' if p.endswith('.svg') else 'image/png')
    h.send_header('Content-Length', str(len(data))); h.send_header('Cache-Control', 'max-age=86400'); h.send_header('Access-Control-Allow-Origin', '*')
    h.end_headers(); h.wfile.write(data); return None

def r_log(h, q, m): return LOG[-50:]

def kread(f, g, k):
    return run(['kreadconfig5', '--file', f, '--group', g, '--key', k]).strip()

def r_state(h, q, m):
    cfg = os.path.join(HOME, '.config')
    return {'glass': not os.path.exists(os.path.join(cfg, 'qos-glass-off')),
            'tiling': kread('kwinrc', 'Plugins', 'bismuthEnabled') == 'true',
            'dark': 'Dark' in kread('kdeglobals', 'General', 'ColorScheme') or 'Night' in kread('kdeglobals', 'General', 'ColorScheme'),
            'auto': not os.path.exists(os.path.join(cfg, 'qos-dynwall-off')),
            'sound': not os.path.exists(os.path.join(cfg, 'qos-nosound')),
            'lowpower': os.path.exists(os.path.join(cfg, 'qos-lowpower')),
            'mac': open(os.path.join(cfg, 'qos-layout')).read().strip() == 'mac' if os.path.exists(os.path.join(cfg, 'qos-layout')) else False,
            'dnd': kread('plasmanotifyrc', 'DoNotDisturb', 'Until') != '',
            'volume': volume(), 'brightness': brightness()}

def r_toggle(h, q, m):
    k, on = q.get('key', ''), q.get('on') == '1'
    cfg = os.path.join(HOME, '.config'); log('toggle', k, on)
    if TEST: return {'ok': True}
    val = q.get('value', '')
    if k == 'accent':
        if not re.match(r'^#[0-9a-fA-F]{6}$', val): return {'ok': False, 'error': 'bad colour'}
        spawn(['plasma-apply-colorscheme', '--accent-color', val])
        with open(os.path.join(cfg, 'qos-accent'), 'w') as f: f.write(val)
        return {'ok': True}
    if k == 'wallpaper':
        if not re.match(r'^qos-[a-z]+$', val): return {'ok': False, 'error': 'bad wallpaper'}
        p = '/usr/share/backgrounds/qos/%s.jpg' % val
        if not os.path.exists(p): return {'ok': False, 'error': 'no such wallpaper'}
        open(os.path.join(cfg, 'qos-dynwall-off'), 'a').close()
        spawn(['plasma-apply-wallpaperimage', p]); return {'ok': True}
    def flag(name, present):
        f = os.path.join(cfg, name)
        if present: open(f, 'a').close()
        elif os.path.exists(f): os.remove(f)
    if k == 'glass': spawn(['qos-glass', 'on' if on else 'off'])
    elif k == 'tiling': spawn(['qos-tiling', 'on' if on else 'off'])
    elif k == 'dark':
        flag('qos-dynwall-off', True)
        spawn(['plasma-apply-colorscheme', 'WhiteSurLiquidDark' if on else 'WhiteSurLiquid']); spawn(['plasma-apply-desktoptheme', 'WhiteSurLiquid-dark' if on else 'WhiteSurLiquid'])
        spawn(['plasma-apply-wallpaperimage', '/usr/share/backgrounds/qos/' + ('qos-night.jpg' if on else 'qos-aurora.jpg')])
    elif k == 'auto':
        flag('qos-dynwall-off', not on)
        if on: spawn(['qos-dynwall'])
    elif k == 'sound': flag('qos-nosound', not on)
    elif k == 'mac': spawn(['qos-layout', 'mac' if on else 'night'])
    elif k == 'lowpower':
        # Low Power: glass + heavy effects off, snappier animations. Off restores them.
        flag('qos-lowpower', on)
        for e in ('wobblywindows', 'magiclamp', 'translucency', 'windowaperture'):
            run(['kwriteconfig5', '--file', 'kwinrc', '--group', 'Plugins', '--key', e + 'Enabled', 'false' if on else 'true'])
        run(['kwriteconfig5', '--file', 'kdeglobals', '--group', 'KDE', '--key', 'AnimationDurationFactor', '0.5' if on else '1'])
        spawn(['qos-glass', 'off' if on else 'on'])
    elif k == 'dnd':
        until = time.strftime('%Y-%m-%dT%H:%M:%S', time.localtime(time.time() + 86400 * 365)) if on else ''
        run(['kwriteconfig5', '--file', 'plasmanotifyrc', '--group', 'DoNotDisturb', '--key', 'Until', until])
    else: return {'ok': False, 'error': 'unknown toggle'}
    return {'ok': True}

ROUTES = {'/ping': r_ping, '/launch': r_launch, '/run': r_run, '/open': r_open, '/apps': r_apps, '/ls': r_ls,
          '/read': r_read, '/write': r_write, '/sys': r_sys, '/wifi/scan': r_wscan, '/wifi/connect': r_wconn,
          '/set': r_set, '/power': r_power, '/log': r_log,
          '/hw': r_hw, '/flatpak/search': r_fp_search, '/flatpak/install': r_fp_install, '/flatpak/status': r_fp_status,
          '/flatpak/list': r_fp_list, '/flatpak/remove': r_fp_remove, '/install/available': r_inst_avail, '/install/start': r_inst_start,
          '/updates/check': r_upd_check, '/updates/run': r_upd_run, '/updates/status': r_upd_status, '/icon': r_icon, '/state': r_state, '/toggle': r_toggle}

if __name__ == '__main__':
    for a in sys.argv[1:]:
        if a.startswith('--port='): PORT = int(a.split('=')[1])
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H)
    srv.daemon_threads = True
    log('QOS daemon on 127.0.0.1:%d%s' % (PORT, ' (test mode)' if TEST else ''))
    log('token file', TOKEN_FILE)
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
