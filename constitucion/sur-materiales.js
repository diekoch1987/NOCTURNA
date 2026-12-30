import * as T from 'three'
import {dibujo} from './solid.js'
import {textura} from './materiales.js'

export function surMateriales(){
 const mat=(color,map)=>new T.MeshBasicMaterial({color,map:map||null})
 const hierro=mat(0x111625),bronce=mat(0x9c6038),oro=mat(0xffc473),marfil=mat(0xffefc6)
 const piedra=mat(0xd1ae98,textura('revoque')),sombra=mat(0x977585,textura('revoque'))
 const madera=mat(0x623125),azul=mat(0x0c2130),vino=mat(0x701b28),tinta=mat(0x1c111c)
 const esmalte=mat(0x78859f,textura('azulejo'))
 let seed=202
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function franja(c,h,colores){
  const g=c.createLinearGradient(0,0,0,h)
  colores.forEach((k,i)=>g.addColorStop(i/(colores.length-1),k))
  c.fillStyle=g;c.fillRect(0,0,c.canvas.width,h)
 }
 function grano(c,n){
  for(let i=0;i<n;i++){
   c.fillStyle=rnd()<.5?'#21132929':'#ffefb328'
   c.fillRect(rnd()*c.canvas.width,rnd()*c.canvas.height,1+3*rnd(),1+4*rnd())
  }
 }
 const friso=dibujo(512,128,c=>{
  franja(c,128,['#4e3036','#976658','#bc9081','#b28676','#785044'])
  for(let i=0;i<48;i++){
   c.fillStyle='#381c241a';c.fillRect(rnd()*512,0,rnd()*5,90*rnd()**3)
  }
  grano(c,2200)
 })
 friso.map.wrapS=T.RepeatWrapping;friso.map.userData.metros=2.4
 const persiana=dibujo(256,256,c=>{
  for(let i=0;i<24;i++){
   c.save();c.translate(0,i*256/24);franja(c,11,['#180f1d','#8c2633','#581421','#31121e']);c.restore()
  }
  const g=c.createLinearGradient(0,0,256,0)
  for(const [x,col] of [[0,'#0b0916ba'],[.48,'#48040a08'],[1,'#130918ba']])g.addColorStop(x,col)
  c.fillStyle=g;c.fillRect(0,0,256,256);grano(c,600)
 })
 const cortina=[1,.62,.33].map((k,i)=>{
  const tela=dibujo(256,384,c=>{
   franja(c,384,['#341622','#b45c26','#ffac44','#c47139','#582329'])
   const g=c.createRadialGradient(145,248,3,145,248,124)
   g.addColorStop(0,'#ffffc4');g.addColorStop(.35,'#ffcf60');g.addColorStop(1,'#ff920000')
   c.fillStyle=g;c.fillRect(0,0,256,384)
   for(let j=0;j<13;j++){
    const x=j*20,g=c.createLinearGradient(x,0,x+20,0)
    g.addColorStop(0,'#2b0b18a6');g.addColorStop(.37,'#5c262420');g.addColorStop(.72,'#ffef8b3b');g.addColorStop(1,'#15041181')
    c.fillStyle=g;c.fillRect(x,0,20,384)
   }
   grano(c,2000)
  })
  tela.color.setRGB(k,k*(i===2?.75:1),k);tela.side=T.DoubleSide;return tela
 })
 const vidrio=dibujo(256,512,c=>{
  franja(c,512,['#356a97','#192c48','#0b1d38','#c3936d'])
  for(let i=0;i<6;i++){
   c.fillStyle='#baf2ff29';c.beginPath()
   const x=rnd()*380;c.moveTo(x,0);c.lineTo(x+6+20*rnd(),0);c.lineTo(x-175,512);c.lineTo(x-192,512);c.fill()
  }
 })
 Object.assign(vidrio,{transparent:true,depthWrite:false,opacity:.21,side:T.DoubleSide})
 const pavés=dibujo(128,768,c=>{
  franja(c,768,['#60301c','#ffae20','#b44c0a','#ffd155','#8a420c','#ffaf27','#a44f0d','#ffcd3b'])
  for(let j=0;j<24;j++)for(let i=0;i<4;i++){
   const x=i*32,y=j*32
   c.fillStyle=rnd()<.42?'#ffe77b48':'#48182044';c.fillRect(x,y,32,32)
   c.strokeStyle='#391b1c';c.lineWidth=3;c.strokeRect(x,y,32,32)
   c.strokeStyle='#ffe88c9e';c.lineWidth=1;c.strokeRect(x+3,y+3,25,25)
  }
  grano(c,4000)
 })
 const letrero=dibujo(1536,220,c=>{
  franja(c,220,['#1d3b49','#0b1927','#102b3a'])
  c.strokeStyle='#dca454';c.lineWidth=7;c.beginPath();c.roundRect(6,6,1524,208,36);c.stroke()
  c.shadowColor='#ff9938';c.shadowBlur=14;c.fillStyle='#ffeec4'
  c.textBaseline='middle';c.textAlign='center';c.font='bold 130px sans-serif'
  const letras='HOTEL SUR'
  Array.from(letras).forEach((a,i)=>c.fillText(a,355+i*133,120))
  c.shadowBlur=0;c.translate(166,110)
  c.beginPath();c.arc(0,0,78,0,2*Math.PI);c.stroke()
  for(let j=0;j<4;j++){
   c.fillStyle=j===2?'#fa3020':'#fff3b3';c.beginPath();c.moveTo(-20,0);c.lineTo(0,-107);c.lineTo(20,0);c.lineTo(0,12);c.fill();c.rotate(Math.PI/2)
  }
 })
 const reservas=dibujo(180,256,c=>{
  c.fillStyle='#071522';c.fillRect(0,0,180,256);c.textAlign='center';c.fillStyle='#89f6ff';c.font='bold 25px sans-serif'
  c.fillText('RESERVAS',90,42);c.strokeStyle='#77ffff';c.lineWidth=3;c.strokeRect(7,7,166,242)
  c.strokeRect(35,72,110,88);c.fillRect(51,118,78,11);c.fillRect(50,94,6,44);c.fillRect(60,104,22,10);c.fillRect(86,101,38,14)
  for(let i=0;i<4;i++)c.fillRect(31+i*31,206,20,7)
 })
 return {mat,hierro,bronce,oro,marfil,piedra,sombra,madera,azul,vino,tinta,esmalte,friso,persiana,cortina,vidrio,pavés,letrero,reservas}
}
