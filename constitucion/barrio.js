import {origen,puertaSur,frente} from './sur-plano.js'
import {opcionesBreves,responder} from '../ui/respuestas.js'
import {alAlcance,calle as domicilioCalle} from './envios.js'
import {crearResonancia} from './resonancia.js'
import {comisaria} from './guardia.js'
import {controlesCamara} from './camara.js'
import {crearEnfoque} from './enfoque.js'
import {directorMapa} from './director.js'
import {crearNoe,misionNoe} from './noe.js'
import {mision as misionVicky} from './vickyV2.js'
import {suscribirMemoria} from '../motor/memoria.js'
import {crearNotificaciones,avisosDeEventos} from '../ui/notificaciones.js'
import {crearInterferencia,pintarRespuestas} from '../ui/interferencia.js'
import {actualizarCuaderno,mostrarTirada} from './interaccion.js'
import {crearGuion} from './vicky.js'
import {vecinos} from './vecinos.js'
import {crearConstitucion} from './mapa.js'
import {aplicarColores} from '../motor/colores.js'
import {actualizarAutos,avanzarGaray} from '../motor/vehiculos.js'
import {pension,alto} from './pension.js'
import {piso,terraza} from './club.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {movimientos} from '../motor/movimientos.js'
import {ink} from '../motor/tinta.js'
const $=id=>document.getElementById(id), pi=Math.PI
const scene=new T.Scene(), perspectiva=new T.PerspectiveCamera(48,1,.05,260)
let cam=perspectiva
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
const renderMapa=crearEnfoque(renderer)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.45))
 renderer.setSize(innerWidth,innerHeight)
 perspectiva.aspect=innerWidth/innerHeight;perspectiva.updateProjectionMatrix()
}
window.onresize=resize;resize()
const names=['','HOTEL SUR','Solid Pizza','Mega Drive-Thru','Galería Shinra','Hierba Verde','Silencio','Polybius','Plaza Constitución','Estación','El Fantasma','El Revachol','Belmont','COLE','Telederecha','Comisaría 16','Terraza','Billar','HAZUKI']
const provisional=[10,14,15,18],accent=i=>provisional.includes(i)?'#ffcb78':'#66f2e3'
const quality=new URLSearchParams(location.search).get('calidad')==='hd'?'hd':'lite'
const {solids,places,vivienda,buildings,cole,pizza,fondo,mostrarSur,animarHotel,actualizarCole,
 outside,salon,limites,recortar,arriba,fleet,arboles,actualizarLuces}=await crearConstitucion(scene,quality)
