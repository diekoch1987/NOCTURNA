import {crearViales} from './viales.js'
import {movimientos} from '../../motor/movimientos.js'
import {createDirector,menuShots,inspections} from './director.js'
import {combate} from './legado.js'
export async function iniciarCombate({T,$,S,R,world,ctl,p,patrullas,playerRing,bus,moving,holo,cyanPool,rings,asset,sedInHand,sedRoot,sedPose,pi,add,tex,animate,steam,aura,fleet}){
S.fog.density=.024
document.body.classList.add('lab')
ctl.enabled=false
window.onkeyup=null
R.shadowMap.enabled=false
const lens=new T.PerspectiveCamera(40,innerWidth/innerHeight,.05,49)
const rivals=patrullas.guards
const persons=[p.g,...rivals.map(g=>g.body)]
const streetOffset=new T.Vector3(2.15,0,2.15)
const origins=[[3.35,5.37],[1.68,2.94],[3.44,1.64]].map(([x,z])=>new T.Vector3(x,.018,z).add(streetOffset))
const bases=[p.shadow,...rivals.map(g=>g.shade)]
let menuStarted=false,reversing=false,afterReturn=null,pendingMenu=null
let menuTime=0,menuShot=null,target=1,hitFade=0,attack=null,visualClock=0,advance,previous=performance.now(),lastRender=0
const flinches=[-10,-10,-10]
const labRing=new T.Mesh(new T.RingGeometry(.49,.54,64),new T.MeshBasicMaterial({color:0xff103c,side:T.DoubleSide}))
labRing.rotation.x=-pi/2;S.add(labRing)
let marked=null,markedAt=0,inspectedSlot=null,subject=0,inspectZoom=0
const halo=new T.Sprite(new T.SpriteMaterial({map:tex(c=>{
 const glow=c.createRadialGradient(256,256,0,256,256,256)
 glow.addColorStop(0,'#ff082bbb')
 glow.addColorStop(.53,'#ff002f99')
 glow.addColorStop(1,'#ff002f00')
 c.fillStyle=glow;c.fillRect(0,0,512,512)
},512),blending:T.AdditiveBlending,depthWrite:false}))
halo.visible=labRing.visible=false
S.add(halo)
function frameCast(dt){
 inspectZoom=T.MathUtils.clamp(inspectZoom+(inspectedSlot===null?-1:1)*(subtle.matches?1:dt/.55),0,1)
 const mix=inspectZoom*inspectZoom*(3-2*inspectZoom)
 const shot=currentShot()
 const menu=guardEntry?menuShots.defend:menuShot
 if(menu!==null&&inspectedSlot===null){
  if(reversing)menuTime=Math.max(0,menuTime-dt)
  else if(menuStarted)menuTime=Math.min(director.menuDuration(menu),menuTime+dt)
  menuStarted=true
 }
 viales.pose(itemsProgress())
 const inspectingMenu=menu!==null&&inspectedSlot!==null&&!director.custom(shot.id)
 liveBlur=director.live(inspectingMenu?menu:shot.id,visualClock,inspectingMenu?target:shot.target,sedPhase,menuTime)
 if(reversing&&menuTime===0&&inspectedSlot===null){
  const finish=afterReturn
  menuStarted=reversing=false;afterReturn=null
  menuShot=pendingMenu;pendingMenu=null
  finish?.()
 }
 if(mix&&!(inspectedSlot!==null&&director.custom(shot.id))){
  const focus=origins[subject].clone()
  focus.y+=1.19
  const dir=origins[subject?0:target].clone().sub(origins[subject]).setY(0).normalize()
  const vertical=lens.aspect<1
  const eye=focus.clone().addScaledVector(dir,vertical?3.9:2.55)
  eye.y+=.25
  if(vertical)focus.y-=.77
  else focus.addScaledVector(new T.Vector3(dir.z,0,-dir.x),.39*lens.aspect)
  const base=lens.quaternion.clone()
  lens.position.lerp(eye,mix)
  lens.lookAt(focus)
  lens.quaternion.slerp(base,1-mix)
  lens.updateMatrixWorld()
 }
 const showing=marked!==null&&!mix
 labRing.visible=halo.visible=showing
 if(showing){
  const age=visualClock-markedAt
  const pulse=subtle.matches?0:Math.sin(age*5)*.045+.25*Math.exp(-age*7)
  labRing.scale.setScalar(1+pulse)
  halo.scale.set(1.8+pulse,2.85+pulse,1)
  halo.position.copy(origins[marked+1]).add(new T.Vector3(0,.98,0)).addScaledVector(lens.getWorldDirection(new T.Vector3()),.36)
 }
 for(const btn of $('targets').children){
  const slot=Number(btn.dataset.i)
  const base=origins[slot+1]
  const top=base.clone().add(new T.Vector3(0,1.92,0)).project(lens)
  const foot=base.clone().project(lens)
  const h=(top.y-foot.y)*innerHeight/2
  const w=Math.min(innerWidth*.16,h*.41)
  const x=(top.x+1)*innerWidth/2
  const y=(1-top.y)*innerHeight/2
  Object.assign(btn.style,{left:x-w/2+'px',top:y+'px',width:w+'px',height:h+'px'})
  const bar=btn.firstElementChild
  const bw=Math.max(52,Math.min(innerWidth*.1,135))
  if(slot<0)bar.style.top=Math.max(h*.15,innerHeight*.18-y)+'px'
  const edge=slot<0?x-w*.4-bw:x+w*.4
  bar.style.left=Math.max(6,Math.min(innerWidth-bw-6,edge))-x+w/2+'px'
 }
}
playerRing.visible=false;bus.visible=false;moving.visible=false
holo.visible=false;cyanPool.visible=false;rings.forEach(m=>m.visible=false)

rivals.forEach((guard,i)=>{
 const look=i?guard.actions.look_around:guard.actions.e8
 look.reset().setLoop(T.LoopRepeat,Infinity).setEffectiveWeight(1).setEffectiveTimeScale(i ? .92 : 1.12).play()
 look.time=look.getClip().duration*(i ? .53 : .12)
 guard.icon.visible=false
})
// La pose armada es el último fotograma de Desenfundar SED.
const chest=asset.scene.getObjectByName('mixamorigSpine2')
const bionic=asset.scene.getObjectByName('mixamorigLeftForeArm')
const viales=await crearViales(asset.scene,bionic)
const itemsProgress=()=>menuShot===menuShots.items?menuTime/director.menuDuration(menuShot):0
$('itemsMenu').addEventListener('click',viales.unlock)
for(const id of ['hp','blood']){
 $(id).addEventListener('pointerenter',()=>viales.select(id))
 $(id).addEventListener('pointerleave',()=>viales.select(''))
}
const [neck,head,swordShoulder]=['Neck','Head','RightShoulder'].map(name=>asset.scene.getObjectByName('mixamorig'+name))
const baseRotations=[chest,bionic,neck,head,swordShoulder].map(b=>[b,b.quaternion.clone()])
let guardEntry=false,redrawPose=false,defending=false,guardTime=0,armed=false
let initialDraw=true,sedMode='stored',sedPhase=0
function setSed(mode,phase){
 if(mode==='ready'&&initialDraw){initialDraw=false;redrawPose=true}
 sedMode=mode
 sedPhase=phase
 const visible=mode==='draw'?phase>=.32:mode==='store'?phase<.65:mode==='ready'
 if(visible!==armed)redrawPose=true
 armed=visible
}
function poseAt(action,phase,weight){
 if(!action.isScheduled())action.reset().setEffectiveTimeScale(0).play()
 action.time=Math.min(.99999,phase)*action.getClip().duration
 action.setEffectiveWeight(weight)
}
const raiseTime=.75
const handsUp=p.mix.clipAction(p.actions.m0.getClip().clone())
function guardPose(weight){
 const phase=Math.min(1,guardTime/raiseTime)
 const raised=defending?T.MathUtils.smoothstep(phase,0,.22):phase
 poseAt(handsUp,defending?phase:1,weight*raised)
 weight*=1-raised
 const storing=sedMode==='store'
 const drawing=sedMode==='draw'
 const storeWeight=storing?1-T.MathUtils.smoothstep(sedPhase,.84,1):0
 poseAt(p.actions.m11,sedPhase,weight*storeWeight)
 poseAt(p.actions.m21,drawing?sedPhase:sedMode==='ready'?1:0,weight*(1-storeWeight))
}
// Mantener el encuadre de guardia. Solo el avance propio gira los pies.
const bearings=origins.map(o=>Math.atan2(o.x-origins[0].x,o.z-origins[0].z))
const guardYaw=bearings[1]
const offsets=bearings.map(y=>Math.atan2(Math.sin(y-guardYaw),Math.cos(y-guardYaw)))
let gaze=0
function attackTurn(plan,time){
 if(!plan||plan.from!==0)return 0
 return offsets[plan.to]*smooth(Math.min(time,plan.duration-time),0,.26)
}
const boneRotation=new T.Quaternion(),axis=new T.Vector3()
function turnBone(bone,angle){
 bone.getWorldQuaternion(boneRotation)
 axis.set(0,1,0).applyQuaternion(boneRotation.invert())
 bone.rotateOnAxis(axis,angle)
}
function followTarget(angle){
 if(Math.abs(angle)<.0001)return
 turnBone(chest,angle*.12)
 // Compensar el giro del pecho en el hombro que sostiene a Sed.
 turnBone(swordShoulder,-angle*.12)
 turnBone(neck,angle*.36)
 turnBone(head,angle*.52)
}
function combatPose(dt){

 for(const [bone,base] of baseRotations)base.copy(bone.quaternion)
 const rest=(sedMode==='ready'||guardTime>=raiseTime)&&!subtle.matches?1-motionWeight[0]:0
 chest.rotateX(.012*Math.sin(visualClock*2.6)*rest)
 bionic.rotateZ(.024*Math.sin(visualClock*2.6+.7)*rest)
 const looking=initialDraw||motions[0]?.final?0:offsets[target]
 gaze=T.MathUtils.damp(gaze,looking,10,dt)
 followTarget(gaze*(1-motionWeight[0]))
 sedInHand.visible=armed
 sedPose()
}

for(const name of ['Kiosco','Escalera','Base holográfica','Cesto de la esquina']){const m=world.getObjectByName(name);if(m)m.visible=false}
const edgeLight=add(new T.PointLight(0xff2e57,8,7),4.55,2.7,5.55,S)
// El reloj visual se detiene junto al escenario durante los minijuegos.
p.actions.wait.stop()

const castActions=[p.actions,...rivals.map(g=>g.actions)]
const hitKeys=['hitSide','hitHead','hitBody','hitHead2']
const hitCount=[0,0,0]
await Promise.all([p.mix,...rivals.map(g=>g.mixer)].map(async(mixer,i)=>{
 const clips=await movimientos(mixer.getRoot(),'impactos-'+(i?'BAD'+i:'nocturna'))
 for(const clip of clips)castActions[i][clip.name]=mixer.clipAction(clip)
}))
const motionWeight=[0,0,0],motions=[null,null,null]
function perform(i,key,duration,final=false){
 if(motions[i]?.final)return
 motions[i]?.action.stop()
 const action=castActions[i][key]
 action.reset().setLoop(T.LoopOnce,1).setEffectiveTimeScale(0).setEffectiveWeight(0).play()
 motions[i]={action,start:visualClock,duration,final}
}
function blendCast(){
 castActions.forEach((actions,i)=>{
  const base=i===2?actions.look_around:actions.e8
  const m=motions[i]
  let w=0
  if(m){
   const t=Math.min(1,(visualClock-m.start)/m.duration)
   w=Math.min(1,t*6,m.final?1:(1-t)*5)
   m.action.time=Math.min(.99999,t)*m.action.getClip().duration
   m.action.setEffectiveWeight(w)
   if(t===1){
    if(!m.final){m.action.stop();motions[i]=null}
    else if(i)rivals[i-1].body.visible=rivals[i-1].shade.visible=false
   }
  }
  if(attack?.from===i&&!m){
   w=sampleAttack(attack,attack.elapsed,(key,phase,weight)=>poseAt(actions[key],phase,weight))
  }
  if(i===0)guardPose(1-w)
  else base.setEffectiveWeight(1-w)
  motionWeight[i]=w
 })
}
// Segundos de clip, sin comprimir el corte para que quepa en el desplazamiento.
function planAttack(from,to,key,double=false){
 const clips=castActions[from]
 const length=k=>clips[k].getClip().duration
 const run=from?'e18':key==='m0'?'f8':'m9'
 const distance=origins[from].distanceTo(origins[to])
 const travel=Math.max(.5,(distance-1.22)/3.8)
 const start=travel-.2
 // Máxima velocidad de la mano en cada clip de Mixamo.
 const contact=start+({m13:1.17,m14:.83,m0:.55})[key]
 const second=double?contact+.24:null
 const back=(double?second+length('m14'):start+length(key))-.28
 return {from,to,key,run,length,travel,start,contact,second,back,duration:back+travel,reach:1-1.22/distance,elapsed:0}
}
const smooth=T.MathUtils.smoothstep
function displacement(a,t){
 return a.reach*(smooth(t,0,a.travel)-smooth(t,a.back,a.duration))
}
function sampleAttack(a,t,sample){
 const weight=smooth(t,0,.14)*(1-smooth(t,a.duration-.16,a.duration))
 const step=Math.min(t,a.duration-t)
 const run=1-smooth(step,a.travel-.2,a.travel)
 const cross=a.second===null?0:smooth(t,a.second,a.second+.32)
 sample(a.run,step/a.length(a.run)%1,weight*run)
 sample(a.key,Math.max(0,t-a.start)/a.length(a.key),weight*(1-run)*(1-cross))
 if(a.second!==null)sample('m14',Math.max(0,t-a.second)/a.length('m14'),weight*(1-run)*cross)
 return weight
}
function stopAttack(){
 if(!attack)return
 const actions=castActions[attack.from]
 for(const k of [attack.run,attack.key,attack.second!==null?'m14':null])if(k)actions[k].stop()
 attack=null
}
function resetCast(){
 viales.select('')
 gaze=0
 menuStarted=reversing=false;afterReturn=pendingMenu=null;menuTime=0;guardEntry=false
 stopAttack()
 menuShot=null
 initialDraw=true
 motions.forEach(m=>m?.action.stop())
 motions.fill(null)
 hitCount.fill(0)
 motionWeight.fill(0)
 setSed('stored',0);defending=false;guardTime=0
 attack=null;target=1;flinches.fill(-10);persons.forEach((a,i)=>{a.visible=bases[i].visible=true;a.position.copy(origins[i])})
}
resetCast()
const portraits=[]
function portrait(slot){
 if(portraits[slot])return portraits[slot]
 const actor=persons[slot+1],focus=actor.position.clone()
 focus.y+=slot?1.58:1.5
 const cam=new T.OrthographicCamera(-.99,.99,.56,-.56,.05,6)
 cam.layers.set(29)
 cam.position.copy(focus).add(new T.Vector3(Math.sin(actor.rotation.y)*2,0,Math.cos(actor.rotation.y)*2))
 cam.lookAt(focus)
 const bg=S.background, nodes=[]
 S.traverse(o=>{if(o.isLight){nodes.push(o);o.layers.enable(29)}})
 actor.traverse(o=>{nodes.push(o);o.layers.enable(29)})
 const c=document.createElement('canvas');c.width=780;c.height=440
 try{
  S.background=new T.Color(0x110d1c)
  R.render(S,cam)
  c.getContext('2d').drawImage(R.domElement,0,0,780,440)
 }finally{
  for(const o of nodes)o.layers.disable(29)
  S.background=bg;R.render(S,lens)
 }
 return portraits[slot]=c
}
const sceneLayer=R.domElement
sceneLayer.classList.add('combat-scene')
const subtle=matchMedia('(prefers-reduced-motion: reduce)')
const banners=await Promise.all(['4','1','3','2'].map(async id=>{
 const image=new Image()
 image.src='banners/'+id+'.webp'
 await image.decode()
 return image
}))
const sprites=await Promise.all(['art0','art1','art2','guard0','guard1'].map(async id=>{const img=$(id);await img.decode();return img}))
const rotuloOriginal=$('rotuloOriginal')
try{await rotuloOriginal.decode()}catch(e){console.warn('Rótulo de respaldo',e)}
combate({
 sprites,rotuloOriginal,banners,
 portrait,
 intro(amount){
  $('battle').classList.toggle('entering',amount>0)
  R.domElement.style.filter=amount?'none':''
 },
 focus(mode){
  if(sceneLayer.dataset.focus!==mode)sceneLayer.dataset.focus=mode
 },
 bind(fn){advance=fn},
 reset:resetCast,
 menu(key,back){
  const next=menuShots[key]??null
  pendingMenu=null
  if(back&&menuShot!==null){reversing=true;return}
  if(next!==null&&reversing){
   if(next===menuShot)reversing=false
   else pendingMenu=next
   return
  }
  menuStarted=reversing=false;afterReturn=null;menuTime=0;menuShot=next
 },
 inspect(i){inspectedSlot=i;if(i!==null)subject=i},
 mark(i){if(i!==marked)markedAt=visualClock;marked=i},
 setSed,
 holdGuard(done){
  reversing=true
  afterReturn=()=>{guardEntry=false;done()}
 },
 guard(value){
  guardEntry=defending=value
  if(value)guardTime=0
 },
 selectItem:viales.select,
 itemAt(x,y){
  if(!director.active&&!reversing&&menuShot===menuShots.items)return viales.hit(x,y,lens)
 },
 closeItems(done){
  reversing=true
  afterReturn=done
 },
 sync(hero,enemies,i){
  viales.sync(hero.items)
  target=i+1
  if(hero.hp<=0)perform(0,'m4',1.6,true)
  rivals.forEach((g,k)=>{
   if(!enemies[k])g.body.visible=g.shade.visible=false
   else if(enemies[k].hp<=0)perform(k+1,k?'m4':'m5',1.25,true)
  })
 },
 flash(){hitFade=1},
 hurt(a,damage){
  const i=a.slot+1
  flinches[i]=visualClock
  if(a.hp<=0||subtle.matches)return
  const key=hitKeys[hitCount[i]++%hitKeys.length]
  perform(i,key,castActions[i][key].getClip().duration/(damage>=12?1:1.15))
 },
 gesture(){perform(0,'m0',1)},
 stepAttack(dt){
  if(attack){
   attack.elapsed+=dt
   if(attack.elapsed>=attack.duration)stopAttack()
  }
 },
 lunge(a,b,dir,special,double){
  stopAttack()
  const from=a.slot+1
  if(motions[from]&&!motions[from].final){motions[from].action.stop();motions[from]=null}
  const key=from||!armed?'m0':dir==='DOWN'?'m13':'m14'
  attack=planAttack(from,b.slot+1,key,double)
  attack.special=special
  return attack
 }
})
// Ensayo independiente. Al salir, stopAllAction recupera la pose del mezclador real.
const rehearsal=[p.mix,...rivals.map(g=>g.mixer)].map(m=>new T.AnimationMixer(m.getRoot()))
let restoreScene,blurTarget,liveBlur=0
// Comprobar el segmento hasta cada personaje, también al mover la cámara en Director.
const parked=fleet.map(car=>({
 car,bounds:new T.Box3().setFromObject(car.root).expandByScalar(.12)
}))
const ray=new T.Ray(),hit=new T.Vector3(),aim=new T.Vector3()
function updateParking(){
 ray.origin.copy(lens.position)
 for(const {car,bounds} of parked){
  const inside=bounds.containsPoint(ray.origin)
  car.root.visible=!inside
  car.shadow.visible=!inside
  const blocked=inside||persons.some(actor=>{
   if(!actor.visible)return false
   aim.copy(actor.position);aim.y+=.85
   ray.direction.subVectors(aim,ray.origin).normalize()
   return ray.intersectBox(bounds,hit)&&ray.origin.distanceToSquared(hit)<ray.origin.distanceToSquared(aim)
  })
  car.control.cutCar.value=Number(blocked)
  for(const pool of car.pools)pool.visible=!blocked
  // La arena solo carga los dos autos del encuadre. Evitar saltos de detalle al mover la cámara.
  car.mesh.geometry=car.shapes[0]
 }
}
function renderShot(blur){
 updateParking()
 if(blur<.1)return R.render(S,lens)
 const size=R.getDrawingBufferSize(new T.Vector2()).divideScalar(1+blur).floor()
 if(!blurTarget){
  blurTarget=new T.WebGLRenderTarget(size.x,size.y)
  S.traverse(o=>{if(o.isLight)o.layers.enable(28)})
  for(const actor of persons)actor.traverse(o=>o.layers.enable(28))
 }
 blurTarget.setSize(size.x,size.y)
 const visible=persons.map(o=>o.visible),bg=S.background,mask=lens.layers.mask
 try{
  persons.forEach(o=>o.visible=false)
  R.setRenderTarget(blurTarget);R.render(S,lens);R.setRenderTarget(null)
  persons.forEach((o,i)=>o.visible=visible[i])
  S.background=blurTarget.texture;lens.layers.set(28)
  R.render(S,lens)
 }finally{
  R.setRenderTarget(null);S.background=bg;lens.layers.mask=mask
  persons.forEach((o,i)=>o.visible=visible[i])
 }
}
function preview(id,t,n){
 if(!restoreScene){
  const objects=[...persons,...bases,halo,labRing,sedInHand,sedRoot,lens,bionic]
  const snapshot=objects.map(o=>[o,o.position.clone(),o.quaternion.clone(),o.visible])
  const fov=lens.fov
  restoreScene=(paint=true)=>{
   rehearsal.forEach(m=>m.stopAllAction())
   for(const [o,pos,q,v] of snapshot){o.position.copy(pos);o.quaternion.copy(q);o.visible=v}
   lens.fov=fov;lens.updateProjectionMatrix();sedPose();viales.pose(itemsProgress(),false,false)
   if(paint)renderShot(liveBlur)
  }
 }
 if(id===-1)return restoreScene(false)
 const melee=[6,7,8,9,10,13].includes(id)
 const from=id===10?n:0,to=from?0:n
 const plan=melee?planAttack(from,to,from||id===9?'m0':'m13'):null
 const seconds=!plan?0:id===6?t*plan.travel:id===7?plan.travel+t*(plan.back-plan.travel):id===13?plan.back+t*plan.travel:t*plan.duration
 const jump=plan?displacement(plan,seconds):0
 halo.visible=labRing.visible=false
 persons.forEach((o,i)=>{
  o.visible=bases[i].visible=i===0||i===n||($('countLab').value==='2'&&id!==14)
  o.position.copy(origins[i])
  if(from===i)o.position.lerp(origins[to],jump)
  const shock=id===12&&!i?Math.sin(t*.42*13)*Math.exp(-t*.42*7)*.4:0
  o.position.z+=shock*.17;o.position.y-=Math.max(0,shock)*.042
  const aim=origins[0]
  o.rotation.set(-.13*shock,i?Math.atan2(aim.x-o.position.x,aim.z-o.position.z):guardYaw+attackTurn(plan,seconds),.08*shock,'YXZ')
  bases[i].position.copy(o.position);bases[i].position.y+=.022
  const mixer=rehearsal[i]
  mixer.stopAllAction()
  function sample(key,progress,weight=1){
   if(weight>0)poseAt(mixer.clipAction(castActions[i][key].getClip()),progress,weight)
  }
  const dead=id===15&&!i||id===14&&i===n
  const w=dead?Math.min(1,t*6):melee&&i===from?sampleAttack(plan,seconds,sample):0
  if(dead)sample(i===1?'m5':'m4',t,w)
  if(i)sample(i===2?'look_around':'e8',t,1-w)
  else if(id===menuShots.defend){
   const seconds=t*2
   if(seconds<.53)sample('m11',seconds/.53,1)
   else sample('m0',Math.min(1,(seconds-.53)/raiseTime),1)
  }
  else if(id===12)sample('hitHead',t,1)
  else sample('m21',id===1?t:id===0||id===9?0:1,1-w)
  mixer.update(0)
  if(!i&&id>1&&id!==12&&id!==15)followTarget(offsets[n]*(1-w))
 })
 if([2,3,...inspections,...Object.values(menuShots)].includes(id)){chest.rotateX(.012*Math.sin(t*6.28));bionic.rotateZ(.024*Math.sin(t*6.28+.7))}
 sedInHand.visible=(id!==menuShots.defend||t*2<.53*.65)&&id!==0&&id!==9&&(id!==1||t>=.32)
 viales.pose(id===menuShots.items?t:0,false)
 sedPose()
}
function currentShot(){
 const rival=attack?.from||target
 const ending=$('result').dataset.end
 let id=2
 if(ending)id=ending==='VICTORY'?14:15
 else if(inspectedSlot!==null)id=inspections[inspectedSlot]
 // El rótulo sigue visible 14 cuadros después de que SED empieza a moverse.
 else if(initialDraw&&sedMode==='draw')id=1
 else if($('battle').classList.contains('entering'))id=0
 else if(!$('config').hidden)id=-1
 else if(initialDraw)id=1
 else if(visualClock-flinches[0]<.42)id=12
 else if(attack){
  const u=attack.elapsed
  id=attack.from?10:attack.special?8:attack.key==='m0'?9:u<attack.travel?6:u<attack.back?7:13
 }else if(defending&&guardEntry)id=menuShots.defend
 else if(menuShot!==null)id=menuShot
 else if(marked!==null)id=3
 return {id,target:inspectedSlot||rival}
}
const director=createDirector({lens,persons,origins,streetOffset,preview,current:currentShot,render:renderShot,
 finish(){restoreScene?.();restoreScene=null;lastRender=performance.now()}})
function drawLab(t){
 requestAnimationFrame(drawLab)
 const elapsed=Math.max(0,t-previous);previous=t
 if(director.active){director.tick(Math.min(.1,elapsed/1000));return}
 if(!$('paused').hidden)return
 advance(elapsed)
 // Mantener el pulso de la interfaz independiente del presupuesto 3D.
 if(lastRender&&!redrawPose&&($('challenge').classList.contains('playing')&&!$('challenge').hidden||$('timing-container').classList.contains('visible')||!$('callout').hidden))return
 // Durante el primer recorrido, presentar cada muestra de la animación.
 if(t-lastRender<32&&!(initialDraw&&sedMode==='draw')&&!redrawPose)return
 const dt=Math.min(.1,(t-lastRender)/1000);lastRender=t
 visualClock+=dt
 animate(dt)
 const jump=attack?displacement(attack,attack.elapsed):0
 if(defending&&inspectedSlot===null&&sedMode==='stored')guardTime=Math.min(raiseTime,guardTime+dt)
 else if(!defending)guardTime=Math.max(0,guardTime-dt*4)
 blendCast()
 // Restaurar antes de mezclar incluso si el fotograma de guardia sigue fijo.
 for(const [bone,base] of baseRotations)bone.quaternion.copy(base)
 p.mix.update(dt);combatPose(dt)
 for(const guard of rivals)guard.mixer.update(dt)
 persons.forEach((m,i)=>{
  const aim=origins[0]
  m.position.copy(origins[i])
  if(attack?.from===i)m.position.lerp(origins[attack.to],jump)
  const h=visualClock-flinches[i],shock=h<.42&&!subtle.matches?Math.sin(h*13)*Math.exp(-h*7)*.4:0
  m.position.z+=shock*(i ? -.17:.17)
  m.position.y-=Math.max(0,shock)*.042
  m.rotation.order='YXZ'
  m.rotation.set(-.13*shock,i?Math.atan2(aim.x-m.position.x,aim.z-m.position.z):guardYaw+attackTurn(attack,attack?.elapsed),.08*shock)
  bases[i].position.copy(m.position);bases[i].position.y+=.022
 })
 redrawPose=false
 labRing.position.copy(origins[target]);labRing.position.y=.046

 aura.position.copy(p.g.position).add(new T.Vector3(.55,1.7,.4))
 hitFade=Math.max(0,hitFade-dt*4);edgeLight.intensity=6+hitFade*(subtle.matches?8:35)
 const aspect=innerWidth/innerHeight
 lens.aspect=aspect
 frameCast(dt)
 steam.forEach(sprite=>{sprite.visible=false})
 renderShot(liveBlur)
}
$('loading').remove()
requestAnimationFrame(drawLab)
}
