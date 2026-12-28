import {intervencion} from '../motor/intervencion.js'
import {domicilio} from './envios.js'
// Cada nodo contiene una secuencia de intervenciones y después sus opciones.
// Opción = texto, destino, nodo requerido y, si corresponde, decisión estable.
const v=(texto,dato)=>dato?['VICKY',texto,dato]:['VICKY',texto]
const n=texto=>['ACOTACION',texto]
const yo=texto=>['NOCTURNA',texto]
const pedido='¿No tendrás algo de dinero para darme?'
const dinero=()=>[['Sí, tomá. (Darle dinero).','dias','','dar_dinero'],['No, no tengo nada.','negativa','','negar_dinero']]
const cipay=()=>[n('Vicky sonríe.'),v('Si no tenés cash, también tengo Cipay. Soy una tirada, pero una tirada moderna.','cipay')]
const despedida=()=>['Espero que tengas noticias de él pronto.','','']
const encargo=[
 v('Bueno, sé que todos los jueves, antes de venir a escucharme, pasaba por la farmacia Hierba Verde. Supongo que ahí lo deben conocer bastante bien.','hierba_verde'),
 n('Vicky deja la guitarra a un lado.'),v('Disculpame, ¿cómo te llamás?')]
const nombre=[['Me gusta que me llamen Nocturna.','presentacion','','nombre_nocturna'],
 ['Digamos que soy una vecina solidaria.','','','pendiente']]
