import {recreativas,instalaciones} from './garay.js'
import * as T from 'three'
import {taller,placa,dibujo} from './solid.js'

export const piso=4.8, terraza=8.4
export function club(root,{metal,ladrillo,hormigon,iron}){
 const sala=new T.Group(),techo=new T.Group()
 root.add(sala,techo);sala.position.y=piso;techo.position.y=terraza
 const mat=color=>new T.MeshBasicMaterial({color})
 const oro=mat(0xb37c43),luz=mat(0xffcb76),paño=mat(0x126457),madera=mat(0x593728),negro=mat(0x141719),rojo=mat(0x742e2c)
 const {b,pon,fin}=taller(sala),paredes=[],limites=[]
 function obst(x,z,w,d){limites.push([x,z,w/2+.31,d/2+.31])}
 // El vidrio iluminado solo se ve desde la calle. Desde el billar se ve el barrio.
 const cristal=dibujo(384,192,(c,w,h)=>{
  const luz=c.createLinearGradient(0,0,0,h)
  luz.addColorStop(0,'#492239');luz.addColorStop(.42,'#ce7036');luz.addColorStop(1,'#462035')
  c.fillStyle=luz;c.fillRect(0,0,w,h)
  for(const x of [85,288]){
   const brillo=c.createRadialGradient(x,90,3,x,90,90)
   brillo.addColorStop(0,'#ffeda1');brillo.addColorStop(1,'#ff8d1800')
   c.fillStyle=brillo;c.fillRect(x-90,0,180,h)
   c.fillStyle='#241b2d';c.fillRect(x-2,0,4,62)
   c.beginPath();c.ellipse(x,67,28,13,0,Math.PI,2*Math.PI);c.fill()
   c.fillStyle='#fff0a1';c.fillRect(x-25,67,50,5)
  }
  c.fillStyle='#1e192a';c.fillRect(0,135,w,6)
  for(let i=0;i<12;i++)c.fillRect(i*32,135,5,57)
  c.fillRect(0,0,w,9);c.fillRect(0,h-9,w,9)
 })
 // Cerramientos recortables desde el interior
 for(const [x,z,a,w,visible] of [[8,-17,-Math.PI/2,12,p=>p.x>8.4],[17,-8,0,12,p=>p.z< -8.4],[9.5,-9.5,-Math.PI/4,4.24,p=>p.x-p.z>19.5],[23,-15.5,Math.PI/2,15,p=>p.x<22.6],[17.5,-23,Math.PI,11,p=>p.z> -22.6],[9,-23,Math.PI,2,p=>p.z> -22.6]]){
  const g=new T.Group();sala.add(g);paredes.push([g,visible])
  const wall=taller(g),v=wall.b;wall.eje(x,z,a)
  v(ladrillo,0,.52,0,w,1.04,.26)
  v(madera,0,1.04,0,w,.1,.36)
  v(iron,0,3.23,0,w,.74,.27)
  v(oro,0,2.91,0,w,.05,.32)
  if(a>0)v(ladrillo,0,1.96,0,w,1.84,.25)
  else{
   const tramos=w<5?1:3
   for(let i=0;i<tramos;i++){
    wall.pon(new T.PlaneGeometry(w/tramos,1.8),cristal,w*((i+.5)/tramos-.5),1.97,0)
   }
   for(let i=0;i<=4*tramos;i++)v(negro,w*(i/(4*tramos)-.5),1.97,0,i%4===0?.18:.065,1.9,.14)
   v(negro,0,2.49,0,w,.055,.14)
   v(placa(w<5?'BILLAR':'SALA DE JUEGOS','#ffcc78','#271e1a'),0,3.25,.16,Math.min(5,w-.4),.54,.06)
   for(const s of [-1,1])v(luz,s*w*.45,3.21,.16,.12,.4,.09)
  }
  wall.fin()
 }
 const sueloClub=hormigon.clone()
 sueloClub.color.setHex(0x77494b)
 b(sueloClub,15.5,.015,-15.5,14.5,.025,8)
 const halo=dibujo(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#ffe09a90');grad.addColorStop(1,'#e4974500')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 })
 halo.transparent=true;halo.depthWrite=false;halo.blending=T.AdditiveBlending
 for(const x of [12,17]){
  pon(new T.PlaneGeometry(5,6.8).rotateX(-Math.PI/2),halo,x,.034,-15.4)
  const z=-15.4
  obst(x,z,2,3.6)
  for(const u of [-.8,.8])for(const v of [-1.52,1.52])b(madera,x+u,.4,z+v,.22,.8,.22)
  b(madera,x,.82,z,2,.32,3.6);b(oro,x,.91,z,2.01,.04,3.61)
  b(paño,x,.99,z,1.82,.04,3.42)
  for(const s of [-1,1])for(const v of [-1.65,0,1.65])pon(new T.CylinderGeometry(.09,.09,.02,12),negro,x+s*.88,1.013,z+v)
  for(let i=0;i<10;i++)pon(new T.SphereGeometry(.057,10,8),[rojo,luz,negro,oro][i%4],x+.65*Math.sin(i*7),1.067,z-1.3+i*.28)
  b(oro,x+.94,1.01,z,.036,.036,2.48)
  for(const v of [-.78,.78]){
   b(negro,x,3.13,z+v,.035,.96,.035)
   pon(new T.CylinderGeometry(.15,.46,.32,12),paño,x,2.65,z+v)
   pon(new T.CylinderGeometry(.42,.42,.045,12),luz,x,2.48,z+v)
  }
 }
 b(madera,21, .58,-15,1,1.16,6);b(oro,21,1.17,-15,1.12,.08,6.12)
 obst(21,-15,1.12,6.12)
 for(let i=0;i<4;i++){
  const z=-17.25+1.5*i
  pon(new T.CylinderGeometry(.065,.14,.74,10),oro,19.95,.38,z)
  pon(new T.CylinderGeometry(.33,.33,.14,16),rojo,19.95,.8,z)
  obst(19.95,z,.6,.6)
  b(luz,21,1.34,z,.16,.25,.16)
 }
 b(placa('SOLID   /   CLUB DE BARRIO'),15,2.21,-22.82,4.5,.56,.05)
 const juegos=new T.Group();sala.add(juegos)
 recreativas(juegos,obst)
 instalaciones(techo)
 // Segundo tramo, sube hacia el este.
 for(let i=0;i<24;i++)b(madera,13+(i+.5)/3,(i+1)*.075,-21.55,1/3,(i+1)*.15,2.1)
 for(let i=0;i<24;i++)b(oro,13+i/3,(i+1)*.15,-21.55,.04,.035,2.1)
 b(metal,21.85,1.8,-21.55,1.7,3.6,2.1)
 b(placa('TERRAZA   ›'),14,2.8,-22.78,2.7,.45,.06)
 fin()
 const shape=new T.Shape()
 for(const [i,[x,z]] of [[8,11],[11,8],[23,8],[23,23],[21,23],[21,20.5],[13,20.5],[13,23],[8,23]].entries())i?shape.lineTo(x,z):shape.moveTo(x,z)
 const geo=new T.ShapeGeometry(shape),uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.6,uv.getY(i)/3.6)
 techo.add(new T.Mesh(geo.rotateX(-Math.PI/2),hormigon))
 const roof=taller(techo),t=roof.b
 for(const [x,z,a,w] of [[8,-17,-Math.PI/2,12],[17,-8,0,12],[9.5,-9.5,-Math.PI/4,4.24],[23,-15.5,Math.PI/2,15],[15.5,-23,Math.PI,15],[17,-20.5,0,8],[13,-21.75,Math.PI/2,2.5]]){
  roof.eje(x,z,a)
  for(const y of [.11,.74])t(iron,0,y,0,w,.067,.064)
  for(let i=0;i<=w;i+=.45)t(metal,i-w/2,.41,0,.034,.69,.034)
 }
 roof.eje(0,0)
 for(const x of [17,19]){
  t(metal,x,.43,-19,1.7,.86,1.25)
  for(let i=0;i<8;i++)t(iron,x,.15+i*.081,-18.35,1.44,.045,.084)
 }
 for(let n=0;n<5;n++)t(rojo,8.45,.025,-16.5+n*.5,.4,.04,.24)
 roof.fin()
 function altura(x,z,y){
  if(x-z<19.48||x<8.35||x>22.65||z< -23||z> -8.35)return null
  if(z< -20.5&&x>=13){
   const h=x>=21?terraza:piso+(x-13)*.45
   return Math.abs(h-y)<.22?h:null
  }
  if(y>terraza-.22){
   if(x>15.8&&x<20.2&&Math.abs(z+19)<.98)return null
   if((x>19.54&&Math.abs(z+11)<1.47)||(x>21.58&&z> -15.5)||(x>11.3&&x<14.7&&z> -9.28))return null
   return terraza
  }
  if(Math.abs(y-piso)>.22||limites.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return null
  return piso
 }
 function actualizar(cam,y){
  const dentro=y>0&&y<terraza
  techo.visible=!dentro
  juegos.visible=!dentro||cam.position.z< -9.85||cam.position.x<13||cam.position.x>18.5
  for(const [g,ver] of paredes)g.visible=!dentro||ver(cam.position)
 }
 return {altura,actualizar}
}
