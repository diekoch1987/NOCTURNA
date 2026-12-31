import {intervencion} from '../motor/intervencion.js'
import {crearMemoria} from '../motor/memoria.js'
import {resolverPrueba,puedeTirar} from '../motor/pruebasHabilidad.js'
import {crearDonaciones} from '../motor/donaciones.js'

export const intuicion={id:'NOE_INTUITION_001',habilidad:'Intuición',modificador:6,caras:6,dificultad:8}
export const misionNoe={
 id:'QUEST_NOE_001',nombre:'LOS POBRES QUE NO EXISTEN',tipo:'Investigación secundaria',
 origen:'Capilla Belmont',fuente:'Noe',
 descripcion:'Investigar las irregularidades en la asistencia social destinada a las familias vulnerables de Constitución.',
 objetivo:'Hablar con Teresa.'
}
const testimonios=[
 ['doce','Noe identificó doce casos de asistencia social irregular.'],
 ['meses','Algunos beneficiarios figuran cobrando desde hace meses.'],
 ['inscripcion','Al menos una beneficiaria desconocía su inscripción.']
]
const preguntaA='¿No será un error administrativo?'
const tarot='¿Cuánto cobrás una lectura de tarot?'
const caso='Quería preguntarte algo sobre el caso.'
const donar='Quiero colaborar con la parroquia.'
const saludo='¡Nocturna! ¿Cómo andás?'
const cambio='¿Qué pasó? ¡Te cambió la cara!'
const oferta='Soy detective privada. Quizás pueda averiguar algo.'
const ayuda='¿Necesitan ayuda con algo?'
const aceptar='Voy a ver qué puedo hacer.'
const despedida='Nada, pasaba a saludarte.'
const n=texto=>['NOE',texto],a=texto=>['ACOTACION',texto],p=texto=>['NOCTURNA',texto]
const pensar=texto=>['PENSAMIENTO',texto]
const lineas={
 NOE_001:[n('¡Buenas! ¿Venís por las donaciones, por el tarot o porque necesitás un milagro? Te aviso que para lo último tenemos bastante demora.')],
 NOE_002_A:[n('Depende del milagro. Si querés llegar a fin de mes, ni Dios te puede garantizar nada.'),a('Noe se ríe.'),n('Soy Noe, un gusto. ¿Cómo te llamás?')],
 NOE_002_B:[n('Una jornada solidaria. Juntamos ropa, alimentos, medicamentos... Lo que venga. Cada vez tenemos más gente que necesita ayuda y menos gente que puede darla.'),n('Soy Noe, por cierto. ¿Vos?')],
 NOE_002_C:[n('Y sí. Dios nunca me dijo que no podía tirar las cartas. El cura, en cambio, tiene sus opiniones.'),a('Noe sonríe.'),n('Soy Noe. ¿Cómo te llamás?')],
 NOE_003:[p('Nocturna.'),n('¿Nocturna? ¡Qué nombre te mandaste! Yo también lo soy, eh, pero no por gusto.'),a('Noe se ríe a carcajadas de su propio chiste.'),n('¿Qué te trae por acá?')],
 NOE_004:[n('¡Ay, qué amor! Mirá que acá siempre necesitamos una mano. No te voy a dejar ir más, eh.'),a('Noe le da un empujoncito a Nocturna.'),
  pensar('Hace treinta segundos que la conozco y ya somos amigas.'),
  n('Estamos organizando una jornada solidaria para las familias del barrio. Cualquier cosa que tengas viene bien. Ropa, comida, qué sé yo.'),a('Noe se pone seria.'),
  pensar('Mmm… Hay algo más.')],
 NOE_005_SUCCESS:[n('El problema es que hay gente que figura como beneficiaria de una ayuda que nunca recibió. Y cuando intentamos averiguar qué pasó, nadie nos da una respuesta.')],
 NOE_005_FAILURE:[pensar('Ropa, comida… Algo voy a encontrar.')],
 NOE_006:[n('¿En serio? ¡Mirá vos! Y yo que estaba por tirarte las cartas para ver a qué te dedicabas.'),a('Noe se ríe.'),
  n('Mirá, todo empezó hace unas semanas. Una señora que viene siempre a la parroquia me pidió ayuda para tramitar una asistencia económica. Cuando consultamos su expediente, resulta que ya la estaba cobrando. ¡Pero la mujer no había visto un peso!'),
  n('Empecé a preguntar entre la gente que viene acá y encontré varios casos iguales.'),a('Noe baja ligeramente la voz.'),
  n('Lo que más bronca me da es que estamos hablando de gente que no tiene ni para comer.')],
 NOE_007:[['INVESTIGACIÓN','Noe · Capilla Belmont']],
 NOE_007_A:[p(preguntaA),
  n('Es lo primero que pensé. Una cosa es que se equivoquen con una persona, pero ya encontré doce casos. Y eso solamente entre la gente que viene a la parroquia.'),
  n('Además, algunos figuran cobrando la asistencia desde hace meses. Una de las señoras ni siquiera sabía que estaba inscripta.'),
  a('Noe niega con la cabeza.'),n('O son muy inútiles o hay alguien haciendo negocio con la necesidad de esta gente.')],
 NOE_008:[p(aceptar),n('¡Muchísimas gracias! No sabés lo que significa para nosotros.'),a('Noe recupera su sonrisa.'),
  n('Te voy a pasar el contacto de la señora que te conté. Se llama Teresa. Seguramente ella te pueda explicar mejor lo que pasó.'),
  n('Y cualquier cosa que necesites, sabés dónde encontrarme. Bueno, salvo los domingos a la mañana, que hasta Dios sabe que no me tiene que despertar.'),a('Noe se ríe.')],
 NOE_AVISO:[['NUEVA MISIÓN SECUNDARIA',misionNoe.nombre+'\nObjetivo actualizado: '+misionNoe.objetivo+'\nContacto de Teresa añadido al dispositivo de Nocturna.']],
 NOE_HUB:[n(saludo)],NOE_SOCIAL:[n(saludo)],
 NOE_TAROT:[['TAROT','Continuación pendiente']],
 NOE_PROFESION:[['DETECTIVE PRIVADA','Continuación pendiente']],
 NOE_DONACIONES:[['DONACIONES','Capilla Belmont']]
}
const preguntas=[
 [preguntaA,'NOE_007_A'],['¿Sospechás de alguien?','NOE_007_B'],
 ['¿Tenés los datos de las personas afectadas?','NOE_007_C'],['¿Hiciste alguna denuncia?','NOE_007_D']
]
const ruta=(texto,destino,pendiente=false)=>({texto,destino,pendiente})
const lectura=ruta(tarot,'NOE_TAROT',true)
const continuar=destino=>ruta('Continuar',destino)
const punto=id=>({tipo:'confianza',id,cambio:1,unico:'confianza:'+id})
const mision=estado=>({tipo:'mision',id:misionNoe.id,estado,unico:misionNoe.id+':'+estado})

