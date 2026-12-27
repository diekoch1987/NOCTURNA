import {lote,tinta,bronce,acero,led,luz} from './modulos.js'
import {luces} from './noche.js'
import {numero} from './envios.js'

// Frente a la pensión de Marta. El vestíbulo se ve tras una reja de dos hojas.
export function departamentos(g){
 const {b,eje,tubo,cartel,maceta,fin}=lote(g,'Lima · viviendas')
 const rebote=luces(g)
 const piedra=0xb6987b,marfil=0xd8bfa0,verde=0x26494b,oxido=0x864438
 b(0x624348,0,6.25,-.65,15,12.5,13.7)
 b(tinta,0,12.49,0,15.28,.23,15.25)
 b(verde,0,12.72,0,14.94,.32,14.98)
 b(tinta,-3.5,13.28,2,2.12,1.3,2.12)
 tubo(0x654740,-3.5,14.54,2,2.35,1.59)
 for(let i=-1;i<=1;i++)tubo(tinta,-3.5,14.62+i*.61,2,2.39,.08)
 tubo(acero,-3.5,15.36,2,2.45,.12)
 // Paños laterales y contrafrente, sin vidrieras comerciales.
 for(let i=1;i<=3;i++){
  const a=i*Math.PI/2
  eje(Math.sin(a)*7.5,Math.cos(a)*7.5,a)
  for(let j=0;j<4;j++){
   b(0x71483e,0,.24+j*3,.04,15,.42,.14)
   for(let k=-2;k<=2;k++){
    const x=k*2.61,y=1.89+j*3
    b(tinta,x,y,.06,1.54,1.8,.17)
    b((k+2*j+i)%4===0?0xffb365:0x293648,x,y,.16,1.34,1.59,.05)
    b(tinta,x,y,.19,.064,1.69,.088)
    b(piedra,x,y-.9,.19,1.68,.09,.39)
   }
  }
 }
 eje(0,7.5)
 b(verde,0,8,-.56,15,8.9,1.12)
 for(const s of [-1,1]){
  b(verde,s*4.56,1.81,-.62,5.88,3.62,1.24)
  for(let j=0;j<9;j++)b(j<2?acero:piedra,s*4.64,.2+j*.38,.04,5.64,.361,.1)
  for(const x of [1.68,7.28]){
   b(tinta,s*x,6.26,.17,.45,12.4,.43)
   b(piedra,s*x,6.27,.3,.33,12.38,.26)
   b(bronce,s*x,7.43,.45,.072,9.85,.043)
  }
  for(const a of [3.1,5.72]){
   b(tinta,s*a,1.74,.15,1.99,2.06,.19)
   b(a===3.1?0xe99c54:0x364053,s*a,1.74,.27,1.78,1.88,.036)
   for(let k=-4;k<=4;k++)b(tinta,s*a+k*.19,1.74,.33,.046,1.93,.075)
   b(tinta,s*a,2.24,.33,1.88,.075,.08)
   b(marfil,s*a,.67,.21,2.14,.12,.49)
  }
  for(let j=0;j<3;j++){
   const y=3.54+j*2.96
   b(oxido,s*4.47,y+1.46,.07,5.43,2.92,.14,0,0)
   for(const k of [-1,1]){
    const x=s*4.48+k*1.22
    const encendido=(k+s+j*3)%4!==0
    b(tinta,x,y+1.38,.19,1.98,2.55,.21)
    b(encendido?0xffc16a:0x384459,x,y+1.38,.31,1.75,2.34,.035,0,encendido?2:1)
    for(const u of [-1,0,1])b(verde,x+u*.83,y+1.38,.36,.075,2.41,.09)
    b(tinta,x,y+2.03,.36,1.84,.079,.08)
    if(k===s||j===2)for(let h=0;h<2+j*2;h++)b(verde,x,y+2.52-h*.109,.42,1.85,.092,.08)
   }
   // Balcón corrido, barandas de hierro y jardineras.
   b(tinta,s*4.45,y,.64,5.5,.18,1.51)
   b(marfil,s*4.45,y,1.39,5.48,.114,.08)
   for(const h of [.25,.88,1.04])b(tinta,s*4.45,y+h,1.31,5.31,.05,.058)
   for(let l=-12;l<=12;l++)b(tinta,s*4.45+l*.218,y+.55,1.31,.029,.96,.045)
   for(const u of [-1,1])b(tinta,s*4.45+u*2.61,y+1.04,.79,.055,.058,1.13)
   maceta(s*(j===1?6.3:2.86),y+.1,.88,.31)
   if(j===1||s===-1&&j===2){
    b(0xaca59a,s*4.87,y+.5,.75,1.31,.75,.66)
    for(let h=0;h<5;h++)b(acero,s*4.87,y+.31+h*.094,1.1,1.13,.052,.035)
   }
  }
  b(tinta,s*1.65,2.56,.61,.3,.69,.25)
  b(luz,s*1.65,2.56,.75,.2,.54,.085)
  rebote.foco(s*1.65,2.56,8.35,2.25,2.71,0xffab45,.68,0)
 }
 // Caja de escalera de vidrio esmerilado y remate escalonado.
 for(let j=-3;j<=3;j++)b(j%2?0x558980:0x80b9a8,j*.344,8,.19,.29,8.12,.19)
 for(let j=0;j<9;j++)b(verde,0,4.02+j,.29,2.64,.078,.16)
 for(let j=0;j<3;j++)b(piedra,0,12.54+j*.31,.25,4-j,.32,.67)
 b(0x65392c,0,1.7,-1.22,3.24,3.4,.12)
 b(luz,0,1.63,-1.12,2.5,2.91,.08)
 b(tinta,0,.08,-.42,3.34,.16,1.74)
 for(let j=-6;j<=6;j++)b(tinta,j*.212,1.5,-.17,.047,2.84,.068)
 for(const h of [.47,2.33,2.88])b(verde,0,h,-.17,2.88,.1,.1)
 for(const s of [-1,1])b(bronce,s*.13,1.32,-.08,.067,.68,.09)
 b(tinta,0,3.26,.15,3.62,.59,1.74)
 cartel('LIMA  '+numero,0,3.28,1.04,2.01,.45,'#ffe5a4','#192326')
 b(luz,0,2.97,.93,3.48,.043,.083)
 b(tinta,1.66,1.46,.53,.47,.9,.18)
 b(led,1.66,1.73,.64,.33,.13,.064)
 for(const x of [1.57,1.75])for(let j=0;j<3;j++)b(bronce,x,1.53-j*.14,.64,.131,.08,.092)
 rebote.foco(0,.035,8.64,5.88,5.25,0xffac57,.71)
 rebote.fin();fin()
}
