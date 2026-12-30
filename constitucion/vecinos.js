import {origen,puertaSur} from './sur-plano.js'
import {lote} from './modulos.js'
import {ink} from '../motor/tinta.js'
import * as T from 'three'
import {mergeGeometries} from '../vendor/utils/BufferGeometryUtils.js'

// Nombre, abrigo, pelo, altura, detalle de vestuario.
const seco=['Cabo Ledesma · Seco',0x384974,0x252233,1.8,'policia']
const fichas=[null,
 ['Doña Marta',0x83453c,0xb6ada2,1.65,'rodete'],
 ['La Rusa',0x872d37,0xd6d4d8,1.8,'delantal'],
 ['Cajita',0xdc5c31,0x281923,1.61,'gorra'],
 ['La Tana Cid',0x874274,0x251921,1.77,'largo'],
 ['Lic. Claire',0xd6dcca,0x59362e,1.69,'cruz'],
 ['La Rubia',0x8c284b,0xe6b665,1.73,'largo'],
 ['Nati Zero',0x443775,0x56c7cb,1.65,'visor'],
 ['Vicky',0x927340,0x50222c,1.7,'gorro'],
 seco,['El Flaco Renzo',0xa22d38,0x2a1d1d,1.86,'camiseta'],
 ['Harrier',0x586747,0x764738,1.83,'barba'],
 ['Padre Julio',0x252233,0x90867d,1.79,'sotana'],
 ['El Loco Morales',0x315377,0x242033,1.75,'mecanico'],
 ['Zuhair',0x39303c,0x201a22,2.12,'seguridad'],seco]
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
ink(material,'patrulla')
function figura([nombre,ropa,pelo,h,tipo]){
 const piel=tipo==='noe'?0xc97e54:tipo==='seguridad'?0xb57254:0xe1a17c,botas=0x1b1925,pantalon=0x303142
 const partes=[],brazo=[]
 function pieza(geo,color,x,y,z,rz=0){
  geo.rotateZ(rz)
  const n=geo.attributes.normal,arr=new Float32Array(n.count*3),c=new T.Color(color)
  for(let i=0;i<n.count;i++){
   arr.set([c.r,c.g,c.b],3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(arr,3))
  partes.push(geo.translate(x,y,z))
 }
 const caja=(c,x,y,z,w,a,d,r)=>pieza(new T.BoxGeometry(w,a,d),c,x,y,z,r)
 const oval=(c,x,y,z,w,a,d)=>pieza(new T.SphereGeometry(1,10,8).scale(w,a,d),c,x,y,z)
 const sentada=tipo==='gorro'
 if(sentada){
  // Altura del asiento en el modelo. El torso conserva las proporciones de la ficha.
  for(let i=0;i<4;i++){
   caja(0x85503a,0,.45,.22-.14*i,1.85,.07,.125)
   caja(0x865337,0,.61+i*.14,-.21,1.85,.113,.065)
  }
  for(const lado of [-1,1]){
   caja(0x242130,lado*.73,.23,0,.09,.46,.49)
   caja(0x242130,lado*.73,.75,-.215,.07,.77,.07)
   caja(pantalon,lado*.133,.557,.186,.202,.173,.51)
   caja(pantalon,lado*.133,.313,.361,.18,.498,.175)
   caja(botas,lado*.133,.075,.42,.18,.15,.29)
  }
  // Guitarra apoyada sobre las piernas.
  const madera=0x844023,tapa=0xe89d50,puente=0x3f231d
  for(const [u,v,r] of [[-.19,.847,.218],[.048,.901,.168]]){
   oval(madera,u,v,.25,r,r,.111)
   oval(tapa,u,v,.32,r*.96,r*.96,.053)
  }
  oval(puente,-.036,.881,.373,.074,.074,.008)
  oval(0x1a1219,-.036,.881,.381,.057,.057,.006)
  caja(puente,.355,.96,.355,.58,.071,.041,.22)
  caja(madera,.71,1.04,.355,.148,.092,.048,.22)
  caja(puente,-.257,.834,.371,.031,.118,.018,.22)
  for(let i=-1;i<=1;i++)caja(0xffdcaa,.2,.934+i*.012,.392,.913,.004,.004,.22)
 }
 const torso=partes.length
 const fuerte=tipo==='seguridad',ancho=fuerte?.32:.223
 for(const s of [-1,1]){
  if(sentada){
   oval(ropa,s*.22,1.32,0,.103,.115,.126)
   oval(ropa,s*.26,1.17,.082,.099,.202,.128)
   if(s<0){
    caja(ropa,-.222,1.226,.309,.172,.145,.251,-.3)
    oval(piel,-.148,1.255,.427,.084,.066,.057)
   }else{
    caja(ropa,.325,1.135,.248,.155,.151,.262,.38)
    oval(piel,.406,1.273,.361,.06,.082,.077)
   }
   continue
  }
  caja(botas,s*.129,.075,.033,.164,.15,.298)
  pieza(new T.CylinderGeometry(.119,.08,.79,8),pantalon,s*.113,.5,0,s*.047)
  oval(ropa,s*ancho,1.32,0,.103,.115,.126)
  const inicioBrazo=partes.length
  caja(ropa,s*(ancho+.034),1.13,0,.14,.39,.174,s*.14)
  caja(ropa,s*(ancho+.038),.86,.056,.13,.25,.15,-s*.23)
  oval(piel,s*ancho,.712,.093,.059,.103,.075)
  if(tipo==='noe'&&s<0)brazo.push(...partes.splice(inicioBrazo))
 }
 pieza(new T.CylinderGeometry(ancho,.18,.53,8).scale(1,1,.78),ropa,0,1.134,0)
 caja(botas,0,.893,0,.39,.065,.29)
 oval(piel,0,1.435,0,.076,.11,.078)
 oval(piel,0,1.587,.012,.144,.176,.145)
 oval(pelo,0,1.694,-.021,.164,.109,.165)
 oval(pelo,0,1.604,-.077,.151,.15,.101)
 for(const s of [-1,1]){
  caja(botas,s*.061,1.604,.145,.041,.015,.016)
  if(['largo','delantal','visor','gorro'].includes(tipo))oval(pelo,s*.138,1.499,-.042,.045,.205,.11)
 }
 caja(0x753e3a,0,1.514,.151,.053,.009,.01)
 if(['policia','gorra','mecanico'].includes(tipo)){
  oval(ropa,0,1.74,0,.17,.088,.18);caja(ropa,0,1.699,.147,.29,.029,.21)
 }
 if(tipo==='gorro'){oval(0x418680,0,1.75,0,.179,.13,.179);oval(0xae493c,0,1.405,0,.218,.092,.217)}
 if(tipo==='rodete'){oval(pelo,0,1.79,-.073,.095,.11,.09);caja(0x63ecfa,-.145,1.59,0,.039,.091,.076)}
 if(tipo==='barba'||fuerte)oval(pelo,0,1.486,.064,.126,.093,.095)
 if(tipo==='visor'||fuerte||tipo==='rodete')caja(tipo==='visor'?0x82fbff:botas,0,1.606,.155,.268,.058,.026)
 if(tipo==='noe'){
  const oro=0xffc156
  for(const s of [-1,1]){
   for(let i=0;i<5;i++)oval(pelo,s*(.151+.025*Math.sin(i)),1.72-.065*i,-.035,.077,.081,.122)
   oval(oro,s*.14,1.531,.097,.016,.042,.015)
   caja(0xfbe4c8,s*.066,1.366,.163,.153,.018,.02,s*.38)
   caja(0x703832,s*.022,1.525,.155,.05,.011,.009,s*.3)
  }
  oval(oro,0,1.025,.17,.05,.05,.018)
  caja(0x643524,-.203,.803,.137,.176,.204,.097,-.12)
  oval(oro,-.203,.816,.187,.037,.037,.009)
 }
 if(tipo==='sotana'){
  pieza(new T.CylinderGeometry(.19,.29,.78,10),ropa,0,.57,0)
  caja(0xffffff,0,1.39,.161,.073,.054,.023)
 }
 if(tipo==='cruz'||tipo==='sotana'){
  const col=tipo==='cruz'?0x189064:0xffcc70
  caja(col,.076,1.23,.184,.025,.141,.02);caja(col,.076,1.25,.185,.098,.025,.02)
 }
 if(tipo==='delantal')caja(0xe8cfad,0,1,.181,.35,.64,.018)
 if(tipo==='camiseta')for(const s of [-1,1])caja(0xfaf1d5,s*.143,1.22,.16,.025,.33,.03)
 if(['policia','seguridad','mecanico'].includes(tipo)){
  caja(botas,0,1.186,.164,.368,.31,.08)
  caja(tipo==='mecanico'?0x60d5fc:0xffc25a,0,1.25,.208,.24,.04,.017)
 }
 if(sentada)for(const geo of partes.slice(torso))geo.translate(0,-.329,0)
 const mesh=new T.Mesh(mergeGeometries(partes),material)
 if(brazo.length){
  const manga=new T.Mesh(mergeGeometries(brazo),material)
  manga.position.set(-ancho,1.32,0)
  manga.geometry.translate(ancho,-1.32,0)
  mesh.add(manga)
 }
 for(const geo of [...partes,...brazo])geo.dispose()
 mesh.scale.setScalar(h/1.8);mesh.name=nombre
 return mesh
}
function etiqueta(nombre){
 const cv=document.createElement('canvas');cv.width=512;cv.height=96
 const c=cv.getContext('2d')
 c.fillStyle='#100f20ed';c.fillRect(0,0,512,96);c.fillStyle='#ff244d';c.fillRect(0,0,13,96)
 c.font='italic bold 46px sans-serif';c.textAlign='center';c.fillStyle='#fff4db';c.fillText(nombre,262,64,466)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const tag=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
 tag.scale.set(2.06,.386,1);return tag
}

export function vecinos(scene,places){
 const lista=places.slice(1).filter(p=>fichas[p.i]).map(p=>{
  const i=p.i,f=fichas[i],actor=figura(f),tag=etiqueta(f[0])
  let [x,z]=p.spawn,a=p.angle,y=0,room=0
  // Un costado del acceso para que la llegada desde el plano quede libre.
  x+=1.65*Math.cos(a)-.74*Math.sin(a)
  z-=1.65*Math.sin(a)+.74*Math.cos(a)
  if(i===1){room=1;x=p.x-origen+2.92;z=p.z+puertaSur+1.35;a=p.angle}
  if(i===2){room=2;x=p.x+5.64;z=p.z;a=-Math.PI/2}
  if(i===6){x=p.x+8.55;z=p.z-2.58}
  if(i===8){x=36.18;z=22.68;a=Math.PI+Math.atan2(1.32,.94);y=.09}
  if(i===10){x=p.x;z=p.z+7.27;y=.11;a=0}
  if(i===13){x=p.x+3.65;z=p.z-3.44}
  actor.position.set(x,y,z);actor.rotation.y=a;tag.position.set(x,y+f[3]+(i===8?0:.31),z)
  scene.add(actor,tag)
  return {actor,tag,x,z,a,room,i}
 })
 // El Padre Julio conserva su lugar al otro lado de la puerta.
 const [cx,cz]=places[12].spawn
 const noe={actor:figura(['Noe',0x982539,0x321d23,1.68,'noe']),tag:etiqueta('Noe'),
  x:cx-1.78,z:cz-.34,a:0,room:0,i:12}
 noe.actor.position.set(noe.x,0,noe.z)
 noe.tag.position.set(noe.x,2,noe.z)
 scene.add(noe.actor,noe.tag)
 lista.push(noe)
 const mesa=lote(scene,'Jornada solidaria'),mx=noe.x-1.12,mz=noe.z+.44
 mesa.eje(mx,mz)
 for(const u of [-.59,.59])for(const v of [-.24,.24])mesa.b(0x242333,u,.38,v,.06,.76,.06)
 mesa.b(0x854529,0,.78,0,1.38,.08,.66)
 mesa.b(0xb07b4c,-.34,.98,0,.58,.32,.53)
 for(let j=0;j<4;j++){
  mesa.b([0xa63b35,0xffc583,0x588686,0xd6c8bc][j],.32,.86+j*.08,0,.49,.078,.4)
  mesa.tubo(j%2?0xd07842:0x72807c,-.54+j*.13,1.16,.04,.113,.18)
 }
 mesa.cartel('DONACIONES',0,.688,.344,1.16,.22,'#fff4dd','#802034')
 const puesto=mesa.fin()
 function bloquea(x,z,y,room){
  if(!room&&y<1.6&&Math.abs(x-mx)<.94&&Math.abs(z-mz)<.59)return true
  return y<1.6&&lista.some(n=>{
   if(n.room!==room)return false
   const dx=x-n.x,dz=z-n.z
   if(n.i!==8)return dx*dx+dz*dz<.54**2
   const c=Math.cos(n.a),s=Math.sin(n.a)
   return Math.abs(dx*c-dz*s)<1.15&&Math.abs(dx*s+dz*c-.1)<.64
  })
 }
 function actualizar(x,z,y,room,time){
  puesto.visible=!room&&Math.hypot(x-mx,z-mz)<35
  for(const n of lista){
   const dx=x-n.x,dz=z-n.z,d2=dx*dx+dz*dz
   n.actor.visible=n.room===room&&d2<35*35&&(!room||y<1.7)
   n.tag.visible=n.actor.visible&&d2<(room?100:49)&&y<1.5
   if(!n.actor.visible||n.i===8)continue
   const giro=Math.atan2(dx,dz)-n.a
   n.actor.rotation.y=n.a+Math.sin(giro)*.64*Math.max(0,1-d2/25)
   if(n===noe){
    // Al acercarse Nocturna, Noe deja la ropa sobre la mesa y se da vuelta.
    const tarea=T.MathUtils.smoothstep(d2,5,12)
    n.actor.rotation.y=T.MathUtils.lerp(n.actor.rotation.y,-.77+.13*Math.sin(time*1.6),tarea)
    n.actor.children[0].rotation.x=-tarea*(1.37+.17*Math.cos(time*3.2))
   }
   n.actor.scale.y=n.actor.scale.x*(1+.004*Math.sin(time*1.9+n.i))
  }
 }
 return {lista,noe,bloquea,actualizar}
}
