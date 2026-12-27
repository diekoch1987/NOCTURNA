import * as T from 'three'

// Una repetición ocupa "metros" en el mundo. Los detalles que cruzan un
// borde se vuelven a dibujar al otro lado para que el patrón sea continuo.
export const fichas={
 revoque:['#c8ac91',3.2,14], hormigon:['#928b93',3.6,16],
 ladrillo:['#472f38',2.4,13], azulejo:['#302935',1.6,6],
 metal:['#526370',2,8], asfalto:['#373645',4,22],
 baldosa:['#443f50',1.6,12], adoquin:['#373344',2.4,15]
}
const texturas=new Map()
export function textura(tipo){
 if(texturas.has(tipo))return texturas.get(tipo)
 const a=document.createElement('canvas'),N=512
 a.width=a.height=N
 const c=a.getContext('2d'),[base,metros,grano]=fichas[tipo]
 let seed=812+tipo.charCodeAt(0)
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function repeat(draw){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   c.save();c.translate(i*N,j*N);draw();c.restore()
  }
 }
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function stroke(points,color,size){
  c.beginPath();c.strokeStyle=color;c.lineWidth=size
  for(const [x,y] of points)c.lineTo(x,y)
  c.stroke()
 }
 rect(0,0,N,N,base)
 const layout={ladrillo:[8,20,2,'#a46554'],azulejo:[8,8,2,'#4f867c'],baldosa:[4,4,4,'#a19690'],adoquin:[10,16,4,'#777381']}[tipo]
 if(layout){
  const [nx,ny,g,color]=layout,w=N/nx,h=N/ny
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=w*i+(tipo==='ladrillo'||tipo==='adoquin'?j%2*w/2:0),y=h*j,v=rnd(),r=tipo==='adoquin'?6:2
   repeat(()=>{
    rect(x,y,w-g,h-g,color,r)
    rect(x,y,w-g,h-g,'rgba(34,18,42,'+v*.33+')',r)
    rect(x+2,y+1,w-g-5,1.8,'#ffdfb857')
    rect(x+1,y+h-g-3,w-g-2,3,'#1c102a55')
    if(tipo==='baldosa')for(let k=1;k<=2;k++){
     rect(x+k*41,y,3,124,'#473d48');rect(x,y+k*41,124,3,'#473d48')
     rect(x+k*41+3,y,1,124,'#f6d4ae');rect(x,y+k*41+3,124,1,'#f6d4ae')
    }
    if(tipo==='azulejo'){
     rect(x+3,y+3,3,h-12,'#b2ffe342')
     if(v>.6)stroke([[x+10,y+5],[x+41,y+5]],'#ffedd6aa',2)
    }
   })
  }
 }
 if(tipo==='hormigon'||tipo==='metal'){
  for(let x of [0,256]){
   rect(x,0,3,N,'#211f37aa');rect(x+3,0,2,N,'#f8e2c53a')
   for(let y of [25,487])for(let u of [x+20,x+236]){
    rect(u-4,y-4,9,10,'#eee7db70',5);rect(u-4,y-5,9,9,'#332634bb',5)
   }
  }
 }
 for(let j=0;j<(tipo==='asfalto'?45:110);j++){
  const x=rnd()*N,y=rnd()*N,w=1+rnd()**3*51,h=2+rnd()**3*84
  repeat(()=>rect(x,y,w,h,'#23172c0d',3))
 }
 // Descascarado irregular, juntas rotas y trazos de tinta.
 const count={revoque:110,metal:75,azulejo:9,hormigon:80,asfalto:12}[tipo]||32
 for(let i=0;i<count;i++){
  const x=rnd()*N,y=rnd()*N,r=1+rnd()**3*(tipo==='revoque'?26:10),p=[]
  for(let j=0;j<15;j++){
   const t=j*6.283/15,d=r*(.45+.6*rnd())
   p.push([x+d*Math.cos(t),y+d*Math.sin(t)*.65])
  }
  repeat(()=>{
   stroke(p,'#ffeace55',1.6);c.closePath();c.fillStyle=tipo==='metal'?'#9c573ce0':'#30172e45';c.fill()
  })
 }
 for(let i=0;i<(tipo==='asfalto'?6:3);i++){
  let x=N*rnd(),y=N*rnd(),p=[[x,y]]
  for(let k=0;k<9;k++){x+=rnd()*22-10;y+=rnd()*15;p.push([x,y])}
  repeat(()=>stroke(p,'#25192c99',1.3))
 }
 const img=c.getImageData(0,0,N,N),d=img.data
 for(let i=0;i<d.length;i+=4){
  const v=(rnd()-.5)*grano*2+(rnd()<.014?36:0)
  for(let k=0;k<3;k++)d[i+k]+=v
 }
 c.putImageData(img,0,0)
 const map=new T.CanvasTexture(a)
 map.name=tipo;map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 map.userData.metros=metros
 texturas.set(tipo,map)
 return map
}
export function biblioteca(){
 return Object.fromEntries(Object.keys(fichas).map(k=>[k,new T.MeshStandardMaterial({
  map:textura(k),roughnessMap:['metal','asfalto','baldosa'].includes(k)?textura(k):null,roughness:k==='metal'?.5:k==='azulejo'?.39:k==='asfalto'?.56:.93,
  metalness:k==='metal'?.35:0
 })]))
}

// Una sola imagen para vidrieras de Solid Pizza, el kiosco y las ventanas del hotel.
// Cada recorte conserva un margen interior para evitar que se filtre la textura contigua.
let atlas
export async function vidrieras(){
 atlas??=new T.TextureLoader().loadAsync(new URL('../recursos/carteles/vidrieras.webp',import.meta.url).href)
 const source=await atlas
 source.colorSpace=T.SRGBColorSpace
 source.anisotropy=4
 return (id,desde=0,hasta=1)=>{
  const map=source.clone()
  map.repeat.set(.49*(hasta-desde),.487)
  map.offset.set((id%2)*.5+.005+desde*.49,id<2?.507:.007)
  return new T.MeshBasicMaterial({map})
 }
}
