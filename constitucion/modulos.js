// Piezas en metros. El frente del módulo mira a +Z. Se hornean los tonos por
// cara y los bordes de tinta una vez, sin crear materiales por cada color.
import * as T from 'three'
export const tinta=0x191924, acero=0x465268, bronce=0xb38151, luz=0xffdb92, led=0x80edfa
const tex=document.createElement('canvas')
tex.width=tex.height=1024
const ctx=tex.getContext('2d'), mapa=new T.CanvasTexture(tex)
mapa.colorSpace=T.SRGBColorSpace
mapa.anisotropy=4
const mate=new T.MeshBasicMaterial({map:mapa,vertexColors:true})
const etiquetas=new Map()
let semilla=113
function azar(){semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return semilla/4294967296}
ctx.fillStyle='white';ctx.fillRect(0,0,1024,128)
for(let i=0;i<3600;i++){
 ctx.fillStyle=i%5?'#15162915':'#20213236'
 ctx.fillRect(azar()*254,azar()*128,azar()*4,azar()**4*10+1)
}
for(const x of [0,256]){
 ctx.strokeStyle='#14112d9a';ctx.lineWidth=6;ctx.strokeRect(x+2,2,252,124)
 ctx.strokeStyle='#10182a30';ctx.lineWidth=9;ctx.strokeRect(x+5,5,246,118)
}
const grad=ctx.createLinearGradient(0,0,0,128)
grad.addColorStop(0,'#61566d');grad.addColorStop(.25,'#fff2da')
grad.addColorStop(.68,'#ffa35a');grad.addColorStop(1,'#642f30')
ctx.fillStyle=grad;ctx.fillRect(512,0,256,128)
for(let i=0;i<16;i++){
 ctx.fillStyle='#260e243b';ctx.fillRect(512+i*16,0,4,128)
}
// Moteado del follaje, con luces en las puntas y sombra bajo la copa.
for(let i=0;i<1620;i++){
 ctx.fillStyle=i%4?'#16282468':'#2a14344a'
 ctx.fillRect(768+azar()*247,azar()*119,2+azar()*9,2+azar()*5)
}
function rotulo(texto,fg,bg){
 const clave=texto+fg+bg
 if(etiquetas.has(clave))return etiquetas.get(clave)
 const id=8+etiquetas.size
 if(id>=64)throw Error('Atlas de rótulos lleno')
 const x=id%4*256,y=Math.floor(id/4)*64
 ctx.fillStyle=bg;ctx.fillRect(x,y,256,64)
 ctx.fillStyle=fg;ctx.textAlign='center';ctx.font='900 43px sans-serif'
 ctx.save();ctx.translate(x+128,y+47);ctx.scale(232/ctx.measureText(texto).width,1);ctx.fillText(texto,0,0);ctx.restore()
 etiquetas.set(clave,id);mapa.needsUpdate=true
 return id
}
const caja=new T.BoxGeometry(),plano=new T.PlaneGeometry(),cil=new T.CylinderGeometry(.5,.5,1,10)
const copa=new T.IcosahedronGeometry(.5)
export function lote(g,nombre){
 const pos=[],rgb=[],uv=[],indices=[],v=new T.Vector3(),c=new T.Color()
 let ca=1,sa=0,x0=0,z0=0
 function eje(x,z,a=0){ca=Math.cos(a);sa=Math.sin(a);x0=x;z0=z}
 function pieza(geo,col,x,y,z,w,h,d,roll=0,id=1){
  const {position:p,normal,uv:u}=geo.attributes,base=pos.length/3
  const cos=Math.cos(roll),sin=Math.sin(roll)
  c.set(col)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i)
   const X=x+w*v.x*cos-h*v.y*sin,Z=z+d*v.z
   pos.push(x0+ca*X+sa*Z,y+h*v.y*cos+w*v.x*sin,z0+ca*Z-sa*X)
   const k=id>=8?1:.79+.21*normal.getZ(i)+.21*normal.getY(i)-.16*normal.getX(i)
   rgb.push(c.r*k,c.g*k,c.b*k)
   uv.push((id%4*256+3+250*u.getX(i))/1024,1-(Math.floor(id/4)*64+3+(1-u.getY(i))*(id>=8?58:122))/1024)
   if(!geo.index)indices.push(base+i)
  }
  if(geo.index)for(const i of geo.index.array)indices.push(base+i)
 }
 function b(...args){pieza(caja,...args)}
 function tubo(col,x,y,z,w,h,r=0){pieza(cil,col,x,y,z,w,h,w,r)}
 function hoja(col,x,y,z,w,h,d,r=0){pieza(copa,col,x,y,z,w,h,d,r,3)}
 function cartel(text,x,y,z,w,h,fg='#ffe5a4',bg='#161928'){
  pieza(plano,0xffffff,x,y,z,w,h,1,0,rotulo(text,fg,bg))
 }
 function arco(col,x,y,z,r,ancho,prof,inicio=0,fin=Math.PI,n=16){
  const paso=(fin-inicio)/n
  for(let j=0;j<n;j++){
   const a=inicio+(j+.5)*paso
   b(col,x+r*Math.cos(a),y+r*Math.sin(a),z,ancho,2*(r+ancho/2)*Math.tan(paso/2),prof,a)
  }
 }
 function maceta(x,y,z,r=.38){
  tubo(0x884939,x,y+r*.54,z,r*1.55,r*1.08)
  tubo(0xbb7255,x,y+r,z,r*1.8,r*.22)
  for(let j=-3;j<=3;j++)hoja([0x386250,0x608858,0x95a651][(j+3)%3],x+j*r*.26,y+r*1.51,z+.27*r*Math.sin(j*7),r*.48,r*1.76,r*.52,-j*.36)
 }
 function fin(){
  const geo=new T.BufferGeometry()
  for(const [k,a,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,n))
  geo.setIndex(indices);geo.computeBoundingSphere()
  const o=new T.Mesh(geo,mate);o.name=nombre;g.add(o)
  return o
 }
 return {eje,b,tubo,hoja,cartel,arco,maceta,fin}
}

// Bodegón de mostrador, con un hueco central para atención al público.
export function gondola({b,cartel},x,y,z,w,n=4){
 const tonos=[0xef9346,0x832f3d,0xcdad5f,0x228e96,0xcb4631,0xefe3ae,0x2e5683]
 b(0x362234,x,y+n*.32/2,z-.13,w,n*.32,.08)
 const cantidad=Math.floor(w/.19)
 for(let j=0;j<n;j++){
  b(acero,x,y+.32*j,z,w,.05,.31)
  b(luz,x,y+.32*j-.031,z+.13,w,.018,.024)
  for(let k=0;k<cantidad;k++){
   const a=x+w*((k+.5)/cantidad-.5),h=.19+.085*Math.sin(j*19+Math.floor(k/3))**2
   b(tonos[(j*3+Math.floor(k/3))%7],a,y+j*.32+h/2+.03,z+.025,.166,h,.14)
   b(0xffe6ba,a,y+j*.32+.13,z+.1,.14,.046,.01)
  }
 }
 b(tinta,x,y+.32*n,z,w,.075,.34)
}
