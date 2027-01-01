// Los modelos se conservan por URL. Usar un nombre nuevo al reemplazar un GLB.
const cacheName='nocturna-constitucion-1'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(['./','./?horizontal=1','constitucion/barrio.css','ui/interferencia.css?v=ui131','ui/interferencia.js?v=ui13','ui/respuestas.js','constitucion/noe.js','constitucion/vickyV2.js','ui/transiciones.js','ui/notificaciones.js','motor/memoria.js','motor/intervencion.js','ui/assets/nocturna-decision.png','ui/assets/portraits.webp','ui/assets/portraits-npcs.webp','ui/assets/display.woff','ui/assets/inter.woff','ui/assets/inter-bold.woff','constitucion/barrio.js?v=ui13','constitucion/camara.js','constitucion/mapa.js','constitucion/estero.js','constitucion/trazado.js','constitucion/plano.js','motor/horizontal.js?v=ui13','motor/inicio.js?v=ui13','motor/anteojos.js','motor/modelo-nocturna.js','recursos/personajes/anteojos-07.glb','constitucion/polybius.js','manifest.webmanifest','icon192.png','icon512.png'].map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await caches.delete('nocturna-06')
 // Retirar solo las copias locales de los dos modelos anteriores del combate.
 const cache=await caches.open(cacheName)
 for(const quality of ['lite','hd']){
  for(const file of ['BAD1.glb','BAD2.glb']){
   await cache.delete(new URL('recursos/personajes/'+quality+'/'+file,self.registration.scope).href)
  }
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const resource=/\/(recursos|vendor)\//.test(new URL(req.url).pathname)
 e.respondWith((async()=>{
  const c=await caches.open(cacheName)
  if(resource){const cached=await c.match(req);if(cached)return cached}
  try{
   const res=await fetch(req)
   if(res.ok&&res.status===200)try{await c.put(req,res.clone())}catch{}
   return res
  }catch(err){
   const cached=await c.match(req)
   if(cached)return cached
   throw err
  }
 })())
})