export function crearNoe({memoria:m=crearMemoria('noe'),prueba=intuicion,azar,donaciones=crearDonaciones()}={}){
 let pagina=null
 const estado=()=>m.ultimo('mision',misionNoe.id)?.estado||'HIDDEN'
 const aceptada=()=>['ACCEPTED','IN_PROGRESS','COMPLETED'].includes(estado())
 const retorno=()=>aceptada()?'NOE_HUB':'NOE_SOCIAL'
 function diario(){
  return {
   estado:estado(),mision:aceptada()?misionNoe:null,contacto:m.ultimo('contacto','teresa'),
   entradas:m.exportar().filter(e=>e.tipo==='evidencia'&&e.mision===misionNoe.id&&e.descubierta)
  }
 }
 function opciones(nodo){
  switch(nodo){
   case 'NOE_001':return [
    ruta('Lo único que faltaba, que cobren los milagros.','NOE_002_A'),
    ruta('¿Qué están organizando acá?','NOE_002_B'),
    ruta('¿Tarot? ¿En una iglesia?','NOE_002_C'),ruta('Nada, estoy de paso.',null)]
   case 'NOE_002_A':case 'NOE_002_B':case 'NOE_002_C':return [continuar('NOE_003')]
   case 'NOE_003':return [
    ruta('Soy detective privada.','NOE_PROFESION',true),ruta(ayuda,'NOE_004'),lectura,
    ruta('Nada, solo paseaba. Un gusto, Noe. Nos vemos.',null)]
   case 'NOE_005_SUCCESS':return [
    ruta(oferta,'NOE_006'),ruta('Me refería a colaborar con alguna donación.','NOE_DONACIONES'),
    ruta('Espero que puedan solucionarlo.',null)]
   case 'NOE_005_FAILURE':return [
    ...(m.recuerda('nodo','NOE_TAROT')?[]:[lectura]),
    ruta('¡Genial! Voy a mirar qué puedo encontrar y vuelvo.',null)]
   case 'NOE_006':case 'NOE_007_A':return [continuar('NOE_007')]
   case 'NOE_007':return [
    ...preguntas.filter(([,id])=>!m.recuerda('pregunta_resuelta',id)).map(([texto,id])=>ruta(texto,id,!lineas[id])),
    aceptada()?ruta('Volver','NOE_HUB'):ruta(aceptar,'NOE_008')]
   case 'NOE_008':return [continuar('NOE_AVISO')]
   case 'NOE_AVISO':return [ruta('Finalizar',null)]
   case 'NOE_SOCIAL':case 'NOE_HUB':{
    const r=[]
    if(m.recuerda('nodo','NOE_006'))r.push(ruta(caso,'NOE_007'))
    else if(estado()==='AVAILABLE')r.push(ruta(oferta,'NOE_006'))
    else if(m.ultimo('tirada',prueba.id)?.exito)r.push(ruta(cambio,'NOE_005_SUCCESS'))
    else if(puedeTirar(m,prueba))r.push(ruta(ayuda,'NOE_004'))
    r.push(ruta(donar,'NOE_DONACIONES'),lectura,ruta(despedida,null))
    return r
   }
   case 'NOE_TAROT':case 'NOE_PROFESION':case 'NOE_DONACIONES':{
    const origen=m.ultimo('servicio',nodo).origen
    return [ruta('Volver',origen),ruta('Finalizar',null)]
   }
   default:throw Error('Faltan rutas para '+nodo)
  }
 }
 function mostrar(nodo,linea=0,eventos=[]){
  if(!nodo){
   m.registrar(...eventos,{tipo:'fin'},{tipo:'posicion',nodo:null})
   return pagina=null
  }
  const turno=intervencion(lineas[nodo],linea)
  linea=turno.inicio
  const {voz,texto,siguiente}=turno,ultima=siguiente===lineas[nodo].length
  if(!linea)eventos.push({tipo:'nodo',id:nodo,unico:'nodo:'+nodo})
  if(nodo==='NOE_005_SUCCESS')eventos.push(mision('AVAILABLE'))
  if(nodo==='NOE_007_A'&&ultima){
   eventos.push({tipo:'pregunta_resuelta',id:nodo,unico:'resuelta:'+nodo})
   for(const [id,texto] of testimonios)eventos.push({
    tipo:'evidencia',id,mision:misionNoe.id,fuente:'Noe',texto,descubierta:true,
    verificada:false,unico:misionNoe.id+':'+id})
  }
  if(nodo==='NOE_008'&&!linea)eventos.push(mision('ACCEPTED'),
   {tipo:'contacto',id:'teresa',nombre:'Teresa',unico:'contacto:teresa'},
   {tipo:'objetivo',id:misionNoe.id,texto:misionNoe.objetivo,unico:'objetivo:teresa'})
  if(nodo==='NOE_004'&&ultima){
   // Si se interrumpió la prueba, mostrar el valor guardado sin animarlo de nuevo.
   const animar=puedeTirar(m,prueba)
   const tirada=resolverPrueba(m,prueba,azar)
   if(!tirada.exito){
    nodo='NOE_005_FAILURE';linea=0
    eventos.push({tipo:'nodo',id:nodo,unico:'nodo:'+nodo})
   }
   m.registrar(...eventos,{tipo:'posicion',nodo,linea,turnosSeparados:true})
   return pagina={nodo,linea,voz,texto:lineas[nodo][linea][1],tirada,animar,opciones:tirada.exito?[ruta(cambio,'NOE_005_SUCCESS')]:opciones(nodo)}
  }
  m.registrar(...eventos,{tipo:'posicion',nodo,linea,turnosSeparados:true})
  pagina={nodo,linea,voz,texto}
  if(!ultima)pagina.opciones=[{...continuar(nodo),linea:siguiente}]
  else pagina.opciones=opciones(nodo)
  if(nodo==='NOE_005_FAILURE')pagina.tirada=m.ultimo('tirada',prueba.id)
  if(nodo==='NOE_DONACIONES'){
   const recursos=donaciones.disponibles()
   if(!recursos.length)pagina.texto+='\nSin recursos habilitados para donar.'
   pagina.opciones.unshift(...recursos.map(r=>({texto:r.nombre+' × '+r.cantidad,recurso:r.id})))
  }
  return pagina
 }
 return {
  diario,
  get errorGuardado(){return m.errorGuardado},
  inicio(){
   const pos=m.ultimo('posicion')
   const nodo=pos?.nodo||(m.recuerda('nodo','NOE_003')?retorno():'NOE_001')
   // NOE_004 pasó de cuatro a seis líneas al separar sus dos gestos.
   // Las partidas previas conservan el parlamento o pensamiento de origen.
   let linea=pos?.linea||0
   if(nodo==='NOE_004'&&!pos?.turnosSeparados)linea=[0,2,3,5][linea]??0
   return mostrar(nodo,linea,[{tipo:'encuentro',numero:m.encuentros+1}])
  },
  avanzar(i){
   const op=pagina?.opciones[i]
   if(!op)return pagina
   // Las propuestas no se guardan como pagos. Si se cierra la charla,
   // el inventario se consulta de nuevo y hace falta confirmar otra vez.
   if(op.recurso!==undefined){
    const solicitud=donaciones.proponer(op.recurso)
    if(!solicitud)return mostrar('NOE_DONACIONES')
    return pagina={nodo:'NOE_CONFIRMAR',linea:0,voz:'DONACIONES',
     texto:'Capilla Belmont · '+solicitud.nombre+' × '+solicitud.cantidad,
     opciones:[{texto:'Confirmar donación',solicitud},{texto:'Cancelar'}]}
   }
   if(pagina.nodo==='NOE_CONFIRMAR'){
    const entregado=op.solicitud&&donaciones.confirmar(op.solicitud)
    donaciones.cancelar()
    const estado=mostrar('NOE_DONACIONES')
    if(op.solicitud)estado.texto+='\n'+(entregado?'Donación registrada.':'Recurso no disponible.')
    return estado
   }
   const {destino,texto}=op,origen=pagina.nodo
   if(op.pendiente&&!lineas[destino])return pagina
   const eventos=[]
   if(destino!==origen)eventos.push({tipo:'respuesta',nodo:origen,id:destino,texto})
   if(destino==='NOE_002_A'&&origen==='NOE_001')eventos.push(punto('humor'))
   if(destino==='NOE_006'&&origen!==destino)eventos.push(punto('profesion'))
   if(['NOE_TAROT','NOE_PROFESION','NOE_DONACIONES'].includes(destino))
    eventos.push({tipo:'servicio',id:destino,origen})
   const volverPresentacion=destino==='NOE_003'&&['NOE_PROFESION','NOE_TAROT'].includes(origen)
   const linea=op.linea??(volverPresentacion?lineas.NOE_003.length-1:0)
   return mostrar(destino,linea,eventos)
  },
  terminar(){
   donaciones.cancelar()
   if(pagina){
    const eventos=[{tipo:'interrupcion',nodo:pagina.nodo,linea:pagina.linea}]
    // Salir del menú permite volver por el caso o elegir una visita social.
    if(pagina.nodo==='NOE_007')eventos.push({tipo:'posicion',nodo:null})
    m.registrar(...eventos)
   }
   pagina=null
  }
 }
}
