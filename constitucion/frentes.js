import {columnaEnvios} from './envios.js'
import {lote,gondola,tinta,acero,bronce,luz,led} from './modulos.js'
const piedra=0x94776a,crema=0xd9ac7a,madera=0x5f322d
function vano(m,x,y,w,h,col,marco=tinta,z=.12){
 const {b}=m
 b(marco,x,y,z,w,h,.22)
 b(col,x,y,z+.12,w-.16,h-.18,.04,0,col===luz?2:1)
 for(const s of [-1,1])b(marco,x+s*w*.469,y,z+.16,.07,h,.14)
 b(marco,x,y,z+.17,.053,h,.08)
 b(marco,x,y+.27*h,z+.17,w,.061,.08)
 b(marco,x,y-h*.5,z+.19,w+.15,.115,.42)
}
function puerta(m,w=2.45,col=bronce,vidrio=luz){
 const {b}=m
 vano(m,0,1.4,w,2.8,vidrio,col)
 for(const s of [-1,1]){
  b(col,s*w*.245,.31,.31,w*.48,.52,.09)
  b(tinta,s*.17,1.1,.34,.07,.63,.13)
  b(crema,s*.17,1.1,.42,.047,.61,.046)
 }
 b(tinta,0,2.84,.22,w+.2,.19,.48)
}
function balcon(m,x,y,w){
 const {b}=m
 b(piedra,x,y,.42,w+.25,.17,.92)
 for(let j=0;j<=Math.floor(w*5);j++)b(tinta,x-w/2+j/5,y+.44,.83,.034,.87,.049)
 for(const h of [.22,.78,.93])b(tinta,x,y+h,.82,w,.05,.058)
 for(const s of [-1,1])b(tinta,x+s*w/2,y+.92,.49,.04,.057,.71)
}
function envios({b,cartel},x){
 const menta=0x7affc4
 b(tinta,x,1.02,.94,1,2.04,.55)
 b(0x294644,x,1.05,1.2,.93,1.94,.1)
 b(tinta,x,1.48,1.26,.81,.7,.05)
 b(0x103536,x,1.48,1.29,.74,.62,.02)
 for(const signo of [-1,1]){
  b(menta,x+signo*.46,1.53,1.265,.025,.95,.04)
  b(menta,x,1.55,1.31,signo>0?.074:.29,signo>0?.29:.074,.02)
 }
 cartel('ENVÍOS 24 H',x,1.94,1.27,.84,.18,'#9dffdb','#0a1d25')
 for(let i=-8;i<=8;i++)b(menta,x+i*.037,1.28,1.31,.02,.03+.12*Math.cos(i*.73)**4,.016)
 b(acero,x,1.02,1.28,.92,.11,.19)
 b(tinta,x,.81,1.26,.71,.14,.06)
 b(luz,x,.84,1.3,.55,.022,.033)
 for(let i=0;i<5;i++)b(tinta,x,.2+i*.054,1.26,.72,.03,.021)
}
function comercio(m,id,W,H,titulo,color){
 const {b,cartel,arco,maceta}=m
 const cafe=id===11,farm=id===5,retro=cafe||farm,gal=id===4
 const ancho=W/2,tono=id===18?0x96352c:cafe?0x463231:farm?0x244438:gal?0x753446:id===7?0x483662:0x7e3326
 const base=retro?0x69514a:0x30374a
 b(base,0,H/2,.016,W,H,.03,0,0)
 for(const s of [-1,1]){
  const x=s*(W*.28),w=W*.315
  vano(m,x,1.63,w,2.48,cafe?luz:0x253047,tono)
  if(id===18){
   gondola(m,x,.45,.45,w-.25,6)
   if(s<0){
    for(const a of [-1,1])b(acero,x+a*2.24,.79,.76,.11,1.58,.38)
    for(let j=0;j<3;j++){
     const y=.35+j*.47,z=1.19-j*.19
     b(acero,x,y,z,4.57,.16,.7)
     b(led,x,y,z+.36,4.42,.025,.026)
     for(let k=-9;k<=9;k++){
      const fruta=[0xff4937,0xffc634,0x8dc849][j]
      m.hoja(fruta,x+k*.23,y+.15,z,.23,.23,.29)
     }
    }
   }else{
    for(const a of [-1,0,1])b(led,x+a*2.21,1.42,.64,.04,1.97,.06)
    cartel('SANGRE SINTÉTICA',x,2.44,.7,4.45,.33,'#fff4cc','#982530')
   }
  }else if(farm){
   gondola(m,x,.63,.47,w-.25,5)
   b(led,x,2.45,.42,w-.17,.053,.09)
   for(let j=-1;j<=1;j++)maceta(x+j*.75,0,.73,.41)
  }else if(cafe){
   arco(bronce,x,1.98,.34,1.11,.102,.1)
   for(let j=-1;j<=1;j++){
    b(madera,x+j,1.52,.44,.12,2.33,.21)
    b(bronce,x+j*.84,2.45,.39,.026,.44,.04)
    m.tubo(luz,x+j*.84,2.21,.39,.36,.2)
   }
   b(madera,x,.87,.5,w,.12,.59)
   b(0xe38343,x,.8,.79,w,.043,.025)
  }else if(id===3){
   b(0xc25c2b,x,1,.48,w,.15,.67)
   cartel(s<0?'01   PEDIDOS':'02   RETIRO',x,2.28,.33,w-.16,.52)
   for(let n=-1;n<=1;n++){
    b(0xd99d63,x+n,1.25,.44,.74,.36,.42)
    b(0x922a24,x+n,1.22,.66,.74,.062,.026)
   }
  }else{
   for(let j=0;j<6;j++){
    const w2=(gal ? 2.04 : w*.48)-j*.24
    for(const a of [-1,1]){
     b(color,x+a*w2,1.65,.34,.046,1.05+w2*.6,.076)
     b(color,x,1.65+a*(.52+w2*.3),.34,w2*2,.044,.07)
    }
   }
   if(gal)for(const a of [-1,1]){
    const u=x+a*w*.375
    b(acero,u,1.65,.34,.095,2.46,.09)
    b(color,u,1.65,.4,.038,1.96,.05)
   }
   cartel(gal?'PASEO':'VR',x,1.64,.43,1.12,.52)
  }
  for(const u of gal?[1.56,ancho*.42,ancho-.37]:[1.56,ancho-.37]){
   b(base,s*u,1.82,.42,.42,3.63,.73,0,0)
   for(const y of [.24,2.87,3.53])b(tono,s*u,y,.44,.57,.24,.81)
   b(color,s*u,2.1,.82,.061,1.29,.05)
  }
 }
 if(farm)envios(m,columnaEnvios)
 puerta(m,2.72,retro?madera:acero,farm?0x4e8f8c:luz)
 b(tinta,0,3.64,.42,W-.21,1.16,.71)
 for(const y of [3.12,4.17])b(bronce,0,y,.78,W-.3,.05,.062)
 if(id===18){
  b(color,0,3.64,.83,W-.47,1.02,.1)
  cartel('SUPERMERCADO',0,3.98,.9,3.16,.29,'#281821',color)
  cartel(titulo,0,3.48,.9,6.18,.71,'#b4141b',color)
 }else cartel(titulo,0,3.73,.82,Math.min(7.7,W*.68),.91,color)
 for(const s of [-1,1]){
  if(farm){
   for(const t of [-1,1])b(color,s*4.98,3.65,.88,t>0?.24:.85,t>0?.85:.24,.15)
  }else if(cafe)cartel(s<0?'BAR':'CAFÉ',s*4.86,3.58,.81,1.2,.47)
  else b(color,s*5.46,3.66,.85,1.05,.13,.12)
 }
 for(let j=0;j<24;j++){
  const x=(j-11.5)*(W-.55)/24,c=id===18?(j%2?0x138c90:0xf5dfb0):j%2===0&&cafe?0xcd9154:tono
  b(c,x,2.83,.93,(W-.55)/24,.117,1.36)
  b(c,x,2.72,1.55,(W-.55)/24,.23,.1)
 }
 b(cafe?luz:farm?led:color,0,2.6,1.43,W-.83,.044,.055)
 const niveles=Math.max(1,Math.floor((H-4)/2.5))
 for(let j=0;j<niveles&&H>5;j++){
  const h=(H-4.2)/niveles
  const n=gal?4:2
  for(let k=-n;k<=n;k++){
   const x=k*W*(gal ? .11 : .19),y=4.18+h*(j+.5)
   vano(m,x,y,1.64,h*.76,(k+j)%3===0?luz:0x263044)
   if(retro||gal){
    balcon(m,x,y-h*.36,1.94)
    if(k%2)maceta(x,y-h*.36+.1,.56,.27)
   }
  }
 }
 b(piedra,0,H-.11,.16,W,.2,.57)
 if(gal)for(let j=-2;j<=2;j++)b(crema,j*.47,H-.35,.51,.26,1.82-.3*Math.abs(j),.47)
 if(id===7)for(let j=0;j<3;j++)arco(color,0,5.22,.57,1.17+j*.43,.066,.11)
}
function capilla(m){
 const {b,arco,tubo,cartel,hoja}=m
 b(0x673b38,0,4,.11,8.5,8,.22,0,0)
 for(const s of [-1,1]){
  b(0x824638,s*5,2.46,.11,5,4.91,.21,0,0)
  for(const u of [3.3,6.73]){
   tubo(piedra,s*u,2.73,.38,.66,5.47)
   tubo(crema,s*u,5.41,.38,.85,.28)
   tubo(piedra,s*u,5.88,.38,.41,.76)
  }
  b(crema,s*1.87,7.45,.4,5.32,.22,.57,s*-.7)
  b(madera,s*.75,1.56,.32,1.49,3.11,.26)
  for(let j=0;j<6;j++)b(0x98513a,s*(.17+.235*j),1.53,.51,.174,2.85,.08)
  for(const y of [.47,2.38])b(tinta,s*.74,y,.58,1.43,.09,.095)
  b(bronce,s*.15,1.29,.61,.07,.47,.12)
  for(let j=0;j<3;j++)tubo(j%2?piedra:crema,s*(1.55+j*.24),1.47,.49,.22,2.96)
  b(tinta,s*2.58,2.62,.34,.42,1.43,.21)
  b(luz,s*2.58,2.62,.5,.25,1.26,.17)
  for(let i=0;i<9;i++)b(tinta,s*(3.5+i*.37),1.82,.32,.069,3.65,.09)
  for(let i=0;i<34;i++)hoja(i%3?0x374730:0xa33a70,s*(4.51+Math.sin(i)*1.07),.22+i*.14,.46,.81,.93,.47,i)
 }
 for(let i=0;i<4;i++)arco(i%2?crema:piedra,0,2.86,.45,1.52+i*.18,.18,.25)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  hoja(i%2?0xeb6c36:luz,.61*Math.cos(a),6.21+.61*Math.sin(a),.39,.35,.89,.16,a-Math.PI/2)
 }
 arco(bronce,0,6.21,.42,1.16,.17,.22,0,Math.PI*2,32)
 b(crema,0,9.21,.36,.13,1.8,.25);b(crema,0,9.6,.36,.97,.14,.25)
 cartel('CAPILLA BELMONT',0,4.68,.73,4.15,.56)
}
function terminal(m){
 const {b,arco,cartel,tubo}=m
 for(const y of [.37,3.51,8.16,12.42,12.88]){
  for(const s of [-1,1])b(piedra,s*18,y,.23,17,.31,.65)
 }
 for(let i=-12;i<=12;i++){
  if(Math.abs(i)<5)continue
  const x=i*2.07
  vano(m,x,10.37,1.6,3.26,i%3?0x3f3f50:luz)
  b(bronce,x,12.13,.35,1.92,.17,.51)
  b(piedra,x,8.53,.38,2,.22,.72)
 }
 for(let i=-6;i<=6;i++)b(i%2?bronce:acero,i*.93,9.21,.27,.53,6.12-.104*i*i,.31)
 for(const x of [-22,-17,-12,0,12,17,22]){
  const r=x?2.04:6.6
  vano(m,x,4.1,r*2,7.27,luz)
  arco(piedra,x,6,.51,r,.45,.84,0,Math.PI,24)
  for(let k=-3;k<=3;k++)b(acero,x+k*r*.284,5,.45,.12,5,.19)
  for(const s of [-1,1]){
   const a=x+s*r
   tubo(piedra,a,3,.69,.59,6.2)
   tubo(crema,a,6,.69,.81,.43)
  }
 }
 for(const s of [-1,1]){
  b(piedra,s*8.47,6.97,.62,3.23,14,1.43)
  for(let j=0;j<3;j++)b(tinta,s*8.47,14+j*.49,.68,3.74-j*.84,.58,1.8-j*.31)
  b(luz,s*8.47,10,1.4,.29,5,.12)
 }
 for(let j=-2;j<=2;j++){
  vano(m,j*2.52,1.54,2.39,3.08,0x46586a)
  b(led,j*2.52,2.88,.47,1.87,.083,.12)
 }
 b(tinta,0,3.65,.94,17,.29,2.41)
 cartel('CONSTITUCIÓN',0,4.47,1.68,10.8,1.26)
 arco(bronce,0,9.5,.85,1.49,.19,.28,0,Math.PI*2,32)
}
function seccional(m){
 const {b,cartel,tubo}=m
 b(0x77727a,0,4,.16,15,8,.31,0,0)
 for(let j=-3;j<=3;j++){
  vano(m,j*2,6.4,1.23,2.27,j%3?luz:0x395675,acero,.27)
  for(let k=-1;k<=1;k++)b(tinta,j*2+k*.3,6.4,.49,.047,2.25,.07)
 }
 b(0x9d8c7e,-1.7,2.45,.36,11.6,4.91,.39,0,0)
 b(tinta,0,1.67,.59,5.38,3.35,.22)
 for(let j=-2;j<=2;j++){
  b(0x394655,j*.99,1.54,.73,.91,2.9,.06)
  b(0xf6ba35,j*.99,1.24,.79,.91,.086,.03)
 }
 for(const s of [-1,1]){
  b(luz,s*2.94,2.14,.64,.16,.99,.16)
  b(bronce,s*.16,1.13,.87,.057,.6,.12)
  for(const j of [0,1])tubo(acero,s*(2.76+j*1.39),.46,1.19,.21,.92)
 }
 b(tinta,0,3.14,1,6.21,.25,1.55)
 b(0xceffff,0,2.97,1.56,4.68,.047,.16)
 cartel('COMISARÍA',-.87,4.06,.62,5.72,1.05,'#171b23','#aa9985')
 cartel('16',2.84,4.06,.62,1.07,1.21,'#ffc249','#aa9985')
 cartel('GUARDIA',0,2.53,.78,2.18,.43)
 for(let j=0;j<21;j++)b(acero,5.55,.1+j*.15,.4,3.63,.14,.19)
 cartel('16',5.56,1.8,.51,.78,.73)
 b(luz,5.55,3.28,.58,2.46,.09,.28)
 b(0x708daf,3.67,6.79,1.32,1.4,1.11,.09)
 b(0xfff1d8,3.67,6.79,1.38,1.4,.38,.05)
 tubo(tinta,3,5.93,1.29,.042,3)
 b(acero,3.04,4.56,.89,.14,.14,.98)
}
function canal(m){
 const {b,cartel,tubo}=m
 for(let j=-3;j<=3;j++)for(let k=0;k<5;k++){
  const x=j*2.1,y=5.4+k*2.73
  vano(m,x,y,1.94,2.58,(j+k*3)%5?0x324059:0xbd936e)
 }
 for(const s of [-1,1]){
  b(0x6239be,s*6.61,9,.41,.14,18,.19)
  tubo(acero,s*5,20,.22,.15,4)
  tubo(0xff4841,s*5,22,.22,.19,.22)
  vano(m,s*4,1.66,4.81,3.25,0x342f50)
  cartel('EN VIVO',s*4,2.17,.36,2.35,.58,'#ff875d')
 }
 puerta(m,2.67,acero,0x4c4470)
 for(const y of [3.68,15.5]){
  b(tinta,0,y,.42,11.4,1.1,.36)
  cartel('TELEDERECHA   ➜',0,y,.63,10.98,1,'#cf9aff')
 }
}
export function frente(g,id,W,D,H,[titulo,color],atlas){
 const m=lote(g,titulo)
 m.eje(0,D/2)
 if(id===12)capilla(m)
 else if(id===15){
  seccional(m)
  atlas(58,-5.4,2.75,.63,2.59,2.96)
 }else if(id===9){
  terminal(m);atlas(57,0,9.5,.81,2.94,2.94)
 }else if(id===14){
  canal(m);atlas(59,-4,8.5,.4,3.6,4.64)
 }else comercio(m,id,W,H,titulo,color)
 m.fin()
}

