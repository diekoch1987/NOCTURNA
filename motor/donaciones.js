// El inventario es la única autoridad sobre existencias y retiros.
// Sin catálogo autorizado no se ofrece ni descuenta ningún recurso.
export function crearDonaciones(inventario,catalogo=[]){
 let propuesta=null
 function disponibles(){
  return catalogo.filter(({id,cantidad})=>Number.isSafeInteger(cantidad)&&cantidad>0&&
   inventario?.disponible(id)>=cantidad)
 }
 return {
  disponibles,
  proponer(id){
   const recurso=disponibles().find(r=>r.id===id)
   propuesta=recurso?Object.freeze({...recurso}):null
   return propuesta
  },
  cancelar(){propuesta=null},
  confirmar(solicitud){
   if(!propuesta||solicitud!==propuesta)return false
   const {id,cantidad}=propuesta
   propuesta=null
   if(!disponibles().some(r=>r.id===id&&r.cantidad===cantidad))return false
   return inventario.retirarSiHay(id,cantidad)===true
  }
 }
}
