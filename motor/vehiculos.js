import {huella} from './suelo.js'
import * as T from 'three'
import {GLTFLoader} from 'loader'
import {ink} from './tinta.js'
const vehicleNames=['Vértice V2','Vértice V4','Kensei Hikari','Pampa Furgón 12']
function bytes64(b){let s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
// Superficies en coordenadas locales del V2. Un solo lote para las dos puertas
// de cada lado y la luneta, compartido por la calle y el combate.
function cristalesV2(shell,model){
 const glass=new T.MeshStandardMaterial({name:'Ahumado V2',color:0x24384c,roughness:.2,metalness:.16,
  emissive:0x0e1724,transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide})
 glass.forceSinglePass=true
 model.traverse(o=>{if(o.isMesh&&o.material.name==='Parabrisas')o.material=glass})
 const vertices=[],indices=[]
 function panel(left,right){
  const base=vertices.length/3
  for(let i=0;i<left.length;i++){
   vertices.push(...left[i],...right[i])
   const n=base+i*2
   if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
  }
 }
 for(let side of [-1,1]){
  const point=(x,y,z)=>[side*x,y,z]
  panel([point(.222,.315,-.073),point(.212,.365,-.073),point(.184,.411,-.073),point(.164,.435,-.073)],
        [point(.223,.315,.174),point(.204,.365,.127),point(.181,.411,.058),point(.164,.435,.007)])
  panel([point(.222,.324,-.282),point(.206,.366,-.271),point(.181,.411,-.253),point(.165,.433,-.222)],
        [point(.222,.324,-.095),point(.208,.366,-.095),point(.182,.411,-.095),point(.165,.433,-.095)])
 }
 const profile=[[.178,.329,-.422],[.172,.375,-.398],[.155,.425,-.356]]
 panel(profile.map(([x,y,z])=>[-x,y,z]),profile)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals()
 const panes=new T.Mesh(geo,glass)
 panes.name='Ventanillas y luneta'
 shell.add(panes)
}
async function loadFleet(quality,parking){
 const catalog=[],files=['v2','v4','kensei','pampa']
 const loader=new GLTFLoader()
 const ids=[...new Set(parking.map(([id])=>id))]
 for(const [index,i] of ids.entries()){
  const file=files[i]
  const aviso=document.getElementById('mensaje')||document.getElementById('load')
  if(aviso)aviso.textContent='NOCTURNA  /  '+vehicleNames[i]+' · '+(index+1)+' de '+ids.length
  const [asset,lods]=await Promise.all([
    loader.loadAsync(new URL('../recursos/autos/'+quality+'/'+file+'.glb',import.meta.url).href),
    fetch(new URL('../recursos/autos/lod/'+file+'.json',import.meta.url)).then(r=>r.json())
  ])
  const model=asset.scene
  let shell;model.traverse(o=>{if(o.isMesh&&!o.material.transparent)shell=o})
  if(i===0)cristalesV2(shell,model)
  const full=shell.geometry
  const shapes=[full,...lods.map(([remap,idx])=>{
  let g=new T.BufferGeometry(),a=new Uint16Array(bytes64(remap)),v=full.attributes.position.array,b=new Float32Array(v.length)
  a.forEach((k,j)=>b.set(v.subarray(3*k,3*k+3),j*3))
  g.setAttribute('position',new T.BufferAttribute(b,3))
  for(let k of ['uv','normal'])g.setAttribute(k,full.attributes[k])
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes64(idx)),1))
  return g
  })]
  catalog[i]={model,shapes}
 }
 return catalog
}
function carFinish(m,id,control){
 m.metalness=.46;m.roughness=.87;m.normalScale.setScalar(.52)
 ink(m)
 const compile=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'autos05'
 m.onBeforeCompile=s=>{
 compile(s)
 Object.assign(s.uniforms,control)
 s.vertexShader='varying vec3 carPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncarPos=position;')
 s.fragmentShader='varying vec3 carPos; uniform vec3 respray; uniform float kind, lamps, cutCar;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 if(cutCar>.5 && fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))<.5)discard;
 vec3 orig=diffuseColor.rgb;
 float a=abs(carPos.x),h=carPos.y,z=carPos.z;
 float col=kind<.5? smoothstep(.04,.16,orig.r-orig.b)*smoothstep(.02,.13,orig.g-orig.b):
 kind<1.5?smoothstep(.026,.13,orig.r-max(orig.g,orig.b)):
 kind<2.5?smoothstep(.012,.056,orig.b-orig.r)*smoothstep(.025,.085,orig.g):
 smoothstep(.18,.53,min(orig.r,orig.g));
 float limit=kind<.5?.325:(kind<1.5?.235:(kind<2.5?.231:.50));
 if(kind>2.5 && z>.18)limit=.27;
 float mask=col*(1.-smoothstep(limit,limit+.018,h))*smoothstep(.055,.12,h);
 if(respray.r>0.)diffuseColor.rgb=mix(orig,respray*max(max(orig.r,orig.g),orig.b)*(kind>1.5&&kind<2.5?2.8:1.2),mask);
 float beam=step(.404,z)*step(.085,a)*step(.09,h)*step(h,.27)*smoothstep(.055,.39,orig.b)*smoothstep(.06,.36,orig.g);
 float tail=step(z,-.404)*step(.105,h)*smoothstep(.028,.21,orig.r-orig.g)*smoothstep(.025,.12,orig.r-orig.b);
 // No iluminar la chapa amarilla ni el paragolpes rojo como si fueran ópticas.
 tail*=1.-smoothstep(.105,.21,orig.g/max(.01,orig.r));
 if(kind==1.)tail*=max(step(.125,a),step(abs(h-.162),.006))*step(.142,h);
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*.18+lamps*(beam*vec3(.67,1.7,2.4)+tail*vec3(1.55,.018,.012));`)
 }
}

// Modelo, X, Z, orientación en cuartos de vuelta, pintura opcional.
// Las sendas en Lima y Garay ocupan hasta 8,15 m desde el cruce.
const plazas=[
 [0,3.62,-10.98,2], [2,3.7,-17.65,2], [3,3.63,-51.6,2],
 [1,11.35,-3.69,-1], [0,18.6,-3.57,-1,0x266f89], [2,35,-3.72,-1],
 [1,-3.68,-19.3,0,0x79314d], [0,-3.58,-25.7,0,0xb6aaa2],
 [2,-13.9,-3.64,-1,0x476872], [3,-26.7,3.66,1],
 [1,16.75,3.7,1,0x415674], [0,39,3.55,1],
 [3,-3.66,21.8,0,0x867967], [2,3.67,12.1,2],
 [1,3.65,25.6,2], [0,-3.59,50,0,0x457988],
 [2,52,-3.68,-1,0x24334a],
 [2,18.5,35.87,-1], [3,49,40.1,1]
]
const medidas=[[2.22,1.53,4.08],[2.05,1.53,4.64],[2.08,1.48,4.62],[2.12,2.11,4.36]]
export async function estacionar(parent,quality,solids,combate){
 const parking=plazas.filter(([,x,z])=>!combate||Math.hypot(x,z)<28)
 if(!combate)parking.push(
  [1,-96,-3.62,-1],[0,-116,3.63,1],[2,-72.57,-15.3,0],
  [3,-65.38,35.5,2],[1,-72.61,50,0],[1,-18,1.17,1]
 )
 const catalog=await loadFleet(quality,parking)
 parent.updateWorldMatrix(true,false)
 return parking.map(([id,x,z,rot,tint=0],i)=>{
  const {model,shapes}=catalog[id],root=model.clone()
  const [width,height,length]=medidas[id],size=new T.Box3().setFromObject(root).getSize(new T.Vector3())
  const control={cutCar:{value:0},kind:{value:id},lamps:{value:i%3===0?1:0},respray:{value:new T.Color(tint)}}
  root.name=vehicleNames[id]
  root.scale.set(width/size.x,height/size.y,length/size.z)
  root.rotation.y=rot*Math.PI/2
  const box=new T.Box3().setFromObject(root),center=box.getCenter(new T.Vector3())
  const y=z>32&&x>5?.015:-.096
  root.position.set(x-center.x,y-box.min.y,z-center.z)
  const mesh=root.getObjectByProperty('geometry',shapes[0])
  mesh.material=mesh.material.clone()
  carFinish(mesh.material,id,control)
  parent.add(root)
  const collider={x,z,w:rot%2?length:width,d:rot%2?width:length}
  solids.push(collider)
  const transito=!combate&&i===parking.length-1
  if(transito)control.lamps.value=1
  const shadow=huella(parent,x,z,0,width*1.66,length*1.33,y+.014)
  shadow.rotation.order='YXZ';shadow.rotation.y=root.rotation.y
  const pools=[]
  if(control.lamps.value)for(const side of [-1,1]){
   const shift=side*(length/2+.45)
   const pool=huella(parent,x+Math.sin(root.rotation.y)*shift,z+Math.cos(root.rotation.y)*shift,
    side>0?0x49bbff:0xff1642,2.6,side>0?3:1.8,y+.019)
   pool.rotation.order='YXZ';pool.rotation.y=root.rotation.y;pool.material.opacity=.23
   pools.push(pool)
  }
  const bounds=new T.Box3().setFromObject(root).expandByScalar(.09)
  return {collider,transito,velocidad:4.8,root,mesh,shapes,shadow,pools,control,bounds,center:bounds.getCenter(center)}
 })
}
const ray=new T.Ray(),hit=new T.Vector3(),aim=new T.Vector3()
export function actualizarAutos(fleet,cam,actors,interior=false){
 ray.origin.copy(cam.position)
 for(const car of fleet){
  const {root,shadow,pools,bounds,mesh,shapes,control,center}=car
  const dist=center.distanceTo(ray.origin)
  root.visible=shadow.visible=!interior&&dist<49&&!bounds.containsPoint(ray.origin)
  const blocked=root.visible&&actors.some(actor=>{
   if(!actor.visible)return false
   aim.copy(actor.position);aim.y+=.89
   ray.direction.subVectors(aim,ray.origin).normalize()
   return ray.intersectBox(bounds,hit)&&hit.distanceToSquared(ray.origin)<aim.distanceToSquared(ray.origin)
  })
  control.cutCar.value=Number(blocked)
  for(const pool of pools)pool.visible=root.visible&&!blocked
  mesh.geometry=shapes[dist<10?0:dist<23?1:2]
 }
}

// Tránsito ambiental en el carril de Garay hacia Hornos. El vehículo frena
// antes de alcanzar al peatón y todo el conjunto se recicla fuera del mapa.
export function avanzarGaray(fleet,dt,x,z,calle){
 const auto=fleet.find(o=>o.transito)
 if(!auto)return
 const {collider:q,root,shadow,pools,bounds,center}=auto
 const distancia=x-q.x
 const ceder=calle&&Math.abs(z-q.z)<2.05&&distancia>0&&distancia<7.3
 auto.velocidad=Math.max(0,Math.min(4.8,auto.velocidad+(ceder?-9:1.9)*dt))
 let paso=Math.min(auto.velocidad*dt,ceder?Math.max(0,distancia-q.w/2-.55):Infinity)
 if(q.x>84)paso=-237
 q.x+=paso
 for(const o of [root,shadow,...pools])o.position.x+=paso
 bounds.min.x+=paso;bounds.max.x+=paso;center.x+=paso
}
