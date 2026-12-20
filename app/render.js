function offlineMap(map){
 map.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · ODbL · Geofabrik');
 const canvas=L.DomUtil.create('canvas','leaflet-layer',map.getPane('tilePane'));
 canvas.style.pointerEvents='none';
 for(const row of streets){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity,a=row[2];
  for(let i=0;i<a.length;i+=2){l=Math.min(l,a[i]);r=Math.max(r,a[i]);t=Math.min(t,a[i+1]);b=Math.max(b,a[i+1]);}
  row.push(l,t,r,b);
 }
 function paint(){
  const z=map.getZoom(),scale=2**(z-19),pad=135,size=map.getSize(),w=size.x+2*pad,h=size.y+2*pad;
  const top=map.containerPointToLayerPoint([-pad,-pad]),d=Math.min(2,devicePixelRatio);
  L.DomUtil.setPosition(canvas,top);
  canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+'px';canvas.style.height=h+'px';
  const ctx=canvas.getContext('2d'),origin=map.project(map.getCenter(),z);
  const X=w/2-(origin.x*360/(256*2**z)-224.5)*372827*scale;
  const Y=h/2-(.766229-Math.PI*(1-2*origin.y/(256*2**z)))*21361415*scale;
  ctx.scale(d,d);ctx.lineCap=ctx.lineJoin='round';
  const labels=[],paths=Array.from({length:8},()=>new Path2D());
  for(const [k,s,a,l,t,r,b] of streets){
   if((k===-1&&z<14)||(k===3&&z<15)||(k===4&&z<13)||r*scale+X<0||b*scale+Y<0||l*scale+X>w||t*scale+Y>h)continue;
   const path=paths[k+1];let x=a[0]*scale+X,y=a[1]*scale+Y;
   path.moveTo(x,y);
   let best=0,pos;
   for(let i=2;i<a.length;i+=2){
    const u=a[i]*scale+X,v=a[i+1]*scale+Y;
    path.lineTo(u,v);
    if(s&&k>=4){
     let len=Math.hypot(u-x,v-y),cx=(x+u)/2,cy=(y+v)/2;
     if(len>best&&cx>pad&&cx<w-pad&&cy>pad&&cy<h-pad){
      best=len;pos=[cx,cy,Math.atan((v-y)/(u-x))||0];
     }
    }
    x=u;y=v;
   }
   if(pos&&best>25&&z+k>=20)labels.push([k,best,s,...pos]);
  }
  ['#dfd9d3','#b4dbb0','#8bcbe6'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fill(paths[i])});
  function stroke(i,c,n){ctx.strokeStyle=c;ctx.lineWidth=n;ctx.stroke(paths[i])}
  const m=2**((z-15)*.72);
  stroke(3,'#8bcbe6',Math.max(2,9*m));
  for(let i=4;i<=7;i++){
   let width=Math.max(1,[1.55,3.4,6,9][i-4]*m);
   if(i>4)stroke(i,i===7?'#dbb789':'#d6d1ca',width+1.6);
   stroke(i,i===7?'#ffdc9f':'white',width);
  }
  const used=[],names=new Set();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;
  for(const [k,len,s,x,y,a] of labels.sort((a,b)=>b[0]-a[0]||b[1]-a[1])){
   if(names.has(s)||s.length>38)continue;
   ctx.font=(k===6?'600 12px':'11px')+' Arial';
   const width=ctx.measureText(s).width;
   if(width>len*2.7)continue;
   let rx=width*Math.abs(Math.cos(a))/2+11,ry=width*Math.abs(Math.sin(a))/2+10;
   if(used.some(([u,v,p,q])=>Math.abs(x-u)<rx+p&&Math.abs(y-v)<ry+q))continue;
   used.push([x,y,rx,ry]);names.add(s);
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.strokeStyle='#fffef8';ctx.fillStyle='#645851';ctx.strokeText(s,0,0);ctx.fillText(s,0,0);ctx.restore();
  }
 }
 map.on('moveend resize',paint);paint();
}
