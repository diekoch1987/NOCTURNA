import {lote as modulos} from './modulos.js'
import * as T from 'three'
import {taller,dibujo,placa as rotulo} from './solid.js'
import {biblioteca} from './materiales.js'
import {alto,entrepiso,frente,puertaSur,origen,inicio,descanso,fondo,enUmbral} from './sur-plano.js'
export {alto}
export function pension(scene,lote){
 const root=new T.Group()
 scene.add(root);root.position.set(lote.x-origen,0,lote.z+puertaSur);root.rotation.y=-Math.PI/2
 // Eje X del plano interior hacia la escalera, a la izquierda del acceso.
 root.scale.x=-1
 function placa(...args){
  const m=rotulo(...args)
  m.map.repeat.x=-1
  m.map.offset.x=1
  return m
 }
 const paredes=[],obstaculos=[]
 function grupo(y=0){
  const g=new T.Group();g.position.y=y;root.add(g)
  return {g,...taller(g)}
 }
 const bajo=grupo(),escalera=grupo(),pieza=grupo(alto),pasillo=grupo(alto)
 const revoque=biblioteca().revoque.clone()
 revoque.emissiveMap=revoque.map;revoque.emissive.setRGB(.42,.27,.18)
 const m=color=>new T.MeshBasicMaterial({color})
 const roble=m(0x573024),oscuro=m(0x291c20),laton=m(0xb77d45),crema=m(0xf2d5a1),ambar=m(0xffbd53),azul=m(0x263548),cian=m(0x5cf7fb),vino=m(0x7a2831),negro=m(0x131422)
 function piso(tipo){
  const mat=dibujo(512,512,c=>{
   c.fillStyle='#231c23';c.fillRect(0,0,512,512)
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    c.fillStyle=tipo?['#55342c','#4a2c28','#623e31'][(i+j*5)%3]:(i+j)%2?'#403436':'#ae926e'
    c.fillRect(i*64,j*64,62,tipo?64:62)
    if(tipo){
     for(let k=0;k<18;k++){
      c.fillStyle=k%2?'#ffd29612':'#2d0f173d'
      c.fillRect(64*i+2+((j*87+k*37)%59),64*j,1+Math.sin(k+j),35+28*Math.cos(i+2*k))
     }
    }
   }
  })
  mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping;mat.map.userData.metros=tipo?2:3
  return mat
 }
 const madera=piso(true)
 // El cielorraso se ve desde abajo y deja libre la vista isométrica.
 const techo=grupo(alto)
 techo.pon(new T.PlaneGeometry(30,26).rotateX(Math.PI/2),oscuro,0,2.48,-5.46)
 techo.fin()
 function pared(n,x,z,a,w,ver){
  const t=grupo(n);t.eje(x,z,a);paredes.push([t.g,ver])
  const h=n?entrepiso-.28:3.45
  t.b(revoque,0,h/2,0,w,h,.14)
  t.b(azul,0,.58,0,w,1.16,.17)
  for(const y of [.12,1.15,h-.09])t.b(roble,0,y,0,w,.13,.22)
  t.b(laton,0,1.22,0,w,.025,.23)
  return t
 }
 const pi=Math.PI
 for(const n of [0,alto]){
  const largo=5.5-fondo,medio=5.5-largo/2
  const back=pared(n,0,fondo,0,10,p=>p.z>fondo+.2)
  const left=pared(n,-5,medio,pi/2,largo,p=>p.x> -4.8)
  const right=pared(n,5,medio,-pi/2,largo,p=>p.x<4.8)
  if(!n){
   const front=pared(n,0,5.5,pi,10,p=>p.z<5.25)
   front.b(roble,0,1.35,.12,2.1,2.7,.16)
   front.b(placa('SALIDA','#7fffea'),0,2.93,.16,1.85,.34,.04)
   right.b(placa('SEGUNDO PISO   ›'),4.95,2.55,.17,2.21,.45,.05)
   front.fin()
  }else{
   for(const x of [-3,0,3]){
    back.b(roble,x,1.16,.13,1.6,2.32,.16)
    back.b(placa(String(204+x/3)),x,1.8,.24,.68,.27,.03)
    back.b(laton,x+.56,1,.26,.1,.12,.08)
   }
  }
  for(const t of [back,left,right])t.fin()
 }
 function bloque(t,x,z,w,d){obstaculos.push([t.g.position.y,x,z,w/2+.31,d/2+.31])}
 function alfombra(t,x,z,w,d){
  t.b(laton,x,.011,z,w,.02,d);t.b(vino,x,.024,z,w-.09,.015,d-.09)
  for(const s of [-1,1])t.b(oscuro,x+s*(w/2-.13),.034,z,.05,.01,d-.21)
 }
 const halo=dibujo(128,128,c=>{
  const gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#ffaf5299');gr.addColorStop(1,'#ff8b3200');c.fillStyle=gr;c.fillRect(0,0,128,128)
 })
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 function luz(t,x,y,z){
  t.pon(new T.CylinderGeometry(.15,.34,.32,16),ambar,x,y,z)
  t.pon(new T.SphereGeometry(.12,12,8),crema,x,y-.14,z)
  t.pon(new T.PlaneGeometry(2.5,2.5),halo,x,y,z+.35)
  t.pon(new T.PlaneGeometry(4,4).rotateX(-pi/2),halo,x,.05,z)
 }
 const b=bajo.b
 b(piso(false),0,-.055,-.25,10,.11,11.5)
 alfombra(bajo,-.7,1,2.8,5.2)
 b(roble,-1.25,1.75,-3.5,7.5,3.5,.24)
 b(laton,-1.35,1.98,-3.33,2.78,1.67,.09)
 b(azul,-1.35,1.98,-3.27,2.69,1.58,.05)
 bajo.pon(new T.TorusGeometry(.58,.024,6,32),laton,-1.35,1.98,-3.22)
 for(let i=0;i<4;i++)b(i===2?vino:crema,-1.35+.31*Math.sin(i*pi/2),1.98+.31*Math.cos(i*pi/2),-3.2,.095,.7,.03,0,-i*pi/2)
 b(placa('HOTEL SUR','#ffda8c','#192538'),-1.35,3.11,-3.19,3.74,.54,.06)
 for(const x of [-3.61,.89]){
  b(oscuro,x,1.98,-3.29,1.36,1.86,.2)
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const u=x+(i-1)*.425,v=1.33+j*.43
   b(roble,u,v,-3.17,.38,.39,.05)
   if((i+j)%3){
    bajo.pon(new T.TorusGeometry(.045,.012,5,10),laton,u,v+.075,-3.12)
    b(laton,u,v-.04,-3.12,.035,.16,.03)
   }
  }
 }
 b(roble,-1.25,.57,-2.12,5.8,1.14,1);bloque(bajo,-1.25,-2.12,5.8,1)
 b(oscuro,-1.25,1.15,-2.12,6,.11,1.14)
 for(let i=0;i<5;i++){
  const x=-3.51+i*1.13
  b(laton,x,.55,-1.61,1.04,.86,.04);b(roble,x,.55,-1.58,.98,.8,.04)
 }
 b(negro,.85,1.52,-2,.65,.6,.26);b(placa("SUR","#81fffa"),.85,1.51,-1.85,.49,.22,.03)
 b(crema,-1.2,1.23,-1.92,.84,.05,.38)
 bajo.pon(new T.SphereGeometry(.114,16,8),laton,-.32,1.23,-1.82)
 for(const x of [-3.4,.56]){luz(bajo,x,2.62,-1.87);b(oscuro,x,3.09,-1.87,.033,.88,.033)}
 // Rincón del ventanal de Lima, junto al mostrador.
 const cuero=m(0x96372e),costura=m(0xd58251)
 for(const s of [-1,1]){
  const x=-3.82,z=1+s*1.27
  bajo.eje(x,z,s*.48)
  b(roble,0,.22,0,.86,.31,.87)
  b(vino,-.43,.62,0,.21,.92,1.12)
  b(cuero,.01,.44,0,.92,.19,.87)
  for(const lado of [-1,1]){
   b(vino,.01,.49,lado*.49,1,.46,.17)
   bajo.pon(new T.CylinderGeometry(.114,.114,1.04,12).rotateZ(pi/2),cuero,.01,.71,lado*.49)
   bajo.pon(new T.TorusGeometry(.093,.011,6,14).rotateY(pi/2),costura,.534,.71,lado*.49)
  }
  for(let i=-2;i<=2;i++){
   bajo.pon(new T.SphereGeometry(1,8,6).scale(.12,.28,.119),cuero,-.33,.82,i*.19)
   bajo.pon(new T.SphereGeometry(.021,6,4),laton,-.21,.84,i*.19)
  }
  bloque(bajo,x,z,1.31,1.36)
 }
 bajo.eje(0,0)
 for(const [h,r,a,mat] of [[.09,.35,.12,roble],[.33,.098,.52,laton],[.59,.54,.082,roble],[.642,.53,.025,laton],[.78,.106,.26,crema]]){
  bajo.pon(new T.CylinderGeometry(r,r,a,24),mat,-3.16,h,1)
 }
 for(let j=0;j<9;j++)bajo.pon(new T.SphereGeometry(.074,6,4),j%3?crema:ambar,-3.16+.109*Math.cos(j*2.4),.96+.036*Math.sin(j*3.9),1+.109*Math.sin(j*2.4))
 bloque(bajo,-3.16,1,1.08,1.08)
 b(laton,-3.5,1.49,-1.98,.04,.56,.04)
 bajo.pon(new T.CylinderGeometry(.14,.29,.29,16),ambar,-3.5,1.89,-1.98)
 const cartel=grupo();cartel.b(placa('2°   HABITACIONES   ↑','#96fff4','#123238'),3.76,3.18,2.6,2.15,.44,.07)
 for(const x of [2.77,4.75])cartel.b(oscuro,x,3.4,2.6,.028,.4,.028)
 bajo.pon(new T.PlaneGeometry(7.5,11.5).rotateX(pi/2),oscuro,-1.25,3.59,-.25)
 cartel.fin()
 const plantas=modulos(bajo.g,'Recepción · plantas y cartelera')
 for(const z of [-1.21,3.23]){
  plantas.maceta(-4.43,0,z,.53)
  bloque(bajo,-4.43,z,.79,.79)
 }
 plantas.eje(-4.77,.87,pi/2)
 plantas.b(0x694633,0,1.93,0,2.22,1.41,.12)
 for(let i=-2;i<=2;i++)plantas.b(i%2?0xcda160:0xd4c8a4,i*.39,2+.19*Math.sin(i*8),.08,.38,.49,.04,.13*Math.cos(i))
 bajo.eje(-4.77,.87,pi/2)
 b(placa('AVISOS'),0,2.46,.09,1.01,.27,.015)
 plantas.fin()
 bajo.fin()
 // Escalera a la izquierda de recepción. El borde del descanso coincide con el último peldaño.
 const e=escalera.b
 const tramos=34,huella=(inicio-descanso)/tramos,subida=alto/tramos
 for(let i=0;i<tramos;i++){
  const z=inicio-(i+.5)*huella,h=(i+1)*subida
  e(roble,3.75,h/2,z,2.5,h,huella)
  e(vino,3.75,h+.009,z,1.62,.016,huella)
  e(vino,3.75,h-subida/2,z+huella/2,1.62,subida,.009)
  e(laton,3.75,h+.022,z+huella/2,1.73,.023,.03)
  if(i%2===0)e(oscuro,2.54,h+.44,z,.054,.88,.055)
 }
 e(roble,2.54,alto/2+.94,(inicio+descanso)/2,.1,.09,Math.hypot(alto,inicio-descanso),Math.atan2(alto,inicio-descanso))
 // Caja de escalera entre los dos niveles.
 const caja=grupo()
 const medianera=grupo()
 medianera.b(revoque,2.42,4.84,2.82,.15,2.81,5.38)
 medianera.b(revoque,2.42,7.47,1.5,.15,2.49,8)
 medianera.fin()
 caja.b(revoque,4.99,4.84,-1.55,.12,2.84,14.1)
 const fondoEscalera=grupo()
 fondoEscalera.b(revoque,0,4.84,fondo,10,2.84,.14)
 fondoEscalera.fin()
 caja.b(azul,2.42,4.84,-1.92,.15,2.82,8.84)
 caja.b(laton,2.42,5.99,-1.92,.18,.036,8.84)
 caja.b(roble,2.42,6.11,-1.92,.18,.13,8.84)
 caja.b(revoque,0,4.84,5.5,10,2.84,.12)
 caja.b(revoque,3.75,7.5,5.5,2.5,2.5,.12)
 caja.b(revoque,-5,4.84,-1.55,.14,2.84,14.1)
 for(let j=0;j<3;j++){
  const z=inicio-1.3-j*3,h=alto*(inicio-z)/(inicio-descanso)+1.6
  caja.b(roble,4.84,h,z,.14,.53,.29)
  caja.b(ambar,4.73,h,z,.11,.41,.26)
  caja.pon(new T.PlaneGeometry(2,2).rotateY(-pi/2),halo,4.66,h,z)
 }
 caja.fin()
 escalera.fin()
 const rellano=(descanso+fondo)/2
 pasillo.b(madera,0,-.065,rellano,10,.13,descanso-fondo)
 alfombra(pasillo,0,rellano,9.8,1.64)
 pasillo.b(madera,-1.25,-.065,(descanso-2.5)/2,7.5,.13,-2.5-descanso)
 // Pasamanos en el borde del hueco de escalera.
 for(let j=0;j<6;j++)pasillo.b(oscuro,2.44,.43,descanso+j*.74,.052,.86,.052)
 pasillo.b(roble,2.44,.87,(descanso-2.5)/2,.1,.075,-2.5-descanso)
 pasillo.b(laton,2.44,.92,(descanso-2.5)/2,.08,.024,-2.5-descanso)
 luz(pasillo,-2.1,2.21,rellano);pasillo.fin()
 // Habitación 202 y tabiques que se recortan al cruzar el umbral.
 const tabiques=[]
 for(const [x,w] of [[-3,4],[1.75,1.5]]){
  const t=pared(alto,x,-2.5,0,w,()=>true)
  t.b(roble,x<0?1.95:-.7,1.25,0,.12,2.5,.32)
  t.fin();tabiques.push(t.g)
 }
 const puerta=grupo(alto)
 puerta.b(roble,0,2.36,-2.5,2.1,.38,.23)
 puerta.eje(0,-2.5,pi);puerta.b(placa('202','#a3ffff','#132938'),0,2.36,.15,1.13,.32,.06)
 puerta.fin();tabiques.push(puerta.g)
 const costado=pared(alto,2.5,1.5,-pi/2,8,p=>p.x<2.38);costado.fin()
 const r=pieza.b
 r(madera,-1.25,-.06,1.5,7.5,.12,8)
 alfombra(pieza,-.52,1.23,2.25,4.48)
 // El pie de la cama mira al ventanal de Lima. La circulación queda libre.
 r(roble,-2.96,.79,-2.24,2.34,1.58,.2)
 r(oscuro,-2.96,.28,-.55,2.26,.56,3.18)
 r(crema,-2.96,.64,-.55,2.22,.28,3.13);bloque(pieza,-2.96,-.55,2.32,3.2)
 r(azul,-2.96,.79,-.01,2.28,.2,2.1);r(vino,-2.96,.91,.7,2.29,.08,.62)
 for(const x of [-3.49,-2.45])r(crema,x,.92,-1.61,.93,.22,.58,.18)
 r(roble,-1.38,.37,-1.69,.84,.74,.8);bloque(pieza,-1.38,-1.69,.84,.8)
 r(laton,-1.38,1,-1.69,.05,.55,.05);luz(pieza,-1.38,1.39,-1.69)
 r(laton,-2.96,1.98,-2.38,1.64,.68,.05)
 r(azul,-2.96,1.98,-2.34,1.56,.6,.04)
 pieza.pon(new T.CircleGeometry(.21,30),ambar,-2.98,1.99,-2.31)
 for(let i=0;i<12;i++)r(oscuro,-3.68+i*.13,1.79,-2.3,.118,.18+.15*Math.sin(i*7),.02)
 r(roble,1.79,.92,.94,1,.14,3.1);bloque(pieza,1.79,.94,1,3.1)
 for(const z of [-.42,2.3])r(oscuro,1.8,.44,z,.89,.88,.08)
 r(negro,1.97,1.54,.91,.14,1.01,1.63)
 r(cian,1.89,1.54,.91,.03,.84,1.46)
 for(let i=0;i<8;i++)r(azul,1.86,1.22+i*.085,.87,.03,.054,.73+.42*Math.sin(i))
 r(negro,1.48,1.02,.91,.34,.05,.94)
 r(roble,1.92,1.16,3.91,1,2.32,1.73);bloque(pieza,1.92,3.91,1,1.73)
 for(const z of [3.51,4.31]){
  r(oscuro,1.41,1.16,z,.053,2.15,.76)
  r(roble,1.37,1.16,z,.043,2.06,.69)
  r(laton,1.33,1.29,z,.045,.38,.05)
 }
 r(roble,-4.48,.37,-1.69,.76,.74,.8);bloque(pieza,-4.48,-1.69,.76,.8)
 r(laton,-4.48,1,-1.69,.05,.55,.05);luz(pieza,-4.48,1.39,-1.69)
 for(let j=0;j<10;j++)r(laton,-3.99+j*.23,1.24,-2.127,.026,.53,.022)
 for(const x of [-3.87,-2.05])r(laton,x,.945,.7,.03,.018,.622)
 // Desde el exterior el techo termina exactamente en la ventana.
 const interior=grupo(alto)
 interior.pon(new T.PlaneGeometry(10,14.2).rotateX(pi/2),oscuro,0,2.49,-1.48)
 interior.fin()
 // Cuaderno, cámara compacta y herramientas sobre el escritorio existente.
 const equipo=modulos(pieza.g,'202 · mesa de trabajo')
 equipo.b(0x1e2234,1.64,1.12,-.29,.22,.26,.36)
 equipo.eje(1.51,-.29,-pi/2)
 equipo.tubo(0x99958d,0,1.14,0,.13,.032)
 equipo.b(0x131321,0,1.12,.034,.17,.17,.08)
 equipo.b(0x488ba0,0,1.12,.083,.112,.11,.021)
 equipo.eje(0,0)
 equipo.b(0xe9ceaa,1.54,1.013,1.77,.34,.04,.46)
 equipo.b(0x843b36,1.54,1.036,1.77,.32,.014,.43)
 for(let j=0;j<3;j++){
  equipo.b(0xa3968a,1.49+j*.083,1.017,2.22,.026,.022,.31)
  equipo.b(0x912733,1.49+j*.083,1.019,2.31,.049,.045,.13)
 }
 equipo.tubo(0x483b43,2,1.07,1.98,.21,.15)
 for(let j=0;j<3;j++)equipo.tubo(0xc99773,2,1.16+j*.034,1.98,.2,.023)
 equipo.fin()
 pieza.fin()
 // El eje local +X apunta a la escalera y +Z a Lima.
 function altura(a,b,y){
  const x=puertaSur-b,z=-a-origen
  if(y===alto&&z>5.15)return enUmbral(b,-a)?alto:null
  if(x< -4.65||x>4.65||z>5.15||z<fondo+.35)return null
  if(x>=2.5&&z>=descanso&&z<=inicio){
   const h=(inicio-z)*alto/(inicio-descanso)
   return x>=2.8&&Math.abs(y-h)<.18?h:null
  }
  const h=y>alto/2?alto:0
  if(Math.abs(y-h)>.18)return null
  if(!h&&(z< -2.85||(x>2.18&&z<inicio)))return null
  if(h&&(x>2.16&&z>descanso||Math.abs(z+2.5)<.4&&Math.abs(x)>.66))return null
  if(obstaculos.some(([a,u,v,w,d])=>a===h&&Math.abs(x-u)<w&&Math.abs(z-v)<d))return null
  return h
 }
 function mostrar(cam,a,y,b){
  const p=root.worldToLocal(cam.position.clone()),arriba=y>alto-.18,dormitorio=arriba&&-a-origen> -2.5
  escalera.g.visible=!(y===0&&puertaSur-b<2.5&&p.x>2.5&&p.z<2.55)
  cartel.g.visible=-a-origen>2.6&&y===0
  bajo.g.visible=true;pieza.g.visible=arriba;pasillo.g.visible=y>1.6
  techo.g.visible=-a<=frente;interior.g.visible=-a>frente&&p.z>5.5
  fondoEscalera.g.visible=p.z>fondo
  caja.g.visible=p.x<4.87&&p.z<5.4&&!dormitorio
  medianera.g.visible=p.x>2.5&&y>0&&puertaSur-b>2.5
  for(const [g,ver] of paredes)g.visible=ver(p)
  for(const g of tabiques)g.visible=arriba?((p.z> -2.5)===dormitorio):y>1.6&&p.x>2.5
  costado.g.visible=y>1.6&&p.x<2.38
 }
 function desdeLima(){
  bajo.g.visible=pieza.g.visible=escalera.g.visible=interior.g.visible=true
  techo.g.visible=caja.g.visible=fondoEscalera.g.visible=medianera.g.visible=false
  cartel.g.visible=pasillo.g.visible=false
  // El frente de recepción se recorta para ver el mostrador desde la calle.
  for(const [g,ver] of paredes)g.visible=ver({x:0,z:8})
 }
 return {root,altura,mostrar,desdeLima}
}
