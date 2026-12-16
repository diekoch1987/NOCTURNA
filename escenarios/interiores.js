export function construir({grupo,T,mat,section,add,box,cyl,part,sign,tex,rnd,pi,spaces,links,cube,lcd,amber,azul,black,brass,cloth,edge,foil,glass,gold,green,iron,ivory,leaf,paint,pane,plaster,red,rosa,rubber,sauce,toast,trim,vino,wine,wood}){
const darkOak=mat('Roble',0x60332c),cream=mat('Loza',0xe3c6a1),petrol=mat('Azulejo verde',0x195250),velvet=mat('Butacas',0x8a1635),rust=mat('Hierro viejo',0x703b30),slate=mat('Granito',0x343243)
let stage
function batch(n){section(n);stage.scene.add(grupo())}
function fixture(x,z,w,d){stage.blocks.push([x,z,w/2,d/2])}
function lamp(x,y,z,color,n,r){
 let l=add(new T.PointLight(color,n,r),x,y,z,stage.scene);stage.lamps.push([l,n])
}
function roomStart(id,title,w,d,ground,skin,accent){
 let scene=new T.Scene();scene.background=new T.Color(0x090916)
 stage=spaces[id]={title,w,d,scene,blocks:[],lamps:[],spin:[]}
 scene.add(new T.HemisphereLight(0xffe1dc,0x966096,.92))
 add(new T.DirectionalLight(0xdedcff,.85),4,8,5,scene)
 batch('Solado '+id)
 box(iron,0,.13,0,w*2+.28,.39,d*2+.28)
 if(id==='pizza'){
 for(let i=-w*2;i<w*2;i++)for(let j=-d*2;j<d*2;j++)box((i+j)%2?rubber:ivory,i*.5+.25,.37,j*.5+.25,.494,.12,.494)
 }else{
 box(ground,0,.36,0,2*w,.14,2*d)
 for(let j=-d;j<d;j+=id==='radio'?.31:1)box(black,0,.431,j,2*w,.005,.016)
 }
 for(let i of [-1,1]){
 box(iron,i*(w-.06),.45,0,.12,.08,d*2)
 box(iron,0,.45,i*(d-.06),w*2,.08,.12)
 }
 batch('Muros '+id);stage.shell=grupo()
 box(skin,0,2.45,-d,2*w+.24,4.1,.2)
 box(skin,-w,2.45,0,.2,4.1,d*2)
 for(let y of [.57,1.44,4.37]){
 box(darkOak,0,y,-d+.14,2*w,.12,.13);box(darkOak,-w+.14,y,0,.13,.12,d*2)
 }
 for(let i=-d;i<d;i+=.24)box(iron,-w+.13,.98,i,.05,.83,.024)
 for(let i=-w;i<w;i+=.24)box(iron,i,.98,-d+.13,.024,.83,.05)
 for(let o of links.filter(o=>o.a===id)){
 let end=o.z>d-1.5||o.x>w-1.5&&Math.abs(o.z)<1.8
 let y=.43+(id==='pizza'&&o.x>5?2.18:0)
 if(!end){
 let side=Math.abs(o.z)<1.8,x=side?-w+.24:o.x,z=side?o.z:-d+.24,a=side?pi/2:0
 box(iron,x,y+1.22,z,1.93,2.44,.22,a)
 box(wood,x+.09*side,y+1.16,z+.09*(!side),1.62,2.32,.12,a)
 for(let j of [-1,1])box(trim,x+.19*side+j*.37*(!side),y+1.04,z+.19*(!side)-j*.37*side,.61,1.52,.07,a)
 sign(o.t.toUpperCase(),x+.25*side,y+2.17,z+.25*(!side),1.83,.31,'#a7ffd8','#061d23',a,1.1)
 }
 }
 batch('Mobiliario '+id)
 for(let o of links.filter(o=>o.a===id)){
 let y=.448+(id==='pizza'&&o.x>5?2.18:0)
 let a=Math.abs(o.z)<1.8?pi/2:0
 box(accent,o.x,y,o.z,1.64,.018,.092,a)
 for(let j of [-1,1])box(accent,o.x+j*.78*Math.cos(a),y,o.z-j*.78*Math.sin(a),.064,.018,.49,a)
 if(o.z>d-1.5||o.x>w-1.5&&Math.abs(o.z)<1.8){
 let sprite=new T.Sprite(new T.SpriteMaterial({map:tex(c=>{c.fillStyle='#130d20';c.fillRect(0,0,512,80);c.fillStyle='#ffd69e';c.font='bold 34px monospace';c.textAlign='center';c.fillText(o.t.toUpperCase(),256,53,480)},512,80)}))
 add(sprite,id==='socios'?o.x+1.85:o.x,.73,o.z+.49,scene);sprite.scale.set(2.51,.39,1)
 }
 }
}
function pipeLight(x,y,z){
 cyl(iron,x,y+.4,z,.018,.83)
 part(new T.CylinderGeometry(.1,.36,.28,12),wine,x,y,z,1,1,1)
 cyl(amber,x,y-.16,z,.27,.046)
}
function crate(x,y,z){
 box(trim,x,y,z,.93,.52,.76)
 for(let s of [-1,1])for(let j of [-1,1])box(wood,x+s*.415,y,z+j*.36,.09,.62,.09)
 for(let j of [-1,0,1])box(edge,x,y+j*.155,z+.397,.87,.102,.036)
}
function bottle(x,y,z,m){
 cyl(m,x,y+.146,z,.068,.293);cyl(m,x,y+.34,z,.033,.12);cyl(cream,x,y+.155,z,.071,.11)
}
function desk(x,z,w,m){
 fixture(x,z,w,1)
 box(m,x,.91,z,w,.96,.94);box(edge,x,1.43,z,w+.15,.11,1.07)
 for(let i=-w/2+.14;i<w/2;i+=.19)box(wood,x+i,.94,z+.49,.113,.84,.05)
 box(amber,x,1.32,z+.52,w,.024,.04)
}
function pizzaPie(x,y,z){
 cyl(foil,x,y,z,.345,.035);cyl(toast,x,y+.038,z,.31,.054)
 for(let j=0;j<8;j++)cyl(sauce,x+.21*Math.cos(j*pi/4),y+.069,z+.21*Math.sin(j*pi/4),.046,.015)
}
roomStart('pizza','PIZZERÍA',8,7,ivory,plaster,amber)
for(let x of [-4.52,-2.14,2.17,4.66])for(let z of [.92,4.25]){
 fixture(x,z,1.42,2.13)
 cyl(iron,x,.81,z,.076,.76);box(cloth,x,1.22,z,1.37,.12,1.15)
 for(let s of [-1,1]){
 let u=z+s*.85
 box(wood,x,.89,u,.59,.09,.55);box(wine,x,1.26,u+s*.23,.6,.46,.079)
 for(let j of [-1,1])for(let k of [-1,1])box(iron,x+.22*j,.67,u+.21*k,.05,.5,.05)
 cyl(paint,x+.38,1.295,z+.32*s,.154,.024)
 }
 pizzaPie(x-.16,1.303,z);bottle(x+.49,1.29,z,vino)
 box(cream,x-.51,1.39,z-.39,.18,.2,.08)
}
for(let z of [-3.95,3.84]){
 box(wood,-7.81,2.89,z,.16,2.19,3.62)
 box(pane,-7.69,2.89,z,.07,1.94,3.4)
 for(let j=-2;j<=2;j++)box(trim,-7.63,2.89,z+j*.72,.09,2.11,.058)
}
desk(-2.85,-2.45,5.25,wood)
for(let x=-4.92;x<-.4;x+=1.06){cyl(iron,x,.76,-1.5,.072,.74);cyl(wine,x,1.14,-1.5,.28,.12);fixture(x,-1.5,.52,.52)}
for(let x of [-4.9,-2.9,-.91])pipeLight(x,3.29,-2.42)
pizzaPie(-3.54,1.52,-2.42);pizzaPie(-2.68,1.52,-2.42)
for(let i=0;i<5;i++)bottle(-5.17+.19*i,1.48,-2.7,i%2?vino:wine)
fixture(-2.31,-5.98,3.15,1.99)
for(let i=0;i<9;i++)for(let j=0;j<3;j++)box((i+j)%3?rust:trim,-3.63+i*.33,.61+j*.32,-5.16,.321,.297,.15)
box(rust,-2.3,.97,-5.93,3.11,1.09,1.49)
part(new T.SphereGeometry(1,24,14),rust,-2.3,1.48,-5.92,1.55,1.43,.83)
box(black,-2.3,1.91,-5.07,1.74,.88,.14)
for(let j=0;j<=14;j++){let a=j*pi/14;box(edge,-2.3+.94*Math.cos(a),1.68+.91*Math.sin(a),-4.97,.3,.18,.27,0,0,a)}
box(iron,-2.3,1.54,-5.02,2.68,.14,.61)
for(let i=0;i<13;i++)part(new T.ConeGeometry(.099,.27+rnd()*.54,6),i%3?amber:red,-3+.112*i,1.84,-4.92,1,1,1)
sign('LA ÚLTIMA · PIZZA AL MOLDE',-2.35,3.63,-6.8,4.46,.57)
desk(2.6,-5.99,4.06,foil)
for(let i=0;i<4;i++){
 box(wood,2.59,1.94+.54*i,-6.66,4,.056,.42)
 for(let j=0;j<15;j++)bottle(.82+j*.25,1.97+i*.54,-6.52,[green,wine,vino,brass][j%4])
}
desk(2.64,-2.59,3.41,petrol)
for(let x of [1.6,2.36,3.12])cyl(cream,x,1.56,-2.58,.29,.17)
box(black,3.91,1.73,-2.56,.58,.51,.41)
box(azul,3.91,1.84,-2.34,.39,.133,.022)
for(let i=0;i<13;i++){
 let y=.43+(i+1)*2.18/13,z=-2.04-i*.276
 box(wood,6.58,y-.086,z,1.86,.17,.28)
 box(edge,6.58,y,z+.114,1.86,.034,.048)
 for(let x of [5.64,7.52])box(iron,x,y+.39,z,.04,.8,.04)
}
box(wood,6.57,1.52,-6.19,1.92,2.18,1.4)
for(let x of [5.64,7.52])box(iron,x,2.33,-3.71,.071,.072,4.23,0,.54)
sign('CLUB  ↑',6.49,3.87,-6.23,1.62,.36)
const fan=add(new T.Group(),3.39,3.7,1.55,stage.scene)
for(let i=0;i<3;i++){let m=add(new T.Mesh(cube,wood),0,0,0,fan);m.scale.set(2.14,.046,.128);m.rotation.y=i*pi/3}
stage.spin.push([fan,1.82])
lamp(-2.32,1.96,-4.38,0xff6521,20,6);lamp(-3,3,-.34,0xffb770,19,7);lamp(2.62,3.6,3,0xffbd83,24,9);lamp(6,4,-4,0xff9760,14,6)
// Salón de socios de La Última
roomStart('socios','LA ÚLTIMA · PLANTA ALTA',9,7,darkOak,slate,amber)
const felt=mat('Paño de billar',0x136657)
const orb=new T.SphereGeometry(1,10,8)
const panorama=mat('Ventanal de Constitución',0xffffff,.48,0,tex((c,w,h)=>{
 let sky=c.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,'#0d1026');sky.addColorStop(1,'#bc3958');c.fillStyle=sky;c.fillRect(0,0,w,h)
 c.fillStyle='#eab8b7';c.beginPath();c.arc(380,76,36,0,2*pi);c.fill()
 for(let i=0;i<24;i++){
  let x=23*i,y=46+Math.abs(Math.sin(i*32))*119
  c.fillStyle='#131123';c.fillRect(x,y,24,h);c.fillRect(x+9,y-25,2,26)
  for(let j=0;j<11;j++)for(let k=0;k<3;k++)if((i*7+j*5+k)%4===0){
   c.fillStyle=i%3?'#ffa977':'#52cfec';c.fillRect(x+k*7+3,y+j*11+5,3,6)
  }
 }
 for(let i=0;i<140;i++){c.fillStyle='#a5d6ff30';c.fillRect(i*71%512,i*51%256,1,12)}
},512,256),.62)
for(let x of [-6,-1.7,2.6]){
 box(panorama,x,2.75,-6.79,4,2.34,.05)
 for(let dx of [-2,-1,0,1,2])box(iron,x+dx,2.75,-6.73,.075,2.38,.1)
 box(trim,x,1.54,-6.72,4.14,.1,.37)
}
sign('LA ÚLTIMA   /   CLUB DE BARRIO',-2,4.12,-6.66,5.4,.43)
desk(-2,-4.98,6.7,wood)
for(let i=0;i<5;i++){
 let x=-4.4+i*1.2
 fixture(x,-3.99,.68,.68)
 cyl(iron,x,.5,-3.99,.32,.12);cyl(brass,x,.86,-3.99,.058,.71);cyl(velvet,x,1.22,-3.99,.31,.14)
 bottle(x,1.49,-5.15,i%2?green:vino)
 cyl(cream,x+.21,1.58,-4.83,.082,.18)
}
pizzaPie(-5,1.49,-4.88)
for(let x of [-4.3,-2,.3])pipeLight(x,3.36,-5)
for(let z of [-1,2.7]){
 const x=-1.4
 fixture(x,z,3.68,1.98)
 for(let u of [-1.47,1.47])for(let v of [-.69,.69])cyl(wood,x+u,.89,z+v,.13,.92)
 box(trim,x,1.27,z,3.64,.32,1.94);box(felt,x,1.438,z,3.39,.03,1.72)
 for(let k of [-1,1]){
  box(wood,x,1.47,z+k*.92,3.64,.12,.14);box(wood,x+k*1.76,1.47,z,.15,.12,1.82)
  for(let u of [-1.66,0,1.66])cyl(black,x+u,1.535,z+k*.83,.084,.012)
 }
 for(let i=0;i<9;i++)part(orb,[cream,sauce,gold,black,paint,petrol][i%6],x+1.28*Math.sin(i*17+z),1.52,z+.59*Math.cos(i*11),.066,.066,.066)
 box(iron,x,3.38,z,2.13,.18,.4);box(amber,x,3.285,z,1.98,.042,.33)
 for(let u of [-.75,.75])cyl(brass,x+u,3.88,z,.014,.86)
 lamp(x,3.08,z,0xffb665,8,3.7)
}
for(let z of [-1.98,1.5,4.98]){
 fixture(-7.21,z,3.06,2.75)
 for(let i of [-1,1]){
  box(wine,-7.21,.73,z+i*1.03,2.87,.61,.67)
  box(velvet,-7.21,1.22,z+i*1.32,2.87,1.02,.19)
  for(let k=-3;k<=3;k++)box(velvet,-7.21+k*.4,1.04,z+i*1.02,.39,.15,.61)
 }
 box(wood,-7.21,1.23,z,2.5,.12,.84)
 for(let k of [-1,1])cyl(iron,-7.21+k*.84,.81,z,.07,.82)
 pizzaPie(-7.44,1.31,z);bottle(-6.51,1.31,z,green)
 sign('RESERVADO   0'+(2+Math.round((z-1.5)/3.48)),-8.74,2.75,z,2,.44,'#ff8791','#240e28',pi/2)
}
for(let i=0;i<3;i++){
 let x=3.34+i*1.26
 fixture(x,-2.51,1.16,1.22)
 box(iron,x,1.52,-2.57,1.15,2.18,.95)
 box(black,x,2,-2.08,1,.86,.08);box(glass,x,2,-2,.87,.72,.06)
 for(let k=0;k<9;k++)box(i%2?rosa:azul,x-.36+k*.09,1.8+.24*Math.sin(k+i),-1.96,.05,.07,.02)
 box(trim,x,1.47,-1.92,1.14,.15,.48);cyl(iron,x-.27,1.63,-1.8,.029,.19)
 part(orb,red,x-.27,1.74,-1.8,.07,.07,.07)
 for(let k=0;k<3;k++)cyl(k?amber:red,x+k*.13,1.57,-1.82,.05,.05)
 sign(['LUNA 99','夜 SUR','SUBTE X'][i],x,2.58,-2.05,1.15,.26,i%2?'#ff63be':'#84eeff','#131129')
}
desk(5.53,2.15,4.84,iron)
for(let i=0;i<3;i++){
 let x=4.12+i*1.4
 box(black,x,1.91,2.1,.14,.88,.16);box(rubber,x,2.22,2.1,1.33,.92,.14)
 box(glass,x,2.22,2.19,1.22,.8,.045)
 for(let j=0;j<16;j++)box(i===1?rosa:azul,x-.53+j*.07,2.21,2.22,.038,.06+.45*Math.abs(Math.sin(i+j*.47)),.01)
 box(black,x,1.51,2.49,1.13,.06,.31)
 for(let j=0;j<9;j++)box(foil,x-.46+j*.11,1.56,2.49,.05,.046,.16)
}
sign('FM 91.7    •    EN EL AIRE',5.51,1.04,2.69,2.85,.42,'#ff6174','#230b21')
lamp(5.5,2.98,3.15,0x287aff,11,5);lamp(-3,3.3,-4.3,0xff8937,15,6)
lamp(4.1,2.53,-1.25,0xdb285e,8,4);lamp(-7,3,1,0xff6947,10,6)
roomStart('radio','RADIO SUR',6,5,darkOak,slate,rosa)
for(let i=0;i<24;i++){
 let x=-2.54+i*.345
 for(let j=0;j<2;j++)box(i%2?iron:black,x,1.95+j*1.36,-4.79,.317,1.33,.16)
 box(i%3?rosa:azul,x,2.16,-4.67,.12,.22+rnd()*1.47,.07)
}
sign('RADIO SUR    /    91.7',1.36,3.73,-4.47,5.88,.66,'#ff5691','#160f25')
desk(.77,-1.48,5.46,iron)
for(let x of [-1,1,3]){
 box(black,x,1.93,-1.81,1.23,.82,.11)
 box(glass,x,1.94,-1.74,1.1,.68,.04)
 for(let i=0;i<13;i++){
 box(i%3?azul:rosa,x-.45+i*.074,1.9,-1.71,.032,.09+rnd()*.42,.025)
 box(black,x-.45+i*.074,1.5,-1.22,.043,.03,.35)
 box(i%4?foil:red,x-.45+i*.074,1.54,-1.37+.28*rnd(),.047,.056,.052)
 }
 cyl(iron,x-.66,1.87,-1.45,.028,.78);cyl(black,x-.66,2.25,-1.45,.084,.29)
 cyl(rubber,x,.88,-.37,.41,.23);box(rubber,x,1.27,-.07,.74,.81,.15);cyl(iron,x,.65,-.37,.09,.49)
 fixture(x,-.36,.76,.89)
}
for(let x of [-4.96,4.96]){
 fixture(x,1,1.04,3.4)
 for(let z of [0,1.12,2.24]){
 box(iron,x,1.81,z,1,2.77,1.05)
 for(let j=0;j<10;j++){
 box(black,x,.67+j*.24,z+.53,.91,.19,.04)
 box(j%3?azul:rosa,x-.32,.67+j*.24,z+.56,.093,.04,.02)
 box(foil,x+.11,.67+j*.24,z+.56,.42,.021,.02)
 }
 }}
