#!/usr/bin/env python3
"""QOS Web Engine bridge.

Runs a real Chromium (via Playwright) on the computer that hosts QOS, and streams the page into
the QOS kernel browser as small baseline JPEG frames over plain HTTP. QOS sends clicks, scrolling
and typing back. Guests reach it at http://10.0.2.2:8090 (QEMU user networking).

  pip install playwright pillow && python -m playwright install chromium
  python3 qos-web-bridge.py [--port 8090]
"""
import io, os, sys, time, argparse, urllib.parse
from http.server import HTTPServer, BaseHTTPRequestHandler
from PIL import Image
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--port', type=int, default=8090)
ap.add_argument('--host', default='0.0.0.0')
ap.add_argument('--profile', default=os.path.expanduser('~/.qos-web-profile'))
ap.add_argument('--chrome', default=os.environ.get('QOS_CHROME', ''))
args = ap.parse_args()

pw = sync_playwright().start()
launch = dict(headless=True, viewport={'width': 700, 'height': 440}, device_scale_factor=1,
              user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 QOS/1.0',
              locale='en-US', args=['--disable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
ctx = None
for opt in ([{'executable_path': args.chrome}] if args.chrome else []) + [{'channel': 'chrome'}, {'channel': 'msedge'}, {}]:
    try:  # real Chrome first: it has the video codecs YouTube needs
        ctx = pw.chromium.launch_persistent_context(args.profile, **opt, **launch); print('engine:', opt or 'bundled chromium', flush=True); break
    except Exception: pass
if ctx is None:
    exe = args.chrome or next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          r'C:\Program Files\Google\Chrome\Application\chrome.exe'] if os.path.exists(p)), None)
    if not exe: raise
    ctx = pw.chromium.launch_persistent_context(args.profile, executable_path=exe, **launch)
page = ctx.pages[0] if ctx.pages else ctx.new_page()
state = {'loading': False, 'last': 0.0}

def on_popup(p):  # keep everything in one tab: popups replace the current page
    global page
    page = p; p.bring_to_front()
ctx.on('page', on_popup)

def to_url(t):
    t = t.strip()
    if not t: return 'https://www.bing.com/'
    if t.startswith(('http://', 'https://')): return t
    if ' ' not in t and '.' in t: return 'https://' + t
    return 'https://www.bing.com/search?q=' + urllib.parse.quote_plus(t)

def size(w, h):
    w = max(160, min(1024, w)); h = max(120, min(768, h))
    w -= w % 16; h -= h % 16  # whole JPEG MCUs
    vs = page.viewport_size or {}
    if vs.get('width') != w or vs.get('height') != h: page.set_viewport_size({'width': w, 'height': h})
    return w, h

def frame(w, h, q):
    w, h = size(w, h)
    try: png = page.screenshot(type='png', timeout=8000)
    except Exception: png = None
    im = Image.open(io.BytesIO(png)).convert('RGB') if png else Image.new('RGB', (w, h), 'white')
    if im.size != (w, h): im = im.resize((w, h))
    out = io.BytesIO()
    im.save(out, 'JPEG', quality=q, optimize=False, progressive=False, subsampling=2)  # baseline 4:2:0 for picojpeg
    data = out.getvalue()
    while len(data) > 90000 and q > 25:
        q -= 10; out = io.BytesIO(); im.save(out, 'JPEG', quality=q, progressive=False, subsampling=2); data = out.getvalue()
    return data

def settle(ms=1500):
    try: page.wait_for_load_state('domcontentloaded', timeout=ms)
    except Exception: pass

class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.0'
    def log_message(self, *a): pass
    def send(self, body, ctype='image/jpeg'):
        try: url, title = page.url, page.title()
        except Exception: url, title = '', ''
        enc = lambda s: urllib.parse.quote(s or '', safe=':/?&=#%+.,-_~ ')[:400]
        self.send_response(200)
        self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(body)))
        self.send_header('X-Url', enc(url)); self.send_header('X-Title', enc(title)[:120])
        self.send_header('X-Loading', '1' if time.time() - state['last'] < 4 else '0')
        self.send_header('Connection', 'close'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        global page
        u = urllib.parse.urlparse(self.path); q = {k: v[0] for k, v in urllib.parse.parse_qs(u.query, keep_blank_values=True).items()}
        w, h, qual = int(q.get('w', 700)), int(q.get('h', 440)), int(q.get('q', 60))
        p = u.path; t0 = time.time()
        try:
            if p == '/state': return self.send(b'ok', 'text/plain')
            if p == '/open':
                state['last'] = time.time(); size(w, h)
                try: page.goto(to_url(q.get('url', '')), wait_until='domcontentloaded', timeout=15000)
                except Exception: pass
                settle(2500); time.sleep(0.4)
            elif p == '/click':
                state['last'] = time.time(); page.mouse.click(int(q.get('x', 0)), int(q.get('y', 0))); time.sleep(0.35); settle(1200)
            elif p == '/scroll':
                page.mouse.move(int(q.get('x', w // 2)), int(q.get('y', h // 2))); page.mouse.wheel(0, int(q.get('dy', 0))); time.sleep(0.25)
            elif p == '/type':
                page.keyboard.type(q.get('t', ''), delay=10); time.sleep(0.15)
            elif p == '/key':
                k = q.get('k', 'Enter'); state['last'] = time.time() if k == 'Enter' else state['last']
                page.keyboard.press(k); time.sleep(0.3 if k == 'Enter' else 0.1)
                if k == 'Enter': settle(2000)
            elif p in ('/back', '/forward', '/reload'):
                state['last'] = time.time()
                try: getattr(page, {'/back': 'go_back', '/forward': 'go_forward', '/reload': 'reload'}[p])(timeout=10000, wait_until='domcontentloaded')
                except Exception: pass
                time.sleep(0.3)
            elif p != '/frame':
                return self.send(b'unknown', 'text/plain')
            data = frame(w, h, qual)
            print(f'{p:8} {len(data)//1024:3d} KB {int((time.time()-t0)*1000):5d} ms  {page.url[:70]}', flush=True)
            self.send(data)
        except Exception as e:
            print('error', p, e, flush=True)
            try: self.send(frame(w, h, qual))
            except Exception: self.send(b'error', 'text/plain')

print(f'QOS Web Engine bridge on http://{args.host}:{args.port}  (QOS reaches it at http://10.0.2.2:{args.port})', flush=True)
HTTPServer((args.host, args.port), H).serve_forever()
