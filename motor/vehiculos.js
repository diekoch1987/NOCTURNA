import * as T from 'three'
import {GLTFLoader} from 'loader'
import {ink} from './tinta.js'
export const catalog=[],vehicleNames=['Vértice V2','Vértice V4','Kensei Hikari','Pampa Furgón 12']
function bytes64(b){let s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
// Superficies en coordenadas locales del V2. Un solo lote para las dos puertas
// de cada lado y la luneta, compartido por la calle y el visor.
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
export async function loadFleet(quality,parking=placements){
 const files=['v2','v4','kensei','pampa']
 const loader=new GLTFLoader()
 const ids=[...new Set(parking.map(([id])=>id))]
 for(const [index,i] of ids.entries()){
 const file=files[i]
 document.getElementById('mensaje').textContent='NOCTURNA  /  '+vehicleNames[i]+' · '+(index+1)+' de '+ids.length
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
}
export function carFinish(m,id,control){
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
 if(kind==1.)tail*=step(.125,a)+step(abs(h-.162),.006);
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*.18+lamps*(beam*vec3(.67,1.7,2.4)+tail*vec3(1.55,.018,.012));`)
 }
}
// El sexto campo marca los estacionamientos junto a la arena.
export const placements=[
 [0,-3.04,5.77,1,0,true],[1,-10,5.82,1,0],[2,5.85,-1.2,0,0,true],[3,-31,5.8,1,0],
 [1,-20,-41.8,-1,1],[2,-41.8,-9,0,3],[0,5.8,-30,0,4],[3,-41.8,-30,2,5],[1,-15,6,-1,4]]
