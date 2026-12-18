import * as T from 'three'

// Los clips externos están expresados en los ejes de los bancos de movimiento.
// Convertir el marco del padre y el del hueso sin tocar la pose de enlace.
export function adaptarPistas(root,tracks){
 const axes=root.userData.retarget
 if(!axes)return
 const q=new T.Quaternion()
 for(const t of tracks){
  const [bone,type]=t.name.split('.'),v=t.values
  if(type==='position'&&bone==='mixamorigHips'){
   for(let i=1;i<v.length;i+=3)v[i]*=root.userData.hipScale
  }else if(type==='quaternion'&&axes[bone]){
   const [parent,joint]=axes[bone].map(a=>new T.Quaternion().fromArray(a))
   for(let i=0;i<v.length;i+=4)
    q.fromArray(v,i).premultiply(parent).multiply(joint).normalize().toArray(v,i)
  }
 }
}
