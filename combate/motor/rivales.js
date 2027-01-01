import {movimientos} from '../../motor/movimientos.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'

export async function crearRivales(scene,quality,huella){
 const url=new URL('../../recursos/personajes/'+quality+'/pasajero-v3.glb',import.meta.url)
 const {scene:root,animations}=await new GLTFLoader().loadAsync(url.href)
 const body=new T.Group(),mixer=new T.AnimationMixer(root),actions={}
 body.name='El Pasajero'
 const clips=await movimientos(root,'pasajero-v3')
 for(const clip of clips)actions[clip.name]=mixer.clipAction(clip)

 // El banco mueve el cuerpo. El reloj de la cabeza y el agarre del maletín
 // siguen corriendo incluso cuando un golpe sustituye la postura de reposo.
 const idle=animations.find(clip=>clip.name==='Pasajero_Idle_V3_Maletin')
 const shared=new Set(clips.flatMap(clip=>clip.tracks.map(t=>t.name)))
 for(const key of ['reposo','detalle']){
  const tracks=idle.tracks.filter(track=>shared.has(track.name)===(key==='reposo'))
  actions[key]=mixer.clipAction(new T.AnimationClip(key,idle.duration,tracks))
 }
 root.scale.setScalar(1.95)
 root.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=true
  if(o.isSkinnedMesh)o.frustumCulled=false
  o.material.normalScale?.setScalar(.4)
 })
 body.add(root)
 scene.add(body)
 return [{body,mixer,actions,shade:huella(scene,0,0,0,1.35,1.16)}]
}
