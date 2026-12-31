import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMemoria} from '../../motor/memoria.js'
import {crearDonaciones} from '../../motor/donaciones.js'
import {resolverPrueba,puedeTirar} from '../../motor/pruebasHabilidad.js'
import {crearNoe,intuicion,misionNoe} from '../../constitucion/noe.js'

function partida(dado=2,almacen=new Map()){
 const memoria=crearMemoria('noe',{almacen:{getItem:k=>almacen.get(k),setItem:(k,v)=>almacen.set(k,v)}})
 let tiradas=0
 const charla=crearNoe({memoria,azar:()=>{tiradas++;return (dado-.5)/6}})
 let pagina=charla.inicio()
 function elegir(texto){
  const i=pagina.opciones.findIndex(o=>o.texto.startsWith(texto))
  assert.ok(i>=0,texto+' desde '+pagina.nodo)
  pagina=charla.avanzar(i)
  return pagina
 }
 function avanzar(texto){
  elegir(texto)
  while(pagina?.opciones.length===1&&pagina.opciones[0].texto==='Continuar')elegir('Continuar')
  return pagina
 }
 function volver(){
  charla.terminar()
  return pagina=charla.inicio()
 }
 return {almacen,memoria,charla,elegir,avanzar,volver,get pagina(){return pagina},get tiradas(){return tiradas},
  lista:()=>pagina.opciones.map(o=>o.texto),
  diario:charla.diario,
  probar(){avanzar('Lo único');return avanzar('¿Necesitan')},
  investigar(){this.probar();elegir('¿Qué pasó');return avanzar('Soy detective')}}
}

test('01 · humor, intuición, oferta profesional, pregunta A y misión',()=>{
 const j=partida(),m=j.memoria
 assert.equal(m.confianza,0)
 assert.equal(j.avanzar('Lo único').nodo,'NOE_003')
 assert.equal(m.confianza,1)
 const t=j.avanzar('¿Necesitan').tirada
 assert.deepEqual(t,{tipo:'tirada',id:'NOE_INTUITION_001',habilidad:'Intuición',modificador:6,caras:6,
  dificultad:8,contexto:null,dado:2,total:8,exito:true,resuelta:true})
 assert.equal(m.confianza,1)
 assert.equal(j.elegir('¿Qué pasó').nodo,'NOE_005_SUCCESS')
 assert.equal(j.diario().estado,'AVAILABLE')
 assert.equal(j.avanzar('Soy detective').nodo,'NOE_007')
 assert.equal(m.confianza,2)
 assert.equal(j.lista().length,5)
 j.avanzar('¿No será')
 assert.equal(j.lista().length,4)
 assert.ok(j.diario().entradas.every(e=>e.descubierta&&!e.verificada&&e.fuente==='Noe'&&e.mision===misionNoe.id))
 assert.equal(j.diario().entradas.length,3)
 assert.equal(j.avanzar('Voy a ver').nodo,'NOE_AVISO')
 assert.equal(j.diario().estado,'ACCEPTED')
 assert.equal(j.diario().contacto.nombre,'Teresa')
 assert.equal(j.diario().mision.objetivo,'Hablar con Teresa.')
 assert.equal(m.confianza,2)
 j.elegir('Finalizar')
 assert.equal(j.volver().nodo,'NOE_HUB')
 assert.equal(j.lista().length,4)
})

test('02 · fallo, tarot una vez, ocultamiento y bloqueo de otra tirada',()=>{
 const j=partida(1),t=j.probar().tirada
 assert.equal(t.total,7);assert.equal(t.exito,false)
 assert.equal(j.diario().estado,'HIDDEN')
 assert.equal(j.diario().mision,null)
 assert.equal(j.lista().length,2)
 assert.doesNotMatch(j.lista().join(' '),/cara|caso|investig/i)
 j.volver()
 assert.equal(j.tiradas,1)
 j.elegir('¿Cuánto')
 j.elegir('Volver')
 assert.equal(j.lista().length,1)
 j.elegir('¡Genial')
 j.volver()
 assert.deepEqual(j.lista(),['Quiero colaborar con la parroquia.','¿Cuánto cobrás una lectura de tarot?','Nada, pasaba a saludarte.'])
 assert.equal(j.memoria.confianza,1)
 const k=partida(6,j.almacen)
 assert.equal(k.tiradas,0)
 assert.equal(k.diario().estado,'HIDDEN')
 assert.deepEqual(k.lista(),j.lista())
})

