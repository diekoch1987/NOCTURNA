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
export function crearInterferencia(root,{avisos}={}){
 const q=s=>root.querySelector(s), retrato=q('.if-retrato'), aviso=q('.if-aviso')
 const expresiones=new Map()
 const respuestas=q('#respuestas'),globo=q('.if-globo')
 // Capturar antes de que un botón cambie la página. Un clic en una opción
 // nunca debe avanzar también el turno que acaba de abrir.
 let inicio=null
 root.addEventListener('pointerdown',e=>{
  inicio={x:e.clientX,y:e.clientY,id:e.pointerId,arrastre:!e.isPrimary}
 },true)
 root.addEventListener('pointermove',e=>{
  if(inicio?.id===e.pointerId&&Math.hypot(e.clientX-inicio.x,e.clientY-inicio.y)>10)
   inicio.arrastre=true
 },true)
 root.addEventListener('pointercancel',()=>{inicio=null},true)
 root.addEventListener('click',e=>{
  const arrastre=inicio?.arrastre
  inicio=null
  if(arrastre||root.hidden||!root.hasAttribute('data-continuar')||respuestas.inert||
     e.defaultPrevented||e.button!==0||e.target.closest('button,a,input,select,textarea,[role="button"]'))return
  respuestas.firstElementChild?.click()
 },true)
 let anterior=null,ultimoRetrato='',temporizador
 function cerrar(){
  root.removeAttribute('data-continuar')
  inicio=null
  expresiones.clear();anterior=null;ultimoRetrato=''
  retrato.hidden=true;aviso.hidden=true;clearTimeout(temporizador)
 }
 function notificar(titulo,texto){
  if(avisos)return avisos.encolar({tipo:'general',titulo,texto})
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
  const continuar=pagina.opciones.length===1&&sinTildes(pagina.opciones[0].texto)==='CONTINUAR'
  root.toggleAttribute('data-continuar',continuar)
  // El botón comparte la posición y la animación del globo que lo contiene.
  if(continuar&&respuestas.parentNode!==globo)globo.append(respuestas)
  else if(!continuar&&respuestas.parentNode===globo)q('#texto').after(respuestas)
  q('#if-lugar').textContent=lugar+(errorGuardado?' · No se pudo guardar':'')
  q('.if-ayuda').textContent=root.hasAttribute('data-continuar')?'Espacio / tocá en cualquier lugar':'↑ ↓ / A–'+String.fromCharCode(64+pagina.opciones.length)+' / tocar para elegir'
  const panel=q('#texto');panel.style.animation='none';void panel.offsetWidth;panel.style.animation=''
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
  if(!avisos&&voz==='NUEVA MISION SECUNDARIA'&&anterior!==pagina.nodo)notificar('Nueva misión secundaria',pagina.texto.split('\n')[0])
  anterior=pagina.nodo
 }
 return {mostrar,cerrar,notificar}
}

// La misma construcción de opciones se usa en el juego y en la prueba visual.
export function pintarRespuestas(contenedor,rutas,{seleccionar,activar}){
 contenedor.replaceChildren()
 rutas.forEach(({texto,pendiente},i)=>{
  const boton=document.createElement('button'),etiqueta=document.createElement('span')
  boton.dataset.letra=String.fromCharCode(65+i)
  boton.style.animationDelay=(i*40)+'ms'
  etiqueta.textContent=texto
  if(pendiente)etiqueta.appendChild(document.createElement('small')).textContent='Continuación pendiente'
  boton.append(etiqueta)
  boton.onclick=()=>{if(!contenedor.inert)activar(i)}
  boton.onfocus=()=>seleccionar(i)
  boton.onpointerenter=e=>{if(e.pointerType==='mouse')seleccionar(i)}
  contenedor.append(boton)
 })
 contenedor.scrollTop=0
 seleccionar(0)
}
