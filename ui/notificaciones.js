// INTERFERENCIA: traducción de hechos registrados a avisos; sin reglas narrativas.
const nombre=valor=>({vicky:'Vicky',noe:'Noe',nocturna:'Nocturna'}[valor]??String(valor||''))
const detalle=(evento,npc)=>evento.texto||evento.nombre||nombre(npc)
export function avisosDeEventos({npc,eventos},{misiones={},mostrarValores=true}={}){
 const lista=[]
 const evidencias=eventos.filter(e=>e.tipo==='evidencia'&&e.descubierta)
 const pistas=eventos.filter(e=>['pista','hallazgo'].includes(e.tipo))
 const confianza=eventos.filter(e=>e.tipo==='confianza').reduce((total,e)=>total+e.cambio,0)
 let confianzaEmitida=false,evidenciasEmitidas=false,pistasEmitidas=false
 for(const e of eventos){
  switch(e.tipo){
   case 'confianza':
    if(confianzaEmitida||!confianza)break
    confianzaEmitida=true
    lista.push({tipo:confianza>0?'confianza-mas':'confianza-menos',
     titulo:confianza>0?'Confianza aumentada':'Confianza disminuida',
     texto:nombre(npc),valor:mostrarValores?(confianza>0?'+':'')+confianza:undefined})
    break
   case 'pista':
   case 'hallazgo':
    if(pistasEmitidas)break
    pistasEmitidas=true
    lista.push({tipo:'pista',titulo:pistas.length>1?'Nuevas pistas':'Nueva pista',
     texto:pistas.length>1?pistas.length+' hallazgos · '+nombre(npc):
      e.unico==='pista_hierba_verde'?'Roberto · Farmacia Hierba Verde':
      e.id==='domicilio_roberto'?'Roberto · Domicilio registrado':detalle(e,npc)})
    break
   case 'evidencia':
    if(!e.descubierta||evidenciasEmitidas)break
    evidenciasEmitidas=true
    lista.push({tipo:'evidencia',titulo:'Cuaderno actualizado',
     texto:evidencias.length>1?evidencias.length+' testimonios de '+nombre(npc):detalle(e,npc)})
    break
   case 'contacto':
    lista.push({tipo:'contacto',titulo:'Nuevo contacto',texto:detalle(e,npc)})
    break
   case 'objetivo':
    lista.push({tipo:'objetivo',titulo:'Objetivo actualizado',texto:detalle(e,npc)})
    break
   case 'mision':
    if(String(e.estado).toLowerCase()==='aceptada'||String(e.estado).toUpperCase()==='ACCEPTED')
     lista.push({tipo:'mision',titulo:'Nueva misión secundaria',texto:misiones[e.id]??detalle(e,npc)})
    break
  }
 }
 return lista
}

// Cola secuencial independiente del DOM; permite pruebas con reloj simulado.
export function crearColaAvisos({mostrar,salir,ocultar,programar=setTimeout,cancelar=clearTimeout,duracion=3100,transicion=260}){
 const cola=[]
 let activo=false,temporizador
 function siguiente(){
  if(activo||!cola.length)return
  activo=true
  mostrar(cola.shift())
  temporizador=programar(()=>{
   salir()
   temporizador=programar(()=>{
    ocultar();activo=false;siguiente()
   },transicion)
  },duracion)
 }
 return {
  encolar(...avisos){cola.push(...avisos.filter(a=>a?.titulo));siguiente()},
  limpiar(){cancelar(temporizador);cola.length=0;activo=false;ocultar()}
 }
}

// Efectos de interfaz no musicales, muy breves. No hay reproducción automática
// sin una interacción del jugador que habilite Web Audio.
function crearSonido(doc){
 const win=doc.defaultView
 let ctx
 const activar=()=>{
  if(!ctx){
   const Audio=win?.AudioContext||win?.webkitAudioContext
   if(!Audio)return
   try{ctx=new Audio()}catch{return}
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 for(const evento of ['click','keydown','pointerup'])doc.addEventListener(evento,activar,true)
 const tonos={
  'confianza-mas':[420,740],'confianza-menos':[540,275],
  pista:[680,460],evidencia:[760,570],contacto:[500,575],
  objetivo:[580,700],mision:[360,660],general:[480,620]
 }
 return {
  tocar(tipo){
   if(ctx?.state!=='running'||doc.visibilityState==='hidden')return
   try{
    const [a,b]=tonos[tipo]||tonos.general,t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
    o.type='sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+.095)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.038,t+.012)
    g.gain.exponentialRampToValueAtTime(.0001,t+.15)
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.16)
   }catch{/* El sonido nunca debe bloquear la interfaz. */}
  },
  cerrar(){
   for(const evento of ['click','keydown','pointerup'])doc.removeEventListener(evento,activar,true)
   ctx?.close().catch(()=>{})
  }
 }
}
const iconos={
 'confianza-mas':'↗','confianza-menos':'↘',pista:'⌕',evidencia:'≡',
 contacto:'◎',objetivo:'⊕',mision:'◆',general:'◆'
}
export function crearNotificaciones({doc=document,sonido=true,duracion=3100}={}){
 const el=doc.createElement('div'),icon=doc.createElement('i'),cuerpo=doc.createElement('div')
 const titulo=doc.createElement('strong'),texto=doc.createElement('span'),valor=doc.createElement('b')
 el.id='if-notificacion';el.hidden=true;el.setAttribute('role','status')
 el.setAttribute('aria-live','polite');el.setAttribute('aria-atomic','true')
 icon.className='if-notificacion-icono';icon.setAttribute('aria-hidden','true')
 cuerpo.className='if-notificacion-cuerpo';valor.className='if-notificacion-valor'
 cuerpo.append(titulo,texto);el.append(icon,cuerpo,valor);doc.body.append(el)
 const audio=sonido?crearSonido(doc):null
 // El popover manual permite mostrar el aviso sobre diálogos modales nativos
 // sin capturar foco ni clics, incluyendo hallazgos durante la exploración.
 let popover=typeof el.showPopover==='function'
 if(popover)el.setAttribute('popover','manual')
 const cola=crearColaAvisos({
  duracion,
  mostrar(aviso){
   el.dataset.tipo=aviso.tipo||'general';icon.textContent=iconos[el.dataset.tipo]||iconos.general
   titulo.textContent=aviso.titulo;texto.textContent=aviso.texto??''
   texto.hidden=!aviso.texto;valor.textContent=aviso.valor??'';valor.hidden=aviso.valor==null
   el.classList.remove('if-notificacion-salida')
   el.hidden=false
   if(popover){
    try{el.showPopover()}catch{popover=false;el.removeAttribute('popover')}
   }
   if(!popover)([...doc.querySelectorAll('dialog[open]')].at(-1)||doc.body).append(el)
   audio?.tocar(aviso.tipo)
  },
  salir(){el.classList.add('if-notificacion-salida')},
  ocultar(){
   if(popover&&el.matches(':popover-open'))el.hidePopover()
   el.hidden=true;el.classList.remove('if-notificacion-salida')
   if(el.parentNode!==doc.body)doc.body.append(el)
  }
 })
 return {
  encolar:cola.encolar,limpiar:cola.limpiar,
  cerrar(){cola.limpiar();audio?.cerrar();el.remove()}
 }
}
