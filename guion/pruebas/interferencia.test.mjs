globalThis.matchMedia=()=>({matches:true})
import test from 'node:test'
import assert from 'node:assert/strict'
import {fragmentoVisible,modoDe,expresionDe,crearInterferencia} from '../../ui/interferencia.js'
const pagina=(voz,texto,opciones=[{texto:'Continuar'}],extra={})=>({voz,texto,opciones,...extra})
test('Voces y pensamientos son estados distintos, nunca inferidos del texto',()=>{
 assert.equal(modoDe(pagina('NOCTURNA','Pienso que...')),'habla')
 assert.equal(modoDe(pagina('NOCTURNA','...',[],{modo:'pensamiento'})),'pensamiento')
 assert.equal(modoDe(pagina('PENSAMIENTO','...')),'pensamiento')
 assert.equal(modoDe(pagina('ACOTACION','Nocturna piensa.')),'acotacion')
 assert.equal(modoDe(pagina('INVESTIGACIÓN','...')),'sistema')
})
test('Expresiones solo a partir de indicaciones narrativas',()=>{
 assert.equal(expresionDe('Noe se ríe.'),'alegre')
 assert.equal(expresionDe('Vicky frunce el ceño.'),'seria')
 assert.equal(expresionDe('Vicky parece sorprendida.'),'sorpresa')
 assert.equal(expresionDe('Nocturna camina.'),null)
})
function entorno(){
 const elemento=()=>({toggleAttribute(){},hasAttribute(){return false},hidden:false,dataset:{},style:{},textContent:'',scrollTop:4,offsetWidth:1})
 const mapa=new Map(['.if-acotacion','.if-globo','#respuestas','.if-retrato','.if-aviso','#if-lugar','.if-ayuda','#texto','#voz','#linea','.if-aviso strong','.if-aviso span'].map(k=>[k,elemento()]))
 const eventos={}
 const globo=mapa.get('.if-globo')
 globo.append=el=>{el.parentNode=globo}
 mapa.get('#texto').after=el=>{el.parentNode=null}
 const root={setAttribute(k){this.attrs.add(k)},addEventListener:(k,fn)=>{eventos[k]=fn},removeAttribute(k){this.attrs.delete(k)},dataset:{},attrs:new Set(),hasAttribute(k){return this.attrs.has(k)},querySelector:k=>mapa.get(k),toggleAttribute(k,v){v?this.attrs.add(k):this.attrs.delete(k)}}
 const ui=crearInterferencia(root), contexto={npc:'VICKY',lugar:'PLAZA CONSTITUCIÓN'}
 const render=p=>ui.mostrar(p,contexto)
 return {ui,root,eventos,mapa,render,globo}
}
test('El presentador conserva el texto y alterna retrato y modo',()=>{
 const {ui,root,mapa,render}=entorno()
 render(pagina('VICKY','¿Hola?', [{texto:'A'},{texto:'B'}]))
 assert.equal(mapa.get('.if-retrato').dataset.persona,'vicky')
 assert.equal(root.attrs.has('data-continuar'),false)
 render(pagina('ACOTACION','Vicky frunce el ceño.'))
 assert.equal(mapa.get('.if-retrato').hidden,true)
 render(pagina('VICKY','No entiendo.'))
 assert.equal(mapa.get('.if-retrato').dataset.expresion,'seria')
 render(pagina('NOCTURNA','Sí.'))
 assert.equal(mapa.get('.if-retrato').dataset.persona,'nocturna')
 assert.equal(root.dataset.modo,'habla')
 assert.equal(root.attrs.has('data-continuar'),true)
 render(pagina('PENSAMIENTO','Algo no cierra.'))
 assert.equal(root.dataset.modo,'pensamiento')
 assert.equal(mapa.get('#voz').textContent,'NOCTURNA')
 assert.equal(mapa.get('#linea').textContent,'Algo no cierra.')
 ui.notificar('Misión','Roberto')
 assert.equal(mapa.get('.if-aviso').hidden,false)
 ui.cerrar({inmediato:true})
 assert.equal(mapa.get('.if-retrato').hidden,true)
 assert.equal(mapa.get('.if-aviso').hidden,true)
})
test('El fondo sólo avanza un Continuar activo y respeta botones y arrastres',()=>{
 const {ui,eventos,mapa,render,globo}=entorno()
 const opciones=mapa.get('#respuestas')
 let avances=0
 const tocar=(control=false)=>eventos.click({button:0,target:{closest:()=>control}})
 opciones.firstElementChild={click(){avances++;tocar(true)}}
 for(const voz of ['NOE','NOCTURNA','VICKY','PENSAMIENTO','ACOTACION','SISTEMA']){
  render(pagina(voz,'Texto'))
  assert.equal(opciones.parentNode,globo)
  tocar()
 }
 assert.equal(avances,6)
 tocar(true)
 eventos.pointerdown({pointerId:1,isPrimary:true,clientX:40,clientY:80})
 eventos.pointermove({pointerId:1,clientX:40,clientY:20})
 tocar()
 opciones.inert=true
 tocar()
 opciones.inert=false
 assert.equal(avances,6)
 for(const rutas of [[{texto:'Sí'},{texto:'No'}],[{texto:'Finalizar'}],[{texto:'Aceptar'}]]){
  render(pagina('VICKY','Texto',rutas))
  assert.notEqual(opciones.parentNode,globo)
  tocar()
 }
 render(pagina('NOE','Texto'))
 ui.cerrar({inmediato:true})
 tocar()
 assert.equal(avances,6)
})
test('Voz y gesto se presentan por separado sin rótulo de narrador',()=>{
 const {render,mapa,root}=entorno()
 render(pagina('VICKY','Años, eh.'))
 assert.equal(mapa.get('#linea').textContent,'Años, eh.')
 render(pagina('ACOTACION','Vicky acomoda la guitarra.'))
 assert.equal(root.dataset.modo,'acotacion')
 assert.equal(mapa.get('#voz').textContent,'')
 assert.equal(mapa.get('#linea').textContent,'Vicky acomoda la guitarra.')
 assert.equal(mapa.get('.if-retrato').hidden,true)
 render(pagina('PENSAMIENTO','¿Qué más sabrá?'))
 assert.equal(mapa.get('#linea').textContent,'¿Qué más sabrá?')
 assert.equal(mapa.get('#voz').textContent,'NOCTURNA')
})
test('Las páginas respetan palabras y mantienen todo el contenido',()=>{
 const original='Esta es una frase larga. Otra frase con una palabra extraordinariamente larga.'
 let resto=original
 const paginas=[]
 while(resto){
  const fragmento=fragmentoVisible(resto,t=>Array.from(t).length<=22)
  assert.ok(fragmento.length>0&&fragmento.length<=22)
  paginas.push(fragmento)
  resto=resto.slice(fragmento.length).trimStart()
 }
 assert.equal(paginas.join(' '),original)
 assert.equal(fragmentoVisible('Árbol',t=>t.length<=3),'Árb')
})
