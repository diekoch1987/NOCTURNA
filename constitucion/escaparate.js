import * as T from 'three'
import {dibujo} from './solid.js'

// El reflejo usa solo los lotes del local, sin volver a dibujar Constitución.
// Las copias comparten geometrías, materiales y texturas con el original.
export function espejo(piso,frente,centro=new T.Vector3(0,0,10)){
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

// Calle virtual común a los paños. El rayo reflejado se calcula por
// fragmento en el espacio del local, incluso cuando gira el barrio en combate.
export function vidrio(){
 const {map}=dibujo(1024,512,(c,w,h)=>{
  c.fillStyle='#081d32';c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++){
   const x=i*128,y=35+(i*31%76)
   c.fillStyle=['#224363','#13455b','#182f46'][i%3];c.fillRect(x,y,128,h)
   for(let j=0;j<3;j++){
    const v=y+j*110
    c.fillStyle='#080d1b';c.fillRect(x,v,128,8)
    c.fillStyle='#566f84';c.fillRect(x,v+1,128,2)
    for(const u of [x+23,x+81]){
     c.fillStyle='#091629';c.fillRect(u-4,v+23,35,70)
     const encendida=(j+i+u)%5<2&&j<2
     c.fillStyle=encendida?'#ff9e21':'#224059'
     if(encendida){c.shadowColor='#ff771a';c.shadowBlur=14}
     c.fillRect(u,v+27,27,61);c.shadowBlur=0
     if(encendida){
      c.fillStyle='#ffcf56';c.fillRect(u+6,v+42,15,46)
      c.fillStyle='#0004';for(let k=0;k<6;k++)c.fillRect(u+k*5,v+27,2,61)
     }
     c.fillStyle='#101320';c.fillRect(u+12,v+27,3,61);c.fillRect(u,v+46,27,3)
     c.fillRect(x,v+76,128,3)
     for(let k=0;k<8;k++)c.fillRect(u-3+k*5,v+76,2,18)
    }
   }
  }
  c.strokeStyle='#030e19';c.lineWidth=3
  for(let i=0;i<4;i++){
   c.beginPath();c.moveTo(0,80+i*32);c.quadraticCurveTo(512,250-i*12,w,80+i*32);c.stroke()
  }
  for(const x of [160,664]){
   c.fillStyle='#030e19';c.fillRect(x-3,220,6,292)
   c.shadowBlur=26;c.shadowColor='#ff9d14';c.fillStyle='#ffedac'
   c.beginPath();c.moveTo(x-12,213);c.lineTo(x+12,213);c.lineTo(x+7,243);c.lineTo(x-7,243);c.fill();c.fill();c.shadowBlur=0
   c.fillStyle='#160f12';c.fillRect(x-15,209,30,5);c.fillRect(x-1,212,2,31);c.fillRect(x-9,242,18,4)
  }
 })
 map.wrapS=T.RepeatWrapping
 return new T.ShaderMaterial({
  uniforms:{calle:{value:map}},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec3 vista,local;
   void main(){
    local=position;
    vista=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-local;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
   }`,
  fragmentShader:`
   varying vec3 vista,local;
   uniform sampler2D calle;
   void main(){
    vec3 d=normalize(vista);
    vec2 punto=local.xy-5.*d.xy/max(.12,d.z);
    vec2 uv=punto/vec2(15.,8.)+vec2(.56,.12);
    vec3 luz=texture2D(calle,uv).rgb;
    float rasante=pow(1.-clamp(d.z,0.,1.),2.);
    float alto=smoothstep(2.22,3.55,local.y);
    float a=.12+.42*alto+.46*rasante;
    vec3 color=mix(vec3(.002,.022,.041),luz,.32+.63*alto);
    gl_FragColor=vec4(color,min(.89,a+.11*luz.r));
    #include <colorspace_fragment>
   }`
 })
}
