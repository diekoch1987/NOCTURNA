import * as T from 'three'

const key='nocturna.director.mapa.1'
const fields={
 yaw:['Órbita',-180,180,1], pitch:['Inclinación',-75,75,1],
 radius:['Distancia ×',.2,2.5,.01], height:['Altura',-3,5,.01],
 side:['Lateral',-4,4,.01], depth:['Fondo',-4,4,.01],
 roll:['Giro',-45,45,1], fov:['FOV',18,90,1], duration:['Segundos',.1,5,.05]
}
const optical={
 enabled:['Activar',0,1,1],start:['Foco A',0,2,1],startDistance:['Metros A',.1,60,.05],
 target:['Foco B',0,2,1],distance:['Metros B',.1,60,.05],band:['Nitidez (m)',.1,10,.05],
 nearBlur:['Cercano',0,12,.25],farBlur:['Lejano',0,12,.25]
}
const base={enabled:0,start:1,startDistance:4,target:1,distance:3.6,band:.75,nearBlur:2.5,farBlur:6,yaw:0,pitch:0,radius:1,height:0,side:0,depth:0,roll:0,fov:48,duration:.5}
const defaults={mapa:{...base},interior:{...base},vicky:{...base,enabled:1,target:2}}
function validar(data){
 if(data?.tipo!==key)throw Error()
 const result=structuredClone(defaults)
 for(const k in result)for(const [f,[,min,max]] of Object.entries({...fields,...optical})){
  const v=data.planos[k][f]
  if(v===undefined&&Object.hasOwn(optical,f))continue
  if(['enabled','start','target'].includes(f)&&!Number.isInteger(v))throw Error()
  if(!Number.isFinite(v)||v<min||v>max)throw Error()
  result[k][f]=v
 }
 return result
}
export function directorMapa({abrirVicky,cerrarVicky,limpiar,interior,ubicaciones,ir}){
 let saved=structuredClone(defaults)
 try{if(localStorage.getItem(key))saved=validar(JSON.parse(localStorage.getItem(key)))}catch{}
 let draft,active=false,play=0,progress=1,mode='mapa'
 const root=document.createElement('section')
 root.id='directorMapa'
 root.hidden=true
 document.body.append(root)
 const el=id=>root.querySelector('#'+id)
 root.innerHTML=`<style>
 body.dir :is(header,#tools,#hint,#use,#pad,#run){display:none}
 body.dir #charla{pointer-events:none}
 body.sinUI #charla{visibility:hidden}
 #directorMapa{position:fixed;inset:0;z-index:9;color:#fff1dc;font:700 13px system-ui}
 #directorMapa article{position:absolute;right:1vw;top:2vh;width:min(310px,40vw);max-height:96dvh;overflow:auto;touch-action:pan-y;background:#0e0b19f5;border-top:4px solid #dd0d40;padding:8px}
 #directorMapa article *{touch-action:pan-y}
 #directorMapa :is(button,select){font:italic 800 13px Arial;background:#292638;color:inherit;padding:6px;border:0;min-height:34px;max-width:100%}
 #directorMapa button:active,#directorMapa #guardar,#directorMapa #expandir{background:#ca0a39}
 #directorMapa div{display:flex;gap:4px;margin:4px 0;flex-wrap:wrap}
 #directorMapa div>*{flex:auto}
 #directorMapa label{display:grid;grid-template-columns:86px 1fr 44px;align-items:center;min-height:32px}
 #directorMapa input[type=range]{width:100%;accent-color:#ef1447;touch-action:none}
 #directorMapa output{text-align:right}
 #directorMapa #expandir{position:absolute;right:8px;top:8px}
 #directorMapa footer{color:#8ae7db;font-size:12px}
 </style>
 <button hidden id="expandir">DIRECTOR</button>
 <article><div><button id="ocultar">OCULTAR</button><button id="lado" aria-label="Cambiar de lado">↔</button><button id="fs">⛶</button><button id="fin">VOLVER ×</button></div>
 <div><select id="modo"><option value="actual">Exploración</option><option value="vicky">Vicky · Plaza</option></select>
 <select id="destino"><option value="">Ir a…</option></select></div>
 <section id="viaje"><div><button id="a">A</button><button id="ida">A → B</button><button id="vuelta">B → A</button><button id="b">B</button><button id="ui">UI</button></div>
 <input type="range" id="tiempo" min="0" max="1" step=".01" aria-label="Transición"></section>
 <footer id="mensaje" role="status"></footer>
 <details id="optica"><summary style="padding:9px;background:#442334;cursor:pointer">ENFOQUE POR DISTANCIA</summary><section id="foco"></section></details>
 <section id="ajustes"></section>
 <div><button id="guardar">GUARDAR</button><button id="original">Restablecer plano</button></div>
 <div><button id="exportar">Exportar JSON</button><button id="importar">Importar</button></div>
 <input id="archivo" type="file" hidden accept=".json"></article>`
 const article=root.querySelector('article')
 const msg=t=>el('mensaje').textContent=t
 const config=k=>active?draft[k]:saved[k]
 const data=()=>JSON.stringify({tipo:key,planos:draft},null,2)
 const dirty=()=>JSON.stringify(saved)!==JSON.stringify(draft)
 function seek(t,speed=0){progress=t;play=speed;el('tiempo').value=t}
 function redraw(){
  el('modo').value=mode==='vicky'?'vicky':'actual'
  el('viaje').hidden=mode!=='vicky'
  el('ajustes').replaceChildren()
  el('foco').replaceChildren()
  const c=draft[mode],dialogue=mode==='vicky'
  for(const [f,[name,min,max,step]] of Object.entries(optical)){
   if(!dialogue&&['start','startDistance'].includes(f))continue
   const label=document.createElement('label')
   label.textContent=dialogue?name:name.replace(' B','')
   if(['enabled','start','target'].includes(f)){
    const sel=document.createElement('select')
    sel.style.gridColumn='2/4'
    const choices=f==='enabled'?['Apagado',dialogue?'Encendido':'Solo director']:['Manual','Nocturna','Vicky']
    choices.forEach((text,i)=>sel.add(new Option(text,i)))
    sel.value=c[f]
    sel.onchange=()=>{c[f]=Number(sel.value);redraw();msg('Borrador · sin guardar')}
    label.append(sel)
   }else{
    if((f==='distance'&&c.target)||(f==='startDistance'&&c.start))continue
    const input=document.createElement('input'),out=document.createElement('output')
    Object.assign(input,{type:'range',min,max,step,value:c[f]})
    out.value=input.value
    input.oninput=()=>{c[f]=input.valueAsNumber;out.value=input.value;msg('Borrador · sin guardar')}
    label.append(input,out)
   }
   el('foco').append(label)
   if(!c.enabled)break
  }
  msg(mode==='vicky'?'A · llegada libre / B · diálogo':mode==='mapa'?'Exterior · todo el barrio':'Interior · hotel y pizzería')
  for(const [field,[name,min,max,step]] of Object.entries(fields)){
   if(field==='duration'&&mode!=='vicky')continue
   const label=document.createElement('label')
   label.innerHTML=name+'<input type="range"><output></output>'
   const input=label.querySelector('input'),out=label.querySelector('output')
   Object.assign(input,{min,max,step,value:draft[mode][field]})
   out.value=input.value
   input.oninput=()=>{
    draft[mode][field]=input.valueAsNumber
    out.value=input.value
    if(mode==='vicky')seek(1)
    msg('Borrador · guardá para probar al salir')
   }
   el('ajustes').append(label)
  }
 }
 function switchTo(vicky){
  if(mode==='vicky')cerrarVicky()
  mode=vicky?'vicky':interior()?'interior':'mapa'
  if(vicky)abrirVicky()
  document.body.classList.remove('sinUI')
  seek(1);redraw()
 }
 function open(vicky=false){
  limpiar();draft=structuredClone(saved);active=true
  document.body.classList.add('dir');root.hidden=false
  switchTo(vicky)
 }
 function exit(){
  if(dirty()&&!confirm('¿Salir sin guardar los cambios?'))return
  switchTo(false);active=false;root.hidden=true
  document.body.classList.remove('dir');limpiar()
 }
 ubicaciones.forEach((name,i)=>{if(i)el('destino').add(new Option(name,i))})
 el('destino').onchange=e=>{
  if(!e.target.value)return
  switchTo(false);ir(+e.target.value);switchTo(false);e.target.value=''
 }
 el('modo').onchange=e=>switchTo(e.target.value==='vicky')
 el('tiempo').oninput=e=>seek(e.target.valueAsNumber)
 el('a').onclick=()=>seek(0)
 el('b').onclick=()=>seek(1)
 el('ida').onclick=()=>seek(0,1)
 el('vuelta').onclick=()=>seek(1,-1)
 el('ui').onclick=()=>document.body.classList.toggle('sinUI')
 el('ocultar').onclick=()=>{article.hidden=true;el('expandir').hidden=false}
 el('expandir').onclick=()=>{article.hidden=false;el('expandir').hidden=true}
 el("lado").onclick=()=>{article.style.left=article.style.left?"":"1vw"}
 el('fin').onclick=exit
 el('fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('Pantalla completa no disponible')}}
 el('original').onclick=()=>{draft[mode]={...defaults[mode]};redraw();msg('Plano original · sin guardar')}
 el('guardar').onclick=()=>{
  try{localStorage.setItem(key,data());saved=structuredClone(draft);msg('Guardado en este navegador')}
  catch{msg('No se pudo guardar. Exportá el JSON.')}
 }
 el('exportar').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data()],{type:'application/json'}))
  a.download='nocturna-mapa.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 el('importar').onclick=()=>el('archivo').click()
 el('archivo').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   const next=validar(JSON.parse(await file.text()))
   if(!dirty()||confirm('¿Reemplazar el borrador?')){draft=next;redraw();msg('Importado · falta guardar')}
  }catch{msg('Archivo de mapa inválido')}
  e.target.value=''
 }
 const rad=Math.PI/180
 function offset(target,c,angle){
  target.x+=c.side*Math.cos(angle)+c.depth*Math.sin(angle)
  target.y+=c.height
  target.z+=c.depth*Math.cos(angle)-c.side*Math.sin(angle)
 }
 const end=new T.Vector3(),focus=new T.Vector3()
 function dialog(cam,aim,vx,vz,t){
  const c=config('vicky'),angle=rad*c.yaw
  focus.set(vx-.47,1.38,vz);offset(focus,c,Math.PI)
  const dist=3.6*Math.max(1,1.95/cam.aspect)
  end.set(0,-.1,-dist).applyAxisAngle(axisX,c.pitch*rad).applyAxisAngle(axisY,angle).multiplyScalar(c.radius).add(focus)
  cam.position.lerp(end,t);aim.lerp(focus,t);cam.lookAt(aim)
 }
 const axisX=new T.Vector3(1,0,0),axisY=new T.Vector3(0,1,0)
 return {open,exit,dialog,
  focus(dialogue){return dialogue?config('vicky'):active?config(mode):null},
  get active(){return active},get duration(){return config('vicky').duration},
  exterior(aim,yaw){
   const c=config(interior()?'interior':'mapa')
   offset(aim,c,yaw);return c
  },
  lens(cam,c,t){
   const v=config('vicky'),f=T.MathUtils.lerp(c.fov,v.fov,t)
   cam.rotateZ(rad*T.MathUtils.lerp(c.roll,v.roll,t))
   if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}
  },
  preview(dt){
   if(mode!=='vicky')return 0
   if(play){
    const t=T.MathUtils.clamp(progress+play*dt/draft.vicky.duration,0,1)
    seek(t,t===0||t===1?0:play)
   }
   return progress
  }}
}
