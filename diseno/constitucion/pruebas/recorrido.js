const gl=renderer.getContext(),pixel=new Uint8Array(4)
const leer=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
window.controlQA={
 sitios:places.slice(1).map(b=>[b.i,b.x,b.z,b.w,b.d,b.h,b.angle,...b.spawn]),
 llegada:performance.now(),
 gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
 recorrer(id){
  if(id==='panorama'){
   jump(16);x=14;z=-14;yaw=-.7;pitch=.61
   // La cámara de dirección usa el mismo control de radio de exploración.
   const original=director.exterior
   director.exterior=(...args)=>({...original(...args),radius:3.11})
   frame();leer();director.exterior=original
   return renderer.domElement.toDataURL('image/jpeg',.93)
  }else if(typeof id==='number')jump(id)
  else{
   const [l,a,b,h,g,p,sala=0]=id
   if(l===0){
    const veh=fleet.find(o=>o.transito)
    for(let i=0;i<500&&Math.abs(veh.collider.x-g)>0.28;i++)avanzarGaray(fleet,.065,0,0,false)
    jump(2);x=a;z=b;y=h;yaw=p;pitch=.14;hero.rotation.y=yaw+Math.PI
   }else{
   jump(l);x=a;z=b;y=h;yaw=g;pitch=p;room=sala;hero.rotation.y=yaw+Math.PI}
  }
  frame();leer()
  return renderer.domElement.toDataURL('image/jpeg',.93)
 },
 medir(n){
  let tiempos=[]
  for(let i=0;i<n;i++){
   const inicio=performance.now()
   frame();leer()
   tiempos.push(Math.round(10*(performance.now()-inicio))/10)
  }
  const mats=new Set(),luces=[]
  scene.traverseVisible(o=>{if(o.material)mats.add(o.material);if(o.isLight)luces.push(o.type)})
  const info=renderer.info
  return {tiempos,mat:mats.size,luces,draw:info.render.calls,tri:info.render.triangles,...info.memory,heap:performance.memory?.usedJSHeapSize,bytes:performance.getEntriesByType('resource').reduce((s,o)=>s+o.encodedBodySize,0)}
 }
}
controlQA.probar=()=>{
 const fallos=[],pruebas=[]
 function test(ok,txt){(ok?pruebas:fallos).push(txt)}
 jump(8);frame()
 const talla=new T.Box3().setFromObject(hero,true).getSize(new T.Vector3()).toArray()
 for(let i=1;i<=18;i++){
  jump(i)
  test(height(x,z)!==null,'Llegada '+i)
 }
 function recorrer(desde,puntos,titulo){
  ;[x,z,y,room]=desde
  for(const [a,b,h] of puntos){
   const n=Math.ceil(Math.hypot(a-x,b-z)/.075),u=(a-x)/n,v=(b-z)/n
   for(let j=0;j<n;j++){
    const nivel=height(x+u,z+v)
    if(nivel===null){fallos.push(titulo+' '+[x,z,y].map(k=>k.toFixed(2)).join(','));return}
    x+=u;z+=v;y=nivel
   }
   if(Math.abs(y-h)>.1){fallos.push(titulo+' cota '+y);return}
  }
  pruebas.push(titulo)
 }
 // Los dos antiguos lotes centrales de Lima comparten la entrada de Shinra.
 for(const [a,b,i,u,v,giro] of [
  [-84.5,-34.5,18,-75.2,-34.5,pi/2],[-84.5,15.5,13,-75.5,15.5,pi/2],
  [-34.5,13.75,7,-34.5,7.2,pi-.45],
  [15.5,-34.5,1,6.2,-32.25,-pi/2],
  [-53.5,-15.5,3,-53.5,-6.2,0],[-34.5,-15.5,12,-34.5,-6.2,0],
  [-15.5,14.25,5,-6.2,14.25,pi/2],
  [-34.5,27.75,4,-6.2,34.5,pi/2],[-34.5,41.25,4,-6.2,34.5,pi/2]
 ]){
  $('plan').click()
  const r=map.getBoundingClientRect()
  map.dispatchEvent(new MouseEvent('click',{clientX:r.x+px(a)*r.width/map.width,clientY:r.y+py(b)*r.height/map.height}))
  test(!panel.open&&Math.hypot(x-u,z-v)<.01&&yaw===giro,'Plano '+i+' desde '+a+','+b)
  panel.close()
 }
 recorrer([-44,6.7,0,0],[[-44,20,0],[-25,20,0],[-25,5.55,0],[-44,5.55,0],[-44,6.7,0]],'Vuelta al club por ambos callejones y el fondo')
 test(height(-46,21)===null&&height(-23,21)===null,'Rejas junto al paso de servicio')
 test(height(-29.33,6.52)===null&&height(-38.77,8.61)===null,'Bicicleta y jardineras de Polybius')
 test(height(-76.36,-30.3)===null&&height(-84.2,11)===null,'Exhibidor de Hazuki y tienda de COLE')
 test(height(-135,0)===null&&height(-133,0)===0,'Límite oeste')
 recorrer([-34.5,7.2,0,0],[[-34.5,-6.2,0]],'De Polybius a Belmont cruzando Garay')
 recorrer([-75.2,-34.5,0,0],[[-70,-34.5,0],[-70,15.5,0],[-75.5,15.5,0]],'De Hazuki a COLE por Santiago del Estero')
 recorrer([-132,1,0,0],[[-94,1,0],[-69,1,0],[-46,1,0]],'Garay al oeste y cruce de Santiago del Estero')
 test(height(-34.5,34.5)===null,'Shinra sin pasillo intermedio')
 test(alAlcance(places[5].terminal,...places[5].spawn),'Terminal en la nueva farmacia')
 const turno=places[5].terminal
 recorrer([...places[5].spawn,0,0],[[-6.2,turno.z,0],[-7.05,turno.z,0]],'De la puerta de Hierba Verde a TURNO')
 test(alAlcance(turno,-7.05,turno.z)&&height(turno.x,turno.z)===null&&!alAlcance(turno,-4,turno.z),'Acceso a TURNO desde la vereda')
 test(height(-7.6,16.63)===null&&height(-7.6,11.18)===null&&height(-7.49,18.27)===null,'Limonero y jardineras de Hierba Verde')
 recorrer([-53.5,-6.2,0,0],[[-53.5,-4.6,0],[-34.5,-4.6,0],[-34.5,-6.2,0]],'Mega a Belmont por Garay')
 recorrer([22.6,-24,0,0],[[11,-24,4.8],[11,-21.55,4.8],[21.84,-21.55,8.4],[21.84,-16,8.4],[10,-16,8.4],[21.84,-16,8.4],[21.84,-21.55,8.4],[11,-21.55,4.8],[11,-24,4.8],[22.6,-24,0]],'Escaleras a terraza ida y vuelta')
 const ruta202=[[9.54,-32.25,0],[9.54,-36,0],[21.3,-36,alto],[21.3,-32.25,alto],[12,-32.25,alto],[12,-29.38,alto],[7.02,-29.38,alto]]
 recorrer([...ruta202[0],1],[...ruta202.slice(1),[7.02,-34.5,alto],...ruta202.toReversed()],'Recepción a balcón 202 ida y vuelta')
 room=1;y=alto
 test(height(6.42,-29.38)===null&&height(7.02,-27.26)===null,'Baranda frontal y curva de la 202')
 test(height(8.4,-29.38)===alto&&height(6.8,-29.38)===alto,'Paso libre desde la ventana al balcón')
 test(height(8.4,-28.1)===null&&height(8.4,-33.5)===null,'Paños fijos de la 202 y ventana vecina')
 x=7.02;z=-29.38;yaw=pi/2;pitch=.23;frame()
 test($('zone').textContent==='BALCÓN · 202'&&fondo.visible&&places[1].g.visible,'Balcón de la 202 con vista de Lima')
 x=10.7;frame()
 test($('zone').textContent==='HABITACIÓN 202'&&inside.visible,'Regreso al cuarto sin cambiar de escena')
 recorrer([-75.5,15.5,0,0],[[-70,15.5,0],[-70,-2,0],[-2.5,-2,0],[-2.5,-15.5,0]],'COLE a Silencio')
 recorrer([-2.5,-15.5,0,0],[[-1,-15.5,0],[-1,-26,0],[24.5,-26,0],[24.5,-24,0],[22.6,-24,0]],'Silencio al pasaje')
 recorrer([22.6,-24,0,0],[[24.5,-24,0],[24.5,-26,0],[6.2,-26,0],[6.2,-32.25,0]],'Pasaje al Hotel Sur')
 jump(1);frame()
 test($('zone').textContent==='HOTEL SUR'&&!$('use').hidden,'Entrada señalizada bajo la marquesina')
 for(const i of [1,2,15]){
  jump(i);frame();$('use').click()
  test(room===i&&height(x,z)!==null,'Entrada '+i)
  frame();$('use').click()
  if(i===1)test(Math.hypot(x-6.2,z+32.25)<.01,'Salida por la puerta de Lima')
  test(!room&&height(x,z)!==null,'Salida '+i)
 }
 jump(8);frame();$('use').click();test(!dialogo.hidden,'Vicky');mostrar(null)
 const auto=fleet.find(o=>o.transito)
 const a=auto.collider.x
 for(let i=0;i<50;i++)avanzarGaray(fleet,.06,a+7,1.17,true)
 test(auto.collider.x>a&&auto.collider.x<a+4.4&&auto.velocidad===0,'Cruce peatonal')
 jump(16);frame()
 hero.visible=false
 const linea=new T.Raycaster(new T.Vector3(10,10,-15.5),new T.Vector3(-21,-1.48,-4.8).normalize(),0,19)
 const cruces=[]
 scene.traverseVisible(o=>{if(o.isMesh&&o.material&&!o.material.transparent&&linea.intersectObject(o,false).length)cruces.push(o.name||o.type)})
 hero.visible=true
 test(!cruces.length,'Visual terraza a ventana')
 return {talla,pruebas,fallos,cruces}
}
