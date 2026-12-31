import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMemoria} from '../../motor/memoria.js'
import {validar,original} from '../../constitucion/vicky.js'
import {nuevaSenal,coincidencia} from '../../constitucion/resonancia.js'
import {alAlcance,terminalEnvios} from '../../constitucion/envios.js'
import {conversacion,seguimiento,recuperarDomicilio,mision} from '../../constitucion/vickyV2.js'

function almacenamiento(){
 const registros=new Map()
 return {setItem:(k,v)=>registros.set(k,v),getItem:k=>registros.get(k)}
}
function jugar(m,secuencia){
 const c=conversacion(original,m)
 const elegidas=[]
 for(let pasos=0;c.pagina&&pasos<70;pasos++){
  const {opciones}=c.pagina
  if(opciones.length===1)c.avanzar(0)
  else{
   const letra=secuencia[elegidas.length]
   assert.ok(letra,'Falta respuesta en '+c.pagina.nodo)
   const i='ABCD'.indexOf(letra)
   assert.ok(opciones[i],c.pagina.nodo+' / '+letra)
   elegidas.push(letra)
   c.avanzar(i)
  }
 }
 assert.equal(c.pagina,null)
 assert.equal(elegidas.join(''),secuencia)
}
const casos=[
 ['ignorar',['D'],0],
 ['negar',['AB'],0],
 ['dar',['AAC'],1],
 ['trabajar',['AAB'],1],
 ['morirse',['AAABB'],1],
 ['ambas',['AAB','ABB'],0],
 ['ayuda directa',['AAAAAAA'],2],
 ['cuestionar y ayudar',['AAAABAAB'],2],
 ['ambas y ayuda',['AAB','ABAAAA'],1],
 ['ambas en orden inverso',['AAABB','B','B','ABB'],0],
 ['apurada',['C'],0],
 ['disculpa sin ayuda',['AAABAC'],1],
 ['negar y retomar',['AB','AAAC'],1],
 ['cuestionar sin ayuda',['AAAABB'],1],
 ['dos despedidas',['AAAC','AAC'],1]
]
for(const [nombre,rutas,esperado] of casos)test(nombre,()=>{
 const almacen=almacenamiento()
 const cargar=()=>crearMemoria('vicky',{almacen})
 for(const ruta of rutas)jugar(cargar(),ruta)
 const m=cargar(),hist=m.exportar()
 assert.equal(m.confianza,esperado)
 assert.equal(m.encuentros,rutas.length)
 assert.equal(hist.filter(e=>e.tipo==='respuesta').length,rutas.join('').length)
 assert.equal(hist.filter(e=>e.tipo==='fin').length,rutas.length)
 const ambas=m.recuerda('decision','morirse')&&m.recuerda('decision','trabajar')
 assert.equal(hist.filter(e=>e.cambio===-1).length,Number(ambas))
 const ayuda=m.recuerda('decision','ayuda')
 assert.equal(seguimiento(m).estado,ayuda?'aceptada':'bloqueada')
 assert.equal(!!seguimiento(m).pista,ayuda)
 assert.equal(!!seguimiento(m).objetivo,ayuda)
})
test('la alternativa no repite el pedido ni la reacción y la pista solo se obtiene al leerla',()=>{
 const m=crearMemoria('vicky'),c=conversacion(original,m)
 c.avanzar(0);c.avanzar(1)
 assert.match(c.pagina.texto,/Es bastante sencilla/)
 for(const i of [0,0,0,1,0]){
  while(c.pagina.opciones.length===1)c.avanzar(0)
  c.avanzar(i)
 }
 assert.equal(c.pagina.nodo,'encargo_alternativo')
 assert.equal(seguimiento(m).estado,'aceptada')
 assert.equal(seguimiento(m).pista,undefined)
 c.cerrar()
 const d=conversacion(original,m)
 assert.equal(d.pagina.voz,'ACOTACION')
 d.avanzar(0)
 assert.match(seguimiento(m).pista,/Hierba Verde/)
 const texto=m.exportar().filter(e=>e.tipo==='linea').map(e=>e.texto).join(' ')
 assert.equal(texto.split('¿No tendrás').length,2)
 assert.ok(!texto.includes('¿En serio?'))
})
test('pendientes, presentaciones y promesa persisten sin duplicar puntos ni misión',()=>{
 const m=crearMemoria('vicky')
 jugar(m,'AAAAAB')
 assert.equal(m.recuerda('informacion','nombre_nocturna'),false)
 assert.equal(m.recuerda('informacion','nombre_vicky'),false)
 jugar(m,'AA')
 assert.equal(m.recuerda('informacion','nombre_nocturna'),true)
 assert.equal(m.recuerda('informacion','nombre_vicky'),true)
 assert.equal(m.ultimo('promesa','avisar_roberto').estado,'pendiente')
 jugar(m,'B');jugar(m,'C');jugar(m,'A')
 assert.equal(m.confianza,2)
 for(const tipo of ['mision','entrega','pista','promesa'])assert.equal(m.exportar().filter(e=>e.tipo===tipo).length,1)
 assert.ok(m.recuerda('pregunta'))
})
test('historial aislado por NPC y partida, simulación y restauración',()=>{
 const almacen=almacenamiento()
 const m=crearMemoria('vicky',{almacen})
 jugar(m,'AAB')
 const copia=m.exportar()
 const sim=m.simular()
 jugar(sim,'ABB')
 assert.equal(sim.confianza,0)
 assert.deepEqual(m.exportar(),copia)
 assert.equal(crearMemoria('vicky',{almacen,partida:'otra'}).encuentros,0)
 const otra=crearMemoria('marta',{almacen})
 assert.equal(otra.confianza,0)
 assert.equal(otra.encuentros,0)
 for(const estado of ['ofrecida','rechazada','ofrecida','aceptada','completada'])otra.registrar({tipo:'mision',id:'prueba',estado})
 otra.registrar({tipo:'promesa',id:'prueba',estado:'cumplida'})
 assert.equal(crearMemoria('marta',{almacen}).ultimo('mision','prueba').estado,'completada')
 m.restaurar([])
 assert.equal(m.confianza,0)
 m.restaurar(copia)
 assert.ok(m.cumple(v=>v.confianza===1&&v.recuerda('decision','trabajar')&&!v.recuerda('mision','prueba')))
 assert.deepEqual(crearMemoria('vicky',{almacen}).exportar(),copia)
})
test('editor V2, legado y validación de rutas',()=>{
 validar(original)
 assert.equal(validar({inicio:['Hola',['Adiós','','']],regreso:['Hola',['Adiós','','']]}).inicio[0][0][0],'VICKY')
 const g=structuredClone(original)
 g.inicio[1][1]='no_existe'
 assert.throws(()=>validar(g))
})
test('una decisión repetida no duplica el premio ni la misión y las condiciones pueden combinar recuerdos',()=>{
 const m=crearMemoria('vicky')
 jugar(m,'AAAAAAA')
 const g=structuredClone(original)
 g.roberto[1][2]=v=>v.recuerda('decision','ayuda')&&v.confianza===2
 g.roberto[2][2]='trabajar'
 const c=conversacion(g,m,'roberto')
 while(c.pagina.opciones.length===1)c.avanzar(0)
 assert.deepEqual(c.pagina.opciones.map(o=>o.destino),['encargo',''])
 c.avanzar(0)
 assert.equal(m.confianza,2)
 assert.equal(m.exportar().filter(e=>e.tipo==='mision').length,1)
})
test('todas las respuestas, incluyendo salidas, quedan registradas con texto',()=>{
 const m=crearMemoria('vicky')
 jugar(m,'AAABAC')
 assert.ok(m.recuerda('decision','disculpa'))
 assert.equal(m.ultimo('respuesta').texto,'Espero que tengas noticias de él pronto.')
 assert.equal(m.ultimo('respuesta').destino,'')
 assert.equal(m.ultimo('pregunta').autor,'NOCTURNA')
 assert.equal(m.confianza,1)
})

