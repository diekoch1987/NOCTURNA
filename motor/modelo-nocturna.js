import {GLTFLoader} from 'loader'
import {ink} from './tinta.js'

// Oreja 07 incluye 16 mallas con sus propios colores, cierres y materiales.
// Solo la malla principal contiene la máscara facial y los índices del editor.
export async function cargarNocturna(calidad){
 const url=new URL(`../recursos/personajes/${calidad}/nocturna-oreja-07.glb`,import.meta.url)
 const asset=await new GLTFLoader().loadAsync(url.href)
 let cuerpo
 asset.scene.traverse(o=>{
  if(!o.isSkinnedMesh)return
  o.frustumCulled=false
  if(o.geometry.hasAttribute('_rostro'))cuerpo=o
 })
 if(!cuerpo)throw Error('Falta la malla principal de Nocturna')
 ink(cuerpo.material,'nocturna')
 return {...asset,cuerpo}
}
