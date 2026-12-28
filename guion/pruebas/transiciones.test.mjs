import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearTransicionesRetrato,crearCierreInterfaz,DURACION_RETRATO,DURACION_EXPRESION,DURACION_CIERRE} from '../../ui/transiciones.js'

function reloj(){
 let id=0,pendientes=new Map()
 return {programar(fn,ms){pendientes.set(++id,{fn,ms});return id},cancelar(i){pendientes.delete(i)},
  get tiempos(){return [...pendientes.values()].map(a=>a.ms)},
  ejecutar(){const [i,t]=pendientes.entries().next().value;pendientes.delete(i);t.fn()}}
}
function elemento(){
 const attrs=new Set(),capas=[],clases=new Set(),props={}
 const el={hidden:true,inert:false,dataset:{},offsetWidth:100,capas,attrs,clases,props,
  style:{setProperty(k,v){props[k]=v}},classList:{add(k){clases.add(k)}},
  setAttribute(k){attrs.add(k)},removeAttribute(k){attrs.delete(k)},
  toggleAttribute(k,v){v?attrs.add(k):attrs.delete(k)},
  cloneNode(){const clon=elemento();clon.hidden=this.hidden;clon.dataset={...this.dataset};for(const a of attrs)clon.attrs.add(a);return clon},
  after(clon){capas.push(clon);clon.remove=()=>{const i=capas.indexOf(clon);if(i>=0)capas.splice(i,1)}}
 }
 return el
}
const estado=(persona='VICKY',modo='habla',expresion='normal',continuar=true)=>({persona,modo,expresion,continuar})
function contexto(reducir=()=>false){
 const el=elemento(),r=reloj(),ui=crearTransicionesRetrato(el,{...r,reducir,leer:()=>({opacity:'0.8',transform:'matrix(1, 0, 0, 1, -4, 0)',clipPath:'none'})})
 return {el,r,ui}
}
test('entrada y continuación del mismo interlocutor sin fantasma ni reinicio',()=>{
 const {el,r,ui}=contexto()
 ui.actualizar(estado())
 assert.equal(el.dataset.transicion,'entrada');assert.equal(el.hidden,false)
 el.dataset.transicion='en-curso' // Simula una entrada en curso.
 ui.actualizar(estado('VICKY','habla','normal',false))
 assert.equal(el.dataset.transicion,'en-curso')
 assert.equal(el.attrs.has('data-continuar'),false)
 assert.equal(el.capas.length,0);assert.deepEqual(r.tiempos,[])
})
test('cruce de interlocutores conserva arte, modo y encuadre saliente',()=>{
 const {el,r,ui}=contexto()
 ui.actualizar(estado())
 ui.actualizar(estado('NOE','habla','seria',false))
 const [saliente]=el.capas
 assert.equal(saliente.dataset.persona,'vicky')
 assert.equal(saliente.attrs.has('data-continuar'),true)
 assert.equal(saliente.dataset.transicion,'salida')
 assert.equal(saliente.props['--if-opacidad-inicial'],'0.8')
 assert.equal(el.dataset.persona,'noe');assert.equal(el.dataset.transicion,'entrada')
 assert.deepEqual(r.tiempos,[DURACION_RETRATO])
 r.ejecutar();assert.equal(el.capas.length,0)
})
test('pensamiento a acotacion sale desde su propio modo y no deja retrato activo',()=>{
 const {el,r,ui}=contexto()
 ui.actualizar(estado('NOCTURNA','pensamiento','seria'))
 ui.actualizar(null)
 assert.equal(el.hidden,true)
 assert.equal(el.capas[0].dataset.modo,'pensamiento')
 assert.equal(el.capas[0].dataset.transicion,'salida')
 r.ejecutar();assert.equal(el.capas.length,0)
 ui.actualizar(estado('NOCTURNA','habla'))
 assert.equal(el.dataset.modo,'habla');assert.equal(el.hidden,false)
})
test('expresión cambia sólo el fundido y los cambios rápidos no acumulan capas',()=>{
 const {el,r,ui}=contexto()
 ui.actualizar(estado())
 ui.actualizar(estado('VICKY','habla','seria'))
 assert.equal(el.capas[0].dataset.transicion,'salida-expresion')
 assert.equal(el.dataset.transicion,'expresion');assert.deepEqual(r.tiempos,[DURACION_EXPRESION])
 ui.actualizar(estado('NOCTURNA','pensamiento'))
 ui.actualizar(estado('NOE'))
 assert.equal(el.capas.length,1);assert.equal(el.capas[0].dataset.modo,'pensamiento')
 assert.deepEqual(r.tiempos,[DURACION_RETRATO]);ui.limpiar()
 assert.equal(el.hidden,true);assert.equal(el.capas.length,0);assert.deepEqual(r.tiempos,[])
})
test('movimiento reducido omite capas temporales y animaciones',()=>{
 const {el,r,ui}=contexto(()=>true)
 ui.actualizar(estado());ui.actualizar(estado('NOE'))
 assert.equal(el.dataset.transicion,undefined);assert.equal(el.capas.length,0)
 ui.actualizar(null);assert.equal(el.hidden,true);assert.deepEqual(r.tiempos,[])
})
test('cierre coordinado bloquea entrada pero mantiene visible hasta finalizar una sola vez',()=>{
 const root=elemento(),r=reloj(),cierre=crearCierreInterfaz(root,{...r,reducir:()=>false})
 let llamadas=0;cierre.abrir()
 assert.equal(cierre.cerrar({alFinalizar:()=>llamadas++}),true)
 assert.equal(root.hidden,false);assert.equal(root.inert,true);assert.equal(cierre.cerrando,true)
 assert.equal(root.attrs.has('data-cerrando'),true);assert.deepEqual(r.tiempos,[DURACION_CIERRE])
 assert.equal(cierre.cerrar({alFinalizar:()=>llamadas++}),false)
 r.ejecutar();assert.equal(llamadas,1)
 assert.equal(root.hidden,true);assert.equal(root.inert,false);assert.equal(cierre.cerrando,false)
})
test('reapertura cancela callback obsoleto; director y movimiento reducido cierran ya',()=>{
 const root=elemento(),r=reloj(),cierre=crearCierreInterfaz(root,{...r,reducir:()=>false})
 let llamadas=0;cierre.abrir();cierre.cerrar({alFinalizar:()=>llamadas++})
 cierre.abrir();assert.equal(root.hidden,false);assert.equal(root.inert,false);assert.deepEqual(r.tiempos,[])
 cierre.cerrar({alFinalizar:()=>llamadas++});cierre.cerrar({inmediato:true})
 assert.equal(root.hidden,true);assert.equal(llamadas,1);assert.deepEqual(r.tiempos,[])
 const instantaneo=crearCierreInterfaz(root,{...r,reducir:()=>true})
 instantaneo.abrir();instantaneo.cerrar({alFinalizar:()=>llamadas++})
 assert.equal(root.hidden,true);assert.equal(llamadas,2);assert.deepEqual(r.tiempos,[])
})
