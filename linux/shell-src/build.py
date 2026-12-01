import os, re, shutil
S='src/'; rd=lambda f: open(S+f, encoding='utf-8').read()
import json
WP = json.load(open('src/walls.json'))
css = ':root{' + ''.join(f'--wp{i}:url({w["src"]});' for i, w in enumerate(WP)) + '}\n' + open('fonts/inter-latin.css').read() + '\n' + rd('core.css') + '\n' + rd('games.css') + '\n' + rd('os7.css') + '\n' + rd('glass.css') + '\n' + rd('lglass.css') + '\n' + rd('ios.css') + '\n' + rd('linux.css') + '\n' + rd('lite.css') + '\n' + rd('linux12.css') + '\n' + rd('desk13-icons.css') + '\n' + rd('desk13-shell.css') + '\n' + rd('desk13-wide.css') + '\n' + rd('desk13-web.css')
js = '\n'.join(rd(f) for f in ['core.js','net.js','apps-sys.js','apps-net.js','apps-tools.js','games-core.js','games.js','os7.js']) + '\nconst WP_CREDITS = ' + json.dumps([w['credit'] for w in WP]) + ';\n' + rd('os8.js') + '\n' + rd('icons.js') + '\n' + rd('glass.js') + '\n' + rd('lglass.js') + '\n' + rd('apps9.js') + '\n' + rd('ios.js') + '\n' + rd('yt10.js') + '\n' + rd('apps10.js') + '\n' + rd('lock10.js') + '\n' + rd('linux.js') + '\n' + rd('linux12.js') + '\n' + rd('desk13-icons.js') + '\n' + rd('desk13-shell.js') + '\n' + rd('desk13-wide.js') + '\n' + rd('desk13-web.js') + "\nboot7();\n"
base = rd('index.html').replace('/*CSS*/', css).replace('/*JS*/', js)
out = {'dist/qos.html': base.replace('<!--PWA-->',''),
       'dist/app/index.html': base.replace('<!--PWA-->','<link rel="manifest" href="manifest.json"><link rel="icon" href="icon.svg"><link rel="apple-touch-icon" href="icon-192.png"><script>if("serviceWorker" in navigator&&location.protocol==="https:"&&!/htmlpreview|claude/.test(location.hostname))navigator.serviceWorker.register("sw.js")</script>'),
       '../mobile/android/app/src/main/assets/www/index.html': base.replace('<!--PWA-->','')}
for p, s in out.items():
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p,'w',encoding='utf-8').write(s)
for f in ['manifest.json','icon.svg','icon-192.png','icon-512.png','LICENSE.txt']:
    if os.path.exists('../mobile/app/'+f): shutil.copy('../mobile/app/'+f, 'dist/app/'+f)
os.makedirs('dist/web', exist_ok=True); open('dist/web/qos.css','w',encoding='utf-8').write(css); open('dist/web/qos.js','w',encoding='utf-8').write(js)
# QOS Linux: wallpapers as files (only the chosen one is decoded), no base64 in the page
import base64
os.makedirs('dist/app/walls', exist_ok=True)
for i, w in enumerate(WP):
    m = re.match(r'data:image/(\w+);base64,(.*)', w['src'], re.S)
    if m: open(f'dist/app/walls/w{i}.{m.group(1)}', 'wb').write(base64.b64decode(m.group(2)))
lcss = ':root{' + ''.join(f'--wp{i}:url(walls/w{i}.' + re.match(r'data:image/(\w+)', w['src']).group(1) + ');' for i, w in enumerate(WP)) + '}\n' + css.split('}\n', 1)[1]
os.makedirs('dist/linux', exist_ok=True)
open('dist/linux/index.html', 'w', encoding='utf-8').write(rd('index.html').replace('/*CSS*/', lcss).replace('/*JS*/', js).replace('<!--PWA-->', '<link rel="icon" href="icon.svg">'))
for d in ['dist/app','dist/linux']: shutil.copy(S+'CREDITS-glass.txt', d+'/CREDITS-glass.txt')
print('linux build', os.path.getsize('dist/linux/index.html') // 1024, 'KB')
print('built', len(base)//1024, 'KB')
