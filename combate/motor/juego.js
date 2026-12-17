import {locales} from './locales.js'
import {createDirector} from './director.js'
import {movimientos,montarSed} from '../../motor/movimientos.js'
import {crearPatrullas} from './patrullas.js'
import {crearCamara,crearMirada,cargarPosturas} from './camara.js'
import {construir} from '../../escenarios/interiores.js'
import {links} from '../../escenarios/accesos.js'
import {loadFleet,catalog,vehicleNames,carFinish,placements} from './vehiculos.js'
import {umbral,ink,intensidad as inkAmount,lluvia as rainAmt} from './tinta.js'
const quality=document.body.dataset.quality
import * as THREE from 'three'
import {OrbitControls} from 'orbit'
import {GLTFLoader} from 'loader'
import {mergeGeometries} from 'merge'
document.getElementById('save').onclick=()=>document.getElementById('map').classList.toggle('large')
const T=THREE,$=id=>document.getElementById(id),S=new T.Scene(),world=new T.Group(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,160)
world.name='Constitucion';S.add(world);S.background=new T.Color(0x100e22);S.fog=new T.FogExp2(0x221936,.009)
const R=new T.WebGLRenderer({antialias:quality==='hd',preserveDrawingBuffer:false})
document.body.append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
const ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=1.38;ctl.minPolarAngle=.15;ctl.minZoom=.5;ctl.maxZoom=14
function view(x,y,z,a,h,k){ctl.target.set(x,y,z);cam.position.set(x+28*Math.sin(a),y+h,z+28*Math.cos(a));cam.zoom=k;cam.updateProjectionMatrix();ctl.update()}
function size(){let r=innerWidth/innerHeight,w=Math.max(6.8,6*r);Object.assign(cam,{left:-w,right:w,top:w/r,bottom:-w/r});cam.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,quality==='lite'?1:1.4));R.setSize(innerWidth,innerHeight)}
onresize=size;size()
$('home').onclick=()=>view(.36,2.08,1.72,.435,15,.88)
$('roof').onclick=()=>view(-2,4,-1,.85,29,1.07)
$('road').onclick=()=>view(2,2.23,.9,-.12,8.4,.89)
$('home').click()
let seed=24;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
function tex(fn,w=512,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const materials={},practical=[],lights=[],glows=[]
function mat(key,c,rough=.8,metal=0,map=null,lit=0){
 let m=new T.MeshStandardMaterial({name:key,color:c,roughness:rough,metalness:metal,map})
 if(lit){m.emissive.set(c);m.emissiveMap=map;m.emissiveIntensity=lit;practical.push([m,lit])}
 return materials[key]=m
}
const iron=mat('Hierro',0x302939,.46,.45),edge=mat('Piedra',0xaf8976),trim=mat('Molduras',0x674945),wine=mat('Bordo',0x8a1431),wood=mat('Cedro',0x51261c),glass=mat('Vidrio',0x233049,.19,.32),black=mat('Caucho',0x100e18),red=mat('Neon',0xff1847,.4,0,null,1.65),amber=mat('Farol',0xffad52,.5,0,null,2),paint=mat('Marfil',0xeee0bf)
function grain(c,w,h,n){for(let i=0;i<n;i++){c.fillStyle=rnd()<.5?'#17112835':'#ffd19f24';c.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*4)}}
const plaster=mat('Revoque',0xffffff,.96,0,tex((c,w,h)=>{c.fillStyle='#a37c68';c.fillRect(0,0,w,h);grain(c,w,h,45000);for(let i=0;i<180;i++){c.fillStyle='#29173316';c.fillRect(rnd()*w,0,rnd()*8,120*rnd())}}))
const asphalt=mat('Adoquines',0xffffff,.29,.12,tex((c,w,h)=>{c.fillStyle='#181428';c.fillRect(0,0,w,h);for(let i=0;i<64;i++)for(let j=-1;j<27;j++){let l=18+rnd()*10;c.fillStyle='hsl(230,15%,'+l+'%)';c.fillRect(j*40+i%2*20,i*16,39,15)}grain(c,w,h,120000)
for(let j=0;j<75;j++){
 let x=rnd()*w,y=rnd()*h
 c.strokeStyle='#0b0818ba';c.lineWidth=.6+rnd()*2;c.beginPath();c.moveTo(x,y)
 for(let k=0;k<12;k++){x+=rnd()*15-5;y+=rnd()*14-3;c.lineTo(x,y)}
 c.stroke()
}
for(let i=0;i<95;i++){c.fillStyle='#070b173d';c.beginPath();c.ellipse(rnd()*w,rnd()*h,rnd()*44,rnd()*19,rnd(),0,Math.PI*2);c.fill()}},1024))
asphalt.map.wrapS=asphalt.map.wrapT=T.RepeatWrapping;asphalt.map.repeat.set(3,3)
const grad=tex(c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.24,'#fff5');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,256,256)},256)
function light(x,y,z,c,p,d,k=2){
 let l=new T.PointLight(c,p,d);l.position.set(x,y,z);S.add(l);lights.push([l,p])
 let a=new T.Sprite(new T.SpriteMaterial({color:c,map:grad,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));a.scale.setScalar(k);a.position.copy(l.position);S.add(a);glows.push(a)
}
let group,batches
function section(name,x=0,y=0,z=0,a=0){
 if(group)for(let [m,arr] of batches){
 let obj=new T.Mesh(mergeGeometries(arr),m);obj.name=group.name+'_'+m.name;obj.castShadow=obj.receiveShadow=true;group.add(obj);arr.forEach(g=>g.dispose())
 }
 group=null;if(!name)return
 group=new T.Group();group.position.set(x,y,z);group.rotation.y=a;group.name=name;world.add(group);batches=new Map()
}
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,20),pi=Math.PI
function part(geo,m,x,y,z,w,h,d,a=0,r=0,b=0){
 let g=geo.clone();if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));g.scale(w,h,d);g.rotateX(r);g.rotateZ(b);g.rotateY(a);g.translate(x,y,z)
 if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g)
}
const box=(...v)=>part(cube,...v),cyl=(m,x,y,z,r,h,a=0)=>part(round,m,x,y,z,r,h,r,0,a)
function sign(t,x,y,z,w,h,fg='#ffb76c',bg='#270f1b',a=0,k=1){
 let map=tex((c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=c.fillStyle=fg;c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);c.font='bold '+Math.min(H*.74,W*1.42/t.length)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.shadowColor=fg;c.shadowBlur=12;c.fillText(t,W/2,H*.54,W*.92)},1024,Math.round(1024*h/w))
 box(mat(t,0xffffff,.45,0,map,k),x,y,z,w,h,.065,a)
}
section('Pavimento')
box(asphalt,-17,-.23,-17,94,.45,94)
const tile=mat('Baldosa',0x605362,.46)
for(let i=-40;i<=4;i++)for(let j=-40;j<=4;j++){
 if(i===4&&j===4)continue
 box(tile,i,.078,j,.986,.16,.986)
 if(i===4||j===4)box(edge,i,.1,j,.98,.19,.98)
}
for(let j=-17;j<18;j+=2)box(paint,11.2,.01,j,.12,.01,1)
for(let i=0;i<8;i++)box(edge,5+i*.93,.009,2,.42,.01,2.6)
const furniture=[]
function block(x,z,w,d){furniture.push([x,z,w*.5,d*.5])}
section('Fondo')
box(plaster,-7,2,-3,.16,3.7,10)
box(plaster,-6.48,2,-8,1.04,3.7,.16)
box(plaster,-1,2,-8,6,3.7,.16)
box(plaster,-5,3.3,-8,2,1.13,.16)
for(let x of [-6,-4])box(wood,x,1.48,-8,.12,2.72,.24)
sign('SALIDA',-5,2.98,-7.88,1.23,.33,'#66ffe4','#063627')
section('Piso')
const ivory=mat('Baldosa crema',0xc5a591,.47)
for(let i=0;i<18;i++)for(let j=0;j<20;j++){
 let x=-6.75+i*.5,z=-7.75+j*.5
 if(x+z<=2)box((i+j)%2?ivory:iron,x,.297,z,.497,.26,.497)
}
for(let j=0;j<2;j++)box(edge,1.14+.24*j,.31-.084*j,1.14+.24*j,2.61,.175,.48,pi/4)
section('Edificio')
for(let [x,z,w,d] of [[-5.94,2,2.12,.2],[-.24,2,.48,.2],[2,-.24,.2,.48],[2,-6.32,.2,3.36]])box(plaster,x,2,z,w,3.72,d)
for(let y of [ .45,3.35]){
 box(plaster,-3.5,y,2,7,.72,.18);box(plaster,2,y,-4,.18,.72,8)
}
for(let y of [3.47,3.74,3.91]){
 box(trim,-3.5,y,2,7,.18,.34);box(edge,1,y,1,3.1,.18,.31,pi/4);box(trim,2,y,-4,.34,.18,8)
}
const pane=mat('Interior',0xffffff,.5,0,tex((c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5e241f');g.addColorStop(.43,'#f79646');g.addColorStop(1,'#33111b');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<5;i++){let x=rnd()*w;c.fillStyle='#351424';c.fillRect(x,0,4,115);c.fillStyle='#ffe59a';c.beginPath();c.arc(x,115,24,0,pi*2);c.fill()}
 for(let j=0;j<2;j++)for(let i=0;i<15;i++){let x=rnd()*w,y=255+j*118+rnd()*30;c.fillStyle=j?'#180f1c':'#6b2e23';c.beginPath();c.arc(x,y,15,0,pi*2);c.fill();c.fillRect(x-19,y+14,38,85);c.fillRect(x-58,y+69,145,12)}
 grain(c,w,h,18000)
}),.85)
function front(name,x,z,a,w,door){
 section(name,x,.16,z,a)
 if(!door){
 box(wood,0,.35,.042,w,.7,.14)
 box(wood,0,2.67,.042,w,.24,.14)
 for(let j=-2;j<=2;j++)box(wood,j*w/5,1.51,.18,.06,2.22,.09)
 for(let h of [.46,1.14,2.27,2.64])box(wood,0,h,.19,w,.081,.094)
 }
 for(let i of [-1,1]){
 box(edge,i*w*.52,1.64,.13,.23,3.27,.24)
 for(let h of [.19,2.86,3.05])box(trim,i*w*.52,h,.13,.34,.14,.36)
 }
 if(!door)for(let j=-5;j<=5;j++){
 let m=j%2?wine:paint;box(m,j*w/11,2.88,.55,w/11,.06,1.16,0,.35);box(m,j*w/11,2.59,1.08,w/11,.24,.057)
 }
}
front('Vidriera',-2.57,2,0,4.28,false);front('Salon',2,-2.52,pi/2,4.26,false);front('Entrada',1,1,pi/4,2.49,true)
box(wood,0,2.55,.22,2.46,.18,.21)
sign('PIZZERÍA',0,3.02,.35,3.45,.69,'#ff573b','#250717',0,1.55)
for(let i of [-1,1]){box(iron,i*1.39,2.17,.39,.32,.62,.32);box(amber,i*1.39,2.17,.4,.33,.41,.33)}
light(1.7,2.45,1.7,0xff7035,13,5,3);light(-2.3,1.92,2.69,0xff7735,7,4);light(2.6,1.9,-2,0xff7040,6,4)
section('Mesas')
const cloth=mat('Mantel',0xffffff,.88,0,tex((c,w,h)=>{
 c.fillStyle='#f3d0a3';c.fillRect(0,0,w,h);c.fillStyle='#ae123696'
 for(let i=0;i<10;i++){c.fillRect(i*w/10,0,w/20,h);c.fillRect(0,i*w/10,w,h/20)}
},256))
const vino=mat('Botella',0x206552,.23)
for(let [x,z] of [[-2.96,.84],[-5.66,.54]]){
 block(x,z,1.12,2.17)
 cyl(iron,x,.8,z,.083,.79);box(cloth,x,1.211,z,1.09,.11,1.11)
 for(let i of [-1,1]){
 let a=z+i*.83
 box(wood,x,.871,a,.51,.08,.52)
 for(let n of [-1,1]){
 box(iron,x+n*.206,.93,a+i*.2,.046,.99,.046)
 box(iron,x+n*.206,.66,a-i*.2,.046,.46,.046)}
 box(wood,x,1.33,a+i*.2,.5,.17,.064)
 cyl(paint,x,1.28,z+.31*i,.166,.025)
 cyl(tile,x+.24,1.33,z+.31*i,.046,.104)
 }
 cyl(vino,x-.28,1.42,z,.065,.32);cyl(vino,x-.28,1.62,z,.03,.1)
 box(edge,x+.25,1.34,z,.21,.16,.06)
}
section('Mostrador')
block(-4.18,-4.09,3.6,1)
box(wood,-4.18,.93,-4.09,3.6,1,.97)
box(edge,-4.18,1.48,-4.09,3.79,.13,1.09)
for(let x=-5.86;x<-2.45;x+=.18)box(trim,x,1,-3.59,.115,.78,.042)
box(amber,-4.18,1.39,-3.547,3.56,.027,.026)
for(let i=0;i<4;i++){let x=-5.57+i*.81;block(x,-2.92,.47,.47);cyl(iron,x,.77,-2.92,.049,.7);cyl(wine,x,1.14,-2.92,.247,.116)}
box(iron,-2.96,1.7,-4,.58,.33,.4)
box(amber,-2.96,1.78,-3.79,.46,.093,.02)
for(let i=0;i<7;i++){cyl(i%2?wine:vino,-5.61+.18*i,1.72,-4.28,.073,.36);cyl(wood,-5.61+.18*i,1.96,-4.28,.038,.12)}
sign('MUZZA  •  FAINÁ  •  FUGAZZETA',-2.07,3.22,-7.85,3.37,.56,'#ffb25c','#210e18')
block(-2.25,-7.11,2.82,1.72)
box(trim,-2.25,1.22,-7.13,2.8,1.68,1.58)
part(new T.SphereGeometry(1,24,16),trim,-2.25,1.78,-7.14,1.4,1.1,.91)
box(black,-2.25,1.83,-6.29,1.39,.66,.15)
for(let i=0;i<15;i++){
 let a=i*pi/14;box(edge,-2.25+.82*Math.cos(a),1.66+.77*Math.sin(a),-6.21,.295,.18,.25,0,0,a)
}
box(iron,-2.25,1.52,-6.15,2.48,.16,.64)
for(let j=0;j<9;j++)part(new T.ConeGeometry(1,1,6),j%2?amber:red,-2.74+.12*j,1.75,-6.16,.127,.24+rnd()*.54,.107)
light(-2.25,1.98,-5.9,0xff4d0a,12,5,2)
light(-2.2,2.92,-1.73,0xffa15e,19,7,1)
light(-5.6,2.15,.24,0xff7c23,6,4,1)
section('Acceso')
for(let i of [-1,1]){
 let a=pi/4+i*1.25
 section('Hoja'+i,1+i*.79+.364,.43,1-i*.79+.364,a);group.scale.y=.944
 for(let j of [-1,1])box(wood,j*.503,1.161,0,.091,2.36,.12)
 for(let y of [.08,.54,1.42,2.31])box(wood,0,y,0,1.1,.083,.13)
 box(trim,0,.316,0,1,.443,.13);box(wood,0,1.42,0,.061,1.79,.091)
 box(tile,-i*.35,1,0,.035,.35,.176)
}
section('Rellano')
box(tile,-7.88,3.933,-3.51,1.86,.16,1.23)
box(iron,-7.94,4.51,-4.08,1.82,.95,.055)
section('Bar')
box(wood,-6.89,1.64,-1.8,.09,2.4,1.31)
sign('BAÑO',-6.83,2.18,-1.8,.81,.26,'#eeceb1','#2b1821',pi/2)
box(amber,-6.78,1.45,-1.42,.084,.082,.09)
box(iron,-6.84,2.74,-4.72,.17,1.23,2.4)
for(let i=0;i<6;i++)box(trim,-6.85,1.3,-.64+.34*i,.067,1.77,.076)
for(let i=0;i<3;i++)box(edge,-3.3,.53+i*.11,-7.85,.64,.066,.27)

section('Terraza')
box(tile,-3.48,3.93,-3,7.4,.16,10.5);box(tile,1.05,3.93,-4,2.33,.16,8.28);box(tile,.48,3.93,.48,3.1,.16,1.84,pi/4)
for(let [x,z,a,w] of [[-3.45,2.21,0,7],[1.11,1.11,pi/4,3.13],[2.21,-4,pi/2,8]]){
 for(let j=0;j<=Math.round(w*6);j++){let t=w*(j/Math.round(w*6)-.5);box(iron,x+t*Math.cos(a),4.51,z-t*Math.sin(a),.033,1,.033)}
 for(let y of [4.12,4.8,5.01])box(iron,x,y,z,w,.064,.071,a)
}
box(plaster,-3.21,6,-4,4.58,4,4)
for(let j of [-4,-2]){
 box(wood,j,5.75,-1.96,1.49,2.74,.11);box(j===-4?pane:glass,j,5.77,-1.88,1.23,2.47,.06)
 box(wood,j,5.77,-1.8,.065,2.47,.09);box(edge,j,7.24,-1.86,1.72,.16,.35)
}
box(edge,-3.21,8,-4,4.89,.34,4.33)
for(let j=0;j<4;j++){
 box(iron,-3.2,4.36+j*.17,-6.08,4.38,.062,.15)
 box(trim,-3.2,4.36+j*.17,-6.18,.1,.1,.12)
}
for(let x of [-6,-3,0,1.8])box(iron,x,4.54,-8,.071,1,.08)
for(let y of [4.3,4.97])box(trim,-2.12,y,-8,8.12,.062,.07)
sign('CLUB   /   1º',-4,7.02,-1.69,1.45,.29)
for(let j=0;j<15;j++)box(j%4?trim:amber,-6.3+j*.54,4.023,-7.08,.29,.022,.07)

