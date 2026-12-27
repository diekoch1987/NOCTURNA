import * as T from 'three'
import {lote,tinta,acero,bronce,luz,led} from './modulos.js'

// Recinto público independiente del volumen exterior, como en la pensión.
export function comisaria(scene,lugar){
 const root=new T.Group(),limites=[],muros=[]
 root.position.set(lugar.x,0,lugar.z);scene.add(root)
 const {b,cartel,tubo,fin}=lote(root,'Comisaría 16 · atención')
 function fijo(x,z,w,h,d,col){
  b(col,x,h/2,z,w,h,d)
  limites.push([x,z,w/2+.31,d/2+.31])
 }
 b(0x5a595b,0,-.1,0,13,.2,14)
 for(let i=-6;i<=6;i++){
  b(0x404054,i,.002,0,.017,.004,14)
  b(0x404054,0,.002,i,13,.004,.016)
 }
 fijo(0,-.9,8,1.14,1,acero)
 b(0xb2ac97,0,1.17,-.9,8.2,.11,1.11)
 cartel('GUARDIA   •   16',0,.72,-.38,3.11,.57)
 for(const x of [-3,0,3]){
  tubo(tinta,x,1.44,-1,.097,.46)
  b(tinta,x,1.7,-1,.87,.55,.1)
  b(0x205164,x,1.7,-.93,.79,.48,.05)
  for(let j=-1;j<=1;j++)b(led,x-.11,1.7+.092*j,-.9,.43+j*.12,.025,.016)
  for(let j=0;j<4;j++)b(j%2?0xddc9a5:bronce,x+.66,1.24+j*.04,-.81,.34,.04,.46)
  fijo(x,-3,.71,.56,.71,tinta);b(acero,x,.83,-3.29,.78,.81,.13)
 }
 for(const s of [-1,1]){
  for(let k=0;k<4;k++){
   const x=s*(1.28+k*1.27)
   fijo(x,-6.34,1.19,2.41,.91,acero)
   for(let h=.24;h<2.4;h+=.48){
    b(0x777774,x,h,-5.87,1.12,.45,.088)
    b(tinta,x,h,-5.79,.36,.078,.09)
   }
  }
  fijo(5.17*s,2.41,.76,.46,3.83,tinta)
  for(let j=0;j<4;j++){
   const z=.99+j*.95
   b(0x324d71,5.17*s,.51,z,.79,.12,.82)
   b(0x324d71,5.48*s,.87,z,.16,.71,.82)
  }
  b(bronce,s*1.86,.01,3,.08,.012,6)
  fijo(s*2.21,4,.17,1,.17,acero)
  tubo(luz,s*2.21,1,4,.23,.09)
 }
 fijo(-3.74,4.65,.75,1.25,.62,tinta)
 b(led,-3.74,1.29,4.65,.62,.07,.52)
 cartel('TURNOS',-3.74,.93,4.97,.71,.22)
 fin()
 for(let j=0;j<4;j++){
  const g=new T.Group(),z=j%2?6.49:7,w=j%2?14:13
  g.rotation.y=j*Math.PI/2;root.add(g);muros.push([g,z])
  const {b,cartel,fin}=lote(g,'Guardia · perímetro')
  b(0x977f6b,0,2,-z,w,4,.12,0,0)
  b(0x384557,0,.66,-z+.09,w,1.32,.11)
  b(bronce,0,1.33,-z+.13,w,.043,.08)
  for(let k=-1;k<=1;k++){
   b(tinta,k*3.86,3.51,-z+.19,2.9,.21,.41)
   b(0xd8ffff,k*3.86,3.43,-z+.41,2.81,.066,.08)
  }
  if(j===0)cartel('POLICÍA DE LA CIUDAD',0,2.87,-z+.11,5.11,.71)
  else if(j===2){
   for(let s of [-1,1])b(acero,s*.73,1.4,-z+.15,1.41,2.8,.16)
   cartel('SALIDA',0,3,-z+.17,1.83,.34)
  }else for(let k=-1;k<=1;k++){
   b(tinta,k*4,2.39,-z+.21,2.81,1.45,.17)
   for(let f=0;f<9;f++)b(0x578195,k*4,1.79+f*.15,-z+.33,2.64,.13,.07)
  }
  fin()
 }
 return {root,altura(x,z){
  return Math.abs(x)<6.1&&Math.abs(z)<6.6&&!limites.some(([a,c,w,d])=>Math.abs(a-x)<w&&Math.abs(c-z)<d)?0:null
 },mostrar(cam){
  const p=cam.position.clone().sub(root.position)
  muros.forEach(([g,z],i)=>g.visible=[p.z,p.x,-p.z,-p.x][i]>-z+.16)
 }}
}
