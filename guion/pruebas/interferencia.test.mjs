import test from 'node:test'
import assert from 'node:assert/strict'
import {modoDe,expresionDe,crearInterferencia} from '../../ui/interferencia.js'
const pagina=(voz,texto,opciones=[{texto:'Continuar'}],extra={})=>({voz,texto,opciones,...extra})
test('Voces y pensamientos son estados distintos, nunca inferidos del texto',()=>{
 assert.equal(modoDe(pagina('NOCTURNA','Pienso que...')),'habla')
 assert.equal(modoDe(pagina('NOCTURNA','...',[],{modo:'pensamiento'})),'pensamiento')
 assert.equal(modoDe(pagina('PENSAMIENTO','...')),'pensamiento')
 assert.equal(modoDe(pagina('NARRADOR','Nocturna piensa.')),'narrador')
 assert.equal(modoDe(pagina('INVESTIGACIÓN','...')),'sistema')
})
test('Expresiones solo a partir de indicaciones narrativas',()=>{
 assert.equal(expresionDe('Noe se ríe.'),'alegre')
 assert.equal(expresionDe('Vicky frunce el ceño.'),'seria')
 assert.equal(expresionDe('Vicky parece sorprendida.'),'sorpresa')
 assert.equal(expresionDe('Nocturna camina.'),null)
})
test('El presentador conserva el texto y alterna retrato y modo',()=>{
 const elemento=()=>({hidden:false,dataset:{},style:{},textContent:'',scrollTop:4,offsetWidth:1})
 const mapa=new Map(['.if-retrato','.if-aviso','#if-lugar','.if-ayuda','#texto','#voz','#linea','.if-aviso strong','.if-aviso span'].map(k=>[k,elemento()]))
 const root={dataset:{},attrs:new Set(),hasAttribute(k){return this.attrs.has(k)},querySelector:k=>mapa.get(k),toggleAttribute(k,v){v?this.attrs.add(k):this.attrs.delete(k)}}
 const ui=crearInterferencia(root), contexto={npc:'VICKY',lugar:'PLAZA CONSTITUCIÓN'}
 const render=p=>ui.mostrar(p,contexto)
 render(pagina('VICKY','¿Hola?', [{texto:'A'},{texto:'B'}]))
 assert.equal(mapa.get('.if-retrato').dataset.persona,'vicky')
 assert.equal(root.attrs.has('data-continuar'),false)
 render(pagina('NARRADOR','Vicky frunce el ceño.'))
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
 ui.cerrar()
 assert.equal(mapa.get('.if-retrato').hidden,true)
 assert.equal(mapa.get('.if-aviso').hidden,true)
})