for(let x of [-.8,.45])for(let z of [-.8,.45])box(iron,x,4.56,z,.12,1.1,.12)
cyl(iron,-.17,5.95,-.17,1.03,1.86)
for(let y of [5.09,5.55,6.33,6.87])cyl(trim,-.17,y,-.17,1.06,.069)
for(let j=0;j<20;j++)box(trim,-.17+1.025*Math.cos(j*pi/10),5.96,-.17+1.025*Math.sin(j*pi/10),.03,1.78,.03)
for(let x of [-5,-3]){cyl(iron,x,4.39,.81,.05,.75);cyl(wood,x,4.8,.81,.61,.09)}
light(-4,5,-1.4,0xff7837,6,4)
section('Escalera')
for(let i=0;i<22;i++){
 let y=.16+(i+1)*.175,z=3.41-i*.307
 box(trim,-7.94,y-.1,z,1.74,.2,.31);box(edge,-7.94,y,z,1.77,.04,.35)
 for(let x of [-8.8,-7.09])if(x<-8||i<20)box(iron,x,y+.45,z,.048,.96,.048)
}
for(let x of [-8.8,-7.09])box(iron,x,2.92,.49,.082,.092,7.12,0,.518)
sign('BRASIL',-5.77,2.28,2.11,1.47,.42,'#dedbec','#162242',0,.4)
section('Kiosco',3.31,.16,-6.8,.3)
box(iron,0,1.41,0,2.51,2.82,2.39);box(trim,0,2.91,0,2.8,.2,2.66)
for(let j=0;j<26;j++)box(j%2?iron:tile,0,.1+j*.085,1.21,2.27,.08,.08)
sign('KIOSCO',0,2.55,1.23,2.42,.6)
for(let i=0;i<12;i++)box([wine,paint,edge,glass][i%4],1.27,.7+Math.floor(i/4)*.47,-.72+i%4*.5,.04,.44,.36)
light(3.9,2.7,-4.33,0xff245e,9,5)
section('Linea_60',10,0,6,-.18)
box(wine,0,1.44,0,2.55,2.25,9.2);box(paint,0,2.04,0,2.58,1.21,9.26)
box(iron,0,2.73,0,2.61,.27,9.21)
for(let side of [-1,1]){
 for(let j=0;j<9;j++){box(glass,side*1.3,2,-4+j,.046,.94,.9);box(iron,side*1.33,2.19,-4+j,.04,.033,.9)}
 for(let j of [-3,3]){
 part(round,black,side*1.25,.55,j,.55,.32,.55,0,0,pi/2);part(round,tile,side*1.26,.55,j,.31,.34,.31,0,0,pi/2)
 }
 box(glass,side*.61,1.9,-4.65,1.17,.97,.07);box(amber,side*.89,.78,-4.65,.34,.17,.08)
}
sign('60   CONSTITUCIÓN',0,2.63,-4.69,2.46,.47,'#ffbb65','#120e1c',pi)
box(iron,0,.41,-4.69,2.58,.23,.21);
// Línea 60, carrocería y equipamiento de techo
const azul=mat('Cian',0x36dfff,.3,.1,null,1.7),rosa=mat('Magenta',0xff208d,.35,0,null,1.8),rubber=mat('Grafito',0x212337,.26,.4)
for(let i of [-1,1]){
 for(let y of [.55,1.21,2.64])box(iron,i*1.31,y,0,.06,.074,9.28)
 box(amber,i*1.33,2.36,0,.03,.04,8.83)
 box(red,i*.96,1,4.61,.29,.54,.08)
 for(let j=-4;j<5;j++)box(iron,i*1.33,2,j+.47,.053,1.1,.064)
 for(let z of [-3,3])cyl(iron,i*.7,2.91,z,.245,.1)
 box(iron,i*1.45,2.26,-4.34,.24,.44,.16)
}
box(iron,0,1.97,4.64,2.39,1.06,.09)
sign('60   •   BOCA',0,2.32,4.72,1.68,.32)
for(let j=0;j<8;j++)box(iron,0,.61+j*.069,-4.67,1.29,.04,.06)
box(tile,0,3,0,1.8,.31,2.9)
for(let z of [-.67,.67]){
 cyl(black,0,3.16,z,.57,.08)
 for(let i=0;i<9;i++)box(trim,0,3.22,z,1.09,.03,.038,i*.35)
}
for(let i of [-1,1]){
 box(paint,i*1.316,1.34,0,.033,.089,9.12)
 box(edge,i*1.357,1.09,0,.028,.04,9.24)
 box(iron,i*1.36,1,2.85,.041,2.23,1.17)
 for(let j of [-1,1])box(glass,i*1.39,1.58,2.85+.27*j,.038,1.48,.47)
 for(let j=0;j<8;j++)box(amber,i*1.377,1.14,-4+j*.68,.03,.06,.123)
 box(amber,i*1.13,2.61,-4.666,.113,.061,.048)
 box(iron,i*.57,1.64,-4.701,.77,.033,.027,0,0,.35)
}
sign('LÍNEA 60',1.36,.92,-.46,1.67,.38,'#feecc4','#6f1d20',pi/2,.55)
sign('LÍNEA 60',-1.36,.92,-.46,1.67,.38,'#feecc4','#6f1d20',-pi/2,.55)
section('Estacion',-4.8,0,-12)
box(plaster,0,4,0,23,8,4)
for(let i=-5;i<=5;i++){box(glass,i*2,2.55,2.04,1.58,5,.15);box(trim,i*2+1,3,2.17,.24,6,.43)}
box(edge,0,5.66,2.18,23,.38,.63)
sign('CONSTITUCIÓN',0,6.47,2.2,7,.88,'#b8cee1','#182139',0,.55)
for(let j=0;j<1;j++)sign('ORDEN Y SANGRE',6,6-j*1.1,2.26,4.5,.95,'#ff1849','#200919')
light(3,3,-9,0xec1643,31,9,6)
section('Alumbrado')
for(let [x,z] of [[-6.86,4],[4,-2],[6,-8]]){
 cyl(iron,x,2,z,.066,4);cyl(iron,x,.65,z,.162,1)
 cyl(amber,x,4,z,.19,.5);cyl(iron,x,4.31,z,.31,.14)
 light(x,3.85,z,0xff8650,10,5,2.6)
}
const cyan='#3defff',mag='#ff2972',lav='#bd95ff'
const green=mat('Verde municipal',0x245d53,.56),leaf=mat('Hiedra',0x407050),foil=mat('Chapa',0x9199a2,.33,.62)
section('Ochava_Detalles')
// Albardillas, postes, canaletas, bajadas y carpinterías
for(let x of [-6.83,-5.05,-.25]){
 box(trim,x,1.93,2.11,.18,3.58,.25)
 for(let y=.55;y<3.39;y+=.28)box(edge,x,y,2.24,.23,.239,.064)
}
for(let x of [-6.6,-4.91]){
 cyl(iron,x,2.14,2.28,.063,3.92)
 for(let y=.63;y<4;y+=.64)cyl(foil,x,y,2.28,.078,.064)
}
for(let i=0;i<22;i++){let x=-6.83+i*.31;box(edge,x,3.63,2.19,.164,.14,.19)}
for(let x of [-4,-2]){
 for(let j of [-1,1])box(trim,x+j*.77,5.75,-1.87,.1,2.88,.11)
 for(let j=0;j<7;j++)box(edge,x-.71+j*.235,7.4,-1.86,.173,.14,.27)
 box(trim,x,6.57,-1.8,1.37,.07,.08)
}
for(let x of [-5.87,-3.82,-1.7]){
 for(let j=0;j<2;j++){
 let z=1.45-j*1.47
 cyl(trim,x,4.23,z,.25,.43);cyl(edge,x,4.42,z,.28,.09)
 for(let k=0;k<13;k++)part(new T.OctahedronGeometry(),leaf,x+rnd()*.45-.22,4.52+rnd()*.3,z+rnd()*.4-.2,.105,.31,.124,0,rnd()-.5,rnd()*1.9-.95)
 }
}
for(let i=0;i<15;i++){
 let x=-6.32+rnd()*1.3,z=2.34+rnd()*.09,len=4+Math.floor(rnd()*17)
 for(let j=0;j<len;j++)part(new T.OctahedronGeometry(),leaf,x+.09*Math.sin(j),4.49-.086*j,z,.1,.105,.043,0,0,rnd())
}
for(let x of [-5,-3])for(let j of [-1,1]){
 let a=x+j*.72
 cyl(wood,a,4.44,.83,.26,.065);cyl(iron,a,4.22,.83,.044,.44)
 box(iron,a+j*.23,4.66,.83,.05,.43,.47)
}
for(let x of [-4.75,-3.45,-2.15]){
 box(tile,x,8.52,-2.84,1.16,.82,.61)
 for(let i=0;i<9;i++)box(iron,x,8.24+i*.066,-2.525,1,.039,.025)
 box(azul,x+.45,8.86,-2.515,.11,.037,.026)
}
for(let x of [-2.46,-1.9]){
 cyl(iron,x,9.52,-3,.042,3.49);cyl(red,x,11.28,-3,.06,.12)
 for(let j=0;j<6;j++)box(foil,x,10+j*.18,-3,.8,.025,.035)
}
function cable(x,y,z,X,Y,Z,s){
 let v=new T.QuadraticBezierCurve3(new T.Vector3(x,y,z),new T.Vector3((x+X)/2,(y+Y)/2-s,(z+Z)/2),new T.Vector3(X,Y,Z))
 part(new T.TubeGeometry(v,18,.017,4,false).toNonIndexed(),black,0,0,0,1,1,1)
}
for(let j=0;j<4;j++){
 cable(-13,6+j*.14,3,-6.86,4.67,4,1.6+j*.26)
 cable(4,4.69,-2,5.8,6,-9.3,1+j*.37)
}
for(let [x,z] of [[-6.86,4],[4,-2]]){
 cyl(iron,x,4.54,z,.042,.82)
 for(let j=0;j<5;j++)cyl(iron,x,4.34+j*.071,z,.153,.035)
 for(let i of [-1,1])box(iron,x+i*.18,3.99,z,.027,.56,.027)
}
section('Vereda')
for(let j=-14;j<=4;j++){
 box(edge,j,.152,4.48,.962,.14,.145);box(edge,4.48,.152,j,.145,.14,.962)
 if(j%3===0){box(amber,j,.23,4.48,.18,.015,.063);box(azul,4.48,.23,j,.07,.016,.15)}
}
for(let [x,z] of [[-6.13,3.41],[3.98,-3.76],[-9.7,3]]){
 cyl(green,x,.66,z,.327,1);cyl(iron,x,1.16,z,.372,.136);cyl(black,x,1.235,z,.236,.025)
 for(let j=0;j<11;j++)box(iron,x+.326*Math.cos(j*.571),.63,z+.326*Math.sin(j*.571),.032,.8,.032)
 cyl(edge,x,.968,z,.337,.086)
 for(let j=0;j<3;j++){
 let a=x-.44-rnd()*.28,b=z+rnd()*.7-.4
 part(new T.IcosahedronGeometry(1,0),rubber,a,.42,b,.31,.32,.29)
 box(black,a,.73,b,.114,.115,.103)
 }
}
for(let j=0;j<120;j++){
 let x=rnd()*16-11,z=3.68+rnd()*.68
 box([edge,trim,black,wood][j%4],x,.169,z,.028+rnd()*.151,.006,.026+rnd()*.104,rnd()*3)
}
for(let x of [-9,-4,2,7]){
 cyl(iron,x,.002,6.85,.48,.026);cyl(tile,x,.017,6.85,.396,.019)
 for(let j=-3;j<=3;j++)box(black,x,.032,6.85+j*.085,.66-.046*Math.abs(j),.009,.035)
}
for(let j=-40;j<=17;j+=2){box(edge,j,.004,11.2,1.08,.006,.105);box(edge,11.2,.006,j,.103,.008,1.04)}
for(let x of [-.9,1,2.5]){cyl(iron,x,.52,4.11,.086,.79);cyl(foil,x,.79,4.11,.094,.09)}

section('Carteles')
function vertical(txt,x,y,z,col,a=0){
 let h=txt.length*.56+.27
 let t=tex((c,W,H)=>{
 c.fillStyle='#100c22';c.fillRect(0,0,W,H);c.fillStyle=c.shadowColor=c.strokeStyle=col;c.shadowBlur=21;c.lineWidth=6;c.strokeRect(9,9,W-18,H-18)
 c.textAlign='center';c.font='bold 165px "Noto Sans CJK JP",sans-serif'
 Array.from(txt).forEach((s,i)=>c.fillText(s,128,185+190*i))
 },256,txt.length*190+62)
 box(mat(txt,0xffffff,.4,0,t,1.38),x,y,z,.8,h,.184,a)
}
vertical('SUR',-6.82,4.02,2.85,cyan,.48)
vertical('PIZZA',2.37,4.04,-.66,mag,.64)
vertical('SUBE',5.98,6.18,-9.43,lav)
sign('DISTRITO 11',-3.35,7.82,-1.66,3.71,.66,cyan,'#091223',0,1.23)
sign('PEDIDOS • RETIRO',2.29,3.26,-2.67,3,.45,cyan,'#13112b',pi/2)
sign('SUBE',3.72,2.03,-4.65,.75,.29,cyan,'#041331')
for(let i=0;i<9;i++)box(i%3?wine:paint,-5.98+(i%3)*.24,1.11+Math.floor(i/3)*.28,2.027,.217,.26,.03)
light(-6.61,3.1,3.1,0x1cdcfd,12,5,3);light(2.91,3,-.7,0xff1274,14,5,3)
// Publicidad y equipamiento urbano
for(let x of [2.47,4.43])box(iron,x,3.49,-5.26,.088,1.38,.096)
box(iron,3.48,3.83,-5.15,3.67,1.49,.127,.25)
box(iron,1.8,4.5,-9.68,7.58,3,.23)
for(let j=-3;j<4;j++)box(foil,j,6.02,-9.56,.63,.061,.065)
for(let j=0;j<7;j++)box(iron,3.45,3.32,-6.2+j*.12,1.54,.06,.061)
for(let x of [-6.15,-3.72,-1.24]){
 box(iron,x,4.13,2.25,1.75,.35,.27)
 for(let j=-5;j<6;j++){
 part(new T.OctahedronGeometry(),j%2?green:leaf,x+j*.146,4.36+rnd()*.1,2.29,.15,.24,.159,.32,.6,rnd()-.5)
 }
}
for(let x of [-7,-4,-.4,3.1]){
 box(iron,x,.013,4.83,.79,.02,.32)
 for(let j=0;j<8;j++)box(foil,x+j*.093-.326,.029,4.83,.024,.01,.28)
}
for(let [x,z] of [[-1.74,3.88],[5.13,.92]]){
 cyl(iron,x,.055,z,.017,.01)
}
for(let j=0;j<8;j++){
 let x=-3.1+j*.31
 box(iron,x,.82,2.175,.069,.56,.046)
}
for(let x of [-1.7,-1.34]){
 box(trim,x,4.22,-.88,.307,.42,.39)
 for(let j=0;j<3;j++)box(iron,x,4.15+j*.1,-.67,.254,.05,.014)
}
let rebel=tex((c,W,H)=>{
 c.fillStyle='#461324';c.fillRect(0,0,W,H);c.fillStyle='#ffded0';c.font='italic 900 82px sans-serif'
 c.fillText('EL BARRIO',8,100,490);c.fillText('RESISTE',8,194,490);grain(c,W,H,3522)
},512,240)
box(mat('Resistencia',0xffffff,.84,0,rebel,.25),-5.7,1.12,2.113,1.24,.62,.031,0,0,-.12)