test('03 · recarga de tirada, confianza, cuaderno, preguntas, contacto y objetivo',()=>{
 const j=partida()
 j.probar()
 const k=partida(1,j.almacen)
 assert.equal(k.tiradas,0)
 assert.equal(k.pagina.tirada.total,8)
 k.elegir('¿Qué pasó');k.avanzar('Soy detective');k.avanzar('¿No será');k.avanzar('Voy a ver')
 k.elegir('Finalizar')
 const l=partida(1,j.almacen)
 assert.equal(l.pagina.nodo,'NOE_HUB')
 assert.deepEqual(l.diario(),k.diario())
 assert.equal(l.memoria.confianza,2)
 assert.equal(l.memoria.ultimo('objetivo',misionNoe.id).texto,'Hablar con Teresa.')
 l.elegir('Quería')
 assert.equal(l.lista().length,4)
 assert.doesNotMatch(l.lista().join(' '),/error administrativo|Voy a ver/)
})

test('04 · repetir visitas y recuperar posiciones anteriores no duplica recompensas',()=>{
 const j=partida(),m=j.memoria
 j.investigar();j.avanzar('¿No será');j.avanzar('Voy a ver')
 for(const nodo of ['NOE_001','NOE_005_SUCCESS','NOE_007_A','NOE_008']){
  j.charla.terminar()
  m.registrar({tipo:'posicion',nodo,linea:0})
  j.volver()
  if(nodo==='NOE_001')j.avanzar('Lo único')
  else if(nodo==='NOE_005_SUCCESS')j.avanzar('Soy detective')
  else j.avanzar('Continuar')
 }
 assert.equal(m.confianza,2)
 const eventos=m.exportar()
 assert.equal(eventos.filter(e=>e.tipo==='contacto').length,1)
 assert.equal(eventos.filter(e=>e.tipo==='mision'&&e.estado==='ACCEPTED').length,1)
 assert.equal(eventos.filter(e=>e.tipo==='objetivo').length,1)
 assert.equal(j.diario().entradas.length,3)
})

test('05 · aceptar antes de A y retomar preguntas pendientes sin respuestas ficticias',()=>{
 const j=partida()
 j.investigar();j.avanzar('Voy a ver');j.elegir('Finalizar')
 j.volver();j.elegir('Quería')
 assert.equal(j.lista().length,5)
 for(const op of j.pagina.opciones.filter(o=>o.pendiente)){
  const antes=j.memoria.exportar()
  assert.equal(j.elegir(op.texto).nodo,'NOE_007')
  assert.deepEqual(j.memoria.exportar(),antes)
 }
 assert.equal(j.diario().entradas.length,0)
 j.avanzar('¿No será')
 assert.equal(j.diario().entradas.length,3)
 assert.equal(j.pagina.opciones.filter(o=>o.pendiente).length,3)
 j.elegir('Volver')
 assert.equal(j.pagina.nodo,'NOE_HUB')
})

test('06 · donaciones sin stock, cancelación, doble confirmación y confianza',()=>{
 let stock=0
 const inv={disponible:()=>stock,retirarSiHay(id,n){if(stock<n)return false;stock-=n;return true}}
 const d=crearDonaciones(inv,[{id:'prueba',cantidad:1}])
 assert.equal(d.proponer('prueba'),null)
 stock=2
 assert.equal(d.proponer('otro'),null)
 let solicitud=d.proponer('prueba')
 assert.equal(stock,2)
 d.cancelar();assert.equal(d.confirmar(solicitud),false)
 solicitud=d.proponer('prueba')
 assert.ok(d.confirmar(solicitud));assert.equal(d.confirmar(solicitud),false)
 assert.equal(stock,1)
 solicitud=d.proponer('prueba')
 stock=0
 assert.equal(d.confirmar(solicitud),false)
 const j=partida()
 j.probar();j.elegir('¿Qué pasó');j.elegir('Me refería')
 assert.equal(j.diario().estado,'AVAILABLE')
 j.elegir('Finalizar');j.volver()
 for(let i=0;i<4;i++){
  assert.match(j.elegir('Quiero').texto,/Sin recursos/)
  j.elegir('Volver')
 }
 assert.equal(j.memoria.confianza,1)
 assert.equal(j.avanzar('Soy detective').nodo,'NOE_007')
 assert.equal(j.tiradas,1)
})

test('07 · interrupción durante la presentación, tirada, relato y aceptación',()=>{
 const j=partida()
 j.elegir('Nada');assert.equal(j.volver().nodo,'NOE_001')
 for(const opcion of ['Lo único','Continuar','Continuar','Continuar','Continuar','Continuar','Continuar','¿Necesitan',
  'Continuar','Continuar','Continuar','Continuar','Continuar','¿Qué pasó','Soy detective','Continuar','Continuar']){
  const p=j.elegir(opcion)
  const reanudada=j.volver()
  assert.equal(reanudada.nodo,p.nodo)
  assert.equal(reanudada.linea,p.linea)
 }
 j.avanzar('Continuar');j.elegir('¿No será');j.elegir('Continuar')
 assert.equal(j.diario().entradas.length,0)
 assert.equal(j.volver().linea,1)
 j.avanzar('Continuar');j.elegir('Voy a ver')
 assert.equal(j.volver().nodo,'NOE_008')
 j.avanzar('Continuar');j.elegir('Finalizar')
 assert.equal(j.volver().nodo,'NOE_HUB')
 assert.equal(j.tiradas,1)
 assert.equal(j.memoria.confianza,2)
})

