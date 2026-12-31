// NOCTURNA • Efecto opcional en el sistema local del modelo.
// crearBrasa(THREE, escenaDelGLB) devuelve un controlador independiente.
export function crearBrasa(T, espada) {
 const grupo=new T.Group(); grupo.name="Fuego_Brasa"; espada.add(grupo)
 const geom=new T.BufferGeometry(),p=[],colors=[],faces=[],jobs=[]
 let seed=735
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const {sin,cos,PI,pow}=Math
 function cinta(x,h,w,phase,tilt,side,kind) {
   const base=p.length/3, n=kind===2?4:13
   const C=kind===0?[[1,0,0],[1,.056,.016],[1,.20,.105],[1,.045,.014],[1,0,0]]:kind===1?[[1,0,0],[1,.025,.004],[1,.072,.028],[1,.024,.002],[1,0,0]]:[[1,.005,.002],[1,.043,.005],[1,.11,.04],[1,.03,.003],[1,.005,.002]]
   for(let j=0;j<=n;j++)for(let k=0;k<5;k++){
    const q=j/n
    p.push(0,0,0)
    colors.push(...C[k],(k===0||k===4?0:k===2?.94:.76)*(1-q**4))
    const b=base+5*j+k
    if(j<n&&k<4) faces.push(b,b+1,b+5,b+1,b+6,b+5)
   }
   jobs.push({x,h,w,phase,tilt,side,kind,base,n})
 }
 for(const [x,h] of [[-449,19],[-403,30],[-353,13],[-291,28],[-223,46],[-187,20],[-89,25],[-8,37],[38,14],[94,12]]){
  const r=rand()*6.28
  cinta(x,h,h*.43,r,1.24,.4,0)
  cinta(x-6,h*.73,h*.27,r+1.2,1.55,2.24,1)
  cinta(x+3,h*.56,h*.34,r-1.2,.95,-1.63,1)
 }
 for(let i=0;i<29;i++)cinta(-455+rand()*532,2+rand()*4,rand()*.7+.96,rand()*14,1.3,rand()*5,2)
 const pos=new T.Float32BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
 geom.setAttribute('position',pos);geom.setAttribute('color',new T.Float32BufferAttribute(colors,4));geom.setIndex(faces)
 // La mezcla alfa mantiene el rojo visible delante del cielo claro del andén.
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;mesh.renderOrder=5;grupo.add(mesh)
 let anterior=-1
 function actualizar(t){
  if(t===anterior||!grupo.visible)return
  anterior=t
  for(const {x,h,w,phase,tilt,side,kind,base,n} of jobs){
   const a=t*4.8+phase, c=t*2.7+phase*6, life=(t*.79+phase)%1,sc=kind===2?sin(PI*life):.86+.16*sin(a)+.14*sin(c)
   const dx=x+(kind===2?life*48:2*sin(a))
   const y=63+.000133*((dx+45)**2-265**2)+12+(kind===2?8+life*45:0)
   for(let j=0;j<=n;j++){
    const v=j/n,l=h*sc*v,F=sin(v*10.3-a)
    const X=dx+l*tilt+(kind===2?0:h*v*.24*F),Y=y+l+(kind===2?0:2*v*cos(a+v*7)),Z=kind===2?sin(phase)*11:side*1.4+v*h*.21*sin(4*v-c)
    const r=w*sc*(kind===2?sin(PI*v):pow(1-v,.72)*(.83+.3*F+.13*sin(v*21-c)))
    const dy=cos(side)*r*.5,dz=sin(side)*r*.5
    for(let k=0;k<5;k++){
      const u=k-2
      pos.setXYZ(base+j*5+k,(X+u*dy)/1000,(Y-.54*u*dy)/1000,(Z+u*dz)/1000)
    }
   }
  }
  pos.needsUpdate=true
 }
 actualizar(0)
 return {grupo,actualizar,liberar(){grupo.removeFromParent();geom.dispose();mat.dispose()}}
}
