import {entintarAccesorios} from '../../motor/tinta.js'
import {GLTFLoader} from 'loader'
import * as T from 'three'

// Coordenadas locales del panel exterior del antebrazo izquierdo. +Z sale del antebrazo.
export async function crearViales(root,arm){
 const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 // Centrar entre la bisagra y la muñeca, dejando libre el puño de la prótesis.
 const largo=root.getObjectByName('mixamorigLeftHand').position.length()
 const panel=group(arm,-.0205,largo*.57,-.001)
 panel.scale.setScalar(.001)
 panel.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,-1,0),new T.Vector3(0,0,1),new T.Vector3(-1,0,0)))
 panel.rotateY(-.16)
 panel.rotateX(-.04)
 // Recortar únicamente durante el despliegue, también en la silueta de tinta.
 const inv={value:new T.Matrix4()},opened={value:false}
 const hero=root.getObjectByProperty('isSkinnedMesh',true)
 const contour=hero.children.find(m=>m.isSkinnedMesh)
 function clip(mat){
  const fn=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-viales'
  mat.onBeforeCompile=(s,r)=>{
   fn.call(mat,s,r)
   s.uniforms.toPanel=inv;s.uniforms.opened=opened
   s.vertexShader='uniform mat4 toPanel; varying vec3 panelP;\n'+s.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\npanelP=(toPanel*modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='uniform bool opened; varying vec3 panelP;\n'+s.fragmentShader.replace('void main() {',`void main() {
    if(opened && abs(panelP.x)<31. && abs(panelP.y)<11. && panelP.z > -15. && panelP.z < 9.)discard;`)
  }
  mat.needsUpdate=true
 }
 clip(hero.material)
 if(contour){
  const old=contour.material
  contour.material=old.clone();contour.material.onBeforeCompile=old.onBeforeCompile
  clip(contour.material)
 }
 const basic=color=>new T.MeshBasicMaterial({color})
 const metal=color=>new T.MeshStandardMaterial({color,metalness:.36,roughness:.49})
 const steel=metal(0x957e80),black=metal(0x100c17),body=metal(0x493644),silver=basic(0xe0b5ae),red=basic(0xff1235)
 function add(parent,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
 }
 const box=(p,m,x,y,z,w,h,d)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z)
 function tube(p,m,x,y,z,r,len){
  const part=add(p,new T.CylinderGeometry(r,r,len,20),m,x,y,z)
  part.rotation.z=Math.PI/2;return part
 }
 const doors=[],rods=[]
 box(panel,black,0,0,-14,64,24,2)
 for(const side of [-1,1]){
  box(panel,body,side*31,0,-7,2,24,15)
  box(panel,black,0,side*11,-7,64,2,15)
  const door=group(panel,0,side*11,1)
  doors.push({door,side})
  box(door,body,0,-side*5.5,0,63,10.95,1.7)
  box(door,steel,0,-side*9,.92,56,3.9,.3)
  box(door,black,0,-side*9.2,1.2,55,3.4,.35)
  box(door,red,0,-side*9.7,1.5,51,2.45,.36)
  box(door,basic(0xffb5a3),0,-side*10.55,1.73,49,.38,.1)
  box(door,black,0,-side*7,-.93,55,3,.32)
  box(door,red,0,-side*7,-1.13,52,1.7,.2)
  box(door,silver,0,-side*7,-1.3,50,.42,.15)
  for(const x of [-24,24])tube(panel,steel,x,side*11,1,1.35,7)
  // Dos columnas telescópicas ancladas al fondo del alojamiento.
  box(panel,body,side*20,0,-10,6,7,6)
  rods.push(box(panel,steel,side*20,0,-7,4,5,1))
 }
 const tray=group(panel)
 // La exportación de Tripo trae los dos cartuchos en una única malla.
 // El GLB de juego recoloca esa pieza en la carcasa sin mover sus vértices.
 const quality=document.body.dataset.quality==='hd'?'hd':'lite'
 const url=new URL('../../recursos/personajes/'+quality+'/viales.glb',import.meta.url)
 const {scene}=await new GLTFLoader().loadAsync(url.href)
 const pair=scene.getObjectByName('tripo_part_1')
 const scale=57
 scene.scale.setScalar(scale)
 scene.position.set(0,-.221*scale,.402*scale)
 tray.add(scene)
 const split=.127,charge=new T.Vector2(),highlight=new T.Vector2()
 scene.traverse(m=>{
  if(!m.isMesh)return
  const mat=m.material
  mat.emissiveMap=mat.map
  mat.emissive.setScalar(.55)
  mat.normalScale.setScalar(.35)
 })
 // Misma división en espacio local para la iluminación y el toque.
 entintarAccesorios(panel)
 const tinta=pair.material.onBeforeCompile
 pair.material.customProgramCacheKey=()=>'tinta-accesorio-viales'
 pair.material.onBeforeCompile=(s,r)=>{
  tinta.call(pair.material,s,r)
  s.uniforms.vialSplit={value:split}
  s.uniforms.charge={value:charge}
  s.uniforms.highlight={value:highlight}
  s.vertexShader='varying vec2 vialXY;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvialXY=position.xy;')
  s.fragmentShader='varying vec2 vialXY; uniform vec2 charge,highlight; uniform float vialSplit;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   bool redVial=vialXY.y>vialSplit;
   float remaining=redVial?charge.x:charge.y;
   float activeVial=redVial?highlight.x:highlight.y;
   vec3 dye=redVial?vec3(1.,.008,.026):vec3(.06,1.,.18);
   float pigment=redVial?diffuseColor.r-diffuseColor.g:diffuseColor.g-diffuseColor.r;
   float mask=smoothstep(.035,.28,pigment);
   float level=step(.01,remaining);
   if(vialXY.x>-.06)level*=1.-smoothstep(-.058,-.049,vialXY.x-.38*remaining);
   outgoingLight=mix(outgoingLight,vec3(.016,.011,.02),mask*(1.-level));
   outgoingLight+=dye*(mask*level*(.34+activeVial*.8)+activeVial*.075);
   #include <opaque_fragment>`)
 }
 let items={blood:1,hp:1},selected='',audio,prev=0
 function unlock(){
  try{
   if(window.AudioContext)audio??=new AudioContext()
   if(audio?.state==="suspended")audio.resume().catch(()=>{})
  }catch{audio=null}
 }
 function click(f){
  if(audio?.state!=='running')return
  const t=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain()
  o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.38,t+.074)
  gain.gain.setValueAtTime(.065,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.088)
  o.connect(gain).connect(audio.destination);o.start();o.stop(t+.09)
 }
 function pose(t,sound=true,raise=true){
  const smooth=T.MathUtils.smoothstep
  if(raise)arm.rotateX(1.68*smooth(t,0,.52))
  panel.visible=opened.value=t>.17
  if(sound&&((prev<.68)!==(t<.68)|| (prev<.93)!==(t<.93)))click(t>.85?820:470)
  prev=t
  if(!panel.visible)return
  const angle=smooth(t,.68,.835)*1.98
  for(const {door,side} of doors)door.rotation.x=-side*angle
  tray.position.z=-11+21*smooth(t,.84,1)
  for(const rod of rods){
   rod.scale.z=tray.position.z+13
   rod.position.z=-13+rod.scale.z/2
  }
  charge.set(Math.min(1,items.blood/2),Math.min(1,items.hp/2))
  highlight.set(+(selected==='blood'&&items.blood>0),+(selected==='hp'&&items.hp>0))
  panel.updateWorldMatrix(true,false)
  inv.value.copy(panel.matrixWorld).invert()
 }
 pose(0,false)
 function hit(x,y,lens){
  if(!panel.visible||prev<.98)return
  const ray=new T.Raycaster()
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},lens)
  // Proyectar sobre el frente, sin perder toques en los relieves de la carcasa.
  const local=ray.ray.applyMatrix4(new T.Matrix4().copy(pair.matrixWorld).invert())
  if(local.direction.z>=0)return
  const point=local.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.397),new T.Vector3())
  if(!point||Math.abs(point.x)>.46||Math.abs(point.y-split)>.155)return
  if(Math.abs(point.y-split)<.007)return
  const id=point.y>split?'blood':'hp'
  if(items[id])return id
 }
 return {pose,unlock,hit,sync(value){items=value},select(id){selected=id;if(id)click(1300)}}
}
