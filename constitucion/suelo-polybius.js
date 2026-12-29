import * as T from 'three'
import {taller} from './solid.js'

// Coordenadas locales. Frente en z=7,5 y final del pasaje transitable en
// z=11,5. La calzada prolonga la imagen al ocultarse la manzana opuesta.
const asfalto=11.5
const tinta=color=>new T.MeshBasicMaterial({color})
function azar(){
 let semilla=7157
 return ()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
}

// El reflejo usa solo los lotes del local, sin volver a dibujar Constitución.
// Las copias comparten geometrías, materiales y texturas con el original.
function espejo(piso,frente){
 const escena=new T.Scene(),grupo=new T.Group(),pares=[]
 escena.background=new T.Color(0x172f4e)
 grupo.matrixAutoUpdate=false
 escena.add(grupo)
 for(const o of frente){
  const copia=o.clone()
  grupo.add(copia)
  const originales=[]
  o.traverse(h=>originales.push(h))
  let i=0
  copia.traverse(h=>pares.push([h,originales[i++]]))
 }
 const reflejar=new T.Matrix4().makeScale(1,-1,1).setPosition(0,.036,0)
 const destino=new T.WebGLRenderTarget(512,288,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const u=piso.material.uniforms,cam=new T.Vector3()
 u.espejo.value=destino.texture
 const centro=new T.Vector3(0,0,10)
 const anterior=new T.Matrix4(),actual=new T.Matrix4()
 piso.onBeforeRender=(renderer,scene,camera)=>{
  cam.setFromMatrixPosition(camera.matrixWorld)
  piso.worldToLocal(cam)
  u.fuerza.value=1-T.MathUtils.smoothstep(cam.distanceTo(centro),13,23)
  if(!u.fuerza.value||cam.y<.03){u.fuerza.value=0;return}
  // El decorado es estático. Al detener la cámara reutilizar el reflejo.
  if(!u.lluvia.value)return
  actual.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(piso.matrixWorld)
  if(actual.equals(anterior)&&pares.every(([a,b])=>a.visible===b.visible))return
  grupo.matrix.multiplyMatrices(piso.matrixWorld,reflejar)
  grupo.matrixWorldNeedsUpdate=true
  for(const [copia,original] of pares)copia.visible=original.visible
  const previo=renderer.getRenderTarget(),auto=renderer.info.autoReset
  try{
   renderer.info.autoReset=false
   renderer.setRenderTarget(destino)
   renderer.render(escena,camera)
   anterior.copy(actual)
  }finally{
   renderer.setRenderTarget(previo)
   renderer.info.autoReset=auto
  }
 }
 piso.material.addEventListener('dispose',()=>destino.dispose())
}

function pavimento(mapa){
 const rnd=azar(),datos=new Uint8Array(128*128*4)
 for(let i=0;i<datos.length;i++)datos[i]=rnd()*256
 const ruido=new T.DataTexture(datos,128,128)
 ruido.wrapS=ruido.wrapT=T.RepeatWrapping
 ruido.magFilter=T.LinearFilter
 ruido.minFilter=T.LinearMipmapLinearFilter
 ruido.generateMipmaps=ruido.needsUpdate=true
 const material=new T.ShaderMaterial({
  uniforms:{mapa:{value:mapa},ruido:{value:ruido},espejo:{value:null},fuerza:{value:0},lluvia:{value:1}},
  vertexShader:`
   varying vec3 local,vista;
   varying vec4 clip;
   void main(){
    local=position;
    vista=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
    clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position=clip;
   }`,
  fragmentShader:`
   varying vec3 local,vista;
   varying vec4 clip;
   uniform sampler2D mapa,ruido,espejo;
   uniform float fuerza,lluvia;
   float mancha(vec2 p,vec2 centro,vec2 radio){
    vec2 v=(p-centro)/radio;
    return exp(-dot(v,v));
   }
   void main(){
    vec2 p=local.xz;
    float calle=step(11.49,p.y);
    vec2 t=vec2((p.x+7.5)/4.,(p.y-7.5)/1.875);
    // Reflejar los bordes del atlas para evitar cortes y sangrado entre mitades.
    vec2 uv=1.-abs(mod(t,2.)-1.);
    uv=vec2(.002,.997-.5*calle)+uv*vec2(.996,-.494);
    vec2 escala=vec2(1.,.5);
    vec3 base=textureGrad(mapa,uv,dFdx(t)*escala,dFdy(t)*escala).rgb;
    vec2 celda=fract(t*vec2(8.,4.));
    vec2 junta=min(celda,1.-celda);
    float intersticio=(1.-smoothstep(.005,.026,min(junta.x,junta.y)))*(1.-calle);
    vec4 grano=texture2D(ruido,p*.39);
    vec4 ondula=texture2D(ruido,p*vec2(.046,.19));
    vec4 n=texture2D(ruido,.009*p);
    float gotas=.48*n.r+.24*texture2D(ruido,p*.025).g+.18*texture2D(ruido,p*.073).a+.1*grano.b;
    float filo=exp(-abs(p.y-11.62)*2.8);
    float agua=gotas+.16*filo+.068*calle;
    float charco=smoothstep(.542,.594,agua);
    float humedad=lluvia*clamp(.21+.72*agua+.34*charco,0.,1.);
    float rugoso=(1.-.87*charco)*(.62+.36*calle);
    vec2 delta=(ondula.rg-.5)*vec2(.033,.19)+(grano.xy-.5)*vec2(.018,.088);
    delta+=.021*(celda-.5)*(1.-calle);
    vec2 coord=.5+.5*clip.xy/clip.w+delta*rugoso;
    vec3 reflejo=texture2D(espejo,clamp(coord,.002,.998),.45+1.3*rugoso).rgb;
    vec3 V=normalize(vista);
    float brillo=.27+.65*pow(1.-max(V.y,0.),2.);
    float vetas=(.65+.72*grano.r)*(1.-intersticio*.87);
    vec3 naranja=vec3(1.,.34,.065),turquesa=vec3(.024,.72,1.);
    // Luz indirecta sobre el material, separada de la imagen especular.
    float entrada=mancha(p,vec2(.82,7.6),vec2(2.05,2.3));
    float farol=mancha(p,vec2(-6.65,7.7),vec2(.95,2.6));
    float vr=mancha(p,vec2(-3.65,7.8),vec2(2.65,1.6));
    vec3 ambiente=vec3(.29,.33,.5)+naranja*(entrada*1.9+farol*1.2)+turquesa*vr*.54;
    vec3 color=base*ambiente*(1.-.63*humedad)*(1.-intersticio*.68);
    color*=.75+.5*n.b;
    // Destellos largos del pórtico y de las bases de las butacas.
    vec2 r=p-vec2(V.x,V.z)*min(9.,1./max(.08,V.y));
    r.x+=delta.x*rugoso*17.;
    float halo=mancha(r,vec2(-.98,7.65),vec2(.27,2.6))+mancha(r,vec2(2.75,7.65),vec2(.27,2.6));
    float led=0.;
    for(int j=0;j<3;j++)led+=mancha(r,vec2(-5.69+1.09*float(j),7.1),vec2(.26,1.8));
    float acceso=mancha(r,vec2(.53,7.8),vec2(.88,2.28));
    vec3 luz=reflejo*(.64+.9*charco)+naranja*(halo*1.62+entrada*.27+acceso*.68+farol*.32)
             +turquesa*(1.18*led+vr*.07);
    luz*=1.+(1.-calle)*.46;
    luz*=1.-smoothstep(13.,15.5,p.y)*.8;
    color+=fuerza*humedad*vetas*brillo*luz;
    color*=1.-.68*mancha(p,vec2(-5.17,10.05),vec2(1.34,.38));
    color*=1.-.74*mancha(p,vec2(4.26,7.91),vec2(1.76,.52));
    color*=1.-.84*exp(-abs(p.y-11.51)*10.);
    color=mix(color,vec3(.012,.024,.052),smoothstep(12.,34.,length(vista)));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 material.addEventListener('dispose',()=>ruido.dispose())
 return material
}

// Baldosas con bisel y juntas hundidas. El paso libre y las colisiones se
// conservan a cota cero. La sombra del personaje se proyecta a 27 mm.
function losas(){
 const vertices=[],indices=[],rnd=azar()
 function rect(a,b,c,d,y){
  const i=vertices.length/3
  vertices.push(a,y,b,a,y,d,c,y,d,c,y,b)
  indices.push(i,i+1,i+2,i,i+2,i+3)
  return i
 }
 for(let j=0;j<8;j++)for(let k=0;k<30;k++){
  const x=k*.5-7.5,z=7.5+j*.46875,h=.018+rnd()*.003
  const i=rect(x+.01,z+.01,x+.49,z+.45875,h)
  vertices.push(x,.011,z,x,.011,z+.46875,x+.5,.011,z+.46875,x+.5,.011,z)
  for(let n=0;n<4;n++){
   const a=i+n,b=i+(n+1)%4
   indices.push(a,a+4,b+4,a,b+4,b)
  }
 }
 rect(-7.5,asfalto,7.5,15.45,.01)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setIndex(indices)
 return geo
}

function detallesUrbanos(grupo,map){
 const {pon,b,fin}=taller(grupo),rnd=azar()
 const detalle=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
 const tintaOscura=tinta(0x100f19),acero=tinta(0x49404a),filo=tinta(0x937154)
 function pieza(geo,x,y,z,u,v,w,h,tono){
  const {uv,normal}=geo.attributes,col=[]
  for(let i=0;i<uv.count;i++){
   uv.setXY(i,u+w*uv.getX(i),v+h*uv.getY(i))
   const luz=tono*(.44+.56*Math.max(0,normal.getY(i)))
   col.push(luz,luz*.94,luz*.94)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  pon(geo,detalle,x,y,z)
 }
 // Tramos irregulares con pintura descascarada y dos bocas de tormenta.
 b(tintaOscura,0,.009,11.375,15,.006,.25)
 for(let i=0;i<20;i++){
  const x=-7.125+i*.75
  if(i===6||i===16){
   for(let j=-5;j<=5;j++){
    b(acero,x+j*.063,.016,11.375,.031,.012,.22)
    b(filo,x+j*.063-.011,.022,11.375,.006,.002,.22)
   }
   for(const s of [-1,1])b(acero,x,.016,11.375+s*.114,.74,.015,.022)
  }else{
   const geo=new T.BoxGeometry(.74,.015,.244,5,1,2)
   const p=geo.attributes.position
   for(let j=0;j<p.count;j++){
    const a=p.getX(j),c=p.getZ(j)
    p.setY(j,p.getY(j)-.003*Math.abs(c/.122)-.002*Math.sin(21*a+13*c+i))
   }
   pieza(geo,x,.015,11.374,rnd()*.48,.015+rnd()*.25,.49,.155,.32+rnd()*.29)
  }
 }
 const x=3.48,z=10.32
 b(tintaOscura,x,.019,z,1.02,.005,1.02)
 b(acero,x,.02,z,.985,.005,.985)
 pieza(new T.BoxGeometry(.96,.009,.96),x,.020,z,.002,.502,.495,.496,1.02)
 for(const s of [-1,1])for(const t of [-1,1])
  pon(new T.CylinderGeometry(.032,.035,.006,8),acero,x+s*.427,.023,z+t*.427)
 // Diario doblado y papeles sueltos, con bordes levantados.
 for(const [x,z,a,w,h,u,v] of [[-.65,11.91,-.26,.57,.43,.503,.503],[-3.04,10.98,.43,.23,.16,.715,.58],[5.86,11.66,-.34,.32,.23,.55,.65],[-.02,12.09,.4,.18,.13,.63,.52]]){
  const hoja=new T.PlaneGeometry(w,h,8,4).rotateX(-Math.PI/2)
  const p=hoja.attributes.position
  for(let j=0;j<p.count;j++){
   const f=p.getX(j)/w,l=p.getZ(j)/h
   p.setY(j,.013*Math.abs(Math.sin(f*6))+.039*Math.pow(Math.abs(f+l),5)+rnd()*.004)
  }
  hoja.computeVertexNormals()
  const y=z>asfalto?.013:.022
  pon(new T.PlaneGeometry(w+.009,h+.01).rotateX(-Math.PI/2).rotateY(a),tintaOscura,x+.004,y,z+.003)
  pieza(hoja.rotateY(a),x,y+.002,z,u,v,w>.5?.493:.2,w>.5?.494:.16,.58)
 }
 // Hojas plegadas sobre la línea del desagüe y junto a las jardineras.
 const colores=[0x813414,0xc5781c,0x6e3716,0x9b511a,0xa68c2b].map(tinta)
 const sombra=tinta(0x24171e)
 for(let j=0;j<47;j++){
  const x=rnd()*14.6-7.3,z=j<32?11.53+rnd()**2*.84:7.74+rnd()*3.41
  if((x>2.94&&x<4&&z>9.8&&z<10.86)||(Math.abs(x+.65)<.4&&Math.abs(z-11.91)<.36))continue
  const alto=z>asfalto?.013:.023,a=6.28*rnd(),l=.07+.118*rnd(),w=l*(.32+.23*rnd())
  const hoja=new T.PlaneGeometry(w,l,2,4).rotateX(-Math.PI/2)
  const p=hoja.attributes.position
  for(let k=0;k<p.count;k++){
   const t=p.getZ(k)/l,f=p.getX(k)/w
   p.setXYZ(k,w*(f*(1.-Math.abs(t)*1.93)+.13*t),l*(t*t*.32+Math.abs(f)*.098),l*t)
  }
  hoja.rotateY(a)
  pon(hoja.clone().scale(1,.01,1),sombra,x+.008,alto,z+.006)
  const izq=hoja.index.array
  for(const lado of [0,1]){
   const trozo=hoja.clone()
   trozo.setIndex(Array.from(izq).filter((_,k)=>Math.floor(k/6)%2===lado))
   pon(trozo,colores[(j+lado*2)%5],x,alto+.002,z)
  }
 }
 fin()
}

export function sueloPolybius(club,frente,mapa,detalles){
 const grupo=new T.Group()
 grupo.name='Pasaje Polybius'
 club.add(grupo)
 const piso=new T.Mesh(losas(),pavimento(mapa))
 piso.name='Piso mojado'
 grupo.add(piso)
 espejo(piso,frente)
 detallesUrbanos(grupo,detalles)
}
