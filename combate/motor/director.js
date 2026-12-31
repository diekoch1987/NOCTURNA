import * as T from 'three'

const shots=['Inicio','Desenfundado','Selección de acciones','Objetivo','Inspección Mafioso','Inspección Nocturna','Carrera','Katana','Tajo carmesí','Mordida','Ataque rival','Menú · Defensa','Daño','Regreso','Victoria','Derrota','Menú · Ataque','Menú · Sangre','Menú · Objetos','Inspección Cobrador']
const lengths=[2,1.25,3,3,2,2,.6,1.72,2.92,1.72,1.72,2,1.53,.6,1.25,1.6,3,3,3,2]
export const menuShots={attack:16,blood:17,items:18,defend:11}
export const inspections=[5,4,19]
// Desenfundado exportado desde Director. Su punto B fija el plano de juego.
const opening={
 A:{"center":[2.61,0.92,3.13],"yaw":47,"pitch":12,"radius":5.36,"roll":0,"fov":44,"blur":0},
 B:{"center":[4.137128082935059,1.2026784114795022,4.9994526615062505],"yaw":42.25499023433804,"pitch":-6.562502861022949,"radius":1.1337460940469448,"roll":0,"fov":44,"blur":0},
 follow:0,ease:'Suave',duration:1.25
}
const menuDefaults={
 [menuShots.defend]:{
  A:{"center":[4.137128082935059,1.2026784114795022,4.9994526615062505],"yaw":42.25499023433804,"pitch":-6.562502861022949,"radius":1.1337460940469448,"roll":0,"fov":44,"blur":0},
  B:{"center":[3.6472105537402455,1.5309718329938051,5.018445752432941],"yaw":39.854999999995925,"pitch":10.8984375,"radius":0.7986020660439084,"roll":0,"fov":44,"blur":0},
  follow:0,ease:'Suave',duration:1.28
 },
 [menuShots.attack]:{
  A:{"center":[4.124608641099767,1.2189002065091787,4.9303079394029625],"yaw":44.52999023429584,"pitch":-5.132815361022949,"radius":1.2292869267598576,"roll":0,"fov":44,"blur":0},
  B:{"center":[3.9174095968235774,1.020965499956823,5.2018801330553535],"yaw":145.86499023452052,"pitch":-21.58594036102295,"radius":1.1211037621984943,"roll":0,"fov":40,"blur":0},
  follow:0,ease:'Suave',duration:0.75
 },
 [menuShots.blood]:{
  A:{"center":[4.137128082935059,1.2026784114795022,4.9994526615062505],"yaw":42.25499023433804,"pitch":-6.562502861022949,"radius":1.1337460940469448,"roll":0,"fov":44,"blur":0},
  B:{"center":[3.5625014290191968,1.5640313718521175,5.069895402678366],"yaw":32.97999023407465,"pitch":-0.30469417572021484,"radius":0.7311890463338611,"roll":0,"fov":44,"blur":0},
  follow:0,ease:'Suave',duration:1.1
 },
 [menuShots.items]:{
  A:{"center":[4.137128082935059,1.2026784114795022,4.9994526615062505],"yaw":42.25499023433804,"pitch":-6.562502861022949,"radius":1.1337460940469448,"roll":0,"fov":44,"blur":0},
  B:{"center":[2.8638477999700234,1.2638503931215839,5.384353061152914],"yaw":-18.650019531327416,"pitch":-3.2109384536743164,"radius":0.49921123022966857,"roll":0,"fov":18,"blur":0},
  follow:0,ease:'Suave',duration:0.95
 },
}
const key='nocturna.director.1'
const limits={yaw:[-180,180,1,'Órbita'],pitch:[-80,80,1,'Altura'],radius:[.4,14,.05,'Distancia'],roll:[-60,60,1,'Giro'],fov:[18,90,1,'FOV'],blur:[0,8,1,'Fondo']}
const curves={Suave:t=>t*t*(3-2*t),Acelerada:t=>t*t,Desacelerada:t=>1-(1-t)**2,Corte:t=>+(t>=1)}
const clamp=T.MathUtils.clamp,rad=Math.PI/180
function validate(data){
 if(data?.version!==1||!Array.isArray(data.shots)||![16,shots.length].includes(data.shots.length))throw Error()
 for(const s of data.shots){
  if(s===null)continue
  if(!Object.hasOwn(curves,s.ease)||![0,1,2].includes(s.follow)||!Number.isFinite(s.duration)||s.duration<.1||s.duration>8)throw Error()
  for(const p of [s.A,s.B]){
   if(!Array.isArray(p.center)||p.center.length!==3||!p.center.every(x=>Number.isFinite(x)&&Math.abs(x)<=50))throw Error()
   for(const [k,[lo,hi]] of Object.entries(limits))if(!Number.isFinite(p[k])||p[k]<lo||p[k]>hi)throw Error()
  }
 }
 // Las primeras 16 posiciones conservan el orden de los archivos originales.
 const list=Array(shots.length).fill(null)
 data.shots.forEach((shot,i)=>list[i]=shot)
 if(data.shots.length===16)list[19]=structuredClone(list[4])
 // El archivo anterior conservaba el inicio de Defensa de la versión previa.
 const defense=list[menuShots.defend]
 if(defense?.A.yaw===-102&&defense.A.radius===2.6&&defense.A.pitch===6)
  defense.A=structuredClone((list[1]||opening).B)
 return list
}
export function createDirector({lens,persons,origins,streetOffset,preview,finish,render,current}){
 let saved=Array(shots.length).fill(null),draft,active=false,playing=false,time=0,side='A',index=0,lastId=-1,start=0,dirty=false
 try{saved=validate(JSON.parse(localStorage.getItem(key)))}catch{}
 const ui=document.createElement('div')
 ui.id='director';ui.hidden=true
 const options=arr=>arr.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')
 ui.innerHTML=`
 <div class="stage"></div>
 <div class="strip"><select aria-label="Momento" id="shot">${options(shots.map((s,i)=>String(i+1).padStart(2,'0')+' · '+s))}</select>
 <button id="tools">Ajustes</button><button id="clean">Ocultar UI</button><button id="leave">Salir</button></div>
 <div class="tools"><strong>Modo director</strong> <button hidden id="still">Pausa</button>
 <div class="row"><button id="A">A</button><button id="copy">Copiar A → B</button><button id="B">B</button></div>
 <div class="row"><button class="primary" id="save">Guardar</button><button id="reset">Original</button></div>
 <div class="note">Para un plano fijo, ajustá A y copialo a B. Arrastrá para girar. Dos dedos o clic derecho para desplazar. Pellizcá o usá la rueda para acercar.</div>
 ${Object.entries(limits).map(([k,[lo,hi,step,name]])=>`<label>${name}<output id="v${k}"></output><input type="range" id="${k}" min="${lo}" max="${hi}" step="${step}"></label>`).join('')}
 <label>Duración <output id="seconds"></output><input id="duration" type="range" min=".1" max="8" step=".05"></label>
 <label>Curva<select id="ease">${Object.keys(curves).map(k=>'<option>'+k+'</option>').join('')}</select></label>
 <label>Seguir<select id="follow">${options(['Punto fijo','Nocturna','Rival'])}</select></label>
 <label>Rival<select id="actor">${options(['Mafioso','Cobrador'])}</select></label>
 <div class="row"><button id="export">Exportar</button><button id="import">Importar</button></div><input hidden id="file" type="file" accept=".json">
 <div class="note">Se exportan los planos guardados. Doble toque para recuperar la interfaz.</div></div>
 <div class="transport"><button id="prev" aria-label="Cuadro anterior">‹ 1</button><button id="play" class="primary">▷</button><button id="next" aria-label="Cuadro siguiente">1 ›</button><button id="loop" class="on" aria-label="Repetir">↻</button>
 <input type="range" id="line" aria-label="Tiempo" min="0" step="any"><output id="clock"></output>
 <select id="speed" aria-label="Velocidad"><option value=".25">25%</option><option value=".5">50%</option><option value="1" selected>100%</option></select></div>
 <div class="msg" hidden role="status"></div>`
 document.querySelector('#battle').append(ui)
 const el=id=>ui.querySelector('#'+id),click=(id,f)=>el(id).onclick=f
 const msg=ui.querySelector('.msg'),tools=ui.querySelector('.tools'),stage=ui.querySelector('.stage')
 let frozen=false,pausedShot=-1
 let timer,previousFrame=''
 function say(text){msg.hidden=false;msg.textContent=text;clearTimeout(timer);timer=setTimeout(()=>msg.hidden=true,2400)}
 function persist(list){
  try{localStorage.setItem(key,JSON.stringify({version:1,shots:list}));saved=list;dirty=false;return true}
  catch{say('No se pudo guardar en este navegador');return false}
 }
 const drawShot=()=>saved[1]||opening
 function original(i){
  if(i===1)return drawShot()
  const a=structuredClone(i===0?drawShot().A:drawShot().B)
  if(i===menuShots.defend||i===menuShots.items)return {...menuDefaults[i],A:drawShot().B}
  if(menuDefaults[i])return menuDefaults[i]
  const rival=inspections.indexOf(i)>0
  if(rival||i===5){
   const n=inspections.indexOf(i)
   // El seguimiento de rival usa el origen de Mafioso como referencia común.
   a.center=origins[rival?1:0].clone().sub(streetOffset).add(new T.Vector3(0,1.19,0)).toArray()
   const d=origins[n?0:1].clone().sub(origins[n])
   a.yaw=Math.atan2(d.x,d.z)/rad;a.radius=2.55;a.pitch=6
  }
  return {A:a,B:structuredClone(a),follow:rival?2:0,ease:'Suave',duration:lengths[i]}
 }
 function apply(s,t,rival,items=false){
  // Dejar el último tramo para ver el ascensor con la cámara ya cerca.
  if(items)t/=.72
  const f=curves[s.ease](clamp(t/s.duration,0,1)),a=s.A,b=s.B
  const val=k=>T.MathUtils.lerp(a[k],b[k],f)
  const center=new T.Vector3().fromArray(a.center).lerp(new T.Vector3().fromArray(b.center),items?1-(1-f)**1.7:f).add(streetOffset)
  if(s.follow){
   const n=s.follow===1?0:rival
   center.add(persons[n].position).sub(origins[s.follow===1?0:1])
  }
  const yaw=a.yaw+((b.yaw-a.yaw+540)%360-180)*f
  lens.position.setFromSphericalCoords(val('radius'),(90-val('pitch'))*rad,yaw*rad).add(center)
  lens.lookAt(center);lens.rotateZ(val('roll')*rad);lens.fov=val('fov')
  lens.updateProjectionMatrix();lens.updateMatrixWorld()
  return val('blur')
 }
 const length=()=>Math.max(lengths[index],draft.duration)
 function pause(){playing=false;el('play').textContent='▷'}
 function freeze(value){
  frozen=value
  el('still').classList.toggle('on',value)
  el('still').textContent=value?'En pausa':'Ver pausa'
  el('actor').disabled=value
  if(value){pause();el('actor').value=current().target-1}
 }
 click('still',()=>freeze(!frozen))
 function seek(t){freeze(false);pause();side=null;time=clamp(t,0,length());sync()}
 function select(k){pause();side=k;time=k==='A'?0:draft.duration;sync()}
 function sync(){
  for(const k of ['A','B'])el(k).classList.toggle('on',side===k)
  for(const k in limits){
   const v=draft[side||'A'][k]
   el(k).value=v;el('v'+k).value=Number(v.toFixed(2))
  }
  el('line').max=length();el('duration').value=draft.duration
  el('seconds').value=draft.duration+' s';el('ease').value=draft.ease;el('follow').value=draft.follow
 }
 function load(i){
  freeze(false)
  if(inspections.indexOf(i)>0)el('actor').value=inspections.indexOf(i)-1
  el('still').hidden=i!==pausedShot;index=i;el('shot').value=i;draft=structuredClone(saved[i]||original(i));dirty=false;select('A')}
 function discard(){return !dirty||confirm('¿Descartar los ajustes sin guardar?')}
 function open(){
  el('clean').before(document.querySelector('nocturna-pantalla'))
  const state=current()
  el('actor').value=state.target-1
  previousFrame='';active=true;ui.hidden=false;document.body.classList.add('directing')
  pausedShot=document.getElementById('paused').hidden?-1:state.id
  load(Math.max(0,state.id))
  if(pausedShot>=0)freeze(true)
 }
 document.querySelectorAll('.openDirector').forEach(b=>b.onclick=open)
 function exit(){
  if(!discard())return
  document.body.append(ui.querySelector('nocturna-pantalla'))
  pause();active=false;ui.hidden=true;ui.classList.remove('clean');document.body.classList.remove('directing');finish()
 }
 click('leave',exit);click('tools',()=>tools.hidden=!tools.hidden)
 click('clean',()=>{say('Doble toque para volver');ui.classList.add('clean')})
 el('shot').onchange=e=>discard()?load(+e.target.value):el('shot').value=index
 el('actor').onchange=()=>{
  const actor=inspections.indexOf(index)
  if(actor>0){
   if(discard())load(inspections[Number(el('actor').value)+1])
   else el('actor').value=actor-1
  }
 }
 click('A',()=>select('A'));click('B',()=>select('B'))
 click('copy',()=>{draft.B=structuredClone(draft.A);dirty=true;select('B')})
 click('save',()=>{const list=saved.slice();list[index]=structuredClone(draft);if(persist(list))say('Guardado · '+shots[index])})
 click('reset',()=>{if(confirm('¿Restaurar la cámara original de este momento?')){const list=saved.slice();list[index]=null;if(persist(list))load(index)}})
 click('export',()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,shots:saved},null,2)],{type:'application/json'}))
  link.download='nocturna-camaras.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 })
 click('import',()=>el('file').click())
 el('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  e.target.value=''
  try{
   if(file.size>100000)throw Error()
   const list=validate(JSON.parse(await file.text()))
   if(confirm('¿Reemplazar todas las cámaras locales con este archivo?')&&persist(list)){load(index);say('Cámaras importadas')}
  }catch{say('Archivo de cámaras inválido')}
 }
 function edit(){
  pause();dirty=true
  if(!side)side=time>draft.duration/2?'B':'A'
  return draft[side]
 }
 for(const k in limits)el(k).oninput=e=>{edit()[k]=+e.target.value;sync()}
 el('duration').oninput=e=>{time*=+e.target.value/draft.duration;draft.duration=+e.target.value;dirty=true;sync()}
 el('ease').onchange=e=>{draft.ease=e.target.value;dirty=true}
 el('follow').onchange=e=>{draft.follow=+e.target.value;dirty=true}
 el('line').oninput=e=>seek(+e.target.value)
 click('prev',()=>seek(time-1/30));click('next',()=>seek(time+1/30))
 click('loop',()=>el('loop').classList.toggle('on'))
 click('play',()=>{freeze(false);if(playing)return pause();if(time>=length())time=0;playing=true;side=null;sync();el('play').textContent='Ⅱ'})
 window.addEventListener('keydown',e=>{
  if(!active)return
  e.stopImmediatePropagation()
  if(e.key==='Escape')ui.classList.contains('clean')?ui.classList.remove('clean'):exit()
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();el('play').click()}
 },true)
 const points=new Map()
 let tap=-Infinity
 stage.oncontextmenu=e=>e.preventDefault()
 stage.onpointerdown=e=>{
  if(ui.classList.contains('clean')&&performance.now()-tap<350)ui.classList.remove('clean')
  tap=performance.now();points.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));stage.setPointerCapture(e.pointerId)
 }
 stage.onlostpointercapture=e=>points.delete(e.pointerId)
 stage.onpointermove=e=>{
  const p=points.get(e.pointerId);if(!p)return
  const q=new T.Vector2(e.clientX,e.clientY),dx=q.x-p.x,dy=q.y-p.y
  if(!dx&&!dy)return
  const a=edit(),other=[...points.values()].find(v=>v!==p)
  if(other||e.buttons===2||e.shiftKey){
   const scale=2*a.radius*Math.tan(a.fov*rad/2)/innerHeight/(other?2:1)
   a.center=new T.Vector3(-dx*scale,dy*scale,0).applyQuaternion(lens.quaternion).add(new T.Vector3().fromArray(a.center)).clampScalar(-50,50).toArray()
   if(other)a.radius=clamp(a.radius*p.distanceTo(other)/Math.max(1,q.distanceTo(other)),.4,14)
  }else{
   a.yaw=(a.yaw-dx*.32+36180)%360-180;a.pitch=clamp(a.pitch+dy*.25,-80,80)
  }
  p.copy(q);sync()
 }
 stage.onwheel=e=>{e.preventDefault();const a=edit();a.radius=clamp(a.radius*Math.exp(e.deltaY*.001),.4,14);sync()}
 return {
  get active(){return active},
  menuDuration:id=>(saved[id]||menuDefaults[id]).duration,
  custom:id=>!!saved[id],
  live(id,clock,rival,phase,menuTime){
   if(id!==lastId||clock<start){lastId=id;start=clock}
   if(menuDefaults[id]){
    const menu=saved[id]||original(id)
    // El A de Ataque difiere levemente del plano base. Enlazar ambos en los dos sentidos.
    const blend=T.MathUtils.smoothstep(menuTime,0,Math.min(.16,menu.duration))
    if(blend===1)return apply(menu,menuTime,rival,id===menuShots.items)
    const base=saved[2]||drawShot()
    const blur=apply(base,base.duration,rival)
    const eye=lens.position.clone(),rotation=lens.quaternion.clone(),fov=lens.fov
    const next=apply(menu,menuTime,rival,id===menuShots.items)
    lens.position.lerp(eye,1-blend)
    lens.quaternion.slerp(rotation,1-blend)
    lens.fov=T.MathUtils.lerp(fov,lens.fov,blend)
    lens.updateProjectionMatrix();lens.updateMatrixWorld()
    return T.MathUtils.lerp(blur,next,blend)
   }
   if(id!==1&&saved[id])return apply(saved[id],clock-start,rival)
   const shot=drawShot()
   const progress=id===1?phase:id<=0?0:1
   return apply(shot,progress*shot.duration,rival)
  },
  tick(dt){
   if(playing){
    time+=dt*Number(el('speed').value)
    if(time>=length()){
     if(el('loop').classList.contains('on'))time%=length()
     else seek(length())
    }
   }
   el('line').value=time;el('clock').value=time.toFixed(2)+' s'
   const n=Number(el('actor').value)+1
   const frame=JSON.stringify([frozen,index,n,time,side,draft,innerWidth,innerHeight])
   if(frame===previousFrame)return
   previousFrame=frame
   preview(frozen?-1:index,Math.min(1,time/(index===menuShots.items?draft.duration:lengths[index])),n,time)
   lens.aspect=innerWidth/innerHeight
   render(apply(draft,side==='A'?0:side==='B'?draft.duration:time,n,index===menuShots.items))
  }
 }
}
