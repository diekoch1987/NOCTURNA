import * as T from 'three'

// Una sola pasada de geometría. El desenfoque usa media resolución por eje.
export function crearEnfoque(renderer){
 const full=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
 const half=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const size=new T.Vector2(),point=new T.Vector3()
 const uniforms={
  colorMap:{value:full.texture},depthMap:{value:full.depthTexture},softMap:{value:half.texture},
  pixel:{value:new T.Vector2()},clipPlanes:{value:new T.Vector2()},
  focus:{value:1},band:{value:1},strength:{value:new T.Vector2()}
 }
 const common=`
 varying vec2 coord;
 uniform sampler2D colorMap,depthMap,softMap;
 uniform vec2 pixel,clipPlanes,strength;
 uniform float focus,band;
 float distanceAt(vec2 p){
  float z=texture2D(depthMap,p).r;
  return clipPlanes.x*clipPlanes.y/mix(clipPlanes.y,clipPlanes.x,z);
 }
 float radiusAt(float z){
  float d=max(0.,abs(z-focus)-band*.5);
  return (z<focus?strength.x:strength.y)*smoothstep(0.,1.,d/max(.01,z)*3.);
 }`
 function pass(fragment){
  return new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:common+fragment})
 }
 const blur=pass(`
 void main(){
  float z=distanceAt(coord);
  float radius=radiusAt(z);
  vec3 sum=texture2D(colorMap,coord).rgb;
  float weight=1.;
  if(radius>.15){
   vec2 dir=vec2(1.,0.);
   for(int i=0;i<16;i++){
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    vec2 p=coord+pixel*dir*radius*sqrt((float(i)+.5)/16.);
    float other=distanceAt(p);
    // Evitar arrastrar una silueta cercana sobre el fondo.
    float w=smoothstep(.75,.96,other/z);
    sum+=texture2D(colorMap,p).rgb*w;
    weight+=w;
   }
  }
  gl_FragColor=vec4(sum/weight,1.);
 }`)
 const composite=pass(`
 void main(){
  float r=radiusAt(distanceAt(coord));
  vec3 sharp=texture2D(colorMap,coord).rgb;
  gl_FragColor=vec4(mix(sharp,texture2D(softMap,coord).rgb,smoothstep(.15,1.6,r)),1.);
  #include <colorspace_fragment>
 }`)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur)
 quad.frustumCulled=false
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 function depth(target,manual,cam,hero,vicky){
  if(target===0)return manual
  const pos=target===1?hero.position:vicky.actor.position
  point.copy(pos);point.y+=1.42
  return Math.max(cam.near,-point.applyMatrix4(cam.matrixWorldInverse).z)
 }
 let failed=false
 return function render(scene,cam,hero,vicky,c,t,dialogue){
  const gain=dialogue?t:1
  if(failed||!c?.enabled||!gain||!(c.nearBlur||c.farBlur))return renderer.render(scene,cam)
  renderer.getDrawingBufferSize(size)
  full.setSize(size.x,size.y)
  half.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
  cam.updateMatrixWorld()
  const u=uniforms
  u.clipPlanes.value.set(cam.near,cam.far)
  u.pixel.value.set(size.y/600/size.x,1/600)
  u.band.value=c.band
  u.strength.value.set(c.nearBlur*gain,c.farBlur*gain)
  const b=depth(c.target,c.distance,cam,hero,vicky)
  u.focus.value=dialogue?T.MathUtils.lerp(depth(c.start,c.startDistance,cam,hero,vicky),b,t):b
  try{
   renderer.setRenderTarget(full)
   renderer.render(scene,cam)
   renderer.setRenderTarget(half)
   quad.material=blur
   renderer.render(quad,camera)
   renderer.setRenderTarget(null)
   quad.material=composite
   renderer.render(quad,camera)
  }catch(error){
   failed=true
   console.warn('Se desactivó el enfoque',error)
   renderer.setRenderTarget(null)
   renderer.render(scene,cam)
  }
 }
}
