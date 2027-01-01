import {GLTFLoader} from 'loader'

// El accesorio trae el ajuste en coordenadas locales del hueso de la cabeza.
// Cada personaje recibe su propio nodo y comparte la geometría y los materiales.
let fuente
export async function montarAnteojos(root){
 const nombre='Anteojos_Nocturna'
 const previos=root.getObjectByName(nombre)
 if(previos)return previos
 fuente??=new GLTFLoader().loadAsync(new URL('../recursos/personajes/anteojos-07.glb',import.meta.url).href)
  .catch(error=>{fuente=null;throw error})
 const original=(await fuente).scene.getObjectByName(nombre)
 const {hueso,montaje}=original.userData
 const cabeza=root.getObjectByName(hueso)
 if(!cabeza?.isBone)throw Error('Falta el hueso de la cabeza de Nocturna Oreja 07')
 const existentes=cabeza.getObjectByName(nombre)
 if(existentes)return existentes
 const pieza=original.clone()
 pieza.matrix.fromArray(montaje)
 pieza.matrix.decompose(pieza.position,pieza.quaternion,pieza.scale)
 cabeza.add(pieza)
 return pieza
}
