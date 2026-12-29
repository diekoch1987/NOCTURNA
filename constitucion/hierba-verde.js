import * as T from 'three'
import {taller,dibujo} from './solid.js'
import {luces} from './noche.js'
import {vidrio} from './escaparate.js'
import {turno} from './envios.js'
import {veredaHierba} from './vereda-hierba.js'
import {botanica} from './plantas-hierba.js'

// Metros a partir del frente del lote. La misma huella alimenta las colisiones.
export const jardineras=[
 {u:-4.02,z:.51,w:.81,d:.81},
 {u:-2.38,z:.4,w:2.47,d:.67},
 {u:3.07,z:.4,w:2.1,d:.67}
]
const color=c=>new T.MeshBasicMaterial({color:c})
const tinta=color(0x0d1017),hierro=color(0x23252b),cobre=color(0x70422b),bronce=color(0xb67b46)
const nogal=color(0x48251b),madera=color(0x8d4b26),fondo=color(0x291b19)
const crema=color(0xffedc7),menta=color(0x86ffda),acero=color(0x435050)
const jade=color(0x153432),luz=color(0xffdf88)
const X=u=>(u-836)*12.5/1672,Y=v=>(941-v)*8/941

export async function hierbaVerde({g,w}){
 const loader=new T.TextureLoader()
 const [muro,atlas]=await Promise.all([
  new URL('../recursos/carteles/hierba-verde.webp',import.meta.url),
  new URL('../recursos/carteles/hierba-detalles.webp',import.meta.url)
 ].map(async url=>{
  const map=await loader.loadAsync(url.href)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,side:T.DoubleSide})
 }))
 const local=new T.Group()
 local.position.z=w/2;local.name='Farmacia Hierba Verde'
 g.add(local)
 const {foco,fin:iluminar}=luces(local)
 const {pon,b,fin}=taller(local)
 // Las coordenadas de cada pieza proceden del alzado frontal rectificado.
 function panel(mat,x,y,z,an,al,u,v,r,s,rot=0,lote=pon){
  const geo=new T.PlaneGeometry(an,al),uv=geo.attributes.uv
  const {width,height}=mat.map.image
  for(let i=0;i<4;i++)uv.setXY(i,(uv.getX(i)?r:u)/width,1-(uv.getY(i)?v:s)/height)
  lote(geo.rotateX(rot),mat,x,y,z)
 }
 function paño(u,v,r,s,z=.012){
  panel(muro,X((u+r)/2),Y((v+s)/2),z,X(r)-X(u),Y(v)-Y(s),u,v,r,s)
 }
 // Vaciado del frente. El hueco deja ver hasta 2,70 m del decorado.
 paño(0,0,313,544)
 paño(1483,0,1672,544)
 // Continuar las ventanas detrás de la baranda física sin repetir la reja pintada.
 paño(313,0,1483,176)
 panel(muro,X(898),Y(222),.012,X(1483)-X(313),Y(176)-Y(268),313,176,1483,113)
 paño(313,268,1483,544)
 paño(0,544,360,941)
 paño(1387,544,1672,941)
 paño(360,831,777,941)
 paño(1081,831,1387,941)
 paño(690,544,778,831,.054)
 paño(778,544,1081,572,.04)
 for(const [u,v,r,s] of [[8,310,66,917],[244,310,300,917],[4,242,309,307],[313,269,1484,296],[1457,173,1585,243]]){
  b(hierro,X((u+r)/2),Y((v+s)/2),.092,X(r)-X(u),Y(v)-Y(s),.18)
  paño(u,v,r,s,.188)
 }
 // Balcón corrido, repisa, cañerías y remates de bronce.
 b(hierro,.46,5.58,.36,8.75,.13,.75)
 paño(315,269,1481,296,.744)
 for(const h of [5.68,5.83,6.31,6.44])b(tinta,.46,h,.692,8.72,.037,.047)
 for(let i=0;i<=52;i++){
  const u=-3.89+i*.167
  b(tinta,u,6.04,.692,.023,.81,.034)
  if(i%2)pon(new T.TorusGeometry(.123,.013,4,12),tinta,u,6.06,.691)
 }
 for(const [x,r] of [[6.04,.054],[5.82,.025]]){
  pon(new T.CylinderGeometry(r,r,7.96,10),hierro,x,3.99,.078)
  for(let i=0;i<6;i++)b(bronce,x,.38+1.39*i,.08,r*2.38,.033,r*2.32)
 }
 for(const u of [349,690,778,1081,1155,1389])b(tinta,X(u),1.69,0,.064,3.43,.21)
 for(const u of [349,690,1081,1389])b(bronce,X(u)+.028,1.64,.109,.011,3.25,.012)
 for(const h of [3.41,3.37,4.2])b(hierro,.25,h,.037,7.86,.046,.165)
 b(tinta,.7,.05,.016,2.31,.1,.15)
 for(const x of [-.39,.075,.69,1.32,1.79]){
  b(hierro,x,1.62,-.015,.054,3.19,.1)
  b(bronce,x-.023,1.58,.037,.009,3.06,.012)
 }
 for(const x of [.63,.75])b(bronce,x,1.27,.089,.024,.48,.066)
 b(menta,.72,3.32,.072,.209,.03,.036)
 // Apoyo del dispensador y módulos sobresalientes alineados con su zona de uso.
 b(hierro,turno,2.01,.151,1.3,2.72,.3)
 paño(1407,541,1581,864,.308)
 for(const [u,v,r,s] of [[1425,560,1559,609],[1484,616,1565,715],[1416,724,1573,747],[1423,751,1495,831],[1499,751,1567,831]]){
  b(cobre,X((u+r)/2),Y((v+s)/2),.334,X(r)-X(u),Y(v)-Y(s),.057)
  paño(u,v,r,s,.365)
 }
 foco(5.13,2.31,.39,.98,1.27,0x15bbff,.43,0)
 foco(turno,3.51,.39,1.53,1.36,0xff9308,.45,0)
 // Laterales, techo y piso del espacio visible desde Lima.
 b(fondo,.28,1.72,-2.75,7.92,3.45,.079)
 b(nogal,.28,3.41,-1.36,7.96,.07,2.74)
 for(const x of [-3.605,4.16])b(fondo,x,1.72,-1.34,.085,3.42,2.73)
 for(let i=0;i<14;i++)for(let j=0;j<5;j++)
  b((i+j)%2?madera:bronce,-3.4+i*.57,.001,-.27-j*.55,.562,.032,.542)
 for(const x of [-2.33,.3,2.92]){
  // Los dos módulos tras el mostrador reciben luz fría.
  if(x===.3){
   const frio=atlas.clone()
   frio.color.setHex(0xabeeff)
   for(const u of [-.37,.93]){
    const inicio=u<0?637:936
    panel(frio,u,1.79,-2.69,1.3,2.06,inicio,919,inicio+301,1232)
    for(let i=0;i<4;i++)b(acero,u,.77+.511*i,-2.64,1.3,.028,.083)
    b(acero,u-.65,1.74,-2.64,.045,2.23,.082)
    b(menta,u,2.84,-2.62,1.24,.017,.08)
   }
   foco(.56,2.66,-2.59,3,2.19,0x52eeff,.34,0)
  }else panel(atlas,x,1.24,-2.69,2.6,2.41,635,920,1248,1232)
  b(tinta,x,3.31,-1.83,1.54,.063,.16)
  b(x===.3?menta:luz,x,3.26,-1.83,1.47,.043,.13)
 }
 // Cajonera de botica. Las filas, manijas, repisas y frascos están a distinta profundidad.
 b(nogal,-2.36,1.13,-1.55,2.4,2.26,.55)
 for(let i=0;i<3;i++){
  const y=1.56+i*.26
  panel(atlas,-2.36,y,-1.266,2.36,.255,762,767+(2-i)*45,1115,812+(2-i)*45)
  for(let k=0;k<5;k++)b(bronce,-3.3+k*.47,y,-1.228,.107,.038,.062)
 }
 b(madera,-2.36,2.24,-1.52,2.49,.072,.65)
 foco(.84,.025,-.66,2.47,2.7,0xffb546,.58)
 foco(-2.31,1.96,-1.17,3.03,1.96,0xff8f2d,.39,0)
 function frasco(x,y,z){
  const cuerpo=new T.CylinderGeometry(.087,.094,.204,12)
  const uv=cuerpo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(665+55*uv.getX(i))/1254,1-(680-42*uv.getY(i))/1254)
  pon(cuerpo.rotateY(Math.PI),atlas,x,y+.106,z)
  pon(new T.CylinderGeometry(.099,.099,.035,12),bronce,x,y+.232,z)
  pon(new T.SphereGeometry(.032,7,5),luz,x,y+.26,z)
 }
 for(let j=0;j<8;j++)frasco(-3.36+j*.282,2.28,-1.42)
 function estante(x,z,w,y,j){
  b(nogal,x,y,z,w,.38,.29)
  b(madera,x,y-.178,z+.032,w+.04,.055,.36)
  b(bronce,x,y-.154,z+.219,w,.013,.017)
  for(let k=0;k<5;k++){
   const u=x+w*(k-2)/5,t=.23+.045*Math.sin(k*4+j),v=(j+k)%3*72+931
   b(hierro,u,y-.147+t/2,z+.141,w*.187,t,.118)
   panel(atlas,u,y-.147+t/2,z+.202,w*.187,t,639+k*119,v,753+k*119,v+63)
  }
 }
 for(let j=0;j<4;j++)estante(3.22,-.97,1.85,1.02+j*.39,j)
 for(let j=0;j<5;j++)frasco(2.53+j*.34,2.39,-.91)
 for(let j=0;j<2;j++)estante(-2.36,-.55,2.36,1.01+j*.39,j+2)
 // Mostrador retranqueado y lector de recetas.
 b(acero,.9,.52,-1.86,3.03,1.03,.59)
 panel(muro,.9,.55,-1.55,3,.8,949,770,1073,832)
 b(hierro,.9,1.08,-1.85,3.13,.076,.69)
 b(menta,.9,1.045,-1.495,3.06,.027,.018)
 b(acero,1.13,1.32,-1.77,.24,.41,.22)
 b(crema,1.13,1.53,-1.74,.68,.26,.38)
 b(acero,1.13,1.52,-1.742,.697,.18,.265)
 panel(muro,1.13,1.53,-1.54,.68,.26,958,688,1049,716)
 for(const x of [-1.96,3.15]){
  pon(new T.CylinderGeometry(.014,.014,.41,6),tinta,x,3.17,-.52)
  pon(new T.CylinderGeometry(.078,.252,.139,20),hierro,x,2.91,-.52)
  pon(new T.CylinderGeometry(.251,.25,.022,20),bronce,x,2.833,-.52)
  pon(new T.SphereGeometry(.091,10,6),luz,x,2.824,-.52)
  foco(x,2.798,-.226,1.34,1.42,0xff960e,.77,0)
  foco(x,2.15,-.24,2.44,2.4,0xffad40,.29,0)
 }
 const cristal=vidrio()
 for(const [a,c,d,h] of [[360,690,.91,3.38],[778,1081,.07,3.2],[1081,1387,.91,3.38]]){
  b(cristal,X((a+c)/2),(d+h)/2,-.047,X(c)-X(a),h-d,.019)
 }
 fin()
 local.children.find(o=>o.material===cristal).name='Cristal Hierba Verde'
 rotulos(local,atlas,panel)
 botanica(local,jardineras,atlas,panel)
 iluminar()
 veredaHierba(local,atlas.map)
}

