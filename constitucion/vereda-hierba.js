import * as T from 'three'
import {espejo} from './escaparate.js'
import {taller,dibujo} from './solid.js'

function mosaico(){
 // Una baldosa por hexágono. Recortar el contorno del mosaico al lote de Lima.
 const xyz=[],uv=[],indices=[],luz=[]
 const h=2.90/9,r=h/Math.sqrt(3)
 function punto(x,z,u,v,k){
  xyz.push(Math.max(-6.25,Math.min(6.25,x)),.016,Math.max(0,Math.min(2.90,z)))
  uv.push(u/1254,1-v/1254)
  luz.push(k)
 }
 for(let i=-23;i<=23;i++)for(let j=0;j<=9;j++){
  const impar=Math.abs(i%2),x=1.5*i*r,z=(j+.5*impar)*h
  if(Math.abs(x)>6.25+r||z>2.9+h*.49)continue
  const n=xyz.length/3,u=189+87*impar+174*((i+j+30)%2),v=777-50*impar+100*((j+23+i)%4)
  const tono=.91+.12*Math.sin(43*i+j*21)
  punto(x,z,u,v,tono)
  for(let l=0;l<6;l++){
   const a=l*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
   punto(x+r*c,z+r*s,u+58*c,v+58*s,tono*.68)
   indices.push(n,n+1+(l+1)%6,n+1+l)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('tono',new T.Float32BufferAttribute(luz,1))
 return geo
}

function mojado(mapa){
 return new T.ShaderMaterial({
  uniforms:{mapa:{value:mapa},espejo:{value:null},lluvia:{value:1},fuerza:{value:0}},
  vertexShader:`
   attribute float tono;
   varying float albedo;
   varying vec2 st,p;
   varying vec4 clip;
   varying vec3 eye;
   void main(){
    st=uv;p=position.xz;albedo=tono;
    eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
    clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position=clip;
   }`,
  fragmentShader:`
   uniform sampler2D mapa,espejo;
   uniform float lluvia,fuerza;
   varying float albedo;
   varying vec2 st,p;
   varying vec4 clip;
   varying vec3 eye;
   float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1123,.1043,.0767));
    q+=dot(q,q.yzx+31.32);
    return fract((q.x+q.y)*q.z);
   }
   float ruido(vec2 p){
    vec2 a=floor(p),b=fract(p);
    b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
   }
   float halo(vec2 d,vec2 r){return exp(-dot(d/r,d/r));}
   void main(){
    vec3 v=normalize(eye);
    vec3 base=texture2D(mapa,st).rgb*albedo;
    float grano=ruido(p*88.);
    float agua=ruido(p*1.55)*.6+ruido(p*4.6)*.23+ruido(p*16.)*.13+.04*grano;
    float poza=smoothstep(.604,.636,agua);
    vec2 d=vec2(grano,ruido(p*vec2(9.,47.)))-.5;
    vec2 q=.5+.5*clip.xy/clip.w+d*vec2(.019,.093)*(1.-.91*poza);
    vec3 refl=texture2D(espejo,clamp(q,.002,.998),.3+1.3*(1.-poza)).rgb;
    float rasante=pow(1.-max(v.y,0.),2.);
    vec3 miel=vec3(1.,.46,.09),verde=vec3(.11,1.,.52);
    float entrada=halo(p-vec2(.72,0.),vec2(1.28,2.7));
    float luces=halo(p-vec2(-5.08,0.),vec2(.76,2.8))+halo(p-vec2(4.93,0.),vec2(.72,2.5));
    vec3 ambiente=vec3(.52,.53,.61)+miel*(.96*entrada+luces)+verde*.13;
    float mojado=lluvia*(.32+.34*agua+.32*poza);
    vec3 color=base*ambiente*(1.-mojado*.63)*(.79+.37*grano);
    vec2 a=p-v.xz/max(v.y,.12)*1.65+d*.13;
    float foco=halo(a-vec2(-5.1,0.),vec2(.25,3.))+halo(a-vec2(4.88,0.),vec2(.27,2.6));
    color+=fuerza*mojado*(.46+.54*rasante)*(refl*(.75+poza)+miel*(foco*1.75+.23*entrada));
    color*=1.-.77*halo(p-vec2(-2.85,.42),vec2(1.98,.57));
    color*=1.-.73*halo(p-vec2(3.1,.39),vec2(1.39,.53));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
}

export function veredaHierba(local,mapa){
 const piso=new T.Mesh(mosaico(),mojado(mapa))
 piso.name='Mosaico Hierba Verde'
 espejo(piso,local.children,new T.Vector3(0,0,2))
 local.add(piso)
 const {b,pon,fin}=taller(local)
 const grafito=new T.MeshBasicMaterial({color:0x252429}),hierro=new T.MeshBasicMaterial({color:0x524a44})
 b(grafito,1.03,.018,2.38,.6,.005,.83)
 for(let i=0;i<17;i++)b(hierro,1.03,.022,2.015+.045*i,.54,.004,.029)
 // Franja corta hasta el inicio de la senda peatonal de Garay.
 const senda=dibujo(1536,192,(c,w,h)=>{
  c.fillStyle='#1a4841';c.fillRect(0,0,w,h)
  c.fillStyle='#d3bd94';c.fillRect(0,0,w,6);c.fillRect(0,h-6,w,6)
  c.strokeStyle='#e5d6ad';c.lineWidth=5
  c.translate(1120,89)
  for(const x of [-55,55]){c.beginPath();c.arc(x,14,31,0,Math.PI*2);c.stroke()}
  c.beginPath()
  for(const [x,y] of [[-55,14],[-27,-27],[3,14],[-55,14],[-27,-27],[39,-27],[3,14],[39,-27],[55,14],[32,-44],[51,-44]])c.lineTo(x,y)
  c.moveTo(-22,-27);c.lineTo(-37,-38);c.lineTo(-51,-38);c.stroke()
  c.translate(-1120,-89)
  let semilla=3157
  const rnd=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
  for(let k=0;k<21000;k++){
   c.fillStyle=k%3?'#100f2280':'#aa9a823b'
   c.fillRect(rnd()*w,rnd()*h,1+k%5,1+k%3)
  }
 })
 pon(new T.PlaneGeometry(9.46,1.26).rotateX(-Math.PI/2),senda,-1.52,-.081,3.94)
 fin()
}
