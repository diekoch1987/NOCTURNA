import {club} from './club.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {mergeGeometries} from '../vendor/utils/BufferGeometryUtils.js'
import {biblioteca} from './materiales.js'
const pi=Math.PI
// Un lote de geometría por material y conjunto visible.
export function taller(root){
 const batch=new Map()
 let x0=0,z0=0,a=0
 function eje(x,z,angle=0){x0=x;z0=z;a=angle}
 function pon(g,m,x,y,z){
  g.translate(x,y,z);g.rotateY(a);g.translate(x0,0,z0)
  if(!batch.has(m))batch.set(m,[])
  batch.get(m).push(g)
 }
 function b(m,x,y,z,w,h,d,tilt=0,roll=0){
  const g=new T.BoxGeometry(w,h,d),s=m.map?.userData.metros
  if(s){
   const uv=g.attributes.uv
   for(let k=0;k<24;k++){
    uv.setXY(k,uv.getX(k)*(k<8?d:w)/s,uv.getY(k)*(k>=8&&k<16?d:h)/s)
   }
  }
  if(tilt)g.rotateX(tilt)
  if(roll)g.rotateZ(roll)
  pon(g,m,x,y,z)
 }
 function fin(){
  for(const [m,list] of batch){
   const mesh=new T.Mesh(mergeGeometries(list),m);root.add(mesh)
   list.forEach(g=>g.dispose())
  }
  batch.clear()
 }
 return {b,eje,fin,pon}
}
const tinta=c=>new T.MeshBasicMaterial({color:c})
const mate=c=>new T.MeshLambertMaterial({color:c})
export function dibujo(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h
 draw(a.getContext('2d'),w,h)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}
