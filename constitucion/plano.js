import {pasajes,columnas,estero,oeste,este,limiteZ} from './trazado.js'

const escala=6.6,ancho=1380,alto=900
export const px=x=>ancho/2+(x-(este+oeste)/2)*escala
export const py=z=>alto/2+z*escala

export function coordenadas(r,x,y){
 return [(ancho*(x-r.left)/r.width-px(0))/escala,(alto*(y-r.top)/r.height-py(0))/escala]
}

// Mismos lotes, orientación de las entradas y pasajes que en el mundo 3D.
export function dibujarPlano(ctx,lotes,destinos,nombres,acento){
 ctx.save()
 ctx.fillStyle='#161824';ctx.fillRect(0,0,ancho,alto)
 ctx.textAlign='center'
 function rect(x,z,w,d,radio=0){
  ctx.beginPath()
  ctx.roundRect(px(x-w/2),py(z-d/2),w*escala,d*escala,radio)
 }
 for(const x of columnas)for(const z of [-34.5,34.5]){
  rect(x,z,59,59,9)
  ctx.fillStyle='#2a2c40';ctx.fill()
  ctx.strokeStyle='#535166';ctx.lineWidth=3;ctx.stroke()
 }
 rect(34.5,38,59,7);ctx.fillStyle='#161824';ctx.fill()
 for(const b of lotes){
  ctx.fillStyle=b.i===8?'#204e4b':b.i?acento(b.i)==='#ffcb78'?'#48383a':'#193842':'#38394d'
  rect(b.x,b.z,b.w,b.d,4);ctx.fill()
  ctx.strokeStyle='#1a1927';ctx.lineWidth=1.8;ctx.stroke()
 }
 ctx.beginPath()
 ctx.moveTo(px(pasajes[0]),py(6.5))
 for(const [x,z] of [[pasajes[0],20],[pasajes[1],20],[pasajes[1],6.5]])ctx.lineTo(px(x),py(z))
 ctx.lineJoin='round';ctx.strokeStyle='#9dade0';ctx.lineWidth=3
 ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])
 for(const b of destinos){
  const u=px(b.x),v=py(b.z),color=acento(b.i)
  const a=Math.sin(b.angle),c=Math.cos(b.angle)
  if(b.i!==8){
   const t=Math.min(Math.abs(b.w/(2*a)),Math.abs(b.d/(2*c)))
   ctx.fillStyle=color
   ctx.save()
   ctx.translate(u+t*a*escala,v+t*c*escala);ctx.rotate(-b.angle)
   ctx.fillRect(-12,-2,24,4);ctx.restore()
  }
  ctx.beginPath();ctx.roundRect(u-17,v-24,34,22,3);ctx.fillStyle=color;ctx.fill()
  ctx.fillStyle='#101926';ctx.font='900 18px Arial'
  ctx.fillText(String(b.i).padStart(2,'0'),u,v-6)
  ctx.font='bold 18px Arial';ctx.fillStyle='#fff1dd'
  const lineas=({3:['Mega','Drive-Thru'],5:['Hierba Verde'],10:['El','Fantasma'],15:['Comisaría','16']})[b.i]||[nombres[b.i]]
  lineas.forEach((linea,j)=>ctx.fillText(linea,u,v+19+j*19,b.w*escala-7))
 }
 ctx.font='bold 18px Arial';ctx.fillStyle='#f4debf'
 for(const x of columnas)ctx.fillText('AV. JUAN DE GARAY',px(x),py(0)+6)
 ctx.fillText('AV. BRASIL',px(34.5),py(38)+6)
 for(const [x,nombre] of [[estero,'SANTIAGO DEL ESTERO'],[0,'LIMA'],[limiteZ+.48,'GRAL. HORNOS']]){
  for(const z of [-34.5,34.5]){
   ctx.save();ctx.translate(px(x)+5,py(z));ctx.rotate(-Math.PI/2)
   ctx.fillText(nombre,0,0);ctx.restore()
  }
 }
 ctx.restore()
}
