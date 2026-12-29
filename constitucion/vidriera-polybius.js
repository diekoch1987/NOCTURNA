import * as T from 'three'
import {taller,dibujo} from './solid.js'

// Decorado de 2,50 m de profundidad, independiente de la futura sala jugable.
export function vidriera(club,foco){
 const sala=new T.Group()
 sala.name='Vidriera Polybius'
 club.add(sala)
 const {pon,b,fin}=taller(sala)
 const tinta=c=>new T.MeshBasicMaterial({color:c})
 const negro=tinta(0x05090e),perfil=tinta(0x141e29),acero=tinta(0x50606a)
 const cuero=tinta(0x39424a),acabado=tapizado()
 const ribete=tinta(0xe77922),ambar=tinta(0xffce66),cian=tinta(0x24faff),azul=tinta(0x086777)
 const pared=tinta(0x0c1e27)
 function cojin(mat,x,y,z,w,h,d,r,rot=0){
  // Distribuir las divisiones sobre el radio del canto. Los planos conservan
  // sus normales y los bordes reciben los brillos de los tubos del techo.
  const geo=new T.BoxGeometry(w,h,d,3,3,3),p=geo.attributes.position
  const mitad=new T.Vector3(w,h,d).multiplyScalar(.5).addScalar(-r)
  const v=new T.Vector3(),centro=new T.Vector3(),colores=[]
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i)
   for(const eje of ['x','y','z']){
    const signo=Math.sign(v[eje])
    centro[eje]=signo*mitad[eje]
    v[eje]=signo*(Math.abs(v[eje])>mitad[eje]+.8*r ? 1 : .1)
   }
   v.normalize()
   geo.attributes.normal.setXYZ(i,v.x,v.y,v.z)
   v.multiplyScalar(r).add(centro)
   p.setXYZ(i,v.x,v.y,v.z)
   colores.push(...mat.color.toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  pon(geo.rotateX(rot),acabado,x,y,z)
 }
 const fondo=dibujo(1024,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  for(const [t,k] of [[0,'#050e14'],[.24,'#11404b'],[.42,'#102b34'],[1,'#060d14']])grad.addColorStop(t,k)
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.textAlign='center';c.font='900 55px sans-serif'
  for(let i=0;i<4;i++){
   const u=i*222
   c.fillStyle='#050d13';c.fillRect(u,0,9,h)
   c.fillStyle='#b4c6bb';c.fillText('0'+(i+1),u+64,224)
   c.beginPath();c.moveTo(u+20,105);c.lineTo(u+176,105);c.arcTo(u+204,105,u+204,138,21);c.lineTo(u+204,461)
   c.lineWidth=14;c.strokeStyle='#07151a';c.stroke()
   c.lineWidth=3;c.shadowBlur=14;c.shadowColor=c.strokeStyle='#00f5ff';c.stroke();c.shadowBlur=0
   for(let j=0;j<7;j++){c.fillStyle='#37535c';c.fillRect(u+2,j*76+12,4,4)}
  }
 })
 pon(new T.PlaneGeometry(5.2,2.97),fondo,-3.7,2.15,4.95)
 for(const x of [-6.31,-1.115])b(pared,x,2.2,6.19,.08,2.96,2.56)
 b(negro,-3.71,3.62,6.21,5.2,.09,2.57)
 b(perfil,-3.71,.68,6.17,5.2,.08,2.51)
 for(let j=0;j<=10;j++)b(negro,-6.26+j*.51,.72,6.2,.012,.01,2.5)
 for(let j=0;j<=5;j++)b(negro,-3.7,.72,4.95+j*.49,5.15,.01,.012)
 for(const z of [5.19,6.22,7.15]){
  b(perfil,-3.7,3.48,z,5.19,.19,.15)
  b(acero,-3.7,3.52,z+.08,5.19,.012,.014)
  b(azul,-3.7,3.38,z,5.15,.012,.033)
 }
 for(let j=0;j<3;j++){
  const x=-5.69+j*1.09
  // Base, respaldo reclinado, reposapiés y costuras laterales.
  cojin(negro,x,.815,6.14,.96,.18,1.94,.07)
  cojin(perfil,x,1,6.21,.82,.26,1.67,.09)
  for(const s of [-1,1]){
   b(cian,x+s*.483,.83,6.17,.018,.045,1.56)
   cojin(negro,x+s*.426,1.23,6.05,.123,.44,.73,.048)
   cojin(azul,x+s*.426,1.46,6.05,.115,.035,.67,.016)
  }
  b(azul,x,.875,7.115,.72,.073,.01)
  b(cian,x,.88,7.126,.65,.026,.01)
  foco(x,.91,7.15,1.1,.38,0x00dfff,.44,0)
  foco(x,.734,6.45,1.55,2.4,0x00ceff,.32)
  for(const [y,z,h,d,a] of [[1.78,5.48,.32,.35,-.49],[1.49,5.66,.36,.3,-.55],[1.23,5.86,.28,.32,-.78],[1.16,6.18,.23,.44,.04],[1.13,6.62,.235,.42,.1],[1.065,6.94,.26,.26,.44]]){
   cojin(negro,x,y,z,.794,h+.034,d+.034,.083,a)
   cojin(cuero,x,y+.021,z+.021,.706,h+.008,d+.008,.078,a)
   for(const s of [-1,1]){
    const alto=y>1.28
    b(ribete,x+s*.344,y+(alto?0:h*.5+.022),z+(alto?d*.5+.026:0),.012,alto?h:.012,alto?.015:d,a)
   }
  }
  // Riel, cable espiral, auriculares y visor suspendido.
  b(negro,x,3.35,6.22,.41,.11,.23)
  b(ambar,x,3.314,6.349,.34,.033,.02)
  foco(x,3.32,6.37,1.02,.38,0xff9d1b,.55,0)
  const espiral=[]
  for(let k=0;k<=84;k++){
   const ang=k*Math.PI/3
   espiral.push(new T.Vector3(.03*Math.sin(ang),-.87*k/84,.03*Math.cos(ang)))
  }
  pon(new T.TubeGeometry(new T.CatmullRomCurve3(espiral),84,.011,5),acero,x,3.30,6.22)
  b(negro,x,2.86,6.22,.037,.91,.038)
  pon(new T.TorusGeometry(.149,.023,6,16,Math.PI),negro,x,2.26,6.22)
  for(const s of [-1,1])pon(new T.CylinderGeometry(.092,.092,.06,14).rotateZ(Math.PI/2),acero,x+s*.17,2.25,6.22)
  cojin(negro,x,2.23,6.32,.433,.26,.26,.08)
  cojin(cian,x,2.23,6.426,.38,.19,.08,.039)
  cojin(perfil,x,2.224,6.439,.362,.165,.08,.039)
  b(azul,x,2.26,6.48,.267,.008,.009)
  foco(x,2.22,6.51,.72,.38,0x00ceff,.26,0)
 }
 // Los tres gabinetes comparten una textura de pantallas.
 const juegos=pantallas()
 for(let j=0;j<3;j++){
  const x=-2.73+j*.615,z=5.97
  b(negro,x,1.51,z,.573,1.57,.603)
  b(perfil,x,1.12,z+.318,.516,.79,.053)
  b(negro,x,1.28,z+.35,.143,.18,.014)
  b(ribete,x,1.32,z+.36,.06,.018,.012)
  b(perfil,x,1.55,z+.394,.56,.12,.31,.14)
  b(perfil,x,1.914,z+.314,.56,.612,.112,-.23)
  for(const s of [-1,1]){
   b(ribete,x+s*.27,1.145,z+.355,.014,.73,.014)
   b(ribete,x+s*.27,1.907,z+.38,.014,.61,.014,-.23)
   b(ribete,x+s*.27,1.621,z+.495,.014,.016,.12,.15)
   b(ribete,x+s*.27,1.493,z+.45,.014,.015,.211)
   b(ribete,x+s*.27,1.55,z+.55,.014,.123,.014)
   b(s===1?cian:ribete,x+.107+s*.042,1.615,z+.43,.051,.037,.05)
  }
  b(acero,x-.125,1.665,z+.428,.017,.102,.017)
  pon(new T.SphereGeometry(.042,8,6),ribete,x-.125,1.713,z+.428)
  b(acero,x,1.609,z+.552,.53,.008,.013)
  b(negro,x,2.29,z+.292,.58,.202,.33)
  for(const [y,p,h,a,t,r] of [[1.91,.388,.443,-.23,0,.8],[2.29,.46,.135,0,.8,.2]]){
   const pantalla=new T.PlaneGeometry(.477,h),uv=pantalla.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(j+.005+.99*uv.getX(i))/3,t+r*uv.getY(i))
   pon(pantalla.rotateX(a),juegos,x,y,z+p)
  }
  foco(x,2.29,z+.49,.83,.38,0xff8700,.37,0)
  foco(x,1.92,z+.5,.8,.8,[0x9928ff,0xfa2358,0x00baff][j],.24,0)
 }
 const cristal=vidrio()
 for(let j=0;j<=6;j++){
  const x=-6.27+.855*j
  b(negro,x,2.22,7.425,.054,2.81,.162)
  b(acero,x-.019,2.22,7.511,.006,2.73,.009)
  if(j<6)b(cristal,x+.4275,2.22,7.45,.825,2.75,.018)
 }
 for(const y of [.84,3.61])b(negro,-3.705,y,7.37,5.2,.078,.41)
 b(acero,-3.705,.8,7.51,5.2,.029,.08)
 fin()
 const hojas=sala.children.find(m=>m.material===cristal)
 hojas.name='Cristal Polybius'
 hojas.renderOrder=1
}

