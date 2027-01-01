import {registerHooks} from 'node:module'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const base=new URL('../../../',import.meta.url)
registerHooks({resolve(spec,ctx,next){
 if(spec==='three'||spec==='loader')return {url:new URL('vendor/'+(spec==='three'?'three.module.min.js':'loaders/GLTFLoader.js'),base).href,shortCircuit:true}
 return next(spec,ctx)
}})
const T=await import('three'),{GLTFLoader}=await import('loader')
const {movimientos,montarSed,agarreSed}=await import('../../../motor/movimientos.js')
const {adaptarPistas}=await import('../../../motor/nocturna.js')
async function cargarPosturas(asset){
 const data=await fetch(new URL('../../../recursos/personajes/cobertura.json',import.meta.url)).then(r=>r.json())
 for(const clip of data){
  const tracks=Object.entries(clip.tracks).map(([name,values])=>{
   const Track=name.endsWith('position')?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack
   return new Track(name,values.map((_,i)=>clip.duration*i/Math.max(1,values.length-1)),values.flat())
  })
  adaptarPistas(asset.scene,tracks,clip.name)
  asset.animations.push(new T.AnimationClip(clip.name,clip.duration,tracks))
 }
}

const {crearBrasa}=await import('../../../combate/motor/brasa.js')
const {crearViales}=await import('../../../combate/motor/viales.js')
const {validar}=await import('../../../motor/colores.js')
// GLTFLoader consume los recursos locales sin red ni contexto de renderizado.
globalThis.self=globalThis
globalThis.ProgressEvent=class extends Event{}
globalThis.createImageBitmap=async data=>({data:await data.arrayBuffer()})
globalThis.document={body:{dataset:{}}}
const original=fetch
globalThis.fetch=async (resource,opts)=>{
 const url=new URL(resource.url||resource,base)
 if(url.protocol==='blob:')return original(resource,opts)
 assert.equal(url.protocol,'file:')
 return new Response(await readFile(url))
}
const load=async file=>new GLTFLoader().loadAsync(new URL('recursos/personajes/'+file+'.glb',base).href)
for(const quality of ['hd','lite']){
 document.body.dataset.quality=quality
 const {cargarNocturna}=await import('../../../motor/modelo-nocturna.js')
 const asset=await cargarNocturna(quality),root=asset.scene
 const {montarAnteojos}=await import('../../../motor/anteojos.js')
 const [gafas,segundo]=await Promise.all([montarAnteojos(root),montarAnteojos(root)])
 assert.equal(gafas,segundo)
 assert.equal(gafas.parent.name,'mixamorigHead')
 assert.equal(gafas.children.length,4)
 assert.equal(gafas.children.filter(o=>o.material.transparent).length,1)
 const mesh=asset.cuerpo
 const detalles=root.getObjectsByProperty('isSkinnedMesh',true).filter(o=>o!==mesh)
 assert.equal(detalles.length,16)
 for(const o of detalles){
  assert(o.material.vertexColors&&o.geometry.hasAttribute('color'),o.name)
  assert.equal(o.skeleton.bones.length,65)
  assert(!o.frustumCulled&&!o.geometry.hasAttribute('tinte'))
 }
 assert.equal(detalles.filter(o=>o.name.startsWith('Cierre')).length,5)
 assert(detalles.some(o=>o.name==='Cruz'))
 const mat=mesh.material
 assert.equal(mesh.geometry.index.count,105490*3)
 assert.equal(Object.keys(root.userData.retarget).length,65)
 assert.equal(Object.keys(root.userData.footOffsets).length,33)
 assert.equal(mesh.geometry.attributes.position.count,62063)
 assert.equal(mesh.skeleton.bones.length,65)
 assert.equal(asset.animations.length,12)
 assert(asset.animations.some(c=>c.name==='f0'))
 assert.equal(mat.map.colorSpace,T.SRGBColorSpace)
 assert.equal(mat.map.channel,1)
 const {_rostro,uv1,skinIndex,skinWeight}=mesh.geometry.attributes
 assert.equal(_rostro.count,62063)
 const head=mesh.skeleton.bones.findIndex(b=>b.name==='mixamorigHead')
 assert(head>=0)
 for(const o of detalles)assert.equal(o.skeleton.bones[head],gafas.parent,o.name)
 // El tercio derecho del mapa de color contiene las dos islas de la cara.
 let facial=0,masked=0
 for(let i=0;i<uv1.count;i++){
  if(uv1.getX(i)<=.667)continue
  facial++
  if(_rostro.getX(i)>0)masked++
  let peso=0
  for(let k=0;k<4;k++)if(skinIndex.getComponent(i,k)===head)peso+=skinWeight.getComponent(i,k)
  assert.equal(peso,1,'El rostro debe acompañar a la cabeza')
 }
 assert.equal(facial,753)
 assert(masked>0,'Máscara facial vacía')
 assert(mat.normalMap&&mat.roughnessMap&&mat.metalnessMap&&mat.isMeshStandardMaterial)
 assert.equal(mat.roughnessMap.image,mat.metalnessMap.image)
 assert.throws(()=>validar({version:4,entries:[[1,3]]},59102))
 assert.deepEqual(validar({version:5,entries:[[59101,3]]},mesh.geometry.attributes.position.count),[[59101,3]])
 await cargarPosturas(asset)
 for(const k of ['nocturna-c2','cobertura18','impactos-nocturna'])asset.animations.push(...await movimientos(root,k))
 assert.equal(asset.animations.length,45)
 assert.equal(new Set(asset.animations.map(c=>c.name)).size,45)
 const bone=name=>root.getObjectByName('mixamorig'+name)
 const hand=bone('RightHand'),arm=bone('LeftForeArm')
 const equipo=(await load(quality+'/sed-brasa')).scene
 const hoja=equipo.getObjectByName('Sed_Brasa')
 assert(hoja&&equipo.getObjectByName('Vaina_Brasa'))
 const blade=montarSed(root,hoja)
 const enMano=blade.getObjectByName('Sed_Brasa')
 assert(enMano&&!blade.getObjectByName('Vaina_Brasa'))
 const fuego=crearBrasa(T,enMano)
 const llama=fuego.grupo.children[0].geometry.attributes.position
 const inicio=llama.array.slice()
 fuego.actualizar(.75)
 assert(llama.array.every(Number.isFinite))
 assert.notDeepEqual(llama.array,inicio)
 fuego.actualizar(0)
 assert.deepEqual(llama.array,inicio)
 assert(!equipo.getObjectByName('Fuego_Brasa'))
 const grip=agarreSed(root,asset.animations.find(c=>c.name==='m21'))
 const viales=await crearViales(root,arm)
 const panel=arm.children.find(c=>c.isGroup)
 assert.equal(blade.parent,hand);assert(panel)
 const mix=new T.AnimationMixer(root),temp=new T.Vector3()
 const foot=Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>i).filter(i=>mesh.geometry.attributes.position.getY(i)<.095)
 let poses=0
 for(const c of asset.animations){
  assert(c.validate(),c.name)
  const alturas=root.userData.footOffsets[c.name]
  if(alturas)assert.equal(alturas.length,c.tracks.find(t=>t.name==='mixamorigHips.position').times.length)
  for(const t of c.tracks){
   assert(root.getObjectByName(t.name.split('.')[0]),t.name)
   if(t.name.endsWith('.quaternion'))for(let i=0;i<t.values.length;i+=4)assert(Math.abs(new T.Quaternion().fromArray(t.values,i).length()-1)<.0002,c.name)
  }
  const ac=mix.clipAction(c).setLoop(T.LoopOnce,1);ac.clampWhenFinished=true;ac.play()
  for(let j=0;j<=10;j++){
   ac.time=c.duration*j/10;mix.update(0)
   if(['m9','m13','m14','m21'].includes(c.name))grip()
   root.updateMatrixWorld(true)
   const anclaje=new T.Vector3(.00022,.88045,.05255)
   for(const o of detalles){
    o.getVertexPosition(0,temp).applyMatrix4(o.matrixWorld)
    assert(temp.toArray().every(Number.isFinite),o.name+' · '+c.name)
   }
   anclaje.applyMatrix4(mesh.skeleton.boneInverses[head]).applyMatrix4(bone('Head').matrixWorld)
   assert(gafas.getWorldPosition(new T.Vector3()).distanceTo(anclaje)<1e-6,'Desplazamiento en '+c.name)
   for(const b of mesh.skeleton.bones)assert(b.matrixWorld.elements.every(Number.isFinite))
   if(c.name==='f0'){
    const left=bone('LeftArm').getWorldPosition(temp).y
    const right=bone('RightArm').getWorldPosition(temp).y
    assert(Math.abs(left-right)<.001,'Hombros nivelados en el reposo de C2')
   }
   assert(blade.getWorldPosition(temp).distanceTo(hand.getWorldPosition(new T.Vector3()))<.09)
   if(c.name==='m21'&&j===10){
    viales.pose(1,false)
    assert(panel.visible)
    const local=arm.worldToLocal(panel.getWorldPosition(temp))
    assert(local.y>.03&&local.y<bone('LeftHand').position.y-.03)
    viales.pose(0,false);assert(!panel.visible)
   }
   // Reconstruir la posición de las suelas con los pesos del modelo en movimiento.
   if(['f0','f9','m21'].includes(c.name)){
    let y=Infinity
    for(const i of foot)y=Math.min(y,mesh.getVertexPosition(i,temp).y)
    assert(Math.abs(y)<.005,c.name+' · apoyo '+y)
   }
   poses++
  }
  ac.stop()
 }
 console.log(quality,asset.animations.length,'movimientos',poses,'poses verificadas')
}
