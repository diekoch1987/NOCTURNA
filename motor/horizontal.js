// Un viewport horizontal real mantiene alineados WebGL, los gestos y las unidades vw/vh.
if(window.frameElement?.id==='nocturna-horizontal'){
 if(new URL(location.href).searchParams.has('editor'))await import('./editor.js')
 else{
  if(!document.getElementById('full'))await import('./pantalla.js')
  await import(new URL('./motor/inicio.js?v=ui11',document.baseURI).href)
 }
}else{
 const frame=document.createElement('iframe')
 frame.id='nocturna-horizontal'
 frame.name=frame.id
 frame.title=document.title
 frame.allowFullscreen=true
 const url=new URL(location.href)
 url.searchParams.set('horizontal','1')
 frame.src=url.href
 frame.style.cssText='position:fixed;top:0;left:0;transform-origin:top left;border:0;display:block'
 function fit(){
  const w=innerWidth,h=innerHeight
  frame.style.width=Math.max(w,h)+'px'
  frame.style.height=Math.min(w,h)+'px'
  frame.style.transform=w<h?'translateX('+w+'px) rotate(90deg)':'none'
 }
 function lock(){
  // Safari y algunos navegadores sin pantalla completa solo permiten el giro visual.
  try{screen.orientation?.lock?.('landscape').catch(()=>{})}catch{}
 }
 fit()
 document.body.replaceChildren(frame)
 frame.onload=()=>frame.focus()
 window.addEventListener('resize',fit)
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
  if(document.fullscreenElement||document.webkitFullscreenElement)lock()
  fit()
 })
 lock()
}
