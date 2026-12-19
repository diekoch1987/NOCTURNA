import * as T from 'three'
import {mergeGeometries} from '../vendor/utils/BufferGeometryUtils.js'

// Un atlas compartido y una malla por edificio para conservar el recorte de cámara.
export function barrioNocturno(){
 let seed=1907
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const lona=document.createElement('canvas');lona.width=lona.height=2048
 const c=lona.getContext('2d'),atlas=new T.CanvasTexture(lona)
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
 const material=new T.MeshBasicMaterial({map:atlas,vertexColors:true})
 const tinta='#161620',oro='#cd995b',piedra='#988171',cobre='#714036',neon='#79e2de'
 const colores=['#deb260','#fe7762','#4ddac5','#e0c198','#82bde4','#dd789d']
 const locales=['LIBRERÍA SUR','ARREGLOS','LA ESPIGA','FERRETERÍA','FOTO LIMA','LAVADERO','BODEGÓN 33','ÓPTICA','RADIO TAXI','CERRAJERÍA','REPUESTOS','SASTRE','EL ANDÉN','LA ECONÓMICA','CIBER 24','PENSIÓN','CASA ROCA','IMPLANTES','FLORES','REMÍS','TALLER','TORNERÍA','PASAJES','ROTISERÍA']
 const hitos={
  3:['MEGA DRIVE-THRU','#ffab39','PEDIDOS   /   RETIRO    ›'],
  4:['GALERÍA SHINRA','#ff7187','PASEO COMERCIAL'],
  5:['HIERBA VERDE','#66ffb1','FARMACIA   •   24 H'],
  7:['CLUB POLYBIUS','#bf92ff','REALIDAD VIRTUAL'],
  8:['PLAZA CONSTITUCIÓN','#ffdd99','CIUDAD DE BUENOS AIRES'],
  9:['CONSTITUCIÓN','#ffe3ac','LÍNEA ROCA   •   TRENES'],
  11:['EL REVACHOL','#edab69','CAFÉ   •   BAR'],
  12:['CAPILLA BELMONT','#ffcb92','PARROQUIA'],
  14:['TELEDERECHA','#ff5253','CANAL   01   /   EN VIVO'],
  15:['COMISARÍA 16','#88cdff','POLICÍA   •   CONSTITUCIÓN']
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function texto(s,y,size,color){
  c.fillStyle=color;c.font='900 '+size+'px sans-serif';c.textAlign='center';c.fillText(s,128,y,229)
 }
 function tile(i,draw){
  c.save();c.translate(i%8*256,Math.floor(i/8)*256);c.beginPath();c.rect(0,0,256,256);c.clip()
  draw()
  for(let j=0;j<1800;j++)rect(rand()*256,rand()*256,rand()*2+1,rand()*3,pick(['#00000024','#fff6da17']))
  c.restore()
 }
 c.fillStyle='white';c.fillRect(0,0,256,256)
 for(const [i,[s,col,sub]] of Object.entries(hitos))tile(+i,()=>{
  rect(0,0,256,256,tinta);rect(4,12,248,232,col);rect(7,17,242,222,'#171a26')
  c.shadowColor=col;c.shadowBlur=6;texto(s,139,68,col);c.shadowBlur=0;texto(sub,207,32,'#eee4cb')
 })
 locales.forEach((s,j)=>tile(16+j,()=>{
  const col=colores[j%6],cerrado=j%4===1
  rect(0,0,256,256,tinta);rect(7,7,242,55,col);texto(s,47,35,tinta)
  if(cerrado){
   for(let y=72;y<250;y+=7)rect(10,y,236,5,'#50484b')
   c.save();c.rotate(-.18);texto('SUR',214,45,'#cac3aa90');c.restore()
  }else{
   rect(12,71,232,165,'#38292c')
   for(let k=0;k<4;k++){
    for(let l=0;l<14;l++)rect(15+12*l,99+33*k,10,-rand()*23-5,pick(colores))
    rect(12,101+k*33,173,5,'#110f18')
   }
   rect(187,71,8,178,tinta);rect(200,85,38,112,'#44515a');rect(201,150,4,26,oro)
   rect(12,72,231,5,'#fff1ce')
   rect(12,78,230,143,'#15203155');rect(93,74,5,160,tinta)
  }
 }))
 for(let i=40;i<56;i++)tile(i,()=>{
  rect(0,0,256,256,'#c0b5a8')
  for(let j=0;j<140;j++)rect(rand()*256,rand()*256,rand()*9,rand()*70,'#281b2510')
  if(i===55)return
  const col=i%3===0?'#f6b464':i%5===0?'#88b4c9':'#272838'
  rect(38,29,181,211,'#696064');rect(44,37,169,187,tinta)
  for(let x of [52,132])for(let y of [44,103])rect(x,y,72,y===44?51:113,col)
  for(let x=55;x<204;x+=9)rect(x,45,3,166,'#150c2022')
  rect(45,192,166,31,'#14152785')
  if(i%4===1)for(let y=40;y<180;y+=9)rect(44,y,168,7,'#42404b')
  rect(28,224,200,10,'#faf1de')
 })
 tile(56,()=>{
  rect(0,0,256,256,'#302933');rect(50,10,156,246,tinta);rect(62,18,132,230,'#654539')
  for(let x of [72,134])rect(x,30,51,139,'#d1975b')
  for(let x=78;x<186;x+=13)rect(x,30,4,140,tinta)
  rect(203,113,23,42,'#111528');rect(206,119,17,7,neon)
 })
 tile(57,()=>{
  rect(0,0,256,256,tinta);c.fillStyle='#ffe2ad';c.beginPath();c.arc(128,128,116,0,Math.PI*2);c.fill()
  c.translate(128,128)
  for(let j=0;j<12;j++){rect(-3,-106,6,16,tinta);c.rotate(Math.PI/6)}
  c.rotate(.55);rect(-4,-82,8,87,tinta);c.rotate(-2.68);rect(-6,-63,12,68,tinta)
 })
 tile(58,()=>{
  rect(0,0,256,256,tinta)
  for(let y=0;y<256;y+=10)rect(4,y,248,7,'#4d535d')
  texto('16',167,110,'#d4d5d5')
 })
 tile(59,()=>{
  rect(0,0,256,256,'#441827');texto('ORDEN',61,53,'#ffdeba');texto('01',166,90,'#ffcba6');texto('Y PROGRESO',227,30,'#ffdeba')
 })
 // Vidrieras específicas de los destinos del plano.
 const escaparate={3:1,4:2,5:6,7:10,9:13,11:60,12:61,14:62,15:63}
 for(const [key,idx] of Object.entries(escaparate))tile(idx,()=>{
  const id=+key,col=hitos[id][1]
  rect(0,0,256,256,'#151221')
  for(let j=0;j<75;j++)rect(10,12+j*3,236,3,col+Math.floor(115-j).toString(16))
  if(id===5){
   for(let j=0;j<4;j++){
    for(let k=0;k<12;k++){
     const x=16+k*19,y=64+j*49
     rect(x,y-32,15,31,'#dde8d5');rect(x,y-18,15,7,pick([col,'#348893','#db7052']))
    }
    rect(10,64+j*49,236,5,tinta)
   }
  }else if(id===3){
   for(let j=0;j<3;j++){
    rect(16+j*76,34,70,79,tinta)
    for(let k=0;k<4;k++)rect(24+j*76,48+k*14,48-k*3,4,col)
   }
   rect(6,166,244,90,cobre);texto('RETIRO',212,31,'#ffdab3')
  }else if(id===7||id===4){
   for(let k=0;k<7;k++){c.strokeStyle=col;c.lineWidth=2;c.strokeRect(15+k*15,16+k*14,226-k*30,240-k*27)}
   rect(82,80,92,125,tinta);texto(id===7?'VR':'◇',161,54,col)
  }else if(id===9||id===14||id===15){
   rect(18,52,220,81,tinta);texto(id===9?'ROCA':id===15?'GUARDIA':'EN VIVO',103,33,col)
   for(let k=0;k<4;k++){rect(24+k*58,167,30,89,'#272933');rect(25+k*58,173,28,7,col)}
  }else{
   for(let k=0;k<5;k++){
    rect(26+k*46,8,5,223,tinta)
    rect(13+k*46,115,29,51,pick([oro,'#8e3b32','#da8956']))
   }
   rect(8,171,240,85,'#2a1920')
   if(id===11)texto('CAFÉ',217,32,oro)
  }
  rect(8,7,240,6,col)
 })
 let negocio=0
 const pi=Math.PI
 function lote(root){
  const parts=[]
  let a=0,x0=0,z0=0
  function eje(x,z,angle){a=angle;x0=x;z0=z}
  function add(geo,x,y,z,col,i=0){
   const uv=geo.attributes.uv,n=uv.count,colors=new Float32Array(3*n),base=new T.Color(col)
   for(let k=0;k<n;k++){
    uv.setXY(k,((i%8)*256+3+uv.getX(k)*250)/2048,1-(Math.floor(i/8)*256+253-uv.getY(k)*250)/2048)
    const f=1+.15*geo.attributes.normal.getY(k)
    colors.set([base.r*f,base.g*f,base.b*f],k*3)
   }
   geo.setAttribute('color',new T.BufferAttribute(colors,3))
   geo.translate(x,y,z);geo.rotateY(a);geo.translate(x0,0,z0);parts.push(geo)
  }
  const b=(col,x,y,z,w,h,d,tilt=0)=>add(new T.BoxGeometry(w,h,d).rotateX(tilt),x,y,z,col)
  const panel=(i,x,y,z,w,h,col='#fff')=>add(new T.PlaneGeometry(w,h),x,y,z,col,i)
  function fin(){
   const mesh=new T.Mesh(mergeGeometries(parts),material);root.add(mesh)
   parts.forEach(p=>p.dispose())
  }
  return {b,panel,add,eje,fin}
 }
 function edificio(g,id,W,D,H,lejano=false){
  const {b,panel,eje,fin,add}=lote(g)
  const pared=pick(['#705452','#665a50','#59474d','#435362','#52515c','#735e49'])
  const base=id===14?'#283042':id===9?'#796355':pared
  b(base,0,H/2,0,W,H,D)
  b(tinta,0,H,0,W+.26,.26,D+.26)
  b(piedra,0,H-.28,0,W+.19,.14,D+.19)
  if(!id&&rand()<.66){
   const u=W*.19
   b(tinta,u,H+.52,0,1.7,1,1.7)
   add(new T.CylinderGeometry(1,1,1.55,10),u,H+1.65,0,'#3b383d')
   add(new T.CylinderGeometry(.16,1.12,.4,10),u,H+2.62,0,tinta)
  }
  for(let side=0;side<(lejano?1:4);side++){
   const w=side%2?D:W,d=(side%2?W:D)/2,ang=side*pi/2
   eje(Math.sin(ang)*d,Math.cos(ang)*d,ang)
   const col=hitos[id]?.[1]
   const principal=id&&side===0, station=principal&&id===9
   const pisos=Math.max(0,Math.floor((H-3.65)/2.65)),h=(H-3.65)/Math.max(1,pisos)
   const cols=Math.max(1,Math.round(w/3)),cw=w/cols
   for(let j=0;j<pisos;j++){
    const y=3.65+h*(j+.5)
    b(tinta,0,y-h/2,.04,w,.13,.16)
    for(let k=0;k<cols;k++){
     const x=(k+.5)*cw-w/2
     if(station&&Math.abs(x)<8)continue
     if(id===14){
      b(tinta,x,y,.05,cw-.1,h-.13,.1)
      for(let f of [-1,0,1])b(pick(['#385370','#1f2735','#1e2634','#cea776']),x+f*cw*.31,y,.115,cw*.29,h-.4,.04)
     }else{
      panel(40+Math.floor(rand()*15),x,y,.016,cw-.035,h-.16,base)
      if(!lejano&&j===0&&k%2===0){
       b(tinta,x,y-h*.37,.28,cw*.81,.13,.65)
       b(tinta,x,y-h*.37+.76,.57,cw*.81,.06,.05)
       for(let q=-4;q<=4;q++)b(tinta,x+q*cw*.095,y-h*.37+.38,.57,.035,.76,.04)
      }
     }
    }
   }
   const bays=principal&&!station?3:Math.max(1,Math.round(w/5.6)),u=w/bays
   for(let k=0;k<bays;k++){
    const x=(k+.5)*u-w/2
    if(principal&&(id!==9||Math.abs(x)<9)){
     b(tinta,x,1.6,.035,u-.08,3.2,.09)
     for(let s of [-1,1]){
      b(id===12?'#a65439':'#334250',x+s*u*.21,1.45,.1,u*.39,2.74,.05)
      b(hitos[id][1],x+s*u*.21,2.55,.14,u*.36,.06,.03)
      b(oro,x+s*.23,1.19,.16,.044,.46,.06)
     }
     if(k!==Math.floor(bays/2)){
      panel(escaparate[id],x,1.39,.195,u*.93,2.65)
      b(tinta,x,.18,.24,u*.96,.31,.46)
      b(col,x,.37,.29,u*.94,.036,.08)
     }else for(const s of [-1,1]){
      b(tinta,x+s*u*.24,1.75,.17,u*.31,1.42,.06)
      b(col,x+s*u*.24,1.84,.205,u*.27,.07,.03)
     }
    }else{
     const puerta=rand()<.24
     panel(puerta?56:16+((negocio++*7)%24),x,1.67,.035,u-.17,3.32,'#dbc5b5')
     if(!puerta&&!lejano){
      const col=pick([cobre,'#24524f','#30384b'])
      b(col,x,2.49,.39,u-.19,.1,.82,.19)
      b(col,x,2.32,.78,u-.19,.22,.06)
      b(oro,x,2.22,.79,u-.18,.04,.05)
     }
    }
    b(base,x-u/2+.1,1.76,.09,.21,3.5,.2)
   }
   b(tinta,0,3.55,.1,w,.24,.32)
   if(!principal)continue
   if(id===3||id===11)for(let j=0;j<24;j++)b(j%2?cobre:'#d3b48d',(j-11.5)*w/24,2.8,.67,w/24,.09,1.07,.21)
   b(tinta,0,3.53,.62,station?24:w, .27,1.53)
   b(col,0,3.42,1.4,station?24:w,.06,.06)
   const ancho=Math.min(w*.8,station?11:8)
   b(tinta,0,3.5,1.41,ancho+.1,1.44,.12)
   panel(id,0,3.5,1.49,ancho,1.39)
   if(station||id===12){
    const r=station?6:2.9
    b(base,0,H*.57,.29,2*r+1,H*.85,.54)
    for(let i=-10;i<=10;i++){
     const h=1.35+r*Math.sqrt(1-(i/10)**2)
     b(i%4?'#976949':'#d4a465',i*r*.095,4.3+h/2,.63,r*.084,h,.12)
    }
    for(const s of [-1,1]){
     b(base,s*(r+1),H*.55,.6,1.5,H*1.1,1.32)
     b(tinta,s*(r+1),H*1.1,.6,1.9,.39,1.62)
     add(new T.CylinderGeometry(.08,1.3,2,4).rotateY(pi/4),s*(r+1),H*1.1+1,.6,tinta)
    }
    if(station)panel(57,0,9.5,.78,2.8,2.8)
    else{b(oro,0,8.3,.81,.21,3.8,.12);b(oro,0,9,.81,2,.22,.13)}
   }
   if(id===5){
    b(col,0,5.6,.7,2.06,.64,.32);b(col,0,5.6,.7,.64,2.06,.32)
   }
   if(id===14){
    panel(14,0,H-1.9,.3,13,2.5)
    for(let s of [-1,1]){
     panel(59,s*5.6,7,.32,3,5)
     b(tinta,s*5,H+2,0,.16,4,.15);b(col,s*5,H+4,0,.2,.2,.2)
    }
   }
   if([3,4,7,11,15].includes(id))for(const s of [-1,1]){
    b(col,s*(w/2-.27),H/2,.26,.11,H-.25,.16)
    if(id===7||id===4)for(let n=0;n<4;n++)b(col,s*(w/2-.66-n*.32),5.8,.22,.08,2.85,.12)
   }
  }
  fin()
 }
 function entorno(scene){
  const exterior=new T.Group();scene.add(exterior)
  const {b,panel,add,fin,eje}=lote(exterior)
  for(const s of [-1,1])for(const t of [-1,1]){
   const x=34.5+s*14,z=20+t*6
   b('#263f37',x,.83,z,18.98,.12,6.94)
   for(const j of [-1,0,1]){
    const u=x+j*6+rand(),v=z+rand()*2-1,h=3+rand()*2
    add(new T.CylinderGeometry(.14,.3,h,7),u,h/2+.8,v,'#423238')
    for(let k=-1;k<=1;k++){
     const geo=new T.DodecahedronGeometry(1).scale(1.55,1.6+rand(),1.6)
     geo.setIndex([...Array(geo.attributes.position.count).keys()])
     add(geo,u+k*1.33,h+1-Math.abs(k)*.68,v+rand(),pick(['#233d3c','#344e41','#423650','#29483d']))
    }
   }
   for(const k of [-1,1]){
    const v=z-t*2.84,u=x+k*4.45
    b(cobre,u,1.02,v,2.9,.15,.55);b(cobre,u,1.37,v+t*.24,2.9,.56,.12)
    for(const q of [-1,1])b(tinta,u+q,1.1,v,.1,.55,.48)
   }
   b(tinta,x-s*8.8,2.24,z-t*2.95,.13,4.5,.13)
   b(oro,x-s*8.8,4.46,z-t*2.95,.72,.22,.72)
   b('#ffe6af',x-s*8.8,4.22,z-t*2.95,.43,.45,.43)
  }
  eje(10,16,-pi/2);b(tinta,0,1.23,0,.13,2.45,.13);b(tinta,0,2,0,3,.83,.15);panel(8,0,2,.09,2.95,.78)
  for(let i=0;i<4;i++){
   const a=i*pi/2
   eje(-Math.sin(a)*64,-Math.cos(a)*64,a)
   for(let j=-5;j<=5;j++){
    if(j===0)continue
    const x=j*11.9,h=10+rand()*16
    b('#292d3c',x,h/2,-20,11.6,h,10)
    for(let y=4;y<h-1;y+=3)for(let k=-2;k<=2;k++)b(pick(['#474052','#ba8458','#1c2032']),x+k*2.15,y,-14.9,1.19,1.42,.14)
   }
   for(let j=-4;j<=4;j++){
    if(!j)continue
    const g=new T.Group();exterior.add(g)
    g.rotation.y=a;g.position.set(j*15*Math.cos(a)-74*Math.sin(a),0,-j*15*Math.sin(a)-74*Math.cos(a))
    edificio(g,0,14.92,11,8+Math.floor(rand()*5)*3,true)
   }
  }
  fin()
  return exterior
 }
 return {edificio,entorno}
}
