import * as T from 'three'
import {lote,tinta,luz,acero,led,bronce} from './modulos.js'
import {luces} from './noche.js'
const pi=Math.PI
function arbol(m,x,y,z,semilla){
 const {tubo,hoja}=m
 const h=3.3+.65*Math.sin(semilla*92)
 tubo(0x4e3230,x,y+h/2,z,.38,h)
 for(let s of [-1,1])tubo(0x493333,x+s*.48,y+h-.13,z,.21,1.88,-s*.63)
 for(let i=0;i<10;i++){
  const a=i*2.4+semilla,r=1.69*Math.sqrt(i/10)
  const tono=semilla%3===0?[0x393250,0x553765,0x935698,0xb466a4]:[0x153c39,0x235444,0x46703f,0x839442]
  const u=x+r*Math.sin(a),v=z+r*Math.cos(a),b=y+h+1.82-r*.72+.2*Math.sin(a*3)
  hoja(tono[i%3],u,b,v,2.29,1.95,2.44,a)
  for(const s of [-1,1])hoja(tono[(i+1)%4],u+s*.61,b+.3,v+.56,.79,.61,1.04,a)
 }
}
// Los árboles de vereda comparten dos modelos. Se dibujan únicamente las
// instancias dentro de la cámara y se despeja el segmento hasta Nocturna.
function arboleda(root,ubicaciones){
 const grupos=[],matriz=new T.Matrix4(),frustum=new T.Frustum()
 const esfera=new T.Sphere(new T.Vector3(),3.6),rayo=new T.Ray(),p=new T.Vector3()
 for(const tipo of [0,1]){
  const arboles=ubicaciones.filter(([x,z])=>Number(Math.round(x+z)%3===0)===tipo)
  const m=lote(new T.Group(),'Árbol')
  arbol(m,0,0,0,tipo?3:1)
  const modelo=m.fin(),inst=new T.InstancedMesh(modelo.geometry,modelo.material,arboles.length)
  inst.name=tipo?'Jacarandás':'Arbolado urbano'
  inst.frustumCulled=false
  const copias=arboles.map(([x,z])=>new T.Matrix4().makeRotationY(x+z).setPosition(x,.06,z))
  copias.forEach((m,i)=>inst.setMatrixAt(i,m))
  root.add(inst);grupos.push([inst,copias])
 }
 return function actualizar(cam,actor){
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matriz.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  rayo.origin.copy(cam.position);rayo.direction.copy(actor);rayo.direction.y+=1.2
  rayo.direction.sub(rayo.origin)
  const largo=rayo.direction.length()
  rayo.direction.normalize()
  for(const [inst,copias] of grupos){
   let n=0
   for(const matriz of copias){
    const centro=esfera.center.setFromMatrixPosition(matriz);centro.y=3.6
    if(!frustum.intersectsSphere(esfera)||centro.distanceToSquared(cam.position)>58*58)continue
    rayo.closestPointToPoint(centro,p)
    if(p.distanceTo(rayo.origin)<largo&&p.distanceTo(centro)<2.11)continue
    inst.setMatrixAt(n++,matriz)
   }
   inst.count=n;inst.visible=n>0;inst.instanceMatrix.needsUpdate=true
  }
 }
}
export function plaza(root){
 const m=lote(root,'Plaza · canteros, jacarandás y diarios')
 const {b,eje,tubo,hoja,cartel}=m,{foco,fin}=luces(root)
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=34.5+s*14,z=20+t*6
  b(0x253c31,x,.41,z,18.98,.81,6.94)
  for(const j of [-1,0,1])arbol(m,x+j*6,.82,z+.5*Math.sin(j+s),j+s*t*2)
  for(let j=0;j<26;j++){
   const a=j*2.39
   hoja([0x395738,0x606633,0x446c50][j%3],x+Math.sin(a)*8.5,.99,z+Math.cos(a)*2.41,1.36,.98,1.2,a)
   hoja(j%2?0xf3a481:0xcd87df,x+Math.sin(a)*8.5,1.42,z+Math.cos(a)*2.41,.24,.23,.23)
  }
  for(const k of [-1,1]){
   const v=z-t*3.52,u=x+k*4.45
   for(let j=0;j<4;j++){
    b(0x85503a,u,.48,v+t*(.1-j*.14),2.76,.086,.13)
    b(0x865337,u,.66+j*.145,v+t*.14,2.76,.12,.087)
   }
   for(const q of [-1,1]){
    b(tinta,u+q,.32,v,.12,.59,.59)
    b(tinta,u+q,.75,v+t*.2,.07,.82,.081)
    b(tinta,u+q,.72,v,.11,.07,.61)
   }
   const a=x+k*8.64,d=z-t*3.04
   tubo(tinta,a,2.43,d,.16,4.8);tubo(bronce,a,1,d,.32,.21)
   tubo(tinta,a,.65,d,.43,1.3);tubo(luz,a,4.53,d,.46,.64)
   tubo(tinta,a,4.91,d,.82,.15);tubo(bronce,a,5.04,d,.49,.15)
   foco(a,.121,d,7.81,7.81,0xffa540,.61)
   for(const ang of [0,pi])foco(a,4.56,d+.27*Math.cos(ang),3.8,3.8,0xffb650,.72,ang)
  }
  for(const k of [-1,1]){
   b(0x70604e,x,.34,z+k*3.34,19,.66,.29)
   b(0xb4976c,x,.72,z+k*3.34,19,.11,.32)
   b(0x70604e,x+9.41*k,.37,z,.2,.72,7)
  }
 }
 // Puesto cerrado dentro del cantero. El eje central queda libre para Vicky.
 eje(16,11.94)
 b(0x293b40,0,1.58,0,3.91,3.16,2.41)
 for(let j=0;j<16;j++)b(0x535057,0,.77+j*.13,1.25,3.54,.111,.077)
 b(tinta,0,3.16,0,4.37,.21,2.86)
 cartel('DIARIOS Y REVISTAS',0,2.89,1.32,3.67,.49)
 cartel('FINAL RAT',-.83,1.69,1.31,1.24,.57,'#eee','#8c2532')
 m.fin();fin()
}
export function mobiliario(root,solids){
 const grupo=new T.Group();root.add(grupo)
 const m=lote(grupo,'Mobiliario de calle'),{eje,b,tubo,cartel,hoja,arco}=m
 const {foco,fin}=luces(grupo)
 function base(x,z,w,d,a=0){
  eje(x,z,a);solids.push({x,z,w,d})
 }
 for(const s of [-1,1])for(const v of [-54,-39,-26,-12,9,23,34,50,61]){
  if(s===1&&[-26,-12].includes(v))continue
  // Dejar libres las vistas de HAZUKI, Hotel Sur y la pantalla de TURNO.
  const x=s*5.43
  let z=v
  if(s===1&&v===-54)z=-57.6
  if(v===-39)z=s===1?-42.86:-41.6
  if(s===-1&&v===34)z=38
  if(s===-1&&v===9)z=8.4
  if(v===-39&&s===1){
   base(x,z,.49,.49,-pi/2)
   tubo(tinta,0,3.16,0,.175,6.32)
   for(const [h,d,a] of [[.17,.59,.34],[.55,.4,.55],[1.1,.25,.62],[5.82,.26,.16],[6.25,.26,.13]]){
    tubo(tinta,0,h,0,d,a);tubo(bronce,0,h+a/2,0,d+.02,.043)
   }
   arco(tinta,.77,6.22,0,.76,.095,.095,.37,pi,16)
   b(tinta,1.45,6.43,0,1.11,.145,.46,.08)
   b(bronce,1.45,6.34,0,1.13,.06,.49,.08)
   b(luz,1.45,6.29,0,1.04,.057,.41,.08)
   foco(x,.031,z+1.45,5,5.6,0xff984c,.53)
   foco(x+.18,6.23,z+1.45,2.6,2.33,0xff942f,.67,pi/2)
   continue
  }
  base(x,z,.32,.32)
  tubo(tinta,0,2.47,0,.13,4.94)
  tubo(acero,0,.73,0,.26,1.46)
  b(acero,-s*.44,5,0,1.21,.11,.11,.12*s)
  b(tinta,-s*.99,4.92,0,.66,.21,.39)
  b(luz,-s*.99,4.79,0,.55,.074,.31)
  foco(x,.031,z,6.23,8.51,0xff984c,.49)
  for(const a of [0,pi])foco(x-s*.99,4.82,z+.21*Math.cos(a),2.83,2.83,0xffab37,.59,a)
  if(v%2===0){
   b(acero,.17,3.13,0,.43,.21,.22,.26)
   b(tinta,.39,3.17,0,.12,.18,.19)
   b(led,.19,3.12,.12,.087,.039,.029)
  }
 }
 const puntos=[[-5.61,-29.5],[5.68,-45.8],[-5.61,20.9],[-5.65,47.94],[5.6,30],[5.6,46],[27,-5.61],[43,-5.6],[61,-5.6],[-109,-5.64],[-91,5.7],[-18,-5.64],[-40.5,-5.67],[14,5.7],[27,5.7],[51,5.7],[58,33]]
 for(const [x,z] of puntos){
  base(x,z,.88,.88)
  b(0x231d2a,0,.04,0,1.18,.065,1.18)
  for(let j=0;j<22;j++)hoja(j%2?0xd88935:0x837743,Math.sin(4*j)*1.22,.045,Math.cos(j)*1.52,.159,.024,.11)
 }
 for(const [x,z] of [[-5.42,-58],[5.53,18],[-5.5,32],[23,-5.43],[47,-5.51],[25,33.75]]){
  base(x,z,.59,.59)
  tubo(acero,0,.46,0,.59,.92);tubo(tinta,0,.99,0,.66,.18)
  tubo(bronce,0,.84,0,.62,.096)
 }
 for(const x of [19,48]){
  base(x,33.68,4.4,1.07,pi)
  for(const s of [-1,1])b(acero,s*2.05,1.34,-.34,.11,2.68,.11)
  b(tinta,0,2.64,0,4.38,.21,1.24)
  b(led,0,2.51,.31,3.88,.03,.05)
  b(acero,0,.34,0,2.9,.68,.52)
  cartel('CONSTITUCIÓN',0,2.24,-.31,3.42,.45)
  b(acero,1.67,1.58,-.29,.78,1.83,.14)
  cartel('COLECTIVOS',1.67,2.17,-.19,.74,.25)
  for(let j=0;j<6;j++)b(j?luz:led,1.67,1.95-j*.16,-.19,.47,.039,.021)
 }
 for(const x of [13,55]){
  base(x,42.74,3.7,.73)
  for(let j=-2;j<=2;j++){
   arco(acero,j*.76,.62,0,.28,.063,.063,0,pi,6)
   for(const s of [-1,1])b(acero,j*.76+s*.28,.31,0,.063,.62,.063)
  }
 }
 for(const x of [44,-25]){
  base(x,-30,1.27,2.4,pi/2)
  b(0x2e514c,0,.64,0,2.4,1.23,1.27)
  b(tinta,0,1.32,0,2.46,.14,1.34)
  cartel('RECICLABLES',0,.79,.65,1.21,.31)
 }
 m.fin();fin()
 return arboleda(grupo,puntos)
}
