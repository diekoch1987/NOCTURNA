import {almacen} from './garay.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {taller,dibujo} from './solid.js'
import {biblioteca,vidrieras} from './materiales.js'

export async function kiosco({g,x,z},solids,carpeta){
 const [asset,atlas]=await Promise.all([
  new GLTFLoader().loadAsync(new URL(carpeta+'fantasma.glb',import.meta.url).href),
  new T.TextureLoader().loadAsync(new URL('../recursos/carteles/fantasma-local.png',import.meta.url).href)
 ])
 atlas.colorSpace=T.SRGBColorSpace
 const vidrio=await vidrieras()
 const {b,fin,pon}=taller(g),{ladrillo,revoque,metal}=biblioteca()
 const color=color=>new T.MeshBasicMaterial({color})
 revoque.color.set(0x697699)
 const toldo=color(0x78152f)
 const hierro=color(0x201920),laton=color(0xad7451),cian=color(0x56faff),foco=color(0xffcd81)
 // Coordenadas UV del arte aprobado. Una textura compartida para los planos del local.
 const arte=new T.MeshBasicMaterial({map:atlas})
 function detalle(u,v,w,h,x,y,z,W,H){
  const geo=new T.PlaneGeometry(W,H),uv=geo.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(u+w*uv.getX(i))/atlas.image.width,1-(v+h*(1-uv.getY(i)))/atlas.image.height)
  pon(geo,arte,x,y,z)
 }
 b(ladrillo,0,3.95,-.35,10,7.9,14.3)
 b(revoque,0,5.48,7.15,10,4.84,.7)
 for(const s of [-1,1]){
  b(revoque,s*4,1.53,7.15,2,3.06,.7)
  detalle(1380,315,190,324,s*4,2.22,7.51,2,2.25)
  detalle(840,717,310,134,s*4,.55,7.52,2,1.1)
  b(hierro,s*3,1.6,7.49,.09,3.2,.18)
  if(s<0)detalle(369,395,141,283,s*3.59,2.13,7.535,.89,1.72)
  b(metal,s*4.67,3.92,7.56,.08,7.84,.11)
 }
 b(ladrillo,0,.54,7.14,6,1.08,.72)
 for(let j=-1;j<=1;j++)detalle(842,718,310,131,j*2,.54,7.51,2,1.08)
 b(metal,0,1.1,7.4,6.1,.11,.66)
 b(laton,0,1.13,7.74,6,.025,.02)
 almacen(g)
 b(vidrio(2),0,1.9,6.88,5.98,1.64,.06)
 b(toldo,0,3.15,7.95,6.35,.09,1.11,.31)
 b(toldo,0,2.93,8.47,6.38,.19,.075)
 b(foco,0,2.82,8.29,5.99,.045,.076)
 for(let i=0;i<=12;i++)b(hierro,-3.12+i*.52,3.205,7.95,.014,.02,1.095,.31)
 for(const s of [-1,1]){
  b(cian,2.46+s*.47,1.91,7.44,.018,1.4,.02)
  for(let j=0;j<3;j++)b(hierro,s*(2.12+j*.32),1.92,7.55,.034,1.54,.04)
 }
 b(metal,0,2.96,7.33,6.12,.7,.51)
 detalle(534,390,820,76,0,2.96,7.595,6.06,.66)
 for(let i=0;i<6;i++)b(hierro,0,2.66+i*.11,7.61,6.06,.014,.02)
 b(foco,0,2.6,7.48,5.85,.022,.05)
 detalle(626,696,187,116,-1.73,.73,7.56,1.42,.83)
 b(hierro,2.28,.27,7.8,.98,.54,.58)
 detalle(1177,726,177,159,2.28,.48,8.1,1.06,.96)
 solids.push({x:x+2.28,z:z+7.82,w:1.1,d:.62})
 const logo=asset.scene.getObjectByProperty('isMesh',true)
 logo.geometry.center();logo.scale.setScalar(5.78)
 logo.material=new T.MeshBasicMaterial({map:logo.material.map,color:new T.Color(1.75,1.75,1.75)})
 logo.position.set(0,4.38,7.83);g.add(logo)
 // Balcón de hierro sobre el cartel
 b(metal,0,5.56,7.83,9.96,.18,1.15)
 for(let i=-2;i<=2;i++){
  b(hierro,i*1.85,6.65,7.53,1.43,2.1,.11)
  b(i%2?laton:hierro,i*1.85,6.65,7.61,1.25,1.91,.04)
  b(hierro,i*1.85,6.65,7.65,.068,2,.04)
 }
 for(let i=-24;i<=24;i++)b(hierro,i*.2,6.1,8.35,.033,1,.033)
 b(hierro,0,6.61,8.35,9.9,.074,.076)
 for(const s of [-1,1]){
  b(hierro,s*3.23,3.6,7.78,.1,.1,.59)
  pon(new T.SphereGeometry(.14,12,8),foco,s*3.23,3.46,8)
 }
 const halo=dibujo(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#ff613a88');grad.addColorStop(1,'#ff431100')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 pon(new T.PlaneGeometry(8,5).rotateX(-Math.PI/2),halo,0,.029,7.98)
 fin()
}
