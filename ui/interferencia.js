// Adaptador de presentación. No lee ni escribe memoria narrativa.
import {crearTransicionesRetrato,crearCierreInterfaz} from './transiciones.js'
const personas=new Set(['VICKY','NOE','NOCTURNA'])
const sinTildes=t=>String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
export function modoDe(pagina){
 const voz=sinTildes(pagina.voz)
 const modo=sinTildes(pagina.modo??pagina.mode)
 if(['PENSAMIENTO','THOUGHT','INTERNO'].includes(modo)||voz==='PENSAMIENTO')return 'pensamiento'
 if(voz==='ACOTACION')return 'acotacion'
 if(personas.has(voz))return 'habla'
 return 'sistema'
}
export function expresionDe(texto){
 const t=sinTildes(texto)
 if(/SORPRES|SORPREND/.test(t))return 'sorpresa'
 if(/SONRI|SONRIE|SONRISA|SONRIENDO|SE RIE|CARCAJADA/.test(t))return 'alegre'
 if(/SERIA|SERIO|FRUNCE|MIRA EL SUELO|BAJA LA MIRADA|DESVIA LA MIRADA|SILENCIO|PENSATIV|NIEGA CON LA CABEZA|BAJA LIGERAMENTE LA VOZ/.test(t))return 'seria'
 return null
}
// La paginación es sólo visual. La última parte recupera las opciones originales.
const lectores=new WeakMap()
export function fragmentoVisible(texto,cabe){
 if(cabe(texto))return texto
 const caracteres=Array.from(texto)
 let bajo=0,alto=caracteres.length
 while(alto-bajo>1){
  const medio=Math.floor((bajo+alto)/2)
  if(cabe(caracteres.slice(0,medio).join('')))bajo=medio
  else alto=medio
 }
 const parte=caracteres.slice(0,Math.max(1,bajo)).join('')
 const corte=parte.search(/\s+\S*$/u)
 return corte>0?parte.slice(0,corte):parte
}
export function crearInterferencia(root,{avisos}={}){
 const q=s=>root.querySelector(s), retrato=q('.if-retrato'), aviso=q('.if-aviso')
 const expresiones=new Map(),retratos=crearTransicionesRetrato(retrato),cierre=crearCierreInterfaz(root)
 const respuestas=q('#respuestas'),globo=q('.if-globo')
 const linea=q('#linea')
 let restante='',lecturaPrevia=false,permiteContinuar=false,ayudaOriginal='',repintar
 function colocar(continuar){
  root.toggleAttribute('data-continuar',continuar)
  retrato.toggleAttribute('data-continuar',continuar)
  if(continuar&&respuestas.parentNode!==globo)globo.append(respuestas)
  else if(!continuar&&respuestas.parentNode===globo)q('#texto').after(respuestas)
 }
 function ajustar(){
  linea.style.fontSize=''
  linea.textContent=restante
  const cabe=()=>linea.scrollHeight<=linea.clientHeight&&linea.scrollWidth<=linea.clientWidth
  if(!linea.clientWidth||cabe())return true
  const base=parseFloat(getComputedStyle(linea).fontSize)
  for(let px=Math.floor(base*2)/2;px>=Math.max(12,base*.85);px-=.5){
   linea.style.fontSize=px+'px'
   if(cabe())return true
  }
  return false
 }
 lectores.set(respuestas,(rutas,acciones)=>{
  let intermedia=false
  function presentar(forzar=false){
   if(root.hidden||cierre.cerrando)return
   // La última página debe caber también junto a las respuestas.
   let cabeAlElegir=true
   if(lecturaPrevia){
    colocar(false)
    cabeAlElegir=ajustar()
   }
   colocar(permiteContinuar)
   const completa=ajustar()&&cabeAlElegir
   if(!completa&&!permiteContinuar){
    colocar(true)
    ajustar()
   }
   linea.scrollTop=0
   if(completa){
    q('.if-ayuda').textContent=ayudaOriginal
    if(forzar||intermedia){
     if(lecturaPrevia){
      // Revelar las opciones es un cambio visual, sin avanzar el guion.
      dibujar(respuestas,[{texto:'Continuar'}],{seleccionar:acciones.seleccionar,activar(){
       if(!lecturaPrevia||repintar!==recalcularPagina||root.hidden||cierre.cerrando)return
       lecturaPrevia=false
       permiteContinuar=false
       presentar(true)
      }})
     }else dibujar(respuestas,rutas,acciones)
    }
    intermedia=false
    return
   }
   // Con opciones, la flecha puede disponer de un globo más ancho.
   // Si ahora cabe, equilibrar los fragmentos para evitar una última palabra aislada.
   const limite=(!permiteContinuar||!cabeAlElegir)&&linea.scrollHeight<=linea.clientHeight?Math.ceil(restante.length*.6):Infinity
   const parte=fragmentoVisible(restante,t=>{
    linea.textContent=t
    return t.length<=limite&&linea.scrollHeight<=linea.clientHeight&&linea.scrollWidth<=linea.clientWidth
   })
   linea.textContent=parte
   q('.if-ayuda').textContent='Espacio / tocá para seguir leyendo'
   intermedia=true
   dibujar(respuestas,[{texto:'Continuar'}],{seleccionar:acciones.seleccionar,activar(){
    restante=restante.slice(parte.length).trimStart()
    presentar(true)
   }})
  }
  const recalcularPagina=()=>presentar()
  repintar=recalcularPagina
  presentar(true)
 })
 const recalcular=()=>repintar?.()
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(recalcular).observe(root)
 root.ownerDocument?.fonts?.addEventListener('loadingdone',recalcular)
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
  if(arrastre||root.hidden||cierre.cerrando||!root.hasAttribute('data-continuar')||respuestas.inert||
     e.defaultPrevented||e.button!==0||e.target.closest('button,a,input,select,textarea,[role="button"]'))return
  respuestas.firstElementChild?.click()
 },true)
 let anterior=null,ultimoPanel='',temporizador
 function cerrar({inmediato=false,alFinalizar}={}){
  if(root.hidden||cierre.cerrando){
   if(inmediato&&cierre.cerrando)cierre.cerrar({inmediato:true})
   return
  }
  inicio=null;repintar=null
  retratos.actualizar(null)
  cierre.cerrar({inmediato,alFinalizar:()=>{
   root.removeAttribute('data-continuar')
   expresiones.clear();anterior=null;ultimoPanel=''
   retratos.limpiar();aviso.hidden=true;clearTimeout(temporizador)
   alFinalizar?.()
  }})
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
 function mostrar(pagina,{npc,lugar,errorGuardado=false}={}){
  if(!pagina){cerrar();return}
  cierre.abrir()
  const voz=sinTildes(pagina.voz),modo=modoDe(pagina)
  const gesto=modo==='acotacion'?pagina.texto:null
  if(gesto){
   const e=expresionDe(gesto)
   const contexto=sinTildes(gesto)
   const personaje=contexto.includes('VICKY')?'VICKY':/\bNOE\b/.test(contexto)?'NOE':npc
   if(e&&personaje)expresiones.set(personaje,e)
  }
  const persona=modo==='pensamiento'?'NOCTURNA':modo==='habla'?voz:null
  const expresion=pagina.expresion??expresiones.get(persona)??'normal'
  const continuar=pagina.opciones.length===1&&sinTildes(pagina.opciones[0].texto)==='CONTINUAR'
  lecturaPrevia=modo==='habla'&&!continuar&&pagina.opciones.length>0
  permiteContinuar=continuar||lecturaPrevia
  retratos.actualizar(persona?{persona,modo,expresion,continuar:permiteContinuar}:null)
  root.dataset.modo=modo
  root.dataset.voz=pagina.voz
  colocar(permiteContinuar)
  q('#if-lugar').textContent=lugar+(errorGuardado?' · No se pudo guardar':'')
  q('.if-ayuda').textContent=root.hasAttribute('data-continuar')?'Espacio / tocá en cualquier lugar':'↑ ↓ / tocar para elegir'
  const panel=q('#texto'),firma=modo+':'+voz
  if(firma!==ultimoPanel||modo==='acotacion'){
   panel.style.animation='none';void panel.offsetWidth;panel.style.animation=''
  }
  ultimoPanel=firma
  q('#voz').textContent=modo==='acotacion'?'':modo==='pensamiento'?'NOCTURNA':pagina.voz
  linea.textContent=pagina.texto
  linea.scrollTop=0
  restante=pagina.texto
  ayudaOriginal=q('.if-ayuda').textContent
  if(!avisos&&voz==='NUEVA MISION SECUNDARIA'&&anterior!==pagina.nodo)notificar('Nueva misión secundaria',pagina.texto.split('\n')[0])
  anterior=pagina.nodo
 }
 return {mostrar,cerrar,notificar,get cerrando(){return cierre.cerrando}}
}

// La misma construcción de opciones se usa en el juego y en la prueba visual.
export function pintarRespuestas(contenedor,rutas,acciones){
 const leer=lectores.get(contenedor)
 if(leer)return leer(rutas,acciones)
 dibujar(contenedor,rutas,acciones)
}
function dibujar(contenedor,rutas,{seleccionar,activar}){
 contenedor.replaceChildren()
 rutas.forEach(({texto,pendiente},i)=>{
  const boton=document.createElement('button'),etiqueta=document.createElement('span')
  if(i<26&&texto!=='Continuar')boton.setAttribute('aria-keyshortcuts',String.fromCharCode(65+i))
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
