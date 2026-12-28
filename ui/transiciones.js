// Transiciones de presentación. Ningún temporizador decide el avance del guion.
export const DURACION_RETRATO=240
export const DURACION_EXPRESION=150
export const DURACION_CIERRE=250
const reducido=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false

export function crearTransicionesRetrato(retrato,{
  reducir=reducido,leer=el=>getComputedStyle(el),programar=setTimeout,cancelar=clearTimeout
}={}){
 let actual=null,saliente=null,temporizador
 function retirar(){
  cancelar(temporizador);temporizador=undefined
  saliente?.remove();saliente=null
 }
 function actualizar(estado){
  const mismo=!!actual&&!!estado&&actual.persona===estado.persona&&actual.modo===estado.modo
  // El mismo hablante/con la misma expresión sólo actualiza su disposición.
  if(mismo&&actual.expresion===estado.expresion){
   retrato.toggleAttribute('data-continuar',estado.continuar)
   actual={...estado}
   return
  }
  if(!actual&&!estado)return
  retirar()
  const quieto=reducir()
  if(actual&&!retrato.hidden&&!quieto){
   // Copia temporal del arte y su encuadre anterior. Se crea antes de que el
   // modo del diálogo cambie, para que un pensamiento no salte a la izquierda.
   const estilo=leer(retrato)
   saliente=retrato.cloneNode(false)
   saliente.classList.add('if-retrato-saliente')
   saliente.dataset.transicion=mismo?'salida-expresion':'salida'
   saliente.style.setProperty('--if-opacidad-inicial',estilo.opacity||'1')
   saliente.style.setProperty('--if-transform-inicial',estilo.transform||'none')
   saliente.style.setProperty('--if-recorte-inicial',estilo.clipPath||'none')
   retrato.after(saliente)
   const copia=saliente
   temporizador=programar(()=>{
    copia.remove()
    if(saliente===copia)saliente=null
   },mismo?DURACION_EXPRESION:DURACION_RETRATO)
  }
  delete retrato.dataset.transicion
  if(estado){
   retrato.dataset.persona=estado.persona.toLowerCase()
   retrato.dataset.expresion=estado.expresion
   retrato.dataset.modo=estado.modo
   retrato.toggleAttribute('data-continuar',estado.continuar)
   retrato.hidden=false
   if(!quieto){
    void retrato.offsetWidth
    retrato.dataset.transicion=mismo?'expresion':'entrada'
   }
  }else retrato.hidden=true
  actual=estado?{...estado}:null
 }
 function limpiar(){
  retirar();actual=null;retrato.hidden=true
  delete retrato.dataset.transicion
 }
 return {actualizar,limpiar}
}

export function crearCierreInterfaz(root,{
 reducir=reducido,programar=setTimeout,cancelar=clearTimeout
}={}){
 let pendiente=false,temporizador,callback
 function cancelarCierre(){
  cancelar(temporizador);temporizador=undefined
  pendiente=false;callback=undefined
  root.removeAttribute('data-cerrando');root.inert=false
 }
 function finalizar(){
  if(!pendiente)return
  const alFinalizar=callback
  root.hidden=true
  cancelarCierre()
  alFinalizar?.()
 }
 function cerrar({inmediato=false,alFinalizar}={}){
  if(root.hidden)return false
  if(pendiente){if(inmediato)finalizar();return false}
  pendiente=true;callback=alFinalizar
  root.setAttribute('data-cerrando','');root.inert=true
  if(inmediato||reducir())finalizar()
  else temporizador=programar(finalizar,DURACION_CIERRE)
  return true
 }
 function abrir(){
  if(pendiente)cancelarCierre()
  root.hidden=false
 }
 return {abrir,cerrar,get cerrando(){return pendiente}}
}
