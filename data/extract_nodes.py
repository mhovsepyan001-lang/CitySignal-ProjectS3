"""Run python extract.py armenia-261218.osm.pbf with osmium installed."""
import osmium,sys,csv,collections
fields=['wheelchair','tactile_paving','traffic_signals:sound','kerb','ramp:wheelchair']
columns=['node_id','lat','lng','feature','name']+fields+['osm_url']
with open('Yerevan-access.csv','w',encoding='utf-8-sig',newline='') as out:
 w=csv.writer(out);w.writerow(columns)
 counts={f:collections.Counter() for f in fields}
 nodes=osmium.FileProcessor(sys.argv[1],osmium.osm.NODE).with_filter(osmium.filter.KeyFilter(*fields))
 print(nodes.header.get('osmosis_replication_timestamp'))
 for n in nodes:
  if not(40.10<=n.location.lat<=40.26 and 44.40<=n.location.lon<=44.63):continue
  t=n.tags
  for f in fields:
   if f in t:counts[f][t[f]]+=1
  feature=next((k+'='+t[k] for k in ['highway','barrier','public_transport','amenity','shop','entrance','tourism','leisure','railway','office'] if k in t),'other')
  def safe(v):return "'"+v if v.lstrip().startswith(('=','+','-','@')) else v
  w.writerow([n.id,n.location.lat,n.location.lon,feature,safe(t.get('name:en') or t.get('name',''))]+[safe(t.get(f,'')) for f in fields]+['https://www.openstreetmap.org/node/'+str(n.id)])
 print(counts)
