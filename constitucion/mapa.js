import {barrioNocturno} from './cuadra.js'
import {hotelMarta} from './marta.js'
import {kiosco} from './fantasma.js'
import {silencio} from './silencio.js'
import {estacion} from './cole.js'
import {esquina} from './solid.js'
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

 const cole=places[13],pizza=places[2]
 pizza.spawn=[7.8,-7.8];pizza.angle=-pi/4
 const [local,fleet,hotel,actualizarCole]=await Promise.all([
  esquina(scene,pizza,solids,combate),estacionar(scene,quality,solids,combate),
  combate?null:hotelMarta(places[1]),combate?null:estacion(scene,cole,solids),
  silencio(places[6]),kiosco(places[10],solids)
 ])
 return {solids,places,buildings,cole,pizza,fondo,fleet,...local,
  arte:hotel?.arte,animarHotel:hotel?.animar,actualizarCole}
}