sign('EN EL AIRE',-4.94,3.46,2.83,1.78,.37,'#ff5060','#4a0b25')
lamp(1.5,3,-1.14,0xfa1666,24,7);lamp(-4,3.15,1,0x158dff,17,6);lamp(4.5,2.4,2.33,0x4aecfe,13,6)
roomStart('cine','CINE SUR',7,7,wine,rubber,amber)
for(let i=-12;i<=12;i++)box(i%2?velvet:trim,i*.32,2.37,-6.69,.35,3.88,.4)
box(black,0,2.69,-6.32,7.54,3.93,.29)
let film=new T.Mesh(new T.PlaneGeometry(7.19,3.53),new T.MeshBasicMaterial({map:lcd,transparent:true}))
stage.film=add(film,0,2.71,-6.15,stage.scene)
for(let i=0;i<5;i++)for(let s of [-1,1]){
 let z=-2.91+i*1.61
 fixture(s*2.74,z,3.34,.89)
 for(let j=0;j<4;j++){
 let x=(1.48+j*.84)*s
 box(iron,x,.72,z,.52,.63,.58);box(velvet,x,.94,z,.72,.24,.81)
 box(velvet,x,1.31,z+.36,.73,.86,.23,.0,.09)
 box(wood,x+.36,1.11,z,.095,.11,.73)
 }
 box(amber,s*.83,.45,z,.068,.025,.29)
}
for(let j=-4;j<=5;j+=3){box(amber,-6.78,2.29,j,.12,.66,.28);box(gold,-6.73,2.69,j,.19,.16,.41)}
lamp(0,3,-5,0x91aafe,27,10);lamp(-4,3,3,0xff6242,17,7);lamp(4,3,3,0xff6242,17,7)
roomStart('mercado','MERCADO',7,6,slate,petrol,amber)
for(let s of [-1,1])for(let j=0;j<2;j++){
 let z=-2.07+4.28*j,x=3*s
 fixture(x,z,3.31,1.92)
 for(let a of [-1,1]){
 box(wood,x+a*1.59,1.71,z,.089,2.56,.089)
 for(let i=0;i<3;i++){
 let X=x+i-1,Z=z+.46*a
 crate(X,.747,Z)
 for(let k=0;k<12;k++)part(new T.IcosahedronGeometry(.113,0),[leaf,toast,sauce,brass][(i+j+(s+1))%4],X+.21*(k%4)-.31,1.08+rnd()*.068,Z+Math.floor(k/4)*.19-.17,1,1,1)
 }
 }
 for(let k=-4;k<=4;k++)box(k%2?cream:j?green:wine,x+k*.39,2.93,z,.389,.067,2.19,0,.16)
 sign(['VERDURAS','ALMACÉN','FRUTA','OFERTAS'][j+(s+1)],x,2.58,z+1.06,2.38,.4,'#fee2ad','#372023',0,.58)
}
desk(0,-5.13,5.84,petrol)
sign('PRECIOS DEL DÍA',0,3.34,-5.73,3.43,.54)
for(let j=-4;j<=4;j++)bottle(j*.54,1.5,-5.07,j%2?green:wine)
for(let z of [-2.4,2.2]){pipeLight(0,3.68,z);lamp(0,3.38,z,0xffc07a,28,8)}
roomStart('bajo','SUBSUELO',10,4,rubber,slate,azul)
for(let j=0;j<4;j++){
 let y=1.49+j*.44
 for(let s of [-1,1]){box(j%2?rust:foil,s*5.54,y,-3.68,8.6,.19,.19)
 for(let i=2;i<10;i+=2)box(iron,i*s,y,-3.68,.13,.265,.26)}
}
for(let x of [-7.6,-3.68,3.68,7.6]){
 for(let s of [-1,1]){
 box(iron,x,2.14,s*2.73,.29,3.47,.32);fixture(x,s*2.73,.32,.34)
 box(s>0?amber:azul,x,2.74,s*2.73+.17,.18,.48,.05)
 }
 for(let k=0;k<7;k++)box(foil,x,.446,-1.9+k*.64,.18,.023,.55)
}
for(let [x,z] of [[-5.73,2],[1.88,2],[-2.29,-2.59],[6,-2.28]]){
 fixture(x,z,2,1)
 for(let i=0;i<2;i++)crate(x+i-.5,.76,z)
 crate(x,1.37,z)
}
sign('LÍNEA C    /    GALERÍA DE SERVICIO',-5.16,3.47,-3.47,5.44,.5,'#dbfeff','#104462')
sign('LA NOCHE ES NUESTRA',4.75,1.13,-3.49,3.61,.53,'#ff7265','#2c1928')
for(let x of [-8,-4,0,4,8]){
 box(iron,x,.448,0,.076,.014,3.53)
 for(let k=0;k<2;k++)box(azul,x,.468,k*2.94-1.47,.12,.017,.29)
 lamp(x,2.68,-1.67,x%8?0xf5432a:0x2ebcff,9,5)
}
section('Puente')
box(iron,-9.5,3.915,-6.63,5.19,.2,1.75)
for(let j=0;j<24;j++)box(foil,-7.05-j*.205,4.02,-6.63,.074,.024,1.69)
for(let z of [-7.46,-5.8]){
 for(let j=0;j<=10;j++)box(iron,-7-j*.49,4.54,z,.047,1.05,.046)
 for(let y of [4.24,4.97])box(iron,-9.5,y,z,5.05,.072,.088)
 box(azul,-9.5,4.11,z,5,.032,.027)
}
box(iron,-11.95,5.26,-6.63,.36,2.54,2)
box(wood,-11.75,5.2,-6.63,.11,2.32,1.63)
sign('FM 91.7',-11.65,6.21,-6.63,1.4,.37,'#ffc3d4','#390926',pi/2)
section()

for(let [x,z,a,label] of [[-5,-8.19,pi,'COCINA'],[-32,-8.19,pi,'DESCARGA'],[-26.78,-32,pi/2,'PERSONAL']]){
 section('Acceso '+label,x,0,z,a)
 box(iron,0,1.57,0,1.86,2.62,.2)
 box(petrol,0,1.53,.12,1.57,2.39,.07)
 box(foil,.52,1.42,.18,.29,.06,.06)
 box(azul,0,.39,.34,1.82,.04,.1)
 sign(label,0,2.65,.21,1.63,.32,'#aaffca','#082327')
}
section()

}
