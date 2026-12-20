from pathlib import Path as P
s=P('index.html').read_text(encoding='utf-8')
for n in ['leaflet.css','style.css','leaflet.js','streets.js','render.js','icons.js','app.js']:
 css=n.endswith('css')
 tag='style' if css else 'script'
 old=f'<link rel="stylesheet" href="{n}">' if css else f'<script src="{n}"></script>'
 s=s.replace(old,f'<{tag}>'+P(n).read_text(encoding='utf-8')+f'</{tag}>')
P('../CitySignal-Visual.html').write_text(s+'<!--'+P('Leaflet-LICENSE').read_text(encoding='utf-8')+P('Lucide-LICENSE').read_text(encoding='utf-8')+'-->',encoding='utf-8')
