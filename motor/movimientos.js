import {adaptarPistas} from "./nocturna.js"
import * as T from 'three'

// Cada banco corresponde al esqueleto de un GLB. Cabecera JSON seguida de
// fotogramas de 16 bits: altura de pelvis y cuaterniones locales por hueso.
export async function movimientos(root,model){
 const url=new URL('../recursos/movimientos/'+model+'.bin',import.meta.url)
 const res=await fetch(url)
 if(!res.ok)throw Error('No se pudo cargar '+url)
 const data=await res.arrayBuffer()
 const size=new DataView(data).getUint32(0,true)
 const [bones,clips]=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)))
 const samples=new Int16Array(data,4+size)
 const hip=root.getObjectByName('mixamorigHips').position
 const stride=1+4*bones.length
 let cursor=0
 const bank=[]
 for(const [name,[label,duration,count]] of Object.entries(clips)){
  const times=Float32Array.from({length:count},(_,i)=>duration*i/(count-1))
  const heights=new Float32Array(count*3)
  for(let i=0;i<count;i++)heights.set([hip.x,samples[cursor+i*stride]/30000,hip.z],3*i)
  const tracks=[new T.VectorKeyframeTrack('mixamorigHips.position',times,heights)]
  for(const [j,bone] of bones.entries()){
   const values=new Float32Array(count*4)
   for(let i=0;i<count;i++){
    const start=cursor+i*stride+1+4*j
    for(let k=0;k<4;k++)values[i*4+k]=samples[start+k]/30000
   }
   tracks.push(new T.QuaternionKeyframeTrack('mixamorig'+bone+'.quaternion',times,values))
  }
  cursor+=count*stride
  adaptarPistas(root,tracks,name)
  const clip=new T.AnimationClip(name,duration,tracks)
  clip.label=label
  bank.push(clip)
 }
 if(cursor!==samples.length)throw Error('Banco inválido '+model)
 return bank
}

// Referencia local de SED en la mano animada, común a Retrato y combate.
export function montarSed(root,model){
 const hand=root.getObjectByName('mixamorigRightHand')
 const index=root.getObjectByName('mixamorigRightHandIndex1')
 const little=root.getObjectByName('mixamorigRightHandPinky1')
 const middle=root.getObjectByName('mixamorigRightHandMiddle1')
 const mount=new T.Group()
 const sed=model.clone()
 // El centro del mango de Sed Brasa está a 0,35 del centro del modelo.
 // Desplazar su eje al hueco entre las falanges y la palma.
 sed.position.set(-.35,-.063,.018)
 mount.scale.setScalar(.575)
 mount.position.copy(middle.position).multiplyScalar(.85)
 const direction=little.position.clone().sub(index.position).normalize()
 // El eje local de la muñeca varía entre rigs. Obtener la normal de la palma en reposo.
 const normal=middle.position.clone().cross(direction).normalize()
 const wrist=normal.clone().cross(direction)
 mount.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(direction,wrist,normal))
 mount.add(sed)
 hand.add(mount)
 mount.visible=false
 return mount
}

// Mantener el cierre de los dedos de la guardia sin bloquear la muñeca.
export function agarreSed(root,clip){
 const fingers=clip.tracks.filter(t=>/^mixamorigRightHand.+[123]\.quaternion$/.test(t.name))
  .map(t=>[root.getObjectByName(t.name.split('.')[0]),new T.Quaternion().fromArray(t.values,t.values.length-4)])
 return ()=>{for(const [joint,q] of fingers)joint.quaternion.copy(q)}
}
