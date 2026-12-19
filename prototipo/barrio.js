import {crearEnfoque} from './enfoque.js'
import {directorMapa} from './director.js'
import {crearGuion} from './vicky.js'
import {vecinos} from './vecinos.js'
import {barrioNocturno} from './cuadra.js'
import {pension,alto} from './pension.js'
import {hotelMarta} from './marta.js'
import {kiosco} from './fantasma.js'
import {piso,terraza} from './club.js'
import {silencio} from './silencio.js'
import {estacion} from './cole.js'
import {esquina} from './solid.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {movimientos} from '../motor/movimientos.js'
import {ink} from '../motor/tinta.js'
const $=id=>document.getElementById(id), pi=Math.PI
const scene=new T.Scene(), cam=new T.PerspectiveCamera(48,1,.05,260)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const renderMapa=crearEnfoque(renderer)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.45))
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
window.onresize=resize;resize()
scene.background=new T.Color(0x101426)
scene.fog=new T.FogExp2(0x202538,.022)
const sun=new T.DirectionalLight(0x97b7ae,.72)
sun.position.set(-20,34,13)
scene.add(sun,new T.HemisphereLight(0xaacabe,0x77695a,.69))
const names=['','Doña Marta','Solid Pizza','Mega Drive-Thru','Galería Shinra','Hierba Verde','Silencio','Polybius','Plaza Constitución','Estación','El Fantasma','El Revachol','Belmont','COLE','Telederecha','Comisaría 16']
const provisional=[7,10,12,14,15],accent=i=>provisional.includes(i)?'#ffcb78':'#66f2e3'
const cube=new T.BoxGeometry(),mats=new Map(),solids=[],places=[],buildings=[]
function box(g,col,x,y,z,w,h,d){
 if(!mats.has(col))mats.set(col,new T.MeshLambertMaterial({color:col}))
 const o=new T.Mesh(cube,mats.get(col));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
}
const ciudad=barrioNocturno()
const street=0x2d383a,slab=0x737e78
box(scene,street,0,-.26,0,300,.32,300)
for(let x of [-34.5,34.5])for(let z of [-34.5,34.5])box(scene,slab,x,-.05,z,59,.1,59)
box(scene,street,35,.005,38,61,.02,7)
for(let t=-63;t<65;t+=5){
 box(scene,0xb4a990,t,-.089,0,2,.02,.13)
 box(scene,0xb4a990,0,-.089,t,.13,.02,2)
}
for(let a of [-7,7])for(let t=-4;t<=4;t++){
 box(scene,0x979987,t,-.08,a,.56,.02,2.3);box(scene,0x979987,a,-.08,t,2.3,.02,.56)
}
function block(i,x,z,w,d,h,angle=0){
 const g=new T.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=angle
 const W=Math.abs(Math.sin(angle))>.5?d:w,D=W===w?d:w
 const b={i,x,z,w,d,h,g,angle};buildings.push(b);solids.push(b)
 if(i===1){places[i]=b;b.h=11.55;b.spawn=[x-9.3,z];return}
 if(i===10){places[i]=b;b.spawn=[x,z+9.35];return}
 if(i===6){places[i]=b;b.spawn=[x+13,z];return}
 if(i!==2)ciudad.edificio(g,i,W,D,h)
 if(!i)return
 places[i]=b
 b.spawn=[x+Math.sin(angle)*(D/2+1.8),z+Math.cos(angle)*(D/2+1.8)]
}
// Dos manzanas, cada una con nueve bloques y pasajes de cuatro metros.
for(let [side,ids] of [[-1,[12,0,0,0,7,0,0,0,6]],[1,[0,13,14,1,0,0,2,10,15]]]){
 ids.forEach((i,k)=>{
  const x=side*34.5+19*(k%3-1),z=-53.5+19*Math.floor(k/3)
  if(i===13){places[i]={i,x,z,w:15,d:15,angle:-pi/2,spawn:[x-9,z]}}
  else if(i===10){block(i,x-2.5,z,10,15,7.9);block(0,x+5,z,5,15,7)}
  else if(!i){block(0,x-4,z,7,15,7+k);block(0,x+3.5,z,7.9,15,10+k)}
  else block(i,x,z,15,15,({2:4.8,6:10,13:5,14:18,12:12})[i]||8,i===6?pi/2:[1,2,7,13].includes(i)?-pi/2:0)
 })
}
for(let [j,i] of [3,5,4,11].entries())block(i,-34.5,14.25+j*13.5,53,12.5,[5,8,10,6][j],pi/2)
block(9,34.5,53,53,16,13,pi)
box(scene,0x527773,34.5,.02,20,53,.05,24)
for(let s of [-1,1])for(let t of [-1,1]){
 const x=34.5+s*14,z=20+t*6
 box(scene,0x305659,x,.42,z,19,.8,7);solids.push({x,z,w:19,d:7})
}
box(scene,0xc2bdaf,34.5,.07,20,53,.04,4)
box(scene,0xc2bdaf,34.5,.07,20,5,.04,24)
places[8]={i:8,x:34.5,z:20,w:53,d:24,spawn:[34.5,20],angle:0}
const fondo=ciudad.entorno(scene)
solids.push({x:10,z:16,w:.35,d:1})
// Escalera junto al lateral norte de la pizzería. Descanso conectado con el techo.
for(let n=0;n<28;n++){
 const h=4.8*(n+1)/28
 box(scene,n%2?0xd7b581:0xfacf85,21.8-(n+.5)*.35,h/2,-24, .35,h,2)
}
box(scene,0xfacf85,11,2.4,-24,2,4.8,2)