// Contrafrentes y pasajes. Los huecos de tienda se integran en la malla de
// la manzana. El relieve fino se descarta en bloque fuera de la cuadra.
export function medianeras(g,W,D,H,tipo,caras){
 const m=lote(g,'Detalles de pasaje'),{b,eje,cartel,tubo,maceta}=m
 for(const cara of caras){
  const w=cara%2?D:W,d=(cara%2?W:D)/2,a=cara*Math.PI/2
  eje(Math.sin(a)*d,Math.cos(a)*d,a)
  const n=Math.max(1,Math.round(w/5.6)),u=w/n
  for(let j=0;j<n;j++){
   const x=(j+.5)*u-w/2
   b(tinta,x,.24,.083,u-.2,.44,.15)
   b(acero,x-u*.4,1.41,.13,.18,2.44,.2)
   b(tinta,x+u*.25,1.32,.12,.1,2.34,.16)
   b(bronce,x+u*.31,1.25,.18,.053,.53,.12)
   b(tinta,x+u*.432,1.45,.18,.26,.42,.11)
   b(led,x+u*.432,1.54,.25,.18,.07,.03)
   if((j+tipo)%3===0){
    for(let k=0;k<11;k++)b(k===8?0x72544a:acero,x-u*.071,.35+k*.179,.12,u*.57,.16,.08)
    cartel('SE ALQUILA',x-u*.074,1.61,.17,1.69,.34,'#651b26','#dbb991')
   }else for(let k=0;k<3;k++){
    b(tinta,x-u*.07,.71+k*.49,.17,u*.58,.053,.29)
    for(let h=0;h<6;h++)b([0x91653c,0x663938,0x445262][(h+j+k)%3],x-u*.29+h*u*.084,.84+k*.49,.16,u*.063,.22,.15)
   }
  }
  tubo(acero,-w*.47,H*.5,.17,.097,H)
  if(tipo===1){
   for(const s of [-1,1])for(let j=0;j<3;j++)b(piedra,s*(w*.43-j*.24),H*.5+.9,.14,.18,H-1.54-j*.48,.38)
   for(let j=0;j<3;j++)b(j===1?acero:piedra,0,H+.18+j*.31,.05,w*(.88-.22*j),.34,.71)
  }else if(tipo===2){
   for(const s of [-1,1])b(crema,s*w*.43,H/2,.15,.32,H,.21)
   for(let j=0;j<w*2;j++)b(piedra,-w/2+j*.5,H-.47,.24,.21,.24,.32)
  }else if(tipo===3)b(tinta,0,H+.14,.1,w+.14,.19,.81)
  if(H>=6.3){
   b(0x8b8384,w*.24,4,.34,1.12,.59,.53)
   for(let k=-2;k<=2;k++)b(tinta,w*.24,4+.079*k,.62,.84,.04,.04)
   if(tipo===2)maceta(-w*.31,4.13,.36,.24)
  }
 }
 const mesh=m.fin()
 mesh.userData.detalle=true
}