section()
const bus=world.getObjectByName('Linea_60')
// Vapor de las bocas de tormenta y textura de luz rasante
const steam=[]
for(let i=0;i<14;i++){
 let m=new T.Sprite(new T.SpriteMaterial({map:grad,color:i%2?0xcddeff:0xffb7ba,transparent:true,depthWrite:false,opacity:.11}))
 steam.push(m);S.add(m)
}
const rim=new T.DirectionalLight(0x7766d9,.41);rim.position.set(3,5,-9);S.add(rim)
bus.traverse(o=>o.castShadow=false)
let streetTime=0,busTime=0,traffic=true
function path(t){
 // Dos trayectos opuestos por carriles concéntricos
 let r=t<13?9.45:12.86,dir=t<13?1:-1,u=t%13/13
 let arc=r*pi/2,L=114+arc,s=(dir>0?u:1-u)*L-57
 let a=Math.min(pi/2,Math.max(0,s/r))
 return [Math.sin(a)*r+Math.min(s,0),Math.cos(a)*r-Math.max(0,s-arc),a-pi/2+(dir===1?0:pi)]
}
function floorFX(parent,x,z,c,w,d,y=.04){
 let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:grad,color:c,transparent:true,opacity:.83,depthWrite:false,blending:c?T.AdditiveBlending:T.NormalBlending}))
 m.position.set(x,y,z);m.rotation.x=-pi/2;parent.add(m);return m
}
const moving=new T.Group();S.add(moving)
floorFX(moving,0,0,0,6,16)
for(let i of [-1,1]){floorFX(moving,i,-6.3,0xffaf5c,2.2,6);floorFX(moving,i,4.6,0xff102c,1.2,2)}
for(let o of world.children)if(o.name.startsWith('Auto_')){
 let a=floorFX(S,o.position.x,o.position.z,0,3.9,7);a.rotation.order='YXZ';a.rotation.y=o.rotation.y
}
const lcd=tex(()=>{},768,288)
const lcdMat=new T.MeshBasicMaterial({map:lcd})
screen(-6.735,2.74,-4.72,pi/2,2.29,1.12,lcdMat)
function screen(x,y,z,a,w,h,m){
 let obj=new T.Mesh(new T.PlaneGeometry(w,h),m);obj.position.set(x,y,z);obj.rotation.y=a;S.add(obj);return obj
}
screen(3.49,3.82,-5.04,.25,3.51,1.32,lcdMat)
screen(1.8,4.5,-9.52,0,7.3,2.74,lcdMat)
let lastFrame=-1
function broadcast(sec){
 let frame=Math.floor(sec*9)
 if(lastFrame===frame)return;lastFrame=frame
 let c=lcd.image.getContext('2d'),i=Math.floor(sec/5)%3
 let tone=['#ff2043','#36e9ff','#ffa544'][i]
 c.fillStyle='#100c20';c.fillRect(0,0,768,288)
 c.strokeStyle=c.fillStyle=tone;c.lineWidth=6;c.strokeRect(4,4,760,280)
 c.font='bold 27px monospace';c.fillText('BA   //   RED METROPOLITANA   •   03:24',29,46)
 c.font='900 77px sans-serif';c.fillText(['ORDEN Y SANGRE','ÚLTIMO ROCA','TOQUE DE QUEDA'][i],26,155,710)
 c.fillRect(0,192,768,96);c.fillStyle='#160c21';c.font='bold 43px monospace'
 for(let j=0;j<2;j++)c.fillText(['PRESIDENCIA DE LA NACIÓN   ✦','ANDÉN 3   •   終電   •   03:30','CIRCULACIÓN RESTRINGIDA  ///'][i],768*j-frame*9%768,257,736)
 c.fillStyle='#0004';for(let y=0;y<288;y+=5)c.fillRect(0,y,768,2)
 lcd.needsUpdate=true
}
const holoMat=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,color:0x38ebff,map:tex(c=>{
 c.strokeStyle=c.fillStyle='white';c.lineWidth=10;c.beginPath();c.arc(256,241,195,0,2*pi);c.stroke()
 c.font='900 185px sans-serif';c.textAlign='center';c.fillText('60',256,290)
 c.font='bold 38px monospace';c.fillText('RETIRO',256,351)
 c.clearRect(0,441,512,70)
 for(let j=0;j<512;j+=6)c.clearRect(0,j,512,2)
})})
let holo=screen(3.94,2.02,2.91,.45,1.41,1.41,holoMat)
const rings=[]
for(let i=0;i<3;i++){
 let m=new T.Mesh(new T.RingGeometry(.32,.346,48),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,color:0x4adfff,blending:T.AdditiveBlending,depthWrite:false}))
 m.rotation.x=-pi/2;m.position.set(3.94,1,2.91);S.add(m);rings.push(m)
}
let cyanPool=floorFX(S,3.94,2.91,0x009bcf,2.2,2.3,.255)
function animate(dt){
 streetTime+=dt;if(traffic)busTime+=dt*.64
 let t=streetTime,[x,z,a]=path((busTime+4.2)%26)
 steam.forEach((s,i)=>{let y=(t*.38+i*.137)%1;s.position.set((i%2?-4:3.1)+Math.sin(t+i)*y*.48,.05+y*1.68,4.83+.34*y);s.scale.setScalar(.57+y*1.56);s.material.opacity=.19*Math.sin(y*pi)})
 rim.intensity=.8*$('moon').value/100
 bus.position.set(x,0,z);bus.rotation.y=a;moving.position.copy(bus.position);moving.rotation.y=a
 let k=$('power').value/100;broadcast(t);lcdMat.color.setScalar(k)
 holo.position.y=2.06+.094*Math.sin(2*t);holo.rotation.y=.55+.55*Math.sin(t*.86)
 holoMat.opacity=k*(.88+.09*Math.cos(t*16));cyanPool.material.opacity=.6*k
 rings.forEach((m,i)=>{let u=(i/3+t*.6)%1;m.position.y=.88+.6*u;m.scale.setScalar(.5+u);m.material.opacity=k*(1-u)})
}
$('traffic').onclick=()=>{traffic=!traffic;$('traffic').textContent=traffic?'Pausar colectivo':'Reanudar colectivo'}
$('turn').onclick=()=>{busTime=busTime%26<13?1.7:14.55;view(2.1,1.9,3,.55,18,.83)}
// Reflejos fragmentados en charcos del asfalto, solo en la vista en tiempo real
const wet=tex((c,w,h)=>{
 for(let y=0;y<h;y++){
 let f=y/h,drift=(rnd()-.5)*(.025+f*.23),r=.08+.25*f
 c.fillStyle='rgba(255,255,255,'+(.055*(1-f))+')'
 c.fillRect((.5+drift-r)*w,y,2*r*w,1)
 for(let n=0;n<9;n++){
 let v=rnd()-.5
 c.fillStyle='rgba(255,255,255,'+(rnd()**3*(1-f)*(1-Math.abs(v)*2))+')'
 c.fillRect((.5+drift+v*r*2)*w,y,rnd()*w*.14,1.6)
 }
 }
},256,640)
const puddles=[]
for(let [x,z,col,scale] of [[-6.66,4.57,0x00cfff,2],[5.1,-.4,0xff1779,2],[1.8,4.57,0xff4324,3.5],[-2.4,4.57,0xff852a,4],[-5.35,4.57,0xffb344,1.6],[4.91,-2,0xff5650,1.7],[5.3,-4.37,0xfa0e52,2],[9.6,-8,0xfa0e45,4]]){
 let m=new T.Mesh(new T.PlaneGeometry(scale,6.5),new T.MeshBasicMaterial({color:col,map:wet,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.rotation.y=.37;m.position.set(x+1.18,.022,z+3.04);S.add(m);puddles.push(m)
}
const hemi=new T.HemisphereLight(0xa5b6ff,0x905479,.4),sun=new T.DirectionalLight(0x9baaff,1)
sun.position.set(-7,14,7);sun.castShadow=true;sun.shadow.mapSize.set(768,768);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.2,far:55});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025
S.add(hemi,sun);S.add(sun.target);R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true
let drops=new Float32Array(2400*6)
for(let i=0;i<drops.length;i+=6){let x=rnd()*35-17,y=rnd()*16,z=rnd()*35-17;drops.set([x,y,z,x+.06,y+.32,z],i)}
let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(drops,3))
S.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0xb1cfff,transparent:true,opacity:.29,depthWrite:false})))
function update(){
 let a=$('moon').value/100,p=$('power').value/100
 puddles.forEach(m=>m.material.opacity=(.26+.014*$('rain').value)*p)
 hemi.intensity=a;sun.intensity=a*1.85
 lights.forEach(([l,n])=>l.intensity=n*p);glows.forEach(s=>s.material.opacity=.48*p)
 practical.forEach(([m,n])=>m.emissiveIntensity=n*p)
 g.setDrawRange(0,48*$('rain').value)
 $('blackout').textContent=p?'Apagón':'Restablecer luces'
}
for(let id of ['moon','power','rain'])$(id).oninput=update
update()
$('blackout').onclick=()=>{$('power').value=+$('power').value?0:77;update()}
$('menu').onclick=()=>{$('panel').hidden=!$('panel').hidden;$('menu').classList.toggle('active')}
setTimeout(()=>$('info').hidden=true,5500)
// Mallas locales, un lote por articulación
const add=(o,x,y,z,g=S)=>{g.add(o);o.position.set(x,y,z);return o}
const asset=await new GLTFLoader().loadAsync('../recursos/personajes/'+quality+'/nocturna.glb')
await cargarPosturas(asset)
asset.animations.push(...await movimientos(asset.scene,"nocturna"))
// Accesorio rígido en el espacio del personaje. La pelvis guía la posición
// y el giro horizontal sin trasladar a la pieza las torsiones de las piernas.
const pelvis=asset.scene.getObjectByName('mixamorigHips')
const sedRoot=new T.Group()
asset.scene.add(sedRoot)
const sedModels=await Promise.all(['sedenfundanda','sed','funda'].map(async name=>{
 const {scene}=await new GLTFLoader().loadAsync('../recursos/personajes/'+(name==='funda'?'':quality+'/')+name+'.glb')
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return
  mesh.castShadow=true
  // Los GLB traen tangentes nulas. Three.js las deriva de las UV.
  mesh.geometry.deleteAttribute("tangent")
  mesh.material.normalScale.setScalar(.48)
  mesh.material.metalness=.18;mesh.material.roughness=.72
  mesh.material.emissiveMap=mesh.material.map;mesh.material.emissive.setScalar(.42)
  ink(mesh.material)
 })
 scene.position.set(-.184,-.056,0)
 sedRoot.add(scene)
 return scene
}))
sedRoot.scale.setScalar(.575)
const sedInHand=montarSed(asset.scene,sedModels[1])
const hipAxis=new T.Vector3()
function sedPose(){
 sedModels[0].visible=!sedInHand.visible
 sedModels[1].visible=false
 sedModels[2].visible=sedInHand.visible
 hipAxis.set(1,0,0).applyQuaternion(pelvis.quaternion)
 const yaw=Math.atan2(hipAxis.x,hipAxis.z)
 sedRoot.position.copy(pelvis.position)
 sedRoot.position.x+=.128*Math.cos(yaw)
 sedRoot.position.z-=.128*Math.sin(yaw)
 sedRoot.position.y-=.032
 const tilt=clamp((pelvis.position.y-.26)*3,.32,1.02)
 sedRoot.rotation.set(0,yaw-pi/2,tilt,'YXZ')
}
$('sedView').onclick=()=>{
 const show=$('sedView').getAttribute('aria-pressed')!=='true'
 $('sedView').setAttribute('aria-pressed',String(show))
 $('sedView').textContent=show?'SED · Con funda':'SED · Sin funda'
}
function actor(x,z){
 const g=add(new T.Group(),x,0,z),root=asset.scene
 g.add(root);root.scale.setScalar(1.78*1.13)
 root.traverse(m=>{if(m.isSkinnedMesh){m.castShadow=true;m.frustumCulled=false;m.material.emissiveMap=m.material.map;m.material.emissive.setScalar(.38)}})
 const mix=new T.AnimationMixer(root),actions={},lengths={}
 const feet=['LeftFoot','RightFoot','LeftToeBase','RightToeBase'].map(n=>root.getObjectByName('mixamorig'+n)),v=new T.Vector3()
 for(const clip of asset.animations){
  const hip=clip.tracks.find(t=>t.name.endsWith('Hips.position'))
  if(hip){
   const u=hip.values
   for(let i=0;i<u.length;i+=3){
    if(clip.name==='run'){u[i]=-.001913;u[i+2]=.028694}
    if(clip.name==='run_upstairs')u[i+1]-=.2763389*i/(u.length-3)
   }
  }
  const a=actions[clip.name]=mix.clipAction(clip)
  if(!['walk','wait','run','run_upstairs'].includes(clip.name))continue
  a.play()
  let total=0,last,min=Infinity
  for(let i=0;i<=48;i++){
   mix.setTime(clip.duration*i/48)
   feet.forEach((f,j)=>{f.getWorldPosition(v);if(j>=2)min=Math.min(min,v.y);if(!j){if(i)total+=Math.abs(v.z-last);last=v.z}})
  }
  lengths[clip.name]=total*.98
  if(clip.name==='walk')lengths.base=min
  else if(hip)for(let j=1;j<hip.values.length;j+=3)hip.values[j]+=(lengths.base-min)/root.scale.x
  a.stop()
 }
 lengths.lateralBaja=.48*root.scale.x;lengths.sigilo=.984*root.scale.x;lengths.lateral=.48*root.scale.x;actions.wait.play();mix.update(0)
 return {x,z,g,mix,actions,lengths,state:'wait',shadow:floorFX(S,x,z,0,1.47,1.23)}
}
function pose(o,dt){
 let delta=Math.atan2(Math.sin(o.a-o.g.rotation.y),Math.cos(o.a-o.g.rotation.y))
 o.g.rotation.y+=delta*(1-Math.exp(-dt*14))
 let state=closeup?$('clips').value:cover?((o.dist<.0001?'pared':'lateral')+(cover.low?'Baja':'')):sneak?(o.dist<.0001?'agachada':'sigilo'):o.dist<.0001?'wait':o.up?'run_upstairs':fast()?'run':'walk'
 let a=o.actions[state]
 if(state!==o.state){
   if(!a.isRunning())a.reset().setEffectiveWeight(0).play()
   o.state=state
 }
 for(let [name,action] of Object.entries(o.actions)){
   if(!action.isScheduled())continue
   let w=T.MathUtils.lerp(action.getEffectiveWeight(),name===state?1:0,1-Math.exp(-dt*16))
   if(w<.001&&name!==state){action.stop();continue}
   action.setEffectiveWeight(w)
   action.timeScale=1
   if(!closeup&&name===state&&o.lengths[name]&&name!=='wait'&&dt>0)action.timeScale=clamp(o.dist/dt*action.getClip().duration/o.lengths[name],.25,2.4)
 if(!closeup&&name.startsWith('lateral'))action.timeScale*=-side
 }
 mirada.restaurar();o.mix.update(dt);mirada.inclinar(cover,peek);sedPose()

}
let sprint=false
const fast=()=>!sneak&&(sprint||keys.ShiftLeft||keys.ShiftRight)
$('sprint').onclick=()=>{detach();if(sneak)toggle();sprint=!sprint;$('sprint').classList.toggle('active',sprint)}
const p=actor(2.12,3.01,true),keys={},stick=$('stick')
let sneak=false,joy=[0,0],follow=true,area='',exposure=0,level=0
p.a=.65;p.g.rotation.y=p.a
$('esc').oninput=()=>{
 const ratio=+$('esc').value/100
 const factor=ratio*1.78/asset.scene.scale.x
 asset.scene.scale.setScalar(ratio*1.78)
 p.shadow.scale.multiplyScalar(factor)
 for(let k in p.lengths)p.lengths[k]*=factor
 $('percent').textContent=$('esc').value+' %'
}
const aura=new T.PointLight(0xe8d4ff,3.1,3.4);S.add(aura)
const playerRing=new T.Mesh(new T.RingGeometry(.405,.417,42),new T.MeshBasicMaterial({color:0xff576a,transparent:true,opacity:.68,side:T.DoubleSide,depthTest:false}))
playerRing.rotation.x=-pi/2;playerRing.renderOrder=99;S.add(playerRing)
const decor=['Edificio','Terraza','Vidriera','Salon','Entrada','Ochava_Detalles','Carteles','Rellano','Hoja1','Hoja-1']
const cut=world.children.filter(m=>decor.includes(m.name))
const station=world.getObjectByName('Estacion')
const near=(x,z,X,Z,w,d)=>Math.abs(x-X)<w&&Math.abs(z-Z)<d
const inside=(x,z)=>x>-7&&x<2&&z>-8&&z<2&&x+z<2.07
const barriers=[
[3.31,-6.8,1.54,1.52],
[-6.13,3.41,.53,.46],[3.98,-3.76,.46,.46],[-9.7,3,.57,.5],[3.96,1.2,.48,.42],[3.94,2.91,.45,.46],[-6.86,4,.33,.3],[4,-2,.31,.31],[6,-8,.3,.3]]
// La fachada y la sala comparten modelos, pero cada pantalla tiene su propia escena.
for(let x of [-.9,1,2.5])barriers.push([x,4.11,.2,.2])
const lots=[],landmarks=[],dots=[],routes=[];
// Límites de cada edificio, compartidos con el plano y las colisiones
const ranges=[[-37,-27],[-23,-12],[-8,2]]
const venues=['CINE SUR','SANTA LUCÍA','HOTEL  夜','TALLER 09','PLAZA','ARCHIVO','MERCADO','RADIO SUR']
const palette=[rosa,azul,amber,amber,red,red,azul,rosa]
const tint=['#ff4fa4','#61ebff','#ffd481','#ffbd56','#ff3754','#ff405e','#61ebff','#ff4fa4']
const facade=[mat('Azulejo',0x34405c),mat('Ladrillo',0x884351),mat('Hormigón',0x625970)]
for(let i=0;i<8;i++){
 if(i===4)continue
 let [l,r]=ranges[i%3],[b,t]=ranges[Math.floor(i/3)]
 if(i===7)r=-12
 let x=(l+r)/2,z=(b+t)/2,w=r-l,d=t-b,H=[7,10,12,5,0,8,6,9][i],ne=palette[i]
 section(venues[i],x,0,z)
 lots.push({l,r,b,t,H,group});landmarks.push([x,z,venues[i]])
 box(facade[i%3],0,H/2,0,w,H,d)
 box(iron,0,H,0,w+.33,.32,d+.33)
 box(iron,0,H+.6,0,3,1.1,2)
 for(let k=0;k<6;k++)box(foil,0,H+.26+k*.12,1.02,2.7,.034,.05)
 cyl(iron,2,H+1.6,-2,.05,3.3);cyl(red,2,H+3.28,-2,.09,.17)
 for(let j=0;j<4;j++){
 let a=j*pi/2,W=j%2?d:w,D=j%2?w:d,si=Math.sin(a),co=Math.cos(a)
 function wall(m,u,y,v,s,h,q){box(m,u*co+(D/2+v)*si,y,(D/2+v)*co-u*si,s,h,q,a)}
 if(j===0||j===1){
 for(let u of [-W*.39,W*.39]){
 wall(iron,u,1.92,.225,.12,3.6,.16)
 for(let y of [.5,1.46,2.42])wall(foil,u,y,.3,.17,.09,.09)
 }
 for(let h=4.6;h<H-.6;h+=2.45){
 wall(iron,0,h-.76,.55,3.48,.16,.92)
 for(let q=-7;q<=7;q++)wall(iron,q*.236,h-.33,.93,.035,.8,.05)
 wall(foil,0,h+.07,.93,3.42,.046,.05)
 wall(facade[(i+1)%3],3,h,.47,1.2,.79,.64)
 for(let k=-2;k<=2;k++)wall(black,3,h+k*.108,.81,1.03,.04,.05)
 wall(ne,3.47,h+.31,.82,.14,.04,.04)
 }
 }
 wall(black,0,1.6,.04,W-.4,2.94,.1)
 wall(iron,0,3.32,.28,W,.25,.73)
 wall(ne,0,3.26,.66,W-.12,.055,.04)
 for(let k=-2;k<=2;k++){
 let u=k*W/5
 wall(k?glass:rubber,u,1.5,.13,W/5-.17,2.5,.08)
 if(!k)for(let n=0;n<13;n++)wall(iron,u,.4+n*.175,.19,1.75,.055,.05)
 else{wall(iron,u,1.6,.19,.05,2.6,.09);wall(ne,u,.57,.2,1.32,.036,.03)}
 for(let y=4.66;y<H-.42;y+=2.45){
 wall(iron,u,y,.09,1.51,1.88,.18)
 wall(rnd()<.24?amber:glass,u,y,.19,1.29,1.65,.04)
 wall(iron,u,y,.23,.065,1.68,.03)
 wall(edge,u,y-.93,.21,1.67,.13,.48)
 for(let h=0;h<3;h++)wall(black,u,y-.78+h*.18,.42,1.63,.036,.04)
 }
 }
 if(j%2===i%2)sign(venues[i],si*(D/2+.31),2.57,co*(D/2+.31),5,.89,tint[i],'#110d24',a,1.45)
 let X=x+si*(D/2+1),Z=z+co*(D/2+1)
 dots.push([X,Z]);floorFX(S,X,Z,ne.color.getHex(),j%2?4:7,j%2?7:4,.173)
 }
}
section('Plaza del Sur')
for(let [x,z] of [[-23,-23],[-12,-12],[-23,-12],[-12,-23]]){
 cyl(iron,x,.42,z,1.2,.53);cyl(foil,x,.69,z,1.23,.12);cyl(wood,x,1.29,z,.15,1.54)
 for(let i=0;i<12;i++){
 let a=2.4*i
 part(new T.IcosahedronGeometry(1,0),i%3?leaf:green,x+.68*Math.cos(a),1.72+rnd()*.7,z+.68*Math.sin(a),.63,.56,.64,a)
 }
 barriers.push([x,z,1.27,1.27])
}
for(let [x,z,a] of [[-33,2.62,0],[-16,2.62,0],[-16,-37.7,pi],[-37.66,-19,-pi/2],[2.64,-31,pi/2],[-25.98,-29,pi/2]]){
 box(iron,x,1.42,z,1.41,2.53,.81,a)
 const X=x+.44*Math.sin(a),Z=z+.44*Math.cos(a)
 sign('S U B E',X,2.34,Z,1.24,.42,'#56ffff','#152348',a)
 box(glass,X,1.65,Z,1.15,.78,.06,a);box(azul,X,.78,Z,.92,.08,.07,a)
 barriers.push([x,z,.82,.82])
}
for(let i=0;i<8;i++){
 let x=-38+5*i
 cable(x,4,-27,x,4,-23,.72)
 cable(-12,4,x,-8,4,x,.8)
}

for(let j=0;j<4;j++){
 let a=j*pi/2,x=-17.5+Math.cos(a)*5.9,z=-17.5+Math.sin(a)*5.9
 box(iron,x,.47,z,.93,.61,3,a);box(wood,x,.8,z,1,.15,3,a)
 box(azul,x,.71,z,1.04,.03,3.04,a);barriers.push([x,z,j%2?1.6:.58,j%2?.58:1.6])
}
cyl(iron,-17.5,.39,-17.5,1.92,.5);cyl(red,-17.5,.66,-17.5,1.77,.05)
cyl(black,-17.5,.73,-17.5,1.64,.12)
for(let side of [-1,1])box(red,-17.5+side*.4,2.15,-17.5,.12,2.56,.12,0,0,-side*.31)
barriers.push([-17.5,-17.5,1.94,1.94]);dots.push([-17.5,-17.5])
floorFX(S,-17.5,-17.5,0xff183d,10,10,.173)
for(let j=-39;j<4;j++){
 for(let [x,z,a] of [[j,-40,0],[-40,j,pi/2],[j,4.45,0],[4.45,j,pi/2]]){
 box(edge,x,.156,z,.975,.16,.14,a)
 if(j%4===0)box(azul,x,.24,z,.32,.02,.14,a)
 }
 if(j%3===0){box(paint,j,0,-45,1.4,.02,.11);box(paint,-45,0,j,.11,.02,1.4)}
}
for(let [x,z,a] of [[-36,-43,0],[-43,-36,pi/2],[-35,8,0],[8,-35,pi/2]]){
 for(let k=-4;k<=4;k++)box(edge,x+k*.66*Math.cos(a),.01,z+k*.66*Math.sin(a),.34,.015,5,a)
}

for(let j of [-36,-26,-15]){
 for(let [x,z] of [[j,-39.5],[-39.5,j],[j,4.34],[4.34,j]]){
 cyl(iron,x,2.12,z,.083,4);cyl(amber,x,4.19,z,.31,.27);cyl(iron,x,4.4,z,.4,.13)
 floorFX(S,x,z,0xff9145,4,4,.177);dots.push([x,z]);barriers.push([x,z,.26,.26])
 cyl(green,x+(x===-39.5?0:.6),.63,z+(x===-39.5?.6:0),.28,.93);cyl(iron,x+(x===-39.5?0:.6),1.14,z+(x===-39.5?.6:0),.31,.14);barriers.push([x+(x===-39.5?0:.6),z+(x===-39.5?.6:0),.42,.42])
 }
}
// Vereda este de Hornos, más allá de los dos carriles de la línea 60
section('Vereda de enfrente')
for(let i=0;i<4;i++)for(let j=-16;j<3;j++)
 box((i+j)%7?tile:trim,15.5+i,.071,j+.5,.988,.17,.988)
