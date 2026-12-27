// Adaptador de presentación. No lee ni escribe memoria narrativa.
const personas=new Set(['VICKY','NOE','NOCTURNA'])
const sinTildes=t=>String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
export function modoDe(pagina){
 const voz=sinTildes(pagina.voz)
 const modo=sinTildes(pagina.modo??pagina.mode)
 if(['PENSAMIENTO','THOUGHT','INTERNO'].includes(modo)||voz==='PENSAMIENTO')return 'pensamiento'
 if(voz==='NARRADOR')return 'narrador'
 if(personas.has(voz))return 'habla'
 return 'sistema'
}
export function expresionDe(texto){
 const t=sinTildes(texto)
 if(/SORPRES|SORPREND/.test(t))return 'sorpresa'
 if(/SONRI|SONRIE|SONRISA|SONRIENDO|SE RIE|CARCAJADA/.test(t))return 'alegre'
 if(/SERIA|SERIO|FRUNCE|MIRA EL SUELO|DESVIA LA MIRADA|SILENCIO|PENSATIV|NIEGA CON LA CABEZA|BAJA LIGERAMENTE LA VOZ/.test(t))return 'seria'
 return null
}
export function crearInterferencia(root){
 const q=s=>root.querySelector(s), retrato=q('.if-retrato'), aviso=q('.if-aviso')
 const expresiones=new Map()
 let anterior=null,ultimoRetrato='',temporizador
 function cerrar(){
  expresiones.clear();anterior=null;ultimoRetrato=''
  retrato.hidden=true;aviso.hidden=true;clearTimeout(temporizador)
 }
 function notificar(titulo,texto){
  clearTimeout(temporizador);aviso.hidden=true
  q('.if-aviso strong').textContent=titulo
  q('.if-aviso span').textContent=texto
  // Reinicia la animación aun cuando llega otro aviso rápidamente.
  void aviso.offsetWidth;aviso.hidden=false
  temporizador=setTimeout(()=>{aviso.hidden=true},3400)
 }
 function mostrar(pagina,{npc,lugar,errorGuardado=false}){
  if(!pagina){cerrar();return}
  const voz=sinTildes(pagina.voz),modo=modoDe(pagina)
  if(modo==='narrador'){
   const e=expresionDe(pagina.texto)
   const contexto=sinTildes(pagina.texto)
   const personaje=contexto.includes('VICKY')?'VICKY':/\bNOE\b/.test(contexto)?'NOE':npc
   if(e&&personaje)expresiones.set(personaje,e)
  }
  const persona=modo==='pensamiento'?'NOCTURNA':modo==='habla'?voz:null
  const expresion=pagina.expresion??expresiones.get(persona)??'normal'
  const key=persona?persona+':'+expresion+':'+modo:''
  root.dataset.modo=modo
  root.dataset.voz=pagina.voz
  root.toggleAttribute('data-continuar',pagina.opciones.length===1&&sinTildes(pagina.opciones[0].texto)==='CONTINUAR')
  q('aside').textContent=lugar+(errorGuardado?' · No se pudo guardar':'')
  q('#voz').textContent=modo==='pensamiento'?'NOCTURNA':pagina.voz
  q('#linea').textContent=pagina.texto
  q('#linea').scrollTop=0
  retrato.hidden=!persona
  if(persona){
   retrato.dataset.persona=persona.toLowerCase()
   retrato.dataset.expresion=expresion
   if(key!==ultimoRetrato){
    retrato.style.animation='none';void retrato.offsetWidth;retrato.style.animation=''
   }
  }
  ultimoRetrato=key
  if(voz==='NUEVA MISION SECUNDARIA'&&anterior!==pagina.nodo)notificar('Nueva misión secundaria',pagina.texto.split('\n')[0])
  anterior=pagina.nodo
 }
 return {mostrar,cerrar,notificar}
}
