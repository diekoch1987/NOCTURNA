import {crearMemoria} from '../motor/memoria.js'
import {original,conversacion,seguimiento,recuperarDomicilio} from './vickyV2.js'
export {original}

const guion='nocturna.vicky.guion.2'
const voces=['VICKY','NOCTURNA','ACOTACION','PENSAMIENTO']
const acciones=['dar_dinero','negar_dinero','trabajar','morirse','disculpa','cuestionar','ayuda','nombre_nocturna','pendiente','promesa']
const datos=new Set(Object.values(original).flatMap(n=>n[0].map(l=>l[2])).filter(Boolean))
const salir=()=>['','','']
const copia=structuredClone
const valido=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max
export function validar(g){
 if(!g||typeof g!=='object'||Array.isArray(g)||!Object.hasOwn(g,'inicio')||!Object.hasOwn(g,'regreso'))throw Error('Faltan inicio o regreso.')
 for(const [id,n] of Object.entries(g)){
  if(!/^[a-z][a-z0-9_]{0,23}$/.test(id)||id in Object.prototype||!Array.isArray(n)||!n.length||n.length>5)throw Error('Revisá el nodo '+id)
  // Permite importar explícitamente los borradores del editor anterior.
  if(typeof n[0]==='string')n[0]=[['VICKY',n[0]]]
  if(Array.isArray(n[0]))for(const l of n[0])if(Array.isArray(l)&&l[0]==='NARRADOR')l[0]='ACOTACION'
  if(!Array.isArray(n[0])||!n[0].length||n[0].some(l=>!Array.isArray(l)||!voces.includes(l[0])||!valido(l[1],240)||
    (l.length!==2&&(l.length!==3||!datos.has(l[2])))))throw Error('Revisá las intervenciones de '+id)
  const opciones=n.slice(1)
  for(const r of opciones){
   if(!Array.isArray(r)||![3,4].includes(r.length)||(!valido(r[0],110)&&!(r[0]===''&&opciones.length===1&&r[1]&&!r[3]))||
    !r.slice(1,3).every(k=>typeof k==='string'&&(k===''||Object.hasOwn(g,k)))||
    (r.length===4&&!acciones.includes(r[3])))throw Error('Revisá las respuestas de '+id)
  }
  if(opciones.length&&!opciones.some(r=>!r[2]))throw Error(id+' necesita una respuesta sin condición.')
 }
 const salen=new Set([''])
 for(let i=0;i<Object.keys(g).length;i++){
  for(const [id,n] of Object.entries(g))if(n.length===1||n.slice(1).some(([,d,c])=>!c&&salen.has(d)))salen.add(id)
 }
 for(const id in g)if(!salen.has(id))throw Error('Falta un camino de salida desde '+id)
 return g
}
export function crearGuion(probar){
 const memoria=crearMemoria('vicky')
 let activo=copia(original),borrador,id='inicio',prueba=false,charla
 try{
  const texto=localStorage.getItem(guion)
  if(texto)activo=validar(JSON.parse(texto))
 }catch{console.warn('No se pudo cargar el guion local de Vicky.')}
 const panel=document.createElement('dialog')
 panel.id='guion'
 document.body.append(panel)
 panel.innerHTML=`<style>
 #guion{width:960px;height:94dvh;padding:0;overflow:hidden;color:#fff0dc;background:#11101c;border:1px solid #574153;font:14px system-ui}
 #guion::backdrop{background:#080513cb}
 #guion *{touch-action:pan-y}
 #guion nav,#guion main{overflow:auto;padding:12px;min-height:0}
 #guion nav{background:#1e1b2b}
 #guion section{display:grid;grid-template-columns:27% 1fr;height:calc(100% - 54px)}
 #guion summary,#guion label{display:block;color:#ebbdab;font-size:12px;font-weight:700;margin:6px 0}
 #guion button,#guion input,#guion textarea,#guion select{background:#312c40;color:#fff0dc;font:600 14px system-ui;border:1px solid #504357;min-height:36px;padding:6px;max-width:100%}
 #guion textarea,#guion input{user-select:text;-webkit-user-select:text;width:100%;background:#0c0b15;resize:vertical}
 #guion nav button,#guion select{width:100%;text-align:left;margin:2px 0;overflow-wrap:anywhere}
 #guion .rojo,#guion button:hover{background:#c70739}
 #guion footer{display:flex;gap:5px;align-items:center;padding:8px;background:#211c2d}
 #guion output{flex:1;overflow:auto;max-height:40px;color:#94e5dc;font-size:12px}
 #guion fieldset{border:1px solid #544358;margin:10px 0;padding:8px;min-width:0}
 #guion fieldset div{display:grid;grid-template-columns:1fr 1fr auto;gap:6px;align-items:center}
 #guion legend{font-weight:bold;color:#fbc6ae}
 #guion p{font-size:12px;overflow-wrap:anywhere}
 @media(max-width:600px){
  #guion nav,#guion main{padding:7px}
  #guion section{grid-template-columns:32% 1fr;height:calc(100% - 80px)}
  #guion fieldset div{grid-template-columns:1fr}
  #guion fieldset{padding:5px}
  #guion textarea{min-height:88px}
  #guion footer{display:grid;grid-template-columns:1fr 1fr 1fr}
  #guion output{grid-column:1/-1;line-height:18px;max-height:18px}
  #guion button{font-size:12px;padding:4px}
 }
 </style>
 <section><nav><b>VICKY / GUIÓN</b><p>V2.0 · Regreso se usa tras negar dinero. Después de la entrega se retoma sin volver a pagar.</p>
 <div id="nodos"></div><button id="nuevo">＋ Nuevo nodo</button>
 <p id="recuerdos"></p><details><summary>Historial de partida</summary><div id="historial"></div></details><button id="olvidar">Borrar recuerdos</button>
 <button id="exporta">Exportar JSON</button><button id="importa">Importar JSON</button>
 <input type="file" accept=".json" hidden><button id="restaura">Guion original</button></nav>
 <main></main></section>
 <footer><output role="status"></output><button id="prueba">Probar nodo</button><button id="salva" class="rojo">Guardar</button><button id="cerrar">Volver</button></footer>`
 const q=s=>panel.querySelector(s),main=q('main')
 const aviso=t=>q('output').textContent=t
 const cambios=()=>JSON.stringify(activo)!==JSON.stringify(borrador)
 const descartar=()=>!cambios()||confirm('¿Descartar el borrador sin guardar?')
 function boton(parent,texto,fn){
  const b=document.createElement('button');b.textContent=texto;b.onclick=fn;parent.append(b);return b
 }
 function dibujar(){
  const lista=q('#nodos'),n=borrador[id]
  lista.replaceChildren()
  for(const k of Object.keys(borrador)){
   const b=boton(lista,k,()=>{id=k;dibujar()})
   if(k===id)b.className='rojo'
  }
  q('#recuerdos').textContent='Encuentros · '+memoria.encuentros+' / Confianza · '+memoria.confianza+
   ' / Roberto · '+seguimiento(memoria).estado+(memoria.errorGuardado?' / No se pudo guardar':'')
  const historial=q('#historial')
  historial.replaceChildren()
  for(const e of memoria.exportar()){
   if(e.tipo==='posicion')continue
   const item=document.createElement('p')
   item.textContent=[e.voz||e.tipo,e.numero??e.id,e.estado,e.cambio,e.texto].filter(x=>x!=null).join(' · ')
   historial.append(item)
  }
  main.replaceChildren()
  function selector(elemento,lista,valor,cambiar){
   const sel=document.createElement('select')
   for(const k of lista)sel.add(new Option(k||'Sin asignar',k))
   sel.setAttribute('aria-label',lista===voces?'Voz':elemento.tagName==='LABEL'?'Decisión':'Información compartida')
   sel.value=valor||''
   sel.onchange=()=>{cambiar(sel.value);aviso('Sin guardar')}
   elemento.append(sel)
  }
  n[0].forEach((l,i)=>{
   const fila=document.createElement('fieldset')
   fila.innerHTML='<legend>Intervención '+(i+1)+'</legend><div></div><textarea rows="2" maxlength="240" aria-label="Intervención"></textarea>'
   const controles=fila.querySelector('div'),texto=fila.querySelector('textarea')
   texto.value=l[1];texto.oninput=()=>{l[1]=texto.value;aviso('Sin guardar')}
   selector(controles,voces,l[0],k=>l[0]=k)
   selector(controles,['',...datos],l[2],k=>{if(k)l[2]=k;else l.length=2})
   boton(controles,'Quitar',()=>{n[0].splice(i,1);dibujar()}).disabled=n[0].length===1
   main.append(fila)
  })
  boton(main,'＋ Intervención',()=>{n[0].push(['VICKY','']);dibujar();main.querySelectorAll('textarea')[n[0].length-1].focus()})
  const nota=document.createElement('p')
  nota.textContent='Una acotación tras una frase aparece encima del diálogo. Sin respuestas, la charla termina. Una respuesta vacía con destino enlaza nodos con Continuar. La decisión determina el efecto en la partida.'
  main.append(nota)
  n.slice(1).forEach((r,i)=>{
   const fila=document.createElement('fieldset')
   fila.innerHTML='<legend>Respuesta '+(i+1)+'</legend><input maxlength="110" aria-label="Respuesta"><div><label>Destino<select></select></label><label>Requiere recuerdo<select></select></label></div>'
   const campo=fila.querySelector('input');campo.value=r[0];campo.oninput=()=>{r[0]=campo.value;aviso('Sin guardar')}
   fila.querySelectorAll('select').forEach((sel,j)=>{
    sel.add(new Option(j?'Siempre visible':'Salir',''))
    for(const k of Object.keys(borrador))sel.add(new Option(k,k))
    sel.value=r[j+1];sel.onchange=()=>{r[j+1]=sel.value;aviso('Sin guardar')}
   })
   const accion=document.createElement('label');accion.textContent='Decisión'
   selector(accion,['',...acciones],r[3],k=>{if(k)r[3]=k;else r.length=3})
   fila.append(accion)
   boton(fila.querySelector('div'),'Quitar',()=>{n.splice(i+1,1);dibujar()})
   main.append(fila)
  })
  if(n.length<5)boton(main,'＋ Respuesta',()=>{n.push(['','','']);dibujar();main.scrollTop=main.scrollHeight})
  if(!['inicio','regreso'].includes(id))boton(main,'Eliminar nodo',()=>{
   if(Object.entries(borrador).some(([k,v])=>k!==id&&v.slice(1).some(r=>r.slice(1,3).includes(id))))return aviso('Quitá primero los enlaces y condiciones que usan '+id)
   if(confirm('¿Eliminar '+id+'?')){delete borrador[id];id='inicio';dibujar()}
  })
  main.scrollTop=0
  aviso(cambios()?'Sin guardar':'Guion activo · Vicky')
 }
 q('#nuevo').onclick=()=>{
  const k=prompt('Nombre corto del nodo, por ejemplo anden_2')?.trim().toLowerCase()
  if(!k)return
  if(!/^[a-z][a-z0-9_]{0,23}$/.test(k)||k in borrador)return aviso('Usá otro nombre de hasta 24 letras sin tildes, números o _')
  borrador[k]=[[['VICKY','']],salir()];id=k;dibujar();q('textarea').focus()
 }
 q('#olvidar').onclick=()=>{
  if(!confirm('¿Olvidar las charlas de Vicky? El guion se conserva.'))return
  memoria.restaurar([]);dibujar()
 }
 q('#restaura').onclick=()=>{if(descartar()){borrador=copia(original);id='inicio';dibujar()}}
 q('#cerrar').onclick=()=>{if(descartar())panel.close()}
 panel.oncancel=e=>{if(!descartar())e.preventDefault()}
 for(const [selector,fn] of Object.entries({
  '#salva':()=>{
   localStorage.setItem(guion,JSON.stringify(borrador));activo=copia(borrador)
   dibujar();aviso('Guardado en este navegador')
  },
  '#prueba':()=>{prueba=true;panel.close();probar(id)},
  '#exporta':()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(borrador,null,2)],{type:'application/json'}))
   a.download='vicky-guion.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
 }))q(selector).onclick=()=>{try{validar(borrador);fn()}catch(e){aviso(e.message)}}
 const file=q('input[type=file]')
 q('#importa').onclick=()=>file.click()
 file.onchange=async()=>{
  try{
   if(!file.files[0])return
   const next=validar(JSON.parse(await file.files[0].text()))
   if(descartar()){borrador=next;id='inicio';dibujar()}
  }catch(e){aviso('JSON inválido · '+e.message)}finally{file.value=''}
 }
 return {
  panel,
  abrir(){borrador=copia(activo);id='inicio';dibujar();panel.showModal()},
  mision:()=>seguimiento(memoria),
  recuperarDomicilio:()=>recuperarDomicilio(memoria),
  get errorGuardado(){return memoria.errorGuardado},
  inicio(desde,director=false){
   charla=conversacion(prueba?borrador:activo,prueba||director?memoria.simular():memoria,desde)
   return charla.pagina
  },
  avanzar(i){return charla.avanzar(i)},
  terminar(){
   charla?.cerrar()
   charla=null
   if(prueba){prueba=false;panel.showModal();aviso('Prueba terminada · memoria intacta')}
  }
 }
}