test('08 · otras aperturas, ramas pendientes y retorno tras declinar',()=>{
 for(const inicio of ['¿Tarot?','¿Qué están']){
  const j=partida(6)
  j.avanzar(inicio)
  for(const opcion of ['Soy detective','¿Cuánto']){
   assert.match(j.elegir(opcion).texto,/pendiente/)
   assert.equal(j.elegir('Volver').texto,'¿Qué te trae por acá?')
  }
  assert.equal(j.avanzar('¿Necesitan').tirada.total,12)
  j.elegir('¿Qué pasó');j.elegir('Espero');j.volver()
  assert.equal(j.memoria.confianza,0)
  assert.equal(j.diario().estado,'AVAILABLE')
  j.avanzar('Soy detective')
  assert.equal(j.memoria.confianza,1)
 }
})

test('09 · modificador, dificultad, reintento contextual y distribución del D6',()=>{
 const resultados=Array.from({length:6},(_,i)=>partida(i+1).probar().tirada)
 assert.equal(resultados.filter(t=>t.exito).length,5)
 const m=partida(1).memoria
 resolverPrueba(m,intuicion,()=>0)
 assert.equal(puedeTirar(m,intuicion),false)
 assert.equal(puedeTirar(m,{...intuicion,contexto:'prueba'}),true)
 assert.equal(resolverPrueba(m,{...intuicion,dificultad:7},()=>1/3).total,7)
 assert.equal(resolverPrueba(m,{...intuicion,modificador:7},()=>0).total,8)
 assert.equal(puedeTirar(m,{...intuicion,modificador:9}),false)
})

test('10 · integración con inventario simulado, cerrar antes de confirmar y volver al caso',()=>{
 const j=partida()
 j.investigar()
 j.volver()
 let stock=1
 const donaciones=crearDonaciones({
  disponible:()=>stock,
  retirarSiHay(id,n){if(stock<n)return false;stock-=n;return true}
 },[{id:'prueba',nombre:'Recurso de prueba',cantidad:1}])
 const c=crearNoe({memoria:j.memoria,donaciones})
 assert.equal(c.inicio().nodo,'NOE_SOCIAL')
 assert.equal(c.avanzar(1).nodo,'NOE_DONACIONES')
 assert.equal(c.avanzar(0).nodo,'NOE_CONFIRMAR')
 c.terminar()
 assert.equal(stock,1)
 assert.equal(c.inicio().nodo,'NOE_DONACIONES')
 c.avanzar(0);c.avanzar(1)
 assert.equal(stock,1)
 c.avanzar(0)
 assert.match(c.avanzar(0).texto,/registrada/)
 assert.equal(stock,0)
 assert.equal(c.avanzar(0).nodo,'NOE_SOCIAL')
 assert.equal(c.avanzar(0).nodo,'NOE_007')
 assert.equal(j.memoria.confianza,2)
})

test('11 · tarot anterior a una tirada fallida y persistencia al cerrar',()=>{
 const j=partida(1)
 j.avanzar('¿Tarot?');j.elegir('¿Cuánto');j.elegir('Volver')
 assert.equal(j.avanzar('¿Necesitan').tirada.exito,false)
 const k=partida(6,j.almacen)
 assert.equal(k.pagina.tirada.total,7)
 assert.equal(k.tiradas,0)
 assert.deepEqual(k.lista(),['¡Genial! Voy a mirar qué puedo encontrar y vuelvo.'])
 assert.equal(k.diario().estado,'HIDDEN')
})
test('El gesto y la impresión de amistad se separan, la sospecha exige éxito',()=>{
 for(const dado of [1,6]){
  const j=partida(dado)
  j.avanzar('Lo único')
  const frase=j.elegir('¿Necesitan')
  assert.equal(frase.voz,'NOE')
  assert.match(j.elegir('Continuar').texto,/empujoncito/)
  const idea=j.elegir('Continuar')
  assert.equal(idea.voz,'PENSAMIENTO')
  assert.match(idea.texto,/amigas/)
  assert.match(j.elegir('Continuar').texto,/jornada/)
  assert.match(j.elegir('Continuar').texto,/seria/)
  const resultado=j.elegir('Continuar')
  assert.equal(resultado.texto.includes('Hay algo más'),dado===6)
  assert.equal(j.volver().texto,resultado.texto)
  assert.equal(j.tiradas,1)
 }
})

test('Guardados anteriores de NOE_004 conservan la frase al insertar gestos',()=>{
 for(const [linea,actual] of [0,2,3,5].entries()){
  const j=partida()
  j.memoria.registrar({tipo:'posicion',nodo:'NOE_004',linea})
  assert.equal(j.volver().linea,actual)
  assert.equal(j.volver().linea,actual)
 }
})