for(let z=-16;z<3;z++){
 box(edge,15,.1,z+.5,.13,.2,.975)
 if(z%3===0)box(azul,15,.21,z+.5,.09,.016,.35)
}
for(let i=0;i<10;i++)box(paint,5.22+i*.995,.012,-4.92,.53,.012,1.95)
for(let z of [-14,-9,-1]){
 cyl(iron,15.54,1.91,z,.063,3.54);cyl(amber,15.54,3.71,z,.26,.14)
 cyl(green,15.63,.59,z+.58,.26,.85);cyl(iron,15.63,1,z+.58,.28,.09)
 barriers.push([15.6,z+.25,.35,.68]);floorFX(S,15.56,z,0xfe8348,3.8,4,.174)
}
landmarks.push([16.7,-6,'GALERÍA'])
const {shop,display,covers}=locales({box,cyl,sign,mat,tex,iron,wood,paint,glass,foil,wine,black,amber,azul,edge,trim,red,green})
const frentes=[]
for(const [i,title] of ['ELECTRO SUR','FARMACIA 24 H','FOTO • SUBE','CAFÉ ORBITAL'].entries()){
 const z=-13.5+i*4.65,H=[7,10,7,10][i],ne=[rosa,azul,amber,red][i]
 section(title,18.92,0,z,-pi/2);frentes.push([group,z,H])
 box(facade[i%3],0,H/2,-1.48,4.64,H,3)
 box(iron,0,H,-1.44,4.68,.25,3.32)
 for(let x of [-2.18,2.18])box(trim,x,1.98,.12,.24,3.8,.34)
 shop(i)
 box(iron,0,3.67,.38,4.45,.13,1.15);box(ne,0,3.59,.95,4.31,.046,.035)
 sign(title,0,3.22,.46,4,.63,['#ff71be','#55fff4','#ffca69','#ff5267'][i],'#110d24')
 for(let y=5;y<H;y+=2.72){
  for(let x of [-1.13,1.13]){
   box(iron,x,y,.11,1.63,1.85,.15)
   box((i+Math.floor(y)+Math.sign(x))%3?glass:amber,x,y,.21,1.43,1.65,.07)
   for(let k=0;k<2+(i+Math.floor(y)+(x>0?3:0))%10;k++)box(trim,x,y+.8-k*.11,.29,1.52,.068,.095)
   if(x<0&&i%2){box(foil,x,y-.64,.49,.92,.51,.49);cyl(black,x,y-.64,.76,.18,.05,pi/2)}
   box(iron,x,y,.3,.058,1.7,.06)
  }
  box(trim,0,y-.94,.33,4.52,.1,.81)
  for(let k=0;k<22;k++)box(iron,-2.1+k*.2,y-.53,.71,.04,.89,.04)
  box(foil,0,y-.09,.71,4.42,.044,.05)
 }
 floorFX(S,17.48,z,[0xff3399,0x21ebff,0xffb538,0xff3344][i],3,5,.169).material.opacity=.31
}
section('Horizonte')
for(let k=-5;k<3;k++)for(let a of [0,pi/2,pi,3*pi/2]){
 let x=-17+Math.sin(a)*39+Math.cos(a)*k*9,z=-17+Math.cos(a)*39-Math.sin(a)*k*9,H=10+rnd()*19
 box(rubber,x,H/2,z,8.9,H,7,a)
 for(let h=2;h<H;h+=2)box(rnd()<.36?iron:glass,x-Math.sin(a)*3.52,h,z-Math.cos(a)*3.52,8,.83,.14,a)
}
section()
station.position.set(-17,0,-51)
const radar=$('map'),ctx=radar.getContext('2d')
function mapUpdate(){
 radar.hidden=closeup
 if(indoors&&!closeup){
 let f=spaces[place],scale=111/Math.max(f.w,f.d)
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,260,260);ctx.setTransform(scale,0,0,scale,130,130)
 ctx.fillStyle='#453647';ctx.fillRect(-f.w,-f.d,f.w*2,f.d*2)
 ctx.fillStyle='#100f1c';for(let [x,z,w,d] of f.blocks)ctx.fillRect(x-w,z-d,2*w,2*d)
 for(let q of links.filter(e=>e.a===place)){
 ctx.fillStyle='#87ffb2';ctx.fillRect(q.x-.36,q.z-.36,.72,.72)
 if(radar.classList.contains('large')){ctx.fillStyle='#fff5cf';ctx.textAlign='center';ctx.font='bold '+(10/scale)+'px sans-serif';ctx.fillText(q.t,clamp(q.x,-f.w*.63,f.w*.63),q.z+(q.z>0?-.64:.96),f.w*.8)}
 }
 ctx.fillStyle='#62eaff';ctx.beginPath();ctx.arc(p.x,p.z,.39,0,2*pi);ctx.fill();return
 }
 if(radar.hidden)return
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,260,260);ctx.setTransform(4.1,0,0,4.1,179,200)
 ctx.fillStyle='#373344';ctx.fillRect(-40,-40,44.5,44.5)
 ctx.fillStyle='#375059';ctx.fillRect(-26.35,-26.35,17.7,17.7)
 ctx.fillStyle='#514457';ctx.fillRect(15,-16,4,19)
 ctx.fillStyle='#131321';for(let {l,r,b,t} of lots)ctx.fillRect(l,b,r-l,t-b)
 ctx.fillStyle='#63586a';for(let [X,Z,w,d] of barriers)ctx.fillRect(X-w,Z-d,w*2,d*2)
 ctx.fillStyle='#faaf64';ctx.fillRect(-7,-8,9,10)
 ctx.fillStyle='#ec3957';ctx.fillRect(-19,-19,3,3)
 if(radar.classList.contains('large')){ctx.font='1.18px monospace';ctx.textAlign='center';ctx.fillStyle='#ffe3c6';for(let [X,Z,n] of landmarks)ctx.fillText(n,X,Z,9)}
 for(let q of links.filter(e=>e.a===here())){ctx.fillStyle='#90ffb7';ctx.fillRect(q.x-.53,q.z-.53,1.06,1.06)}
 if(level===2){ctx.fillStyle='#aaffca';ctx.fillRect(-11.38,-6.8,5,.4)}
 patrullas.map(ctx);radioMap();ctx.translate(p.x,p.z);ctx.rotate(-angulo());ctx.fillStyle='#76f8ff';ctx.beginPath();ctx.moveTo(0,-2.9);ctx.lineTo(1.7,1.5);ctx.lineTo(0,.85);ctx.lineTo(-1.7,1.5);ctx.fill()
}
function blocked(l,r,b,t,H){
 if(perspectiva.active){
  const pos=perspectiva.lens.position
  const count=Math.ceil(Math.hypot(pos.x-p.x,pos.z-p.z)/.1)
  for(let i=1;i<=count;i++){
   const X=T.MathUtils.lerp(p.x,pos.x,i/count),Z=T.MathUtils.lerp(p.z,pos.z,i/count)
   if(X>l&&X<r&&Z>b&&Z<t)return true
  }
  return false
 }
 for(let d=.25;d<H;d+=.23){let X=p.x+d*(cam.position.x-ctl.target.x)/28,Z=p.z+d*(cam.position.z-ctl.target.z)/28
 if(X>=l&&X<=r&&Z>=b&&Z<=t)return true}
 return false
}
function district(){
 fleetUpdate()
 let slope=Math.max(.15,(cam.position.y-ctl.target.y)/28)
 bus.visible=true;for(let u=0;u<4/slope;u+=.25){let v=bus.worldToLocal(new T.Vector3(p.x+u*(cam.position.x-ctl.target.x)/28,0,p.z+u*(cam.position.z-ctl.target.z)/28));if(Math.abs(v.x)<1.6&&Math.abs(v.z)<4.9){bus.visible=false;break}}moving.visible=bus.visible
 for(const [front,z,H] of frentes)front.visible=!blocked(17.9,22,z-2.35,z+2.35,(H+.6)/slope)
 for(let q of lots)q.group.visible=!blocked(q.l-.39,q.r+.39,q.b-.39,q.t+.39,(q.H+2.4)/slope)
 let oc=!level&&blocked(-7,2,-8,2,5/slope)&&!(p.x>0&&p.z>0&&p.x+p.z<6)
 if(oc)for(let m of cut)m.visible=false
 for(let n of ['Fondo','Mesas','Mostrador','Bar','Acceso'])world.getObjectByName(n).visible=!oc
 station.visible=!blocked(-29,-5,-53,-48,9/slope)
 world.getObjectByName('Horizonte').visible=perspectiva.active||slope>1.6
 mapUpdate()
}

let indoors=false,changing=false,portal=null,closeup=false
const spaces={}
let place='',room=null
function here(){return indoors?place:level===2?'alto':level?'escalera':''}
function gateway(){return links.find(o=>o.a===here()&&Math.hypot(o.x-p.x,o.z-p.z)<o.r)}
function roomWalk(x,z){
 let f=spaces[place]
 if(Math.abs(x)>f.w-.34||Math.abs(z)>f.d-.34)return false
 if(place==='pizza'&&Math.min(z,p.z)<-1.9&&(p.x>5.56)!==(x>5.56))return false
 return !f.blocks.some(([u,v,w,d])=>near(x,z,u,v,w+.24,d+.24))
}
function stair(x,z){return place==='pizza'&&x>5.56&&z< -1.9}
function heightAt(x,z){return .43+(stair(x,z)?Math.min(2.18,(-1.9-z)*.61):0)}
function locate(){
 if(!indoors)return
 let f=spaces[place],a=angulo()
 f.shell.visible=Math.cos(a)>-.22&&Math.sin(a)>-.48
 f.lamps.forEach(([l,n],i)=>l.intensity=n*(.76+.24*$('power').value/100)*(i?1:1+Math.sin(streetTime*11)*.045))
 for(let [m,rate] of f.spin)m.rotation.y=streetTime*rate
 if(f.film)f.film.material.opacity=.88+.09*Math.sin(43*streetTime)
}

function nearbyNote(){
 if(indoors||level||closeup||cover)return -1
 return stops.findIndex(([x,z])=>Math.hypot(p.x-x,p.z-z)<1.65)
}
function interaction(){
 let n=nearbyNote()
 if(n>=0)return [reading===n?'Cerrar':stops[n][2],'note',n]
 return gateway()
}
function transfer(access=false){
 if(cover){detach();return}
 let dest=access===true?gateway():interaction();if(!dest||changing||closeup)return
 if(dest[1]==='note'){channel(dest[2]);return}
 closeStory()
 changing=true;release();for(let key in keys)keys[key]=false
 $('veil').textContent=spaces[dest.b]?.title||(dest.b?'TERRAZA':'CONSTITUCIÓN')
 $('veil').classList.add('on')
 setTimeout(()=>{
 place=dest.b;indoors=!!spaces[place];level=place==='alto'?2:0
 if(indoors)room=spaces[place].scene
 p.x=dest.u;p.z=dest.v;p.a=indoors&&p.z>0?pi:0;p.g.rotation.y=p.a
 let scene=indoors?room:S
 for(let m of [p.g,p.shadow,playerRing,aura])scene.add(m)
 document.body.classList.toggle('dentro',indoors)
 $('panel').hidden=true;$('menu').classList.remove('active');closeup=false;$('closeup').textContent='Retrato'
 focusPlayer()
 step(0)
 setTimeout(()=>{$('veil').classList.remove('on');changing=false},190)
 },260)
}
$('door').onclick=transfer
$('closeup').onclick=()=>{
 if(closeup){focusPlayer();return}
 detach();closeup=true;follow=false;studio.add(p.g);document.body.classList.add("portrait");$('panel').hidden=true;$('closeup').textContent='Volver'
 view(p.x,p.g.position.y+1.025,p.z,p.a+.46,4.5,Math.min(cam.top*.69,cam.right*.88))
}

const studio=new T.Scene()
studio.background=new T.Color(0x181325)
add(new T.HemisphereLight(0xf7ebff,0xff99aa,1.68),0,4,0,studio)
const keyStudio=add(new T.DirectionalLight(0xffedd3,2.22),3,5,5,studio)
const rimStudio=add(new T.DirectionalLight(0xff1743,4),-2,2,-3,studio)
add(new T.DirectionalLight(0xa1a6ff,1.9),0,1,-4,studio)
const pedestal=add(new T.Mesh(new T.CylinderGeometry(.81,.89,.096,48),iron),0,-.05,0,studio)
const outline=add(new T.Mesh(new T.TorusGeometry(.792,.006,6,64),new T.MeshBasicMaterial({color:0xff345c})),0,0,0,studio)
outline.rotation.x=pi/2
$('clips').onchange=()=>{if(closeup)view(p.x,p.g.position.y+1.025,p.z,p.a+.46,4.5,Math.min(cam.top*.69,cam.right*.88))}
function portraitMode(){
 if(!closeup)return
 let v=p.g.position
 if($('clips').value==='climb'){cam.zoom=Math.min(cam.zoom,cam.top*.34);cam.updateProjectionMatrix();cam.position.y+=v.y+2.1-ctl.target.y;ctl.target.y=v.y+2.1}
 pedestal.position.set(v.x,v.y-.046,v.z);outline.position.set(v.x,v.y+.003,v.z)
 keyStudio.position.set(3*Math.sin(p.a+.42),2,3*Math.cos(p.a+.42))
 rimStudio.position.set(-4*Math.sin(p.a+.87),2,-4*Math.cos(p.a+.87))
}

function walkable(x,z){
 if(indoors)return roomWalk(x,z)
 if(!level&&inside(x,z))return false

 if(level===2&&x>=-11.47&&x<-6.6&&Math.abs(z+6.63)<.62)return true
 if(level===2)return x>=-6.77&&x<=1.86&&z>=-7.73&&z<1.91&&x+z<2.48&&!(x> -5.76&&x<- .74&&z<-1.72&&z>-6.49)&&Math.hypot(x+.17,z+.17)>1.13&&![-5,-3].some(a=>near(x,z,a,.81,.95,.69))&&!near(x,z,-6.35,1.45,.38,.36)
 if(level===1)return x>=-8.52&&x<=-7.34&&z<=3.69&&z>=-3.84
 if(x< -43||z< -43||(Math.hypot(Math.max(0,x),Math.max(0,z))>7.23&&!(x<=18.16&&z>=-15.63&&z<=2.56))||lots.some(q=>x>q.l-.43&&x<q.r+.43&&z>q.b-.43&&z<q.t+.43))return false
 if(near(x,z,-7.94,-.24,1.05,3.74))return false
 if(near(x,z,-7,-3,.23,5.16)||near(x,z,-3.46,2,3.54,.25)||near(x,z,2,-4,.25,4.11))return false
 if(Math.abs(z+8)<.24&&x>=-7&&x<=2&&Math.abs(x+5)>.68)return false
 if(x>0&&z>0&&x+z<3.51&&Math.abs(x-z)>1.06&&Math.abs(x-z)<2.68&&x+z>1.72)return false
 return ![...furniture,...barriers].some(([X,Z,w,d])=>near(x,z,X,Z,w+.09,d+.09))
}
function move(dx,dz){
 let x=p.x+dx,z=p.z+dz
 if(!indoors&&level===0&&p.z>=3.6&&z<3.6&&Math.abs(x+7.94)<.58)level=1
 if(level===1&&z>=3.6&&dz>0)level=0
 if(level===1&&x>-7.34&&z< -2.99){level=2;p.x=-6.74;return}
 if(level===2&&x< -6.77&&z< -2.99&&z> -3.84){level=1;p.x=-7.36;return}
 if(walkable(x,p.z))p.x=x
 if(walkable(p.x,z))p.z=z
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const walls=[]
let cover=null,goal=null,side=1,third=false,peek=0
const mirada=crearMirada(asset.scene),perspectiva=crearCamara(cam,ctl)
const vista=()=>perspectiva.active&&!closeup&&inspecting<0?perspectiva.lens:cam
const angulo=()=>cover?cover.yaw:ctl.getAzimuthalAngle()
function modoTercera(on){
 third=on
 $('third').classList.toggle('active',on)
 $('third').setAttribute('aria-pressed',String(on))
 if(!cover)focusPlayer()
}
$('third').onclick=()=>modoTercera(!third)

function faceWall(axis,wall,dir,lo,hi,offset=.48,height=3){
 let along=axis==='x'?'z':'x'
 walls.push({axis,along,wall,dir,lo,hi,height,low:height<1.72,at:wall+dir*offset,yaw:axis==='x'?dir*pi/2:dir>0?0:pi})
}
for(let {l,r,b,t} of lots){
 faceWall('x',l,-1,b+.35,t-.35);faceWall('x',r,1,b+.35,t-.35)
 faceWall('z',b,-1,l+.35,r-.35);faceWall('z',t,1,l+.35,r-.35)
}
faceWall('z',2,1,-6.65,-.26,.44)
faceWall('x',2,1,-4.95,-.27,.46)
faceWall('z',-8,-1,-3.65,1.6)
faceWall('z',-8,-1,-6.65,-6.24)
function available(){
 if(level||indoors||changing||closeup)return null
 return walls.filter(w=>p[w.along]>=w.lo&&p[w.along]<=w.hi&&(p[w.axis]-w.wall)*w.dir>0&&Math.abs(p[w.axis]-w.at)<.86).sort((a,b)=>Math.abs(p[a.axis]-a.at)-Math.abs(p[b.axis]-b.at)).find(w=>{
 for(let i=1;i<=12;i++){let n=p[w.axis]+(w.at-p[w.axis])*i/12;if(!walkable(w.axis==='x'?n:p.x,w.axis==='z'?n:p.z))return false}return true
 })
}
function detach(){
 if(!cover)return
 document.body.classList.remove('cubierta');const w=cover;cover=null;peek=0;ctl.enabled=true;goal=null
 for(let i=0;i<6;i++){
 let n=p[w.axis]+.055*w.dir
 if(walkable(w.axis==='x'?n:p.x,w.axis==='z'?n:p.z))p[w.axis]=n;else break
 }
}
function latch(){
 if(cover)return detach()
 let w=available();if(!w)return
 document.body.classList.add('cubierta');cover=w;peek=0;ctl.enabled=false;goal=null;sprint=false;$('sprint').classList.remove('active')
 p[w.axis]=w.at;p.a=w.yaw;follow=true
}
$('wall').onclick=latch
let touch=null
R.domElement.addEventListener('pointerdown',e=>{touch=inspecting<0&&cover&&e.isPrimary?[e.clientX,e.clientY]:null})
R.domElement.addEventListener('pointercancel',()=>touch=null)
R.domElement.addEventListener('pointerup',e=>{
 if(!cover||!touch||Math.hypot(e.clientX-touch[0],e.clientY-touch[1])>9)return
 touch=null
 let w=cover,ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},vista())
 let at=ray.ray.at((w.wall-ray.ray.origin[w.axis])/ray.ray.direction[w.axis],new T.Vector3())
 const hit=ray.intersectObjects(world.children.filter(m=>m.visible),true)[0]
 if(!hit||Math.abs(hit.point[w.axis]-w.wall)>.38||at.y<.13||at.y>3.24||at[w.along]<w.lo||at[w.along]>w.hi)detach()
 else goal=at[w.along]
 follow=true
})
function slide(dt,dx,dz){
 let w=cover,u=w.along,amount=u==='x'?dx:dz
 if(Math.hypot(dx,dz)>.1)goal=null
 let len=dt*(w.low?.81:1.07),dist=goal===null?len*clamp(amount,-1,1):clamp(goal-p[u],-len,len)
 let start=p[u]
 for(let i=0;i<5;i++){
 let q=clamp(p[u]+dist/5,w.lo,w.hi)
 if(!walkable(u==='x'?q:p.x,u==='z'?q:p.z)){goal=null;break}
 p[u]=q
 }
 if(goal!==null&&Math.abs(goal-p[u])<.01)goal=null
 p.dist=Math.abs(p[u]-start)
 if(p.dist>.0001){side=Math.sign((p[u]-start)*w.dir*(u==='x'?1:-1));follow=true}
 const edge=amount>.22&&p[u]>=w.hi-.003?1:amount<-.22&&p[u]<=w.lo+.003?-1:0
 peek=T.MathUtils.lerp(peek,edge,1-Math.exp(-dt*(edge?8:14)))
 p.a=w.yaw
}

