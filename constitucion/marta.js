import * as T from 'three'
import {taller,dibujo} from './solid.js'
import {luces} from './noche.js'
import {lote} from './modulos.js'
import {surMateriales} from './sur-materiales.js'
import {alto,planta,entrepiso,frente,puertaSur,ventana,paso,izquierda,derecha,borde,alturaSur} from './sur-plano.js'
export {puertaSur,alturaSur}

const pi=Math.PI
export function hotelSur({g,x,z},solids){
 g.name='Hotel Sur'
 const {mat,hierro,bronce,oro,marfil,piedra,sombra,madera,azul,vino,tinta,esmalte,friso,persiana,cortina,vidrio,pavés,letrero,reservas}=surMateriales()
 function sector(nombre){
  const grupo=new T.Group();grupo.name=nombre;g.add(grupo)
  return {grupo,...taller(grupo)}
 }
 const casa=sector('Hotel Sur · fachada'),segundo=sector('202 · ventanal'),balcon=sector('202 · balcón')
 const rebote=luces(casa.grupo),plantas=lote(casa.grupo,'Sur · jardinería')
 const {b,pon}=casa
 const perfil=mat(0x573738),bisel=mat(0xe9b089),gris=mat(0x443a42)
 // Paños macizos entre aberturas. Los interiores se ven por los vanos reales.
 function muro(t,y,h,vanos,m){
  let desde=-7.5
  for(const [u,w] of [...vanos,[7.5,0]]){
   const hasta=u-w/2
   if(hasta>desde)t.b(m,(desde+hasta)/2,y+h/2,frente-.105,hasta-desde,h,.21)
   desde=u+w/2
  }
 }
 function paño(t,nivel,w,h,index,abierto=false){
  const b=(m,x,y,...a)=>t.b(m,x,nivel+y,...a)
  const pon=(g,m,x,y,z)=>t.pon(g,m,x,nivel+y,z)
  for(const s of [-1,1]){
   b(hierro,s*(w/2-.035),h/2,0,.07,h,.13)
   b(bronce,s*(w/2-.065),h/2,.066,.014,h,.018)
  }
  for(const y of [.035,h-.035])b(hierro,0,y,0,w,.07,.14)
  if(abierto)return
  const tela=new T.PlaneGeometry(w+.03,h,40,1),p=tela.attributes.position
  for(let j=0;j<p.count;j++)p.setZ(j,.035*Math.cos(j%41*pi/2))
  pon(tela,cortina[index%3],0,h/2,-.16)
  // Los veladores quedan entre la tela y el vidrio.
  if(index!==3&&w>1.2){
   const u=w*.13
   b(bronce,u,.75,-.057,.024,.36,.02)
   pon(new T.CylinderGeometry(.096,.175,.24,14).scale(1,1,.32),oro,u,1.01,-.052)
   pon(new T.CylinderGeometry(.093,.159,.21,14).scale(1,1,.32),marfil,u,1.01,-.036)
  }
  pon(new T.PlaneGeometry(w,h),vidrio,0,h/2,.024)
  if(w>1.2)b(hierro,0,h/2,.05,.048,h,.065)
  const baja=[.65,.91,.72,1.98,.58,.83][index%6]
  b(persiana,0,h-baja/2,.09,w,baja,.055)
  b(tinta,0,h-baja,.09,w,.048,.08)
  b(bronce,0,h-baja+.021,.137,w,.017,.018)
 }
 function ventanas(t,n,y){
  const altoV=2.24,ancho=3.14
  const rectas=[[-4.56,1.62],[-2.14,1.62],[.98,1.79]]
  muro(t,y,altoV,[...rectas,[ventana,ancho]],piedra)
  t.b(sombra,0,y+2.51,7,15,.56,.2)
  rectas.forEach(([u,w],i)=>{
   t.eje(u,frente)
   paño(t,y,w,altoV,[2,0,1,0,3,2,1,0,0][n*3+i])
  })
  // Ventana saliente de tres caras. En el segundo las hojas centrales
  // quedan recogidas junto a los laterales y la guía enrasada con el piso.
  const fijo=(ancho-paso)/2,vuelo=.36
  for(const s of [-1,0,1]){
   t.eje(ventana+s*(paso+fijo)/2,frente+vuelo*(s?.5:1),s*Math.atan2(vuelo,fijo))
   const w=s?Math.hypot(fijo,vuelo):paso
   paño(t,y,w,altoV,n===0?1:0,n===1&&!s)
   t.b(hierro,0,y+2.32,0,w,.16,.15)
  }
  t.eje(0,0)
  for(const [u,w] of [...rectas,[ventana,paso]]){
   if(n===1&&(u===ventana||u===-2.14))continue
   rebote.foco(u+w*.13,y+1.01,u===ventana?7.69:7.29,1.52,1.97,0xff920c,.82,0)
  }
  t.b(sombra,ventana,y+2.46,7.13,ancho,.22,.65)
  if(n===1)for(const s of [-1,1]){
   const u=ventana+s*(paso/2+.11)
   t.b(vino,u,y+1.12,7.03,.28,2.23,.23)
   t.b(oro,u,y+1,7.04,.29,.05,.25)
   t.pon(new T.PlaneGeometry(.68,2.15),vidrio,ventana+s*1.21,y+1.1,7.46)
   t.b(bronce,u-s*.037,y+1,7.54,.035,.33,.05)
  }
 }
 // El canto, las tres barras y la superficie comparten la curva del plano.
 const centros=[izquierda+1.36,derecha-1.36]
 const curva=[[izquierda,frente]]
 for(const lado of [0,1])for(let i=0;i<=12;i++){
  const u=centros[lado]+1.36*Math.sin((i/12-1+lado)*pi/2)
  curva.push([u,borde(u)])
 }
 curva.push([derecha,frente])
 function vuelo(t,y,techo=false){
  const {b,eje,pon}=t
  function losa(m,h,espesor,ancho){
   const geo=new T.BoxGeometry(1,espesor,1,curva.length-3,1,1)
   const p=geo.attributes.position
   for(let j=0;j<p.count;j++){
    const [u,v]=curva[1+Math.round((p.getX(j)+.5)*(curva.length-3))]
    p.setXYZ(j,u,p.getY(j),p.getZ(j)>0?v+ancho:6.95)
   }
   if(m===friso){
    const uv=geo.attributes.uv
    for(let j=0;j<p.count;j++)uv.setX(j,p.getX(j)/2.4)
   }
   pon(geo,m,0,y+h,0)
  }
  losa(friso,-.195,.35,0)
  losa(perfil,-.354,.055,.015)
  losa(bisel,-.325,.023,.02)
  losa(tinta,-.065,.048,.019)
  losa(bisel,-.034,.024,.024)
  losa(gris,-.012,.024,0)
  for(let j=0;j<4;j++){
   const v=7.39+j*.49,resto=Math.max(0,v-7.8)
   const w=centros[1]-centros[0]+2*Math.sqrt(1.36**2-resto**2)
   b(tinta,3.25,y+.003,v,w-.015,.004,.011)
  }
  for(let u=-.57;u<7.2;u+=.49){
   const fin=borde(u)-.04
   b(tinta,u,y+.003,(fin+frente)/2,.011,.004,fin-frente)
  }
  b(friso,-3.25,y-.17,7.47,4.94,.34,.91)
  b(bisel,-3.25,y-.036,7.93,4.94,.04,.05)
  b(perfil,-3.25,y-.315,7.93,4.94,.05,.05)
  if(!techo){
   for(const puntos of [curva,[[-5.7,7.12],[-5.7,7.89],[izquierda,7.89]]]){
    for(let j=1;j<puntos.length;j++){
     const [a,c]=puntos[j-1],[u,v]=puntos[j],l=Math.hypot(u-a,v-c)
     eje((u+a)/2,(v+c)/2,-Math.atan2(v-c,u-a))
     for(const h of [.18,.51,.86]){
      b(hierro,0,y+h,0,l+.012,.058,.063)
      b(bronce,0,y+h+.032,0,l+.012,.01,.052)
     }
     const pasos=Math.ceil(l/.85)
     if(l>.5||j%4===0)for(let k=0;k<pasos;k++)b(hierro,l*(k/pasos-.5),y+.43,0,.049,.86,.049)
    }
   }
   eje(0,0)
  }
  if(y>planta){
   pon(new T.CylinderGeometry(.23,.23,.04,20),bronce,4.26,y-.39,8.44)
   pon(new T.CylinderGeometry(.18,.18,.04,20),marfil,4.26,y-.412,8.44)
   rebote.foco(4.26,y-.48,8.5,2.7,1.5,0xff8822,.86,0)
   rebote.foco(4.26,y-entrepiso+.016,8.32,3.7,2,0xff9d46,.65)
  }
 }
 for(let n=0;n<3;n++){
  const y=planta+n*entrepiso
  ventanas(n===1?segundo:casa,n,y)
  // En las medianeras las cortinas son opacas en ambas direcciones.
  for(const lado of [-1,1]){
   casa.eje(lado*7.51,0,lado*pi/2)
   for(let j=-2;j<=2;j++) {
    const u=2.72*j
    b(perfil,u,y+1.08,.036,1.47,2.12,.08)
    b(cortina[(j+n+4)%3],u,y+1.08,.09,1.29,1.98,.04)
    pon(new T.PlaneGeometry(1.31,2),vidrio,u,y+1.08,.12)
    b(hierro,u,y+1.08,.14,.045,2,.045)
    b(persiana,u,y+1.7,.16,1.39,.79,.066)
    b(piedra,u,y+.07,.15,1.6,.11,.36)
   }
   casa.eje(0,0)
  }
  vuelo(n===1?balcon:casa,y)
 }
 vuelo(casa,alto+2*entrepiso,true)
 // Medianeras, remate y caja luminosa de la escalera.
 for(const s of [-1,1]){
  b(sombra,7.39*s,alturaSur/2,-.14,.22,alturaSur,14.45)
  for(let j=0;j<4;j++)b(perfil,7.51*s,planta+j*entrepiso-.23,-.12,.08,.14,14.6)
 }
 b(sombra,0,alturaSur/2,-7.3,15,alturaSur,.22)
 b(gris,0,alturaSur-.37,0,14.8,.18,14.3)
 b(friso,0,alturaSur-.18,7,15,.4,.21)
 b(bisel,0,alturaSur,7,15,.065,.27)
 b(tinta,-6.45,5.94,7.17,1.04,10.39,.24)
 b(pavés,-6.45,5.94,7.31,.84,10.18,.05)
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const u=-6.45+s*(.49+i*.12)
  b(perfil,u,6.12,7.23,.124,12.19,.29)
  b(piedra,u,6.12,7.39,.088,12.19,.053)
 }
 for(let i=0;i<4;i++){
  b(perfil,-.99+i*.128,7.83,7.18,.1,8.28,.18)
  b(piedra,-.97+i*.128,7.83,7.28,.079,8.28,.042)
 }
 // Bajante de cobre, acoples y soportes.
 for(const [u,h,l] of [[-1.94,2.99,1.16],[-1.48,7.54,8.02]]){
  pon(new T.CylinderGeometry(.056,.056,l,12),perfil,u,h,7.42)
  b(bisel,u-.021,h,7.474,.012,l,.009)
  for(let j=0;j<l;j+=1.25)pon(new T.CylinderGeometry(.081,.081,.072,12),bronce,u,h-l/2+j+.07,7.42)
 }
 b(bronce,-1.71,3.56,7.42,.53,.118,.115)
 rebote.foco(-6.45,5.5,7.44,1.44,13,0xff9500,.64,0)
 const techo=alturaSur-.28
 pon(new T.CylinderGeometry(.79,.79,1.47,32),sombra,-2.85,techo+.74,4.4)
 for(const h of [.12,.61,1.38])pon(new T.CylinderGeometry(.81,.81,.057,32),hierro,-2.85,techo+h,4.4)
 pon(new T.ConeGeometry(.84,.32,32),gris,-2.85,techo+1.63,4.4)
 b(hierro,.14,techo+.95,5,.042,1.9,.042)
 b(hierro,.14,techo+1.75,5,1.96,.04,.04,0,.18)
 for(let j=-3;j<=3;j++)b(gris,.14+j*.27,techo+1.75+j*.05,5,.026,.026,.97-.12*j)
 plantas.maceta(3.44,planta,8.61,.38)
 b(oro,2.52,planta+.71,9.2,.64,.41,.046)
 b(mat(0xffdfbd),2.52,planta+.76,9.23,.64,.36,.03)
 b(vino,2.52,planta+.62,9.25,.64,.034,.013)
 plantas.maceta(3.42,11,8.45,.27)
 for(let j=-6;j<=6;j++){
  const u=3.42+j*.068
  plantas.hoja(j%2?0x697227:0x94a039,u,11.1,8.66,.14,.45+.24*Math.cos(j*3),.11,j*.11)
 }
 b(hierro,3.42,11.48,8.45,.02,.41,.02)
 plantas.fin()
 // Recepción de planta baja.
 const vidrieras=[[-4.54,1.56],[-.72,1.8],[puertaSur,3.24],[6.47,1.27]]
 muro(casa,0,2.51,vidrieras,esmalte)
 b(esmalte,0,2.81,7,15,.6,.2)
 b(friso,0,3.24,7,15,.42,.23)
 for(const [u,w] of vidrieras){
  const acceso=u===puertaSur
  for(const s of [-1,1]){
   b(hierro,u+s*w/2,1.25,7.1,.088,2.53,.21)
   b(oro,u+s*w/2,1.25,7.22,.02,2.51,.028)
  }
  if(acceso){
   for(const s of [-1,1]){
    casa.eje(u+s*1.41,6.54,s*.31)
    pon(new T.PlaneGeometry(1.24,2.48).rotateY(pi/2),vidrio,0,1.25,0)
    for(const h of [.1,2.32])b(bronce,0,h,0,.089,.17,1.26)
    for(const z of [-.61,.61])b(madera,0,1.22,z,.1,2.45,.09)
    b(oro,-s*.089,1.11,-.47,.048,.63,.045)
   }
   casa.eje(0,0)
  }else{
   b(esmalte,u,.38,7,w,.76,.21)
   pon(new T.PlaneGeometry(w,1.78),vidrio,u,1.61,7.1)
   for(const h of [.76,2.23,2.49])b(hierro,u,h,7.12,w+.1,.069,.18)
   for(const s of [-1,1])b(hierro,u+s*w*.31,1.61,7.12,.045,1.78,.085)
   if(u< -3)b(cortina[0],u,1.56,6.71,w+.38,2,.08)
   b(bronce,u,.79,7.17,w+.12,.023,.16)
  }
  rebote.foco(u,1.55,7.24,w*1.2,2.9,0xff8b26,.47,0)
 }
 b(hierro,4.63,1.52,7.18,.82,1.19,.21)
 b(bronce,4.63,1.52,7.29,.77,1.11,.035)
 b(reservas,4.63,1.52,7.32,.69,1.03,.05)
 pon(new T.SphereGeometry(.123,16,8),hierro,4.64,2.39,7.32)
 b(marfil,4.64,2.49,7.28,.32,.114,.29)
 // Marquesina redondeada con plafón retroiluminado y filetes de latón.
 casa.eje(0,.48)
 for(const [y,h,m,r] of [[2.63,.08,bronce,.86],[2.68,.034,oro,.89],[3.02,.67,azul,.88],[3.35,.033,oro,.9],[3.4,.069,bronce,.88]]){
  b(m,puertaSur,y,7.99,5.16,h,r*2)
  for(const s of [-1,1])pon(new T.CylinderGeometry(r,r,h,32),m,puertaSur+2.58*s,y,7.99)
 }
 b(azul,puertaSur,2.94,7.02,5.16,.63,.83)
 b(letrero,puertaSur,3.03,8.89,5.08,.718,.046)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)b(bronce,puertaSur+s*(2.58+j*.051),3.02,8.87,.023,.624,.025)
  pon(new T.CylinderGeometry(.15,.15,.04,18),marfil,puertaSur+s*2.96,2.57,8.04)
 }
 b(marfil,puertaSur,2.584,7.99,5.09,.04,1.36)
 for(let j=-5;j<=5;j++)b(bronce,puertaSur+j*.5,2.556,8,.035,.03,1.43)
 for(const v of [7.32,8,8.66])b(bronce,puertaSur,2.551,v,5.12,.035,.039)
 casa.eje(0,0)
 rebote.foco(puertaSur,2.54,9.42,6.4,.72,0xff9228,.86,0)
 rebote.foco(puertaSur,1.62,7.41,3.9,3.48,0xff962f,.49,0)
 for(const u of [-.53,6.43]){
  pon(new T.CylinderGeometry(.123,.263,.32,20),oro,u,1.68,6.55)
  b(bronce,u,1.19,6.55,.034,.71,.034)
  b(madera,u,.83,6.55,.38,.066,.32)
  rebote.foco(u,1.64,7.23,1.7,2,0xffb12a,.92,0)
 }
 const proy=sector('HAY LUGAR')
 proy.grupo.position.set(-2.59,.024,8.39);proy.grupo.scale.setScalar(.69)
 const holo=proyector(proy.b,proy.pon,0,0,{hierro,laton:bronce,azul})
 solids.push({x:x-8.39,z:z-2.59,w:.6,d:.6})
 proy.fin()
 for(const u of [-6.44,-4.54,-2.59,-.72,1.3,2.2,3.04,6.47]){
  const tono=u===-2.59?0x11eaff:0xff9732
  rebote.foco(u,.026,8.82,1.81,4.4,tono,.8)
  for(let j=0;j<19;j++)rebote.foco(u+.29*Math.sin(j*17),.028,7.31+j*.17,.62+.37*Math.cos(j*5),.108,tono,.88)
 }
 rebote.fin();casa.fin();segundo.fin();balcon.fin()
 return {
  animar:time=>{holo.opacity=.92+.055*Math.sin(time*3)},
  mostrar(dentro,cam,jugadorX){
   const afuera=x-jugadorX>frente,desdeFuera=x-cam.x>frente
   casa.grupo.visible=!dentro||(afuera&&desdeFuera&&cam.y<alto+2.41)
   segundo.grupo.visible=!dentro||desdeFuera===afuera
  }
 }
}
function proyector(b,pon,x,z,{hierro,laton,azul}){
 const cian=new T.MeshBasicMaterial({color:0x5dffff})
 for(const [r,h,m] of [[.43,.08,hierro],[.39,.15,laton],[.35,.18,azul],[.29,.2,cian]])
  pon(new T.CylinderGeometry(r,r+.01,.06,24),m,x,h,z)
 const holo=dibujo(384,576,c=>{
  const cono=c.createLinearGradient(0,296,0,576)
  cono.addColorStop(0,'#00bcb400');cono.addColorStop(1,'#19ffee99')
  c.fillStyle=cono;c.beginPath();c.moveTo(19,301);c.lineTo(364,301);c.lineTo(233,576);c.lineTo(149,576);c.fill()
  c.fillStyle='#00d6d22d';c.fillRect(12,26,360,326)
  c.fillStyle='#73ffff36'
  for(let y=25;y<352;y+=6)c.fillRect(12,y,360,2)
  c.shadowColor='#00ffff';c.shadowBlur=18;c.strokeStyle='#aaffff';c.lineWidth=8
  c.beginPath();c.arc(192,140,92,0,2*pi);c.stroke()
  c.fillStyle='#edffff';c.textAlign='center';c.font='bold 74px sans-serif'
  c.fillText('HAY LUGAR',192,330,335)
  c.translate(192,140)
  for(let i=0;i<4;i++){
   c.fillStyle=i===2?'#ff2920':'#eaffff';c.beginPath()
   c.moveTo(-12,0);c.lineTo(0,-128);c.lineTo(12,0);c.lineTo(0,16);c.fill()
   c.rotate(pi/2)
  }
  c.shadowBlur=0;c.fillStyle='#ef3923'
  c.beginPath();c.moveTo(0,-14);c.lineTo(17,11);c.lineTo(0,132);c.lineTo(-17,11);c.fill()
 })
 holo.transparent=true;holo.depthWrite=false;holo.side=T.DoubleSide
 pon(new T.PlaneGeometry(2.55,3.83),holo,x,2.1,z)
 const luz=new T.MeshBasicMaterial({color:0x04fffa,transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false})
 pon(new T.CylinderGeometry(.89,.22,1.43,16,1,true),luz,x,.92,z)
 pon(new T.CircleGeometry(.69,24).rotateX(-pi/2),luz,x,.021,z)
 return holo
}
