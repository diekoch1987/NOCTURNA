// Señales ficticias del implante. Los tres mandos trabajan en pasos discretos.
const canales=[
 ['Frecuencia',v=>(2+v*.25).toFixed(2).replace('.',',')+' Hz'],
 ['Amplitud',v=>(25+v*7.5).toString().replace('.',',')+' %'],
 ['Fase',v=>v*30+'°']
]
const vueltas=2*Math.PI
export function nuevaSenal(azar=Math.random){
 const meta=canales.map(()=>2+Math.floor(azar()*7))
 const valores=meta.map(v=>v+(v>5?-1:1)*(3+Math.floor(azar()*3)))
 return {meta,valores}
}
export function coincidencia({meta,valores}){
 const error=meta.reduce((s,v,i)=>s+Math.abs(v-valores[i]),0)
 return Math.max(0,100-Math.round(error*100/24))
}
function trazar(ctx,w,h,t,senal){
 const centro=h*.5
 ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#96decd88'
 for(let x=0;x<w;x+=10)ctx.fillRect(x,centro-(x%50===0?5:2),1,x%50===0?10:4)
 for(const ref of [true,false]){
  const [f,a,p]=ref?senal.meta:senal.valores
  const color=ref?'#6effd3':'#ff325b'
  ctx.lineWidth=ref?2:2.7
  ctx.shadowBlur=ref?5:9
  ctx.shadowColor=ctx.strokeStyle=color
  ctx.setLineDash(ref?[7,4]:[])
  ctx.beginPath()
  for(let i=0;i<=w;i++){
   const ang=(i/w-.5)*(2+f*.25)*vueltas+p*Math.PI/6-t
   const onda=Math.sin(ang)+.11*Math.sin(ang*3+.6)
   ctx.lineTo(i,centro-onda*(.25+a*.075)*h*.43)
  }
  ctx.stroke()
 }
 ctx.setLineDash([]);ctx.shadowBlur=0
 const barrido=(t*.18%1)*w
 ctx.fillStyle='#c0ffef42'
 ctx.fillRect(barrido,0,1,h)
}

