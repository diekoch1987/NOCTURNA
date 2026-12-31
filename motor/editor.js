import {montarAnteojos} from './anteojos.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {ink} from './tinta.js'
import {OrbitControls} from 'orbit'
import {aplicarColores,guardar,validar,version} from './colores.js'
document.querySelectorAll('link[rel=stylesheet]').forEach(l=>l.remove())
const css=document.createElement('link')
css.rel='stylesheet';css.href=new URL('./editor.css',import.meta.url);document.head.append(css)
document.body.innerHTML=`
<main><header><a id="exit" target="_top" href="./">‹ Volver</a><b>NOCTURNA</b><span> / COLOR</span></header>
<div id="view"></div>
<div id="bar"><button id="full">Cuerpo</button><button id="focus">Acercar</button><button id="flip">Girar 180°</button><button id="undo">Deshacer</button></div>
<output id="status" role="status">Cargando modelo…</output></main>
<aside>
<h1>Color por zona</h1>
<div class="row modes"><button id="piece">Pieza</button><button id="brush">Pincel</button><button id="erase">Borrar</button></div>
<label for="parts">PIEZA SELECCIONADA</label><select id="parts"></select>
<div id="palette"></div>
<div class="row"><input id="color" aria-label="Elegir color" type="color" value="#d81b40"><input id="hex" aria-label="Color hexadecimal" value="#D81B40" maxlength="7"></div>
<label for="opacity">INTENSIDAD <span id="percent"></span></label><input id="opacity" type="range" min="1" max="100" value="80">
<div id="sizeBox" hidden><label for="size">RADIO DEL PINCEL</label><input id="size" type="range" min="3" max="65" value="18"></div>
<div class="row"><button id="apply">Teñir pieza</button><button id="clear">Restaurar pieza</button></div>
<button id="save">Guardar en el juego</button>
<div class="row"><button id="export">Exportar</button><button id="import">Importar</button></div>
<input id="file" type="file" accept=".json" hidden>
<button id="reset">Restaurar todo</button>
</aside>`
const $=id=>document.getElementById(id)
const say=text=>$('status').textContent=text
async function init(){
 const {scene:model}=await new GLTFLoader().loadAsync(new URL('../recursos/personajes/hd/nocturna-rostro-v3.glb',import.meta.url).href)
 const mesh=model.getObjectByProperty('isSkinnedMesh',true)
 await montarAnteojos(model)
 const picker=new T.Mesh(mesh.geometry,mesh.material) // En reposo, sin recalcular los huesos por cada toque.
 model.updateMatrixWorld(true);picker.matrix.copy(mesh.matrixWorld);picker.matrixAutoUpdate=false;picker.updateMatrixWorld(true)
 const {position:pos,skinIndex,skinWeight}=mesh.geometry.attributes
 ink(mesh.material,'nocturna')
 const paint=aplicarColores(mesh)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 const canvas=renderer.domElement
 $('view').append(canvas)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.005,10)
 scene.add(model,new T.HemisphereLight(0xffffff,0xffe6ed,1.9))
 const light=new T.DirectionalLight(0xfff2dc,2.1);light.position.set(2,3,4);scene.add(light)
 const fill=new T.DirectionalLight(0xdebfff,1.35);fill.position.set(-2,1,-3);scene.add(fill)
 const orbit=new OrbitControls(cam,canvas)
 orbit.minDistance=.05;orbit.maxDistance=3.4
 const render=()=>renderer.render(scene,cam)
 orbit.addEventListener('change',render)
 function resize(){
  const w=$('view').clientWidth,h=$('view').clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();render()
 }
 new ResizeObserver(resize).observe($('view'))
 function full(){cam.position.set(0,.5,1.85);orbit.target.set(0,.5,0);orbit.update();render()}
 $('full').onclick=full
 $('flip').onclick=()=>{const d=cam.position.clone().sub(orbit.target);d.x*=-1;d.z*=-1;cam.position.copy(orbit.target).add(d);orbit.update()}
 // Agrupar por influencia dominante sin modificar la malla ni los índices guardados.
 const zones=[],zoneOf=new Uint16Array(pos.count)
 const names=mesh.skeleton.bones.map(({name})=>{
  const side=name.includes('Right')?' D':' I'
  if(/Hand/.test(name))return 'Mano'+side
  if(/ForeArm/.test(name))return 'Antebrazo'+side
  if(/Arm|Shoulder/.test(name))return 'Brazo'+side
  if(/Foot|Toe/.test(name))return 'Calzado'+side
  if(/Leg/.test(name))return 'Pierna'+side
  if(/Head/.test(name))return 'Cabeza'
  if(/Neck/.test(name))return 'Cuello'
  return /Hips/.test(name)?'Cadera':'Torso'
 })
 const groups=new Map()
 for(let i=0;i<pos.count;i++){
  let k=0
  for(let j=1;j<4;j++)if(skinWeight.getComponent(i,j)>skinWeight.getComponent(i,k))k=j
  const name=names[skinIndex.getComponent(i,k)]
  if(!groups.has(name)){
   groups.set(name,zones.length)
   $('parts').add(new Option(name,zones.length))
   zones.push([])
  }
  zoneOf[i]=groups.get(name)
  zones[zoneOf[i]].push(i)
 }
 let part=0,mode='piece',dirty=false,stroke=null,down=null
 const history=[],v=new T.Vector3(),ray=new T.Raycaster()
 function select(i){
  part=i;$('parts').value=i
  say($('parts').selectedOptions[0].text+' · Acercar para ver el detalle')
 }
 $('parts').onchange=()=>select(+$('parts').value)
 $('focus').onclick=()=>{
  const box=new T.Box3()
  for(const i of zones[part])box.expandByPoint(v.fromBufferAttribute(pos,i))
  const dir=cam.position.clone().sub(orbit.target).normalize()
  box.applyMatrix4(mesh.matrixWorld).getCenter(orbit.target)
  cam.position.copy(orbit.target).addScaledVector(dir,Math.max(.1,box.getSize(v).length()*1.9))
  orbit.update();render()
 }
 function tool(name){
  mode=name;orbit.enabled=name==='piece'
  for(const id of ['piece','brush','erase'])$(id).setAttribute('aria-pressed',id===name)
  $('sizeBox').hidden=name==='piece';$('apply').parentElement.hidden=name!=='piece'
  say(orbit.enabled?'Tocá una pieza · Arrastrá para girar · Pellizcá para acercar':'Arrastrá sobre el modelo · Volvé a Pieza para girar')
 }
 for(const id of ['piece','brush','erase'])$(id).onclick=()=>tool(id)
 const dye=()=>parseInt($('color').value.slice(1),16)*256+Math.round(2.55*$('opacity').value)
 function changed(){
  dirty=true;$('save').textContent='Guardar en el juego *'
  paint.color.needsUpdate=true;render()
 }
 function record(before){
  if(before.size){history.push(before);if(history.length>20)history.shift();changed()}
  $('undo').disabled=!history.length
 }
 function replace(indices,value){
  const before=new Map()
  for(const i of indices)if(paint.get(i)!==value){before.set(i,paint.get(i));paint.set(i,value)}
  record(before)
 }
 $('apply').onclick=()=>{replace(zones[part],dye());say('Color aplicado a '+$('parts').selectedOptions[0].text)}
 $('clear').onclick=()=>replace(zones[part],0)
 $('reset').onclick=()=>{if(confirm('¿Restaurar todos los colores originales?'))replace(zoneOf.keys(),0)}
 $('undo').onclick=()=>{const prev=history.pop();if(prev){prev.forEach((x,i)=>paint.set(i,x));changed()}$('undo').disabled=!history.length}
 $('undo').disabled=true
 function hit(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
  const h=ray.intersectObject(picker,false)[0]
  if(!h)return
  picker.worldToLocal(h.point)
  const i=zoneOf[h.face.a]
  if(mode==='piece')return select(i)
  if(!stroke.size)select(i)
  if(i!==part)return
  const radius=+$('size').value/1000,rgba=mode==='erase'?0:dye()
  for(const j of zones[i]){
   if(v.fromBufferAttribute(pos,j).distanceToSquared(h.point)>radius*radius)continue
   if(!stroke.has(j))stroke.set(j,paint.get(j))
   paint.set(j,rgba)
  }
  if(stroke.size)changed()
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return
  down=e
  if(!orbit.enabled){stroke=new Map();canvas.setPointerCapture(e.pointerId);hit(e)}
 })
 canvas.addEventListener('pointermove',e=>{if(stroke&&e.isPrimary)hit(e)})
 function finish(e){
  if(!e.isPrimary)return
  if(stroke)record(stroke)
  else if(down&&e.type==='pointerup'&&Math.hypot(down.clientX-e.clientX,down.clientY-e.clientY)<5)hit(e)
  down=stroke=null
 }
 canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish)
 function color(hex){$('color').value=hex;$('hex').value=hex.toUpperCase()}
 for(const hex of ['#181521','#544958','#a59ba5','#fff4df','#e6a487','#d81b40','#701937','#518896']){
  const b=document.createElement('button');b.style.background=hex;b.title=hex;b.setAttribute('aria-label',hex);b.onclick=()=>color(hex);$('palette').append(b)
 }
 $('color').oninput=e=>color(e.target.value)
 $('hex').onchange=e=>color(/^#[0-9a-f]{6}$/i.test(e.target.value)?e.target.value:$('color').value)
 $('opacity').oninput=()=>$('percent').textContent=$('opacity').value+'%'
 $('opacity').oninput()
 $('save').onclick=()=>{
  try{guardar(paint.snapshot());dirty=false;$('save').textContent='Guardar en el juego';say('Guardado · Disponible en exploración y combate')}
  catch{say('Sin espacio para guardar. Exportá el archivo.')}
 }
 $('export').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version,entries:paint.snapshot()})],{type:'application/json'}))
  link.download='nocturna-colores.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
 }
 $('import').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  e.target.value=''
  try{
   if(file.size>4000000)throw Error()
   const entries=validar(JSON.parse(await file.text()),paint.count)
   const before=new Map()
   for(let i=0;i<paint.count;i++)before.set(i,paint.get(i))
   paint.restore(entries);record(before);say('Importado · Guardá para usar en el juego')
  }catch{say('Archivo de colores inválido')}
 }
 $('exit').onclick=e=>{if(dirty&&!confirm('¿Salir sin guardar los cambios?'))e.preventDefault()}
 full();resize();tool('piece')
}
init().catch(e=>{say('No se pudo abrir el modelo. Recargá la página.');console.error(e)})
