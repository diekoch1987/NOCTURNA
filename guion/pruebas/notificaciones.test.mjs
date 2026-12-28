import assert from 'node:assert/strict'
import {test} from 'node:test'
import {crearMemoria,suscribirMemoria} from '../../motor/memoria.js'
import {avisosDeEventos,crearColaAvisos} from '../../ui/notificaciones.js'
import {conversacion,original,recuperarDomicilio,mision} from '../../constitucion/vickyV2.js'
import {crearNoe,misionNoe} from '../../constitucion/noe.js'

const store=()=>{const datos=new Map();return {getItem:k=>datos.get(k)||null,setItem:(k,v)=>datos.set(k,v)}}
const nombres={[mision.id]:mision.nombre,[misionNoe.id]:misionNoe.nombre}
function escuchar(t){
 const salida=[]
 const quitar=suscribirMemoria(lote=>salida.push(...avisosDeEventos(lote,{misiones:nombres})))
 t.after(quitar)
 return salida
}
const confianza=(id,cambio)=>({tipo:'confianza',id,cambio,unico:'confianza:'+id})

test('sólo nuevos eventos; memoria restaurada, recargada y simulada no notifica',t=>{
 const salida=escuchar(t),almacen=store(),memoria=crearMemoria('vicky',{almacen})
 memoria.registrar(confianza('dinero',1))
 memoria.registrar(confianza('dinero',1))
 assert.deepEqual(salida.map(a=>[a.tipo,a.valor]),[['confianza-mas','+1']])
 assert.equal(memoria.confianza,1)
 const recargada=crearMemoria('vicky',{almacen})
 assert.equal(recargada.confianza,1)
 recargada.registrar(confianza('dinero',1))
 recargada.restaurar(recargada.exportar())
 recargada.simular().registrar(confianza('simulada',5))
 assert.equal(salida.length,1)
 recargada.registrar(confianza('desagradable',-1))
 assert.deepEqual(salida.map(a=>a.valor),['+1','-1'])
 assert.equal(recargada.confianza,0)
})

test('agrupa testimonios y hallazgos por lote y no muestra evidencia no descubierta',()=>{
 const eventos=[
  ...[1,2,3].map(id=>({tipo:'evidencia',id,descubierta:true})),
  {tipo:'evidencia',id:4,descubierta:false},
  {tipo:'pista',id:1},{tipo:'hallazgo',id:2}
 ]
 const avisos=avisosDeEventos({npc:'noe',eventos})
 assert.deepEqual(avisos.map(a=>a.tipo),['evidencia','pista'])
 assert.equal(avisos[0].texto,'3 testimonios de Noe')
 assert.equal(avisos[1].titulo,'Nuevas pistas')
 const a=avisosDeEventos({npc:'vicky',eventos:[confianza('a',1),confianza('b',1)]},{mostrarValores:false})
 assert.equal(a.length,1);assert.equal(a[0].valor,undefined)
})

test('flujo real de Vicky: donar, ofrecer ayuda, pista y hallazgo fuera del diálogo',t=>{
 const salida=escuchar(t),m=crearMemoria('vicky',{almacen:store()})
 let charla=conversacion(original,m,'pedido')
 function hastaOpciones(){let i=0;while(charla.pagina?.opciones.length===1&&charla.pagina.opciones[0].texto==='Continuar'&&i++<50)charla.avanzar(0)}
 hastaOpciones();charla.avanzar(0);hastaOpciones()
 assert.equal(m.confianza,1)
 charla.avanzar(0);hastaOpciones()
 charla.avanzar(0);hastaOpciones()
 charla.avanzar(0);hastaOpciones()
 assert.equal(m.confianza,2)
 assert.deepEqual(salida.map(a=>a.tipo),['confianza-mas','confianza-mas','mision','pista'])
 assert.equal(salida[2].texto,mision.nombre)
 charla.cerrar()
 assert.ok(recuperarDomicilio(m));assert.ok(recuperarDomicilio(m))
 assert.equal(salida.filter(a=>a.tipo==='pista').length,2)
})

test('Vicky: las dos decisiones desagradables descuentan sólo un punto',t=>{
 const salida=escuchar(t),m=crearMemoria('vicky',{almacen:store()})
 m.registrar({tipo:'decision',id:'trabajar'})
 let charla=conversacion(original,m,'preocupacion')
 while(charla.pagina.opciones.length===1)charla.avanzar(0)
 charla.avanzar(1)
 assert.equal(m.confianza,-1)
 assert.deepEqual(salida.map(a=>a.valor),['-1'])
 charla=conversacion(original,m,'preocupacion')
 while(charla.pagina.opciones.length===1)charla.avanzar(0)
 charla.avanzar(1)
 assert.equal(m.confianza,-1);assert.equal(salida.length,1)
})

test('flujo real Noe: confianza, testimonios y misión/contacto/objetivo sin duplicación',t=>{
 const salida=escuchar(t),m=crearMemoria('noe',{almacen:store()})
 const noe=crearNoe({memoria:m,azar:()=>.9})
 let p=noe.inicio()
 function elegir(i){p=noe.avanzar(i)}
 function continuar(){let i=0;while(p?.opciones.length===1&&p.opciones[0].texto==='Continuar'&&i++<50)elegir(0)}
 elegir(0);continuar() // humor
 elegir(1);continuar() // ofrecer ayudar
 assert.equal(p.nodo,'NOE_004')
 elegir(0);continuar() // resolver tirada, mostrar problema
 assert.equal(p.nodo,'NOE_005_SUCCESS')
 elegir(0);continuar() // profesión y caso
 assert.equal(p.nodo,'NOE_007')
 elegir(0);continuar() // testimonios
 assert.equal(p.nodo,'NOE_007')
 elegir(p.opciones.length-1);continuar() // aceptar
 assert.equal(p.nodo,'NOE_AVISO')
 assert.deepEqual(salida.map(a=>a.tipo),['confianza-mas','confianza-mas','evidencia','mision','contacto','objetivo'])
 assert.equal(salida[2].texto,'3 testimonios de Noe')
 assert.equal(salida[3].texto,misionNoe.nombre)
 assert.equal(salida[4].texto,'Teresa')
 const cuantos=salida.length
 noe.terminar()
 noe.inicio()
 assert.equal(salida.length,cuantos)
})

test('cola: muestra sólo un aviso, deja terminar transición y permite limpiar',()=>{
 let reloj=[],contador=0
 const programar=fn=>{const id=++contador;reloj.push({id,fn});return id}
 const cancelar=id=>{reloj=reloj.filter(e=>e.id!==id)}
 const siguiente=()=>reloj.shift().fn()
 const historial=[]
 const cola=crearColaAvisos({mostrar:a=>historial.push(a.titulo),salir:()=>historial.push('salir'),
  ocultar:()=>historial.push('ocultar'),programar,cancelar})
 cola.encolar({titulo:'A'},{titulo:'B'});cola.encolar({titulo:'C'})
 assert.deepEqual(historial,['A'])
 siguiente();assert.deepEqual(historial,['A','salir'])
 siguiente();assert.deepEqual(historial,['A','salir','ocultar','B'])
 siguiente();siguiente();assert.deepEqual(historial.slice(-3),['salir','ocultar','C'])
 cola.limpiar();assert.equal(reloj.length,0);assert.equal(historial.at(-1),'ocultar')
 cola.encolar({titulo:'D'});assert.equal(historial.at(-1),'D')
})
