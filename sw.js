// Los modelos se conservan por URL. Usar un nombre nuevo al reemplazar un GLB.
const cacheName='nocturna-06'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(['./','./?horizontal=1','motor/horizontal.js','motor/pantalla.js','motor/interfaz.css','motor/inicio.js','manifest.webmanifest','icon192.png','icon512.png'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 const obsolete=(await cache.keys()).filter(req=>
  /\/recursos\/personajes\/(hd|lite)\/nocturna(-v[23]|-urbana|-base)?\.glb$/.test(new URL(req.url).pathname))
 await Promise.all(obsolete.map(req=>cache.delete(req)))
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