function rotulos(local,atlas,panel){
 const cartel=new T.Group()
 cartel.name='Marquesina Hierba Verde'
 local.add(cartel)
 const {b,pon,fin}=taller(cartel),{foco,fin:encender}=luces(cartel)
 const letras=dibujo(1536,252,(c,w)=>{
  function texto(s,y,tam,espacio,tono){
   c.font='600 '+tam+'px sans-serif';c.textAlign='center'
   const anchos=Array.from(s,l=>c.measureText(l).width)
   let inicio=(w-anchos.reduce((a,b)=>a+b,0)-espacio*(s.length-1))/2
   for(let i=0;i<s.length;i++){
    const x=inicio+anchos[i]/2
    inicio+=anchos[i]+espacio
    c.fillStyle='#061a19';c.fillText(s[i],x+4,y+6)
    c.shadowBlur=12;c.shadowColor='#24f292';c.fillStyle=tono;c.fillText(s[i],x,y)
    c.shadowBlur=0
   }
  }
  texto('FARMACIA',70,64,36,'#fff3d7')
  texto('HIERBA VERDE',217,151,19,'#c2ffd4')
  for(const u of [141,1144]){c.fillStyle='#7bffbd';c.fillRect(u,42,251,4)}
 })
 letras.transparent=true;letras.depthWrite=false
 pon(new T.PlaneGeometry(6.65,1.09),letras,.7,5.005,.15)
 // Emblema hexagonal con canto y dos ménsulas.
 const xy=[[315,6],[548,139],[548,429],[315,570],[79,429],[79,139]]
 const forma=new T.Shape(xy.map(([x,y])=>new T.Vector2((x-315)*.00266,(289-y)*.00253)))
 const placa=new T.ExtrudeGeometry(forma,{depth:.33,bevelSegments:1,bevelSize:.025,bevelThickness:.024})
 placa.setIndex(Array.from({length:placa.attributes.position.count},(_,i)=>i))
 pon(placa,jade,-3.54,4.75,.637)
 const escudo=new T.ShapeGeometry(forma),pos=escudo.attributes.position
 for(let i=0;i<pos.count;i++)escudo.attributes.uv.setXY(i,(315+pos.getX(i)/.00266)/1254,1-(289-pos.getY(i)/.00253)/1254)
 pon(escudo,atlas,-3.54,4.75,.994)
 for(const h of [4.47,5.03])b(tinta,-3.56,h,.36,.105,.083,.7)
 foco(-3.54,4.74,1.03,2.14,2.23,0x1eff96,.26,0)
 for(const [a,c] of [[-2.97,-1.35],[-1.35,2.32],[2.32,3.96]]){
  const x=(a+c)/2
  panel(atlas,x,4.156,.574,c-a,1.096,634,7,1245,308,-1.28,pon)
  b(jade,x,3.998,1.107,c-a,.088,.069)
  b(menta,x,4.028,1.145,c-a,.019,.011)
  for(const u of [a,c])b(tinta,u,4.15,.57,.046,.069,1.135,.29)
 }
 for(const x of [-1.35,2.32]){
  b(tinta,x,3.66,.58,.068,.079,1.29,-.56)
  b(bronce,x,3.68,.57,.075,.021,1.21,-.56)
 }
 fin();encender()
}
