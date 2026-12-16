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
 sed.position.set(-.335,-.056,0)
 mount.scale.setScalar(.575)
 mount.position.copy(middle.position).multiplyScalar(.85)
 const direction=little.position.clone().sub(index.position).normalize()
 mount.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),direction)
 mount.rotateX(Math.PI)
 mount.add(sed)
 hand.add(mount)
 mount.visible=false
 return mount
}
