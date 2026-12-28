// Solo un banco de pruebas de presentación: no modifica la partida ni la memoria.
import {crearInterferencia,pintarRespuestas} from './interferencia.js'
import {crearNotificaciones,avisosDeEventos} from './notificaciones.js'
const avisos=crearNotificaciones()
const root=document.querySelector('#charla'), ui=crearInterferencia(root,{avisos}), opciones=document.querySelector('#respuestas')
const escenas={
 VICKY:{voz:'VICKY',acotacion:'Vicky baja la mirada y acomoda la guitarra entre las piernas.',texto:'Yo soy Victoria, pero todo el mundo me dice Vicky. Muchas gracias, Nocturna. De verdad.',opciones:[{texto:'Voy a pasar por la farmacia. Si averiguo algo, te aviso.',pendiente:true},{texto:'Antes de irme, ¿hay algo más que deba saber sobre Roberto?',pendiente:true},{texto:'¿Qué tipo de música tocás?',pendiente:true}]},
 NOE:{voz:'NOE',acotacion:'Noe sonríe.',texto:'¡Buenas! ¿Venís por las donaciones, por el tarot o porque necesitás un milagro? Te aviso que para lo último tenemos bastante demora.',opciones:[{texto:'Lo único que faltaba, que cobren los milagros.'},{texto:'¿Qué están organizando acá?'},{texto:'¿Tarot? ¿En una iglesia?'},{texto:'Nada, estoy de paso.'}]},
 NOCTURNA:{voz:'NOCTURNA',texto:'Voy a ver qué puedo hacer.',opciones:[{texto:'Continuar'}]},
 PENSAMIENTO:{voz:'NOCTURNA',modo:'pensamiento',texto:'Hay algo que no me están contando.',opciones:[{texto:'Continuar'}]},
 ACOTACION:{voz:'ACOTACION',texto:'La plaza queda en silencio por un instante.',opciones:[{texto:'Continuar'}]}
}
let actual='VICKY',npc='VICKY',iExp=0,sel=0
const expresiones=['normal','seria','alegre']
function seleccionar(i){sel=(i+opciones.children.length)%opciones.children.length;[...opciones.children].forEach((b,j)=>{b.classList.toggle('activa',j===sel);b.setAttribute('aria-pressed',String(j===sel))})}
function render(modo,reiniciar=true){
 actual=modo
 if(modo==='VICKY'||modo==='NOE')npc=modo
 if(reiniciar)iExp=0
 document.body.dataset.npcPreview=npc
 const d={...escenas[modo],expresion:modo==='PENSAMIENTO'?'seria':expresiones[iExp]}
 ui.mostrar(d,{npc,lugar:npc==='NOE'?'Capilla Belmont':'Plaza Constitución'})
 pintarRespuestas(opciones,d.opciones,{seleccionar,activar:()=>render(['NOCTURNA','PENSAMIENTO','ACOTACION'].includes(modo)?npc:'NOCTURNA')})
}
for(const modo of Object.keys(escenas))document.querySelector('#pv-'+modo.toLowerCase()).onclick=()=>render(modo)
document.querySelector('#pv-cerrar').onclick=()=>ui.cerrar()
document.querySelector('#pv-expresion').onclick=()=>{iExp=(iExp+1)%expresiones.length;render(actual,false)}
document.querySelector('#pv-aviso').onclick=()=>{
 avisos.limpiar()
 avisos.encolar(...avisosDeEventos({npc:'vicky',eventos:[
  {tipo:'confianza',cambio:1},
  {tipo:'mision',id:'roberto',estado:'aceptada'},
  {tipo:'pista',unico:'pista_hierba_verde',id:'roberto'}
 ]},{misiones:{roberto:'La desaparición de Roberto'}}))
 avisos.encolar(...avisosDeEventos({npc:'noe',eventos:[
  {tipo:'evidencia',descubierta:true},{tipo:'evidencia',descubierta:true},{tipo:'evidencia',descubierta:true},
  {tipo:'contacto',nombre:'Teresa'},
  {tipo:'objetivo',texto:'Hablar con Teresa.'}
 ]}))
}
window.addEventListener('keydown',e=>{if(e.target.closest('#control-visual')||root.hidden||ui.cerrando)return;if(e.code==='Escape'){e.preventDefault();ui.cerrar();return}if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();seleccionar(sel+(e.code==='ArrowDown'?1:-1))}else if(e.code==='Enter'||e.code==='Space'){e.preventDefault();opciones.children[sel]?.click()}})
render('VICKY')
