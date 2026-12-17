import * as T from 'three'

// Las piezas originales comparten armadura y material. Agrupar solo para
// dibujar, conservando el orden de los vértices del editor y la piel nativa.
export function prepararNocturna(root){
 const parts=[]
 root.traverse(o=>{if(o.isSkinnedMesh)parts.push(o)})
 const first=parts[0],geo=new T.BufferGeometry(),starts=[0]
 const indices=[]
 for(const part of parts){
  const offset=starts.at(-1)
  for(const i of part.geometry.index.array)indices.push(i+offset)
  starts.push(offset+part.geometry.attributes.position.count)
 }
 geo.setIndex(indices)
 for(const [key,attr] of Object.entries(first.geometry.attributes)){
  const data=new attr.array.constructor(starts.at(-1)*attr.itemSize)
  parts.forEach((p,i)=>data.set(p.geometry.attributes[key].array,starts[i]*attr.itemSize))
  geo.setAttribute(key,new T.BufferAttribute(data,attr.itemSize,attr.normalized))
 }
 const batch=new T.SkinnedMesh(geo,first.material)
 batch.bind(first.skeleton,first.bindMatrix)
 batch.userData.partStarts=starts
 first.parent.add(batch)
 for(const p of parts)p.removeFromParent()
 return batch
}

// Los clips externos están expresados en los ejes del rig anterior.
// Convertir el marco del padre y el del hueso sin tocar la pose de enlace.
export function adaptarPistas(root,tracks){
 const axes=root.userData.retarget
 if(!axes)return
 const q=new T.Quaternion()
 for(const t of tracks){
  const [bone,type]=t.name.split('.'),v=t.values
  if(type==='position'&&bone==='mixamorigHips'){
   for(let i=0;i<v.length;i+=3){
    const x=v[i];v[i]=v[i+2];v[i+2]=-x
   }
  }else if(type==='quaternion'&&axes[bone]){
   const [parent,joint]=axes[bone].map(a=>new T.Quaternion().fromArray(a))
   for(let i=0;i<v.length;i+=4)
    q.fromArray(v,i).premultiply(parent).multiply(joint).normalize().toArray(v,i)
  }
 }
}

// Cada par indica un vértice del borde y la muestra de color de ese borde.
// Una tira independiente sigue ambos lados con sus pesos originales.
// Se crea después del contorno para evitar líneas negras en las uniones.
export function cubrirUniones(root,mesh){
 const pairs=root.userData.seams
 const geo=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(mesh.geometry.attributes)){
  const data=new attr.array.constructor(pairs.length/2*attr.itemSize)
  const source=key==='uv'||key==='tinte'?1:0
  for(let i=0;i<pairs.length/2;i++){
   const start=pairs[i*2+source]*attr.itemSize
   for(let k=0;k<attr.itemSize;k++)data[i*attr.itemSize+k]=attr.array[start+k]
  }
  geo.setAttribute(key,new T.BufferAttribute(data,attr.itemSize,attr.normalized))
 }
 const joins=new T.SkinnedMesh(geo,mesh.material)
 joins.bind(mesh.skeleton,mesh.bindMatrix)
 joins.frustumCulled=false
 mesh.parent.add(joins)
}
