import {montarAnteojos} from '../../motor/anteojos.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {crearAnden} from './eco.js'
import {huella} from '../../motor/suelo.js'
import {aplicarColores} from '../../motor/colores.js'
import {movimientos,montarSed,agarreSed} from '../../motor/movimientos.js'
import {ink,entintarAccesorios} from '../../motor/tinta.js'
import {crearRivales} from './rivales.js'
import {iniciarCombate} from './juego.js'

const quality=document.body.dataset.quality
const S=new T.Scene(),R=new T.WebGLRenderer({antialias:quality==='hd',preserveDrawingBuffer:false})
document.body.append(R.domElement)
function resize(){
 R.setPixelRatio(Math.min(devicePixelRatio,quality==='lite'?1:1.4))
 R.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',resize);resize()
const [anden,rivals,asset]=await Promise.all([
 crearAnden(S,R,quality),
 crearRivales(S,quality,huella),
 new GLTFLoader().loadAsync(new URL('../../recursos/personajes/'+quality+'/nocturna-rostro-v3.glb',import.meta.url).href)
])
asset.animations.push(...await movimientos(asset.scene,'nocturna-c2'))
const g=new T.Group(),mix=new T.AnimationMixer(asset.scene),actions={}
S.add(g);g.add(asset.scene);asset.scene.scale.setScalar(1.78*1.13)
for(const clip of asset.animations)actions[clip.name]=mix.clipAction(clip)
const p={g,mix,actions,shadow:huella(S,0,0,0,1.47,1.23)}
const heroMesh=asset.scene.getObjectByProperty('isSkinnedMesh',true)
heroMesh.frustumCulled=false
const aura=new T.PointLight(0xe8d4ff,3.1,3.4);S.add(aura)
function tex(fn,w=512,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// Accesorio rígido en el espacio del personaje. La pelvis guía la posición
// y el giro horizontal sin trasladar a la pieza las torsiones de las piernas.
const pelvis=asset.scene.getObjectByName('mixamorigHips')
const sedRoot=new T.Group()
asset.scene.add(sedRoot)
const sedModels=await Promise.all(['sedenfundanda','sed-v2','funda'].map(async name=>{
 const {scene}=await new GLTFLoader().loadAsync(new URL('../../recursos/personajes/'+(name==='funda'?'':quality+'/')+name+'.glb',import.meta.url).href)
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return
  mesh.castShadow=true
  // Los GLB traen tangentes nulas. Three.js las deriva de las UV.
  mesh.geometry.deleteAttribute("tangent")
  mesh.material.normalScale.setScalar(.48)
  mesh.material.metalness=.18;mesh.material.roughness=.72
  mesh.material.emissiveMap=mesh.material.map;mesh.material.emissive.setScalar(.42)
 })
 scene.position.set(-.184,-.056,0)
 sedRoot.add(scene)
 return scene
}))
sedRoot.scale.setScalar(.575)
const sedInHand=montarSed(asset.scene,sedModels[1])
const cerrarMano=agarreSed(asset.scene,asset.animations.find(c=>c.name==='m21'))
const hipAxis=new T.Vector3()
function sedPose(){
 sedModels[0].visible=!sedInHand.visible
 sedModels[1].visible=false
 if(sedInHand.visible)cerrarMano()
 sedModels[2].visible=sedInHand.visible
 hipAxis.set(1,0,0).applyQuaternion(pelvis.quaternion)
 const yaw=Math.atan2(hipAxis.x,hipAxis.z)
 sedRoot.position.copy(pelvis.position)
 sedRoot.position.x+=.116*Math.cos(yaw)
 sedRoot.position.z-=.116*Math.sin(yaw)
 sedRoot.position.y+=.036
 const tilt=T.MathUtils.clamp((pelvis.position.y-.26)*3,.32,1.02)
 sedRoot.rotation.set(0,yaw-Math.PI/2,tilt,'YXZ')
}
const coatInk=new T.MeshBasicMaterial({color:0x10081a,side:T.BackSide})
coatInk.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 vec3 outlineN=normalize(normalMatrix * mat3(skinMatrix) * normal);
 gl_Position.xy+=normalize(outlineN.xy+vec2(.00001))*min(0.00042*projectionMatrix[1][1]*8.,.003)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*gl_Position.w;
 `.replace('mat3(skinMatrix)','mat3(bindMatrixInverse * (skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW) * bindMatrix)'))
}
function entintarPersonaje(root,perfil){
 entintarAccesorios(root)
 const meshes=[]
 root.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
 for(const mesh of meshes){
  ink(mesh.material,perfil)
  const contour=new T.SkinnedMesh(mesh.geometry,coatInk)
  contour.bind(mesh.skeleton,mesh.bindMatrix)
  contour.frustumCulled=false
  mesh.add(contour)
 }
}
entintarPersonaje(asset.scene,'nocturna')
await montarAnteojos(asset.scene)
aplicarColores(heroMesh)
for(const rival of rivals)entintarPersonaje(rival.body,'patrulla')
await iniciarCombate({S,R,p,rivals,asset,sedInHand,sedRoot,sedPose,tex,aura,anden})
