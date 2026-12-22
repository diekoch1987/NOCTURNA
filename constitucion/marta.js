import * as T from 'three'
import {taller,dibujo} from './solid.js'
import {biblioteca} from './materiales.js'

export async function hotelMarta({g}){
 const mapa=await new T.TextureLoader().loadAsync(new URL('../recursos/carteles/marta.png',import.meta.url).href)
 mapa.colorSpace=T.SRGBColorSpace
 mapa.anisotropy=4
 const arte=new T.MeshBasicMaterial({map:mapa,color:0xdcd9dc})
 const {b,pon,fin}=taller(g),{ladrillo,metal,baldosa}=biblioteca()
 const tinta=color=>new T.MeshBasicMaterial({color})
 const negro=tinta(0x161625),laton=tinta(0x865735),azul=tinta(0x212941),led=tinta(0x6fffff)
 // Las caras del relieve comparten el atlas frontal de 1254 px.
 const X=u=>(u-627)*.012,Y=v=>(1244-v)*.0095
 function panel(u,v,w,h,z,depth=0){
  const x=X(u+w/2),y=Y(v+h/2),W=w*.012,H=h*.0095
  if(depth)b(metal,x,y,z-depth/2,W,H,depth)
  const geo=new T.PlaneGeometry(W,H),uv=geo.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(u+w*uv.getX(i))/1254,1-(v+h*(1-uv.getY(i)))/1254)
  pon(geo,arte,x,y,z+.003)
 }
 b(ladrillo,0,5.5,-.62,15,11,13.76)
 panel(10,81,1234,732,7.5,1.23)
 panel(10,813,415,431,7.5,1.23);panel(830,813,414,431,7.5,1.23)
 panel(425,813,405,431,6.34)
 b(baldosa,0,.015,6.95,4.85,.03,1.3)
 for(const s of [-1,1]){
  b(negro,s*1.97,2,6.94,.94,4,1.3)
  panel(s<0?425:739,815,90,427,7.61)
  b(laton,s*1.49,2,7.62,.045,4,.07)
 }
 panel(12,31,1230,87,7.73,.27)
 panel(397,727,457,73,7.68,.2)
 for(const y of [410,707])for(const u of [266,627,987]){
  panel(u-118,y,236,21,8.22,.77)
  const x=X(u)
  for(const s of [-1,1]){
   b(negro,x+s*1.32,Y(y)+.45,7.88,.045,.92,.047)
   b(negro,x+s*1.32,Y(y)+.91,7.86,.05,.05,.7)
  }
  b(negro,x,Y(y)+.91,8.19,2.7,.045,.045)
  for(let i=-6;i<=6;i++)b(negro,x+i*.22,Y(y)+.45,8.19,.024,.92,.024)
 }
 for(const [u,v,w,h] of [[745,185,122,102],[1121,210,116,115],[392,470,130,110],[782,604,92,67],[1116,497,112,74],[351,919,64,107],[555,797,67,47]])panel(u,v,w,h,7.91,.45)
 const letras=dibujo(144,640,c=>{
  c.fillStyle='#0c2130';c.fillRect(0,0,144,640);c.strokeStyle='#966c45';c.lineWidth=6;c.strokeRect(5,5,134,630)
  c.font='bold 109px Georgia';c.textAlign='center';c.fillStyle='#93ffff';c.shadowBlur=21;c.shadowColor='#00ffff'
  Array.from('HOTEL').forEach((l,i)=>c.fillText(l,72,107+i*124))
 })
 for(const y of [6.7,9.7])b(negro,-6.23,y,8,.12,.16,1.3)
 b(azul,-6.23,8.2,8.59,1.14,4.5,.35)
 b(letras,-6.23,8.2,8.78,1.08,4.4,.05)
 const holo=dibujo(256,128,c=>{
  c.fillStyle='#00759199';c.fillRect(0,0,256,128);c.strokeStyle='#63ffff';c.lineWidth=5;c.strokeRect(3,3,250,122)
  c.fillStyle='#a1ffff';c.fillRect(41,32,10,66);c.fillRect(47,74,166,10);c.fillRect(202,78,10,20);c.fillRect(59,49,33,20);c.fillRect(98,43,114,26)
 })
 holo.transparent=true;holo.depthWrite=false;holo.blending=T.AdditiveBlending
 pon(new T.PlaneGeometry(2.2,1.1),holo,6.1,7.56,8.35)
 b(led,6.1,6.93,7.94,.49,.06,.09)
 const halo=dibujo(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#ffa33199');grad.addColorStop(1,'#ff880000');c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 pon(new T.PlaneGeometry(6,5).rotateX(-Math.PI/2),halo,0,.046,7.85)
 fin()
 return {arte,animar:time=>{holo.opacity=.8+.09*Math.sin(time*2);letras.color.setScalar(time%7<.085?.54:1)}}
}
