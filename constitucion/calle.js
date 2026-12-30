import {ampliarGaray} from './estero.js'
import * as T from 'three'
import {lote,tinta,acero} from './modulos.js'
import {biblioteca} from './materiales.js'
import {taller} from './solid.js'

export function calzada(scene,solids,combate){
 const red=new T.Group();scene.add(red)
 const m=lote(red,'Lima y Garay · demarcación'),{b,eje,tubo,cartel}=m
 const suelo=taller(red),material=biblioteca()
 const baldosa=new T.MeshBasicMaterial({map:material.baldosa.map})
 const adoquin=new T.MeshBasicMaterial({map:material.adoquin.map,color:0x65638b})
 baldosa.color.set(0x9caaca)
 // Dejar descubierta la ochava con su baldosa original y el asfalto de Brasil.
 for(const s of [-1,1]){
  suelo.b(baldosa,s*6.54,0,34.5,2.93,.012,59)
  suelo.b(baldosa,s*6.54,0,-45,2.93,.012,38)
  suelo.b(baldosa,s*36,0,6.5,56,.01,3)
  suelo.b(baldosa,s*52.99,0,-6.5,21.98,.01,3)
  for(const z of [-25,-44])suelo.b(adoquin,s*35,0,z,54,.012,4)
  for(const x of [25,44])suelo.b(adoquin,s*x,0,-45,4,.014,38)
 }
 suelo.b(baldosa,-24,0,-6.49,36,.01,3)
 for(const z of [33.25,43.25])suelo.b(baldosa,36,0,z,56,.014,2.5)
 if(!combate)ampliarGaray(red,suelo,baldosa,adoquin,solids)
 suelo.fin()
 for(let rot=0;rot<4;rot++){
  eje(0,0,rot*Math.PI/2)
  for(let i=11;i<=64;i+=5)b(0x938b80,i,-.09,0,2,.009,.12)
  for(let i=-4;i<=4;i++)b(0x929395,7,-.086,i,2.3,.013,.56)
  for(let i=5;i<64;i++){
   // El cordón opuesto de cada avenida (el giro barre solo media calzada).
   if(!(rot===0&&i<42||rot===1&&i<26||rot===3&&i>=34&&i<42))
    b(0x797887,i+.5,-.047,-5,.976,.11,.19)
   if(rot===1&&i<26)continue
   const ramp=i===6||i===7
   b(ramp?0xa99265:0x797887,i+.5,-.047,5,.976,.11,.19)
   if(i%14===10){
    b(tinta,i,-.077,4.59,1.16,.028,.57)
    for(let j=-4;j<=4;j++)b(acero,i+j*.12,-.057,4.59,.05,.02,.52)
    b(tinta,i,-.071,2.63,.89,.024,1.3)
    b(0x363340,i,-.054,2.63,.77,.018,1.21)
   }
   if(i%9===3)b(0x665849,i,-.074,4.86,4.96,.016,.073)
  }
  for(const i of [6,7]){
   b(0x987745,i+.5,.017,5.41,.96,.014,.49)
   for(let k=-2;k<=2;k++)b(0xd7af57,i+.5+.17*k,.032,5.41,.054,.02,.46)
  }
 }
 for(const [x,z,a] of [[-5.35,-8.68,0],[8.89,5.38,Math.PI/2]]){
  eje(x,z,a)
  tubo(tinta,0,2.16,0,.124,4.32)
  tubo(acero,0,.36,0,.3,.72)
  b(tinta,0,3.56,0,.47,1.33,.38)
  for(let j=-1;j<=1;j++){
   b(tinta,0,3.74+j*.38,.24,.46,.06,.32)
   b(j===(x>0?-1:1)?(j===1?0xff4938:0x61f9a2):0x43313c,0,3.54+j*.38,.207,.28,.28,.045)
  }
  cartel(x>0?'GARAY':'LIMA',0,2.56,.084,1.55,.37)
  solids.push({x,z,w:.3,d:.3})
 }
 m.fin()
 return red
}
