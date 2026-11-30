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
BROWSER = lambda: which('chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'firefox-esr', 'firefox')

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
    dirs = ['/usr/share/applications', '/usr/local/share/applications', os.path.join(HOME, '.local/share/applications')]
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

APPS_CACHE = {'t': 0, 'v': []}
def list_apps():
    if time.time() - APPS_CACHE['t'] < 60: return APPS_CACHE['v']
    v = [{'id': k, 'name': e.get('name', k), 'icon': icon_data(e.get('icon', '')), 'exec': e.get('exec', ''),
          'comment': e.get('comment', '')} for k, e in desktop_entries().items()]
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
            if u.path != '/ping':
                if origin not in (None, 'null', 'file://'): return self.send({'ok': False, 'error': 'forbidden origin'}, 403)
                if (self.headers.get('X-QOS-Token') or q.get('t')) != TOKEN: return self.send({'ok': False, 'error': 'bad token'}, 403)
            r = fn(self, q, method)
            if r is not None: self.send(r)
        except Exception as e:
            log('error', u.path, repr(e))
            self.send({'ok': False, 'error': str(e)}, 500)

def r_ping(h, q, m): return {'ok': True, 'host': 'qos-linux', 'version': '1', 'test': TEST, 'home': HOME, 'user': os.environ.get('USER', '')}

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

def r_sys(h, q, m):
    s = sysinfo()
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

def r_log(h, q, m): return LOG[-50:]

ROUTES = {'/ping': r_ping, '/launch': r_launch, '/run': r_run, '/open': r_open, '/apps': r_apps, '/ls': r_ls,
          '/read': r_read, '/write': r_write, '/sys': r_sys, '/wifi/scan': r_wscan, '/wifi/connect': r_wconn,
          '/set': r_set, '/power': r_power, '/log': r_log}

if __name__ == '__main__':
    for a in sys.argv[1:]:
        if a.startswith('--port='): PORT = int(a.split('=')[1])
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), H)
    srv.daemon_threads = True
    log('QOS daemon on 127.0.0.1:%d%s' % (PORT, ' (test mode)' if TEST else ''))
    log('token file', TOKEN_FILE)
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
