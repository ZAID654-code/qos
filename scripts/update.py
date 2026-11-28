#!/usr/bin/env python3
"""QOS daily feed · © 2026 Zaid.
Collects free public data into data/daily.json. GitHub Actions runs it every 3 hours;
QOS downloads that one small file instead of calling dozens of sites."""
import json, re, html, time, datetime, urllib.request, urllib.parse, xml.etree.ElementTree as ET, os, sys

UA = {'User-Agent': 'Mozilla/5.0 (QOS daily feed; +https://github.com/ZAID654-code/qos)'}
def get(url, t=20):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=t) as r: return r.read()
def jget(url): return json.loads(get(url))
def clean(s, n=300):
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s or '')); s = re.sub(r'\s+', ' ', s).strip(); return s[:n]
def safe(name, f, default=None):
    try: v = f(); print('ok  ', name); return v
    except Exception as e: print('FAIL', name, e, file=sys.stderr); return default

def rss(url, n=12, src=None):
    raw = get(url); end = raw.find(b'</rss>'); raw = raw[:end + 6] if end > 0 else raw
    root = ET.fromstring(raw.strip()); out = []
    for it in root.iter('item'):
        t = clean(it.findtext('title'), 200); link = (it.findtext('link') or '').strip()
        if not t or not link: continue
        m = it.find('{http://search.yahoo.com/mrss/}thumbnail')
        if m is None: m = it.find('{http://search.yahoo.com/mrss/}content')
        s = it.find('source')
        out.append({'t': t, 'u': link, 's': clean(it.findtext('description'), 220), 'src': (s.text if s is not None else src) or '',
                    'img': m.get('url') if m is not None else None, 'at': it.findtext('pubDate') or ''})
        if len(out) >= n: break
    return out

def gnews(url, n=12):   # Google News titles end with " - Source"
    items = rss(url, n)
    for i in items:
        m = re.match(r'^(.*) - ([^-]+)$', i['t'])
        if m: i['t'], i['src'] = m.group(1).strip(), m.group(2).strip()
        i['s'] = ''
    return items

CHANNELS = [('UCNye-wNBqNL5ZzHSJj3l8Bg', 'Al Jazeera English', 'news'), ('UCfiwzLy-8yKzIbsmZTzxDgw', 'الجزيرة', 'news'), ('UC16niRr50-MSBwiO3YDb3RA', 'BBC News', 'news'),
            ('UCBJycsmduvYEL83R_U4JriQ', 'MKBHD', 'tech'), ('UCsBjURrPoezykLs9EqgamOA', 'Fireship', 'tech'),
            ('UCHnyfMqiRRG1u-2MsSQLbXA', 'Veritasium', 'science'), ('UCsXVk37bltHxD1rDPwtNM8Q', 'Kurzgesagt', 'science'), ('UCLA_DiR1FfKNvjuUpBHmylQ', 'NASA', 'science'), ('UC7_gcs09iThXybpVgjHZ_7g', 'PBS Space Time', 'science'),
            ('UCY1kMZp36IQSyNx_9h4mpCg', 'Mark Rober', 'fun'), ('UCX6OQ3DkcsbYNE6H8uQQuVA', 'MrBeast', 'fun'),
            ('UCG5qGWdu8nIRZqJ_GgDwQ-w', 'Premier League', 'sport'), ('UCpcTrCXblq78GZrTUTLWeBw', 'FIFA', 'sport'), ('UCq-Fj5jknLsUf-MWSy4_brA', 'T-Series', 'music')]
def yt(cid, name, cat, n=5):
    ns = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015', 'm': 'http://search.yahoo.com/mrss/'}
    root = ET.fromstring(get('https://www.youtube.com/feeds/videos.xml?channel_id=' + cid)); out = []
    for e in root.findall('a:entry', ns)[:n]:
        vid = e.findtext('yt:videoId', namespaces=ns); g = e.find('m:group', ns)
        views = e.find('m:group/m:community/m:statistics', ns)
        out.append({'id': vid, 't': clean(e.findtext('a:title', namespaces=ns), 140), 'ch': name, 'cat': cat, 'at': e.findtext('a:published', namespaces=ns),
                    'views': int(views.get('views')) if views is not None and views.get('views') else None})
    return out

def espn(lg):
    d = jget(f'https://site.api.espn.com/apis/site/v2/sports/soccer/{lg}/scoreboard'); out = []
    for ev in d.get('events', [])[:12]:
        c = ev['competitions'][0]; t = c['competitors']; home = next(x for x in t if x['homeAway'] == 'home'); away = next(x for x in t if x['homeAway'] == 'away')
        out.append({'h': home['team']['shortDisplayName'], 'a': away['team']['shortDisplayName'], 'hs': home.get('score'), 'as': away.get('score'),
                    'st': ev['status']['type']['shortDetail'], 'state': ev['status']['type']['state'], 'at': ev['date']})
    return {'name': d['leagues'][0]['name'], 'games': out}

