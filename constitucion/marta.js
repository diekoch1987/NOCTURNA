import * as T from 'three'
import {taller,dibujo} from './solid.js'

const pi=Math.PI
const color=c=>new T.MeshBasicMaterial({color:c})
const hierro=color(0x151822),laton=color(0xb47535),oro=color(0xffb747),marfil=color(0xffedb2)
const cobre=color(0x704233),piedra=color(0x96755e),azul=color(0x112135),muro=color(0x485250)
// Atlas en alzado. El frente útil mide 15 m y la puerta está a 4 m del eje.
const escala=15/1366, X=u=>(u-701)*escala, Y=v=>(1088-v)*escala
export const puertaSur=X(337)
export const alturaSur=Y(10)

export async function hotelSur({g,x,z},solids){
 const mapa=await new T.TextureLoader().loadAsync(new URL('../recursos/carteles/hotel-sur.png',import.meta.url).href)
 mapa.colorSpace=T.SRGBColorSpace
 mapa.anisotropy=4
 const arte=new T.MeshBasicMaterial({map:mapa,fog:false})
 g.name='Hotel Sur'
 const {b,pon,fin}=taller(g)
 // Las caras usan la misma proyección, incluidas las superficies inclinadas.
 function panel(u,v,r,s,frente,fondo=frente){
  const geo=new T.PlaneGeometry(1,1),{position,uv}=geo.attributes
  for(let i=0;i<4;i++){
   const a=i%2?r:u,h=i<2?v:s
   position.setXYZ(i,X(a),Y(h),i<2?frente:fondo)
   uv.setXY(i,a/mapa.image.width,1-h/mapa.image.height)
  }
  pon(geo,arte,0,0,0)
 }
 function relieve(u,v,r,s,d,m=piedra,base=7.48){
  b(m,X((u+r)/2),Y((v+s)/2),base+d/2,(r-u)*escala,(s-v)*escala,d)
  panel(u,v,r,s,base+d+.004)
 }
 // Volúmenes retranqueados del último piso y cubierta de chapa.
 b(muro,0,Y(208)/2,-.64,15,Y(208),13.72)
 b(muro,0,(Y(208)+Y(54))/2,-.2,12,Y(54)-Y(208),13.18)
 panel(155,53,1247,210,6.5)
 relieve(132,49,1272,75,.32,piedra,6.49)
 b(azul,0,Y(48),-.13,12.57,.11,13.92)
 panel(133,14,1270,49,6.39,6.83)
 b(azul,0,Y(33),-.5,11.78,.33,12.1)
 b(hierro,5.5,Y(22),3,.28,.41,.31)
 b(piedra,5.5,Y(8),3,.37,.065,.38)
 for(let i=-12;i<=12;i++)b(azul,i*.48,Y(31),6.61,.023,.029,.58,.72)
 // Planta baja. Huecos independientes para el acceso y el salón de recepción.
 b(muro,0,(Y(208)+Y(751))/2,6.85,15,Y(208)-Y(751),1.26)
 panel(18,208,1384,751,7.49)
 for(const [u,r,v] of [[18,181,751],[497,691,751],[1247,1384,751],[181,497,751],[691,1247,1005]]){
  const s=u===181?824:1088
  b(muro,X((u+r)/2),(Y(v)+Y(s))/2,6.85,(r-u)*escala,Y(v)-Y(s),1.26)
  panel(u,v,r,s,7.49)
 }
 panel(181,824,497,1088,6.24)
 panel(691,751,1247,1005,7.13)
 const puerta=X(339)
 b(cobre,puerta,Y(824),6.86,3.48,.055,1.28)
 b(laton,puerta,.014,6.87,3.5,.028,1.32)
 pon(new T.PlaneGeometry(3.45,1.28).rotateX(-pi/2),sueloEntrada(),puerta,.031,6.87)
 for(const lado of [-1,1]){
  const u=puerta+lado*1.69
  b(cobre,u,1.45,6.87,.1,2.89,1.25)
  for(const h of [.27,1.18,2.64])b(laton,u-lado*.055,h,6.88,.016,.045,1.2)
  for(const v of [6.42,7.31])b(laton,u-lado*.063,1.47,v,.05,2.88,.034)
  for(const h of [.68,1.91])b(azul,u-lado*.058,h,6.87,.025,h<1?.73:1.21,.72)
  b(oro,u-lado*.084,1.27,7.22,.055,.38,.05)
 }
 relieve(133,820,179,1085,.1)
 relieve(500,823,543,1085,.1)
 relieve(506,901,535,965,.17,hierro)
 relieve(558,833,634,1086,.44,hierro)
 for(const u of [687,1250])b(hierro,X(u),Y(878),7.33,.092,2.83,.42)
 b(piedra,X(969),Y(1007),7.34,6.3,.075,.62)
 for(const u of [786,1135])b(cobre,X(u),Y(879),7.15,.044,2.78,.04)
 // Toldo de lona con borde festoneado y soportes.
 panel(641,674,1267,735,7.51,8.56)
 b(hierro,X(954),Y(735),8.52,6.9,.057,.065)
 for(const u of [650,1254])b(laton,X(u),Y(743),8.01,.045,.045,1.09,.22)
 const lona=color(0x384732)
 for(let j=0;j<29;j++){
  const geo=new T.CircleGeometry(.119,10,pi,pi)
  pon(geo,j%2?oro:lona,X(653+j*21.55),Y(734),8.57)
 }
 // Dos balcones particulares, balcón corrido y terraza.
 for(const [u,r,v,s,d] of [[193,571,570,638,.66],[839,1216,570,655,.66],[150,1250,388,467,.71],[24,1380,174,229,.51]]){
  const w=(r-u)*escala,centro=X((u+r)/2),base=v===174?6.45:7.48
  const f=7.48+d
  b(piedra,centro,Y(s)+.078,(f+base)/2,w,.156,f-base)
  panel(u,s-15,r,s,f+.006)
  b(hierro,centro,Y(v),f,w,.041,.046)
  for(const a of [-1,1]){
   const borde=centro+a*(w/2-.033)
   b(hierro,borde,Y(v),(base+f)/2,.052,.05,f-base)
   for(let k=0;k<=4;k++)b(hierro,borde,Y((v+s)/2),base+k*(f-base)/4,.035,(s-v)*escala,.035)
  }
  // Un barrote cada dos módulos permite ver los postigos al mirar en diagonal.
  const n=Math.round(w/.51)
  for(let i=0;i<=n;i++)b(hierro,centro+w*(i/n-.5),Y((s+v-12)/2),f,.026,(s-v-12)*escala,.032)
 }

 // Recortar el cielo en los extremos de la terraza.
 for(const [u,r,v] of [[25,63,140],[63,103,157],[103,155,128],[1247,1306,128],[1306,1339,151],[1339,1379,140]])
  panel(u,v,r,208,7.55)
 relieve(6,205,1396,233,.56)
 relieve(80,534,164,593,.37,hierro)
 relieve(1278,683,1356,741,.38,hierro)
 relieve(1041,573,1142,627,.69,cobre)
 for(const [u,v,r,s] of [[396,552,492,619],[637,366,774,437],[1160,365,1315,446],[72,363,206,450],[637,139,777,199]]){
  // Jardineras: maceta en relieve y flores del atlas por delante de la baranda.
  const f=v<200?8.05:8.28
  b(cobre,X((u+r)/2),Y(s)+.10,f-.16,(r-u)*escala*.84,.19,.3)
  panel(u,v,r,s,f)
 }
 // Marquesina con frente curvo y plafón luminoso.
 const marquesina=X(337)
 b(azul,marquesina,Y(690),8.08,6.04,.86,1.22)
 for(const a of [-1,1]){
  pon(new T.CylinderGeometry(.52,.52,.84,24),azul,marquesina+a*2.54,Y(689),8.23)
  for(const v of [653,711])pon(new T.CylinderGeometry(.54,.54,.062,24),laton,marquesina+a*2.54,Y(v),8.23)
  b(laton,marquesina+a*2.2,Y(766),7.83,.11,.12,.94,-.54)
 }
 relieve(57,643,617,724,.1,azul,8.69)
 panel(122,625,556,650,8.797)
 b(marfil,marquesina,Y(730),8.11,4.47,.052,1.11)
 for(let k=-5;k<=5;k++)b(cobre,marquesina+k*.44,Y(734),8.11,.036,.055,1.14)
 panel(56,724,618,755,8.8,7.52)
 // Frente sobre Lima: el eje X local se convierte en Z y el Z local en -X.
 function solido(u,w,d,prof){solids.push({x:x-prof,z:z+u,w:d,d:w})}
 solido(X(596),.83,.46,7.73)
 for(const u of [X(115),X(1273)])solido(u,.68,.45,7.73)
 const holo=proyector(b,pon,-8.1,9.52)
 solido(-8.1,.79,.72,9.52)
 bicicleta(b,pon,solido)
 const halo=dibujo(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#ffc172ad');grad.addColorStop(1,'#fe780000')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 for(const [u,w] of [[puerta,5.5],[X(967),7.2]])pon(new T.PlaneGeometry(w,5.65).rotateX(-pi/2),halo,u,.038,8.04)
 // Brillo rasante de la marquesina y los ventanales sobre las baldosas húmedas.
 const reflejo=dibujo(768,160,c=>{
  for(let i=0;i<160;i++){
   const op=(1-i/160)**1.8
   for(const [u,w] of [[118,16],[155,42],[233,28],[467,33],[582,28],[657,16]]){
    const a=u+4*Math.sin(i*17.13+u)+2*Math.sin(i*1.4)
    const g=c.createLinearGradient(a-w,0,a+w,0)
    g.addColorStop(0,'#f9811200');g.addColorStop(.5,'#ffac33');g.addColorStop(1,'#f9811200')
    c.globalAlpha=op*(.58+.3*Math.sin(i*7.61+u))
    c.fillStyle=g;c.fillRect(a-w,i,w*2,1)
   }
  }
 })
 reflejo.transparent=true;reflejo.depthWrite=false;reflejo.blending=T.AdditiveBlending
 pon(new T.PlaneGeometry(15,2.92).rotateX(-pi/2),reflejo,0,.022,8.96)
 fin()
 return {arte,animar:time=>{holo.opacity=.92+.055*Math.sin(time*3)}}
}
function sueloEntrada(){
 return dibujo(512,160,c=>{
  c.fillStyle='#fdca81';c.fillRect(0,0,512,160)
  c.fillStyle='#713a20'
  for(const x of [15,31,477,493])c.fillRect(x,0,4,160)
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   c.save();c.translate(88+84*i,40+80*j);c.rotate(pi/4)
   c.fillStyle='#703623';c.fillRect(-14,-14,28,28)
   c.fillStyle='#ffdf99';c.fillRect(-8,-8,16,16);c.restore()
  }
 })
}
function proyector(b,pon,x,z){
 const cian=color(0x5dffff)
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
function bicicleta(b,pon,solido){
 const x=6.69,z=8.43
 solido(x,2.59,.45,z)
 const naranja=color(0xff731c),gris=color(0x676165),cian=color(0x1ddbf9)
 function barra(m,a,h,u,v,r=.04){
  b(m,x+(u+a)/2,(h+v)/2,z,Math.hypot(u-a,v-h),r,r,0,Math.atan2(v-h,u-a))
 }
 for(const lado of [-1,1]){
  const u=lado*.81
  for(const [r,d,m] of [[.44,.061,hierro],[.397,.018,naranja],[.079,.038,gris]])
   pon(new T.TorusGeometry(r,d,6,32),m,x+u,.51,z)
  for(let i=0;i<10;i++)barra(gris,u,.51,u+.39*Math.cos(i*pi/5),.51+.39*Math.sin(i*pi/5),.009)
 }
 for(const [a,h,u,v] of [[-.81,.51,-.57,1.5],[-.59,1.21,.38,1.06],[.38,1.1,.81,.51],[.81,.51,.04,.46],[.04,.46,.5,1.33],[-.61,1.18,.04,.46]]){
  barra(hierro,a,h,u,v,.115);barra(naranja,a,h+.06,u,v+.06,.043)
 }
 b(hierro,x+.48,1.33,z,.4,.09,.23)
 b(hierro,x-.59,1.51,z,.12,.07,.68)
 b(azul,x-.22,.82,z,.74,.21,.19,0,-.81)
 b(cian,x-.22,.82,z+.1,.31,.036,.025,0,-.81)
 for(const u of [x+.12,x+1.21]){
  solido(u,.43,.42,z+.26)
  b(hierro,u,.088,z+.26,.49,.15,.5)
  b(azul,u,.61,z+.26,.34,1.05,.36)
  b(naranja,u,1.12,z+.26,.36,.074,.38)
  b(color(0x29f18e),u,.89,z+.45,.095,.11,.012)
  pon(new T.TorusGeometry(.051,.014,4,12),marfil,u,.65,z+.45)
 }
}
