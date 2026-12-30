import {localLibre} from './estero.js'
import {columnas,estero,clubGaray} from './trazado.js'
import {departamentos} from './departamentos.js'
import {hierbaVerde,jardineras} from './hierba-verde.js'
import {terminalEnvios} from './envios.js'
import {acceso} from './garay.js'
import {hoteles} from './frentes.js'
import {biblioteca} from './materiales.js'
import {mobiliario} from './paseo.js'
import {madrugada} from './noche.js'
import {calzada} from './calle.js'
import {barrioNocturno} from './cuadra.js'
import {hotelSur,puertaSur,alturaSur} from './marta.js'
import {polybius,alturaNave,alturaClub} from './polybius.js'
import {kiosco} from './fantasma.js'
import {silencio} from './silencio.js'
import {estacion} from './cole.js'
import {esquina,taller} from './solid.js'
import * as T from 'three'
import {estacionar} from '../motor/vehiculos.js'
const pi=Math.PI

// Único trazado para calle, exploración y combate. Las medidas se expresan en metros.
export async function crearConstitucion(escena,quality,combate=false){
 const scene=new T.Group()
 scene.name='Constitución'
 escena.add(scene)
 // Girar el barrio alrededor de Lima y Garay para conservar las cámaras del director.
 // La ochava queda detrás de los rivales y el asfalto a la altura del combate.
 if(combate){
  scene.rotation.y=pi/2
  scene.position.set(7.85,.096,8.55)
 }
 escena.background=new T.Color(0x091629)
 escena.fog=new T.FogExp2(0x172c45,.022)
 const sun=new T.DirectionalLight(0xbad1ff,1.04)
 sun.position.set(-20,34,13)
 scene.add(sun,new T.HemisphereLight(0xb5cbff,0x977778,1.06))
 const base=new T.Group(),solids=[],places=[],buildings=[]
 scene.add(base)
 const ciudad=barrioNocturno(combate)
 const piso=taller(base)
 const street=new T.MeshBasicMaterial({color:0x182133}),slab=new T.MeshBasicMaterial({color:0x3b4355})
 // Un solo lote de respaldo. Dibujarlo después de los edificios para que
 // la prueba de profundidad descarte el terreno que queda oculto.
 piso.b(street,estero/2,-.26,0,340,.32,300)
 for(const x of columnas)for(let z of [-34.5,34.5])piso.b(slab,x,-.05,z,59,.1,59)
 piso.fin()
 base.children[0].renderOrder=3
 const cruce=new T.MeshBasicMaterial({color:0xa39d91})
 const red=calzada(scene,solids,combate)
 let vivienda
 function block(i,x,z,w,d,h,angle=0,uso=null){
  const g=new T.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=angle
  const lateral=Math.abs(Math.sin(angle))>.5,W=lateral?d:w,D=lateral?w:d
  const b={i,x,z,w,d,h,g,angle};buildings.push(b);solids.push(b)
  if(uso==='reserva'){localLibre(g);return}
  if(uso==='vivienda'){
   departamentos(g)
   vivienda=b
   b.spawn=[x+w/2+1.96,z]
   return
  }
  if(i===1){
   places[i]=b;b.h=alturaSur;b.spawn=[x-9.3,z+puertaSur];return
  }
  if(i===10){places[i]=b;b.spawn=[x,z+9.35];return}
  if(i===6){hoteles(g,false);places[i]=b;b.spawn=[x+13,z];return}
  if(i!==2)ciudad.edificio(g,i,W,D,i===7?alturaNave:h)
  if(!i)return
  places[i]=b
  b.spawn=[x+Math.sin(angle)*(D/2+1.8),z+Math.cos(angle)*(D/2+1.8)]
 }
 // Los lotes sin destino quedan disponibles y no reciben una marca comercial.
 function manzana(cx,cz,ids){
  ids.forEach((i,k)=>{
   const x=cx+19*(k%3-1),z=cz+19*(Math.floor(k/3)-1)
   if(i===13){
    places[i]={i,x,z,w:15,d:15,angle:pi/2,spawn:[x+9,z]}
   }else if(i===10){block(i,x-2.5,z,10,15,7.9);block(0,x+5,z,5,15,7)}
   else if(cx===-34.5&&k===5)block(0,x,z,15,15,12.9,pi/2,'vivienda')
   else if(!i){
    if(cx<estero)block(0,x,z,15,15,7+(k*5+(cz<0?2:4))%6,cz<0?0:pi)
    else{block(0,x-4,z,7,15,7+k);block(0,x+3.5,z,7.9,15,10+k)}
   }else block(i,x,z,15,15,({2:4.8,3:5,6:10,14:18,12:12})[i]||8,[6,18].includes(i)?pi/2:[1,2].includes(i)?-pi/2:0)
  })
 }
 manzana(-34.5,-34.5,[0,0,0,0,0,0,3,12,6])
 manzana(34.5,-34.5,[0,0,14,1,0,0,2,10,15])
 // Garay entre Santiago del Estero y Lima. Los dos callejones desembocan
 // en un paso de servicio de 3 m entre el contrafrente del club y Shinra.
 block(0,-53.5,14.25,15,12.5,7,pi,'reserva')
 const club=clubGaray
 block(7,club.x,club.z,club.w,club.d,alturaClub,pi)
 block(5,-15.5,14.25,15,12.5,8,pi/2)
 block(4,-34.5,34.5,53,26,10,pi/2)
 block(11,-34.5,54.75,53,12.5,6,pi/2)
 block(9,34.5,53,53,16,13,pi)
 // El combate queda en Lima y Garay, fuera del alcance de las manzanas nuevas.
 if(!combate){
  manzana(columnas[0],-34.5,[0,0,0,0,0,18,0,0,0])
  manzana(columnas[0],34.5,[0,0,13,0,0,0,0,0,0])
 }
 const plaza=taller(red),pavimento=biblioteca()
 const asfaltoBrasil=new T.MeshBasicMaterial({map:pavimento.asfalto.map,color:0x9aa4bc})
 // Asfalto y cordones de Brasil. Sendas libres de las plazas de estacionamiento.
 plaza.b(asfaltoBrasil,35,.008,38,61,.016,7)
 for(const x of [9.54,34.5,59.5])for(let i=-3;i<=3;i++)
  plaza.b(cruce,x,.023,38+i,2.61,.012,.53)
 for(const z of [34.5,41.5])for(let i=6;i<64;i++)
  if([9.54,34.5,59.5].every(x=>Math.abs(i+.5-x)>1.54))
   plaza.b(pavimento.hormigon,i+.5,.028,z,.97,.066,.164)
 pavimento.baldosa.color.setHex(0xb89a88)
 // Superficies de tránsito mate, sin especulares por píxel en los senderos.
 const sendero=new T.MeshBasicMaterial({map:pavimento.baldosa.map,color:0x9c8489})
 const parque=new T.MeshBasicMaterial({map:pavimento.adoquin.map,color:0x715669})
 plaza.b(parque,34.5,.02,20,53,.05,24)
 for(let s of [-1,1])for(let t of [-1,1]){
  const x=34.5+s*14,z=20+t*6
  solids.push({x,z,w:19,d:7})
  for(const k of [-1,1])solids.push({x:x+4.45*k,z:z-t*3.52,w:2.76,d:.69})
 }
 plaza.b(sendero,34.5,.07,20,53,.04,4)
 plaza.b(sendero,34.5,.069,20,5,.04,24)
 plaza.fin()
 places[8]={i:8,x:34.5,z:20,w:53,d:24,spawn:[34.5,20],angle:0}
 const fondo=ciudad.entorno(scene)
 fondo.add(red,base)
 madrugada(fondo)
 const arboles=mobiliario(fondo,solids)
 solids.push({x:10,z:16,w:.35,d:1})
 // Escalera junto al lateral norte de la pizzería. Descanso conectado con el techo.
 const peldaños=taller(red),inox=new T.MeshLambertMaterial({color:0x86828a}),chapa=new T.MeshLambertMaterial({color:0x625e63})
 for(let n=0;n<28;n++){
  const h=4.8*(n+1)/28
  peldaños.b(n%2?inox:chapa,21.8-(n+.5)*.35,h/2,-24, .35,h,2)
 }
 peldaños.b(chapa,11,2.4,-24,2,4.8,2)
 peldaños.b(inox,16.9,3.32,-24.98,10.92,.076,.076,0,-Math.atan(4.8/9.8))
 for(let j=0;j<=14;j++)peldaños.b(inox,21.8-j*.7,.46+j*4.8/14,-24.98,.055,.92,.055)
 peldaños.fin()
 acceso(red)
 solids.push({x:22.83,z:-23.13,w:1.76,d:.074})
 solids.push({x:21.94,z:-24.91,w:.15,d:.11})

 // Exhibidor de verduras sobre Santiago del Estero, a la izquierda del frente.
 const hazuki=places[18]
 if(hazuki)solids.push({x:hazuki.x+hazuki.w/2+1.04,z:hazuki.z+hazuki.d*.28,w:1.08,d:4.65})
 const farmacia=places[5]
 farmacia.terminal=terminalEnvios(farmacia,combate)
 solids.push(farmacia.terminal)
 const cole=places[13],pizza=places[2]
 pizza.spawn=[7.8,-7.8];pizza.angle=-pi/4
 for(const s of [-1,1]){
  for(const a of [2.76,4.15])solids.push({x:53.5+s*a,z:-6.81,w:.21,d:.21})
  if(combate)solids.push({x:farmacia.x+farmacia.w/2+.73,z:farmacia.z+s*farmacia.d*.28,w:.81,d:2.1})
 }
 if(!combate)for(const {u,z,w,d} of jardineras){
  solids.push({x:farmacia.x+farmacia.w/2+z,z:farmacia.z-u,w:d,d:w})
 }
 const carpeta=quality==='lite'?'../recursos/carteles/lite/':'../recursos/carteles/'
 const [local,fleet,hotel,actualizarCole]=await Promise.all([
  esquina(scene,pizza,solids,combate,carpeta),estacionar(scene,quality,solids,combate),
  combate?null:hotelSur(places[1],solids),combate?null:estacion(scene,cole,solids,carpeta),
  combate?null:polybius(places[7],solids),combate?null:hierbaVerde(farmacia),
  silencio(places[6],carpeta),kiosco(places[10],solids,carpeta),ciudad.marcas
 ])
 return {solids,places,vivienda,buildings,cole,pizza,fondo,fleet,arboles,...local,
  mostrarSur:hotel?.mostrar,animarHotel:hotel?.animar,actualizarCole}
}
