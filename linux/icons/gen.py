import math, os
R='/home/claude/qos-linux/rootfs/usr/share/icons/QOS'
os.makedirs(R+'/scalable/apps',exist_ok=True); os.makedirs(R+'/scalable/places',exist_ok=True)
def squircle(cx=64,cy=64,a=50,n=5,steps=96):
    pts=[]
    for i in range(steps):
        t=2*math.pi*i/steps; c,s=math.cos(t),math.sin(t)
        x=cx+a*(abs(c)**(2/n))*(1 if c>=0 else -1); y=cy+a*(abs(s)**(2/n))*(1 if s>=0 else -1)
        pts.append(f'{x:.2f},{y:.2f}')
    return 'M'+' L'.join(pts)+'Z'
SQ=squircle()
def icon(name,top,bot,glyph,extra_defs=''):
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".28"/></filter>
<clipPath id="c"><path d="{SQ}"/></clipPath>{extra_defs}</defs>
<g filter="url(#sh)"><path d="{SQ}" fill="url(#bg)"/></g>
<g clip-path="url(#c)">{glyph}</g>
<path d="{SQ}" fill="url(#sheen)"/>
<path d="{SQ}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>
</svg>'''
    return svg
I={}
I['files']=icon('files','#5ec2ff','#1c7cf0','''<path d="M28 42h26l7 7h39v44H28z" fill="#cfe9ff"/><path d="M28 52h72v41H28z" fill="#fff"/><path d="M28 52h72v6H28z" fill="#e6f3ff"/><circle cx="52" cy="73" r="4" fill="#1c7cf0"/><circle cx="76" cy="73" r="4" fill="#1c7cf0"/><path d="M50 83q14 8 28 0" stroke="#1c7cf0" stroke-width="4" fill="none" stroke-linecap="round"/>''')
I['terminal']=icon('terminal','#3a3f4b','#12141a','''<path d="M38 50l14 12-14 12" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 78h28" stroke="#7cfc9a" stroke-width="7" stroke-linecap="round"/>''')
I['editor']=icon('editor','#ffffff','#e7e7ec','''<rect x="36" y="30" width="56" height="70" rx="6" fill="#fff" stroke="#d0d0d8" stroke-width="2"/><path d="M46 48h36M46 58h36M46 68h26M46 78h32" stroke="#9aa0ad" stroke-width="4" stroke-linecap="round"/><path d="M78 92l20-36 8 4-20 36-10 4z" fill="#ff9f0a"/>''')
I['browser']=icon('browser','#47d4ff','#1460e6','''<circle cx="64" cy="64" r="34" fill="#fff"/><g fill="none" stroke="#1a6cf0" stroke-width="3.2" stroke-linecap="round"><circle cx="64" cy="64" r="34"/><ellipse cx="64" cy="64" rx="14" ry="34"/><path d="M30 64h68M35 47h58M35 81h58"/></g><path d="M18 86C40 58 70 42 108 38" stroke="#ff9f0a" stroke-width="6" fill="none" stroke-linecap="round"/>''')
I['settings']=icon('settings','#b4b8c2','#6b707c','''<g transform="translate(64 64)"><g fill="#3a3d45">'''+''.join(f'<rect x="-5" y="-38" width="10" height="14" rx="3" transform="rotate({a})"/>' for a in range(0,360,30))+'''</g><circle r="27" fill="#4a4e58"/><circle r="25" fill="#d9dbe0"/><circle r="11" fill="#4a4e58"/><circle r="5" fill="#d9dbe0"/></g>''')
I['store']=icon('store','#3fc1ff','#0a63f0','''<path d="M42 50h44l-4 44H46z" fill="#fff"/><path d="M52 52v-6a12 12 0 0 1 24 0v6" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M58 70l6 8 10-14" stroke="#0a63f0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>''')
I['calculator']=icon('calculator','#4a4d55','#1d1e22',''.join(f'<circle cx="{40+x*24}" cy="{44+y*20}" r="8" fill="{"#ff9f0a" if x==2 else "#a5a5ad" if y==0 else "#5c5f68"}"/>' for x in range(3) for y in range(4)))
I['preview']=icon('preview','#ffffff','#e9eaef','''<rect x="30" y="34" width="52" height="64" rx="5" fill="#fff" stroke="#cfd2da" stroke-width="2"/><rect x="38" y="44" width="36" height="26" rx="3" fill="#7cc4ff"/><path d="M38 70l12-12 10 9 6-5 8 8z" fill="#34c759"/><circle cx="82" cy="82" r="16" fill="none" stroke="#3a3d45" stroke-width="6"/><path d="M93 93l12 12" stroke="#3a3d45" stroke-width="8" stroke-linecap="round"/>''')
I['photos']=icon('photos','#ffd36b','#ff7a59','''<circle cx="84" cy="46" r="10" fill="#fff"/><path d="M20 100l30-36 18 20 14-14 30 30z" fill="#fff" opacity=".95"/><path d="M20 100l30-36 10 12z" fill="#ffe9c2"/>''')
I['screenshot']=icon('screenshot','#8e9099','#4b4d55','''<rect x="32" y="40" width="64" height="48" rx="8" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="10 7"/><circle cx="64" cy="64" r="10" fill="#fff"/>''')
I['archive']=icon('archive','#c9a46a','#8d6a3a','''<rect x="34" y="36" width="60" height="58" rx="6" fill="#f2dfbd"/><path d="M64 36v58" stroke="#8d6a3a" stroke-width="4" stroke-dasharray="6 5"/><rect x="56" y="62" width="16" height="12" rx="3" fill="#8d6a3a"/>''')
I['trash']=icon('trash','#e9ebef','#c3c6cd','''<path d="M40 44h48l-5 52H45z" fill="#fff" stroke="#9ea2ab" stroke-width="3"/><path d="M36 44h56" stroke="#7d818a" stroke-width="5" stroke-linecap="round"/><path d="M56 44v-6h16v6" stroke="#7d818a" stroke-width="4" fill="none"/><path d="M55 56l2 32M64 56v32M73 56l-2 32" stroke="#b9bcc4" stroke-width="3" stroke-linecap="round"/>''')
I['qos']=icon('qos','#7a5cff','#1aa2ff','''<circle cx="60" cy="60" r="22" fill="none" stroke="#fff" stroke-width="9"/><path d="M75 75l17 17" stroke="#fff" stroke-width="10" stroke-linecap="round"/>''')
I['wine']=icon('wine','#ff5f6d','#b0123a','''<path d="M48 34h32q2 26-16 34q-18-8-16-34z" fill="#fff"/><path d="M64 68v22M52 92h24" stroke="#fff" stroke-width="5" stroke-linecap="round"/>''')
MAP={'files':['org.kde.dolphin','system-file-manager','file-manager','dolphin'],'terminal':['org.kde.konsole','utilities-terminal','konsole','terminal'],
'editor':['org.kde.kate','accessories-text-editor','kate','text-editor'],'browser':['chromium','chromium-browser','web-browser','internet-web-browser'],
'settings':['systemsettings','preferences-system','org.kde.systemsettings'],'store':['plasmadiscover','org.kde.discover','system-software-install'],
'calculator':['org.kde.kcalc','accessories-calculator','kcalc'],'preview':['org.kde.okular','okular','application-pdf'],'photos':['org.kde.gwenview','gwenview','image-viewer'],
'screenshot':['org.kde.spectacle','spectacle','applets-screenshooter'],'archive':['org.kde.ark','ark','utilities-file-archiver'],'trash':['user-trash','user-trash-full','trash-empty'],
'qos':['qos-apps','qos','start-here','start-here-kde','distributor-logo'],'wine':['wine','wine-ns']}
for k,names in MAP.items():
    for n in names:
        d='places' if n.startswith('user-trash') or n.startswith('start-here') or n=='distributor-logo' else 'apps'
        open(f'{R}/scalable/{d}/{n}.svg','w').write(I[k])
open(R+'/index.theme','w').write('''[Icon Theme]
Name=QOS
Comment=Original QOS icons (c) 2026 Zaid, macOS-inspired, not copied
Inherits=Papirus,breeze,hicolor
Directories=scalable/apps,scalable/places

[scalable/apps]
Size=128
MinSize=16
MaxSize=512
Type=Scalable
Context=Applications

[scalable/places]
Size=128
MinSize=16
MaxSize=512
Type=Scalable
Context=Places
''')
# preview sheet
open('/home/claude/qos-icons/sheet.html','w').write('<body style="background:#888;display:flex;flex-wrap:wrap;gap:16px;padding:20px">'+''.join(f'<img width=96 src="data:image/svg+xml;utf8,{v.replace(chr(35),"%23").replace(chr(10)," ")}">' for v in I.values())+'</body>')
print(len(I))