def main():
    now = datetime.datetime.now(datetime.timezone.utc); D = {'updated': now.isoformat(timespec='minutes'), 'v': 1}
    D['news'] = {
        'jordan': safe('news jordan', lambda: [dict(i, u=i['u'].replace('http://', 'https://', 1)) for i in rss('https://www.hala.jo/feed/', 14, 'هلا أخبار')], []),
        'jordan_en': safe('news jordan en', lambda: rss('https://www.jordannews.jo/rss', 14, 'Jordan News'), []),
        'world': safe('news world', lambda: rss('https://feeds.bbci.co.uk/news/world/rss.xml', 12, 'BBC'), []),
        'aje': safe('news aje', lambda: rss('https://www.aljazeera.com/xml/rss/all.xml', 12, 'Al Jazeera'), []),
        'arabic': safe('news arabic', lambda: rss('https://feeds.bbci.co.uk/arabic/rss.xml', 12, 'BBC عربي'), []),
        'tech': safe('news tech', lambda: [{'t': i['title'], 'u': i.get('url') or f"https://news.ycombinator.com/item?id={i['id']}", 'src': 'Hacker News', 's': f"{i.get('score', 0)} points"}
                                           for i in [jget(f'https://hacker-news.firebaseio.com/v0/item/{x}.json') for x in jget('https://hacker-news.firebaseio.com/v0/topstories.json')[:12]] if i], []),
        'sport': safe('news sport', lambda: rss('https://feeds.bbci.co.uk/sport/football/rss.xml', 10, 'BBC Sport'), []),
    }
    vids = []
    for cid, name, cat in CHANNELS: vids += safe('yt ' + name, lambda: yt(cid, name, cat), []) or []
    vids.sort(key=lambda v: v['at'] or '', reverse=True); D['videos'] = vids
    D['sports'] = {lg: safe('espn ' + lg, lambda: espn(lg)) for lg in ['eng.1', 'esp.1', 'uefa.champions', 'ksa.1', 'ita.1']}
    D['fx'] = safe('fx', lambda: {k: v for k, v in jget('https://open.er-api.com/v6/latest/USD')['rates'].items() if k in ('JOD', 'EUR', 'GBP', 'SAR', 'AED', 'EGP', 'TRY', 'KWD', 'QAR')})
    D['crypto'] = safe('crypto', lambda: jget('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,pax-gold&vs_currencies=usd&include_24hr_change=true'))
    def wiki():
        x = jget(f'https://api.wikimedia.org/feed/v1/wikipedia/en/featured/{now:%Y/%m/%d}'); w = {}
        if x.get('tfa'): w['tfa'] = {'t': x['tfa']['titles']['normalized'], 's': clean(x['tfa'].get('extract'), 260), 'u': x['tfa']['content_urls']['mobile']['page'], 'img': (x['tfa'].get('thumbnail') or {}).get('source')}
        w['news'] = [{'t': clean(n['story'], 200), 'u': n['links'][0]['content_urls']['mobile']['page']} for n in x.get('news', [])[:5] if n.get('links')]
        w['otd'] = [{'y': o['year'], 't': clean(o['text'], 200)} for o in x.get('onthisday', [])[:5]]
        if x.get('image'): w['pic'] = {'t': clean((x['image'].get('description') or {}).get('text'), 160), 'img': x['image']['thumbnail']['source']}
        return w
    D['wiki'] = safe('wiki', wiki, {})
    D['quote'] = safe('quote', lambda: (lambda q: {'q': q['q'], 'a': q['a']})(jget('https://zenquotes.io/api/today')[0]))
    D['ayah'] = safe('ayah', lambda: (lambda a: {'ar': a[0]['text'], 'en': a[1]['text'], 'ref': f"{a[0]['surah']['englishName']} {a[0]['surah']['number']}:{a[0]['numberInSurah']}"})(
        jget(f"https://api.alquran.cloud/v1/ayah/{(now.timetuple().tm_yday * 97) % 6236 + 1}/editions/quran-uthmani,en.sahih")['data']))
    D['weather'] = safe('weather', lambda: jget('https://api.open-meteo.com/v1/forecast?latitude=31.95&longitude=35.93&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4'))
    os.makedirs('data', exist_ok=True)
    with open('data/daily.json', 'w', encoding='utf-8') as f: json.dump(D, f, ensure_ascii=False, separators=(',', ':'))
    print('wrote data/daily.json', os.path.getsize('data/daily.json') // 1024, 'KB')

if __name__ == '__main__': main()
