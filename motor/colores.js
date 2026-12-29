import * as T from 'three'

// Los índices de pintura pertenecen a la topología de NOCTURNAV3GLB.
export const version=5
const key='nocturna.colores.v'+version
export function guardar(entries){
 localStorage.setItem(key,JSON.stringify({version,entries}))
}
export function validar(data,count){
 if(data?.version!==version||!Array.isArray(data.entries)||data.entries.length>count)throw Error()
 for(const e of data.entries){
  if(!Array.isArray(e)||e.length!==2||!Number.isInteger(e[0])||e[0]<0||e[0]>=count||
     !Number.isInteger(e[1])||e[1]<0||e[1]>0xffffffff)throw Error()
 }
 return data.entries
}

// Una sola malla y una máscara por vértice, común a HD y Liviana.
export function aplicarColores(mesh){
 const g=mesh.geometry,count=g.attributes.position.count
 const color=new T.Uint8BufferAttribute(new Uint8Array(count*4),4,true)
 g.setAttribute('tinte',color)
 const packed=new DataView(color.array.buffer)
 function set(i,rgba){packed.setUint32(i*4,rgba)}
 function get(i){return packed.getUint32(i*4)}
 function restore(entries){
  color.array.fill(0)
  for(const [i,value] of entries)set(i,value)
  color.needsUpdate=true
 }
 function snapshot(){
  const entries=[]
  for(let i=0;i<count;i++)if(get(i))entries.push([i,get(i)])
  return entries
 }
 try{restore(validar(JSON.parse(localStorage.getItem(key)),count))}catch{}
 const mat=mesh.material,compile=mat.onBeforeCompile,oldKey=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>oldKey+'-tinte2'
 mat.onBeforeCompile=(s,r)=>{
  compile.call(mat,s,r)
  s.vertexShader='attribute vec4 tinte; varying vec4 vTinte;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTinte=tinte;')
  s.fragmentShader='varying vec4 vTinte;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float value=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   vec3 dye=pow(vTinte.rgb,vec3(2.2))*(.28+.95*sqrt(value));
   diffuseColor.rgb=mix(diffuseColor.rgb,dye,vTinte.a);`)
 }
 return {count,color,get,set,restore,snapshot}
}