// Los bloques especiales también tienen laterales sobre los pasajes.
export function hoteles(g,marta){
 const m=lote(g,marta?'Hotel Sur · laterales':'Silencio · alas laterales')
 const {b,cartel,maceta,eje,tubo,arco}=m
 const muros=marta?0x485250:0x642138, alto=marta?9.64:10
 for(const s of [-1,1]){
  eje(s*7.5,0,s*Math.PI/2)
  b(muros,0,alto/2,.032,15,alto,.064,0,0)
  b(0x42323a,0,.42,.12,15,.84,.18)
  for(const y of [3.85,6.96,alto-.16]){
   b(piedra,0,y,.15,15,.18,.34)
   b(tinta,0,y-.12,.13,15,.081,.25)
  }
  for(let j=-2;j<=2;j++){
   const x=j*2.85
   b(piedra,x-1.34,alto*.5,.22,.16,alto,.29)
   for(let k=0;k<3;k++){
    const y=2.13+k*3.18
    vano(m,x,y,1.61,2.12,(k+2*j+s)%3?0x24304a:luz,tinta,.22)
    b(crema,x,y+1.12,.34,1.94,.11,.35)
    if(k===0){
     for(let i=-3;i<=3;i++)b(tinta,x+.2*i,y,.44,.041,2,.055)
    }else if(k===1&&j%2===0)balcon(m,x,y-1.04,1.87)
   }
  }
  tubo(acero,7.12,alto/2,.23,.125,alto)
  b(acero,-4.25,2.84,.36,1.23,.62,.46)
  for(let k=-2;k<=2;k++)b(tinta,-4.25,2.84+k*.088,.61,1.06,.04,.05)
 }
 eje(0,7.5)
 if(!marta){
  for(const x of [-4.8,0,4.8])for(const y of [5.52,8.52]){
   if((x===4.8&&y>6)||(x===0&&y<6))continue
   for(const s of [-1,1])b(tinta,x+s*1.56,y,.24,.09,2.23,.12)
   b(tinta,x,y,.24,.068,2.23,.12)
   if(x!==0)maceta(x-.93,y-1,.33,.25)
  }
  arco(bronce,0,1.59,.27,1.52,.085,.22)
  for(const s of [-1,1]){
   b(tinta,s*1.97,2.13,.25,.36,.76,.25)
   b(0xff7765,s*1.97,2.13,.39,.22,.61,.079)
  }
 }
 if(!marta)for(const x of [-4.74,4.74]){
  b(tinta,x,alto+.34,-6,2.61,.68,1.42)
  for(let j=0;j<6;j++)b(acero,x,alto+.09+j*.096,-5.25,2.42,.053,.14)
 }
 m.fin().userData.detalle=true
}
