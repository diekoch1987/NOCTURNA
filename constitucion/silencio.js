import * as T from 'three'
import {GLTFLoader} from 'loader'
import {taller,placa,dibujo} from './solid.js'
import {biblioteca,vidrieras} from './materiales.js'

// Frente sobre Lima. La habitación superior derecha mira a la terraza de Solid Pizza.
export async function silencio(lote){
 const {g}=lote,{b,pon,fin}=taller(g)
 const {revoque,ladrillo,azulejo}=biblioteca()
 const m=color=>new T.MeshBasicMaterial({color})
 const hierro=m(0x191320),bronce=m(0xb16e47),vino=m(0x561328),rojo=m(0xff203e),luz=m(0xffda92),sombra=m(0x281628)
 b(ladrillo,0,5,-2,15,10,11)
 b(azulejo,0,2,5.5,15,4,4)
 b(revoque,0,5.5,5.5,15,3,4)
 b(revoque,-2.4,8.5,5.5,10.2,3,4)
 b(revoque,7.2,8.5,5.5,.6,3,4)
 for(const h of [3.92,7.04,9.95]){
  b(hierro,0,h,0,15.24,.19,15.4)
  b(bronce,0,h+.07,7.71,15.25,.038,.04)
 }
 for(const x of [-7.26,-2.36,2.36,7.26]){
  b(ladrillo,x,5,7.6,.4,10,.24)
  for(const y of [.3,3.77,7,9.84])b(hierro,x,y,7.65,.58,.26,.36)
  b(bronce,x,2,7.73,.05,3.3,.04)
 }
 // Rejas, persianas y ventanas de las habitaciones contiguas
 const vidrio=await vidrieras()
 const ventana=vidrio(3),tenue=ventana.clone()
 tenue.color.set(0xd79f88)
 revoque.color.set(0xb73660)
 azulejo.color.set(0xeab0ae)
 // Cornisa y balaustrada de la azotea.
 for(let i=0;i<39;i++)b(hierro,-7.22+i*.38,10.39,7.54,.106,.72,.126)
 b(vino,0,10.76,7.54,15.38,.14,.32)
 b(bronce,0,10.82,7.56,15.4,.046,.34)
 for(const x of [-4.8,0,4.8])for(const y of [5.52,8.52]){
  if((y<6&&x===0)||(y>6&&x===4.8))continue
  b(hierro,x,y,7.55,3.12,2.23,.14)
  b(x<0||y<6?ventana:tenue,x,y,7.64,3.5,2.45,.06)
  b(bronce,x,y+1.24,7.68,3.68,.08,.26)
  b(hierro,x,y-1.09,7.75,3.46,.14,.58)
  for(let i=-7;i<=7;i++)b(hierro,x+i*.215,y-.66,7.99,.032,.85,.032)
  b(bronce,x,y-.23,7.99,3.21,.05,.05)
 }
 // Recepción y entrada
 for(const x of [-4.8,4.8]){
  b(hierro,x,1.86,7.54,3.8,2.55,.12)
  b(tenue,x,1.86,7.63,3.72,2.5,.06)
  for(let i=-8;i<=8;i++)b(hierro,x+i*.21,1.86,7.71,.035,2.38,.05)
  b(rojo,x,3.19,7.65,3.8,.036,.03)
 }
 b(placa('24   H S','#ff926a','#29111a'),-4.8,1.96,7.78,1.47,.47,.1)
 b(placa('‹   ENTRADA','#ffddaf','#29111a'),4.8,1.96,7.78,2.12,.4,.1)
 b(hierro,0,1.57,7.54,3.8,3.14,.18)
 for(const s of [-1,1]){
  b(vino,s*.64,1.37,7.65,1.22,2.74,.08)
  b(sombra,s*.64,1.57,7.7,1.03,1.99,.05)
  b(bronce,s*.14,1.27,7.75,.045,.68,.06)
  b(luz,s*1.63,1.7,7.68,.078,1.95,.08)
 }
 b(vino,0,3.19,8.32,4.3,.63,1.85)
 b(placa('H O T E L    S I L E N C I O','#ffdba5','#331120'),0,3.22,9.26,4.1,.46,.05)
 b(rojo,0,2.89,9.25,4.3,.05,.06)
 for(let i=-3;i<=3;i++)b(luz,i*.54,2.86,8.85,.09,.05,.09)
 // Habitación en profundidad, con cortinas recogidas y luz de velador
 const pared=dibujo(256,192,(ctx,w,h)=>{
  const grad=ctx.createRadialGradient(191,107,2,191,107,169)
  grad.addColorStop(0,'#ffe69d');grad.addColorStop(.45,'#b95539');grad.addColorStop(1,'#512039')
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#41112722';for(let i=0;i<w;i+=10)ctx.fillRect(i,0,2,h)
 })
 const interior=(material,x,y,...args)=>b(material,x+4.8,y+3,...args)
 interior(pared,0,5.5,3.54,4.2,3,.04)
 interior(vino,-.61,4.74,3.73,2.34,1.35,.19)
 interior(sombra,-.61,4.3,4.95,2.24,.53,2.52)
 interior(m(0xe39b82),-.61,4.62,4.95,2.24,.18,2.52)
 interior(vino,-.61,4.72,5.77,2.25,.1,.8)
 for(const x of [-1.14,-.1])interior(luz,x,4.86,4.22,.85,.22,.58,.23)
 interior(hierro,1.14,4.42,4.27,.84,.84,.8)
 interior(bronce,1.14,5.12,4.27,.055,.6,.055)
 interior(luz,1.14,5.53,4.27,.58,.42,.5)
 for(const s of [-1,1]){
  for(let i=0;i<6;i++)interior(i%2?vino:sombra,s*(2.02-i*.09),5.52,7.25+i%2*.09,.11,2.86,.12)
  interior(bronce,s*2.05,5.5,7.56,.06,3,.08)
 }
 interior(hierro,0,6.69,7.55,4.2,.075,.12)
 interior(vino,0,6.85,7.56,4.2,.24,.13)
 interior(rojo,0,6.98,7.65,4.22,.042,.06)
 const halo=dibujo(128,128,c=>{
  const luz=c.createRadialGradient(64,64,0,64,64,63)
  luz.addColorStop(0,'#ff164e99');luz.addColorStop(1,'#ff164e00')
  c.fillStyle=luz;c.fillRect(0,0,128,128)
 })
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 pon(new T.PlaneGeometry(7,4.2),halo,0,5.5,7.72)
 pon(new T.PlaneGeometry(7,7).rotateX(-Math.PI/2),halo,0,.035,9)
 fin()
 const glb=await new GLTFLoader().loadAsync(new URL('../recursos/carteles/silencio.glb',import.meta.url).href)
 const logo=glb.scene.getObjectByProperty('isMesh',true)
 logo.geometry.center()
 logo.material=new T.MeshBasicMaterial({map:logo.material.map,color:new T.Color(2,2,2)})
 logo.scale.setScalar(4.6);logo.position.set(0,5.5,7.98);g.add(logo)
}
