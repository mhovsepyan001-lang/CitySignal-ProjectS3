# pip install osmium. Run with a Geofabrik Armenia .osm.pbf path as argument.
import osmium as o,math,json,sys,collections
lines=[]; sights=[]
def xy(x,y):
 return round((x-44.5)*372827),round((.766229-math.asinh(math.tan(math.radians(y))))*21361415)
def name(t):return t.get('name:en') or t.get('name','')
class Extract(o.SimpleHandler):
 def node(self,n):
  x,y=n.location.lon,n.location.lat
  if 44.475<x<44.55 and 40.15<y<40.215 and name(n.tags) and (n.tags.get('tourism')=='museum' or n.tags.get('station')=='subway' or n.tags.get('amenity')=='theatre'):
   sights.append([name(n.tags),y,x])
 def way(self,w):
  if len(w.nodes)<2:return
  n=w.nodes[0]
  if not n.location.valid() or not (44.31<n.lon<44.72 and 40.03<n.lat<40.35):return
  t=w.tags; h=t.get('highway','');s=name(t)
  if h in ['primary','secondary','trunk','motorway','primary_link','trunk_link']:k=6
  elif h in ['tertiary','secondary_link','pedestrian']:k=5
  elif h in ['residential','unclassified','living_street','tertiary_link']:k=4
  elif h in ['service','steps','footway','path','cycleway'] and 44.46<n.lon<44.56 and 40.14<n.lat<40.225:k=3
  elif t.get('waterway') in ['river','stream','canal']:k=2
  elif w.is_closed() and t.get('natural')=='water':k=1
  elif w.is_closed() and (t.get('landuse') in ['grass','forest','recreation_ground','meadow','village_green','cemetery'] or t.get('leisure') in ['park','garden','pitch'] or t.get('natural') in ['wood','grassland','scrub']):k=0
  elif 'building' in t and 44.487<n.lon<44.54 and 40.164<n.lat<40.204:
   if (t.get('tourism')=='museum' or t.get('amenity')=='theatre') and s:sights.append([s,n.lat,n.lon])
   k=-1
  else:return
  pts=[]
  for p in w.nodes:
   if p.location.valid():pts.extend(xy(p.lon,p.lat))
  if len(pts)>3:lines.append([k,s if k>=4 or k==0 else '',pts])
Extract().apply_file(sys.argv[1],locations=True,idx='flex_mem')
print(collections.Counter(r[0] for r in lines),sights[:18])
open('streets.js','w',encoding='utf-8').write('const streets='+json.dumps(sorted(lines,key=lambda a:a[0]),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';')
json.dump(sights,open('sights.json','w'),ensure_ascii=False)
