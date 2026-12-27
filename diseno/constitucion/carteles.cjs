// Desde la raíz del juego, con meshoptimizer 0.24.0 disponible en NODE_PATH.
// Derivados para los cinco GLB estáticos de un solo primitivo de la galería.
const fs=require('node:fs')
const {MeshoptSimplifier:opt}=require('meshoptimizer')
const dir='recursos/carteles/'
function convertir(nombre){
 const glb=fs.readFileSync(dir+nombre+'.glb'),n=glb.readUInt32LE(12)
 const json=JSON.parse(glb.subarray(20,20+n)),bin=glb.subarray(28+n)
 const pr=json.meshes[0].primitives[0],attr=pr.attributes
 const views=json.bufferViews
 function atributo(i,Type,stride){
  const a=json.accessors[i],v=views[a.bufferView]
  if(v.byteStride||a.byteOffset||v.byteLength!==a.count*stride*Type.BYTES_PER_ELEMENT)throw Error(nombre)
  return new Type(bin.buffer,bin.byteOffset+v.byteOffset,a.count*stride)
 }
 const indices=atributo(pr.indices,Uint32Array,1)
 const [idx]=opt.simplifyWithAttributes(indices,atributo(attr.POSITION,Float32Array,3),3,
  atributo(attr.TEXCOORD_0,Float32Array,2),2,[.13,.13],null,9000,.008,['Prune'])
 const [map,count]=opt.compactMesh(idx)
 const partes=[]
 let offset=0
 function agregar(i,data){
  views[i]={buffer:0,byteOffset:offset,byteLength:data.length}
  const relleno=(4-data.length%4)%4
  partes.push(data,Buffer.alloc(relleno));offset+=data.length+relleno
 }
 const mat=json.materials[0],pbr=mat.pbrMetallicRoughness
 // Las superficies luminosas solo usan el color base, también en la versión original.
 delete pbr.metallicRoughnessTexture;delete mat.normalTexture;delete mat.occlusionTexture
 const tex=json.textures[pbr.baseColorTexture.index],img=json.images[tex.source],v=views[img.bufferView]
 json.textures=[tex];json.images=[img];tex.source=0;img.bufferView=0;pbr.baseColorTexture.index=0
 agregar(0,bin.subarray(v.byteOffset,v.byteOffset+v.byteLength))
 for(const [k,i] of Object.entries(attr)){
  if(k==='TANGENT')continue
  const len=k==='TEXCOORD_0'?2:3
  const src=atributo(i,Float32Array,len),dst=new Float32Array(count*len)
  map.forEach((d,j)=>{if(d<count)dst.set(src.subarray(j*len,j*len+len),d*len)})
  const a=json.accessors[i];a.count=count
  if(k==='POSITION'){
   for(let t=0;t<3;t++){
    const axis=dst.filter((_,i)=>i%3===t)
    a.min[t]=Math.min(...axis);a.max[t]=Math.max(...axis)
   }
  }
  agregar(a.bufferView,Buffer.from(dst.buffer))
 }
 const ix=json.accessors[pr.indices]
 Object.assign(ix,{componentType:5123,count:idx.length,min:[0],max:[count-1]})
 agregar(ix.bufferView,Buffer.from(new Uint16Array(idx).buffer))
 json.buffers[0].byteLength=offset
 // Dos vistas de texturas que ya no se usan.
 views.splice(5,1);json.accessors.splice(2,1)
 delete attr.TANGENT;attr.TEXCOORD_0--;pr.indices--
 for(const a of json.accessors)if(a.bufferView>5)a.bufferView--
 views.splice(1,2)
 for(const a of json.accessors)a.bufferView-=2
 const str=Buffer.from(JSON.stringify(json)),pad=Buffer.alloc((4-str.length%4)%4,32)
 const size=str.length+pad.length
 const header=(...words)=>Buffer.from(new Uint32Array(words).buffer)
 fs.writeFileSync(dir+'lite/'+nombre+'.glb',Buffer.concat([header(0x46546c67,2,28+size+offset,size,0x4e4f534a),str,pad,header(offset,0x004e4942),...partes]))
 console.log(nombre,indices.length/3,idx.length/3)
}
opt.ready.then(()=>['circular','largo','fantasma','silencio','cole'].forEach(convertir))