// Pulsos de interfaz. La diferencia entre los dos tonos se reduce al sintonizar.
function crearAudio(){
 let ctx,activo=true
 return {
  get activo(){return activo},
  alternar(){activo=!activo},
  pulso(afinidad){
   if(!activo||!window.AudioContext)return
   try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    const ahora=ctx.currentTime,fin=ahora+(afinidad===100 ? .47 : .115)
    const gain=ctx.createGain()
    gain.connect(ctx.destination)
    gain.gain.setValueAtTime(0,ahora)
    gain.gain.linearRampToValueAtTime(.035,ahora+.008)
    gain.gain.exponentialRampToValueAtTime(.0001,fin)
    for(const hz of [326,326+(100-afinidad)*.82]){
     const tono=ctx.createOscillator()
     tono.frequency.value=hz
     tono.connect(gain);tono.start(ahora);tono.stop(fin)
    }
   }catch{activo=false}
  },
  cerrar(){ctx?.close().catch(()=>{});ctx=null}
 }
}
export function crearResonancia(verPlano){
 const panel=document.createElement('dialog')
 panel.id='resonancia'
 panel.setAttribute('aria-labelledby','rs-titulo')
 panel.innerHTML=`
  <div class="rs-bar">
   <div class="rs-marca"><i aria-hidden="true"></i>Hierba Verde <em>/</em> Envíos 24 h</div>
   <button class="rs-audio" aria-pressed="true">Audio</button>
   <button class="rs-salir" aria-label="Cerrar terminal">×</button>
  </div>
  <div class="rs-cuerpo">
   <div class="rs-titulo"><h2 id="rs-titulo">Resonancia</h2><span class="rs-estado">Buscando señal</span></div>
   <div class="rs-juego">
    <div class="rs-scope">
     <div class="rs-leyenda"><span>Terminal</span><span>Implante</span></div>
     <canvas aria-label="Ondas de la terminal y el implante"></canvas>
     <div class="rs-lectura"><span>Sincronía</span><div><i></i></div><output></output></div>
    </div>
    <div class="rs-controles">
     <p>Superponé la onda roja a la verde. Ajustá los tres controles hasta llegar al 100 %.</p>
     <div class="rs-filas"></div>
    </div>
   </div>
   <section class="rs-ficha" hidden>
    <div class="rs-registro">Registro de envíos <span>HV / 05</span></div>
    <div class="rs-detalle">
     <div><span>Destinatario</span><strong>Roberto</strong></div>
     <div><span>Domicilio registrado</span><strong id="rs-direccion"></strong></div>
    </div>
    <div class="rs-codigo" aria-hidden="true"></div>
    <p role="status"></p>
    <button class="rs-volver">Ver en el plano　›</button>
   </section>
  </div>`
 document.body.append(panel)
 const q=s=>panel.querySelector(s)
 const juego=q('.rs-juego'),ficha=q('.rs-ficha'),audio=crearAudio()
 const canvas=q('canvas'),ctx=canvas.getContext('2d')
 const quieto=matchMedia('(prefers-reduced-motion: reduce)')
 let senal,partida,frame,temporizador
 function dibujar(t){
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
   ctx.setTransform(dpr,0,0,dpr,0,0)
  }
  trazar(ctx,w,h,quieto.matches?0:t*.0012,senal)
 }
 new ResizeObserver(()=>{
  if(panel.open&&!juego.hidden&&quieto.matches)dibujar(0)
 }).observe(canvas)
 function animar(t){
  if(!panel.open||juego.hidden)return
  dibujar(t)
  if(!quieto.matches)frame=requestAnimationFrame(animar)
 }
 const filas=canales.map(([nombre,formato],i)=>{
  const fila=document.createElement('div')
  fila.className='rs-fila'
  fila.innerHTML=`<div><label for="rs-${i}">${nombre}</label><span></span><output></output></div>
    <div><button aria-label="Bajar ${nombre}">−</button>
    <input id="rs-${i}" type="range" min="0" max="10" step="1">
    <button aria-label="Subir ${nombre}">+</button></div>`
  const input=fila.querySelector('input')
  function cambiar(){
   if(senal.valores[i]===input.valueAsNumber)return
   senal.valores[i]=input.valueAsNumber
   actualizar()
  }
  input.oninput=cambiar
  fila.querySelectorAll('button').forEach((b,k)=>{
   b.onclick=()=>{if(k)input.stepUp();else input.stepDown();cambiar()}
  })
  q('.rs-filas').append(fila)
  return {input,mostrar(){
   const v=senal.valores[i],listo=v===senal.meta[i]
   input.value=v
   input.style.setProperty('--nivel',v*10+'%')
   input.setAttribute('aria-valuetext',formato(v)+(listo?' · sincronizada':''))
   fila.querySelector('output').textContent=formato(v)
   fila.querySelector('span').textContent=listo?'✓ En fase':''
   fila.classList.toggle('lista',listo)
  }}
 })
 function resultado(domicilio){
  cancelAnimationFrame(frame)
  juego.hidden=true;ficha.hidden=false
  q('.rs-estado').textContent='Señal sincronizada'
  q('#rs-direccion').textContent=domicilio
  q('.rs-ficha p').textContent=partida.errorGuardado?'Sin almacenamiento disponible. Pista válida solo en esta sesión.':'Pista guardada en el plano · La desaparición de Roberto'
  q('.rs-volver').focus()
 }
 function actualizar(){
  clearTimeout(temporizador)
  const pct=coincidencia(senal)
  filas.forEach(f=>f.mostrar())
  q('.rs-lectura output').textContent=pct+' %'
  q('.rs-lectura i').style.width=pct+'%'
  q('.rs-estado').textContent=pct===100?'Leyendo registro…':'Ajuste manual'
  audio.pulso(pct)
  if(quieto.matches)dibujar(0)
  if(pct===100)temporizador=setTimeout(()=>{
   if(!panel.open||coincidencia(senal)!==100)return
   const domicilio=partida.recuperarDomicilio()
   if(domicilio)resultado(domicilio)
   else panel.close()
  },650)
 }
 q('.rs-audio').onclick=e=>{
  audio.alternar()
  e.currentTarget.setAttribute('aria-pressed',String(audio.activo))
  if(audio.activo)audio.pulso(coincidencia(senal))
 }
 q('.rs-salir').onclick=()=>panel.close()
 q('.rs-volver').onclick=()=>{panel.close();verPlano()}
 panel.onkeydown=e=>{
  if(!juego.hidden&&['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault()
   const i=filas.findIndex(f=>f.input===document.activeElement)
   filas[(i+(e.key==='ArrowDown'?1:2))%3].input.focus()
  }
 }
 panel.onclose=()=>{
  if(panel.open)return
  clearTimeout(temporizador);cancelAnimationFrame(frame)
  audio.cerrar()
  partida=null
 }
 return {
  get abierta(){return panel.open},
  abrir(editor){
   const estado=editor.mision()
   if(!estado.puedeConsultar||panel.open)return
   partida=editor
   senal=nuevaSenal()
   ficha.hidden=true;juego.hidden=false
   panel.showModal()
   if(estado.domicilio)return resultado(estado.domicilio)
   filas[0].input.focus()
   actualizar()
   animar(performance.now())
  }
 }
}