function step(dt){if(inspecting>=0)return;p.dist=0;p.up=false;
 const key=(a,b)=>+(keys[a]||keys[b]||0)
 let h=joy[0]+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),v=joy[1]+key('KeyS','ArrowDown')-key('KeyW','ArrowUp')
 let angle=angulo(),dx=h*Math.cos(angle)+v*Math.sin(angle),dz=v*Math.cos(angle)-h*Math.sin(angle)
 if(cover)slide(dt,dx,dz);else if(!changing&&Math.hypot(dx,dz)>.1){
 if(closeup)focusPlayer()
 follow=true
 let dist=dt*(sneak?.94:fast()?4.85:2.12)/Math.max(1,Math.hypot(dx,dz)),n=Math.ceil(dt*55)||1
 p.a=Math.atan2(dx,dz)
 let X=p.x,Z=p.z
 for(let j=0;j<n;j++)move(dx*dist/n,dz*dist/n)
 p.dist=Math.hypot(p.x-X,p.z-Z);p.up=(level===1||indoors&&stair(p.x,p.z))&&p.z<Z-.001
 }
 let x=p.x,z=p.z
 let y=level===2?4.02:level===1?.16+3.86*clamp((3.6-z)/6.75,0,1):indoors?.43:x>=15?.16:x< -40.5||z< -40.5||x>4.5||z>4.5||x>3.5&&z>3.5?.04:.16
 if(!level&&x>0&&z>0&&Math.abs(x-z)<1.44)y=Math.max(y,.16+.27*clamp((3.45-x-z)/1.38,0,1))
 if(indoors)y=heightAt(x,z)
 p.g.position.set(x,y,z);p.shadow.position.set(x,y+.021,z);playerRing.position.set(x,y+.028,z)
 pose(p,dt,streetTime);portraitMode();aura.position.set(x+.37,y+2.18,z+.61)
 let rear=z< -7.65&&x<2.36&&x>-7.25&&!level
 let hide=false
 for(let obj of cut)obj.visible=!hide
 world.getObjectByName('Fondo').visible=!rear
 station.visible=!(rear&&Math.cos(angle)<0)
 const weather=S.children.find(o=>o.isLineSegments);if(weather)weather.visible=!indoors
 locate()
 if(reading!==null&&nearbyNote()!==reading)closeStory()
 portal=cover?null:interaction()
 $('wall').hidden=!cover&&!available()
 $('wall').textContent=cover?'Salir · Q':'Cobertura · Q'
 
 $('door').hidden=!portal||changing
 if(portal)$('door').textContent=(portal.t||portal[0])+' · E'
 const alt=portal?.[1]==='note'&&gateway()
 $('access').hidden=!alt||changing||closeup
 if(alt)$('access').textContent=alt.t+' · R'
 if(alt)$('wall').hidden=true
 if(follow){
 let target=indoors?new T.Vector3(x*.85,y+1.08,z*.77):new T.Vector3(x,y+1.05,z)
 let shift=target.sub(ctl.target);if(shift.length()<6)shift.multiplyScalar(1-Math.exp(-dt*9))
 cam.position.add(shift);ctl.target.add(shift)
 }
 area=indoors?spaces[place].title:level===2?(x< -7?'PASARELA':'TERRAZA'):level===1?'ESCALERA':rear?'CALLEJÓN':'BRASIL'
 if(!indoors&&!level&&area==='BRASIL')area=z<-37?'AV. CASEROS':x<-37?'LIMA':x>=15?'GALERÍA':z>2?'BRASIL':x>2?'HORNOS':Math.max(Math.abs(x+17.5),Math.abs(z+17.5))<8.9?'PLAZA SUR':'PASAJE'
 perspectiva.actualizar(p,cover,peek,!!(cover||third)&&!closeup,dt)
 district()
 if(weather)weather.position.set(x,0,z)
 let lightLevel=indoors?0:dots.reduce((v,[X,Z])=>v+Math.max(0,1-Math.hypot(X-x,Z-z)/3)*.6,0)*$('power').value/100
 for(let [lamp,n] of lights){
 let d=Math.hypot(lamp.position.x-x,lamp.position.z-z)
 if(indoors!==inside(lamp.position.x,lamp.position.z))continue
 lightLevel+=Math.max(0,1-d/(lamp.distance*.65))**2*(n/11)
 }
 exposure=clamp(.19*hemi.intensity+lightLevel*$('power').value/95*(level?.2:1),0,1)
 if(indoors)exposure=clamp(.12+spaces[place].lamps.reduce((n,[l])=>n+Math.max(0,1-Math.hypot(l.position.x-x,l.position.z-z)/l.distance)*l.intensity/32,0),0,1)
 exposure*=cover?.22:sneak?.59:1
 $('status').textContent=(cover?(Math.abs(peek)>.1?'ESPIANDO':cover.low?'COBERTURA BAJA':'COBERTURA'):sneak?'SIGILO':area)+'  /  '+(exposure<.19?'SOMBRA':exposure<.52?'PENUMBRA':'LUZ')
 $('meter').style.width=exposure*100+'%'
 $('hint').textContent=cover?(Math.abs(peek)>.1?'Soltá para volver':'← Deslizate · Mantené al borde para espiar →'):indoors?'':level===1&&z< -2.94?'Pasá hacia la terraza →':level===2&&x< -5.94&&z< -2.78&&z> -3.94?'← Bajá por la escalera':level===2&&z< -4?'← Radio Sur · Pasarela':x< -6.85&&x> -9&&z>3.48?'Subí por la escalera':''
}
function toggle(){detach();sprint=false;$('sprint').classList.remove('active');sneak=!sneak;$('quiet').classList.toggle('active',sneak);$('quiet').textContent=sneak?'Caminar':'Sigilo'}
$('quiet').onclick=toggle
function focusPlayer(){
 if(closeup){p.mix.stopAllAction();p.state='wait';p.actions.wait.reset().setEffectiveWeight(1).play();p.mix.update(0);(indoors?room:S).add(p.g);document.body.classList.remove('portrait')}
 closeup=false;$('closeup').textContent='Retrato';follow=true
 if(third&&!cover){
 view(p.x,p.g.position.y+1.13,p.z,p.a+pi,16,innerWidth<600?1.82:1.39)
 return
 }
 if(indoors){view(p.x*.85,heightAt(p.x,p.z)+1.08,p.z*.77,.19,30,innerWidth<620?1.32:1.02);return}
 view(p.x,level?4.55:1.61,p.z,.68,19.6,innerWidth<600?1.82:1.39)
}
$('focus').onclick=focusPlayer
for(let id of ['turn','home','road','roof'])$(id).addEventListener('click',()=>{detach();third=false;$('third').classList.remove('active');$('third').setAttribute('aria-pressed','false')},true)
for(let id of ['turn','home','road','roof'])$(id).addEventListener('click',()=>{follow=false;closeup=false;$('closeup').textContent='Retrato'})
$('access').onclick=()=>transfer(true)
onkeydown=e=>{if(e.code==='KeyV'&&!e.repeat&&!closeup&&!changing)modoTercera(!third);if(e.code==='KeyR'&&!e.repeat)transfer(true);if(!e.repeat&&e.code==='KeyQ')latch();if(e.code==='Escape')detach();keys[e.code]=true;if(!e.repeat&&e.code==='KeyE')transfer();if(!e.repeat&&e.code==='KeyC')toggle();if(e.code==='KeyF')focusPlayer()}
onkeyup=e=>delete keys[e.code]
function release(){joy=[0,0];$('nub').style.transform='none'}
window.onblur=()=>{Object.keys(keys).forEach(k=>keys[k]=false);release()}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return
 let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,f=Math.max(r.width*.32,Math.hypot(x,y))
 joy=[x/f,y/f];$('nub').style.transform='translate('+joy[0]*29+'px,'+joy[1]*29+'px)'
}
stick.onlostpointercapture=release
ctl.addEventListener('start',()=>{follow=third&&!closeup&&inspecting<0})
focusPlayer()
view(1.13,2.14,2.12,.68,19.6,innerWidth<600?1.82:1.18);follow=false
// Usar pointerup en pantallas táctiles aunque el navegador suprima click tras un arrastre.
for(let b of document.querySelectorAll('button')){
 // Los menús de combate se reemplazan bajo el dedo. Usar solo el clic nativo.
 if(b.closest('#battle'))continue
 let lastTouch=-1000
 b.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'){lastTouch=performance.now();b.click()}
 })
 b.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-lastTouch<700){e.preventDefault();e.stopImmediatePropagation()}},true)
}

const dirt=tex((c,w,h)=>{
 c.fillStyle='#302836';c.fillRect(0,0,w,h)
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
 let x=i*64,y=j*64,l=39+rnd()*21
 c.fillStyle='hsl(260,7%,'+l+'%)';c.fillRect(x+1,y+1,62,62)
 c.fillStyle='#fff2';c.fillRect(x+1,y+1,62,2)
 if(rnd()<.11){c.fillStyle='#13122299';c.beginPath();c.moveTo(x,y);c.lineTo(x+26*rnd(),y);c.lineTo(x,y+36*rnd());c.fill()}
 }
 for(let i=0;i<82;i++){
 let x=rnd()*w,y=rnd()*h,a=rnd()*6.28
 c.beginPath();c.moveTo(x,y)
 for(let k=0;k<11;k++){x+=Math.cos(a)*9+rnd()*13-7;y+=Math.sin(a)*9+rnd()*14-7;c.lineTo(x,y)}
 c.strokeStyle='#191325bb';c.lineWidth=2+rnd()*3;c.stroke()
 }
 for(let i=0;i<460;i++){c.fillStyle='#10081921';c.beginPath();c.ellipse(rnd()*w,rnd()*h,rnd()*44,rnd()*28,rnd()*3,0,pi*2);c.fill()}
 grain(c,w,h,85000)
},1024)
dirt.wrapS=dirt.wrapT=T.RepeatWrapping
const paving=mat('Baldosones',0xc0b1bf,.47,.08,dirt)
let pav=world.getObjectByName('Pavimento')
for(let m of pav.children)if(m.material===tile||m.material===edge){
 const pos=m.geometry.attributes.position,uv=m.geometry.attributes.uv
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)*.25+.125,pos.getZ(i)*.25+.125)
 m.material=paving
}
asphalt.map.repeat.set(8,8)
const notice=mat('Aviso',0xffffff,.85,0,tex((c,w,h)=>{
 c.fillStyle='#aa9486';c.fillRect(0,0,w,h);c.fillStyle='#7f1428';c.fillRect(10,8,236,64);c.fillStyle='#e8d1ba';c.font='900 34px sans-serif';c.fillText('BUSCADA',18,53)
 c.fillStyle='#292134';c.beginPath();c.arc(120,129,46,0,pi*2);c.fill();c.fillRect(48,166,160,36)
 for(let i=0;i<4;i++)c.fillRect(14,211+i*10,226*rnd(),5)
},256))
const brass=mat('Ocre',0xf4a33f),soot=mat('Brea',0x181220,.25),pearl=mat('Papel',0xa39a8e)
section('Desgaste')
for(let j=0;j<1050;j++){
 let x=rnd()*45-40,z=rnd()*45-40
 if(j<90){x=rnd()*15-9;z=3.7+rnd()*1.8}
 if(inside(x,z)||lots.some(q=>x>q.l&&x<q.r&&z>q.b&&z<q.t))continue
 let y=x>4.5||z>4.5?.016:.17
 if(x>3.5&&z>3.5)y=.014
 if(j%13===0)box(j%2?notice:pearl,x,y,z,.18,.005,.27,rnd()*6)
 else box(j%3?trim:soot,x,y,z,.02+.07*rnd(),.006,.032+rnd()*.06,rnd()*6)
}
for(let [x,z,a] of [[2.33,4.2,0],[4.21,.4,pi/2],[-32,4.2,0],[4.19,-32,pi/2]]){
 for(let i=-3;i<=3;i++){
 let X=x+i*.32*Math.cos(a),Z=z-i*.32*Math.sin(a)
 box(brass,X,.206,Z,.3,.023,.43,a)
 for(let k=-1;k<=1;k++)box(trim,X+k*.08*Math.cos(a),.221,Z-k*.08*Math.sin(a),.024,.009,.34,a)
 }}
