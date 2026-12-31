import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMemoria} from '../../motor/memoria.js'
import {crearNoe} from '../../constitucion/noe.js'
import {original,conversacion} from '../../constitucion/vickyV2.js'
import {opcionesBreves,responder} from '../../ui/respuestas.js'

const memoria=npc=>crearMemoria(npc,{almacen:null})
function elegir(g,p,etiqueta){
 const i=opcionesBreves(p.opciones).findIndex(op=>op.texto===etiqueta)
 assert.notEqual(i,-1,etiqueta)
 return responder(p,i,g)
}
test('Vicky conserva la frase original, la entrega y la confianza una sola vez',()=>{
 const m=memoria('vicky'),g=conversacion(original,m,'inicio')
 let p=elegir(g,g.pagina,'Continuar')
 p=elegir(g,p,'Escucharla')
 assert.equal(p.voz,'NOCTURNA')
 assert.equal(p.texto,'Sí, claro.')
 assert.equal(m.ultimo('respuesta').texto,p.texto)
 p=elegir(g,p,'Continuar')
 assert.equal(p.voz,'VICKY')
 while(p.opciones.length===1)p=elegir(g,p,'Continuar')
 p=elegir(g,p,'Darle dinero')
 assert.equal(p.texto,'Sí, tomá.')
 p=elegir(g,p,'Continuar')
 assert.equal(p.voz,'ACOTACION')
 assert.match(p.texto,/entrega dinero/)
 assert.equal(elegir(g,p,'Continuar').voz,'VICKY')
 assert.equal(m.confianza,1)
 assert.equal(m.exportar().filter(e=>e.tipo==='entrega').length,1)
})
test('Ignorar es una acción silenciosa y las despedidas se leen antes del cierre',()=>{
 const g=conversacion(original,memoria('vicky'),'inicio')
 assert.equal(elegir(g,g.avanzar(0),'Ignorarla.').voz,'ACOTACION')
 const n=crearNoe({memoria:memoria('noe')})
 const p=elegir(n,n.inicio(),'Seguir de largo')
 assert.equal(p.voz,'NOCTURNA')
 assert.equal(elegir(n,p,'Continuar'),null)
})
test('Noe reanuda en su reacción y no repite la tirada ni la aceptación',()=>{
 const m=memoria('noe')
 let dados=0
 const g=crearNoe({memoria:m,azar:()=>{dados++;return .9}})
 let p=elegir(g,g.inicio(),'Bromear sobre los milagros')
 assert.equal(p.voz,'NOCTURNA')
 g.terminar()
 p=g.inicio()
 assert.equal(p.voz,'NOE')
 assert.equal(m.confianza,1)
 for(const etiqueta of ['Ofrecer ayuda','Preguntar qué le pasa','Ofrecerse a investigar','Sugerir un error administrativo','Aceptar el caso']){
  for(let i=0;i<15&&p.opciones[0].texto==='Continuar';i++)p=elegir(g,p,'Continuar')
  if(etiqueta==='Aceptar el caso')assert.equal(elegir(g,p,'Consultar si hubo denuncia'),p)
  p=elegir(g,p,etiqueta)
  assert.equal(p.voz,'NOCTURNA')
  p=elegir(g,p,'Continuar')
  assert.equal(p.voz,'NOE')
 }
 assert.equal(dados,1)
 assert.equal(g.diario().estado,'ACCEPTED')
 assert.equal(g.diario().entradas.length,3)
 assert.equal(m.confianza,2)
})
test('El gesto que abre una rama se lee después de la respuesta elegida',()=>{
 const g=conversacion(original,memoria('vicky'),'roberto')
 let p=g.pagina
 while(p.opciones[0].texto==='Continuar')p=elegir(g,p,'Continuar')
 p=elegir(g,p,'Cuestionar sus motivos')
 assert.equal(p.voz,'NOCTURNA')
 p=elegir(g,p,'Continuar')
 assert.equal(p.voz,'ACOTACION')
 assert.match(p.texto,/frunce/)
 assert.equal(elegir(g,p,'Continuar').voz,'VICKY')
})