test('sintonización alcanzable y tres controles independientes',()=>{
 for(let i=0;i<100;i++){
  const senal=nuevaSenal()
  let afinidad=coincidencia(senal)
  assert.ok(afinidad<100)
  for(const [j,objetivo] of senal.meta.entries()){
   assert.ok(senal.valores[j]>=0&&senal.valores[j]<=10)
   assert.notEqual(senal.valores[j],objetivo)
   while(senal.valores[j]!==objetivo){
    senal.valores[j]+=Math.sign(objetivo-senal.valores[j])
    assert.ok(coincidencia(senal)>afinidad)
    afinidad=coincidencia(senal)
   }
  }
  assert.equal(afinidad,100)
 }
})
test('envíos se habilita al recibir la pista y conserva un solo hallazgo por partida',()=>{
 const almacen=almacenamiento()
 const m=crearMemoria('vicky',{almacen})
 assert.equal(recuperarDomicilio(m),null)
 const c=conversacion(original,m)
 while(c.pagina.nodo!=='encargo')c.avanzar(0)
 assert.equal(recuperarDomicilio(m),null)
 c.avanzar(0);c.avanzar(0)
 assert.equal(seguimiento(m).puedeConsultar,true)
 assert.equal(seguimiento(m).domicilio,undefined)
 const pista=seguimiento(m).pista
 assert.equal(recuperarDomicilio(m),mision.domicilio)
 const guardada=crearMemoria('vicky',{almacen})
 assert.equal(recuperarDomicilio(guardada),mision.domicilio)
 assert.equal(guardada.exportar().filter(e=>e.tipo==='hallazgo').length,1)
 assert.equal(seguimiento(guardada).pista,pista)
 assert.equal(seguimiento(guardada).estado,'aceptada')
 assert.equal(guardada.confianza,2)
 assert.equal(seguimiento(crearMemoria('vicky',{almacen,partida:'otra'})).domicilio,undefined)
})
test('la terminal está al alcance desde la llegada a la farmacia y fuera de alcance tras la fachada',()=>{
 const t=terminalEnvios({x:-34.5,z:14.25,w:53})
 assert.ok(alAlcance(t,-6.2,14.25))
 assert.ok(!alAlcance(t,-6.2,27.75))
 assert.ok(!alAlcance(t,-8,15.81))
 assert.ok(!alAlcance(t,0,15.81))
})
test('Una partida guardada en el gesto reanuda en la acción sin repetir el diálogo',()=>{
 const m=crearMemoria('vicky',{almacen:null})
 m.registrar({tipo:'posicion',nodo:'preocupacion',linea:4})
 const c=conversacion(original,m)
 assert.equal(c.pagina.voz,'ACOTACION')
 assert.match(c.pagina.texto,/entre las piernas/)
 assert.match(c.avanzar(0).texto,/falleció/)
 const legado=structuredClone(original)
 legado.inicio[0][0][0]='NARRADOR'
 assert.equal(validar(legado).inicio[0][0][0],'ACOTACION')
})

test('Vicky acomoda la guitarra entre dos frases y puede actuar al despedirse',()=>{
 const m=crearMemoria('vicky',{almacen:null})
 const c=conversacion(original,m,'preocupacion')
 const pasos=[c.pagina]
 while(pasos.at(-1).opciones[0].texto==='Continuar')pasos.push(c.avanzar(0))
 assert.deepEqual(pasos.slice(-3).map(p=>p.voz),['VICKY','ACOTACION','VICKY'])
 assert.match(pasos.at(-3).texto,/su mujer, Ana/)
 assert.match(pasos.at(-2).texto,/guitarra/)
 assert.match(pasos.at(-1).texto,/falleció/)
 const fin=conversacion(original,m,'negativa')
 assert.equal(fin.pagina.voz,'VICKY')
 assert.equal(fin.avanzar(0).voz,'ACOTACION')
 assert.equal(fin.avanzar(0),null)
})