// Reflejos especulares del riel cálido y del zócalo frío sobre cuero y cascos.
function tapizado(){
 return new T.ShaderMaterial({
  vertexColors:true,
  vertexShader:`
   varying vec3 n,v,base;
   void main(){
    n=normal;
    v=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
    base=color;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 n,v,base;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    vec3 R=reflect(-V,N);
    float borde=pow(1.-max(0.,dot(N,V)),3.);
    float luz=pow(max(0.,dot(R,normalize(vec3(.17,1.,.08)))),21.);
    float azul=pow(max(0.,dot(R,normalize(vec3(-.8,.65,-.12)))),14.);
    vec3 c=base*(.3+.53*max(0.,N.y)+.15*N.z)+vec3(.22,.123,.075)*luz
     +vec3(.016,.17,.24)*azul+vec3(.038,.058,.075)*borde;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
}

function pantallas(){
 return dibujo(768,320,c=>{
  c.textAlign='center'
  for(let j=0;j<3;j++){
   c.fillStyle='#e35d08';c.fillRect(0,0,256,64)
   c.fillStyle='#ffec94';c.font='italic 900 30px sans-serif'
   c.fillText(['INVASION','HORIZON','ORBITAL'][j],128,44)
   c.fillStyle=['#220532','#15134a','#03172b'][j];c.fillRect(0,64,256,256)
   c.fillStyle='#90d6ff'
   for(let k=0;k<50;k++)c.fillRect(k*53%256,64+k*89%256,3,3)
   if(j===1){
    c.fillStyle='#ff5761';c.beginPath();c.arc(128,184,68,0,Math.PI*2);c.fill()
    c.fillStyle='#0c193a';c.fillRect(0,203,256,117)
    c.strokeStyle='#31bcff';c.lineWidth=3;c.beginPath()
    for(let i=-6;i<=6;i++){c.moveTo(128,201);c.lineTo(128+i*60,320)}
    for(let i=0;i<7;i++){c.moveTo(0,204+i*i*3);c.lineTo(256,204+i*i*3)}
    c.stroke()
   }else{
    c.fillStyle=j?'#24faff':'#ff60de'
    const sprite=j?['00100','00100','01110','11111','01010']:['01010','11111','10101','11111','10001']
    for(let n=0;n<(j?1:6);n++)sprite.forEach((row,y)=>[...row].forEach((p,x)=>{
     if(p==='1')c.fillRect(j?68+x*24:25+n%3*78+x*10,j?152+y*24:121+Math.floor(n/3)*80+y*10,j?24:10,j?24:10)
    }))
   }
   c.fillStyle='#0005'
   for(let i=64;i<320;i+=6)c.fillRect(0,i,256,2)
   c.translate(256,0)
  }
 })
}

// Calle virtual común a los seis paños. El rayo reflejado se calcula por
// fragmento en el espacio del club, incluso cuando gira el barrio en combate.
function vidrio(){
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
