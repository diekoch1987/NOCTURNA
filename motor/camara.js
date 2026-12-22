import {adaptarPistas} from "./nocturna.js"
import * as T from 'three'

export async function cargarPosturas(asset){
 const data=await fetch(new URL('../recursos/personajes/cobertura.json',import.meta.url)).then(r=>r.json())
 for(const clip of data){
  const tracks=Object.entries(clip.tracks).map(([name,values])=>{
   const Track=name.endsWith('position')?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack
   return new Track(name,values.map((_,i)=>clip.duration*i/Math.max(1,values.length-1)),values.flat())
  })
  adaptarPistas(asset.scene,tracks,clip.name)
  asset.animations.push(new T.AnimationClip(clip.name,clip.duration,tracks))
 }
}

// Cada giro se expresa en coordenadas del mundo y se aplica sobre la pose del mezclador.
export function crearMirada(root){
 const joints=['Spine','Spine1','Spine2','Neck','Head'].map(n=>root.getObjectByName('mixamorig'+n))
 const saved=joints.map(()=>new T.Quaternion()),q=new T.Quaternion(),local=new T.Vector3()
 let applied=false
 return {
  restaurar(){
   if(applied)joints.forEach((b,i)=>b.quaternion.copy(saved[i]))
   applied=false
  },
  inclinar(w,amount){
   if(!w||Math.abs(amount)<.001)return
   const outward=new T.Vector3(),up=new T.Vector3(0,1,0)
   outward[w.along]=1
   const tilt=up.clone().cross(outward)
   const turn=amount*w.dir*(w.axis==='z'?1:-1)
   joints.forEach((b,i)=>{
    saved[i].copy(b.quaternion)
    b.parent.getWorldQuaternion(q).invert()
    b.rotateOnWorldAxis(local.copy(tilt).applyQuaternion(q),amount*[.41,.23,.10,-.23,-.28][i])
    b.rotateOnWorldAxis(local.copy(up).applyQuaternion(q),turn*[.12,.16,.17,.4,.64][i])
   })
   applied=true
  }
 }
}

export function crearCamara(cam,ctl){
 const lens=new T.PerspectiveCamera(52,1,.045,135)
 const target=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),offset=new T.Vector3()
 let yaw=0,active=false,current=null
 return {
  lens,
  get yaw(){return yaw},
  get active(){return active},
  actualizar(p,w,peek,enabled,dt){
   if(!enabled){active=false;current=null;return}
   const ratio=innerWidth/innerHeight
   const normal=w?w.yaw:ctl.getAzimuthalAngle()
   const changed=current!==w
   current=w
   yaw=normal
   const low=w?.low
   const height=w?(low?.89:1.34):1.27
   const distance=w?(low?2.48:2.9):4.36
   const zoom=T.MathUtils.clamp(cam.zoom/(innerWidth<600?1.82:1.39),.74,1.45)
   const radius=w?distance:distance/zoom
   const pitch=w?.25:T.MathUtils.clamp((Math.PI/2-ctl.getPolarAngle())*.62,.12,.72)
   const normalV=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))
   const lateral=new T.Vector3(normalV.z,0,-normalV.x)
   const sign=w?w.dir*(w.axis==='z'?1:-1):1
   target.copy(p.g.position);target.y+=height
   target.addScaledVector(lateral,w?sign*peek*(ratio<.85?.61:1.08):ratio<.85?.12:.38)
   offset.copy(normalV).multiplyScalar(radius*Math.cos(pitch))
   offset.y=radius*Math.sin(pitch)
   if(w)offset.addScaledVector(lateral,sign*peek*.46)
   offset.add(target)
   if(!active||changed||eye.distanceTo(offset)>7){
    eye.copy(offset);aim.copy(target)
    if(w)eye.addScaledVector(normalV,1.35)
   }
   active=true
   eye.lerp(offset,1-Math.exp(-dt*10))
   aim.lerp(target,1-Math.exp(-dt*15))
   lens.fov=ratio<.85?61:52;lens.aspect=ratio;lens.updateProjectionMatrix()
   lens.position.copy(eye);lens.lookAt(aim);lens.updateMatrixWorld()
  }
 }
}
