import * as T from 'three'

// El Eco · Constitución. Coordenadas del andén en metros, avance hacia -Z.
// Giramos el escenario alrededor del reparto para respetar el espacio del director.
export async function crearAnden(S,R,quality){
 const lite=quality==='lite'
 const loader=new T.TextureLoader()
 const [clock,train,iron,clouds]=await Promise.all(['reloj','tren','hierro','nubes'].map(async name=>{
   const tex=await loader.loadAsync(new URL('../eco/'+name+'.webp',import.meta.url).href)
   tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=Math.min(lite?2:8,R.capabilities.getMaxAnisotropy())
   return tex
 }))
 const PI=Math.PI,tau=2*PI,{sin,cos}=Math
 const root=new T.Group();root.name='El Eco • Constitución'; S.add(root)
 root.rotation.y=T.MathUtils.degToRad(42.255)
 root.position.set(4,0,4.25)
 root.updateMatrixWorld(true)
 const local=new T.Matrix4().copy(root.matrixWorld).invert()
 const inverseRotation=root.quaternion.clone().invert()
 S.background=new T.Color(0xffefcc)
 S.fog=new T.FogExp2(0xffedcf,.019)
 const sol=new T.DirectionalLight(0xffe4c2,1.12)
 sol.position.set(13,34,20)
 S.add(sol,new T.HemisphereLight(0xd7e8ff,0xad8178,1.1))
 let seed=137
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const ink=0x101524,steel=0x293348,blue=0x254269,edge=0x546686,gold=0xcb8745,lit=0xffdd8c,cream=0xffedc7,red=0xe00012
 const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 const mats=new Map(),cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,10,7),plane=new T.PlaneGeometry()
 function mat(c){
   if(c.isMaterial)return c
   if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))
   return mats.get(c)
 }
 function add(p,geo,c,x,y,z,w=1,h=1,d=1){
   let o=new T.Mesh(geo,mat(c));p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
 }
 const box=(p,c,...a)=>add(p,cube,c,...a)
 const cyl=(p,c,x,y,z,r,h)=>add(p,pipe,c,x,y,z,r,h,r)
 const dot=(p,c,x,y,z,r)=>add(p,ball,c,x,y,z,r,r,r)
 const v=(a)=>new T.Vector3(...a)
 function bar(p,c,a,b,w,d=w){
   let t=v(b).sub(v(a)), m=v(a).add(v(b)).multiplyScalar(.5)
   let o=box(p,c,...m.toArray(),w,t.length(),d)
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),t.normalize());return o
 }
 function paint(w,h,fn,alpha=false){
   const el=document.createElement('canvas');el.width=w;el.height=h
   fn(el.getContext('2d'),w,h)
   const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:alpha ? .48 : 0})
 }
 // Compactar geometría fija por material. Las piezas flotantes conservan su propia transformación.
 const painted=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 function batch(g){
   g.updateWorldMatrix(true,true)
   const inverse=g.matrixWorld.clone().invert(), sets=new Map(),temp=new T.Vector3()
   g.traverse(o=>{
     if(!o.isMesh)return
     let m=o.material,k=m.map?m:painted
     if(!sets.has(k))sets.set(k,{pos:[],col:[],uv:[],idx:[]})
     let {pos,col,uv,idx}=sets.get(k),offset=pos.length/3
     let M=inverse.clone().multiply(o.matrixWorld),a=o.geometry.attributes, ix=o.geometry.index
     for(let j=0;j<a.position.count;j++){
       temp.fromBufferAttribute(a.position,j).applyMatrix4(M);pos.push(temp.x,temp.y,temp.z)
       if(k===painted){
         temp.fromBufferAttribute(a.normal,j).transformDirection(M)
         const f=.83+.17*temp.y+.095*temp.z+.06*temp.x
         col.push(m.color.r*f,m.color.g*f,m.color.b*f)
       }else uv.push(a.uv.getX(j),a.uv.getY(j))
     }
     for(let j=0;j<(ix?.count??a.position.count);j++)idx.push(offset+(ix?ix.getX(j):j))
   })
   g.clear()
   for(let [m,b] of sets){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
     if(b.col.length)geo.setAttribute('color',new T.Float32BufferAttribute(b.col,3))
     if(b.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
     geo.setIndex(b.idx);add(g,geo,m,0,0,0)
   }
   return g
 }
 const moving=[]
 function drift(g,amplitude,speed,spin=.02){
   moving.push({g,y:g.position.y,r:g.rotation.z,phase:rnd()*tau,amplitude,speed,spin})
   return g
 }
 const fixed=group(root)
 // Bordes laterales de los otros andenes, suspendidos al fondo.
 for(let [x,z,len] of [[-8,-14,45],[8,-31.5,8],[8,7,2]]){
  box(fixed,ink,x,-.26,z,1.48,.46,len)
  box(fixed,gold,x,-.12,z,1.5,.057,len)
  box(fixed,steel,x,-.06,z,1.56,.1,len)
 }
 // Rieles bajos bajo la formación detenida
 for(let i of [-1,1])box(fixed,steel,-5+i*1.15,-.94,8,.14,.18,30)
 for(let j=0;j<36;j++)box(fixed,ink,-5,-1.1,22-j*.8,3.1,.18,.23)

 const enamel=(map,alphaTest=0)=>new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest})
 const clockFace=enamel(clock,.5),side=enamel(train),friso=enamel(iron,.5)
 clouds.wrapS=T.MirroredRepeatWrapping
 function car(){
   let g=new T.Group()
   box(g,ink,0,0,0,2.75,2.68,14.05)
   for(let s of [-1,1]){
     for(let z of [-3.5,3.5]){
        const wall=add(g,plane,side,1.382*s,0,z,7,2.6);wall.rotation.y=s*PI/2
        for(let a of [-1,1]){
          for(let k=0;k<3;k++) {
           const center=z+a*(1.34+k*.885)
           box(g,ink,s*1.398,.465,center,.043,.027,.81)
           box(g,gold,s*1.419,.482,center,.01,.015,.805)
          }
          box(g,gold,s*1.425,.06,z+a*.73,.08,2.23,.037)
        }
        box(g,ink,s*1.395,1.15,z,.05,.06,1.63)
     }
     for(let [y,c] of [[1.33,ink],[1.42,edge],[-1.29,steel],[-1.41,ink]])box(g,c,1.36*s,y,0,.095,.08,14.1)
     for(let z of [-3.5,3.5]){
       for(let a of [-1,1])box(g,ink,s*1.42,0,z+a*.802,.1,2.67,.065)
       box(g,lit,s*1.46,-1.28,z,.2,.05,1.74)
     }
     for(let z of [-5.3,-4,4,5.3]){
       for(let [r,c,x] of [[.44,ink,1.16],[.34,edge,1.21],[.28,steel,1.24],[.145,gold,1.28]])cyl(g,c,x*s,-1.88,z,r,.09).rotation.z=PI/2
     }
     box(g,blue,0,0,7.04*s,2.65,2.52,.05)
     box(g,cream,0,-.55,7.09*s,2.7,.19,.04)
     box(g,ink,0,.03,s*7.16,.41,2.26,.034)
     box(g,steel,0,.03,s*7.19,.35,2.18,.038)
     box(g,lit,0,.28,s*7.213,.25,.9,.034)
     for(let j of [-1,1])box(g,gold,0,1.23*j,s*7.107,2.62,.035,.042)
     for(let u of [-1,1]){
       box(g,ink,u*.76,.25,s*7.11,.92,1.2,.05)
       box(g,lit,u*.76,.25,s*7.15,.79,1.02,.05)
       box(g,gold,u*.76,.5,s*7.19,.8,.055,.04)
       dot(g,ink,u*.97,-.9,s*7.11,.165)
       dot(g,lit,u*.97,-.9,s*7.16,.134)
       box(g,steel,u*.76,.07,s*7.19,.8,.041,.053)
       box(g,steel,u*.76,-1.38,s*7.15,.76,.2,.31)
       box(g,ink,u*.76,-1.5,s*7.15,.84,.14,.35)
     }
   }
   box(g,steel,0,1.46,0,2.6,.22,14)
   for(let i=-6;i<7;i++)box(g,ink,0,1.58,i,2.54,.05,.048)
   box(g,steel,0,-1.6,0,2.2,.42,13.7)
   for(let z of [-4.6,0,4.6]){
     box(g,edge,0,1.64,z,1.42,.23,1.56)
     box(g,ink,0,1.77,z,1.15,.05,1.31)
     box(g,ink,0,-1.83,z,1.92,.44,2.98)
   }
   return batch(g)
 }
 const wagon=car()
 function place(p,model,x,y,z,rx=0,ry=0,rz=0){
   let g=model.clone();p.add(g);g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YXZ');return g
 }
 place(root,wagon,-5.06,1.36,1)
 place(root,wagon,-5.06,1.36,15.2)
 drift(place(root,wagon,-6.7,5.95,-14.2,.46,-.44,-.07),.38,.48)
 drift(place(root,wagon,-8,13,-30,.37,.4,.12),.7,.31)
 drift(place(root,wagon,28.5,15.6,-16,-.28,-.54,.17),.56,.37)
 drift(place(root,wagon,8,8,22,.22,.74,-.08),.55,.4)
 // Una misma escala de hierro fundido para los fragmentos y las partes en pie.
 function pillar(g,x,z,h){
   cyl(g,ink,x,h/2,z,.132,h)
   for(let j=0;j<8;j++)cyl(g,j%2?steel:edge,x+.13*cos(j*PI/4),h/2,z+.13*sin(j*PI/4),.014,h*.96)
   box(g,ink,x,.35,z,.47,.7,.47)
   for(let b of [-1,1]){
    box(g,blue,x,.35,z+b*.24,.32,.48,.024);dot(g,gold,x,.41,z+b*.26,.043)
   }
   for(let [y,r,w,c] of [[.06,.38,.12,ink],[.15,.35,.035,gold],[.72,.32,.09,steel],[.79,.28,.04,gold],[.92,.21,.22,ink],[1.07,.19,.034,gold],[h-.49,.19,.09,ink],[h-.41,.22,.034,gold],[h-.18,.27,.21,steel],[h-.06,.32,.055,gold],[h,.37,.09,ink]])cyl(g,c,x,y,z,r,w)
 }
 function stationClock(p,x,y,z){
   let g=group(p,x,y,z)
   for(let [r,h,k] of [[1.064,.23,ink],[1.035,.27,gold],[1.01,.3,steel]])add(g,new T.CylinderGeometry(r,r,h,64),k,0,0,0).rotation.x=PI/2
   for(let s of [-1,1])add(g,plane,clockFace,0,0,s*.157,2.125,2.125)
   cyl(g,ink,0,1.13,0,.11,.28);dot(g,gold,0,1.32,0,.12)
   return g
 }
 pillar(fixed,-3.31,-3.8,5.65)
 stationClock(fixed,-2.18,3.94,-3.8).scale.setScalar(.86)
 box(fixed,ink,-2.38,5.08,-3.8,2.1,.15,.16)
 box(fixed,gold,-2.38,5.14,-3.71,2.1,.03,.04)
 for(let j=0;j<3;j++)add(fixed,new T.TorusGeometry(.23-j*.05,.033,6,16),ink,-2.98+j*.46,4.69+j*.09,-3.8)
 const glass=new T.MeshBasicMaterial({color:0x92b7d7,transparent:true,opacity:.21,side:T.DoubleSide,depthWrite:false})
 // Bóvedas modulares. Los arcos y sus celosías son geometría, también vistos desde arriba.
 function arch(a,b,len,n){
   let g=new T.Group(),r=8.1
   let pos=(t,z,e=0)=>[-(r+e)*cos(t),(r+e)*sin(t),z]
   for(let j=0;j<n;j++){
     let t=a+j*(b-a)/n,u=t+(b-a)/n
     for(let z of [-len/2,len/2]){
       bar(g,ink,pos(t,z),pos(u,z),.147)
       bar(g,ink,pos(t,z,-.47),pos(u,z,-.47),.105)
       bar(g,steel,pos(t,z,-.45),pos(u,z),.052)
       bar(g,steel,pos(t,z),pos(u,z,-.45),.052)
       bar(g,gold,pos(t,z+.083,-.04),pos(u,z+.083,-.04),.019)
     }
     bar(g,steel,pos(t,-len/2),pos(t,len/2),.067)
     if(j%2===0)bar(g,ink,pos(t,-len/2,-.04),pos(t,len/2,-.04),.076)
     for(let k=1;k<6;k++){
       let z=len*(k/6-.5);bar(g,edge,pos(t,z),pos(u,z),.036)
     }
     if(j<n-1 || rnd()>.5){
       let p=pos((t+u)/2,0)
       let panel=add(g,plane,glass,...p,(u-t)*r,len)
       panel.rotation.set(0,0,PI/2-(t+u)/2);panel.rotateX(PI/2)
     }
   }
   bar(g,ink,pos(b,-len/2),pos(b,len/2),.105)
   // Compactar el hierro, conservar la transparencia de los paños.
   const panes=g.children.filter(o=>o.material===glass)
   g.remove(...panes);batch(g)
   const panels=group(g)
   panels.add(...panes)
   batch(panels);panels.children[0].material=glass
   return g
 }
 // Piezas esmaltadas bajo las cerchas, abiertas al cielo.
 for(let z of [-5.25,-15.75,-26.25,-36.75]){
    add(fixed,plane,friso,-7.86,4.75,z,10.95,3.69).rotation.y=PI/2
    box(fixed,ink,-7.98,5.76,z,.22,.15,10.52)
 }
 const vault=arch(0,PI,7,36), wing=arch(.03,1.08,7,14), shard=arch(.98,1.84,5.4,12)
 for(let z of [7.1,0,-7,-14,-21,-28,-35]){
   pillar(fixed,-7.95,z,5.4)
   if(z>0||z<=-28)pillar(fixed,8,z,5.4)
   if(z<=-28)place(root,vault,0,5.4,z-3.5)
   else place(root,wing,0,5.4,z-3.5)
 }
 for(let [model,x,y,z,rx,ry,rz] of [
   [shard,-7.5,2.65,-17,.15,.1,.12],[wing,20,4.75,-19,-.25,-.48,.21],
   [shard,20,1,-27,.21,.21,-.38],[wing,-3,2.5,-34,.1,-.27,-.05],
   [shard,-2,4.5,1,.5,0,-.42],[wing,23,4,12,-.12,.28,-.18]
 ]){
   drift(place(root,model,x,y,z,rx,ry,rz),.34,.26+rnd()*.13,.035)
 }
 // Ferrocarril sobre las nubes: bogies por encima de los vagones.
 function track(p,x,y,z,ry,len){
   let g=group(p,x,y,z);g.rotation.y=ry
   for(let j of [-1,1]){
     box(g,ink,j*1.12,0,0,.135,.16,len)
     box(g,gold,j*1.12,-.06,0,.15,.03,len)
   }
   for(let i=-len/2;i<len/2;i+=.81)box(g,steel,0,.12,i,2.96,.11,.18)
   return g
 }
 const bridge=group(root,0,21.6,-31.5);bridge.rotation.set(.36,1.64,.04,"YXZ")
 batch(track(bridge,0,0,0,0,77))
 const express=group(bridge,0,-2.34,0)
 for(let i=-1;i<=1;i++)place(express,wagon,0,0,i*14.24,0,0,PI)
 for(let i=0;i<4;i++){
   let piece=track(group(root),14+i*2,2.4+i*1.05,-15-i*5,.45-i*.4,4.3)
   piece.rotation.x=.29+i*.09
   drift(batch(piece),.34,.3)
 }
 for(let [x,y,z,s] of [[-5.4,6,-20,.67],[11.8,4.9,-11,.66],[13,6,2,.53]]){
   let o=stationClock(group(root),x,y,z);o.scale.setScalar(s);o.rotation.y=-.47;o.rotation.z=-.25
   drift(batch(o),.34,.42,.105)
 }
 // Faroles y bancos de la estación
 for(let z of [-3,-11,-19,-27,-35,8]){
   let g=group(fixed,3.34,0,z===-3 ? -1.74 : z);g.scale.setScalar(.84)
   pillar(g,0,0,2.55)
   cyl(g,ink,0,2.92,0,.044,.84)
   cyl(g,lit,0,2.84,0,.18,.53)
   for(let k=0;k<5;k++)cyl(g,ink,.18*cos(tau*k/5),2.85,.18*sin(tau*k/5),.014,.58)
   cyl(g,gold,0,3.13,0,.25,.046)
   for(let u of [-1,1]){
     box(g,gold,0,.36,u*.26,.18,.031,.012)
     for(let a of [-1,1])box(g,gold,.127*a,.36,u*.26,.012,.36,.012)
     box(g,gold,0,.21,u*.26,.26,.017,.012)
     box(g,gold,0,.53,u*.26,.26,.017,.012)
   }
   add(g,new T.ConeGeometry(.285,.31,8),ink,0,3.28,0)
   dot(g,gold,0,3.49,0,.057)
   for(let [r,y,c] of [[.236,2.55,ink],[.212,2.59,gold],[.25,3.08,ink],[.154,3.325,gold],[.09,3.39,ink]])cyl(g,c,0,y,0,r,.035)
   for(let k=0;k<6;k++){
     const dx=cos(tau*k/6),dz=sin(tau*k/6)
     bar(g,gold,[.262*dx,3.162,.262*dz],[.015*dx,3.43,.015*dz],.018)
     bar(g,ink,[.166*dx,2.4,.166*dz],[.233*dx,2.55,.233*dz],.03)
   }
   if(z===-3||z===-19||z===8){
     let b=group(fixed,3.02,0,z+2.25)
     for(let sign of [-1,1]){
       for(let side of [-1,1])bar(b,ink,[.27*side,0,sign*.91],[.19*side,.48,sign*.91],.084)
       bar(b,ink,[.18,.27,.91*sign],[.37,1,.91*sign],.073)
       box(b,ink,0,.42,.91*sign,.7,.07,.085)
       add(b,new T.TorusGeometry(.18,.029,7,16),ink,-.055,.56,sign*.95)
     }
     for(let i=0;i<5;i++){
       box(b,ink,-.29+i*.13,.459,0,.126,.06,2.102)
       box(b,i%2?0xc57938:0x9d4d25,-.29+i*.13,.48,0,.119,.05,2.08)
       if(i<4){
        const x=.245+i*.031,y=.59+i*.115
        box(b,ink,x,y,0,.065,.116,2.11).rotation.z=-.22
        box(b,0xb66935,x-.022,y,0,.079,.095,2.071).rotation.z=-.22
        box(b,0xf6b35c,x-.05,y+.04,0,.021,.009,2.064)
        for(let s of [-1,1])dot(b,ink,x-.064,y,s*.92,.017)
       }
     }
   }
 }
 const board=paint(1024,210,(c,w,h)=>{
   c.fillStyle='#101829';c.fillRect(0,0,w,h)
   c.strokeStyle='#edbf78';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16)
   c.strokeStyle='#bc8543';c.lineWidth=2;c.strokeRect(18,18,w-36,h-36)
   c.fillStyle='#ffe2ae';c.font='bold 103px serif';c.textAlign='center'
   c.fillText('CONSTITUCIÓN',512,136)
   for(let x of [44,980])for(let y of [43,167]){c.beginPath();c.arc(x,y,6,0,tau);c.fill()}
 })
 let station=group(fixed,3.32,1.97,-7.6)
 station.rotation.y=-1.24
 box(station,ink,0,0,0,3.32,.715,.11)
 for(let i of [-1,1]){
   add(station,plane,board,0,0,i*.057,3.3,.68).rotation.y=i===1?0:PI
   cyl(station,ink,i*1.47,0,0,.049,1.08)
   dot(station,gold,i*1.47,.55,0,.067)
   cyl(station,ink,i*1.47,-1.24,0,.04,2.15)
 }
 const sign=paint(512,180,(c,w,h)=>{
   c.fillStyle='#fff0c7';c.fillRect(0,0,w,h);c.strokeStyle='#ac4930';c.lineWidth=7
   c.strokeRect(12,12,w-24,h-24);c.fillStyle='#9c3326';c.font='bold 47px serif'
   c.fillText('CONSTITUCIÓN',31,81);c.font='32px monospace';c.fillText('Nº 0047     •   SUR',41,139)
   for(let j=0;j<7;j++)c.fillRect(438+j*6,33,3,104)
 })
 const tickets=[]
 for(let i=0;i<43;i++){
   let x=(rnd()>.5?1:-1)*(1.15+rnd()*6)
   let o=add(root,plane,sign,x,.4+rnd()*6,3.55-rnd()*19,.27,.095)
   o.rotation.set(rnd(),rnd()*2,rnd()*2);tickets.push(o);drift(o,.23,.5+rnd(),.45)
 }
 for(let [x,y,z,r] of [[-6.52,3.38,-16,.48],[22.85,3.25,-32,.85],[-12,8,-35,1.58],[6,5,15,1.26]]){
    const punch=add(root,new T.CircleGeometry(r,64),new T.MeshBasicMaterial({color:red,fog:false,side:T.DoubleSide}),x,y,z)
    punch.userData.punch=true
 }
 batch(fixed)
 const time={value:0}
 const vert=`
 varying vec3 wp;
 varying vec4 clipPos;
 uniform mat4 local;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);clipPos=gl_Position;}`
 const noise=`
 uniform float t;
 varying vec3 wp;
 varying vec4 clipPos;
 uniform mat4 local;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);}
 float fb(vec2 p){return n(p)*.53+n(2.12*p)*.27+n(p*4.2)*.135+n(p*9.3)*.065;}
 `
 function shader(f,u={}){
   return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:time,local:{value:local},...u},vertexShader:vert,fragmentShader:noise+f+`
   #include <colorspace_fragment>
   }`})
 }
 const sky=add(root,new T.SphereGeometry(136,40,24),shader(`
 uniform sampler2D cielo;
 void main(){
  vec3 d=normalize(mat3(local)*(wp-cameraPosition));
  vec2 p=d.xy*vec2(3.,6.)+vec2(d.z*2.7,-d.z*2.);
  vec2 st=vec2(.66-atan(d.x,-d.z)*1.14+.022*sin(.09*t),max(0.,d.y*1.94));
  vec3 sky=texture2D(cielo,st).rgb;
  sky=mix(sky,vec3(1.,.94,.79),.09+.25*smoothstep(.5,.9,d.y));
  float r=length(d-normalize(vec3(.252,.31,-1.)));
  float disc=1.-smoothstep(.104,.1055,r);
  vec3 lunar=mix(vec3(.55,.002,.012),vec3(1.,.055,.016),fb(44.*d.xy)*.81+(d.y-.28)*1.6);
  sky+=vec3(.23,.028,.007)*exp(-17.*abs(r-.105));
  float cirrus=fb(p*vec2(1.,5.3)+vec2(t*.043,9.));
  sky=mix(sky,lunar,disc*(1.-.83*smoothstep(.59,.87,cirrus)));
  gl_FragColor=vec4(sky,1.);
 `,{cielo:{value:clouds}}),0,0,0)
 sky.renderOrder=100
 const ocean=add(root,plane,shader(`
 void main(){
  vec2 p=wp.xz*vec2(.14,.48);
  float a=fb(p+vec2(.04*t,.06*t)), b=fb(p*2.+a*3.+vec2(t*.09,0.));
  float ripple=smoothstep(.62,.66,b)+.27*smoothstep(.5,.53,b);
  vec3 sea=mix(vec3(.088,.004,.02),vec3(.38,.009,.025),a);
  sea+=vec3(.63,.04,.048)*ripple;
  gl_FragColor=vec4(mix(sea,vec3(1.,.79,.59),smoothstep(15.,93.,distance(wp,cameraPosition))),1.);
 `),0,-3.35,0,179,179)
 ocean.rotation.x=-PI/2
 // Reflejo plano en tiempo real; se deforma ligeramente en el agua sobre las baldosas.
 const mirror=new T.WebGLRenderTarget(800,450,{depthBuffer:true})
 const mirrorCam=new T.PerspectiveCamera(),size=new T.Vector2()
 const reflectMat=shader(`
 uniform sampler2D reflected;
 void main(){
   vec3 coords=(local*vec4(wp,1.)).xyz;
   vec2 q=coords.xz/.765;
   vec2 id=floor(q),uv=fract(q);
   vec2 edge=min(uv,1.-uv)/max(fwidth(q),vec2(.0001));
   float line=mix(smoothstep(.15,.9,min(edge.x,edge.y)),1.,smoothstep(5.,19.,abs(coords.z)));
   float film=n(coords.xz*vec2(4.,46.)+t*.22);
   vec2 st=clipPos.xy/clipPos.w*vec2(-.5,.5)+.5;
   vec3 ref=texture2D(reflected,st+vec2(.002,.011)*(film-.5)+.0017*(hash(id)-.5)).rgb;
   vec3 col=vec3(.026,.036,.061)*(.65+hash(id)*.75)+ref*(.38+.29*film);
   col*=.78+.23*n(8.*coords.xz)+.08*hash(floor(coords.xz*235.));
   col=mix(vec3(.023,.014,.022),col,line);
   float j=hash(id);
   float wetAreas=smoothstep(.44,.56,n(coords.xz*vec2(1.2,3.8))+j*.2);
   col*=.65+.35*wetAreas;
   col+=vec3(.083,.052,.026)*pow(n(coords.xz*vec2(15.,300.)),7.);
   float ao=length(vec2(coords.x-3.02,(coords.z+.75)*.42));
   col*=.42+.58*smoothstep(.1,.75,ao);
   col+=vec3(.74,.29,.032)*exp(-2.1*(abs(coords.x+3.25)+max(0.,abs(coords.z+2.5)-.67)));
   col+=vec3(.22,.085,.02)*exp(-2.1*(abs(coords.x-3.2)+abs(coords.z+3.)));
   col*=.62+.38*smoothstep(.0,.8,coords.x+3.7);
   col+=vec3(.12,.066,.038)*(1.-smoothstep(0.,.84,edge.y))*film;
   float stripe=abs(coords.x+2.52);
   col+=vec3(1.,.002,.013)*(.55*exp(-stripe*12.)+1.-smoothstep(.019,.039,stripe));
   gl_FragColor=vec4(mix(col,vec3(1.,.84,.62),smoothstep(13.,57.,distance(wp,cameraPosition))),1.);
 `,{reflected:{value:mirror.texture}})
 const base=group(root)
 for(let j=0;j<6;j++){
   add(base,plane,friso,3.665,-1.14,7-j*9,9.36,3.55).rotation.y=PI/2
   box(base,ink,3.6,-.47,7-j*9,.15,.07,9.1)
 }
 // El borde roto conserva una franja continua de combate.
 for(let i=-48;i<16;i++){
    const z=i*.765+.3825, x=(i===1||i===2||i===-18||i===-17) ? .39:.02+rnd()*.07
    box(base,ink,-x/2,-.254,z,7.65-x,.46,.768)
    box(base,0xc79972,3.788-x,-.106,z,.104,.15,.744)
    if(i%5===0)box(base,steel,3.57-x,-.56,z,.24,.84,.22)
 }
 batch(base)
 const floor=add(root,plane,reflectMat,-.22,0,-12.24,7.18,48.96)
 floor.rotation.x=-PI/2
 // La pasada liviana sólo refleja el escenario, sin volver a animar las mallas.
 const layer=27
 if(lite)root.traverse(o=>o.layers.enable(layer))
 const dir=new T.Vector3()
 const lastView=new T.Matrix4(),lastProjection=new T.Matrix4()
 let lastTime=-Infinity
 function actualizar(t,cam){
   time.value=t
   for(let {g,y,r,phase,speed,amplitude,spin} of moving){
     g.position.y=y+amplitude*sin(t*speed+phase)
     g.rotation.z=r+spin*sin(t*speed*.8+phase)
   }
   for(let i=0;i<tickets.length;i++)tickets[i].rotation.y=i+t*(.3+(i%5)*.13)
   for(let o of root.children)if(o.userData.punch)o.quaternion.multiplyQuaternions(inverseRotation,cam.quaternion)
   express.position.z=((t*2.15+48)%126)-63
   R.getDrawingBufferSize(size)
   const ratio=lite ? .38 : .64
   const w=Math.max(1,Math.round(Math.min(size.x*ratio,lite?480:900)))
   const h=Math.max(1,Math.round(Math.min(size.y*ratio,lite?300:585)))
   cam.updateMatrixWorld()
   if(lite && w===mirror.width && h===mirror.height && t-lastTime<.08 &&
      cam.matrixWorld.equals(lastView) && cam.projectionMatrix.equals(lastProjection))return
   lastView.copy(cam.matrixWorld);lastProjection.copy(cam.projectionMatrix);lastTime=t
   mirror.setSize(w,h)
   mirrorCam.copy(cam,false)
   if(lite)mirrorCam.layers.set(layer)
   mirrorCam.position.y*=-1
   cam.getWorldDirection(dir);dir.y*=-1
   // Conservar el giro lateral de los planos personalizados y la proyección del desenfoque.
   mirrorCam.up.set(0,1,0).applyQuaternion(cam.quaternion)
   mirrorCam.up.y*=-1
   mirrorCam.lookAt(dir.add(mirrorCam.position))
   const old=R.getRenderTarget()
   base.visible=floor.visible=ocean.visible=false
   try {R.setRenderTarget(mirror);R.render(S,mirrorCam)}
   finally {R.setRenderTarget(old);base.visible=floor.visible=ocean.visible=true}
 }
 return {actualizar}
}
