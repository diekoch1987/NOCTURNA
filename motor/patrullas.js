import {movimientos} from './movimientos.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'


const routes=[
 {a:[-5.23,3.16],b:[1.24,3.16],offset:.48,speed:1.16},
 {a:[3.02,-4.85],b:[3.02,1.74],offset:.63,speed:1.04}
]
const up=new T.Vector3(0,1,0)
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
function badge(mark,color){
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d');ctx.fillStyle='#13091df0';ctx.strokeStyle=color;ctx.lineWidth=5
 ctx.beginPath();ctx.arc(48,48,42,0,Math.PI*2);ctx.fill();ctx.stroke()
 ctx.font='bold 66px sans-serif';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(mark,48,71)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map:tex,depthWrite:false})
}
async function prepare(models,i,scene,floorFX){
 const route=routes[i],root=models[i].scene,body=new T.Group()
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
 const icons=[badge('?','#ffd16c'),badge('!','#ff4060')]
 const icon=new T.Sprite(icons[0]);icon.scale.setScalar(.47);icon.position.y=h+.27;icon.visible=false
 body.add(root,icon);scene.add(body)
 const shade=floorFX(scene,0,0,0,1.35,1.16,.181)
 const {a,b,offset}=route
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]),heading=Math.atan2(b[0]-a[0],b[1]-a[1])
 return {body,mixer,actions,shade,route,icons,icon,length,heading,dir:-1,progress:length*offset,yaw:heading+Math.PI,
  pause:0,turns:i,state:'patrulla',alertUntil:0,suspicion:0}
}
function patrol(g,dt){
 const {a,b}=g.route
 const speed=g.state==='alerta'?g.route.speed*2.1:g.route.speed
 if(g.pause>0){
  g.pause-=dt
  if(g.pause<=0)g.dir*=-1
 }else{
  g.progress+=dt*g.dir*speed
  if(g.progress<=0||g.progress>=g.length){
   g.progress=T.MathUtils.clamp(g.progress,0,g.length)
   g.pause=2.5+Math.random()*2.3;g.turns++
  }
 }
 const mix=g.progress/g.length
 g.body.position.set(T.MathUtils.lerp(a[0],b[0],mix),.17,T.MathUtils.lerp(a[1],b[1],mix))
 g.shade.position.set(g.body.position.x,.182,g.body.position.z)
 const angle=g.heading+(g.dir<0?Math.PI:0)
 g.yaw+=Math.atan2(Math.sin(angle-g.yaw),Math.cos(angle-g.yaw))*(1-Math.exp(-dt*8))
 g.body.rotation.y=g.yaw
 // La patrulla acelera al detectar a Nocturna y frena al llegar.
 const next=g.pause>0 ? (g.motion==='e18'||(g.motion==='e17'&&g.actions.e17.isRunning())?'e17':
  g.state==='alerta'?'e8':['look_around','e7','fold_arms','e11'][g.turns%4]) :
  g.state==='alerta'?'e18':'e21'
 if(next!==g.motion){
   if(g.motion)g.actions[g.motion].fadeOut(.25)
   const action=g.actions[next].reset().fadeIn(.25).play()
   if(next==='e17'){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}
   if(next==='e21'||next==='e18')action.timeScale=speed*action.getClip().duration/(next==='e21'?1.85:3.32)
   g.motion=next
 }
 g.mixer.update(dt)
}
function visible(g,p,exposure,blocked){
 const pos=g.body.position,dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz)
 return d<3.3+3.9*exposure && dx*Math.sin(g.yaw)+dz*Math.cos(g.yaw)>.48*d && !blocked(pos,p)
}
export function detectar(g,seen,now){
 if(g.state==='alerta'){
  if(now>=g.alertUntil){g.state='patrulla';g.suspicion=0;g.alertUntil=0}
  return false
 }
 if(!seen){g.state='patrulla';g.suspicion=0;return false}
 if(g.state==='patrulla'){g.state='sospecha';g.suspicion=now}
 if(now-g.suspicion<700)return false
 g.state='alerta';g.alertUntil=now+10000
 return true
}
export async function crearPatrullas(scene,quality,floorFX,blocked){
 const loader=new GLTFLoader()
 const models=await Promise.all([1,2].map(i=>loader.loadAsync(new URL('../recursos/personajes/'+quality+'/BAD'+i+'.glb',import.meta.url).href)))
 const guards=await Promise.all(models.map((_,i)=>prepare(models,i,scene,floorFX)))
 const notice=document.querySelector('#aviso')
 let hideAt=0
 return {guards,update(dt,now,p,active,exposure){
   for(const g of guards){
    patrol(g,dt)
    const seen=active&&visible(g,p,exposure,blocked)
    if(detectar(g,seen,now))hideAt=now+2200
    g.icon.visible=g.state!=='patrulla'
    g.icon.material=g.icons[g.state==='alerta'?1:0]
   }
   notice.hidden=!active||now>=hideAt
 },map(ctx){
   for(const g of guards){
    ctx.fillStyle=g.state==='alerta'?'#ff4060':g.state==='sospecha'?'#ffda65':'#ef916e'
    ctx.beginPath();ctx.arc(g.body.position.x,g.body.position.z,.52,0,Math.PI*2);ctx.fill()
   }
 }}
}
