import * as T from 'three'
import {sueloPolybius} from './suelo-polybius.js'
import {vidriera} from './vidriera-polybius.js'
import {taller} from './solid.js'
import {luces} from './noche.js'
import {textura} from './materiales.js'

const pi=Math.PI
const color=c=>new T.MeshBasicMaterial({color:c})
const tinta=color(0x0b101d),hierro=color(0x292635),metal=color(0x594443),acero=color(0x857472)
const oxido=color(0x873419),cobre=color(0xd46023),oro=color(0xff9321),luz=color(0xffda83)
const tubo=color(0x04ddea),chapa=color(0x182130)
const ladrillo=new T.MeshBasicMaterial({map:textura('ladrillo'),color:0xffd2b2})
export const alturaNave=5.17, alturaClub=7.65

// Coordenadas de la lámina de 1672 × 941. Cada paño se rectifica por separado
// para que el punto de fuga de la calle lo determine la cámara del jugador.
export async function polybius({g:edificio,x,z,d},solids){
 // La cara y las vitrinas mantienen escala 1:1. Solo se acorta la nave.
 const g=new T.Group(),frente=z-d/2
 g.position.z=d/2-7.5
 edificio.add(g)
 g.name='Club Polybius'
 const loader=new T.TextureLoader()
 const [arte,fachada,piso,detalles]=await Promise.all([
  new URL('../galeria/arte/escenarios/club-polybius.png',import.meta.url),
  new URL('../recursos/carteles/polybius.webp',import.meta.url),
  new URL('../recursos/suelos/polybius.webp',import.meta.url),
  new URL('../recursos/suelos/polybius-detalles.webp',import.meta.url)
 ].map(async url=>{
  const map=await loader.loadAsync(url.href)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return new T.MeshBasicMaterial({map,fog:false,side:T.DoubleSide})
 }))
 const inicio=g.children.length
 const {b,pon,fin}=taller(g)
 function indexar(geo){
  if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
  return geo
 }
 const {foco,fin:iluminar}=luces(g)
 function cara(vertices,indices,material=arte,agregar=pon){
  const {map}=material
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices.flatMap(p=>p.slice(0,3)),3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(p=>[p[3]/map.image.width,1-p[4]/map.image.height]),2))
  geo.setIndex(indices);geo.computeVertexNormals()
  agregar(geo,material,0,0,0)
 }
 function panel(a,h,c,d,prof,u,v,r,s){
  cara([[a,h,prof,u,v],[c,h,prof,r,v],[c,d,prof,r,s],[a,d,prof,u,s]],[0,3,2,0,2,1],fachada)
 }
 // Una cuadrícula mantiene rectas las líneas de los vidrios y de las baldosas.
 function pano(a,h,c,d,prof,uv,base=prof,n=1){
  const puntos=[],indices=[]
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const s=i/n,t=j/n
   const interp=k=>(1-t)*((1-s)*uv[k]+s*uv[k+2])+t*((1-s)*uv[k+6]+s*uv[k+4])
   puntos.push([a+s*(c-a),h+t*(d-h),prof+t*(base-prof),interp(0),interp(1)])
   const v=j*(n+1)+i
   if(i&&j)indices.push(v-n-2,v-1,v,v-n-2,v,v-n-1)
  }
  cara(puntos,indices)
 }
 function perfil(puntos,prof,espesor,mat,frente=arte,agregar=pon){
  const forma=new T.Shape(puntos.map(([a,h])=>new T.Vector2(a,h)))
  const geo=new T.ExtrudeGeometry(forma,{depth:espesor,bevelEnabled:false})
  // taller agrupa geometrías indexadas.
  agregar(indexar(geo),mat,0,0,prof-espesor)
  const tri=T.ShapeUtils.triangulateShape(forma.getPoints(),[]).flat()
  cara(puntos.map(([a,h,u,v])=>[a,h,prof+.004,u,v]),tri,frente,agregar)
 }
 function barra(mat,a,h,c,d,prof,r=.045){
  b(mat,(a+c)/2,(h+d)/2,prof,Math.hypot(c-a,d-h),r,r,0,Math.atan2(d-h,c-a))
 }
 function obstaculo(u,prof,w,fondo){
  solids.push({x:x-u,z:frente-(prof-7.5),w,d:fondo})
 }

 // Dientes de sierra, cerchas sobre el vidrio y cubiertas con nervaduras.
 for(let j=0;j<4;j++){
  const a=-7.5+3.75*j,r=a+2.38,h=alturaClub-.08
  perfil([[a,5.13,326,38],[r,h,562,4],[a+3.75,5.13,564,105]],7.49,.16,ladrillo)
  cara([[a+.11,5.22,7.51,785,113],[r-.09,h-.15,7.51,931,40],[r-.09,5.22,7.51,931,191]], [0,2,1])
  cara([[r+.09,h-.31,7.51,641,57],[a+3.57,5.22,7.51,753,164],[r+.09,5.22,7.51,641,114]], [0,2,1])
  for(const [u,v] of [[a,r],[a+3.75,r]]){
   const ang=Math.atan((h-5.12)/(v-u)),l=Math.hypot(v-u,h-5.12)
   b(chapa,(u+v)/2,(h+5.12)/2,7.5-d/2,l+.08,.12,d+.22,0,ang)
   b(metal,(u+v)/2,(h+5.12)/2,7.56,l+.08,.11,.14,0,ang)
   for(let k=1;k<6;k++)b(hierro,u+(v-u)*k/6,5.23+(h-5.12)*k/6,7.5-d/2,.049,.063,d+.04)
  }
  for(const prof of [7.52-d,7.55]){
   b(hierro,r,6.35,prof,.135,2.43,.16)
   b(metal,a+.04,5.36,prof,.12,.58,.12)
  }
  b(ladrillo,(a+r)/2,5.15,7.59-d,2.4,.08,.14)
  const cierre=new T.Shape([new T.Vector2(a,5.1),new T.Vector2(r,h),new T.Vector2(a+3.75,5.1)])
  const fondo=new T.ShapeGeometry(cierre)
  fondo.setIndex(Array.from(fondo.index.array).reverse())
  pon(fondo,hierro,0,0,7.51-d)
 }
 b(metal,0,5.14,7.5,15.07,.14,.18)
 b(ladrillo,0,4.35,7.22,15,1.52,.56)
 // Mampostería, afiches y tendido de caños del extremo izquierdo.
 // El alzado continúa detrás de la marquesina. Las cañerías se unen en las columnas.
 panel(-6.29,5.11,-2.84,3.6,7.51,177,268,516,463)
 for(let j=0;j<10;j++){
  const a=-2.84+j*.84
  panel(a,5.11,a+.84,3.6,7.51,531,268,611,463)
 }
 panel(5.56,5.11,7.49,3.6,7.51,1412,268,1605,463)
 for(const a of [-6.29,-2.84,.52,3.88,5.56])b(hierro,a,4.36,7.54,.087,1.49,.07)
 b(metal,-6.9,2.6,7.2,1.2,5.2,.62)
 pano(-7.49,5.15,-6.29,.02,7.523,[5,1,183,5,183,774,5,799],7.523,5)
 for(const u of [-6.43,-6.235]){
  b(hierro,u,2.58,7.56,.065,5.16,.078)
  for(let j=0;j<6;j++)b(acero,u,.45+j*.85,7.56,.09,.041,.105)
 }
 b(hierro,-6.68,4.01,7.62,.32,.59,.23)
 pano(-6.86,4.34,-6.52,3.7,7.746,[95,128,154,132,154,235,95,232])
 foco(-6.67,4,7.78,1.57,1.74,0xff9b14,.67,0)
 for(const [u,w,uv] of [[-3.55,.97,[545,138,635,160,635,241,545,223]],[-2.56,.89,[676,175,741,191,741,265,676,249]]]){
  b(metal,u,4.3,7.71,w,.79,.46)
  pano(u-w/2,4.69,u+w/2,3.91,7.946,uv)
  for(const s of [-1,1]){
   b(tinta,u+s*w*.37,3.89,7.74,.06,.05,.55)
   b(oxido,u+s*w*.37,3.77,7.71,.049,.054,.52,-.54)
  }
 }
 b(hierro,-3.70,.42,7.21,5.19,.84,.59)
 panel(-6.3,.85,-1.13,0,7.516,170,769,795,847)
 vidriera(g,foco)
 // Vestíbulo retranqueado, pórtico naranja y control de acceso independiente.
 b(tinta,.9,1.9,6.34,4,3.8,.08)
 // Recortar sólo la sala al fondo. El arco y el lector se construyen delante.
 pano(-.84,3.22,-.29,.025,6.39,[925,451,956,452,955,672,925,685])
 pano(-.29,3.22,1.47,.025,6.39,[997,466,1072,470,1072,659,997,667])
 pano(1.47,3.22,2.61,.025,6.39,[929,451,956,452,956,672,929,685])
 for(const u of [-.29,1.47])b(tinta,u,1.61,6.43,.09,3.22,.1)
 for(const [a,r,uv] of [[-1.15,-.79,[880,423,910,430,910,697,880,701]],[2.57,2.92,[1196,452,1226,451,1226,676,1196,677]]]){
  const u=(a+r)/2
  b(oxido,u,1.65,6.99,r-a,3.3,1.32)
  const lado=u<0?r+.002:a-.002
  for(let k=0;k<5;k++){
   const z0=6.42+k*.26
   b(k%2?metal:hierro,lado,1.63,z0,.024,3.22,.25)
   b(cobre,lado,1.61,z0+.114,.03,3.2,.012)
  }
  pano(a,3.29,r,.015,7.656,uv)
  b(tinta,u,2.12,7.69,.15,1.07,.11)
  b(luz,u,2.12,7.76,.091,.92,.031)
  foco(u,2.11,7.81,.88,2.02,0xff7400,.75,0)
 }
 b(oxido,.885,3.44,7.04,4.08,.41,1.25)
 pano(-1.15,3.69,2.92,3.23,7.68,[937,369,1222,403,1193,446,881,420])
 for(const u of [-.03,1.74]){
  b(tinta,u,3.225,7.33,1.21,.088,.44)
  b(luz,u,3.169,7.33,1.12,.052,.36)
  foco(u,3.15,7.62,2.33,.71,0xff780b,.69,0)
 }
 b(acero,.89,.015,6.99,3.44,.03,1.3)
 pano(-.82,.035,2.57,.035,6.41,[920,685,1191,673,1191,677,920,699],7.59,3)
 const puerta=.48
 for(const [u,v] of [[puerta-.72,979],[puerta+.72,1094]]){
  b(tinta,u,1.35,7.06,.21,2.7,.45)
  b(metal,u,.054,7.06,.36,.108,.63)
  pano(u-.107,2.64,u+.107,.1,7.29,[v-4,464,v+12,464,v+12,662,v-4,662])
  b(oro,u,1.42,7.298,.055,1.49,.016)
  foco(u,1.41,7.36,.4,2.35,0xff7e0c,.52,0)
 }
 b(hierro,puerta,2.67,7.05,1.66,.32,.49)
 pano(puerta-.82,2.83,puerta+.82,2.5,7.305,[983,432,1111,441,1111,465,983,456])
 b(hierro,2.04,.62,7.27,.58,1.24,.5)
 pano(1.75,1.24,2.33,.01,7.525,[1134,583,1175,583,1175,675,1134,673])
 b(cobre,2.04,1.64,7.33,.62,.86,.27,-.28)
 pano(1.73,2.06,2.35,1.24,7.375,[1152,512,1196,512,1177,579,1132,579],7.63)
 foco(2.04,1.76,7.69,1.21,1.08,0x25c8f1,.38,0)
 // Portón lateral y dos jardineras con bambú. Las hojas sobresalen de la cantera.
 b(ladrillo,5.21,1.88,7.24,4.58,3.76,.5)
 for(const a of [2.93,4.205]){
  panel(a,3.69,a+1.275,2.91,7.50,1257,579,1398,658)
  panel(a,2.91,a+1.275,0,7.50,1257,564,1398,848)
 }
 panel(5.48,3.77,7.49,0,7.51,1417,469,1600,845)
 for(const u of [5.48,7.41])b(hierro,u,1.91,7.57,.092,3.82,.13)
 b(metal,6.49,3.81,7.56,2.07,.18,.17)
 const tallos=[color(0x454715),color(0x71631d)]
 const hojas=[0x405016,0xb79c27,0x172f13,0x888620,0x5e671a].map(color)
 // Hojas lanceoladas con un pliegue central. Las dos caras reciben distinto tono.
 function hoja(x,y,z,giro,largo,caida,indice){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([
   0,0,0, .36,.12,-.103, .36,.19,.004, .36,.11,.103, 1,caida,0
  ],3))
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,.5,.36,0,.36,.5,.36,1,1,.5],2))
  for(const [tri,k] of [[[0,2,1,1,2,4],indice],[[0,3,2,2,3,4],indice+2]]){
   const mitad=geo.clone()
   mitad.setIndex([...tri,...tri.slice().reverse()])
   mitad.computeVertexNormals()
   pon(mitad.scale(largo,largo,largo).rotateY(giro),hojas[k%5],x,y,z)
  }
 }
 for(const [u,v,r] of [[3.65,1255,1337],[4.89,1359,1410]]){
  b(acero,u,.397,7.88,1.15,.79,.77)
  pano(u-.581,.79,u+.581,.02,8.271,[v,609,r,606,r,665,v,674])
  b(tinta,u,.8,7.86,1.07,.035,.66)
  for(let k=0;k<8;k++){
   const h=2.39+Math.sin(k*13.5+u)*.72+(u-3.3)*.58,x0=u+(k-3.5)*.119
   const dx=.21*Math.sin(k*8),z0=7.92+.21*Math.sin(u+k*5)
   barra(tallos[k%2],x0,.8,x0+dx,h,z0,.031)
   for(let j=1;j<=5;j++){
    const t=j/5,ax=x0+t*dx,ay=.8+t*(h-.8)
    b(hojas[1],ax,ay,z0,.04,.018,.04)
    for(let n=0;n<6;n++){
     const a=n*2.4+k*7+j*4
     hoja(ax,ay,z0,a,.37+.15*Math.sin(a*5),-.28+.45*Math.sin(a*8),n+j+k)
    }
   }
  }
 }
 obstaculo(4.27,7.89,2.39,.78)

 // La chapa, el ojo y los soportes se pueden ocultar como una sola pieza.
 const cartel=new T.Group()
 cartel.name='Marquesina Polybius'
 g.add(cartel)
 const soporte=taller(cartel)
 const placa=([u,v])=>[(u-850)/100,3.57+(500-v)/100,u,v]
 const rotulo=[[613,468],[734,338],[1095,337],[1298,262],[1404,326],
  [1404,441],[1298,502],[820,492]].map(placa)
 perfil(rotulo,8.91,.21,tinta,fachada,soporte.pon)
 for(let i=0;i<rotulo.length;i++){
  const [a,h]=rotulo[i],[c,d]=rotulo[(i+1)%rotulo.length]
  soporte.b(hierro,(a+c)/2,(h+d)/2,8.917,Math.hypot(c-a,d-h),.037,.037,0,Math.atan2(d-h,c-a))
 }
 perfil([[1235,377],[1262,360],[1298,352],[1333,361],[1359,380],
  [1330,398],[1298,406],[1266,398]].map(placa),8.964,.055,oxido,fachada,soporte.pon)
 soporte.b(tinta,.94,3.64,8.12,4.15,.12,1.27)
 for(const u of [-.87,2.96,4.67]){
  soporte.b(tinta,u,4.7,8.12,.11,.125,1.29)
  soporte.b(hierro,u,3.74,8.12,.13,.125,1.29)
  soporte.b(oxido,u,4.22,8.12,.088,.094,1.6,-.65)
 }
 soporte.fin()
 const reflejo=luces(cartel)
 reflejo.foco(4.48,4.79,9,3.02,3.02,0xff8c00,.19,0)
 reflejo.fin()
 bici()
 function bici(){
  const cx=-5.17,cz=9.98
  for(const s of [-1,1]){
   const u=cx+s*.7
   for(const [radio,grosor,material] of [[.416,.048,tinta],[.384,.017,oro],[.096,.025,metal]]){
    pon(new T.TorusGeometry(radio,grosor,6,32),material,u,.483,cz)
   }
   for(let k=0;k<10;k++)barra(hierro,u,.483,u+.378*Math.cos(k*pi/5),.483+.378*Math.sin(k*pi/5),cz,.008)
  }
  for(const [a,h,c,d] of [[-.7,.48,-.51,1.27],[-.54,1.1,.32,.98],[.32,.98,.7,.48],[.7,.48,.09,.44],[.09,.44,.41,1.26],[-.55,1.07,.09,.44]]){
   barra(tinta,cx+a,h,cx+c,d,cz,.101)
   barra(metal,cx+a,h+.027,cx+c,d+.027,cz+.058,.025)
  }
  barra(cobre,cx-.43,1.042,cx+.34,.947,cz+.061,.032)
  for(const s of [-1,1]){
   b(metal,cx-.51,1.28,cz+s*.22,.118,.089,.13)
   b(acero,cx+.4,1.27,cz+s*.093,.29,.014,.023,.02,.05)
  }
  b(tinta,cx+.4,1.23,cz,.36,.081,.22,.02,.05)
  b(tinta,cx-.51,1.28,cz,.1,.08,.49)
  b(luz,cx-.63,1.082,cz,.134,.046,.15)
  b(hierro,cx-.25,.734,cz,.56,.192,.16,0,-.88)
  b(tubo,cx-.25,.734,cz+.087,.16,.026,.023,0,-.88)
  b(tinta,cx+.18,.066,cz+.39,.48,.11,.41)
  b(hierro,cx+.18,.51,cz+.39,.391,.9,.32)
  pano(cx+.018,.96,cx+.34,.09,cz+.557,[403,731,451,731,451,886,403,887])
  obstaculo(cx,cz,2.33,.32)
  obstaculo(cx+.18,cz+.39,.48,.41)
 }
 fin()
 iluminar()
 sueloPolybius(g,g.children.slice(inicio),piso.map,detalles.map)
}
