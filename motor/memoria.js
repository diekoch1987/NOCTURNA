// Una secuencia por NPC y partida. El orden del array desempata marcas de tiempo.
// Los cambios de confianza son explícitos, nunca se infieren de visitar un nodo.
// Sólo los eventos nuevos de partidas reales se publican; cargar y simular son silenciosos.
const oyentes=new Set()
export function suscribirMemoria(oyente){
 oyentes.add(oyente)
 return ()=>oyentes.delete(oyente)
}
function publicar(npc,partida,eventos){
 if(!eventos.length)return
 for(const oyente of oyentes){
  try{oyente({npc,partida,eventos:structuredClone(eventos)})}
  catch(error){console.error('Observador de memoria:',error)}
 }
}
export function crearMemoria(npc,{partida='principal',almacen,datos,simulada=false}={}){
 const clave='nocturna.memoria.2.'+JSON.stringify([partida,npc])
 let historial=[],confianza=0,fallo=false
 const unicos=new Set()
 function aplicar(evento){
  historial.push(evento)
  if(evento.unico)unicos.add(evento.unico)
  if(evento.tipo==='confianza')confianza+=evento.cambio
 }
 function cargar(lista){
  if(!Array.isArray(lista)||!lista.every(e=>e&&typeof e.tipo==='string'&&
   (e.tipo!=='confianza'||Number.isFinite(e.cambio))))throw Error('Historial inválido')
  historial=[];confianza=0;unicos.clear()
  for(const e of structuredClone(lista))aplicar(e)
 }
 if(datos)cargar(datos)
 else try{
  if(almacen===undefined)almacen=globalThis.localStorage
  const previo=almacen?.getItem(clave)
  if(previo)cargar(JSON.parse(previo))
 }catch{
  fallo=true;almacen=null // No sobrescribir una partida que no pudo leerse.
 }
 function guardar(){
  if(!almacen)return
  try{almacen.setItem(clave,JSON.stringify(historial));fallo=false}
  catch{fallo=true}
 }
 function ultimo(tipo,id){
  return historial.findLast(e=>e.tipo===tipo&&(id===undefined||e.id===id))
 }
 return {
  npc,
  get confianza(){return confianza},
  get errorGuardado(){return fallo},
  get encuentros(){return ultimo('encuentro')?.numero||0},
  recuerda:(tipo,id)=>!!ultimo(tipo,id),
  ultimo:(tipo,id)=>structuredClone(ultimo(tipo,id)),
  // Las reglas de cada personaje pueden combinar hechos, estados y puntos.
  cumple(regla){return typeof regla==='string'?this.recuerda('nodo',regla):regla(this)},
  registrar(...eventos){
   const ahora=Date.now(),registrados=[]
   for(const evento of eventos){
    if(evento.unico&&unicos.has(evento.unico))continue
    const nuevo={...structuredClone(evento),fecha:ahora}
    aplicar(nuevo);registrados.push(nuevo)
   }
   guardar()
   if(!simulada)publicar(npc,partida,registrados)
  },
  exportar(){return structuredClone(historial)},
  restaurar(lista){cargar(lista);guardar()},
  simular(){return crearMemoria(npc,{partida,datos:historial,almacen:null,simulada:true})}
 }
}