export function placa(s,fg='#ffe4ac',bg='#241e18'){
 return dibujo(768,120,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(7,7,w-14,h-14)
  c.font='bold 71px Georgia,serif';c.textAlign='center';c.fillStyle=fg;c.fillText(s,w/2,84,w-50)
 })
}
function vidriera(i){
 return dibujo(768,384,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [y,k] of [[0,'#141914'],[.47,'#b57e38'],[.73,'#895325'],[1,'#121a17']])g.addColorStop(y,k)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const rect=(x,y,u,v,k)=>{c.fillStyle=k;c.fillRect(x,y,u,v)}
  for(let j=0;j<7;j++){
   rect(j*122,0,8,h,'#79212c');rect(j*122,82,122,8,'#96362a')
  }
  if(i%2){
   for(let j=0;j<3;j++){
    rect(0,131+j*43,w,6,'#59182c')
    for(let k=0;k<29;k++){
     const x=k*26,y=128+j*43
     rect(x,y-22,13,23,k%4?'#582332':'#96422d');rect(x+4,y-29,5,10,'#552333');rect(x+1,y-16,11,8,'#f4b563')
    }
   }
  }else{
   for(let j=0;j<3;j++){
    const x=37+j*246
    rect(x,108,206,79,'#482135');rect(x+5,113,196,69,'#375058')
    c.fillStyle='#ffdd90';c.font='bold 23px serif';c.textAlign='center'
    c.fillText(['MUZZA','FUGAZZA','FAINÁ'][j],x+103,145)
    c.fillRect(x+34,155,138,2)
   }
  }
  rect(0,245,w,139,'#42142a');rect(0,243,w,9,'#ffb766');rect(0,258,w,5,'#c24e3a')
  for(let j=0;j<8;j++){rect(15+j*99,272,84,13,'#230f22');rect(47+j*99,282,14,96,'#201426')}
  for(let j=0;j<4;j++){
   const x=88+j*196,y=73+(j%2)*12
   rect(x,0,4,y,'#291327')
   c.shadowColor='#ffbf53';c.shadowBlur=37;rect(x-26,y,55,15,'#fff4b3');c.shadowBlur=0
   c.beginPath();c.moveTo(x-37,y+3);c.lineTo(x-10,y-19);c.lineTo(x+10,y-19);c.lineTo(x+37,y+3);c.fillStyle='#421426';c.fill()
  }
  // Reflejo verdoso y suciedad adherida en el borde del vidrio.
  rect(0,0,w,h,'#11221dbc')
  for(let j=0;j<3;j++)rect(31+j*266,47,171,6,'#c1dd9b')
  for(let k=0;k<125;k++)rect(k*53%768,0,1+k%3,30+k*103%321,'#19211b40')
  for(let x of [48,99,466,575]){
   c.fillStyle='#ffdfc425';c.beginPath();c.moveTo(x,0);c.lineTo(x+40,0);c.lineTo(x-100,h);c.lineTo(x-140,h);c.fill()
  }
 })
}
export async function esquina(scene,local,solids){
 const loader=new GLTFLoader()
 const [circle,long]=await Promise.all(['../recursos/carteles/circular.glb','../recursos/carteles/largo.glb'].map(async url=>{
  const {scene}=await loader.loadAsync(url),o=scene.getObjectByProperty('isMesh',true)
  o.geometry.center();o.geometry.deleteAttribute('tangent')
  o.material.emissiveMap=o.material.map;o.material.emissive.setScalar(.85);o.material.metalness=.05;o.material.roughness=.72
  return o
 }))
 const shell=local.g;shell.clear();shell.position.set(0,0,0);shell.rotation.y=0
 const outside=new T.Group(),salon=new T.Group();scene.add(outside,salon)
 salon.position.set(15.5,0,-15.5)
 const {revoque,hormigon,metal,azulejo,ladrillo,adoquin,baldosa,asfalto}=biblioteca()
 // Revoque ahumado, cerámica de botella y acero pavonado.
 revoque.color.set(0x9f9c7d);azulejo.color.set(0x899373)
 ladrillo.color.set(0xa39377);baldosa.color.set(0x9faaa1)
 metal.color.set(0x788879)
 const oliva=mate(0x49503b),tubo=tinta(0xb7dfba),cobre=mate(0x925337)
 const cream=mate(0xbaa775),wine=mate(0x56352a),iron=mate(0x141f1d),wood=mate(0x49372a)
 const lamp=tinta(0xffbd65),pink=tinta(0xff294f),aqua=tinta(0xa5c7a6),gold=mate(0x98744a)
 const windows=[vidriera(0),vidriera(1)]
 const {b,eje,fin}=taller(shell)
 function logo(model,x,z,a,w,y){
  const o=model.clone();o.scale.setScalar(w)
  o.rotation.y=a;o.position.set(x,y,z);shell.add(o)
 }
 const aviso=placa('SOLO POR CAJA','#dcbf83','#252721')
 const persiana=dibujo(768,256,(c,w,h)=>{
  c.fillStyle='#2e3830';c.fillRect(0,0,w,h)
  for(let j=0;j<13;j++){
   c.fillStyle='#121a17';c.fillRect(0,j*20,w,4)
   c.fillStyle='#677264';c.fillRect(0,j*20+5,w,2)
  }
  c.save();c.translate(72,193);c.rotate(-.14);c.font='italic 900 145px sans-serif'
  c.fillStyle='#c2b995';c.fillText('SUR',0,0);c.restore()
  c.font='bold 37px monospace';c.fillStyle='#e1663b';c.fillText('C  /  16',530,200)
  for(let i=0;i<230;i++){c.fillStyle='#131c19a0';c.fillRect(i*103%768,i*31%256,2+i%24,1+i%3)}
 })
 const placaEntrada=placa('CONSTITUCIÓN   •   DESDE 1936')
 const horario=placa('ABIERTO  24 H','#ffdfa5','#1a312c')
 const carta=dibujo(240,420,(c,w,h)=>{
  c.fillStyle='#192734';c.fillRect(0,0,w,h);c.textAlign='center'
  ;['HOY','· · · · ·','MUZZA','NAPOLITANA','FUGAZZETA','FAINÁ','· · · · ·','AL MOLDE'].forEach((s,i)=>{
   c.font='italic bold '+(i===0?44:26)+'px Georgia';c.fillStyle=i%3?'#ffe9cb':'#ffb86a';c.fillText(s,120,56+i*47,216)
  })
 })
 // Las coordenadas locales de cada frente avanzan hacia la calle en +Z.
 function frente(x,z,a,w,door){
  eje(x,z,a)
  b(revoque,0,2.36,-.17,w,4.72,.32)
  b(azulejo,0,.49,.025,w,.98,.08)
  b(hormigon,0,.12,.1,w,.24,.24)
  b(oliva,0,3.66,.07,w,1.43,.26)
  for(const [y,h,d,m] of [[2.91,.16,.42,wood],[3.03,.06,.49,gold],[4.36,.14,.45,cream],[4.51,.19,.56,hormigon],[4.68,.12,.62,iron]]){
   b(m,0,y,.14,w+.19,h,d)
  }
  for(let n=0;n<Math.floor(w/.34);n++)b(cream,-w/2+.17+n*.34,4.25,.24,.15,.14,.17)
  const count=door?1:3
  for(let j=0;j<=count;j++){
   const u=(j/count-.5)*w
   b(revoque,u,1.6,.15,.38,3.17,.41)
   b(wood,u,1.55,.37,.23,2.54,.045)
   b(cream,u,1.61,.41,.12,2.32,.03)
   for(let y of [.3,.55,2.74,2.93])b(hormigon,u,y,.19,.55,.13,.53)
  }
  if(door){
   b(wood,0,1.35,.11,2.85,2.7,.19)
   for(let side of [-1,1]){
    b(windows[0],side*.65,1.54,.22,1.16,1.85,.05)
    b(iron,side*.65,.38,.24,1.17,.39,.08)
    b(gold,side*.15,1.19,.31,.045,.58,.07)
    b(iron,side*1.66,2.2,.38,.32,.69,.31)
    b(lamp,side*1.66,2.2,.53,.24,.48,.17)
    for(let j=0;j<3;j++)b(cobre,side*1.48,3.54+j*.16,.27,.88-j*.15,.032,.06)
   }
   b(iron,0,2.94,.55,3.23,.1,.64)
   b(tubo,0,2.871,.79,2.62,.046,.055)
   b(placaEntrada,0,2.76,.38,3.14,.29,.045)
   b(horario,.66,1.81,.28,.94,.21,.04)
   b(hormigon,0,.06,.49,3.08,.12,.59)
   logo(circle,x+Math.sin(a)*.71,z+Math.cos(a)*.71,a,1.94,3.98)
  }else{
   for(let j=-1;j<=1;j++){
    const u=j*4
    b(windows[j===0?1:0],u,1.7,.11,3.6,1.95,.06)
    for(let k of [-1,0,1])b(wood,u+k*1.11,1.69,.18,.058,1.93,.07)
    for(let y of [.7,2.24,2.62])b(wood,u,y,.2,3.59,.074,.09)
    b(cream,u,.71,.23,3.7,.12,.29)
    for(let k=-6;k<=6;k++){
     const col=k%6===0?wood:oliva
     b(col,u+k*.28,2.8,.64,.28,.066,1.22,.32)
     b(col,u+k*.28,2.52,1.21,.28,.21,.056)
    }
    b(iron,u,2.4,.94,2.4,.09,.14)
    b(j===1?lamp:tubo,u,2.37,1.02,2.13,.05,.055)
    // La persiana del fondo está casi baja, la de la esquina queda abierta.
    const n=j===(a===0?1:-1)?17:j===0?4:1
    for(let k=0;k<n;k++){
     b(k%4===0?iron:metal,u,2.35-k*.082,.27,3.54,.079,.085)
     b(iron,u,2.31-k*.082,.315,3.54,.009,.012)
    }
    if(n===17){
     b(persiana,u,1.64,.34,3.48,1.19,.015)
     b(aviso,u+.93,1.86,.36,1.32,.26,.02,0,.07)
    }
   }
   b(carta,0,1.54,.37,1.02,1.57,.04)
   for(let k of [-1,1]){
    b(iron,k*4.2,3.7,.25,3,1.09,.12)
    for(let n=0;n<5;n++)b(gold,k*(3.22+.46*n),3.7,.32,.045,.91,.05)
   }
   logo(long,x+Math.sin(a)*.56,z+Math.cos(a)*.56,a,4.17,3.72)
  }
 }
 frente(8,-17,-pi/2,12,false);frente(17,-8,0,12,false)
 frente(9.5,-9.5,-pi/4,Math.sqrt(18),true)
 eje(0,0)
 b(ladrillo,22.88,2.38,-15.5,.24,4.76,15)
 b(ladrillo,15.5,2.38,-22.88,15,4.76,.24)
 // Cubierta recortada en la ochava.
 const shape=new T.Shape()
 shape.moveTo(8,11);shape.lineTo(11,8);shape.lineTo(23,8);shape.lineTo(23,23);shape.lineTo(8,23);shape.closePath()
 const roof=new T.ShapeGeometry(shape),uv=roof.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)/3.6,uv.getY(k)/3.6)
 roof.rotateX(-pi/2);const cubierta=new T.Mesh(roof,hormigon);cubierta.position.y=4.8;shell.add(cubierta)
 const arriba=club(shell,{metal,ladrillo,hormigon,iron})
 eje(17,-23,pi);b(placa("←  BILLAR / TERRAZA","#8af2ec","#241832"),0,2.83,.04,2.38,.46,.06)
 fin()
 const street=taller(outside),s=street.b
 // Esténcil de reparto y afiches en la pared del pasaje.
 const posters=dibujo(360,510,(c,w,h)=>{
  c.fillStyle='#e2b88a';c.fillRect(0,0,w,h)
  c.fillStyle='#2a1531';c.fillRect(12,12,w-24,h-24)
  c.textAlign='center';c.fillStyle='#ffc688';c.font='900 60px Arial'
  c.fillText('SOLID',180,87);c.fillText('PIZZA',180,445)
  c.fillStyle='#9f392b';c.beginPath();c.arc(180,252,129,0,pi*2);c.fill()
  c.fillStyle='#ffd28c';c.beginPath();c.moveTo(203,362);c.lineTo(67,205);c.lineTo(254,160);c.fill()
  for(let [x,y] of [[146,229],[211,213],[184,287]]){
   c.beginPath();c.arc(x,y,18,0,pi*2);c.fillStyle='#a0213f';c.fill()
  }
  for(let i=0;i<28;i++){c.fillStyle='#160d2a35';c.fillRect(0,(i*79)%510,w,i%4)}
 })
 eje(23.02,-13,pi/2)
 for(let j=0;j<3;j++)b(posters,j*1.1,1.74+.1*(j%2),.02,.98,1.5,.02,0,.02*(j-1))
 eje(0,0)
 fin()
 asfalto.emissiveMap=asfalto.map;asfalto.emissive.setRGB(.14,.19,.16)
 s(asfalto,0,-.146,0,132,.1,132)
 s(baldosa,15.5,-.04,-15.5,21,.09,21)
 s(adoquin,16.5,-.04,-25,23,.106,4)
 s(adoquin,25,-.04,-14,4,.106,18)
 // Vereda de Garay frente a El Fantasma, visible aunque se oculte la fachada.
 s(baldosa,34.5,-.04,-6.5,15,.09,3)
 for(let i=0;i<16;i++)s(hormigon,26.5+i,.035,-5,.977,.12,.21)
 for(let k=0;k<21;k++){
  s(hormigon,5,.035,-5.5-k,.21,.12,.977)
  s(hormigon,5.5+k,.035,-5,.977,.12,.21)
 }
 const lima=placa('LIMA','#e3eafd','#162c27'),garay=placa('JUAN DE GARAY','#e3eafd','#162c27')
 for(const [x,z,a] of [[5.43,-9.32,-.7],[5.48,-20,-pi/2],[21,-5.45,0]]){
  street.eje(x,z,a)
  s(iron,0,1.98,0,.102,3.95,.102);s(metal,0,.48,0,.22,.96,.22)
  s(iron,0,3.98,0,.64,.13,.64);s(lamp,0,3.74,0,.41,.4,.41)
  s(iron,0,3.51,0,.47,.085,.47)
  if(x===5.43){
   street.eje(x,z,0);s(garay,.69,2.78,0,1.58,.29,.09)
   street.eje(x,z,-pi/2);s(lima,-.45,2.43,0,1.15,.29,.09)
  }
  solids.push({x,z,w:.3,d:.3})
 }
 street.eje(0,0)
 for(let i=0;i<5;i++){
  const x=12+i*1.75
  s(iron,x,.44,-5.36,.16,.9,.16);s(cream,x,.74,-5.36,.17,.08,.17)
  solids.push({x,z:-5.36,w:.18,d:.18})
 }
 for(let j=0;j<3;j++){
  const line=new T.CatmullRomCurve3([[5.43,4,-9.32],[5.41,3.48,-12],[5.48,4,-20],[9,4.2,-23]].map(([x,y,z])=>new T.Vector3(x+.09*j,y+j*.08,z)))
  street.pon(new T.TubeGeometry(line,36,.014,4),iron,0,0,0)
 }
 for(const [x,z] of [[6.4,-20.6],[20.82,-6.46]]){
  s(metal,x,.57,z,.71,1.12,.71)
  for(let k=0;k<5;k++)s(iron,x,.18+k*.185,z,.73,.032,.73)
  s(iron,x,1.14,z,.78,.1,.78);s(aqua,x,1.05,z,.74,.028,.74)
  solids.push({x,z,w:.78,d:.78})
 }
 for(const [x,z] of [[4.35,-14],[16,-4.35]]){
  s(iron,x,-.074,z,1.24,.04,.67)
  for(let k=-4;k<=4;k++)s(metal,x+k*.132,-.042,z,.047,.034,.62)
 }
 street.fin()
 const glow=dibujo(256,256,c=>{
  const gradient=c.createRadialGradient(128,128,0,128,128,127)
  gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.3,'#ffffff60');gradient.addColorStop(1,'#ffffff00')
  c.fillStyle=gradient;c.fillRect(0,0,256,256)
 })
 function halo(x,y,z,w,h,color,power,floor=false){
  const m=new T.SpriteMaterial({map:glow.map,color,opacity:power,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
  const o=floor?new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:m.map,color,opacity:power,depthWrite:false,transparent:true,blending:T.AdditiveBlending})):new T.Sprite(m)
  o.scale.set(w,h,1);o.position.set(x,y,z)
  if(floor)o.rotation.x=-pi/2
  outside.add(o)
 }
 for(const [x,y,z] of [[5.43,3.74,-9.32],[5.48,3.74,-20],[21,3.74,-5.45],[7.7,2.2,-10.3],[10.3,2.2,-7.7]])halo(x,y,z,1.95,1.95,0xffb753,.44)
 for(const [x,z] of [[8.66,-8.66],[6.95,-17],[17,-6.95]]){
  halo(x,3.75,z,5,3.4,0xef6d28,.23)
  halo(x,.036,z,8,8,0xdf7c24,.28,true)
 }
 // Una sola superficie de reflejos quebrados, sin segunda cámara.
 const brillo=dibujo(512,512,(c,w,h)=>{
  for(let i=0;i<440;i++){
   const u=(i*163%509)/509,v=(i*257%2579)/2579
   c.fillStyle='rgba(255,'+(82+i%120)+',56,'+(.29*(1-v))+')'
   c.fillRect(w*(.2+.55*u),h*v,3+i%78,1+i%4)
  }
 })
 brillo.transparent=true;brillo.depthWrite=false;brillo.blending=T.AdditiveBlending
 for(const [x,z,angle] of [[0,-16,pi/2],[16,0,0],[1,-1,-pi/4]]){
  const o=new T.Mesh(new T.PlaneGeometry(6,9),brillo)
  o.rotation.order='YXZ';o.rotation.set(-pi/2,angle,0)
  o.position.set(x,-.072,z);outside.add(o)
 }
 function light(g,x,y,z,color,power,r){
  const o=new T.PointLight(color,power,r)
  g.add(o);o.position.set(x,y,z)
 }
 light(outside,7,3.25,-7,0xff983f,21,10)
 light(outside,6,2.9,-16,0x8ad9b4,14,10)
 light(outside,16,3.1,-6,0xf9a856,15,10)
 light(outside,16,4,-25,0x74a9aa,12,11)
 // Salón de prueba. Las mesas y el mostrador comparten límites con la navegación.
 const room=taller(salon),r=room.b,limites=[],paredes=[]
 r(azulejo,0,-.044,0,15,.1,15)
 for(let i=0;i<4;i++){
  const pared=new T.Group()
  salon.add(pared);paredes.push(pared)
  const panel=taller(pared),r=panel.b
  panel.eje(0,0,i*pi/2)
  r(ladrillo,0,2,-7.36,15,4,.2);r(wood,0,.63,-7.18,15,1.26,.25)
  r(cream,0,1.28,-7,15,.09,.23)
  for(const x of [-5,0,5])r(windows[i%2],x,2.33,-7.2,3.72,1.85,.07)
  panel.fin()
 }
 room.eje(0,0,-pi/2)
 r(placa('SOLID PIZZA   /   AL MOLDE'),0,3.12,-6.9,6.2,.83,.07)
 for(const side of [-1,1]){
  r(carta,side*4.65,2.31,-6.82,1.34,2.08,.09)
  r(iron,side*4.65,3.45,-6.7,1.65,.1,.4)
  r(lamp,side*4.65,3.37,-6.56,1.46,.035,.042)
 }
 const fuego=dibujo(512,180,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#120f0a');g.addColorStop(.72,'#94380b');g.addColorStop(1,'#ffbd4d')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<14;i++){c.fillStyle=i%2?'#f67613':'#ffc354';c.fillRect(i*43%512,152-(i*39%35),61,15)}
  c.fillStyle='#201710';c.fillRect(0,138,512,7)
 })
 for(let j=-2;j<=2;j++){
  r(iron,j*1.66,2,-7,1.5,1.16,.38);r(j===-1||j===0?fuego:metal,j*1.66,2,-6.78,1.19,.48,.05);r(iron,j*1.66,2.35,-6.66,1.21,.063,.08)
 }
 room.eje(0,0)
 r(azulejo,4.4,.58,0,1.35,1.16,10);r(cream,4.4,1.2,0,1.5,.12,10.2)
 limites.push([4.4,0,1.15,5.4])
 const formica=mate(0x67543b)
 const papel=mate(0xc6b784)
 // Vajilla y recipientes sobre la barra.
 for(let j=-3;j<=3;j++){
  for(let h=0;h<=Math.abs(j);h++)room.pon(new T.CylinderGeometry(.18,.15,.035,20),papel,4.23,1.28+.035*h,j*1.34)
  r(iron,4.72,1.39,j*1.33,.23,.25,.18)
  r(papel,4.72,1.54,j*1.33,.16,.07,.13)
 }
 for(const z of [-3.8,-2.5,2.5,3.8]){
  r(iron,3.07,.41,z,.1,.8,.1)
  room.pon(new T.CylinderGeometry(.31,.29,.11,20),wine,3.07,.83,z)
  limites.push([3.07,z,.54,.54])
 }
 for(const z of [-4.5,0,4.5]){
  r(iron,.15,3.42,z,.42,.14,3.5)
  for(let k of [-.12,.12])r(z===0?tubo:lamp,.15+k,3.32,z,.055,.045,3.21)
  for(let k of [-1,1])r(iron,.15,3.76,z+k*1.31,.025,.72,.025)
 }
 for(let x of [-4,-.8,2])for(let z of [-4.45,4.45]){
  limites.push([x,z,1.08,1.69])
  r(wood,x,.39,z,.23,.8,.23);r(iron,x,.8,z,1.48,.098,1.47);r(formica,x,.86,z,1.46,.028,1.45)
  r(iron,x,1,z,.21,.24,.18);r(papel,x,1.14,z,.16,.06,.14)
  r(cobre,x+.21,1,z,.07,.24,.07)
  r(papel,x-.35,.885,z+.19,.29,.009,.38)
  for(let k of [-1,1]){
   r(wood,x,.31,z+k*1.02,.68,.55,.58);r(wine,x,.8,z+k*1.31,.68,.53,.1)
  }
 }
 room.fin()
 for(const z of [-4,0,4])light(salon,.1,3.07,z,z===0?0x9ed2a1:0xffac51,11,7)
 light(salon,5.72,2.03,.55,0xff681b,19,6)
 function recortar(cam){
  const u=cam.position.x-15.5,v=cam.position.z+15.5
  paredes[0].visible=v> -7;paredes[1].visible=u> -7
  paredes[2].visible=v<7;paredes[3].visible=u<7
 }
 return {outside,salon,limites,recortar,arriba}
}
