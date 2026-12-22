// Guion provisional. Cada nodo visitado se convierte en un recuerdo.
// Respuesta: texto, destino (vacío para salir), recuerdo requerido (opcional).
const salir=()=>['Me tengo que ir.','','']
export const original={
 inicio:['¿Ves el reloj de la estación? Hace tres noches que marca las ocho.',
  ['¿Y cuándo se paró?','hora',''],['¿Hace tres noches que lo mirás?','plaza',''],salir()],
 hora:['Eso es lo raro. A las siete y cincuenta y nueve anda bárbaro.',
  ['¿Y después?','despues',''],salir()],
 plaza:['Hace quince años que me siento acá. Al reloj lo empecé a mirar el lunes.',
  ['¿Y cuándo se paró?','hora',''],salir()],
 despues:['Después llega el Roca. Cuando se va, son las ocho otra vez.', ['Volvamos al reloj.','inicio',''],salir()],
 regreso:['Volviste. ¿También te quedaste mirando el reloj?',
  ['¿A qué hora llega ese Roca?','tren','despues'],['Contame lo del reloj.','inicio',''],salir()],
 tren:['A las ocho, según el cartel. ¿Ves el problema?',salir()]
}
const guion='nocturna.vicky.guion.1',memoria='nocturna.vicky.memoria.1'
const copia=structuredClone
const valido=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max
function validar(g){
 if(!g||typeof g!=='object'||Array.isArray(g)||!Object.hasOwn(g,'inicio')||!Object.hasOwn(g,'regreso'))throw Error('Faltan inicio o regreso.')
 for(const [id,n] of Object.entries(g)){
  if(!/^[a-z][a-z0-9_]{0,23}$/.test(id)||id in Object.prototype||!Array.isArray(n)||!valido(n[0],150)||n.length<2||n.length>4)throw Error('Revisá el nodo '+id)
  const opciones=n.slice(1)
  for(const r of opciones){
   if(!Array.isArray(r)||r.length!==3||!valido(r[0],48)||!r.slice(1).every(k=>typeof k==='string'&&(k===''||Object.hasOwn(g,k))))throw Error('Revisá las respuestas de '+id)
  }
  if(!opciones.some(r=>!r[2]))throw Error(id+' necesita una respuesta sin condición.')
 }
 // Siempre debe existir una salida incluso sin recuerdos.
 const salen=new Set([''])
 for(let i=0;i<Object.keys(g).length;i++){
  for(const [id,n] of Object.entries(g))if(n.slice(1).some(([,d,c])=>!c&&salen.has(d)))salen.add(id)
 }
 for(const id in g)if(!salen.has(id))throw Error('Falta un camino de salida desde '+id)
 return g
}
export function crearGuion(probar){
 let activo=copia(original),vistos=new Set(),borrador,id='inicio',prueba=null
 try{
  const texto=localStorage.getItem(guion)
  if(texto)activo=validar(JSON.parse(texto))
  const lista=JSON.parse(localStorage.getItem(memoria)||'[]')
  if(Array.isArray(lista))vistos=new Set(lista.filter(k=>Object.hasOwn(activo,k)))
 }catch{console.warn('No se pudo cargar el guion o la memoria de Vicky.')}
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
 </style>
 <section><nav><b>VICKY / GUIÓN</b><p>Inicio abre la primera charla. Regreso abre las siguientes.</p>
 <div id="nodos"></div><button id="nuevo">＋ Nuevo nodo</button>
 <p id="recuerdos"></p><button id="olvidar">Borrar recuerdos</button>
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
  q('#recuerdos').textContent='Memoria de partida · '+([...vistos].join(', ')||'vacía')
  main.innerHTML='<label>VICKY · <span></span></label><textarea rows="3" maxlength="150" aria-label="Texto de Vicky"></textarea><p>Al entrar en este nodo, Vicky lo recuerda. Una respuesta puede requerir una visita previa a otro nodo.</p>'
  q('main span').textContent=id
  const texto=q('textarea');texto.value=n[0];texto.oninput=()=>{n[0]=texto.value;aviso('Sin guardar')}
  n.slice(1).forEach((r,i)=>{
   const fila=document.createElement('fieldset')
   fila.innerHTML='<legend>Respuesta '+(i+1)+'</legend><input maxlength="48" aria-label="Respuesta"><div><label>Destino<select></select></label><label>Requiere recuerdo<select></select></label></div>'
   const campo=fila.querySelector('input');campo.value=r[0];campo.oninput=()=>{r[0]=campo.value;aviso('Sin guardar')}
   fila.querySelectorAll('select').forEach((sel,j)=>{
    sel.add(new Option(j?'Siempre visible':'Salir',''))
    for(const k of Object.keys(borrador))sel.add(new Option(k,k))
    sel.value=r[j+1];sel.onchange=()=>{r[j+1]=sel.value;aviso('Sin guardar')}
   })
   boton(fila.querySelector('div'),'Quitar',()=>{n.splice(i+1,1);dibujar()}).disabled=n.length===2
   main.append(fila)
  })
  if(n.length<4)boton(main,'＋ Respuesta',()=>{n.push(['','','']);dibujar();main.scrollTop=main.scrollHeight})
  if(!['inicio','regreso'].includes(id))boton(main,'Eliminar nodo',()=>{
   if(Object.entries(borrador).some(([k,v])=>k!==id&&v.slice(1).some(r=>r.slice(1).includes(id))))return aviso('Quitá primero los enlaces y condiciones que usan '+id)
   if(confirm('¿Eliminar '+id+'?')){delete borrador[id];id='inicio';dibujar()}
  })
  main.scrollTop=0
  aviso(cambios()?'Sin guardar':'Guion activo · Vicky')
 }
 q('#nuevo').onclick=()=>{
  const k=prompt('Nombre corto del nodo, por ejemplo anden_2')?.trim().toLowerCase()
  if(!k)return
  if(!/^[a-z][a-z0-9_]{0,23}$/.test(k)||k in borrador)return aviso('Usá otro nombre de hasta 24 letras sin tildes, números o _')
  borrador[k]=['',salir()];id=k;dibujar();q('textarea').focus()
 }
 q('#olvidar').onclick=()=>{
  if(!confirm('¿Olvidar las charlas de Vicky? El guion se conserva.'))return
  vistos.clear();dibujar()
  try{localStorage.removeItem(memoria)}catch{aviso('Solo se borró en esta sesión')}
 }
 q('#restaura').onclick=()=>{if(descartar()){borrador=copia(original);id='inicio';dibujar()}}
 q('#cerrar').onclick=()=>{if(descartar())panel.close()}
 panel.oncancel=e=>{if(!descartar())e.preventDefault()}
 for(const [selector,fn] of Object.entries({
  '#salva':()=>{
   localStorage.setItem(guion,JSON.stringify(borrador));activo=copia(borrador)
   vistos=new Set([...vistos].filter(k=>Object.hasOwn(activo,k)))
   guardarMemoria();dibujar();aviso('Guardado en este navegador')
  },
  '#prueba':()=>{prueba=new Set(vistos);panel.close();probar(id)},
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
 function guardarMemoria(){
  try{localStorage.setItem(memoria,JSON.stringify([...vistos]))}catch{console.warn('Memoria de Vicky solo en esta sesión')}
 }
 return {
  panel,
  abrir(){borrador=copia(activo);id='inicio';dibujar();panel.showModal()},
  inicio(){return vistos.size?'regreso':'inicio'},
  leer(k,director){
   const [texto,...rutas]=(prueba?borrador:activo)[k]
   const registro=prueba||vistos
   if(!director&&!registro.has(k)){registro.add(k);if(!prueba)guardarMemoria()}
   return [texto,...rutas.filter(([, ,cond])=>!cond||registro.has(cond))]
  },
  terminar(){if(prueba){prueba=null;panel.showModal();aviso('Prueba terminada · memoria intacta')}}
 }
}