export const original={
 inicio:[[n('Vicky está sentada en un banco de la plaza con su guitarra. Al ver pasar a Nocturna, levanta la mano.'),
  v('Disculpame, ¿te puedo hacer una pregunta?')],
  ['Sí, claro.','pedido',''],['Depende de la pregunta.','depende',''],
  ['Estoy apurada, disculpame.','apurada',''],['Ignorarla.','ignorar','']],
 apurada:[[v('Ah, bueno. Disculpame vos. Que tengas buena noche.'),n('Vicky vuelve a acomodar su guitarra.')]],
 ignorar:[[n('Nocturna continúa caminando. Vicky vuelve a tocar su guitarra.')]],
 pedido:[[v(pedido),...cipay()],...dinero()],
 depende:[[v('Es bastante sencilla. '+pedido),...cipay()],...dinero()],
 negativa:[[v('Está bien. Gracias igual por detenerte.'),n('Vicky acomoda su guitarra y vuelve a tocar.')]],
 regreso:[[v(pedido)],...dinero()],
 dias:[[yo('Sí, tomá.'),n('Nocturna le entrega dinero. Vicky lo recibe con una sonrisa.'),v('Muchas gracias.'),
  n('Vicky guarda el dinero en el abrigo.'),
  n('Tras un silencio, Nocturna amaga con irse.'),
  v('Vienen siendo unos días muy difíciles, ¿sabés?')],
  ['¿Pasó algo?','preocupacion',''],['¿Probaste con trabajar?','trabajar','','trabajar'],
  ['Espero que las cosas mejoren.','ojala','']],
 trabajar:[[v('Sí, amiga, pero el sistema me expulsa y ya no hay tantas oportunidades para alguien de mi edad. Disculpame si te molesté.')]],
 ojala:[[v('Ojalá. Muchas gracias por todo.')]],
 preocupacion:[[yo('¿Pasó algo?'),v('Todos los jueves venía a verme. Hace años.','jueves'),
  n('Vicky mira a Nocturna a los ojos.'),v('Años, eh. Venía con su mujer, Ana.','ana'),
  n('Vicky baja la mirada y acomoda la guitarra entre las piernas.'),
  v('Ana falleció hace dos años ya. ¡Pero él siguió viniendo, eh! Todos los jueves estaba acá.','fallecimiento_ana')],
  ['¿Sabés dónde vive?','roberto',''],['Viste cómo son los viejos, pueden morirse.','insensibilidad','','morirse'],
  ['Espero que esté bien.','','']],
 insensibilidad:[[n('Vicky levanta la mirada y permanece unos segundos en silencio.'),
  v('Sí, soy consciente de eso. Precisamente por eso estoy preocupada.'),n('Vicky desvía la mirada.'),
  v('En fin. No te quiero aburrir con mis problemas.')],
  ['Disculpame, no quise ser insensible. ¿Sabés dónde vive?','disculpa','','disculpa'],
  ['Bueno, ojalá esté bien.','','']],
 disculpa:[[v('Está bien, no te preocupes.')],['','roberto','']],
 roberto:[[v('No exactamente. Sé que vive por acá cerca. Siempre volvía caminando.','vive_cerca'),
  ['PENSAMIENTO','Años viéndose todos los jueves y ni una dirección. ¿Qué más sabrá de él?'],
  v('Los jueves, cuando no podía venir, me mandaba dinero por Cipay. Ni siquiera cuando murió Ana dejó de hacerlo.','transferencias'),
  n('Levanta la mirada.'),v('Perdoname, ni siquiera te dije cómo se llama. Roberto.','nombre_roberto')],
  ['Si un viejo necesita ayuda, me anoto. ¿Cómo puedo ayudar?','encargo','','ayuda'],
  ['¿Te preocupa Roberto o la plata que te daba?','intenciones','','cuestionar'],despedida()],
 intenciones:[[n('Vicky frunce el ceño.'),
  v('La plata me hace falta, desde luego. Pero preferiría que Roberto estuviera bien, aunque no me diera nunca más un peso.','intenciones'),
  n('Vicky guarda silencio unos instantes.'),v('¿Tan difícil es de entender?')],
  ['Tenés razón. ¿Cómo puedo ayudarte?','encargo_alternativo','','ayuda'],despedida()],
 encargo:[[v('¿En serio?'),n('Vicky la mira con sorpresa.')],['','pista','']],
 encargo_alternativo:[[n('Vicky abre los ojos y levanta las cejas.')],['','pista','']],
 pista:[encargo,...nombre],
 presentacion:[[yo('Me gusta que me llamen Nocturna.'),v('Nocturna... Qué buen nombre artístico.'),n('Vicky sonríe.'),
  v('Yo soy Victoria, pero todo el mundo me dice Vicky. Muchas gracias, Nocturna. De verdad.','nombre_vicky')],
  ['Voy a pasar por la farmacia. Si averiguo algo, te aviso.','','','promesa'],
  ['Antes de irme, ¿hay algo más que deba saber sobre Roberto?','','','pendiente'],
  ['¿Qué tipo de música tocás?','','','pendiente']]
}
export const mision={
 id:'roberto',nombre:'La desaparición de Roberto',
 objetivo:'Visitar Hierba Verde y consultar la terminal de envíos junto a la puerta.',
 // Domicilio provisional del registro de envíos. El paradero sigue abierto.
 domicilio
}
export function seguimiento(memoria){
 const estado=memoria.ultimo('mision',mision.id)?.estado||'bloqueada'
 const pista=memoria.ultimo('pista',mision.id)?.texto
 const domicilio=memoria.ultimo('hallazgo','domicilio_roberto')?.texto
 const objetivo=domicilio?'Domicilio registrado en Hierba Verde · '+domicilio:pista?mision.objetivo:null
 return {nombre:mision.nombre,estado,pista,objetivo,domicilio,puedeConsultar:estado==='aceptada'&&!!pista}
}
// Hallazgo de Nocturna en esta misión. No supone haberle informado a Vicky.
export function recuperarDomicilio(memoria){
 const estado=seguimiento(memoria)
 if(!estado.puedeConsultar)return null
 if(!estado.domicilio)memoria.registrar({tipo:'hallazgo',id:'domicilio_roberto',mision:mision.id,
  origen:'envios_hierba_verde',texto:mision.domicilio,unico:'domicilio_roberto'})
 return seguimiento(memoria).domicilio
}
const puntos=(id,cambio)=>({tipo:'confianza',id,cambio,unico:'confianza:'+id})
function decidir(memoria,nodo,indice,[texto,destino,,accion]){
 const id=accion||nodo+'_'+indice
 const eventos=[{tipo:'respuesta',id,nodo,indice,texto,destino},{tipo:'decision',id,nodo}]
 if(texto.includes('¿'))eventos.push({tipo:'pregunta',id,autor:'NOCTURNA',texto})
 if(accion==='dar_dinero'){
  eventos.push({tipo:'entrega',id:'dinero',unico:'dinero'},puntos('dinero',1))
 }
 if(accion==='trabajar'||accion==='morirse'){
  const otra=accion==='trabajar'?'morirse':'trabajar'
  if(memoria.recuerda('decision',otra))eventos.push(puntos('ambas_desagradables',-1))
 }
 if(accion==='ayuda'){
  eventos.push(puntos('ayuda',1),{tipo:'mision',id:mision.id,estado:'aceptada',unico:'aceptar_roberto'})
 }
 if(accion==='nombre_nocturna')eventos.push({tipo:'informacion',id:accion,texto})
 if(accion==='promesa')eventos.push({tipo:'promesa',id:'avisar_roberto',estado:'pendiente',texto,unico:'avisar_roberto'})
 return eventos
}
function regreso(g,m){
 const ultima=m.ultimo('posicion')
 // Una interrupción antes de un dato importante no debe saltearlo al volver.
 if(ultima?.nodo&&Object.hasOwn(g,ultima.nodo)&&g[ultima.nodo][0][ultima.linea])return ultima
 const final=nodo=>({nodo,linea:g[nodo][0].length-1})
 if(m.recuerda('informacion','nombre_vicky')&&g.presentacion)return final('presentacion')
 if(g.pista&&m.cumple(v=>v.recuerda('decision','ayuda')&&v.recuerda('pista','roberto')))return final('pista')
 if(m.recuerda('entrega','dinero')&&g.dias)return final('dias')
 return {nodo:m.recuerda('decision','negar_dinero')?'regreso':'inicio',linea:0}
}
export function conversacion(g,m,desde){
 let pagina
 function mostrar(nodo,linea,eventos){
  if(!nodo){
   m.registrar(...eventos,{tipo:'fin'},{tipo:'posicion',nodo:null})
   return null
  }
  const [lineas,...rutas]=g[nodo]
  const {inicio,siguiente,voz,texto,acotacion}=intervencion(lineas,linea)
  linea=inicio
  const dato=lineas[linea][2]
  if(!linea||!pagina)eventos.push({tipo:'nodo',id:nodo})
  eventos.push({tipo:'linea',nodo,linea,voz,texto,acotacion},{tipo:'posicion',nodo,linea})
  if(voz==='VICKY'&&texto.includes('¿'))eventos.push({tipo:'pregunta',autor:voz,texto})
  if(dato)eventos.push({tipo:'informacion',id:dato,texto})
  if(dato==='hierba_verde'&&m.recuerda('decision','ayuda')){
   eventos.push({tipo:'pista',id:mision.id,texto,unico:'pista_hierba_verde'})
  }
  m.registrar(...eventos)
  const opciones=[]
  if(siguiente<lineas.length)opciones.push({texto:'Continuar',destino:nodo,linea:siguiente})
  else{
   rutas.forEach((r,i)=>{
    if(r[2]&&!m.cumple(r[2]))return
    opciones.push({texto:r[0]||'Continuar',destino:r[1],indice:i,pendiente:!r[1]&&['pendiente','promesa'].includes(r[3])})
   })
   if(!opciones.length)opciones.push({texto:'Finalizar',destino:''})
  }
  return {nodo,linea,voz,texto,acotacion,opciones}
 }
 const inicio=desde?{nodo:desde,linea:0}:regreso(g,m)
 pagina=mostrar(inicio.nodo,inicio.linea,[{tipo:'encuentro',numero:m.encuentros+1}])
 return {
  get pagina(){return pagina},
  avanzar(i){
   const op=pagina?.opciones[i]
   if(!op)return pagina
   const ruta=op.indice===undefined?null:g[pagina.nodo][op.indice+1]
   const eventos=ruta?.[0]?decidir(m,pagina.nodo,op.indice,ruta):[]
   pagina=mostrar(op.destino,op.linea||0,eventos)
   return pagina
  },
  cerrar(){
   if(pagina)m.registrar({tipo:'interrupcion',nodo:pagina.nodo,linea:pagina.linea})
   pagina=null
  }
 }
}