for(let j=-39;j<4;j+=3){
 box(azul,j,.12,4.56,.75,.036,.024);box(azul,4.56,.12,j,.024,.036,.75)
}
for(let [x,z] of [[-2,3.47],[.32,3.2],[3.58,-.37],[-5.2,2.96],[-31,-24.5],[-18,3]]){
 cyl(soot,x,.162,z,.36,.012)
 for(let i=0;i<7;i++){let a=i*.898;box(i%2?tile:iron,x+.28*Math.cos(a),.183,z+.28*Math.sin(a),.12,.042,.17,-a,.12,.085)}
}
for(let i=0;i<5;i++){
 let x=-6.24+i*.216
 box(notice,x,.69+rnd()*.16,2.134,.259,.39,.02,0,0,rnd()*.4-.2)
}
for(let [x,z] of [[-4,4.84],[3.1,4.84],[-25,4.84],[4.87,-16],[-38,-24.7],[-15,-25]]){
 let y=x>4.5||z>4.5?.042:.18
 box(iron,x,y,z,.85,.027,.44)
 for(let i=-4;i<=4;i++)box(black,x+i*.087,y+.02,z,.053,.016,.39)
}
section('Red local')
for(let j=0;j<4;j++){
 let y=3.66+j*.073
 cable(-7,y,2.56,-.25,y,2.51,.17+j*.04)
 cable(2.5,y,-7,2.5,y,0,.28)
}
for(let x of [-6.3,-5.58]){
 box(rubber,x,2.71,2.26,.52,.93,.24);box(foil,x,2.71,2.4,.45,.83,.08)
 for(let i=0;i<6;i++)box(black,x,2.51+i*.05,2.45,.36,.02,.018)
 box(red,x,3,2.45,.21,.047,.038)
 cyl(black,x,3.39,2.29,.039,.54)
}
for(let j=0;j<3;j++){
 let x=-5.9+j*.32
 cyl(iron,x,7.74,-3,.027,2.5-j*.5);cyl(red,x,9-j*.25,-3,.042,.09)
}
for(let j=0;j<2;j++){
 let z=-2.8-j*1.45
 box(foil,2.32,4.49,z,.66,.91,1.36)
 cyl(iron,2.67,4.51,z,.39,.05,0);box(black,2.68,4.48,z,.05,.77,1.16)
 for(let k=-5;k<=5;k++)box(foil,2.72,4.49+k*.065,z,.07,.018,1.12)
 box(azul,2.74,4.83,z-.43,.04,.04,.17)
}
for(let i of [-1,1]){
 let x=1.37+i*1.02,z=1.37-i*1.02
 box(iron,x,1.58,z,.43,.72,.14,pi/4)
 box(glass,x+.065,1.58,z+.065,.38,.64,.04,pi/4)
 for(let j=0;j<5;j++)box(j===4?rosa:azul,x+.09,1.39+j*.09,z+.09,.26-j%2*.1,.024,.02,pi/4)
}
for(let j=0;j<5;j++){
 let y=4.08+j*.07
 box(iron,1.05,y,1.05,1.23-j*.09,.082,.72,pi/4)
}
box(azul,1.05,4.44,1.05,.82,.044,.49,pi/4)
section()
cut.push(world.getObjectByName('Red local'))
let sliceMap=tex((c,w,h)=>{
 c.strokeStyle='#75ffff';c.fillStyle='#08bad58a';c.lineWidth=13;c.shadowBlur=17;c.shadowColor='#14ffff';c.lineJoin='round'
 c.beginPath();c.moveTo(60,367);c.lineTo(312,82);c.quadraticCurveTo(460,110,466,309);c.closePath();c.stroke();c.fill()
 c.beginPath();c.moveTo(280,115);c.quadraticCurveTo(414,160,418,315);c.stroke()
 for(let [x,y] of [[204,281],[304,211],[349,273]]){c.beginPath();c.arc(x,y,22,0,2*pi);c.stroke()}
 for(let x of [85,134,159,311]){c.beginPath();c.moveTo(x,361-(x-60)*.137);c.lineTo(x,395+rnd()*44);c.stroke()}
 for(let y=0;y<h;y+=6)c.clearRect(0,y,w,2)
})
const slice=screen(1.41,5.56,1.41,.72,2.3,2.12,new T.MeshBasicMaterial({map:sliceMap,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))


// Filetes y herrería de la ochava
section('Marquesina',1,0,1,pi/4)
for(let i of [-1,1]){
 box(brass,i*1.53,3.16,.404,.023,.59,.04)
 for(let j=0;j<3;j++){
 let a=.26-j*.065
 part(new T.TorusGeometry(a,.016,5,24,pi),trim,i*.59,3.58+j*.035,.316,1,1,1)
 }
 for(let j=0;j<4;j++)box(j%2?trim:edge,0,3.57+j*.082,.272,3.57+j*.05,.074,.37)
}
for(let j=-8;j<=8;j++)box(iron,j*.206,4.12,.41,.029,.97,.029)
box(iron,0,4.61,.41,3.4,.066,.09)
section()
cut.push(world.getObjectByName('Marquesina'))
const toast=mat('Pizza al molde',0xe89c42),sauce=mat('Tomate',0x9b211c)
section('Servicio')
for(let [x,z] of [[-2.96,.84],[-5.66,.54]]){
 cyl(foil,x,1.28,z,.29,.034);cyl(toast,x,1.314,z,.255,.041)
 for(let j=0;j<8;j++)cyl(sauce,x+.17*Math.sin(j*.785),1.338,z+.17*Math.cos(j*.785),.034,.009)
 for(let i of [-1,1]){
 cyl(ivory,x+.36*i,1.266,z+.23,.13,.02)
 cyl(edge,x+.38*i,1.31,z-.24,.049,.128)
 }}
for(let i=0;i<3;i++){
 let x=-5.36+i*1.32
 cyl(iron,x,3.36,-4.19,.015,1.24)
 part(new T.CylinderGeometry(.09,.31,.24,12),wine,x,2.79,-4.19,1,1,1)
 cyl(amber,x,2.66,-4.19,.234,.039)
}
section()

cut.push(world.getObjectByName('Servicio'))
const sweep=new T.InstancedMesh(new T.SphereGeometry(.013,4,3),new T.MeshBasicMaterial({color:0xaabfe7,transparent:true,opacity:.62}),28)
sweep.frustumCulled=false;S.add(sweep)
function gutter(t,q){
 sweep.visible=q>0&&slice.visible
 for(let i=0;i<28;i++){
 let u=(t*(.5+.04*(i%7))+i*.317)%1,x=-4.5+i%14*.292
 dummy.position.set(i<14?x:3.1,2.76-2.55*u*u,i<14?3.1:x)
 dummy.scale.set(.78,1+u*3,.78);dummy.updateMatrix();sweep.setMatrixAt(i,dummy.matrix)
 }
 sweep.instanceMatrix.needsUpdate=true
}

const vaporTex=tex((c,w,h)=>{
 for(let i=0;i<96;i++){
 let a=rnd()*2*pi,r=rnd()*64,x=128+Math.sin(a)*r,y=128+Math.cos(a)*r,l=10+44*rnd()
 let cloud=c.createRadialGradient(x,y,0,x,y,l)
 cloud.addColorStop(0,'#ffffff34');cloud.addColorStop(1,'#ffffff00')
 c.fillStyle=cloud;c.fillRect(x-l,y-l,l*2,l*2)
 }
},256)
let vents=[[-4,4.84],[3.1,4.84],[-25,4.84],[4.87,-16],[-38,-24.7],[-15,-25]]
while(steam.length<48){let s=steam[0].clone();s.material=s.material.clone();S.add(s);steam.push(s)}
steam.forEach((s,i)=>{s.material.map=vaporTex;s.material.color.set(i%3===0?0xf4bdd4:0xb0cffc)})
const ripples=new T.InstancedMesh(new T.RingGeometry(.9,1,15),new T.MeshBasicMaterial({color:0xaccaff,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide}),170)
ripples.frustumCulled=false;S.add(ripples)
const dummy=new T.Object3D(),seeds=Array.from({length:170},()=>[rnd()*19,rnd()*19,rnd()])
const sound=$('audio')
let ac,hiss,motor,volume,hum
sound.onclick=async()=>{
 if(!ac){
 ac=new AudioContext()
 let buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 let source=ac.createBufferSource();source.buffer=buf;source.loop=true
 function channel(type,hz,gain){
 let f=ac.createBiquadFilter(),v=ac.createGain();f.type=type;f.frequency.value=hz;v.gain.value=gain;source.connect(f).connect(v).connect(ac.destination);return v
 }
 hiss=channel('bandpass',2500,.052);channel('lowpass',420,.075)
 motor=channel('lowpass',190,.01);volume=ac.createGain();volume.gain.value=.001
 hum=ac.createOscillator();hum.type='triangle';hum.connect(volume).connect(ac.destination);hum.start();source.start()
 }
 if(sound.classList.contains('active'))await ac.suspend();else await ac.resume()
 sound.classList.toggle('active',ac.state==='running');sound.textContent=ac.state==='running'?'Silenciar ambiente':'Activar sonido'
}
function atmosphere(t){
 let k=$('power').value/100,q=rainAmt.value=$('rain').value/100
 if(ac&&ac.state==='running'){
 let d=Math.hypot(bus.position.x-p.x,bus.position.z-p.z),v=traffic&&!indoors&&!closeup?Math.exp(-d*.14):0
 hiss.gain.setTargetAtTime(q*(indoors?.018:.105),ac.currentTime,.1)
 volume.gain.setTargetAtTime(.046*v,ac.currentTime,.1);hum.frequency.value=62+v*54;motor.gain.setTargetAtTime(.7*v,ac.currentTime,.1)
 }
 if(indoors||closeup)return
 plazaTick(t)
 slice.visible=world.getObjectByName('Red local').visible&&level!==2
 gutter(t,q)
 slice.position.y=5.56+.057*Math.sin(t*2);slice.rotation.y=.74+.5*Math.sin(t*.7);slice.material.opacity=k*(.79+.07*Math.sin(t*13))
 steam.forEach((s,i)=>{
 let [x,z]=vents[i%6];s.visible=Math.hypot(x-p.x,z-p.z)<16
 if(!s.visible)return
 let u=(t*.31+i*.197)%1,f=.48*Math.sin(t*1.54+i)
 s.position.set(x+.25*Math.cos(i*12)+u*(.85+f),.08+u*2.1,z+.24*u*Math.sin(i+t))
 s.scale.setScalar(.81+u*2);s.material.opacity=.19*Math.sin(pi*u)*clamp(Math.hypot(x-p.x,z-p.z)/.5-3,.42,1)*(.84+.15*Math.cos(t*4+i));s.material.rotation=i+t*.28
 })
 let n=0
 for(let [i,j,r] of seeds){
 let u=(r+t*(1.24+r))%1,x=i+19*Math.round((p.x-i)/19),z=j+19*Math.round((p.z-j)/19)
 if(inside(x,z)||lots.some(b=>x>b.l&&x<b.r&&z>b.b&&z<b.t))continue
 let y=x>4.5||z>4.5||x< -40.5||z< -40.5?.021:.176
 dummy.position.set(x,y,z);dummy.rotation.x=-pi/2;dummy.scale.setScalar(.025+.123*u);dummy.updateMatrix()
 ripples.setMatrixAt(n++,dummy.matrix)
 }
 ripples.count=n;ripples.instanceMatrix.needsUpdate=true;ripples.material.opacity=q*.34
}

// Tinta: rampas de luz en espacio lineal. Se conserva el color local de los focos.
const stops=[
 [-17.5,2.68,'Sintonizar la radio','RADIO SUR   /   91.7','«Si escuchás esto, nos queda una frecuencia. Buscá la última función del Cine Sur y el pedido del mercado. La plaza todavía tiene parlantes.»'],
 [-32,-26.25,'Leer la cartelera','CINE SUR   /   SALA 2','Detrás del afiche hay una entrada de hace veinte años. En el reverso, una frase a mano. «Noemí, cuando se apaguen las luces, poné el lado B».'],
 [-26.25,-3,'Revisar los cajones','MERCADO   /   PUESTO 6','Entre las naranjas aparece un casete. «Lado B. Para la piba de Noemí». Nocturna lo guarda. «Y yo que venía por un kilo de mandarinas».'],
 [-17.5,-15.43,'Usar la consola','PLAZA SUR   /   CADENA NACIONAL','La pantalla pide autorización. Tres luces parpadean en el tablero. En el plano están marcados los puntos que faltan.']
]
const found=new Set()
let liberated=false,reading=null
function channel(n){
 if(reading===n){closeStory();return}
 reading=n
 if(n<3)found.add(n)
 if(n===3&&found.size===3)liberated=true
 $('story').hidden=false
 $('storyHeadline').textContent=stops[n][3]
 $('words').textContent=n===3&&liberated?'La voz de Noemí vuelve a la plaza. «A los que están del otro lado de la noche, sigan pasando la cinta». En las ventanas se encienden luces.':stops[n][4]
 $('count').textContent=liberated?'TRANSMISIÓN LIBRE':found.size===3?'3 / 3   ·   Volvé a la consola de la plaza':found.size+' / 3   ·   Verde marca accesos. E para usar una puerta, R si también hay una pista. Buscá los rombos del plano'
}
function closeStory(){reading=null;if(portal?.[1]==='note')$('door').textContent=stops[portal[2]][2]+' · E';$('story').hidden=true}
$('dismiss').onclick=closeStory
function radioMap(){
 for(let [i,[x,z]] of stops.entries()){
 ctx.save();ctx.translate(x,z);ctx.rotate(.785);ctx.fillStyle=i===3?(liberated?'#75ffe4':'#ff5472'):found.has(i)?'#75ffe4':'#ffd374';ctx.fillRect(-.9,-.9,1.8,1.8);ctx.restore()
 }
}
const gold=mat('Latón del cine',0xbd873a,.43,.52),flor=mat('Jacarandá',0x8557b8),violeta=mat('Jacarandá sombra',0x563c86)
const lightsOn=mat('Luz vecinal',0xffbb63,.5,0,null,1.15)
const attractions=[]
function annex(name,x,z,a=0){
 section(name,x,0,z,a);attractions.push([group,lots.find(q=>q.group.name===name.split('_')[0])])
}
annex('CINE SUR_entrada',-32,-27)
for(let j of [-1,1]){
 for(let k=0;k<4;k++)box(k===1?rosa:gold,j*(3.69+k*.13),2.5,.29,.083,4.77-k*.45,.17)
 box(iron,j*2.75,1.48,.24,1.45,2.38,.2)
 box(notice,j*2.75,1.48,.36,1.27,2.17,.04)
 box(wine,j*.8,1.28,.24,1.46,2.31,.12)
 for(let k=0;k<3;k++)box(gold,j*(.41+k*.28),1.26,.33,.026,2.19,.035)
}
box(wine,0,3.16,.94,8.3,.9,1.97)
sign('C I N E   S U R',0,3.21,1.96,7.9,.72,'#ffd185','#4a0d2e',0,1.28)
sign('ÚLTIMA FUNCIÓN    /    23.40',0,2.22,.39,3.8,.42,'#2e1526','#ffcf84',0,.9)
for(let j=-20;j<=20;j++)for(let y of [2.79,3.63])box(j%5?amber:gold,j*.194,y,1.95,.078,.077,.06)
for(let i=0;i<3;i++)box(gold,0,3.76+i*.17,1.52,6.3-i*1.34,.1,.56)
floorFX(S,-32,-25,0xff7c40,8,3,.174).material.opacity=.44
annex('MERCADO_feria',-27,-3,pi/2)
for(let j=-8;j<=8;j++){
 let m=j%2?green:paint
 box(m,j*.51,2.94,.6,.5,.12,1.08,0,.28)
 box(m,j*.51,2.66,1.12,.5,.3,.09)
}
sign('MERCADO   •   ABASTO SUR',0,3.68,.46,6,.59,'#c7ffc7','#103431',0,.9)
for(let j of [-3,-2,2,3]){
 let x=j*1.03
 for(let n=0;n<3;n++){
 let y=.34+n*.37,z=.91-n*.19
 box(wood,x,y,z,.98,.34,.62)
 for(let h of [-.09,.09])box(trim,x,y+h,z+.32,.97,.078,.045)
 for(let k=0;k<9;k++)part(new T.IcosahedronGeometry(1,0),[brass,leaf,wine][(j+3+n)%3],x+(k%3-1)*.295,y+.19,z+Math.floor(k/3)*.154-.15,.137,.124,.114)
 }
 barriers.push([-26.28,-3-x,.63,.57])
}
annex('RADIO SUR_estudio',-17.5,2)
sign('FM 91.7   /   AL AIRE',0,3.88,.91,5.34,.79,'#ff5d88','#220f24',0,1.4)
for(let i of [-1,1]){
 box(iron,i*3.55,2,.23,.24,3.94,.18)
 for(let k=0;k<8;k++)box(k%2?rosa:rubber,i*3.55,.48+k*.39,.36,.17,.15,.08)
}
for(let k=0;k<18;k++)box(k%4?azul:rosa,(k-8.5)*.16,1.47,.3,.088,.1+rnd()*.77,.07)
box(iron,0,2.84,1.05,7,.13,1.67)
for(let j=0;j<4;j++)cable(-4,.6+j*.18,.24,4,2.39+j*.19,.24,.41+j*.12)
for(let [name,x,z,a,text,col] of [
 ['ARCHIVO',-8,-17.5,-pi/2,'REGISTRO   /   DONANTES','#ff546f'],
 ['TALLER 09',-27,-17.5,pi/2,'09    •    ELECTROMECÁNICA','#ffc26a'],
 ['SANTA LUCÍA',-17.5,-27,0,'GUARDIA  24 H','#78fff5'],
 ['HOTEL  夜',-3,-27,0,'PENSIÓN   /   ESTADÍAS','#ff9ace']]){
 annex(name+'_panel',x,z,a)
 sign(text,0,3.89,.79,6.4,.68,col,'#120d24',0,1)
 for(let i of [-1,1]){
 box(rubber,i*3,1.64,.23,1.14,2.36,.23)
 for(let j=0;j<8;j++)box(foil,i*3,1.24+j*.13,.36,1.01,.039,.07)
 box(name==='ARCHIVO'?red:azul,i*3,2.62,.35,.85,.068,.09)
 }
 if(name==='SANTA LUCÍA'){box(azul,0,5.22,.94,1.35,.31,.25);box(azul,0,5.22,.94,.31,1.35,.25)}
}
floorFX(S,-25.44,-3,0xff9936,3.6,7,.173).material.opacity=.52
floorFX(S,-17.5,3.33,0xff3985,5,2,.173).material.opacity=.39
section('Plaza_vereda',-17.5,0,-17.5)
// Paseo perimetral con cuatro accesos a la explanada
for(let i=0;i<4;i++){
 const a=i*pi/2,dx=Math.cos(a),dz=Math.sin(a)
 for(let j=-8;j<=8;j++){
  box(j%2?tile:rubber,dx*8.14-dz*j,.163,dz*8.14+dx*j,i%2?.97:1.39,.014,i%2?1.39:.97)
  box(j%4?gold:azul,dx*8.79-dz*j,.178,dz*8.79+dx*j,.043,.018,.87,-a)
 }
 for(let k of [-1,1]){
  let x=dx*7.22-dz*k*3.51,z=dz*7.22+dx*k*3.51
  box(iron,x,.44,z,.72,.56,2.42,-a)
  box(edge,x,.74,z,.78,.08,2.48,-a)
  for(let j=-4;j<=4;j++)part(new T.OctahedronGeometry(),j%2?leaf:green,x-dz*j*.24,.94,z+dx*j*.24,.33,.28+.12*Math.cos(j*5),.33)
  barriers.push([x-17.5,z-17.5,i%2?1.32:.48,i%2?.48:1.32])
 }
}
for(let r of [6.96,7.05])part(new T.TorusGeometry(r,.024,4,100),gold,0,.181,0,1,1,1,0,pi/2)

for(let j=0;j<4;j++){
 let a=j*pi/2
 for(let k=-3;k<=3;k++){
 let u=k*.39
 box(trim,5.9*Math.cos(a)+u*Math.sin(a),.898,5.9*Math.sin(a)-u*Math.cos(a),.89,.048,.36,-a)
 }
}
for(let r of [2.21,2.28,5.04,5.15])part(new T.TorusGeometry(r,.021,4,88),gold,0,.17,0,1,1,1,0,pi/2)
for(let j=0;j<48;j++){
 let a=j*pi/24
 box(j%6?foil:amber,2.58*Math.sin(a),.18,2.58*Math.cos(a),.048,.017,j%6?.14:.41,a)
}
for(let x of [-5.5,5.5])for(let z of [-5.5,5.5]){
 cyl(wood,x,1.79,z,.125,2.7)
 for(let i=0;i<12;i++){
 let a=i*2.4
 part(new T.IcosahedronGeometry(1,0),i%3?violeta:flor,x+1.06*Math.sin(a),3.28+rnd()*.88,z+1.06*Math.cos(a),.81,.53,.84,a)
 }
 for(let i=0;i<64;i++)box(i%2?flor:violeta,x+5*rnd()-2.5,.182,z+5*rnd()-2.5,.067,.012,.036,rnd()*pi)
}
for(let i=0;i<28;i++){
 let a=i*pi/14
 box(iron,1.54*Math.sin(a),.89,1.54*Math.cos(a),.31,.24,.08,a)
}
box(iron,0,1.02,1.58,.89,.72,.45)
box(azul,0,1.38,1.61,.7,.04,.31)
section()
for(let [node,parent] of attractions)parent.group.add(node),node.position.sub(parent.group.position)
const signal=tex(()=>{},768,384),tvMat=new T.MeshBasicMaterial({map:signal})
const mast=add(new T.Group(),-17.5,0,-17.5)
for(let j=0;j<4;j++){
 let a=j*pi/2
 let panel=add(new T.Mesh(new T.PlaneGeometry(2.25,1.54),tvMat),1.13*Math.sin(a),3.42,1.13*Math.cos(a),mast)
 panel.rotation.y=a
}
for(let y of [2.6,4.24]){let b=add(new T.Mesh(cube,iron),0,y,0,mast);b.scale.set(2.36,.13,2.36)}
const beacon=add(new T.Mesh(new T.OctahedronGeometry(.53),red),0,4.99,0,mast)
beacon.scale.y=1.52
const confetti=new T.InstancedMesh(new T.PlaneGeometry(.062,.031),new T.MeshBasicMaterial({color:0xcd98e5,side:T.DoubleSide}),90)
confetti.frustumCulled=false;S.add(confetti)
const lamps=[]
for(let [i,[x,z]] of stops.entries()){
 let ping=add(new T.Mesh(new T.OctahedronGeometry(.112),amber),x,1.92,z);lamps.push(ping)
}
const windowsLit=new T.InstancedMesh(cube,lightsOn,14)
windowsLit.frustumCulled=false;S.add(windowsLit)
let prior=-1
function plazaTick(t){
 let frame=Math.floor(t*7),power=+$('power').value/100
 for(let [j,l] of lamps.entries()){
 l.visible=!level&&Math.hypot(l.position.x-p.x,l.position.z-p.z)<9&&!(j<3?found.has(j):liberated)
 l.position.y=1.92+.082*Math.sin(t*3);l.rotation.y=t*2
 }
 for(let [node,lot] of attractions){
 let dx=p.x-(lot.l+lot.r)/2,dz=p.z-(lot.t+lot.b)/2
 node.visible=!(!level&&Math.abs(dx)<(lot.r-lot.l)/2+1.65&&Math.abs(dz)<(lot.t-lot.b)/2+1.65&&((p.x<lot.l&&cam.position.x<ctl.target.x)||(p.z<lot.b&&cam.position.z<ctl.target.z)))
 }
 let near=Math.hypot(ctl.target.x+17.5,ctl.target.z+17.5)<25
 confetti.visible=near;mast.visible=near&&!blocked(-18.72,-16.28,-18.72,-16.28,5.2*28/Math.max(cam.position.y-ctl.target.y,1))
 windowsLit.visible=liberated&&near
 if(!near)return
 if(liberated){
 let n=0
 for(let lot of lots)if(lot.group.visible)for(let k of [-1,1]){
 dummy.rotation.set(0,0,0);dummy.scale.set(.95,1.12,.02)
 dummy.position.set((lot.l+lot.r)/2+k*2.05,4.66,lot.t+.28);dummy.updateMatrix();windowsLit.setMatrixAt(n++,dummy.matrix)
 }
 windowsLit.count=n;windowsLit.instanceMatrix.needsUpdate=true
 }
 beacon.rotation.y=t;beacon.material=liberated?azul:red
 tvMat.color.setScalar(power)
 for(let i=0;i<90;i++){
 let u=(i*.37+t*.14)%1
 dummy.position.set(-17.5+(i%2?5:-5)+1.94*Math.cos(i*49)+u*2,3.51-u*3.3,-17.5+(i%4<2?5:-5)+2*Math.sin(i*21+u))
 dummy.rotation.set(i+t*4,i+t,1);dummy.scale.setScalar(1);dummy.updateMatrix();confetti.setMatrixAt(i,dummy.matrix)
 }
 confetti.instanceMatrix.needsUpdate=true
 if(frame===prior)return;prior=frame
 let c=signal.image.getContext('2d'),col=liberated?'#6bfff4':'#ff3e57'
 c.fillStyle='#110d1c';c.fillRect(0,0,768,384);c.fillStyle=c.strokeStyle=col;c.lineWidth=7;c.strokeRect(10,10,748,364)
 c.textAlign='center';c.font='28px monospace';c.fillText(liberated?'FM 91.7    ◇    TRANSMISIÓN LIBRE':'PRESIDENCIA DE LA NACIÓN',384,65)
 c.font='bold 87px sans-serif';c.fillText(liberated?'EL BARRIO':'ORDEN Y',384,169);c.fillText(liberated?'RESISTE':'SANGRE',384,264)
 for(let j=0;j<62;j++){let y=liberated?Math.sin(j*5+frame)*23:4;c.fillRect(49+11*j,316-y,7,8+2*y)}
 c.fillStyle='#14081766';for(let j=0;j<384;j+=5)c.fillRect(0,j,768,2)
 signal.needsUpdate=true
}

construir({grupo:()=>group,T,mat,section,add,box,cyl,part,sign,tex,rnd,pi,spaces,links,cube,lcd,amber,azul,black,brass,cloth,edge,foil,glass,gold,green,iron,ivory,leaf,paint,pane,plaster,red,rosa,rubber,sauce,toast,trim,vino,wine,wood})
room=spaces.pizza.scene
const heroMesh=asset.scene.getObjectByProperty('isSkinnedMesh',true)
heroMesh.material.normalScale.setScalar(.38)
const coatInk=new T.MeshBasicMaterial({color:0x10081a,side:T.BackSide})
coatInk.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vec3 outlineN=normalize(normalMatrix * mat3(skinMatrix) * normal);
 gl_Position.xy+=normalize(outlineN.xy+vec2(.00001))*min(0.00042*projectionMatrix[1][1]*8.,.003)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*gl_Position.w;
 `.replace('mat3(skinMatrix)','mat3(bindMatrixInverse * (skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW) * bindMatrix)'))
}
const silhouettes=[]
function entintarPersonaje(root,perfil){
 const meshes=[]
 root.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
 for(const mesh of meshes){
  ink(mesh.material,perfil)
  const contour=new T.SkinnedMesh(mesh.geometry,coatInk)
  contour.bind(mesh.skeleton,mesh.bindMatrix)
  contour.frustumCulled=false
  mesh.add(contour)
  silhouettes.push(contour)
 }
}
entintarPersonaje(asset.scene,'nocturna')
const lineMat=new T.LineBasicMaterial({color:0x0b0615,transparent:true,opacity:.52,depthWrite:false})
const lines=[]
for(const root of [world,...Object.values(spaces).map(f=>f.scene)])root.traverse(m=>{
 if(!m.isMesh||!m.material.isMeshStandardMaterial||m.material.emissiveMap||m.geometry.attributes.position.count>5800||m.material===amber||m.material===azul)return
 if(![plaster,trim,wood,edge,wine,glass,iron,green,...facade].includes(m.material))return
 if(m.parent.name==='Vereda'||m.parent.name==='Pavimento')return
 const e=new T.LineSegments(new T.EdgesGeometry(m.geometry,38),lineMat)
 lines.push(e);m.add(e)
})
$('ink').oninput=()=>{inkAmount.value=+$('ink').value/100;for(const contour of silhouettes)contour.visible=inkAmount.value>.2;lineMat.opacity=.52*inkAmount.value}

update();let time=0
const fleet=[]
const paints=[['Original',0],['Petróleo',0x118996],['Bordó',0xb62c46],['Hueso',0xe8d9bf],['Violeta',0x804dd0],['Mostaza',0xf5a725]]
let inspecting=-1
const salon=new T.Scene()
salon.background=new T.Color(0x161224)
salon.add(new T.HemisphereLight(0xffeee0,0xb999ff,1.47))
add(new T.DirectionalLight(0xffeee2,2.3),4,8,5,salon)
add(new T.DirectionalLight(0x58cfff,2.1),-5,3,-4,salon)
let pad=add(new T.Mesh(new T.CylinderGeometry(3.18,3.26,.14,80),new T.MeshStandardMaterial({color:0x292636})),0,-.07,0,salon)
for(let r of [2.98,3.02])add(new T.Mesh(new T.RingGeometry(r,r+.012,96),new T.MeshBasicMaterial({color:0xdb4762})),0,.003,0,salon).rotation.x=-pi/2
floorFX(salon,0,0,0,4,6,.012)
$('mensaje').textContent='Patrullas de Constitución…'
const patrullas=await crearPatrullas(S,quality,floorFX,(pos,player)=>{
 const steps=Math.ceil(Math.hypot(player.x-pos.x,player.z-pos.z)/.12)
 for(let i=1;i<steps;i++){
  const x=T.MathUtils.lerp(pos.x,player.x,i/steps),z=T.MathUtils.lerp(pos.z,player.z,i/steps)
  if(inside(x,z)||lots.some(b=>x>b.l&&x<b.r&&z>b.b&&z<b.t))return true
  if(fleet.some(c=>near(x,z,c.root.position.x,c.root.position.z,c.w,c.d)))return true
 }
 return false
})
for(const guard of patrullas.guards)entintarPersonaje(guard.body,'patrulla')
// Incluir también los materiales creados al cargar los vehículos y el salón.
for(const scene of [S,studio,salon,...Object.values(spaces).map(f=>f.scene)]){
 scene.traverse(o=>{if(o.material)ink(o.material)})
}
import {combate} from './legado.js'
document.body.classList.add('lab')
ctl.enabled=false
window.onkeyup=null
R.shadowMap.enabled=false
const lens=new T.PerspectiveCamera(40,innerWidth/innerHeight,.05,49)
const rivals=patrullas.guards
const persons=[p.g,...rivals.map(g=>g.body)]
const streetOffset=new T.Vector3(2.15,0,2.15)
const origins=[[3.35,5.37],[1.68,2.94],[3.44,1.64]].map(([x,z])=>new T.Vector3(x,.018,z).add(streetOffset))
const bases=[p.shadow,...rivals.map(g=>g.shade)]
let target=1,hitFade=0,attack=null,visualClock=0,advance,previous=performance.now(),lastRender=0
const flinches=[-10,-10,-10]
const labRing=new T.Mesh(new T.RingGeometry(.49,.54,64),new T.MeshBasicMaterial({color:0xff103c,side:T.DoubleSide}))
labRing.rotation.x=-pi/2;S.add(labRing)
let marked=null,markedAt=0,inspectedSlot=null,subject=0,inspectZoom=0
const halo=new T.Sprite(new T.SpriteMaterial({map:tex(c=>{
 const glow=c.createRadialGradient(256,256,0,256,256,256)
 glow.addColorStop(0,'#ff082bbb')
 glow.addColorStop(.53,'#ff002f99')
 glow.addColorStop(1,'#ff002f00')
 c.fillStyle=glow;c.fillRect(0,0,512,512)
},512),blending:T.AdditiveBlending,depthWrite:false}))
halo.visible=labRing.visible=false
S.add(halo)
function frameCast(dt){
 inspectZoom=T.MathUtils.clamp(inspectZoom+(inspectedSlot===null?-1:1)*(subtle.matches?1:dt/.55),0,1)
 const mix=inspectZoom*inspectZoom*(3-2*inspectZoom)
 const center=look.clone()
 center.x+=target===2?.24:0
 center.y+=.04*Math.sin(visualClock*.65)-.36
 if(mix){
  const focus=origins[subject].clone()
  focus.y+=1.19
  const dir=origins[subject?0:target].clone().sub(origins[subject]).setY(0).normalize()
  const vertical=lens.aspect<1
  const eye=focus.clone().addScaledVector(dir,vertical?3.9:2.55)
  eye.y+=.25
  if(vertical)focus.y-=.77
  else focus.addScaledVector(new T.Vector3(dir.z,0,-dir.x),.39*lens.aspect)
  lens.position.lerp(eye,mix)
  center.lerp(focus,mix)
 }
 lens.lookAt(center)
 lens.updateProjectionMatrix()
 lens.updateMatrixWorld()
 const shot=currentShot()
 liveBlur=director.live(shot.id,visualClock,shot.target)
 const showing=marked!==null&&!mix
 labRing.visible=halo.visible=showing
 if(showing){
  const age=visualClock-markedAt
  const pulse=subtle.matches?0:Math.sin(age*5)*.045+.25*Math.exp(-age*7)
  labRing.scale.setScalar(1+pulse)
  halo.scale.set(1.8+pulse,2.85+pulse,1)
  halo.position.copy(origins[marked+1]).add(new T.Vector3(0,.98,0)).addScaledVector(lens.getWorldDirection(new T.Vector3()),.36)
 }
 for(const btn of $('targets').children){
  const slot=Number(btn.dataset.i)
  const base=origins[slot+1]
  const top=base.clone().add(new T.Vector3(0,1.92,0)).project(lens)
  const foot=base.clone().project(lens)
  const h=(top.y-foot.y)*innerHeight/2
  const w=Math.min(innerWidth*.16,h*.41)
  const x=(top.x+1)*innerWidth/2
  const y=(1-top.y)*innerHeight/2
  Object.assign(btn.style,{left:x-w/2+'px',top:y+'px',width:w+'px',height:h+'px'})
  const bar=btn.firstElementChild
  const bw=Math.max(52,Math.min(innerWidth*.1,135))
  const edge=slot<0?x-w*.4-bw:x+w*.4
  bar.style.left=Math.max(6,Math.min(innerWidth-bw-6,edge))-x+w/2+'px'
 }
}
playerRing.visible=false;bus.visible=false;moving.visible=false
holo.visible=false;cyanPool.visible=false;rings.forEach(m=>m.visible=false)
for(const car of fleet){car.root.visible=false;car.shadow.visible=false;car.pools.forEach(m=>m.visible=false)}
rivals.forEach((guard,i)=>{
 const look=i?guard.actions.look_around:guard.actions.e8
 look.reset().setLoop(T.LoopRepeat,Infinity).setEffectiveWeight(1).setEffectiveTimeScale(i ? .92 : 1.12).play()
 look.time=look.getClip().duration*(i ? .53 : .12)
 guard.icon.visible=false
})
// La pose armada es el último fotograma de Desenfundar SED.
const chest=asset.scene.getObjectByName('mixamorigSpine2')
const bionic=asset.scene.getObjectByName('mixamorigLeftForeArm')
const baseRotations=[chest,bionic].map(b=>[b,b.quaternion.clone()])
let redrawPose=false,defending=false,brace=0,armed=false
let sedMode='stored',sedPhase=0
function setSed(mode,phase){
 sedMode=mode
 sedPhase=phase
 const visible=mode==='draw'?phase>=.32:mode==='store'?phase<.65:mode==='ready'
 if(visible!==armed)redrawPose=true
 armed=visible
}
function poseAt(action,phase,weight){
 if(!action.isScheduled())action.reset().setEffectiveTimeScale(0).play()
 action.time=Math.min(.99999,phase)*action.getClip().duration
 action.setEffectiveWeight(weight)
}
function guardPose(weight){
 const storing=sedMode==='store'
 const drawing=sedMode==='draw'
 const storeWeight=storing?1-T.MathUtils.smoothstep(sedPhase,.84,1):0
 poseAt(p.actions.m11,sedPhase,weight*storeWeight)
 poseAt(p.actions.m21,drawing?sedPhase:sedMode==='ready'?1:0,weight*(1-storeWeight))
}
function combatPose(dt){
 brace+=(Number(defending)-brace)*(1-Math.exp(-dt*9))
 for(const [bone,base] of baseRotations)base.copy(bone.quaternion)
 const rest=sedMode==='ready'&&!subtle.matches?1-motionWeight[0]:0
 chest.rotateX(.012*Math.sin(visualClock*2.6)*rest)
 bionic.rotateZ((.024*Math.sin(visualClock*2.6+.7)+.18*brace)*rest)
 sedInHand.visible=armed
 sedPose()
}

for(const name of ['Kiosco','Escalera']){const m=world.getObjectByName(name);if(m)m.visible=false}
// El decorado de combate reutiliza las tres manzanas del norte en la vereda sur.
// El giro deja las entradas y los balcones mirando hacia la calzada.
for(const {group:building,b} of lots){
 if(b===-37){
  building.position.z=23
  building.rotation.y=pi
 }
 building.visible=true
}
world.getObjectByName('Horizonte').position.set(20,0,20)
world.getObjectByName('Vereda de enfrente').visible=true
for(const [front] of frentes)front.visible=true
S.fog.density=.024
// Ochava opuesta y prolongación de las veredas de Hornos.
section('Cruce de Hornos')
for(const [x,w] of [[-32,12],[-17.5,13],[-3,13],[23,16]]){
 box(tile,x,.07,22.5,w,.17,15)
 for(let k=0;k<w;k++){
  const u=x-w/2+k+.5
  box(edge,u,.10,15,.97,.2,.16)
  box(trim,u,.16,16.52,.019,.01,2.88)
 }
 for(let i=0;i<3;i++)box(trim,x,.16,15.08+i,w,.01,.024)
}
for(let i=0;i<10;i++){
 box(paint,1.12,.009,5.28+i,2.25,.009,.45)
 box(paint,5.22+i,.009,16,.48,.009,2.1)
 box(edge,15,.1,15.5+i,.15,.2,.98)
}
for(const x of [-21,-8,2.9,15.7,28]){
 cyl(iron,x,2.48,15.65,.063,4.68)
 cyl(iron,x,.6,15.65,.155,.94)
 cyl(foil,x,1.04,15.65,.17,.075)
 cyl(amber,x,4.85,15.65,.24,.32)
 cyl(iron,x,5.07,15.65,.36,.14)
 floorFX(S,x,15.7,0xff9d43,4,3,.18).material.opacity=.42
}
// Café con doble frente, toldos a rayas y ventanales iluminados.
const nightCafe=mat("Cristal del café",0x88412a,.36,.25,null,.48)
box(facade[1],24,5.88,24,13,11.76,13)
for(const a of [pi,-pi/2]){
 section('La Terminal '+a,24+6.5*Math.sin(a),0,24+6.5*Math.cos(a),a)
 for(const y of [3.96,7.83,11.78])box(trim,0,y,.15,13.4,.24,.56)
 for(let j=-2;j<=2;j++){
  const x=j*2.5
  box(wood,x,1.55,.08,2.42,2.92,.17)
  box(j?display(4,j===-2?2:j===1?3:0):black,x,1.64,.19,2.12,2.34,.1)
  if(!j){box(wood,0,1.53,.25,1.83,2.65,.08);box(glass,0,1.68,.31,1.61,2.08,.05);box(gold,.25,1.29,.38,.06,.56,.06)}
  box(gold,x,1.75,.26,.05,2.18,.06)
  box(gold,x,2.42,.26,2.17,.048,.06)
  box(lightsOn,x,2.64,.26,2.09,.25,.03)
  if(j){
   cyl(iron,x,.61,.67,.048,.87)
   cyl(wood,x,1.06,.67,.39,.075)
   cyl(amber,x,1.18,.67,.066,.16)
  }
  for(let k=-2;k<=2;k++){
   const m=k%2?wine:paint
   box(m,x+k*.50,3.07,.78,.5,.076,1.54,0,.31)
   box(m,x+k*.50,2.76,1.49,.5,.23,.07)
  }
  for(let y of [5.85,9.65]){
   box(iron,x,y,.09,1.82,2.55,.22)
   box((j+Math.floor(y))%3?glass:lightsOn,x,y,.22,1.61,2.33,.05)
   box(trim,x,y,.29,.08,2.33,.07)
   box(edge,x,y-1.19,.5,2.13,.13,1.01)
   for(let k=-4;k<=4;k++)box(iron,x+k*.23,y-.69,.96,.04,.92,.05)
   box(iron,x,y-.22,.96,2.1,.06,.06)
   box(green,x,y-.29,1.08,.79,.24,.25)
   box(leaf,x,y-.09,1.08,.88,.19,.34)
  }
 }
 sign('CAFÉ   LA TERMINAL',0,3.62,.41,9,.62,'#ffcd87','#410e22')
 box(red,0,3.27,.43,11,.044,.04)
}
// Parada de colectivo y puesto de diarios frente al hotel.
section('Parada 60',-3,0,16.85,pi)
for(const x of [-2.32,2.32]){
 box(iron,x,1.44,0,.1,2.57,.11)
 box(iron,x,2.62,.51,.09,.09,1.2)
}
box(iron,0,2.72,.5,5.24,.16,1.53)
box(azul,0,2.64,1.21,5,.04,.055)
box(glass,0,1.52,-.04,4.54,1.88,.07)
box(notice,1.61,1.53,.04,1.12,1.69,.04)
sign('60   •   CONSTITUCIÓN',-.64,2.02,.07,3.1,.48,'#9ffffb','#122638')
for(const x of [-1.8,.47])box(iron,x,.39,.43,.08,.47,.43)
for(let k=0;k<3;k++)box(wood,-.65,.62,.27+k*.17,2.91,.08,.14)
section('Puesto de diarios',16.84,0,1.55,-pi/2)
box(green,0,1.43,0,2.69,2.5,1.46)
box(iron,0,2.73,.18,3,.12,2.11)
for(const side of [-1,1]){
 for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)
  box(covers[(k+j*3+1)%6],side*1.36,.79+j*.56,k*.41,.35,.47,.022,side*pi/2)
 box(foil,side*1.38,2.24,.19,.04,.08,1.77)
}
sign('DIARIOS   Y   REVISTAS',0,2.45,.78,2.64,.38,'#fff3cc','#182232')
for(let j=0;j<3;j++){
 box(iron,0,.53+j*.56,.92,2.6,.08,.52)
 for(let k=-3;k<=3;k++){
  box([paint,wine,foil,azul,wood][(k+3+j)%5],k*.36,.8+j*.56,.88,.32,.47,.055,0,-.25)
  box(covers[(k+3+j*2)%6],k*.36,.79+j*.56,.94,.32,.46,.023,0,-.25)
 }
}
section()
// Mostrador a la calle y carta de la ochava.
section('Despacho al paso',-2.57,.16,2)
box(wood,-.95,1.02,.42,1.86,1.03,.57)
box(edge,-.95,1.55,.45,1.97,.086,.73)
box(display(6),-.95,1.09,.727,1.68,.87,.042)
for(let x of [-1.87,-.03])box(brass,x,1.17,.77,.044,1.13,.06)
for(let k=0;k<6;k++)box(paint,-1.35,1.62+.048*k,.51,.68,.041,.42)
for(let x of [-.73,-.55]){cyl(foil,x,1.72,.58,.061,.24);cyl(wine,x,1.86,.58,.064,.05)}
sign('PORCIÓN  +  FAINÁ',-.95,2.15,.33,1.95,.33,'#ffe3a1','#5f1715')
box(wood,1.49,1.45,.27,.97,1.44,.13)
for(const [i,text] of ['HOY','MUZZA','NAPOLITANA','FUGAZZETA','EMPANADAS'].entries())
 sign(text,1.49,1.96-i*.25,.36,.88,.223,i?'#f2eac9':'#ffc76b','#122528',0,.72)
section('Mosaicos del salón',2,.16,-2.52,pi/2)
for(let j=0;j<3;j++)for(let k=0;k<23;k++)box((k+j)%2?wine:paint,(k-11)*.18,.12+j*.18,.14,.17,.17,.044)
sign('AL MOLDE   •   AL HORNO',0,1.91,.25,3.58,.39,'#ffe8bb','#661326')
section('Umbral de la pizzería',1,0,1,pi/4)
for(const x of [-1.32,1.32]){
 box(wood,x,1.06,.43,.36,1.31,.12)
 box(brass,x,1.64,.51,.3,.072,.044)
 for(let i=0;i<3;i++)box(trim,x,.67+i*.29,.51,.29,.21,.038)
}
for(let i=-7;i<=7;i++)cyl(lightsOn,i*.21,3.57,.53,.038,.067,pi/2)
sign('CONSTITUCIÓN   •   DESDE  1936',0,2.67,.39,2.4,.18,'#ffc471','#380e16')
section('Hotel del Sur',-3,0,18,pi)
for(let x of [-4,-2,2,4]){
 box(display(5,x===2?1:2),x,1.46,.26,1.59,2.1,.06)
 for(let k of [-1,1])box(wood,x+k*.76,1.48,.35,.12,2.28,.18)
 box(gold,x,1.07,.39,1.57,.04,.05)
}
box(wood,0,1.54,.39,2.36,2.87,.29)
for(let x of [-.52,.52]){
 box(display(5),x,1.66,.56,.91,2.18,.05)
 box(brass,x*.27,1.28,.63,.044,.49,.07)
 box(wine,x,.49,.59,.85,.31,.07)
}
box(wine,0,.178,1.5,1.79,.027,2.81)
box(iron,0,2.99,1.16,4.55,.29,2.04)
for(let x of [-2.13,2.13]){
 cyl(gold,x,1.54,1.99,.06,2.78)
 cyl(iron,x,.45,1.99,.13,.62)
}
for(let k=-9;k<=9;k++)cyl(lightsOn,k*.23,2.88,2.2,.047,.075,pi/2)
sign('HOTEL   DEL   SUR',0,3.24,2.18,4.55,.56,'#ffca8c','#41152c')
vertical('HOTEL',-4.66,6.11,1.03,'#f86277',-.61)
section('Guardia Santa Lucía',-17.5,0,17.5,pi)
for(let x of [-1,1]){
 box(display(7),x,1.58,.32,1.88,2.52,.08)
 box(green,x,1.4,.4,1.93,.13,.04)
 box(foil,x*.14,1.49,.45,.07,2.57,.1)
}
box(iron,0,3.07,1.1,5.14,.22,2.26)
box(azul,0,2.957,1.8,4.87,.035,.16)
sign('GUARDIA     24 h',0,3.14,2.25,4.76,.49,'#b0ffef','#06353f')
section('Recepción de archivo',-3,0,-12,0)
for(let x of [-1.18,1.18]){
 box(trim,x,1.65,.4,.42,3.1,.58)
 box(foil,x,1.56,.72,.24,.49,.09)
 box(red,x,1.66,.78,.15,.04,.04)
}
sign('ARCHIVO   /   DISTRITO 11',0,2.64,.36,4.19,.55,'#ffeada','#27172a')
section()
// Remates de las avenidas. Ventanas encendidas entre la lluvia y los cables.
section('Fondo de las avenidas')
const nightWindow=mat('Ventana nocturna',0x3b557c,.6,0,null,.53)
for(const a of [0,pi/2,pi,-pi/2]){
 const x=7+Math.sin(a)*32,z=7+Math.cos(a)*32
 for(let i=-3;i<=3;i++){
  const h=8+((i+4)*7)%12
  const u=x+Math.cos(a)*i*6,v=z-Math.sin(a)*i*6
  box(facade[(i+3)%3],u,h/2,v,5.96,h,4,a)
  for(const y of [3.18,h])box(iron,u,y,v,6.08,.29,4.56,a)
  for(let k=-2;k<=2;k++){
   const X=u+Math.cos(a)*k,Z=v-Math.sin(a)*k
   box(iron,X-2.09*Math.sin(a),1.37,Z-2.09*Math.cos(a),.93,2.71,.12,a)
   if(k===0||i%2===0)box(nightWindow,X-2.18*Math.sin(a),2.57,Z-2.18*Math.cos(a),.82,.15,.05,a)
  }
  for(let y=4.68;y<h;y+=2.3)for(let k=-2;k<=2;k++){
   const n=Math.floor(1000*Math.abs(Math.sin(i*43+y*21+k*13+a)))
   if(n%5<3)continue
   box(n%9?nightWindow:nightCafe,u+Math.cos(a)*k-2.04*Math.sin(a),y,v-Math.sin(a)*k-2.04*Math.cos(a),.69,.89,.05,a)
  }
  if(i%2===0)cyl(red,u,h+.12,v,.1,.2)
 }
}
// Semáforos y nomencladores sobre las dos ochavas libres.
for(const [x,z,a,label] of [[15.56,2.85,-pi/2,'GRAL. HORNOS'],[2.9,15.65,pi,'AV. BRASIL']]){
 section('Semáforo '+label,x,0,z,a)
 if(x>10)cyl(iron,0,2.38,0,.066,4.63)
 box(black,0,3.51,.19,.47,1.31,.29)
 for(let k=-1;k<=1;k++){
  cyl(black,0,3.51+k*.4,.36,.18,.08,pi/2)
  cyl(k===1?red:glass,0,3.51+k*.4,.41,.126,.04,pi/2)
 }
 sign(label,1.01,2.59,.06,1.99,.39,'#d4efff','#101c3d')
}
section('Marquesina de la Terminal',17.5,0,17.5,-3*pi/4)
box(iron,0,2.51,.22,.26,4.83,.29)
sign('ABIERTO   24 H',0,4.52,.55,2.42,.49,'#ff486d','#260c1e')
for(const side of [-1,1]){
 box(red,side*1.24,4.52,.55,.04,.57,.057)
 box(gold,0,4.52+.28*side,.55,2.54,.04,.06)
}
section()
for(const [x,z,col] of [[16,18,0xff395e],[18,16,0xff8848],[.1,17,0xff995d],[15.6,1,0x32acff]]){
 floorFX(S,x,z,col,4,4,.19).material.opacity=.64
 const glow=new T.Sprite(new T.SpriteMaterial({color:col,map:grad,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}))
 glow.scale.setScalar(4);glow.position.set(x,3.1,z);S.add(glow)
}
for(const [x,z,color,yaw] of [[-3,14.9,0x27b4f8,pi],[2,15,0xffac57,pi],[15,1,0xff3171,-pi/2],[16,16,0xff6140,pi*1.25]]){
 const reflection=puddles[0].clone()
 reflection.material=reflection.material.clone()
 reflection.material.color.setHex(color)
 reflection.rotation.y=yaw
 reflection.position.set(x+Math.sin(yaw)*3,.018,z+Math.cos(yaw)*3)
 S.add(reflection)
}
const edgeLight=add(new T.PointLight(0xff2e57,8,7),4.55,2.7,5.55,S)
// El reloj visual se detiene junto al escenario durante los minijuegos.
p.actions.wait.stop()

const castActions=[p.actions,...rivals.map(g=>g.actions)]
const motionWeight=[0,0,0],motions=[null,null,null]
function perform(i,key,duration,final=false){
 if(motions[i]?.final)return
 motions[i]?.action.stop()
 const action=castActions[i][key]
 action.reset().setLoop(T.LoopOnce,1).setEffectiveTimeScale(0).setEffectiveWeight(0).play()
 motions[i]={action,start:visualClock,duration,final}
}
function blendCast(){
 castActions.forEach((actions,i)=>{
  const base=i===2?actions.look_around:actions.e8
  const m=motions[i]
  let w=0
  if(m){
   const t=Math.min(1,(visualClock-m.start)/m.duration)
   w=Math.min(1,t*6,m.final?1:(1-t)*5)
   const rush=i===0&&m.rush
   const running=rush?T.MathUtils.smoothstep(t,0,.09)*(1-T.MathUtils.smoothstep(t,.24,.39)):0
   if(rush){
    poseAt(actions.m9,t*1.65,running)
    w*=1-running
   }
   const phase=rush?Math.max(0,(t-.22)/.78):t
   m.action.time=Math.min(.99999,phase)*m.action.getClip().duration
   m.action.setEffectiveWeight(w)
   if(t===1){
    if(!m.final){m.action.stop();motions[i]=null}
    else if(i)rivals[i-1].body.visible=rivals[i-1].shade.visible=false
   }
  }
  if(i===0){
   if(!m?.rush&&actions.m9.isScheduled())actions.m9.stop()
   if(m?.rush)w+=actions.m9.getEffectiveWeight()
   guardPose(1-w)
  }else base.setEffectiveWeight(1-w)
  motionWeight[i]=w
 })
}
function resetCast(){
 motions.forEach(m=>m?.action.stop())
 motions.fill(null)
 motionWeight.fill(0)
 setSed('stored',0);defending=false;brace=0
 attack=null;target=1;flinches.fill(-10);persons.forEach((a,i)=>{a.visible=bases[i].visible=true;a.position.copy(origins[i])})
}
resetCast()
const portraits=[]
function portrait(slot){
 if(portraits[slot])return portraits[slot]
 const actor=persons[slot+1],focus=actor.position.clone()
 focus.y+=slot?1.58:1.5
 const cam=new T.OrthographicCamera(-.99,.99,.56,-.56,.05,6)
 cam.layers.set(29)
 cam.position.copy(focus).add(new T.Vector3(Math.sin(actor.rotation.y)*2,0,Math.cos(actor.rotation.y)*2))
 cam.lookAt(focus)
 const bg=S.background, nodes=[]
 S.traverse(o=>{if(o.isLight){nodes.push(o);o.layers.enable(29)}})
 actor.traverse(o=>{nodes.push(o);o.layers.enable(29)})
 const c=document.createElement('canvas');c.width=780;c.height=440
 try{
  S.background=new T.Color(0x110d1c)
  R.render(S,cam)
  c.getContext('2d').drawImage(R.domElement,0,0,780,440)
 }finally{
  for(const o of nodes)o.layers.disable(29)
  S.background=bg;R.render(S,lens)
 }
 return portraits[slot]=c
}
const sceneLayer=R.domElement
sceneLayer.classList.add('combat-scene')
const subtle=matchMedia('(prefers-reduced-motion: reduce)')
const banners=await Promise.all(['4','1','3','2'].map(async id=>{
 const image=new Image()
 image.src='banners/'+id+'.webp'
 await image.decode()
 return image
}))
const sprites=await Promise.all(['art0','art1','art2','guard0','guard1'].map(async id=>{const img=$(id);await img.decode();return img}))
const rotuloOriginal=$('rotuloOriginal')
try{await rotuloOriginal.decode()}catch(e){console.warn('Rótulo de respaldo',e)}
combate({
 sprites,rotuloOriginal,banners,
 portrait,
 intro(amount){
  $('battle').classList.toggle('entering',amount>0)
  R.domElement.style.filter=amount?'blur('+(amount*6.5).toFixed(2)+'px)':''
 },
 focus(mode){
  if(sceneLayer.dataset.focus!==mode)sceneLayer.dataset.focus=mode
 },
 bind(fn){advance=fn},
 reset:resetCast,
 inspect(i){inspectedSlot=i;if(i!==null)subject=i},
 mark(i){if(i!==marked)markedAt=visualClock;marked=i},
 setSed,
 guard(value){defending=value},
 sync(hero,enemies,i){
  target=i+1
  if(hero.hp<=0)perform(0,'m4',1.6,true)
  rivals.forEach((g,k)=>{
   if(!enemies[k])g.body.visible=g.shade.visible=false
   else if(enemies[k].hp<=0)perform(k+1,k?'m4':'m5',1.25,true)
  })
 },
 flash(){hitFade=1},
 hurt(a){flinches[a.slot+1]=visualClock},
 lunge(a,b,duration,dir,special=false){
  const from=a.slot+1
  if(!from&&armed){
   perform(0,dir==='DOWN'?'m13':'m14',duration/1000)
   motions[0].rush=true
  }
  else perform(from,'m0',duration/1000)
  attack={special,from:a.slot+1,to:b.slot+1,t:visualClock,duration:duration/1000}}
})
const look=new T.Vector3(2.61,1.28,3.13).add(streetOffset)
// Ensayo independiente. Al salir, stopAllAction recupera la pose del mezclador real.
const rehearsal=[p.mix,...rivals.map(g=>g.mixer)].map(m=>new T.AnimationMixer(m.getRoot()))
let restoreScene,blurTarget,liveBlur=0
function renderShot(blur){
 if(blur<.1)return R.render(S,lens)
 const size=R.getDrawingBufferSize(new T.Vector2()).divideScalar(1+blur).floor()
 if(!blurTarget){
  blurTarget=new T.WebGLRenderTarget(size.x,size.y)
  S.traverse(o=>{if(o.isLight)o.layers.enable(28)})
  for(const actor of persons)actor.traverse(o=>o.layers.enable(28))
 }
 blurTarget.setSize(size.x,size.y)
 const visible=persons.map(o=>o.visible),bg=S.background,mask=lens.layers.mask
 try{
  persons.forEach(o=>o.visible=false)
  R.setRenderTarget(blurTarget);R.render(S,lens);R.setRenderTarget(null)
  persons.forEach((o,i)=>o.visible=visible[i])
  S.background=blurTarget.texture;lens.layers.set(28)
  R.render(S,lens)
 }finally{
  R.setRenderTarget(null);S.background=bg;lens.layers.mask=mask
  persons.forEach((o,i)=>o.visible=visible[i])
 }
}
function preview(id,t,n){
 if(!restoreScene){
  const objects=[...persons,...bases,halo,labRing,sedInHand,sedRoot,lens]
  const snapshot=objects.map(o=>[o,o.position.clone(),o.quaternion.clone(),o.visible])
  const fov=lens.fov
  restoreScene=(paint=true)=>{
   rehearsal.forEach(m=>m.stopAllAction())
   for(const [o,pos,q,v] of snapshot){o.position.copy(pos);o.quaternion.copy(q);o.visible=v}
   lens.fov=fov;lens.updateProjectionMatrix();sedPose()
   if(paint)renderShot(liveBlur)
  }
 }
 if(id===-1)return restoreScene(false)
 const phase=id===6?t*.33:id===7?.33+t*.37:id===13?.7+t*.3:t
 const melee=[6,7,8,9,10,13].includes(id)
 const from=id===10?n:0,to=from?0:n
 const jump=melee?Math.sin(pi*phase)**2:0
 halo.visible=labRing.visible=false
 persons.forEach((o,i)=>{
  o.visible=bases[i].visible=i===0||i===n||($('countLab').value==='2'&&id!==14)
  o.position.copy(origins[i])
  if(from===i)o.position.lerp(origins[to],jump*.6)
  const shock=id===12&&!i?Math.sin(t*.42*13)*Math.exp(-t*.42*7)*2:0
  o.position.z+=shock*.17;o.position.y-=Math.max(0,shock)*.042
  const aim=origins[i?0:n]
  o.rotation.set(-.13*shock,Math.atan2(aim.x-o.position.x,aim.z-o.position.z),.08*shock,'YXZ')
  bases[i].position.copy(o.position);bases[i].position.y+=.022
  const mixer=rehearsal[i]
  mixer.stopAllAction()
  function sample(key,progress,weight=1){
   if(weight>0)poseAt(mixer.clipAction(castActions[i][key].getClip()),progress,weight)
  }
  const dead=id===15&&!i||id===14&&i===n
  const w=dead?Math.min(1,t*6):melee&&i===from?Math.min(1,phase*6,(1-phase)*5):0
  if(dead)sample(i===1?'m5':'m4',t,w)
  else if(w){
   if(i||id===9)sample('m0',phase,w)
   else{
    const run=T.MathUtils.smoothstep(phase,0,.09)*(1-T.MathUtils.smoothstep(phase,.24,.39))
    sample('m9',phase*1.65,run)
    sample('m13',Math.max(0,(phase-.22)/.78),w*(1-run))
    sample('m21',1,(1-w)*(1-run))
   }
  }
  if(i)sample(i===2?'look_around':'e8',t,1-w)
  else if(!w||dead||id===9)sample('m21',id===1?t:id===0||id===9?0:1,1-w)
  mixer.update(0)
 })
 if(id===11)bionic.rotateZ(.18)
 if([2,3,4,5,11].includes(id)){chest.rotateX(.012*Math.sin(t*6.28));bionic.rotateZ(.024*Math.sin(t*6.28+.7))}
 sedInHand.visible=id!==0&&id!==9&&(id!==1||t>=.32)
 sedPose()
}
function currentShot(){
 const rival=attack?.from||target
 const ending=$('result').dataset.end
 let id=2
 if(ending)id=ending==='VICTORY'?14:15
 else if(inspectedSlot!==null)id=inspectedSlot?4:5
 else if($('battle').classList.contains('entering'))id=0
 else if(!$('config').hidden)id=-1
 else if(sedMode==='draw')id=1
 else if(visualClock-flinches[0]<.42)id=12
 else if(attack){
  const u=(visualClock-attack.t)/attack.duration
  id=attack.from?10:attack.special?8:!armed?(attack.duration>.5?9:2):u<.33?6:u<.7?7:13
 }else if(defending)id=11
 else if(marked!==null)id=3
 return {id,target:rival}
}
const director=createDirector({lens,persons,origins,streetOffset,preview,current:currentShot,render:renderShot,
 finish(){restoreScene?.();restoreScene=null;lastRender=performance.now()}})
function drawLab(t){
 requestAnimationFrame(drawLab)
 const elapsed=Math.max(0,t-previous);previous=t
 if(director.active){director.tick(Math.min(.1,elapsed/1000));return}
 if(!$('paused').hidden)return
 advance(elapsed)
 // Mantener el pulso de la interfaz independiente del presupuesto 3D.
 if(lastRender&&!redrawPose&&($('challenge').classList.contains('playing')&&!$('challenge').hidden||$('timing-container').classList.contains('visible')||!$('callout').hidden))return
 if(t-lastRender<32)return
 const dt=Math.min(.1,(t-lastRender)/1000);lastRender=t
 visualClock+=dt
 animate(dt)
 const u=attack?(visualClock-attack.t)/attack.duration:1
 if(u>=1)attack=null
 const jump=attack?Math.sin(pi*u)**2:0
 blendCast()
 // Restaurar antes de mezclar incluso si el fotograma de guardia sigue fijo.
 for(const [bone,base] of baseRotations)bone.quaternion.copy(base)
 p.mix.update(dt);combatPose(dt)
 for(const guard of rivals)guard.mixer.update(dt)
 persons.forEach((m,i)=>{
  const aim=i?0:target
  m.position.copy(origins[i])
  if(attack?.from===i)m.position.lerp(origins[attack.to],jump*.6)
  const h=visualClock-flinches[i],shock=h<.42&&!subtle.matches?Math.sin(h*13)*Math.exp(-h*7)*2:0
  m.position.z+=shock*(i ? -.17:.17)
  m.position.y-=Math.max(0,shock)*.042
  m.rotation.order='YXZ'
  m.rotation.set(-.13*shock,Math.atan2(origins[aim].x-m.position.x,origins[aim].z-m.position.z),.08*shock)
  bases[i].position.copy(m.position);bases[i].position.y+=.022
 })
 redrawPose=false
 labRing.position.copy(origins[target]);labRing.position.y=.046

 aura.position.copy(p.g.position).add(new T.Vector3(.55,1.7,.4))
 hitFade=Math.max(0,hitFade-dt*4);edgeLight.intensity=6+hitFade*(subtle.matches?8:35)
 const aspect=innerWidth/innerHeight
 const dist=Math.max(5.15,6.65/aspect)
 lens.aspect=aspect;lens.fov=44+Math.max(0,1.4-aspect)*8-jump*4
 lens.position.set(2.7+dist*.73+Math.sin(visualClock*.42)*.14,2.02+.12*jump,3.2+dist*.69).add(streetOffset)
 frameCast(dt)
 steam.forEach(sprite=>{sprite.visible=false})
 renderShot(liveBlur)
}
$('loading').remove()
requestAnimationFrame(drawLab)
