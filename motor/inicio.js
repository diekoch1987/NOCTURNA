const mensaje=document.querySelector('#mensaje')
async function iniciar(modo){
 if(document.body.dataset.quality)return
 document.body.dataset.quality=modo
 document.querySelectorAll('[data-modo]').forEach(b=>b.disabled=true)
 mensaje.textContent='Cargando a Nocturna…'
 try{
  await import('./juego.js')
 }catch(error){
  console.error(error)
  mensaje.textContent='Falló la carga. Revisá tu conexión y WebGL 2.'
  const boton=document.createElement('button')
  boton.textContent='Reintentar'
  boton.onclick=()=>location.reload()
  mensaje.after(boton)
 }
}
for(const b of document.querySelectorAll('[data-modo]'))b.onclick=()=>iniciar(b.dataset.modo)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