const {arte,animar:animarHotel}=await hotelMarta(places[1])
await Promise.all([silencio(places[6]),kiosco(places[10],solids)])
const cole=places[13], actualizarCole=await estacion(scene,cole,solids)
const pizza=places[2]
pizza.spawn=[7.8,-7.8];pizza.angle=-pi/4
const {outside,salon,limites,recortar,arriba}=await esquina(scene,pizza,solids)
const gente=vecinos(scene,places)
const asset=await new GLTFLoader().loadAsync('../recursos/personajes/lite/nocturna-base.glb')
const hero=asset.scene,mixer=new T.AnimationMixer(hero),actions={}
hero.scale.setScalar(1.78*1.13);scene.add(hero)
hero.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;ink(o.material,'nocturna')}})
for(const clip of [...asset.animations,...await movimientos(hero,'nocturna')]){
 if(!['f0','f8','f9','run_upstairs'].includes(clip.name))continue
 if(clip.name==='run_upstairs'){
  const hip=clip.tracks.find(t=>t.name.endsWith('Hips.position')).values
  for(let i=0;i<hip.length;i+=3)hip[i+1]-=.2763389*i/(hip.length-3)
 }
 actions[clip.name]=mixer.clipAction(clip)
}
let state='f0';actions.f0.play();mixer.update(0)
const shadow=new T.Mesh(new T.CircleGeometry(.52,28),new T.MeshBasicMaterial({color:0x10091e,transparent:true,opacity:.42}))
shadow.rotation.x=-pi/2;scene.add(shadow)
const panel=$('panel'),keys=new Set(),pad=$('pad'),stick=$('stick')
let x,z,y=0,yaw=0,pitch=.47,meters=0,seconds=0,fast=false,dx=0,dz=0,room=0,door=0
let finger,look
function clear(){keys.clear();dx=dz=0;finger=look=null;stick.style.transform=''}
window.onblur=clear
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);finger=e.pointerId;pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(e.pointerId!==finger)return
 const b=pad.getBoundingClientRect(),r=b.width*.34
 dx=(e.clientX-b.x-b.width/2)/r;dz=(e.clientY-b.y-b.height/2)/r
 const f=Math.max(1,Math.hypot(dx,dz));dx/=f;dz/=f
 stick.style.transform='translate('+dx*r+'px,'+dz*r+'px)'
}
pad.onlostpointercapture=()=>{finger=null;dx=dz=0;stick.style.transform=''}
const field=renderer.domElement
field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);look=e}
field.onpointermove=e=>{
 if(look?.pointerId!==e.pointerId)return
 yaw-=(e.clientX-look.clientX)*.008
 pitch=T.MathUtils.clamp(pitch+(e.clientY-look.clientY)*.006,.08,1.35);look=e
}
field.onlostpointercapture=()=>look=null
$('north').onclick=()=>{yaw=0;pitch=.55}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('hint').textContent='Pantalla completa no disponible';$('hint').hidden=false}}
$('run').onclick=()=>{fast=!fast;$('run').classList.toggle('on',fast);$('run').textContent=fast?'CAMINAR':'CORRER'}
onkeydown=e=>{if(editor.panel.open)return;if(director.active){if(e.code==="Escape")director.exit();return}if(!dialogo.hidden)return teclado(e);if(mezcla)return;if(!panel.open){keys.add(e.code);if(e.code==='KeyE'&&!e.repeat&&!$('use').hidden)$('use').click()}}
onkeyup=e=>keys.delete(e.code)
function reset(){meters=seconds=0}
function jump(i){
 clear();panel.close();reset();room=0;pitch=.47
 if(i===16){x=10;z=-15.5;y=terraza;yaw=pi/2;pitch=.23}
 else if(i===17){x=14.5;z=-10.5;y=piso;yaw=0;pitch=.26}
 else{[x,z]=places[i].spawn;y=0;yaw=places[i].angle;if(i===2||i===13)pitch=.105;if(i===6||i===10)pitch=.08;if(i===8)yaw=pi;if(![1,2,6,10,13].includes(i))pitch=.12}
 hero.rotation.y=yaw+pi
}
const map=$('map'),ctx=map.getContext('2d'),px=v=>450+v*6.75
function drawMap(){
 ctx.fillStyle='#1e2035';ctx.fillRect(0,0,900,900)
 ctx.textAlign='center'
 for(const b of [...buildings,cole,places[8]]){
  ctx.fillStyle=b.i===8?'#23524e':b.i?'#48465a':'#35374c'
  ctx.fillRect(px(b.x-b.w/2),px(b.z-b.d/2),b.w*6.75,b.d*6.75)
 }
 for(const b of places.slice(1)){
  ctx.fillStyle=accent(b.i);ctx.font='bold 20px Arial'
  ctx.fillText(String(b.i).padStart(2,'0'),px(b.x),px(b.z)-3)
  ctx.font='bold 18px Arial';ctx.fillStyle='#fff1dd'
  ctx.fillText(names[b.i],px(b.x),px(b.z)+20,b.w*6.75-6)
 }
 ctx.fillText('JUAN DE GARAY',205,455);ctx.fillText('BRASIL',677,713)
 ctx.save();ctx.translate(450,187);ctx.rotate(-pi/2);ctx.fillText('LIMA',0,0);ctx.restore()
 ctx.save();ctx.translate(px(x),px(z));ctx.rotate(-yaw)
 ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(-12,11);ctx.lineTo(12,11);ctx.closePath()
 ctx.fillStyle='#ff204c';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.restore()
}
$('plan').onclick=()=>{clear();drawMap();panel.showModal()}
$('closeMap').onclick=()=>panel.close()
$('reset').onclick=()=>{reset();panel.close()}
$('club').onclick=()=>jump(17)
$('roof').onclick=()=>jump(16)
map.onclick=e=>{
 const b=map.getBoundingClientRect(),a=((e.clientX-b.x)/b.width*900-450)/6.75,t=((e.clientY-b.y)/b.height*900-450)/6.75
 const dest=places.find(q=>q&&Math.abs(q.x-a)<q.w/2&&Math.abs(q.z-t)<q.d/2)
 if(dest)jump(dest.i)
}
function height(a,b){
 if(gente.bloquea(a,b,y,room))return null
 if(Math.abs(a)>65||Math.abs(b)>65)return null
 if(room===1)return fonda.altura(a-places[1].x,b-places[1].z,y)
 if(room===2&&limites.some(([u,v,w,d])=>Math.abs(a-15.5-u)<w&&Math.abs(b+15.5-v)<d))return null
 if(room)return Math.abs(a-places[room].x)<6.8&&Math.abs(b-places[room].z)<6.8?0:null
 if(a>=10&&a<=21.8&&b>=-24.8&&b<=-23){
  if(z< -24.8)return null
  const h=Math.min(4.8,(21.8-a)*4.8/9.8)
  return Math.abs(h-y)<.24?h:null
 }
 if(y>4.56)return arriba.altura(a,b,y)
 if(y>.24)return null
 for(const q of solids)if(!(q===pizza&&a-b<18.4)&&Math.abs(q.x-a)<q.w/2+.32&&Math.abs(q.z-b)<q.d/2+.32)return null
 return 0
}
const fonda=pension(scene,places[1],arte),inside=fonda.root
const vicky=gente.lista[7],dialogo=$('charla'),opciones=$('respuestas')
let cercaVicky=false,mezcla=0,seleccion=0
function mostrar(id){
 clear()
 dialogo.hidden=!id
 document.body.classList.toggle('charlando',!!id)
 if(!id){
  if(retorno){
   ;[x,y,z,yaw,pitch,room,hero.rotation.y,meters,seconds]=retorno
   retorno=null;mezcla=0;editor.terminar()
  }
  return
 }
 const [texto,...rutas]=editor.leer(id,director.active)
 $('linea').textContent=texto
 opciones.replaceChildren()
 rutas.forEach(([frase,destino],i)=>{
  const boton=document.createElement('button')
  boton.appendChild(document.createElement('span')).textContent=frase
  boton.onclick=()=>mostrar(destino)
  boton.onfocus=()=>elegir(i)
  boton.onpointerenter=e=>{if(e.pointerType==='mouse')elegir(i)}
  opciones.append(boton)
 })
 elegir(0)
}
function elegir(i){
 const botones=[...opciones.children]
 seleccion=(i+botones.length)%botones.length
 botones.forEach((b,j)=>b.classList.toggle('activa',j===seleccion))
}
function teclado(e){
 if(e.code==='Tab')return
 e.preventDefault()
 if(e.repeat)return
 if(e.code==='Escape')mostrar(null)
 if(e.code==='ArrowUp'||e.code==='ArrowDown'){
  elegir(seleccion+(e.code==='ArrowUp'?-1:1))
  opciones.children[seleccion].focus()
 }
 if(e.code==='Enter'||e.code==='Space')opciones.children[seleccion].click()
}
function planoVicky(dt){
 mezcla=director.active?director.preview(dt):T.MathUtils.clamp(mezcla+(dialogo.hidden?-1:1)*dt/director.duration,0,1)
 if(!mezcla)return
 const t=T.MathUtils.smoothstep(mezcla,0,1)
 for(const n of gente.lista)n.tag.visible=false
 const vx=vicky.x,vz=vicky.z
 hero.position.lerp(new T.Vector3(vx-1.32,.09,vz-.94),t)
 shadow.position.x=hero.position.x
 shadow.position.z=hero.position.z
 hero.rotation.y=T.MathUtils.lerp(orientacion,Math.atan2(1.32,.94)+Math.round((orientacion-Math.atan2(1.32,.94))/(2*pi))*2*pi,t)
 vicky.actor.rotation.y=T.MathUtils.lerp(vicky.actor.rotation.y,pi+Math.atan2(1.32,.94),t)
 director.dialog(cam,aim,vx,vz,t)
}
let orientacion=0
$('use').onclick=()=>{
 if(cercaVicky){orientacion=hero.rotation.y;mostrar(editor.inicio());return}
 if(room){const b=places[room];[x,z]=b.spawn;yaw=b.angle;room=0;y=0}
 else if(door===1){room=1;x=places[1].x;z=places[1].z+4.36;yaw=0;pitch=.23;hero.rotation.y=pi}
 else if(door){room=door;x=places[room].x-3;z=places[room].z;yaw=-pi/2}
}
const aim=new T.Vector3(),ray=new T.Ray(),bounds=new T.Box3(),hit=new T.Vector3(),clock=new T.Clock()
function frame(){
 requestAnimationFrame(frame)
 const dt=Math.min(clock.getDelta(),.09)
 if(panel.open||editor.panel.open)return
 const key=(a,b)=>Number(keys.has(a)||keys.has(b))
 const u=dx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),v=dz+key('KeyS','ArrowDown')-key('KeyW','ArrowUp')
 const running=fast||keys.has('ShiftLeft'),norm=Math.hypot(u,v)
 const step=!mezcla&&norm>.13?dt*(running?4.2:1.65)/Math.max(1,norm):0
 const X=(u*Math.cos(yaw)+v*Math.sin(yaw))*step,Z=(v*Math.cos(yaw)-u*Math.sin(yaw))*step
 const ox=x,oz=z
 for(let n=0;n<4;n++){
  let h=height(x+X/4,z);if(h!==null){x+=X/4;y=h}
  h=height(x,z+Z/4);if(h!==null){z+=Z/4;y=h}
 }
 const ds=Math.hypot(x-ox,z-oz)
 if(ds>.0001){
  meters+=ds;seconds+=dt
  const delta=Math.atan2(X,Z)-hero.rotation.y
  hero.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-16*dt))
 }
 const next=ds<.0001?'f0':y>0&&!(room===1&&y===alto)&&y!==piso&&y!==terraza?'run_upstairs':running?'f8':'f9'
 if(next!==state){actions[state].fadeOut(.17);actions[next].reset().fadeIn(.17).play();state=next}
 if(ds>.0001)actions[state].timeScale=Math.min(1.35,ds/dt/(state==='f8'?3.9:1.65))
 const calle=!room&&!y&&(Math.abs(x)<5||Math.abs(z)<5||x>5&&Math.abs(z-38)<3.5)
 const suelo=calle?-.09:y
 mixer.update(dt);hero.position.set(x,suelo,z)
 shadow.position.set(x,suelo+(room ? .02 : x>8&&z>8&&z<32 ? .108 : .027),z)
 const near=Math.abs(x-cole.x)<7.5&&Math.abs(z-cole.z)<7.5?cole:places.slice(1).find(q=>Math.hypot(x-q.spawn[0],z-q.spawn[1])<2.1)
 door=!y&&[1,2].includes(near?.i)?near.i:0
 cercaVicky=!room&&!y&&Math.hypot(x-vicky.x,z-vicky.z)<3.25
 $('use').hidden=!(room||door||cercaVicky)
 $('use').textContent=cercaVicky?'HABLAR · E':room?'SALIR · E':'ENTRAR · E'
 $('hint').hidden=!!(room||door||cercaVicky||meters>5)
 $('zone').textContent=(room===1?(y===0?"Recepción":y<alto?"Escalera":z-places[1].z< -2.5?"Segundo piso":"Habitación 202"):room?names[room]:y>0?y===terraza?'Terraza · Pizza':y===piso?'Sala de juegos':'Escalera':near?names[near.i]:Math.abs(x)<8?'Lima':Math.abs(z)<8?'Juan de Garay':x>8&&z>32&&z<44?'Brasil':x>8&&z>8&&z<32?'Plaza Constitución':x>61?'Gral. Hornos':'Pasaje').toUpperCase()
 $('time').textContent=meters.toFixed(1)+' M  /  '+seconds.toFixed(1)+' S'
 fondo.visible=!room;inside.visible=room===1;salon.visible=room===2;outside.visible=!room

 const hotel=places[6], foco=room||y?0:1-T.MathUtils.smoothstep(Math.hypot(x-hotel.spawn[0],z-hotel.z),2,8)
 aim.set(x,y+(room?1.63:1.74+foco*1.42),z)
 const cerca=room||y?0:1-T.MathUtils.smoothstep(Math.hypot(x-places[10].spawn[0],z-places[10].spawn[1]),2,5)
 aim.y+=cerca*.65
 const marta=room||y?0:(1-T.MathUtils.smoothstep(Math.abs(z-places[1].z),3,11))*(1-T.MathUtils.smoothstep(Math.abs(x-3),5,10))*Math.max(0,-Math.sin(yaw))
 aim.y+=marta*2.64
 const vista=room||y?0:1-T.MathUtils.smoothstep(Math.hypot(x-34.5,z-20),12,24)
 aim.y+=vista*2.05
 const ajuste=director.exterior(aim,yaw),angulo=yaw+ajuste.yaw*pi/180
 const r=(room||y>0&&y<terraza?3.85:7.7-2.15*cerca+5.6*marta+vista*2.9)*ajuste.radius
 const tilt=T.MathUtils.clamp((room?Math.max(.18,pitch):pitch)+ajuste.pitch*pi/180,-1.5,1.5)
 cam.position.set(Math.sin(angulo)*Math.cos(tilt),Math.sin(tilt),Math.cos(angulo)*Math.cos(tilt)).multiplyScalar(r).add(aim)
 cam.lookAt(aim);ray.origin.copy(aim);ray.direction.subVectors(cam.position,aim).normalize()
 for(const b of buildings){
  const margen=Math.abs(x-b.x)<b.w/2+1.2&&Math.abs(z-b.z)<b.d/2+1.2 ? .25 : 1.1
  bounds.min.set(b.x-b.w/2-margen,0,b.z-b.d/2-margen);bounds.max.set(b.x+b.w/2+margen,b.h+.15,b.z+b.d/2+margen)
  b.g.visible=!room&&(b===pizza&&y>0||!(ray.intersectBox(bounds,hit)&&hit.distanceTo(aim)<r+.3))
 }
 arriba.actualizar(cam,y)
 gente.actualizar(x,z,y,room,performance.now()*.001)
 animarHotel(performance.now()*.001)
 actualizarCole(room,ray,aim,r)
 if(room===1)fonda.mostrar(cam,x-places[1].x,y,z-places[1].z)
 if(room===2)recortar(cam)
 planoVicky(dt)
 const t=T.MathUtils.smoothstep(mezcla,0,1),enCharla=mezcla>0||!dialogo.hidden
 director.lens(cam,ajuste,t)
 renderMapa(scene,cam,hero,vicky,director.focus(enCharla),t,enCharla)
}
let retorno=null
const editor=crearGuion(id=>{
 retorno=[x,y,z,yaw,pitch,room,hero.rotation.y,meters,seconds]
 jump(8);orientacion=hero.rotation.y;mostrar(id)
})
$('guiones').onclick=()=>{panel.close();clear();editor.abrir()}
const director=directorMapa({
 limpiar:clear,interior:()=>!!room,
 ubicaciones:[...names,'Terraza','Billar'],ir:jump,
 abrirVicky(){
  if(room||y||Math.hypot(x-vicky.x,z-vicky.z)>3.25)jump(8)
  orientacion=hero.rotation.y;mostrar('inicio')
 },
 cerrarVicky(){mostrar(null);mezcla=0;hero.rotation.y=orientacion}
})
$('editar').onclick=()=>{panel.close();director.open()}
jump(8);$('load').remove()
const params=new URLSearchParams(location.search)
if(params.has('dialogos'))editor.abrir()
else if(params.has('director'))director.open(params.get('director')==='vicky')
frame()
