import {lote as modulos,gondola} from './modulos.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {taller,placa,dibujo} from './solid.js'
import {biblioteca} from './materiales.js'

// El frente mira a Santiago del Estero. +Z local es este y +X local es norte.
export async function estacion(scene,lote,solids,carpeta){
 const root=new T.Group(),roof=new T.Group(),office=new T.Group()
 scene.add(root);root.add(roof,office)
 root.position.set(lote.x,0,lote.z);root.rotation.y=lote.angle
 const obst=(x,z,w,d)=>solids.push({x:lote.x+z,z:lote.z-x,w:d,d:w})
 const base=taller(root),top=taller(roof),shop=taller(office)
 const {b}=base,t=top.b,c=shop.b
 const color=color=>new T.MeshBasicMaterial({color})
 const {hormigon,metal,asfalto}=biblioteca()
 const dark=color(0x151d2c),steel=color(0x344158),blue=color(0x133e90),cyan=color(0x22dafa),gold=color(0xff9b0e),white=color(0xe3fbff),warm=color(0xffcb81)
 b(asfalto,0,.006,0,15,.012,15)
 for(const x of [-6.2,-2.9,.4,3.7])b(gold,x,.016,3,.065,.005,6)
 for(let i=-7;i<7;i++)b(steel,i+.5,.018,6.8,.95,.008,.14)
 // Marquesina y vigas
 t(dark,0,4.66,1,14.7,1.12,12.4)
 t(metal,0,4.09,1,14.5,.06,12.2)
 for(let i=0;i<4;i++){
  const w=i%2?12.4:14.7
  top.eje(0,1,i*Math.PI/2)
  const z=(i%2?7.35:6.2)+.015
  t(steel,0,5.19,z,w,.06,.05)
  t(cyan,0,4.23,z,w,.068,.06)
  for(const s of [-1,1])t(gold,s*(w/2-.73),4.23,z+.04,1.46,.083,.055)
 }
 top.eje(0,0)
 for(const x of [-5.9,-2.6,.7,4]){
  t(dark,x,4,1,.14,.18,12)
  for(const z of [-2,1.5,5]){
   t(steel,x,3.91,z,1.3,.09,.64)
   t(white,x,3.85,z,1.15,.04,.5)
  }
 }
 const glb=await new GLTFLoader().loadAsync(new URL(carpeta+'cole.glb',import.meta.url).href)
 const logo=glb.scene.getObjectByProperty('isMesh',true)
 logo.geometry.center();logo.geometry.computeBoundingBox()
 const size=logo.geometry.boundingBox.getSize(new T.Vector3())
 logo.scale.setScalar(Math.min(5/size.x,1.03/size.y))
 logo.material=new T.MeshBasicMaterial({map:logo.material.map,color:new T.Color(1.7,1.7,1.7)})
 logo.position.set(-1.76,4.73,7.32);roof.add(logo)
 for(const s of [-1,1]){
  const copy=logo.clone();copy.rotation.y=s*Math.PI/2;copy.position.set(s*7.46,4.73,3);roof.add(copy)
 }
 const marca=dibujo(768,180,(ctx,w,h)=>{ctx.fillStyle='#151d2c';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffba38';ctx.font='italic 1000 178px Arial';ctx.textAlign='center';ctx.fillText('COLE',384,155,720)})
 t(marca,.42,4.73,7.25,4.12,.83,.045)
 const pool=dibujo(128,128,ctx=>{const grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#74dfff66');grad.addColorStop(1,'#408fff00');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)})
 pool.transparent=true;pool.depthWrite=false;pool.blending=T.AdditiveBlending
 for(const x of [-4.5,-1.3,2.2,5.4])base.pon(new T.PlaneGeometry(4.4,7).rotateX(-Math.PI/2),pool,x,.023,3.5)
 for(const x of [-2.9,3.7]){
  b(hormigon,x,2,-1,.45,4,.45);b(blue,x,.54,-1,.5,1.08,.5);b(gold,x,1.06,-1,.51,.09,.51)
  obst(x,-1,.5,.5)
 }
 // Islas de carga
 const screen=placa('⚡  86 %','#8effff','#001827')
 for(const [i,x] of [-2.9,.4].entries()){
  obst(x,3,1,3.1)
  b(steel,x,.1,3,1,.2,3.1)
  b(dark,x,1.23,3,.88,2.1,.72)
  b(steel,x,2.3,3,.9,.13,.75)
  b(placa('COLE   0'+(i+1),'#ffaf23','#101621'),x,2.13,3.37,.8,.19,.03)
  b(cyan,x-.23,1.13,3.37,.24,1.58,.035)
  b(gold,x+.11,.66,3.38,.29,.72,.04,0,-.28)
  b(screen,x+.13,1.68,3.38,.48,.21,.05)
  for(const s of [-1,1]){
   const path=new T.CatmullRomCurve3([[.42,1.9],[.65,1.64],[.64,.42],[.48,.39],[.45,1.29]].map(([u,y])=>new T.Vector3(u*s,y,0)))
   base.pon(new T.TubeGeometry(path,24,.036,6,false),dark,x,0,3)
   b(gold,x,.48,3+s*1.26,.13,.8,.13);b(dark,x,.66,3+s*1.26,.14,.12,.14)
  }
 }
 // Cabina vidriada
 obst(4.5,.3,5,5)
 c(dark,4.5,1.8,.3,5,3.6,5)
 const glass=dibujo(768,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#995634');g.addColorStop(.4,'#ffd88d');g.addColorStop(1,'#a96033')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#764328';ctx.fillRect(60,45,165,141);ctx.fillRect(523,48,150,180)
  ctx.fillStyle='#ffdfa3';ctx.fillRect(67,52,151,127)
  ctx.fillStyle='#654531';for(let i=0;i<9;i++)ctx.fillRect(83,68+i*12,112,3)
  for(let i=0;i<6;i++)ctx.fillRect(528,55+i*31,140,4)
  ctx.fillStyle='#231c20';ctx.fillRect(237,149,139,88);ctx.fillRect(299,230,14,26);ctx.fillRect(415,174,22,82)
  ctx.fillStyle='#fff4c0';ctx.fillRect(260,6,231,9)
 })
 for(let i=0;i<4;i++){
  shop.eje(4.5,.3,i*Math.PI/2)
  c(blue,0,.56,2.52,5,1.12,.06)
  for(let j=0;j<20;j++)c(dark,j*.25-2.5,.56,2.56,.012,1.12,.02)
  for(let j=0;j<6;j++)c(dark,0,j*.22,2.56,5,.012,.02)
  c(gold,0,.77,2.55,5,.19,.02)
  c(glass,0,2.06,2.53,4.88,1.8,.05)
  for(let j=-2;j<=2;j++)c(steel,j*1.22,2.05,2.58,.055,1.84,.08)
  c(steel,0,1.12,2.58,5,.09,.2)
  c(warm,0,3,2.58,4.85,.04,.05)
 }
 shop.eje(0,0)
 c(placa('COLE 24    /    CAJA'),4.5,3.31,2.84,2.52,.4,.05)
 c(steel,6.26,1.43,2.91,1.09,2.86,.09)
 c(glass,6.26,1.89,2.97,.92,1.58,.04);c(warm,5.89,1.22,3,.05,.37,.06)
 const vitrina=modulos(office,'COLE 24 · autoservicio')
 for(const x of [2.72,4.28])gondola(vitrina,x,1.21,2.96,1.4,4)
 vitrina.fin()
 const servicio=modulos(root,'COLE · suministro')
 for(const x of [-2.9,3.7]){
  for(const s of [-1,1]){
   servicio.b(0x797989,x+s*.75,2.78,-1,.37,2.84,.48,-s*.59)
   servicio.b(0xffb51a,x+s*.75,2.78,-.74,.065,2.84,.04,-s*.59)
  }
 }
 for(const x of [-5.9,-4.49]){
  obst(x,-6.4,1.32,1.38)
  servicio.b(0x3a4a5c,x,1.34,-6.4,1.32,2.68,1.38)
  servicio.cartel('ALTA TENSIÓN',x,1.69,-5.69,1.07,.28)
  for(let j=0;j<6;j++)servicio.b(0x151524,x,.41+j*.12,-5.69,.87,.06,.07)
 }
 servicio.fin()
 base.fin();shop.fin();top.fin()
 const hit=new T.Vector3()
 const bounds=(x,z,w,d,y,h)=>new T.Box3(new T.Vector3(lote.x+z-d/2,y,lote.z-x-w/2),new T.Vector3(lote.x+z+d/2,h,lote.z-x+w/2))
 const canopy=bounds(0,1,14.8,12.6,3.8,5.25),booth=bounds(4.5,.3,5.3,5.4,0,3.6)
 return (room,ray,aim,r)=>{
  root.visible=!room&&Math.hypot(aim.x-lote.x,aim.z-lote.z)<72
  const visible=box=>!ray.intersectBox(box,hit)||hit.distanceTo(aim)>r
  roof.visible=visible(canopy);office.visible=visible(booth)
 }
}
