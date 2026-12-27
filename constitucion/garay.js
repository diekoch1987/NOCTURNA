import {lote,gondola,acero,tinta,bronce,luz,led} from './modulos.js'

export function vidrierasGaray(root){
 const m=lote(root,'Garay · despacho y hornos'),{b,eje,tubo,cartel,fin}=m
 for(const [x,z,a] of [[8,-17,-Math.PI/2],[17,-8,0]]){
  eje(x,z,a)
  for(const u of [-4,0,4]){
   b(0xffcf85,u,1.65,-1.44,3.96,2.1,.06,0,2)
   b(0x352538,u,2.68,-.65,4,.08,1.66)
   b(0x66647b,u,.74,-.48,4,.1,1.37)
   for(const s of [-1,1]){
    b(acero,u+s*1.87,1.67,-.64,.12,2,1.6)
    b(bronce,u+s*.85,2.43,-.43,.034,.48,.035)
    tubo(0x412633,u+s*.85,2.21,-.43,.56,.17)
    tubo(0xffedb1,u+s*.85,2.11,-.43,.41,.065)
   }
   if(!u){
    gondola(m,-1.07,.93,-.86,1.3,3)
    cartel('FUGAZZETA',.74,1.64,-.89,1.61,.38)
    continue
   }
   b(acero,u,1,-.9,3.46,.52,.84)
   for(let j=-1;j<=1;j++){
    const v=u+j*.97
    b(tinta,v,1.55,-1,.94,.55,.52)
    b(0xffab4c,v,1.55,-.72,.81,.29,.04)
    b(0xffed95,v,1.44,-.68,.74,.05,.04)
    tubo(0xa8a6aa,v,1.28,-.36,.72,.036)
    tubo(0xe79738,v,1.33,-.36,.67,.069)
    tubo(luz,v,1.374,-.36,.57,.025)
    for(let n=0;n<6;n++)tubo(0xc64222,v+Math.sin(n)*.2,1.39,-.36+Math.cos(n)*.2,.08,.015)
   }
   b(0xffb54d,u,.84,-.03,3.55,.047,.04)
  }
 }
 eje(9.5,-9.5,-Math.PI/4)
 b(0x624336,0,.025,-5.51,4.11,.03,11.1)
 for(const a of [-1,1])for(const j of [1.52,4.21,6.9]){
  const u=a*1.56
  b(tinta,u,.48,-j,.14,.96,.14)
  b(bronce,u,.99,-j,1.23,.1,1.18)
  b(tinta,u,3.52,-j,.044,2.52,.044)
  tubo(0x9d4926,u,2.36,-j,.69,.23)
  tubo(luz,u,2.22,-j,.52,.063)
 }
 fin()
}
export function almacen(g){
 const m=lote(g,'El Fantasma · heladera y golosinas'),{b,cartel,tubo}=m
 for(const s of [-1,1]){
  const x=s*2.37
  b(tinta,x,1.89,7.13,1.11,1.52,.48)
  gondola(m,x,1.22,7.36,.88)
  cartel(s>0?'VLOOD':'PULSO',x,2.56,7.52,1,.18,'#92faff')
  for(const j of [-1,1])b(led,x+.51*j,1.87,7.48,.027,1.4,.045)
  gondola(m,s*1.21,1.28,7.08,1.02,3)
  for(let i=0;i<5;i++){
   const u=s*(.71+i*.2)
   tubo(tinta,u,1.26,7.59,.18,.18)
   tubo(i%2?0xec4246:0xfdb036,u,1.34,7.59,.17,.14)
   tubo(luz,u,1.43,7.59,.18,.045)
   b([0xed612b,0xbaa937,0xe84e76][i%3],u,2.39,7.45,.18,.34,.15,.17*Math.sin(i))
   b(luz,u,2.43,7.535,.154,.056,.02)
  }
 }
 cartel('RECARGAS',3.59,2.38,7.57,1,.26)
 m.fin()
}
export function recreativas(sala,obst){
 const {b,eje,cartel,tubo,fin}=lote(sala,'Fichines · línea de máquinas')
 eje(15.8,-9,Math.PI)
 const titulos=['ORBITAL','DOBLE KO','RUTA 11','FUGA']
 for(let i=0;i<4;i++){
  const x=(i-1.5)*1.33,c=[led,0xff503a,luz,0xbf8aff][i]
  obst(15.8-x,-9,1.23,1.28)
  b(tinta,x,.5,0,1.07,1,.92)
  b(0x28263c,x,1.43,-.13,1.12,.98,.63)
  b(c,x,1.48,.2,.88,.69,.035)
  b(0x19182a,x,1.48,.234,.81,.62,.045)
  for(let j=0;j<7;j++)b(c,x+Math.sin(j*16+i)*.32,1.24+j*.084,.265,.136,.057,.02)
  b(bronce,x,1.01,.45,1.12,.13,.52)
  tubo(c,x-.28,1.16,.53,.075,.21)
  for(const u of [.12,.29])tubo(c,x+u,1.1,.55,.1,.06)
  cartel(titulos[i],x,1.99,.28,1.12,.28)
  b(c,x,.54,.475,.11,.04,.04)
  b(tinta,x,2.03,-.09,1.14,.31,.69)
  b(acero,x,2.56,-.69,.041,1.35,.055)
 }
 b(acero,0,3.14,-.69,6,.082,.11)
 b(0xff9236,0,2.89,-.61,5.8,.065,.08)
 fin()
}
export function instalaciones(techo){
 const {b,tubo,maceta,cartel,fin}=lote(techo,'Azotea · servicios')
 for(const x of [20.32,21.68])for(const z of [-11.68,-10.32])b(acero,x,.53,z,.11,1.06,.11)
 b(tinta,21,1,-11,2.18,.16,2.18)
 tubo(0x32405d,21,1.91,-11,2,1.78)
 for(const y of [1.24,1.79,2.41,2.78])tubo(acero,21,y,-11,2.06,.095)
 tubo(tinta,21,2.89,-11,1.26,.18)
 tubo(bronce,22.09,1.04,-11,.12,2.08)
 b(acero,22.04,.1,-13,.2,.2,4)
 tubo(tinta,22,2.19,-15,.082,4.38)
 for(let j=0;j<6;j++)b(acero,22,4.17-j*.22,-15,1.95-.2*j,.04,.04,.1)
 for(const x of [12,13,14])maceta(x,0,-8.56,.46)
 for(const x of [21,22.73])b(acero,x,1.19,-20.5,.11,2.38,.14)
 b(acero,21.86,2.37,-20.5,1.9,.28,.2)
 cartel('SALIDA',21.86,2.37,-20.391,1.04,.25,'#fff','#165348')
 b(led,21.86,2.21,-20.49,.89,.045,.12)
 fin()
}

// El acceso del guion queda abierto hasta que exista el rompecabezas.
export function acceso(root){
 const {b,eje,cartel,fin}=lote(root,'Reja de servicio · abierta')
 eje(21.94,-24,Math.PI/2)
 for(const s of [-1,1])b(acero,s*.91,1.32,0,.098,2.64,.15)
 b(acero,0,2.65,0,1.94,.26,.18)
 cartel('BILLAR  ↑',0,2.64,.098,1.22,.23)
 b(tinta,.87,1.26,.12,.24,.46,.19)
 b(led,.87,1.35,.225,.16,.12,.035)
 b(0x83ffb1,.87,1.17,.224,.14,.032,.036)
 for(let j=0;j<9;j++)b(tinta,-.87,1.19,.13+j*.19,.044,2.31,.043)
 for(const y of [.11,1.09,2.31])b(acero,-.87,y,.89,.074,.084,1.71)
 fin()
}
