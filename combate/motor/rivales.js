import {movimientos} from '../../motor/movimientos.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'


function basis(src,dst){
 const cache=new Map()
 function correction(node){
  if(!cache.has(node.name)){
   const a=src.getObjectByName(node.name),b=dst.getObjectByName(node.name)
   cache.set(node.name,b.getWorldQuaternion(new T.Quaternion()).invert().multiply(a.getWorldQuaternion(new T.Quaternion())))
  }
  return cache.get(node.name)
 }
 return correction
}

// Mantener las proporciones originales. Solo la cadera aporta desplazamiento vertical.
function adapt(src,dst,clip){
 const correction=basis(src,dst),tracks=[]
 for(const track of clip.tracks){
  const [key,property]=track.name.split('.'),bone=dst.getObjectByName(key)
  if(!bone)continue
  const t=track.clone(),v=t.values
  if(property==='quaternion'){
   if(src!==dst){
    const q=new T.Quaternion(),left=correction(bone.parent),right=correction(bone).clone().invert()
    for(let i=0;i<v.length;i+=4)q.fromArray(v,i).premultiply(left).multiply(right).normalize().toArray(v,i)
   }
  }else if(property==='position'&&key.endsWith('Hips')){
   const base=src.getObjectByName(key).position
   for(let i=0;i<v.length;i+=3){
    v[i]=bone.position.x
    v[i+1]=bone.position.y+(v[i+1]-base.y)*bone.position.y/base.y
    v[i+2]=bone.position.z
   }
  }else continue
  tracks.push(t)
 }
 return new T.AnimationClip(clip.name,clip.duration,tracks)
}
async function prepare(models,i,scene,huella){
 const root=models[i].scene,body=new T.Group()
 const mixer=new T.AnimationMixer(root),actions={}
 for(const clip of models[0].animations){
  if(['walk','look_around','fold_arms'].includes(clip.name))
   actions[clip.name]=mixer.clipAction(adapt(models[0].scene,root,clip))
 }
 for(const clip of await movimientos(root,'BAD'+(i+1)))actions[clip.name]=mixer.clipAction(clip)
 const h=i?2.04:1.95
 root.scale.setScalar(h/.98)
 root.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.frustumCulled=false;o.castShadow=true;o.material.normalScale.setScalar(.4)
  o.material.emissiveMap=o.material.map;o.material.emissive.setScalar(.24)
 })
 body.add(root);scene.add(body)
 const shade=huella(scene,0,0,0,1.35,1.16)
 return {body,mixer,actions,shade}
}
export async function crearRivales(scene,quality,huella){
 const loader=new GLTFLoader()
 const models=await Promise.all([1,2].map(i=>loader.loadAsync(new URL('../../recursos/personajes/'+quality+'/BAD'+i+'.glb',import.meta.url).href)))
 return Promise.all(models.map((_,i)=>prepare(models,i,scene,huella)))
}
