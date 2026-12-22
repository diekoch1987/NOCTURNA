import * as T from 'three'

let sombra
export function huella(parent,x,z,color,w,d,y=.04){
 if(!sombra){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'white');grad.addColorStop(.46,'#ffffffab');grad.addColorStop(1,'#ffffff00')
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
  sombra=new T.CanvasTexture(canvas)
 }
 const plano=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
  map:sombra,color,transparent:true,opacity:.83,depthWrite:false,
  blending:color?T.AdditiveBlending:T.NormalBlending
 }))
 plano.position.set(x,y,z);plano.rotation.x=-Math.PI/2;parent.add(plano)
 return plano
}
