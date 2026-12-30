import {estero} from './trazado.js'
import {plaza} from './paseo.js'
import {luces} from './noche.js'
import {frente,medianeras} from './frentes.js'
import * as T from 'three'
import {mergeGeometries} from '../vendor/utils/BufferGeometryUtils.js'

// Un atlas compartido y una malla por edificio para conservar el recorte de cámara.
export function barrioNocturno(combate=false){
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
  7:['CLUB POLYBIUS','#ff9321','REALIDAD VIRTUAL'],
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
  rect(-4,-105,8,110,tinta);c.rotate(-2.094);rect(-6,-63,12,68,tinta)
 })
 // Los emblemas proceden de las fichas de identidad, no de una reinterpretación.
 const marcas=Promise.all([['POLICIA',58,225,500,741,916],['pvn',59,364,359,792,1055]].map(async ([nombre,id,u,v,w,h])=>{
  const img=await new T.ImageLoader().loadAsync(new URL('../galeria/arte/logos/'+nombre+'.jpg',import.meta.url).href)
  const x=id%8*256,y=Math.floor(id/8)*256
  c.drawImage(img,u,v,w,h,x,y,256,256)
  if(id===58){
   const data=c.getImageData(x,y,256,256)
   for(let i=0;i<data.data.length;i+=4){
    if(data.data[i]>215&&data.data[i+2]>201)data.data.set([157,142,124],i)
   }
   c.putImageData(data,x,y)
  }
  atlas.needsUpdate=true
 }))
 // Contrafrentes del pasaje. Ladrillo del club y revoque de servicio.
 for(const id of [60,61])tile(id,()=>{
  rect(0,0,256,256,'#332937')
  for(let j=0;j<16;j++)for(let k=-1;k<8;k++){
   const x=k*32+(j%2)*16
   rect(x,j*16,31,15,pick(id===60?['#683932','#713937','#593238','#633135']:['#424357','#454456','#404051']))
   rect(x,j*16,31,1,'#ffffff17')
   rect(x+rand()*22,j*16,2,rand()*15,'#0d121e32')
  }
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
 // El mosaico 18 se reserva para locales genéricos. HAZUKI usa rótulos propios.
 hitos[18]=['HAZUKI','#ffbf49','SUPERMERCADO']
 function edificio(g,id,W,D,H,lejano=false){
  const {b,panel,eje,fin,add}=lote(g)
  const pared=pick(['#705452','#665a50','#59474d','#435362','#52515c','#735e49'])
  const tipo=Math.abs(Math.round(g.position.x*3+g.position.z+H))%4
  const farmacia=id===5&&!combate
  const servicio=cara=>id===7&&cara!==0||id===5&&cara===2||id===4&&cara===1
  if(!lejano){
   if(id&&id!==7&&!farmacia){
    const {foco,fin}=luces(g),color={5:0x4effad,14:0xbc83ff,15:0xc3dfff}[id]||0xffa24b
    foco(0,3.56,D/2+1.05,W*.91,3.11,color,.28,0)
    for(const s of [-1,1]){
     foco(s*W*.26,.034,D/2+1.54,5.44,5.22,color,.48)
     foco(s*W*.26,2.24,D/2+.88,4.92,4.12,color,.28,0)
    }
    fin()
   }
   const caras=(id?[1,2,3]:[0,1,2,3]).filter(cara=>!servicio(cara))
   if(id!==12&&caras.length)medianeras(g,W,D,H,tipo,caras)
  }
  const base=id===7?'#733f39':id===14?'#283042':id===9?'#796355':pared
  if(id===12){
   b(base,0,2.5,0,W,5,D)
   b('#623837',0,5.75,0,7.55,2.26,D)
   for(const s of [-1,1])add(new T.BoxGeometry(5.41,.39,D+.09).rotateZ(-s*.69),s*1.91,7.63,0,tinta)
   b(piedra,0,9.16,-4,2.36,4.66,2.36)
   add(new T.CylinderGeometry(.06,2,1.78,4).rotateY(pi/4),0,11.98,-4,tinta)
   frente(g,id,W,D,H,hitos[id],panel);fin();return
  }
  if(!lejano&&!id&&tipo===0){
   // Vivienda profunda, dos cuerpos y patio de aire y luz.
   for(const s of [-1,1]){
    b(base,0,H*.5,s*(D*.25+1),W,H,D*.5-2)
    b(base,s*(W*.5-.64),H*.5,0,1.28,H,4)
   }
   b(tinta,0,.085,0,W,.17,D)
  }else if(farmacia){
   // Reservar el hueco del escaparate sobre Lima sin alterar el lote.
   b(base,0,H/2,-1.41,W,H,D-2.82)
   for(const s of [-1,1])b(base,s*(W/2-.05),H/2,D/2-1.41,.1,H,2.82)
   b(base,0,H-.09,D/2-1.41,W,.18,2.82)
  }else if(id===7){
   // Reservar la profundidad del acceso y las vidrieras del club.
   b(base,0,H/2,-1.34,W,H,D-2.68)
   // Solo se profundiza la franja de la vidriera (2,5 m libres hasta el cristal).
   for(const [a,c] of [[-W/2,-6.3],[-1.13,W/2]])b(base,(a+c)/2,H/2,D/2-1.98,c-a,H,1.4)
   for(const s of [-1,1])b(base,s*(W/2-.05),H/2,D/2-.64,.1,H,1.28)
  }else b(base,0,H/2,0,W,H,D)
  for(const s of [-1,1]){
   b(tinta,0,H,s*D*.5,W+.18,.26,.26)
   b(piedra,s*W*.5,H-.12,0,.19,.21,D+.19)
  }
  if(!id&&rand()<.66){
   const u=W*.19,v=tipo===0?D*.28:0
   b(tinta,u,H+.52,v,1.7,1,1.7)
   add(new T.CylinderGeometry(1,1,1.55,10),u,H+1.65,v,'#3b383d')
   add(new T.CylinderGeometry(.16,1.12,.4,10),u,H+2.62,v,tinta)
  }
  for(let side=0;side<(lejano?1:4);side++){
   const w=side%2?D:W,d=(side%2?W:D)/2,ang=side*pi/2
   eje(Math.sin(ang)*d,Math.cos(ang)*d,ang)
   if(id&&side===0){if(id!==7&&!farmacia)frente(g,id,W,D,H,hitos[id],panel);continue}
   const pisos=id===7?1:Math.max(0,Math.floor((H-3.65)/2.65)),h=(H-3.65)/Math.max(1,pisos)
   const cols=Math.max(1,Math.round(w/3)),cw=w/cols
   for(let j=0;j<pisos;j++){
    const y=3.65+h*(j+.5)
    b(tinta,0,y-h/2,.04,w,.13,.16)
    for(let k=0;k<cols;k++){
     const x=(k+.5)*cw-w/2
     if(id===14){
      b(tinta,x,y,.05,cw-.1,h-.13,.1)
      for(let f of [-1,0,1])b(pick(['#385370','#1f2735','#1e2634','#cea776']),x+f*cw*.31,y,.115,cw*.29,h-.4,.04)
     }else{
      panel(40+Math.floor(rand()*15),x,y,.016,cw-.035,h-.16,base)
      if(!lejano){
       for(const s of [-1,1])b(tinta,x+s*cw*.32,y,.076,.074,h*.73,.14)
       b(piedra,x,y-h*.375,.099,cw*.72,.086,.23)
      }
      if(!lejano&&j===0&&k%2===0){
       b(tinta,x,y-h*.37,.28,cw*.81,.13,.65)
       b(tinta,x,y-h*.37+.76,.57,cw*.81,.06,.05)
       for(let q=-4;q<=4;q++)b(tinta,x+q*cw*.095,y-h*.37+.38,.57,.035,.76,.04)
      }
     }
    }
   }
   if(servicio(side)){
    const n=Math.round(w/4),paso=w/n
    for(let j=0;j<n;j++){
     const x=(j+.5)*paso-w/2
     panel(id===7?60:61,x,1.82,.022,paso,3.64)
     b(tinta,x,.22,.05,paso,.44,.1)
     b(piedra,x,.47,.065,paso,.054,.13)
     b(tinta,x,3.53,.12,paso,.2,.28)
     for(const y of [2.83,2.94])b('#716261',x,y,.095,paso,.064,.076)
     const u=x-paso*.43
     b('#485268',u,1.76,.13,.13,3.52,.16)
     for(const y of [.3,1.45,2.64,3.27])b(tinta,u,y,.14,.18,.078,.22)
     if(j%3===1){
      b(tinta,x,1.25,.078,1.52,2.5,.12)
      b('#374154',x,1.17,.15,1.31,2.34,.055)
      b(tinta,x,1.83,.19,.91,.53,.042)
      for(let l=0;l<5;l++)b('#485268',x,1.64+l*.089,.23,.88,.044,.056)
      b(oro,x+.49,1,.205,.16,.042,.09)
      b('#ffaf62',x,2.41,.15,.5,.046,.05)
     }else{
      b(tinta,x,1.94,.09,1.79,.93,.13)
      b(j%2?'#93604a':'#204158',x,1.94,.17,1.62,.76,.05)
      for(let l=-4;l<=4;l++)b(tinta,x+l*.18,1.94,.218,.042,.83,.052)
      b(tinta,x,1.94,.218,1.7,.047,.052)
      b(piedra,x,1.46,.146,1.84,.093,.29)
     }
    }
    continue
   }
   const bays=Math.max(1,Math.round(w/5.6)),u=w/bays
   for(let k=0;k<bays;k++){
    const x=(k+.5)*u-w/2
    const puerta=rand()<.24
    panel(puerta?56:16+((negocio++*7)%24),x,1.67,.035,u-.17,3.32,'#dbc5b5')
    if(!puerta&&!lejano){
      const col=pick([cobre,'#24524f','#30384b'])
      b(col,x,2.49,.39,u-.19,.1,.82,.19)
      b(col,x,2.32,.78,u-.19,.22,.06)
      b(oro,x,2.22,.79,u-.18,.04,.05)
     }
    b(base,x-u/2+.1,1.76,.09,.21,3.5,.2)
   }
   b(tinta,0,3.55,.1,w,.24,.32)
  }
  fin()
 }
 function entorno(scene){
  const exterior=new T.Group();scene.add(exterior)
  const {b,panel,fin,eje}=lote(exterior)
  const parque=new T.Group();exterior.add(parque);plaza(parque)
  parque.name='Plaza'
  eje(10,16,-pi/2);b(tinta,0,1.23,0,.13,2.45,.13);b(tinta,0,2,0,3,.83,.15);panel(8,0,2,.09,2.95,.78)
  for(let i=0;i<4;i++){
   const a=i*pi/2
   // La línea de fondo oeste se desplaza una cuadra. Prolongar también
   // los límites norte y sur evita que queden huecos al mirar desde Estero.
   const dx=i===1?estero:0
   eje(dx-Math.sin(a)*64,-Math.cos(a)*64,a)
   // Fin de las perspectivas de las avenidas, más allá del área jugable.
   b('#213048',0,3.77,-27,16,7.54,8)
   for(let j=-4;j<=4;j++){
    b('#292b38',j*1.52,3.86,-22.95,1.39,5.52,.16)
    if(j%3)b('#a57d55',j*1.52,4.68,-22.84,.91,1.68,.09)
   }
   for(let j=-5;j<=5;j++){
    if(j===0)continue
    const x=j*11.9,h=10+rand()*16
    b('#292d3c',x,h/2,-20,11.6,h,10)
    for(let y=4;y<h-1;y+=3)for(let k=-2;k<=2;k++)b(pick(['#474052','#ba8458','#1c2032']),x+k*2.15,y,-14.9,1.19,1.42,.14)
   }
   for(let j=i===0?-9:-4;j<=(i===2?9:4);j++){
    if(!j)continue
    const g=new T.Group();exterior.add(g)
    g.rotation.y=a;g.position.set(dx+j*15*Math.cos(a)-74*Math.sin(a),0,-j*15*Math.sin(a)-74*Math.cos(a))
    edificio(g,0,14.92,11,8+Math.floor(rand()*5)*3,true)
   }
  }
  fin()
  return exterior
 }
 return {edificio,entorno,marcas}
}
