import * as T from 'three'

// Solo recibe los punteros del lienzo. El joystick conserva su propio dedo.
export function controlesCamara(lienzo, girar, habilitada){
 const puntos=new Map(),pan=new T.Vector2()
 const orto=new T.OrthographicCamera(-1,1,1,-1,.05,260)
 let iso=false,hombro=false,zoom=1,alto=8,angulo=0
 function acercar(factor){
  zoom=T.MathUtils.clamp(zoom*factor,.55,iso?5:3.6)
 }
 function desplazar(dx,dy){
  const m=alto/lienzo.clientHeight,c=Math.cos(angulo),s=Math.sin(angulo)
  pan.x-=m*(dx*c+dy*s)
  pan.y+=m*(dx*s-dy*c)
  pan.clampLength(0,18)
 }
 lienzo.oncontextmenu=e=>e.preventDefault()
 lienzo.onwheel=e=>{
  if(!habilitada())return
  e.preventDefault()
  const px=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?lienzo.clientHeight:1)
  acercar(Math.exp(-px*.0015))
 }
 lienzo.onpointerdown=e=>{
  if(!habilitada()||puntos.size>=2)return
  lienzo.setPointerCapture(e.pointerId)
  puntos.set(e.pointerId,e)
 }
 lienzo.onpointermove=e=>{
  const previo=puntos.get(e.pointerId)
  if(!previo||!habilitada())return
  const dx=e.clientX-previo.clientX,dy=e.clientY-previo.clientY
  if(puntos.size===2){
   const [a,b]=puntos.values(),otro=a===previo?b:a
   const distancia=p=>Math.max(8,Math.hypot(p.clientX-otro.clientX,p.clientY-otro.clientY))
   acercar(distancia(e)/distancia(previo))
   desplazar(dx/2,dy/2)
  }else if((e.buttons&2)||e.ctrlKey&&e.pointerType==='mouse'){
   desplazar(dx,dy)
  }else if(e.buttons&4)acercar(Math.exp(-dy*.012))
  else girar(-dx*.008,dy*.006)
  puntos.set(e.pointerId,e)
 }
 lienzo.onpointerup=lienzo.onpointercancel=lienzo.onlostpointercapture=e=>puntos.delete(e.pointerId)

 function centrar(seguir=false){
  pan.set(0,0);zoom=1;hombro=seguir&&!iso
 }
 return {
  get iso(){return iso},
  cancelar(){puntos.clear()},
  centrar,
  alternar(){iso=!iso},
  encuadrar(cam,aim,hero,radio,anguloVista,interior,libre){
   angulo=anguloVista
   if(!libre)return {cam,radio}
   if(iso){
    aim.set(hero.x,hero.y+1.05,hero.z)
    alto=(interior?5.4:8.6)/zoom
    const ancho=alto*cam.aspect
    Object.assign(orto,{left:-ancho/2,right:ancho/2,top:alto/2,bottom:-alto/2})
    orto.updateProjectionMatrix()
    cam=orto
    radio=interior?7:16
   }else{
    if(hombro){
     const lado=cam.aspect<.85 ? .12 : .38
     aim.set(hero.x+lado*Math.cos(angulo),hero.y+1.27,hero.z-lado*Math.sin(angulo))
     radio=interior?3.45:4.36
    }else{
     // Al acercar en la plaza o frente a una fachada, bajar la mira hacia Nocturna.
     const t=T.MathUtils.smoothstep(zoom,1,2.1)
     aim.y=T.MathUtils.lerp(aim.y,hero.y+1.18,t)
     aim.z=T.MathUtils.lerp(aim.z,hero.z,t)
    }
    radio=T.MathUtils.clamp(radio/zoom,1.35,24)
    alto=2*radio*Math.tan(cam.fov*Math.PI/360)
   }
   aim.x+=pan.x;aim.z+=pan.y
   return {cam,radio}
  }
 }
}
