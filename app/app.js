"use strict";const $=id=>document.getElementById(id);
const map=L.map('map',{zoomControl:false,minZoom:12,maxZoom:18,zoomAnimation:false,maxBounds:[[40.065,44.35],[40.31,44.68]],maxBoundsViscosity:1}), pins=L.layerGroup().addTo(map);
function reset(){map.setView([40.18435,44.514],map.getSize().y>490?15:map.getSize().y>270?14:13)}
L.control.zoom({position:'topright'}).addTo(map);reset();map.on("resize",()=>map.invalidateSize());
$('reset').onclick=reset;
offlineMap(map);
const kinds=['Damaged sidewalk','Missing ramp','Blocked crossing','Damaged tactile paving','Broken lift','Missing audio signal','Temporary obstacle','Other barrier'];
const states=['Submitted','Under review','In progress','Resolved'];
for(const [items,ids] of [[kinds,['category','filter']],[states,['status','progress']]])for(const id of ids)for(const v of items)$(id).add(new Option(v,v));
function text(parent,tag,value){
 const node=document.createElement(tag);node.textContent=value;parent.append(node);return node
}
const samples=[
 ['Tumanyan Street',40.184,44.5133,1,0,'A raised curb leaves no step-free path to the crossing.'],
 ['Northern Avenue',40.1822,44.5144,0,1,'Loose paving blocks the walking path.'],
 ['Freedom Square',40.1844,44.5161,2,2,'Construction fencing blocks the crossing.'],
 ['Cascade approach',40.189,44.514,3,0,'Tactile paving stops before the crossing.'],
 ['Republic Square',40.178,44.5126,5,3,'The pedestrian signal has no audible cue.'],
 ['Saryan Street',40.1846,44.5055,6,1,'A temporary fence blocks the sidewalk.'],
 ['Circular Park',40.1815,44.522,0,3,'A broken section of paving limits access.'],
 ['Mashtots Avenue',40.180,44.505,4,0,'The public lift is out of service.']
].map(([place,lat,lng,k,s,note],i)=>({place,lat,lng,kind:kinds[k],note,id:'sample-'+i,photo:'',history:[{state:states[s],note:'Fictional demonstration',time:Date.now()-(i+1)*3600000}]}));
let demo=true,city=false,db,records=[],current,placing=false;
const data=()=>demo?samples:records,last=r=>r.history.at(-1);
const dbOpen=indexedDB.open('CitySignal1',1);
dbOpen.onupgradeneeded=()=>dbOpen.result.createObjectStore('cases',{keyPath:'id'});
dbOpen.onsuccess=()=>{db=dbOpen.result;const get=db.transaction('cases').objectStore('cases').getAll();get.onsuccess=()=>{records=get.result;demo=!records.length;draw();if(records.length)fitReports(records)}};
dbOpen.onerror=()=>alert('Browser storage unavailable. Export your work before closing.');
function store(rows,remove=false){
 if(demo||!db)return;
 const t=db.transaction('cases','readwrite'),o=t.objectStore('cases');
 for(const r of rows)remove?o.delete(r.id):o.put(r);
 t.onabort=()=>alert('Storage failed. Export your work now.');
}
// DBSCAN with spherical distances. The neighborhood includes the point itself.
function clusters(rows,eps=250,min=3){
 const labels=new Array(rows.length),groups=[];
 function nearby(i){const ids=[];rows.forEach((r,j)=>{if(map.distance(rows[i],r)<=eps)ids.push(j)});return ids}
 rows.forEach((r,i)=>{
  if(labels[i]!==undefined)return;
  const queue=new Set(nearby(i));
  if(queue.size<min){labels[i]=-1;return}
  const id=groups.length;groups.push([]);labels[i]=id;
  for(const j of queue){
   if(labels[j]===-1)labels[j]=id;
   if(labels[j]!==undefined)continue;
   labels[j]=id;const neighbors=nearby(j);
   if(neighbors.length>=min)for(const n of neighbors)queue.add(n);
  }
 });
 labels.forEach((v,i)=>{if(v>=0)groups[v].push(rows[i])});return groups;
}
function clearFilters(){$('filter').value=$('progress').value=''}
const symbols=['footprints','route','construction','grip','arrow-up-down','audio-lines','traffic-cone','map-pin'];
function fitReports(rows){
 if(rows.length)map.fitBounds(rows.map(r=>[r.lat,r.lng]),{padding:[65,75],maxZoom:16,animate:false})
}
function draw(){
 $('pick').hidden=!placing;
 $('map').classList.toggle('placing',placing);
 pins.clearLayers();$('list').replaceChildren();$('stats').replaceChildren();
 $('mode').textContent=demo?'Sample reports':'Local reports';
 $('heading').textContent=city?'Case review':'Barrier reports';
 $('examples').textContent=demo?'My reports':'View examples';
 $('city').setAttribute('aria-pressed',city);$('citizen').setAttribute('aria-pressed',!city);
 $('add').hidden=city;
 $('intro').textContent=city?'Review open cases. Dashed circles mark groups of at least 3 reports within a 250 m DBSCAN neighborhood.':'Select a pin to see details or tap a street to report a barrier.';
 $('notice').textContent=(demo?'Fictional examples. ':'')+(db?'Local demo. Nothing is sent to the city.':'Storage unavailable. Export before closing.');
 $('hint').textContent='Tap the exact spot or move the map under the crosshair.';
 $('legend').replaceChildren();
 states.forEach((name,i)=>{
  const btn=text($('legend'),'button',name);btn.className='s'+i;btn.setAttribute('aria-pressed',$('progress').value===name);
  btn.onclick=()=>{$('progress').value=$('progress').value===name?'':name;draw()};
 });
 const rows=data().filter(r=>(!$('filter').value||r.kind===$('filter').value)&&(!$('progress').value||last(r).state===$('progress').value)).sort((a,b)=>last(b).time-last(a).time);
 const active=rows.filter(r=>last(r).state!=='Resolved'),groups=city?clusters(active):[];
 for(const [label,n,symbol] of [['Open',active.length,'clock'],['Resolved',rows.length-active.length,'circle-check'],city?['Clusters',groups.length,'layers']:['Total',rows.length,'map-pinned']]){
  const tile=text($('stats'),'div','');tile.innerHTML=icon(symbol);text(tile,'b',n);text(tile,'span',label)
 }
 for(const group of groups){
  const center=L.latLngBounds(group).getCenter();
  L.circle(center,{radius:Math.max(...group.map(r=>map.distance(center,r)))+55,color:'#ac502a',fillOpacity:.17,dashArray:'5 5',interactive:false}).addTo(pins);
 }
 $('msg').textContent=rows.length+' shown';
 if(!rows.length){
 const box=text($('list'),'div','');box.className='empty';box.innerHTML=icon('map-pin-plus');text(box,'h3',data().length?'No matching reports':'No local reports yet');
 text(box,'p',data().length?'Try another category or status.':city?'Use Citizen mode to add a report.':'Click a street on the map, describe the barrier and save it here.');
 if(data().length)text(box,'button','Clear filters').onclick=()=>{clearFilters();draw()};
 }
 rows.forEach((r,i)=>{
  const s=states.indexOf(last(r).state),card=text($('list'),'button','');card.className='card s'+s;
  const sym=icon(symbols[kinds.indexOf(r.kind)]);
  if(r.photo){const img=text(card,'img','');img.alt='';img.src=r.photo}else{text(card,'i','').innerHTML=sym}
  const copy=text(card,'div','');text(copy,'b',r.kind);text(copy,'em',r.place);
  text(card,'strong',last(r).state);
  card.onclick=()=>show(r);
  const markerIcon=L.divIcon({className:'pin s'+s,iconSize:[39,39],iconAnchor:[19,43],html:'<i>'+sym+'</i>'});
  const pin=L.marker([r.lat,r.lng],{icon:markerIcon,title:r.kind+' · '+last(r).state}).addTo(pins).on('click',()=>show(r));
  const el=pin.getElement();el.setAttribute('aria-label',r.kind+' '+r.place+' '+last(r).state);
  const tt=document.createElement('span');tt.textContent=r.kind+' · '+r.place;pin.bindTooltip(tt,{direction:'top',offset:[0,-43]});
  pin.on('mouseover',()=>card.classList.add('highlight')).on('mouseout',()=>card.classList.remove('highlight'));
  card.onmouseenter=card.onfocus=()=>{el.classList.add('highlight');pin.openTooltip()};
  card.onmouseleave=card.onblur=()=>{el.classList.remove('highlight');pin.closeTooltip()};
 });
}
function show(r){
 current=r;map.panTo([r.lat,r.lng]);$('title').textContent=r.kind;$('id').textContent=(demo?'EXAMPLE ':'CASE ')+r.id.slice(0,8);
 const box=$('info');box.replaceChildren();text(box,'b',r.place);text(box,'p',r.lat.toFixed(5)+', '+r.lng.toFixed(5));text(box,'p',r.note);
 if(r.photo){const img=text(box,'img','');img.src=r.photo;img.alt=r.kind+' at '+r.place}
 for(const h of [...r.history].reverse()){
  const item=text(box,'article','');item.className='s'+states.indexOf(h.state);text(item,'b',h.state);text(item,'p',new Date(h.time).toLocaleString());text(item,'p',h.note)
 }
 $('review').hidden=!city;$('status').value=last(r).state;$('response').value='';$('remove').hidden=demo||city;
 $('detail').showModal();
}
$('review').onsubmit=e=>{
 e.preventDefault();current.history.push({state:$('status').value,note:$('response').value.trim(),time:Date.now()});
 store([current]);$('detail').close();draw();$('msg').textContent='Case updated locally.'
};
$('remove').onclick=()=>{
 if(confirm('Delete this report and its photo from this browser?')){
 records=records.filter(r=>r!==current);store([current],true);$('detail').close();draw()}
};
function mode(b){city=b;placing=false;clearFilters();draw()}
$('citizen').onclick=()=>mode(false);$('city').onclick=()=>mode(true);
$('examples').onclick=()=>{demo=!demo;reset();mode(city);if(!demo)fitReports(records)};
$('filter').onchange=$('progress').onchange=draw;
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function create(p){
 if(city)return;
 if(demo){demo=false;clearFilters()}
 placing=false;draw();$('report').reset();$('preview').hidden=true;$('error').textContent='';
 $('lat').value=p.lat.toFixed(6);$('lng').value=p.lng.toFixed(6);$('coordinates').textContent='Map pin · '+p.lat.toFixed(5)+', '+p.lng.toFixed(5)+'   (edit)';$('create').showModal()
}
map.on('click',e=>create(e.latlng));
$('add').onclick=()=>{placing=true;draw();$('center').hidden=false;map.getContainer().focus();$('map').scrollIntoView({block:'nearest'});$('center').focus()};
$('center').onclick=()=>{create(map.getCenter());$('center').hidden=true};
async function resizePhoto(file){
 if(file.size>15000000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error();
 const source=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(source.width,source.height));
 c.width=Math.max(1,source.width*s);c.height=Math.max(1,source.height*s);
 c.getContext('2d').drawImage(source,0,0,c.width,c.height);source.close();return c.toDataURL('image/jpeg',.78)
}
$('photo').onchange=async()=>{
 $('preview').hidden=true;$('error').textContent='';const f=$('photo').files[0];if(!f)return;
 $('submit').disabled=true;
 try{const url=await resizePhoto(f);if(f===$('photo').files[0]){$('preview').src=url;$('preview').hidden=false}}
 catch{$('error').textContent='Choose a valid JPEG, PNG or WebP under 15 MB.';$('photo').value=''}
 finally{$('submit').disabled=false}
};
$('report').onsubmit=e=>{
 e.preventDefault();if(!$('note').value.trim())return;
 const r={id:crypto.randomUUID(),lat:+$('lat').value,lng:+$('lng').value,place:$('place').value.trim(),kind:$('category').value,note:$('note').value.trim(),photo:$('preview').hidden?'':$('preview').src,history:[{state:states[0],note:'Unverified citizen observation',time:Date.now()}]};
 records.push(r);store([r]);$('create').close();clearFilters();map.panTo([r.lat,r.lng]);draw();$('msg').textContent='Saved locally • Case '+r.id.slice(0,8)
};
$('save').onclick=()=>{
 if(!records.length)return alert('No local reports to export. Sample reports are excluded.');
 const a=document.createElement('a');a.download='CitySignal-reports.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(records)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
$('load').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 try{
  const f=$('file').files[0];if(f.size>50000000)throw Error();
  const arr=JSON.parse(await f.text()),ids=new Set(records.map(r=>r.id)),newRows=[];
  const ok=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n;
  if(!Array.isArray(arr))throw Error();
  for(const r of arr){
   if(!ok(r.id,36)||!/^[-a-f0-9]{36}$/.test(r.id)||!ok(r.place,85)||!ok(r.note,400)||!kinds.includes(r.kind)||!Number.isFinite(r.lat)||r.lat<40.065||r.lat>40.31||!Number.isFinite(r.lng)||r.lng<44.35||r.lng>44.68||!Array.isArray(r.history)||!r.history.length||!r.history.every(h=>states.includes(h.state)&&ok(h.note,160)&&Number.isSafeInteger(h.time))||typeof r.photo!=='string'||(r.photo&&!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(r.photo)))throw Error();
   if(!ids.has(r.id)){ids.add(r.id);newRows.push(r)}
  }
  demo=false;$('manage').close();fitReports(newRows);
  store(newRows);records.push(...newRows);clearFilters();draw();$('msg').textContent=newRows.length+' new reports imported.'
 }catch{alert('Choose a valid CitySignal export under 50 MB.')}
 $('file').value=''
};
draw();
$('help').onclick=()=>$('guide').showModal();
$('files').onclick=()=>$('manage').showModal();
$('cancel').onclick=()=>{placing=false;draw()};
const directory=new Map([['Republic Square',[40.17767,44.5126]],['Cascade Complex',[40.1911,44.5156]],['Yerevan Opera Theatre',[40.1852,44.515]],['Freedom Square',[40.1845,44.515]]]);
for(const [k,name,a] of streets){
 if(k<4||!name||directory.has(name))continue;
 const x=a[0]/372827+44.5,y=Math.atan(Math.sinh(.766229-a[1]/21361415))*180/Math.PI;
 if(y>40.065&&y<40.31&&x>44.35&&x<44.68)directory.set(name,[y,x])
}
function search(){
 const term=$('search').value.trim().toLowerCase(),box=$('results');box.replaceChildren();box.hidden=!term;
 if(!term)return;
 for(const [name,coords] of directory){
  if(!name.toLowerCase().includes(term))continue;
  const b=text(box,'button',name);b.onclick=()=>{$('search').value=name;box.hidden=true;map.setView(coords,17,{animate:false})};
  if(box.childElementCount>=5)break
 }
 if(!box.childElementCount)text(box,'p','No match in the offline map.')
}
$('search').oninput=$('search').onfocus=search;
$('search').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()};
document.addEventListener('click',e=>{if(!$('searchBox').contains(e.target))$('results').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('results').hidden=true;if(placing){placing=false;draw()}}});