const destinos=places.filter(Boolean)
const gente=vecinos(scene,places)
const asset=await new GLTFLoader().loadAsync(new URL(`../recursos/personajes/${quality}/nocturna-rostro-v3.glb`,import.meta.url).href)
const hero=asset.scene,mixer=new T.AnimationMixer(hero),actions={}
hero.scale.setScalar(1.78*1.13);scene.add(hero)
hero.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;ink(o.material,'nocturna');aplicarColores(o)}})
for(const clip of [...asset.animations,...await movimientos(hero,'nocturna-c2')]){
 if(!['f0','f8','f9','run_upstairs'].includes(clip.name))continue
 actions[clip.name]=mixer.clipAction(clip)
}
let state='f0';actions.f0.play();mixer.update(0)
const shadow=new T.Mesh(new T.CircleGeometry(.52,28),new T.MeshBasicMaterial({color:0x10091e,transparent:true,opacity:.42}))
shadow.rotation.x=-pi/2;scene.add(shadow)
const resonancia=crearResonancia(()=>$('plan').click())
const panel=$('panel'),keys=new Set(),pad=$('pad'),stick=$('stick')
let x,z,y=0,yaw=0,pitch=.47,meters=0,seconds=0,fast=false,dx=0,dz=0,room=0,door=0
let finger
function clear(){keys.clear();dx=dz=0;finger=null;control.cancelar();stick.style.transform=''}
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
const control=controlesCamara(renderer.domElement,(giro,inclinacion)=>{
 yaw+=giro
 pitch=T.MathUtils.clamp(pitch+inclinacion,control.iso ? .2 : .04,1.43)
},()=>!director.active&&!resonancia.abierta&&!panel.open&&!editor.panel.open&&dialogo.hidden&&!mezcla)
function seguir(){
 control.centrar(true)
 yaw=control.iso ? .68 : hero.rotation.y+pi
 pitch=control.iso ? .61 : .32
}
$('focus').onclick=seguir
$('third').onclick=()=>{
 control.alternar()
 $('third').textContent=control.iso?'3ª PERSONA':'VISTA ISO'
 seguir()
}
$('north').onclick=()=>{control.centrar();yaw=0;pitch=.55}
$('full').onclick=async()=>{
 const host=window.frameElement?.id==='nocturna-horizontal'?parent.document:document
 const raiz=host.documentElement
 try{
  if(host.fullscreenElement||host.webkitFullscreenElement)await (host.exitFullscreen||host.webkitExitFullscreen).call(host)
  else await (raiz.requestFullscreen||raiz.webkitRequestFullscreen).call(raiz)
 }catch{$('hint').textContent='Pantalla completa no disponible';$('hint').hidden=false}
}
$('run').onclick=()=>{fast=!fast;$('run').classList.toggle('on',fast);$('run').textContent=fast?'CAMINAR':'CORRER'}
onkeydown=e=>{
 if(editor.panel.open||resonancia.abierta)return
 if(director.active){if(e.code==='Escape')director.exit();return}
 if(!dialogo.hidden)return teclado(e)
 if(mezcla||panel.open||e.ctrlKey||e.metaKey||e.altKey)return
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyE'&&!$('use').hidden)$('use').click()
 if(e.code==='KeyV')$('third').click()
 if(e.code==='KeyF')seguir()
}
onkeyup=e=>keys.delete(e.code)
function reset(){meters=seconds=0}
function jump(i){
 clear();panel.close();reset();room=0;pitch=.47
 if(dialogo.hidden&&conNoe){mezcla=0;conNoe=false}
 if(i==='vivienda'){[x,z]=vivienda.spawn;y=0;yaw=vivienda.angle;pitch=.11}
 else if(i===16){x=10;z=-15.5;y=terraza;yaw=pi/2;pitch=.23}
 else if(i===17){x=14.5;z=-10.5;y=piso;yaw=0;pitch=.26}
 else{[x,z]=places[i].spawn;y=0;yaw=places[i].angle;if(i===1)pitch=-.115;if(i===2||i===13)pitch=.105;if(i===6||i===10)pitch=.08;if(i===8)yaw=pi;if(![1,2,6,10,13].includes(i))pitch=.12}
 if(i===7&&!director.active&&!control.iso){yaw-=.45;pitch=.04}
 hero.rotation.y=yaw+pi
 if(!retorno)control.centrar()
 if(control.iso&&!director.active&&!retorno)pitch=.61
}
const map=$('map'),ctx=map.getContext('2d'),px=v=>450+v*6.75
function marcarVivienda(){
 const u=px(vivienda.x),v=px(vivienda.z)
 ctx.save()
 ctx.translate(u,v)
 ctx.fillStyle='#ae123c';ctx.strokeStyle='#ffd8a6';ctx.lineWidth=4
 ctx.fillRect(-50,-50,100,100);ctx.strokeRect(-49,-49,98,98)
 ctx.beginPath();ctx.arc(0,-24,15,0,Math.PI*2);ctx.fillStyle='#ffeed1';ctx.fill()
 ctx.beginPath();ctx.moveTo(-14,-18);ctx.lineTo(0,1);ctx.lineTo(14,-18);ctx.fill()
 ctx.beginPath();ctx.arc(0,-24,6,0,Math.PI*2);ctx.fillStyle='#ae123c';ctx.fill()
 ctx.fillStyle='#fff6df';ctx.font='italic 900 24px Arial'
 ctx.fillText(domicilioCalle.toUpperCase(),0,29,93)
 ctx.restore()
}
function drawMap(){
 ctx.fillStyle='#1e2035';ctx.fillRect(0,0,900,900)
 ctx.textAlign='center'
 for(const b of [...buildings,cole,places[8]]){
  ctx.fillStyle=b.i===8?'#23524e':b.i?'#48465a':'#35374c'
  ctx.fillRect(px(b.x-b.w/2),px(b.z-b.d/2),b.w*6.75,b.d*6.75)
 }
 for(const b of destinos){
  ctx.fillStyle=accent(b.i);ctx.font='bold 20px Arial'
  ctx.fillText(String(b.i).padStart(2,'0'),px(b.x),px(b.z)-3)
  ctx.font='bold 18px Arial';ctx.fillStyle='#fff1dd'
  ctx.fillText(names[b.i],px(b.x),px(b.z)+20,b.w*6.75-6)
 }
 ctx.fillText('JUAN DE GARAY',205,455);ctx.fillText('BRASIL',677,713)
 ctx.save();ctx.translate(450,187);ctx.rotate(-pi/2);ctx.fillText('LIMA',0,0);ctx.restore()
 if(editor.mision().domicilio)marcarVivienda()
 ctx.save();ctx.translate(px(x),px(z));ctx.rotate(-yaw)
 ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(-12,11);ctx.lineTo(12,11);ctx.closePath()
 ctx.fillStyle='#ff204c';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.restore()
}
$('plan').onclick=()=>{
 clear();drawMap()
 actualizarCuaderno(noe.diario())
 const {nombre,objetivo,estado,domicilio}=editor.mision()
 $('mision').hidden=estado!=='aceptada'
 $('mision').textContent=nombre+(objetivo?' · '+objetivo:'')
 if(domicilio){
  const ir=document.createElement('button')
  ir.textContent='IR AL EDIFICIO ›'
  ir.onclick=()=>jump('vivienda')
  $('mision').append(ir)
 }
 panel.showModal()
 panel.scrollTop=0
}
$('closeMap').onclick=()=>panel.close()
$('reset').onclick=()=>{reset();panel.close()}
$('club').onclick=()=>jump(17)
$('roof').onclick=()=>jump(16)
map.onclick=e=>{
 const b=map.getBoundingClientRect(),a=((e.clientX-b.x)/b.width*900-450)/6.75,t=((e.clientY-b.y)/b.height*900-450)/6.75
 if(editor.mision().domicilio&&Math.abs(vivienda.x-a)<8&&Math.abs(vivienda.z-t)<8)return jump('vivienda')
 const dest=places.find(q=>q&&Math.abs(q.x-a)<q.w/2&&Math.abs(q.z-t)<q.d/2)
 if(dest)jump(dest.i)
}
function height(a,b){
 if(gente.bloquea(a,b,y,room))return null
 if(Math.abs(a)>65||Math.abs(b)>65)return null
 if(room===15)return guardia.altura(a-places[15].x,b-places[15].z)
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
const guardia=comisaria(scene,places[15])
const fonda=pension(scene,places[1]),inside=fonda.root
const vicky=gente.lista[7],dialogo=$('charla'),opciones=$('respuestas')
const avisos=crearNotificaciones()
const nombresMisiones={[misionVicky.id]:misionVicky.nombre,[misionNoe.id]:misionNoe.nombre}
suscribirMemoria(lote=>avisos.encolar(...avisosDeEventos(lote,{misiones:nombresMisiones})))
const noe=crearNoe(), interferencia=crearInterferencia(dialogo,{avisos})
let conNoe=false,cercaNoe=false,cercaEnvios=false,cercaVicky=false,mezcla=0,seleccion=0
$('salirCharla').onclick=()=>mostrar(null)
function mostrar(pagina,{inmediato=false}={}){
 const guion=conNoe?noe:editor
 if(!pagina){
  if(dialogo.hidden||interferencia.cerrando){
   if(inmediato&&interferencia.cerrando)interferencia.cerrar({inmediato:true})
   return
  }
  clear()
  // En partida real, la interrupción se registra inmediatamente. Sólo el
  // retorno al editor (que abre un modal nativo) espera la salida visual.
  const vuelveEditor=!!retorno
  if(!vuelveEditor)guion.terminar()
  interferencia.cerrar({inmediato,alFinalizar:()=>{
   mostrarTirada(null)
   document.body.classList.remove('charlando')
   if(retorno){
    ;[x,y,z,yaw,pitch,room,hero.rotation.y,meters,seconds]=retorno
    retorno=null;mezcla=0
   }
   if(vuelveEditor)guion.terminar()
  }})
  return
 }
 mostrarTirada(pagina.tirada,pagina.animar)
 clear()
 document.body.classList.add('charlando')
 const {opciones:rutas}=pagina
 dialogo.toggleAttribute('data-noe',conNoe)
 dialogo.setAttribute('aria-label',conNoe?'Conversación con Noe':'Conversación con Vicky')
 $('salirCharla').hidden=!conNoe
 interferencia.mostrar(pagina,{npc:conNoe?'NOE':'VICKY',lugar:conNoe?'Capilla Belmont':'Plaza Constitución',errorGuardado:guion.errorGuardado})
 pintarRespuestas(opciones,opcionesBreves(rutas),{seleccionar:elegir,activar:i=>{
  mostrar(responder(pagina,i,guion))
 }})
}
function elegir(i){
 const botones=[...opciones.children]
 if(!botones.length)return
 seleccion=(i+botones.length)%botones.length
 botones.forEach((b,j)=>{b.classList.toggle('activa',j===seleccion);b.setAttribute('aria-pressed',String(j===seleccion))})
}
function teclado(e){
 if(e.code==='Tab')return
 e.preventDefault()
 if(e.repeat||interferencia.cerrando)return
 if(e.code==='Escape')return mostrar(null)
 if(opciones.inert)return
 if(e.target===$('salirCharla')&&['Space','Enter'].includes(e.code))return mostrar(null)
 if(e.code==='ArrowUp'||e.code==='ArrowDown'){
  elegir(seleccion+(e.code==='ArrowUp'?-1:1))
  opciones.children[seleccion]?.focus()
 }
 if(/^Key[A-Z]$/.test(e.code)&&!dialogo.hasAttribute('data-continuar')){
  const indice=e.code.charCodeAt(3)-65
  if(opciones.children[indice])return opciones.children[indice].click()
 }
 if(e.code==='Enter'||e.code==='Space')opciones.children[seleccion]?.click()
}
function planoCharla(dt){
 mezcla=director.active?director.preview(dt):T.MathUtils.clamp(mezcla+(dialogo.hidden?-1:1)*dt/director.duration,0,1)
 if(!mezcla){
  if(conNoe&&dialogo.hidden)hero.rotation.y=orientacion
  conNoe=false
  return
 }
 const t=T.MathUtils.smoothstep(mezcla,0,1)
 for(const n of gente.lista)n.tag.visible=false
 if(conNoe){
  const {x:nx,z:nz,actor}=gente.noe
  if(t>.55)gente.lista[11].actor.visible=false
  hero.position.lerp(new T.Vector3(nx+1.32,0,nz+.94),t)
  shadow.position.x=hero.position.x
  shadow.position.z=hero.position.z
  const giro=Math.atan2(-1.32,-.94)-orientacion
  hero.rotation.y=orientacion+t*Math.atan2(Math.sin(giro),Math.cos(giro))
  actor.rotation.y=T.MathUtils.lerp(actor.rotation.y,Math.atan2(1.32,.94),t)
  const centro=new T.Vector3(nx+.48,cam.aspect<1?.91:1.32,nz)
  const distancia=3.25*Math.max(1,1.02/cam.aspect)
  cam.position.lerp(new T.Vector3(centro.x,1.38,nz+distancia),t)
  aim.lerp(centro,t);cam.lookAt(aim)
  return
 }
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
 if(cercaEnvios){
  clear()
  resonancia.abrir(editor)
  return
 }
 if(cercaVicky||cercaNoe){
  if(mezcla||!dialogo.hidden)return
  conNoe=cercaNoe
  orientacion=hero.rotation.y
  mostrar(conNoe?noe.inicio():editor.inicio())
  return
 }
 control.centrar()
 if(room){const b=places[room];[x,z]=b.spawn;yaw=b.angle;room=0;y=0}
 else if(door===15){room=15;x=places[15].x;z=places[15].z+4.9;yaw=0;pitch=.23;hero.rotation.y=pi}
 else if(door===1){room=1;x=places[1].x-origen-4.36;z=places[1].z+puertaSur;yaw=-pi/2;pitch=.23;hero.rotation.y=pi/2}
 else if(door){room=door;x=places[room].x-3;z=places[room].z;yaw=-pi/2}
 if(control.iso)pitch=.61
}
const aim=new T.Vector3(),ray=new T.Ray(),bounds=new T.Box3(),hit=new T.Vector3(),clock=new T.Clock()
function frame(){
 requestAnimationFrame(frame)
 const dt=Math.min(clock.getDelta(),.09)
 if(panel.open||editor.panel.open||resonancia.abierta)return
 const key=(a,b)=>Number(keys.has(a)||keys.has(b))
 const u=dx+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),v=dz+key('KeyS','ArrowDown')-key('KeyW','ArrowUp')
 const running=fast||keys.has('ShiftLeft'),norm=Math.hypot(u,v)
 const step=!mezcla&&norm>.13?dt*(running?4.2:1.65)/Math.max(1,norm):0
 const X=(u*Math.cos(yaw)+v*Math.sin(yaw))*step,Z=(v*Math.cos(yaw)-u*Math.sin(yaw))*step
 avanzarGaray(fleet,dt,x,z,!room&&!y)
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
 const calle=!room&&!y&&(Math.abs(x)<5||Math.abs(z)<5)
 const parque=!room&&x>8&&x<61&&z>8&&z<32
 let suelo=y
 if(calle)suelo=-.09
 else if(parque)suelo=Math.abs(x-34.5)<2.5||Math.abs(z-20)<2 ? .09 : .045
 else if(!room&&x>5&&Math.abs(z-38)<3.5)suelo=.016
 else if(!room&&!y&&x>=-8&&x< -5.1&&Math.abs(z-places[5].z)<6.25)suelo=.016
 mixer.update(dt);hero.position.set(x,suelo,z)
 shadow.position.set(x,suelo+(room ? .02 : .027),z)
 const cercaFarmacia=!room&&!y&&alAlcance(places[5].terminal,x,z)
 const near=cercaFarmacia?places[5]:Math.abs(x-cole.x)<7.5&&Math.abs(z-cole.z)<7.5?cole:destinos.find(q=>Math.hypot(x-q.spawn[0],z-q.spawn[1])<2.1)
 door=!y&&[1,2,15].includes(near?.i)?near.i:0
 cercaNoe=!room&&!y&&Math.hypot(x-gente.noe.x,z-gente.noe.z)<3.1
 cercaVicky=!room&&!y&&Math.hypot(x-vicky.x,z-vicky.z)<3.25
 const envios=cercaFarmacia?editor.mision():null
 cercaEnvios=!!envios?.puedeConsultar
 $('use').hidden=!(room||door||cercaVicky||cercaNoe||cercaEnvios)
 $('use').textContent=cercaEnvios?(envios.domicilio?'VER ENVÍO · E':'RESONANCIA · E'):cercaNoe?'HABLAR CON NOE · E':cercaVicky?'HABLAR · E':room===1&&y===alto?'SALIR DEL HOTEL · E':room?'SALIR · E':'ENTRAR · E'
 $('hint').hidden=!!(room||door||cercaVicky||cercaNoe||cercaEnvios||meters>5)
 $('zone').textContent=(room===1?(y===0?"Recepción":y<alto?"Escalera":places[1].x-x-origen< -2.5?"Segundo piso":places[1].x-x>frente?"Balcón · 202":"Habitación 202"):room?names[room]:y>0?y===terraza?'Terraza · Pizza':y===piso?'Sala de juegos':'Escalera':near?names[near.i]:Math.abs(x)<8?'Lima':Math.abs(z)<8?'Juan de Garay':x>8&&z>32&&z<44?'Brasil':x>8&&z>8&&z<32?'Plaza Constitución':x>61?'Gral. Hornos':'Pasaje').toUpperCase()
 $('time').textContent=meters.toFixed(1)+' M  /  '+seconds.toFixed(1)+' S'
 const en202=room===1&&y===alto,verCalle=!room||en202
 fondo.visible=outside.visible=verCalle;salon.visible=room===2

 const hotel=places[6], foco=room||y?0:1-T.MathUtils.smoothstep(Math.hypot(x-hotel.spawn[0],z-hotel.z),2,8)
 aim.set(x,y+(room?1.63:1.74+foco*2.35),z)
 const cerca=room||y?0:1-T.MathUtils.smoothstep(Math.hypot(x-places[10].spawn[0],z-places[10].spawn[1]),2,5)
 aim.y+=cerca*.86
 const marta=room||y?0:(1-T.MathUtils.smoothstep(Math.abs(z-places[1].z),5,11))*(1-T.MathUtils.smoothstep(Math.abs(x-3),5,10))*Math.max(0,-Math.sin(yaw))
 aim.y+=marta*4.3
 // Centrar el frente sin desplazar la cámara del director.
 const anchoVista=T.MathUtils.smoothstep(perspectiva.aspect,1,1.35)
 if(!director.active)aim.z+=marta*anchoVista*(places[1].z-z)
 const vista=room||y?0:1-T.MathUtils.smoothstep(Math.hypot(x-34.5,z-20),12,24)
 aim.y+=vista*2.05
 // Levantar la mirada en los hitos altos, conservando el giro y la cámara al hombro.
 let fachada=0,club=0
 if(!room&&!y)for(const i of [3,4,5,7,9,11,12,14,15,18]){
  const q=places[i]
  const peso=(1-T.MathUtils.smoothstep(Math.hypot(x-q.spawn[0],z-q.spawn[1]),2,7))*Math.max(0,Math.cos(yaw-q.angle))
  if(i===7&&!director.active){
   club=peso
   aim.z+=peso*anchoVista*2.6*Math.sin(yaw-q.angle)
  }
  fachada=Math.max(fachada,peso*(i===9||i===12?3.3:i===15?2.05:i===7?1.8:i===5?1.45:1.13))
 }
 aim.y+=fachada
 const distanciaCasa=Math.hypot(x-vivienda.spawn[0],z-vivienda.spawn[1])
 if(!room&&!y&&distanciaCasa<10){
  const frente=Math.max(0,Math.cos(yaw-vivienda.angle))*(1-T.MathUtils.smoothstep(distanciaCasa,2,10))
  if(distanciaCasa<2.4)$('zone').textContent=domicilioCalle.toUpperCase()
  aim.y+=frente*3.16
  fachada+=frente*2.8
 }
 const ajuste=director.exterior(aim,yaw),angulo=yaw+ajuste.yaw*pi/180
 const radio=(room||y>0&&y<terraza?3.85:7.7+fachada*1.72+.49*club-1.15*cerca+3.7*foco+(8.2+2.8*(1-anchoVista))*marta+vista*2.9)*ajuste.radius
 const libre=!director.active&&dialogo.hidden&&!mezcla
 const vistaCam=control.encuadrar(perspectiva,aim,hero.position,radio,angulo,room||y>0&&y<terraza,libre)
 cam=vistaCam.cam
 const r=vistaCam.radio
 const tilt=cam.isOrthographicCamera?T.MathUtils.clamp(pitch,.2,1.43):T.MathUtils.clamp((room?Math.max(.18,pitch):pitch)+ajuste.pitch*pi/180,-1.5,1.5)
 cam.position.set(Math.sin(angulo)*Math.cos(tilt),Math.sin(tilt),Math.cos(angulo)*Math.cos(tilt)).multiplyScalar(r).add(aim)
 // Con inclinación suave, la cámara sigue dentro de la 202 bajo el cielorraso.
 if(en202&&cam.isPerspectiveCamera&&tilt<.42&&!director.active&&(places[1].x-x<=frente||cam.position.x<x))
  cam.position.y=Math.min(cam.position.y,alto+2.39)
 cam.lookAt(aim);ray.origin.copy(aim);ray.direction.subVectors(cam.position,aim).normalize()
 for(const b of buildings){
  const distancia=Math.hypot(Math.max(0,Math.abs(cam.position.x-b.x)-b.w/2),Math.max(0,Math.abs(cam.position.z-b.z)-b.d/2))
  if(en202&&b===places[1]){b.g.visible=true;continue}
  if(!verCalle||distancia>73){b.g.visible=false;continue}
  for(const o of b.g.children)if(o.userData.detalle)o.visible=distancia<28
  const margen=Math.abs(x-b.x)<b.w/2+1.2&&Math.abs(z-b.z)<b.d/2+1.2 ? .25 : 1.1
  bounds.min.set(b.x-b.w/2-margen,0,b.z-b.d/2-margen);bounds.max.set(b.x+b.w/2+margen,b.h+.15,b.z+b.d/2+margen)
  // La caja del lote también contiene la vereda frente a la puerta diagonal.
  const enOchava=b===pizza&&Math.max(aim.x-aim.z,cam.position.x-cam.position.z)<18.9
  b.g.visible=verCalle&&(enOchava||b===pizza&&y>0||!(ray.intersectBox(bounds,hit)&&hit.distanceTo(aim)<r+.3))
 }
 actualizarLuces(x,z)
 arriba.actualizar(cam,y)
 gente.actualizar(x,z,y,room,performance.now()*.001)
 animarHotel(performance.now()*.001)
 actualizarCole(room,ray,aim,r)
 mostrarSur(en202,cam.position,x)
 inside.visible=room===1||(!room&&places[1].g.visible&&Math.hypot(x-places[1].x,z-places[1].z)<43)
 if(!room&&inside.visible)fonda.desdeLima()
 if(room===1)fonda.mostrar(cam,x-places[1].x,y,z-places[1].z)
 guardia.root.visible=room===15
 if(room===15)guardia.mostrar(cam)
 if(room===2)recortar(cam)
 planoCharla(dt)
 const t=T.MathUtils.smoothstep(mezcla,0,1),enCharla=mezcla>0||!dialogo.hidden
 if(cam.isPerspectiveCamera)director.lens(cam,ajuste,t)
 if(verCalle)arboles(cam,hero.position)
 actualizarAutos(fleet,cam,[hero],!verCalle)
 renderMapa(scene,cam,hero,conNoe&&enCharla?gente.noe:vicky,director.focus(enCharla),t,enCharla)
}
let retorno=null
const editor=crearGuion(id=>{
 conNoe=false
 retorno=[x,y,z,yaw,pitch,room,hero.rotation.y,meters,seconds]
 jump(8);orientacion=hero.rotation.y;mostrar(editor.inicio(id))
})
$('guiones').onclick=()=>{panel.close();clear();editor.abrir()}
const director=directorMapa({
 limpiar:clear,interior:()=>!!room,
 ubicaciones:names,ir:jump,
 abrirVicky(){
  conNoe=false
  if(room||y||Math.hypot(x-vicky.x,z-vicky.z)>3.25)jump(8)
  orientacion=hero.rotation.y;mostrar(editor.inicio('inicio',true))
 },
 cerrarVicky(){mostrar(null,{inmediato:true});mezcla=0;hero.rotation.y=orientacion}
})
$('editar').onclick=()=>{panel.close();director.open()}
jump(8);$('load').remove()
const params=new URLSearchParams(location.search)
if(params.has('dialogos'))editor.abrir()
else if(params.has('director'))director.open(params.get('director')==='vicky')
frame()
