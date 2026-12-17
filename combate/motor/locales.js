// Fachadas de Hornos. Las vidrieras se dibujan una vez, sin luces dinámicas.
export function locales({box,cyl,sign,mat,tex,iron,wood,paint,glass,foil,wine,black,amber,azul,edge,trim,red,green}){
 const accents=['#f85288','#5df2d1','#ffbd5a','#ff815b','#ffbd75','#ffd088','#ffcf88','#7cdbe9']
 const labels=['REPUESTOS','DE TURNO','FOTO CARNET','CAFÉ AL PASO','CORTADO','RECEPCIÓN','LA PORCIÓN','GUARDIA']
 const cache=new Map()
 function display(i,variant=0){
  const key=i+'-'+variant
  if(cache.has(key))return cache.get(key)
  const map=tex((c,w,h)=>{
   const ink='#160f20',hot=accents[i],paper='#ffe4ae'
   function rect(color,...r){c.fillStyle=color;c.fillRect(...r)}
   function disc(color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
   function type(text,x,y,size,color=paper){
    c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px sans-serif';c.fillText(text,x,y,w*.88)
   }
   const glow=c.createRadialGradient(190,210,12,190,210,420)
   glow.addColorStop(0,hot);glow.addColorStop(.52,i===1?'#275956':'#7e3431');glow.addColorStop(1,ink)
   rect(glow,0,0,w,h)
   for(let k=0;k<10;k++)rect('#1b102435',k*41,0,4,h)
   if(i<2){
    for(let j=0;j<4;j++){
     const y=202+j*99
     rect(ink,0,y,w,16);rect(hot,0,y+16,w,4)
     if(i===1){
      for(let k=0;k<9;k++){
       const x=12+41*k,H=38+(k*13+j*7)%44
       rect(k%3?paper:'#c7dedc',x,y-H,33,H)
       rect(['#e25456','#17757b','#454068'][(k+j)%3],x,y-H+8,33,11)
       rect('#333849',x+4,y-13,21,3)
      }
     }else for(let k=0;k<3;k++){
      const x=16+k*123
      rect(ink,x,y-81,108,80);rect('#413850',x+5,y-76,96,67)
      if((j+k)%2){
       disc(ink,x+52,y-44,31);disc('#987583',x+52,y-44,24);disc(ink,x+52,y-44,18)
      }else{
       rect('#122334',x+10,y-68,85,50)
       for(let f=0;f<12;f++)rect(f%3?hot:'#87eacc',x+16+6*f,y-24,4,-6-(f*19+j)%34)
      }
     }
    }
   }else if(i===2){
    for(let k=0;k<4;k++){
     const x=28+k*87,y=104+k*31
     rect('#ede1cb',x,y,76,325)
     for(let r=0;r<4;r++){
      const t=y+5+r*80
      rect(['#995467','#376078','#774b38','#675386'][k],x+5,t,66,73)
      disc(ink,x+38,t+30,18);disc(ink,x+38,t+70,26)
     }
    }
   }else if(i===6){
    for(let k=0;k<3;k++){
     const y=190+k*138
     rect(ink,0,y+42,w,18);rect(hot,0,y+42,w,3)
     for(let n=0;n<2;n++){
      c.save();c.translate(94+193*n,y);c.scale(1,.48)
      disc('#64241d',0,10,84);disc('#d88032',0,0,84);disc('#ffe3a1',0,0,74)
      for(let f=0;f<9;f++){c.rotate(.7);disc(k===1?'#405238':'#af3f27',47,0,11);disc(ink,22,8,4)}
      c.restore()
     }
    }
   }else{
    for(let k=0;k<3;k++){
     const x=62+128*k,y=100+47*(k%2)
     rect(ink,x,0,5,y);disc(paper,x,y+14,22);rect(ink,x-35,y-7,70,21)
    }
    rect('#381829',0,192,w,14)
    for(let k=0;k<4;k++){
     rect('#361e29',16+92*k,222,75,113)
     rect(k%2?hot:'#9f5242',21+92*k,227,65,103)
    }
    if(variant===1){
     rect('#361123',0,190,w,400)
     for(let j=0;j<4;j++)for(let k=0;k<7;k++){
      const x=7+53*k,y=198+j*76
      rect('#9f6646',x,y,48,63)
      rect('#392020',x+3,y+4,42,56)
      rect(paper,x+12,y+6,24,9)
      if((j+k)%3)disc('#e5a768',x+25,y+37,7)
     }
    }else if(variant===2){
     for(let k=0;k<10;k++){
      rect(k%2?'#461828':'#732439',k*38,66,39,420)
      rect('#d99b5c55',k*38,68,4,420)
     }
    }else if(i===5){
     disc(ink,192,273,60);disc(paper,192,273,53)
     rect(ink,190,234,5,40);rect(ink,192,272,27,5)
    }else if(i===7){
     rect(paper,165,214,54,134);rect(paper,125,254,134,54)
    }else{
     for(const x of (variant===3?[168]:[87,269])){
      disc(ink,x,318,25);rect(ink,x-32,341,64,98)
      rect(ink,x-83,398,172,15);rect(ink,x-4,398,8,183)
      rect(paper,x+44,378,26,19)
     }
    }
    rect(ink,0,466,w,170)
   }
   rect(ink,0,9,w,63);type(variant===1?'LLAVES':variant===2?'':variant===3?'CAFÉ CON LECHE':labels[i],w/2,55,36,hot)
   rect(ink,0,532,w,76);type(['AUDIO • TV','OBRAS SOCIALES','IMPRESIÓN','PARA LLEVAR','MEDIALUNAS','HABITACIONES','FUGAZZETA','SANTA LUCÍA'][i],w/2,579,30)
   c.transform(1,0,-.34,1,0,0)
   rect('#fff8dc19',230,0,66,h);rect('#fff8dc14',309,0,11,h)
  },384,608)
  const m=mat('Vidriera '+key,0xffffff,.42,0,map,.68)
  cache.set(key,m);return m
 }
 function shop(i){
  const frame=[iron,green,trim,wood][i]
  const accent=[red,azul,amber,amber][i]
  const door=[1.39,0,-1.39,1.39][i]
  box(frame,0,1.57,.14,4.37,2.9,.24)
  for(const x of [-1.39,0,1.39]){
   if(x===door){
    box(black,x,1.48,.27,1.26,2.58,.07)
    box(glass,x,1.61,.315,1.08,2.17,.035)
    for(const y of [.46,1.19,2.56])box(frame,x,y,.35,1.21,.085,.075)
    box(foil,x-.42,1.26,.407,.042,.52,.078)
    box(edge,x,.24,.48,1.37,.15,.69)
    box(accent,x,2.78,.36,1.11,.042,.11)
   }else{
    box(display(i),x,1.67,.3,1.29,2.19,.048)
    box(iron,x,.54,.41,1.38,.09,.38)
    if(i===0)for(let k=-3;k<=3;k++)box(foil,x+k*.18,1.67,.39,.021,2.25,.03)
    if(i===3)box(wood,x,1.12,.55,1.4,.1,.63)
   }
  }
  if(i===0){
   for(let k=0;k<6;k++)box(iron,0,2.84-k*.081,.52,4.19,.071,.08)
   for(let x of [-1.52,-.65]){
    box(black,x,.52,.76,.69,.7,.45)
    cyl(foil,x,.53,1,.24,.05,Math.PI/2);cyl(black,x,.53,1.04,.19,.05,Math.PI/2)
   }
  }else if(i===1){
   box(iron,-2,3.32,.93,.1,.1,1.64)
   for(const a of [0,Math.PI/2]){
    box(azul,-2,3.3,1.74,.95,.29,.2,a);box(azul,-2,3.3,1.74,.29,.95,.2,a)
   }
   box(foil,.97,1.27,.45,.63,.65,.14);box(black,.97,1.27,.54,.51,.32,.08)
  }else if(i===2){
   for(let k=0;k<9;k++)box(k%2?wine:paint,-1.39,1.87,.34+k%2*.04,.126,1.66,.06)
   sign('SUBE',1.3,1.1,.46,.98,.38,'#eafcff','#0064aa')
  }else{
   for(let k=0;k<15;k++)box(k%2?green:paint,(k-7)*.285,2.82,.83,.285,.066,1.13,0,.32)
   for(const x of [-1.38,0]){
    cyl(iron,x,.55,1.22,.055,.79);cyl(wood,x,.95,1.22,.31,.08)
    cyl(paint,x,1.04,1.22,.076,.11)
   }
  }
 }
 const covers=['SUR','EL ANDÉN','BARRIO','CRÓNICA','ONCE','EL DÍA'].map((title,n)=>{
  const map=tex(c=>{
   const color=['#a51224','#18335a','#215856','#b51822','#332742','#194b82'][n]
   c.fillStyle='#f5dab0';c.fillRect(0,0,128,184)
   c.fillStyle=color;c.fillRect(0,0,128,40)
   c.fillStyle='white';c.font='bold 28px sans-serif';c.fillText(title,4,31,120)
   c.fillStyle='#281e30';c.fillRect(6,46,116,8);c.fillRect(6,58,95,6)
   c.fillStyle=color;c.fillRect(6,70,116,64)
   for(let k=0;k<8;k++){
    const h=14+(n*7+k*13)%44
    c.fillStyle='#171628';c.fillRect(6+k*14,134-h,13,h)
    c.fillStyle='#de9c4f';c.fillRect(8+k*14,137-h,5,4)
   }
   c.fillStyle='#392035'
   for(let k=0;k<6;k++)for(let j=0;j<3;j++)c.fillRect(6+j*39,140+k*6,34,3)
  },128,184)
  return mat('Diario '+title,0xffffff,.86,0,map,.44)
 })
 return {shop,display,covers}
}
