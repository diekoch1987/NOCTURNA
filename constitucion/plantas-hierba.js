import * as T from 'three'
import {taller} from './solid.js'

const color=c=>new T.MeshBasicMaterial({color:c})
const arcilla=color(0x964826),tierra=color(0x271716),borde=color(0xc67c46),rama=color(0x563419)
const limon=color(0xfbc320),sol=color(0xffed9b)
const verde=[0x1f3213,0x485410,0x768016,0xa29a22,0x505410,0x262f0c]
const salvia=[0x455335,0x6f814c,0xc9c78c,0x989967]
const flores=[0xffedd6,0xfadc83,0xfff5df],lila=[0x683167,0xac6aa2,0xe5ace8]
const tonos=new Map([...verde,...salvia,...flores,...lila].map(c=>[c,new T.Color(c)]))

export function botanica(local,jardineras,atlas,panel){
 const grupo=new T.Group()
 grupo.name='Jardín de Hierba Verde'
 local.add(grupo)
 const {b,pon,fin}=taller(grupo)
 let semilla=576
 const rnd=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 // Un solo lote para las hojas, con nervaduras, pliegues y puntas iluminadas.
 const xyz=[],col=[],tri=[]
 function hoja(x,y,z,a,l,ancho,h,paleta){
  const i=xyz.length/3,c=Math.cos(a),s=Math.sin(a)
  const luz=tonos.get(paleta[Math.floor(rnd()*paleta.length)])
  function punto(t,k,alto,f){
   xyz.push(x+c*l*t-s*ancho*k,y+t*h+alto*ancho,z+s*l*t+c*ancho*k)
   col.push(luz.r*f,luz.g*f,luz.b*f)
  }
  punto(0,0,0,.29);punto(.46,-1,.71,.5);punto(.46,0,1.37,1.4);punto(.46,1,.5,.87);punto(1,0,0,1.04)
  tri.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3)
 }
 function tallo(ax,ay,az,x,y,z,r,mat=rama){
  const eje=new T.Vector3(x-ax,y-ay,z-az)
  const geo=new T.CylinderGeometry(r*.6,r,eje.length(),5)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),eje.normalize()))
  pon(geo,mat,(x+ax)/2,(y+ay)/2,(z+az)/2)
 }
 function maceta(x,y,z,r){
  const h=r*1.64
  const geo=new T.CylinderGeometry(r,r*.71,h,16,1,true)
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.51+uv.getX(i)*.48,.54+uv.getY(i)*.205)
  pon(geo,atlas,x,y+h/2,z)
  pon(new T.CylinderGeometry(r*1.05,r*1.02,.06,16),arcilla,x,y+h,z)
  pon(new T.CylinderGeometry(r*.92,r*.92,.04,16),tierra,x,y+h+.023,z)
 }
 function cascada(x,y,z,h){
  for(let j=0;j<4;j++){
   const n=6+Math.round(h*14*rnd()),u=x+(j-1.5)*.087
   const largo=h*(.32+.68*rnd())
   tallo(u,y,z,u,y-largo,z+.048,.009)
   for(let k=0;k<n;k++){
    const t=k/n
    hoja(u+.052*Math.sin(k),y-largo*t,z+.04*t,Math.PI*(k%2)+rnd()-.45,.071+rnd()*.092,.034+rnd()*.026,-.075-rnd()*.09,verde)
   }
  }
 }
 function roseta(x,y,z,r,paleta){
  for(let k=0;k<34;k++){
   const t=(k+1)/34
   hoja(x,y,z,k*2.4,r*(.1+.79*t),r*(.082+.066*rnd()),r*(1.25-1.51*t+.27*rnd()),paleta)
  }
 }
 function flor(x,y,z,violeta){
  for(let k=0;k<7;k++){
   const a=k*2.4,l=.046+.127*rnd(),h=.16+rnd()*.34
   const u=x+l*Math.sin(a),v=z+l*Math.cos(a)
   tallo(x,y,z,u,y+h,v,.007)
   if(violeta){
    for(let j=0;j<12;j++)hoja(u,y+h+.015*j,v,j*2.4,.035-j*.0015,.015,.04,lila)
   }else for(let j=0;j<5;j++)hoja(u,y+h,v,j*1.26,.037,.014,.018,flores)
  }
 }
 const arbol=jardineras[0]
 maceta(arbol.u,.018,arbol.z,.39)
 roseta(arbol.u,.69,arbol.z,.33,verde)
 tallo(arbol.u,.62,arbol.z,arbol.u+.05,1.65,arbol.z,.067)
 for(let j=0;j<14;j++){
  const a=j*2.4,r=.25+.35*rnd(),x=arbol.u+Math.cos(a)*r,z=arbol.z+Math.sin(a)*r*.6
  const y=1.53+.78*rnd()
  tallo(arbol.u+.04,1.1+j*.026,arbol.z,x,y,z,.028)
  for(let k=0;k<21;k++)hoja(x,y+.16*rnd(),z,k*2.4,.17+.21*rnd(),.049+.053*rnd(),.19-.41*rnd(),verde)
  if(j%3===0){
   pon(new T.SphereGeometry(.081,9,7).scale(.92,1.3,1),limon,x,y-.05,z+.18)
   pon(new T.SphereGeometry(.028,6,4),sol,x-.029,y+.005,z+.236)
  }
 }
 for(const {u,z,w,d} of jardineras.slice(1)){
  b(arcilla,u,.24,z,w,.45,d)
  panel(atlas,u,.245,z+d/2+.004,w,.443,632,316,1248,580,0,pon)
  for(const lado of [-1,1]){
   const geo=new T.PlaneGeometry(d,.443).rotateY(lado*Math.PI/2),uv=geo.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(911+237*uv.getX(i))/1254,1-(580-264*uv.getY(i))/1254)
   pon(geo,atlas,u+lado*(w/2+.004),.245,z)
  }
  b(borde,u,.469,z,w+.045,.045,d+.031)
  b(tierra,u,.49,z,w-.044,.03,d-.042)
  for(let j=0;j<6;j++){
   const x=u+w*((j+.5)/6-.5),lavanda=j===(u<0?3:4)
   roseta(x,.51,z,.39+.18*rnd(),u>0&&j===1?salvia:verde)
   if(lavanda||j%2===1){
    flor(x,.66,z,lavanda)
    flor(x-.09,.64,z+.09,lavanda)
   }
   if(j===2||j===5)cascada(x,.68,z+d*.54,.58)
  }
 }
 for(const [x,h] of [[-2.94,1.46],[-1.27,.68],[2.58,.93],[3.59,1.36]]){
  maceta(x,5.67,.51,.196)
  roseta(x,5.99,.55,.52,verde)
  cascada(x,6.31,.83,h)
  if(x>2){
   flor(x,6.08,.82,false)
   flor(x+.13,6.06,.78,false)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(tri)
 grupo.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 fin()
}
