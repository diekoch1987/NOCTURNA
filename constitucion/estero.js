import {estero,pasajes} from './trazado.js'
import {lote,tinta,acero,luz,led} from './modulos.js'
import {luces} from './noche.js'

// La esquina occidental del frente de Garay todavía no tiene comercio asignado.
export function localLibre(g){
 const {b,tubo,eje,fin}=lote(g,'Garay · local sin asignar')
 b(0x534853,0,3.5,0,15,7,12.5)
 for(const lado of [0,1,2,3]){
  const w=lado%2?12.5:15,a=lado*Math.PI/2,r=lado%2?7.5:6.25
  eje(Math.sin(a)*r,Math.cos(a)*r,a)
  for(const h of [.19,3.63,6.85])b(0x8f7566,0,h,.09,w,.23,.25)
  for(let j=-1;j<=1;j++){
   const x=j*w*.32
   b(tinta,x,1.69,.063,w*.301,3.32,.15)
   for(let k=0;k<18;k++)b(k%2?0x384455:0x334052,x,.13+k*.17,.163,w*.282,.156,.069)
   b(acero,x,3.18,.2,w*.302,.31,.34)
   b(tinta,x,5.14,.07,2.64,1.96,.1)
   for(const s of [-1,1])b(0x263247,x+s*.62,5.14,.14,1.15,1.75,.05)
   b(0x827272,x,4.11,.17,2.82,.14,.36)
  }
  tubo(acero,-w*.485,3.4,.16,.098,6.8)
  if(lado===0)b(led,0,3.03,.37,1.83,.05,.06)
 }
 fin()
}

export function ampliarGaray(red,suelo,baldosa,adoquin,solids){
 const {b,tubo,eje,cartel,fin}=lote(red,'Santiago del Estero y Garay')
 const lucesCalle=luces(red)
 const x=estero-34.5
 for(const s of [-1,1]){
  const z=s*34.5
  for(const lado of [-1,1]){
   suelo.b(baldosa,estero+lado*6.5,.001,z,3,.012,59)
   for(let j=5;j<64;j++)b(acero,estero+lado*5,-.047,s*(j+.5),.18,.11,.978)
  }
  suelo.b(baldosa,x,.001,s*6.5,53,.012,3)
  suelo.b(baldosa,x,.001,s*62.5,59,.012,3)
  suelo.b(baldosa,x-28,.001,z,3,.012,59)
  for(const k of [-19,19]){
   suelo.b(adoquin,x+k/2,0,z,4,.014,53)
   suelo.b(adoquin,x,0,z+k/2,53,.012,4)
  }
  for(let j=5;j<64;j++)b(acero,estero-j-.5,-.047,s*5,.978,.11,.18)
  for(let j=11;j<64;j+=5){
   b(0xb3a78d,estero,-.09,s*j,.11,.009,2)
   if(s===1)b(0xb3a78d,estero-j,-.09,0,2,.009,.11)
  }
  for(let j=-4;j<=4;j++){
   b(0xb9b39e,estero+j,-.085,s*7,.53,.012,2.34)
   b(0xb9b39e,estero+s*7,-.085,j,2.34,.012,.53)
  }
  // Faroles en ambas veredas, sin invadir los accesos.
  for(const z of [-56,-44,-24,-9,7,25,44,60]){
   const u=estero+s*5.51
   tubo(tinta,u,2.51,z,.15,5.02)
   tubo(acero,u,.55,z,.32,1.1)
   b(acero,u-.53*s,4.97,z,1.16,.14,.16)
   b(luz,u-1.02*s,4.89,z,.81,.08,.38)
   lucesCalle.foco(u,.032,z,6.7,8.7,0xffab58,.58)
   solids.push({x:u,z,w:.32,d:.32})
  }
  eje(estero+5.51*s,7*s,s===1?Math.PI/2:-Math.PI/2)
  cartel('SGO. DEL ESTERO',0,3.29,.14,2.02,.42,'#ffefda','#1a354a')
  eje(estero+5.51*s,7*s,s===1?Math.PI:0)
  cartel('AV. GARAY',0,2.82,.14,1.63,.39,'#ffefda','#1a354a')
  eje(0,0)
 }
 // Dos salidas a Garay y un tramo común de servicio detrás del club.
 suelo.b(adoquin,-34.5,.002,20,23,.012,3)
 for(const [i,u] of pasajes.entries()){
  suelo.b(adoquin,u,.002,13.25,4,.012,10.5)
  const lado=i?-1:1
  // Cerrar con rejas el hueco de mantenimiento de 1 m tras los locales vecinos.
  for(const borde of [u-2*lado,estero/2-26.5*lado]){
   solids.push({x:borde,z:21,w:.09,d:1})
   for(let j=-3;j<=3;j++)b(tinta,borde,1.16,21+j*.14,.068,2.32,.045)
   for(const y of [.12,2.15])b(acero,borde,y,21,.09,.081,1)
  }
  for(const z of [10.6,16.7]){
   b(tinta,u+1.72*lado,3.14,z,.55,.23,.85)
   b(i?led:luz,u+1.69*lado,3,z,.42,.055,.72)
   lucesCalle.foco(u,.032,z,4.5,6.1,i?0x36ceff:0xff9a33,.78)
   lucesCalle.foco(u+1.4*lado,2.96,z,2.2,1.8,i?0x36ceff:0xff9a33,.63,-lado*Math.PI/2)
  }
  for(let j=0;j<4;j++)b(tinta,u,4.39+j*.07,14+j*.15,4.1,.024,.027)
  b(tinta,u,.013,9.34,1,.012,.52)
  for(let j=-4;j<=4;j++)b(acero,u+j*.11,.024,9.34,.052,.014,.51)
 }
 lucesCalle.foco(-34.5,.032,20,9,3,0xffa444,.43)
 fin();lucesCalle.fin()
}
