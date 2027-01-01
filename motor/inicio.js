if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('../sw.js',import.meta.url)).catch(console.warn)
try{
 if(new URL(location.href).searchParams.has('editor'))await import('./editor.js')
 else await import('../constitucion/barrio.js?v=ui13')
}catch(error){
 console.error(error)
 const aviso=document.getElementById('load')||document.getElementById('status')
 if(aviso)aviso.textContent='No se pudo cargar Constitución. Recargá la página para reintentar.'
}
