import * as T from 'three'
import {mergeGeometries} from '../vendor/utils/BufferGeometryUtils.js'

// Luz indirecta estilizada, integrada en dos lotes por sector. No se vuelve
// a dibujar la escena para obtener brillos ni se multiplica el número de luces.
const lienzo=document.createElement('canvas')
lienzo.width=lienzo.height=128
const c=lienzo.getContext('2d'),grad=c.createRadialGradient(64,64,0,64,64,63)
for(const [t,a] of [[0,1],[.16,.68],[.42,.29],[.76,.059],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')')
c.fillStyle=grad;c.fillRect(0,0,128,128)
const mapa=new T.CanvasTexture(lienzo)
const aditivo=new T.MeshBasicMaterial({map:mapa,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true})
export function luces(g){
 const piezas=[]
 function foco(x,y,z,w,h,tono,intensidad,angulo=null){
  const plano=new T.PlaneGeometry(w,h)
  if(angulo===null)plano.rotateX(-Math.PI/2)
  else plano.rotateY(angulo)
  plano.translate(x,y,z)
  const col=new T.Color(tono).multiplyScalar(intensidad**2.2)
  plano.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill(col.toArray()).flat(),3))
  piezas.push(plano)
 }
 function fin(){
  const mesh=new T.Mesh(mergeGeometries(piezas),aditivo)
  mesh.name='Rebotes';g.add(mesh)
 }
 return {foco,fin}
}
export function madrugada(g){
 const cielo=new T.SphereGeometry(189,32,24)
 const p=cielo.attributes.position,tonos=[]
 for(let i=0;i<p.count;i++){
  const t=p.getY(i)/189
  const col=new T.Color(0x254261).lerp(new T.Color(0x080e24),T.MathUtils.smoothstep(t,0,.53))
  tonos.push(...col.toArray())
 }
 cielo.setAttribute('color',new T.Float32BufferAttribute(tonos,3))
 const boveda=new T.Mesh(cielo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.BackSide,depthWrite:false}))
 boveda.renderOrder=4;g.add(boveda)
}
