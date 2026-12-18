import './rules.js'
import './lab-config.js'
export function combate(stage){
const $=id=>document.getElementById(id)
const prologueState={tutorialCombatActive:false},combatVis={effects:[]},qte={}
const combatSession=CombatRules.createSession(),rollRange=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
let player,practice='',clock=0,queue=[],paused=false,done=true,enabled=false,caption=0
function setTimeout(fn,ms){queue.push({fn,at:clock+ms})}
const panel=$('viñeta')
const title=document.createElement('b')
panel.append(title)
let firstTurn, shot
// El reloj del combate también controla la funda. Pausar congela la secuencia.
let sedTransition=null, recoverSed=false, stored=true
function resetSed(){
 sedTransition=null
 recoverSed=false
 stored=true
 stage.setSed('stored',0)
}
function moveSed(mode,next){
 const duration=mode==='store'?530:stored&&firstTurn?1250:850
 sedTransition={mode,start:clock,duration}
 stage.setSed(mode,0)
 setTimeout(()=>{
  sedTransition=null
  stored=mode==='store'
  stage.setSed(stored?'stored':'ready',1)
  next()
 },duration)
}
function restoreSed(next){
 if(!recoverSed)return next()
 recoverSed=false
 const draw=()=>moveSed('draw',next)
 if(stored)draw()
 else moveSed('store',draw)
}
function cut(id,label,duration,next){
 const img=panel.querySelectorAll('img')[id-1]
 if(!img.naturalWidth||matchMedia('(prefers-reduced-motion: reduce)').matches)return next()
 for(const item of panel.querySelectorAll('img'))item.hidden=item!==img
 title.textContent=label
 panel.dataset.id=id
 panel.hidden=false
 shot={at:clock,duration,img}
 renderCut()
 setTimeout(()=>{panel.hidden=true;shot=null;next()},duration)
}
function renderCut(){
 if(!shot)return
 const t=(clock-shot.at)/shot.duration
 const enter=Math.max(0,1-t/.22),exit=Math.max(0,(t-.76)/.24)
 panel.style.opacity=1-enter-exit
 panel.style.transform='translateX('+(exit*exit*55-enter*enter*48)+'%)'
 shot.img.style.transform='scale('+(1.02+t*.08)+')'
}
function notice(text){$('feedback').textContent=text;caption=clock+1150}
let shimmer=null
function banner(text,time,fn,category){
 const b={title:text.toUpperCase(),sub:'',category,start:clock,time}
 shimmer=b
 setTimeout(()=>{if(shimmer===b)shimmer=null;if(fn)fn()},time)
 return b
}
function showBulletTimeBanner(title,sub,color,n,fn,options={}){
 const text=title.replace(/^[^A-ZÁÉÍÓÚ¡¿]+/u,'')
 const category=sub?'ESTADO':options.style==='TURN_BIG'?'INICIATIVA':
   text.includes('¡')?'APERTURA':'ACCIÓN RIVAL'
 banner(text,sub?980:740,fn,category).sub=sub
}
function applyGreenChromaKey(rawImg, maskBottomLeftBoot) {
  const off = document.createElement('canvas');
  off.width = rawImg.width;
  off.height = rawImg.height;
  const octx = off.getContext('2d');
  octx.drawImage(rawImg, 0, 0);

  const w = off.width, h = off.height;
  const imgData = octx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const px = (i / 4) % w;
    const py = Math.floor((i / 4) / w);

    if (maskBottomLeftBoot === 'BALACERA_YELLOW') {
      // Recorta la zona encerrada en amarillo (bota inferior izquierda + mano extra con culata) sin tocar el brazo ni el torso
      if (px < w * 0.455 && py > h * 0.565) {
        d[i + 3] = 0;
        continue;
      }
    } else if (maskBottomLeftBoot && px < w * 0.24 && py > h * 0.62) {
      d[i + 3] = 0;
      continue;
    }

    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (g > 75 && g > r * 1.24 && g > b * 1.24) {
      d[i + 3] = 0;
    } else if (g > 55 && g > r * 1.1 && g > b * 1.1) {
      d[i + 1] = Math.min(r, b);
      if (g - Math.max(r, b) > 22) d[i + 3] = 0;
    }
  }

  const alphaCopy = new Uint8ClampedArray(w * h);
  for (let p = 0; p < w * h; p++) alphaCopy[p] = d[p * 4 + 3];

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (alphaCopy[idx] === 0) continue;
      const p4 = idx * 4;
      const r = d[p4], g = d[p4 + 1], b = d[p4 + 2];
      if (g > r + 8 && g > b + 8) {
        if (alphaCopy[idx - 1] === 0 || alphaCopy[idx + 1] === 0 ||
            alphaCopy[idx - w] === 0 || alphaCopy[idx + w] === 0) {
          d[p4 + 3] = 0;
        }
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}
// Respaldo. Rótulo vectorial basado en la lámina de referencia. Lienzo de 1280 × 720.
const queSangrenAsset={loaded:false,source:null}
function prepararRotulo(){
 if(!queSangrenAsset.loaded && stage.rotuloOriginal?.naturalWidth){
  queSangrenAsset.source=applyGreenChromaKey(stage.rotuloOriginal,false)
  queSangrenAsset.loaded=true
  return
 }
 if(queSangrenAsset.loaded||typeof Path2D==='undefined')return
 const off=document.createElement('canvas')
 off.width=1280;off.height=720
 const c=off.getContext('2d')
 c.fillStyle='#af0100'
 const E='M0 6 L101 0 95 47 51 53 44 106 89 96 84 134 37 153 32 214 100 177 91 227 7 277 0 214 Z'
 const N='M0 280 L1 6 29 0 75 138 78 -16 106 -23 99 282 78 266 33 119 28 272Z'
 function glyph(x,y,path){c.save();c.translate(x,y);c.fill(new Path2D(path),'evenodd');c.restore()}
 glyph(0,0,'M142 106 Q206 129 190 273 L168 356 198 462 136 427 69 422 24 353 Q15 208 109 107Z M118 182 Q53 221 73 345 L103 358 99 282 140 299 Q147 206 118 182Z')
 glyph(0,0,'M204 159 L245 145 231 351 Q260 335 261 152 L290 132 286 366 Q225 451 201 394Z')
 glyph(293,145,E)
 glyph(0,0,'M542 157 L522 213 Q470 144 478 242 L531 315 Q561 407 437 451 L427 364 Q520 391 480 330 L437 282 Q401 95 542 157Z')
 glyph(0,0,'M540 424 L579 138 609 132 663 435 617 409 609 336 575 354 566 420Z M588 296 L596 222 605 279Z')
 glyph(648,130,N)
 glyph(0,0,'M885 136 L865 181 Q801 157 807 305 Q812 365 845 346 L846 295 818 278 889 238 882 394 Q778 479 763 297 Q749 106 885 136Z')
 glyph(0,0,'M891 159 Q1038 101 953 295 L1002 423 955 418 922 314 916 417 889 409Z M922 253 Q966 176 922 194Z')
 glyph(985,135,E);glyph(1085,127,N)
 glyph(0,0,'M1212 97 Q1264 72 1265 119 L1230 337 1209 350Z M1226 368 Q1275 369 1236 450 Q1174 446 1226 368Z')
 const drips=[[53,376,459,9],[90,410,510,10],[112,515,551,6],[124,409,457,5],[157,401,627,12],[180,426,517,4],[225,387,484,8],[258,387,416,4],[306,389,512,11],[347,375,437,7],[380,354,397,6],[443,407,477,7],[466,412,596,11],[466,611,636,6],[496,398,461,6],[561,403,521,10],[594,333,388,4],[655,393,575,8],[681,342,462,6],[750,372,484,8],[810,384,520,10],[832,536,576,6],[853,391,479,6],[908,395,492,11],[982,403,613,12],[1039,362,478,7],[1111,367,537,11],[1167,374,468,7],[1224,427,556,10],[1243,428,487,5]]
 for(const [x,y,b,r] of drips){
  c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-r*.3,y+18,x-r*.3,b-r*3)
  c.bezierCurveTo(x-r*2,b+r,x+r*2,b+r,x+r*.3,b-r*3)
  c.quadraticCurveTo(x+r*.3,y+18,x+r,y);c.fill()
 }
 // Bordes de tinta irregulares, estables entre cuadros.
 const data=c.getImageData(0,0,1280,720),src=data.data.slice()
 for(let y=80;y<650;y++)for(let x=8;x<1273;x++){
  const i=(y*1280+x)*4
  const u=x+Math.round(2*Math.sin(y*.21)+Math.sin(y*1.2+x*.3))
  const v=y+Math.round(3*Math.sin(x*.19)+1.5*Math.cos(x*1.1))
  data.data[i]=175;data.data[i+1]=1;data.data[i+3]=src[(v*1280+u)*4+3]
 }
 c.putImageData(data,0,0)
 queSangrenAsset.source=off;queSangrenAsset.loaded=true
}
// --- EFECTO 16-BIT DE 'QUE SANGREN!' CON SALIDA EN ZOOM IN CINEMÁTICO ---
const bloodMeltIntro = {
  active: false,
  timer: 0,
  duration: 112,
  fadeFactor: 0,
  callbackFired: false,
  offCanvas: null,
  dripTips: [],
  drops: [],
  exactColor: '#af0100',
  onDone: null
};

function sampleQueSangrenDripTips(srcCanvas) {
  if (!srcCanvas || !srcCanvas.getContext) return;
  const w = srcCanvas.width, h = srcCanvas.height;
  const sctx = srcCanvas.getContext('2d');
  const data = sctx.getImageData(0, 0, w, h).data;

  let sumR = 0, sumG = 0, sumB = 0, cnt = 0;
  // Centro visual de la tinta, sin contar el margen transparente ni las gotas animadas.
  let mass=0, moment=0
  for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){
    const alpha=data[(y*w+x)*4+3]
    mass+=alpha
    moment+=alpha*y
  }
  bloodMeltIntro.centerY=mass?moment/(mass*h):.5
  const tips = [];
  const stepX = Math.max(4, Math.floor(w / 95));

  for (let x = 0; x < w; x += stepX) {
    let bottomY = -1;
    for (let y = h - 1; y >= 0; y--) {
      const idx = (y * w + x) * 4;
      if (data[idx + 3] > 180) {
        bottomY = y;
        if (cnt < 600) {
          sumR += data[idx];
          sumG += data[idx + 1];
          sumB += data[idx + 2];
          cnt++;
        }
        break;
      }
    }
    if (bottomY > Math.floor(h * 0.45)) {
      tips.push({ nx: x / w, ny: bottomY / h });
    }
  }

  if (cnt > 0) {
    const r = Math.round(sumR / cnt);
    const g = Math.round(sumG / cnt);
    const b = Math.round(sumB / cnt);
    bloodMeltIntro.exactColor = 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  bloodMeltIntro.dripTips = tips;
}

function startBloodMeltIntro(onDoneCallback) {
  prepararRotulo()
  if(!queSangrenAsset.loaded){setTimeout(onDoneCallback,98*1000/60);return}
  stage.intro?.(1)
  bloodMeltIntro.active = true;
  bloodMeltIntro.timer = bloodMeltIntro.duration;
  bloodMeltIntro.fadeFactor = 1.0;
  bloodMeltIntro.callbackFired = false;
  bloodMeltIntro.drops = [];
  bloodMeltIntro.onDone = onDoneCallback || null;

  if (queSangrenAsset.loaded && queSangrenAsset.source) {
    if (bloodMeltIntro.dripTips.length === 0) sampleQueSangrenDripTips(queSangrenAsset.source);
    bloodMeltIntro.offCanvas = queSangrenAsset.source;
  } else {
    const off = document.createElement('canvas');
    off.width = 436;
    off.height = 225;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.save();
    octx.translate(218, 112);
    octx.scale(0.86, 2.05);
    octx.font = '900 58px Georgia, serif';
    octx.fillStyle = bloodMeltIntro.exactColor;
    octx.fillText('QUE SANGREN!', 0, 0);
    octx.restore();
    bloodMeltIntro.offCanvas = off;
  }
}

function updateAndDrawBloodMeltIntro() {
  if (!bloodMeltIntro.active || !bloodMeltIntro.offCanvas) return;

  bloodMeltIntro.timer--;
  const elapsed = bloodMeltIntro.duration - bloodMeltIntro.timer;
  const holdEnd = 62;
  const zoomDur = bloodMeltIntro.duration - holdEnd; // 50 frames de Zoom In acelerado

  let zoomScale = 1.0;
  let textAlpha = 1.0;

  if (elapsed < 6) {
    // Entrada de impacto repentino
    const tIn = elapsed / 6;
    zoomScale = 1.36 - tIn * 0.36;
    bloodMeltIntro.fadeFactor = 1.0;
  } else if (elapsed < holdEnd) {
    // Permanencia tensa con leve acercamiento continuo
    const hProg = (elapsed - 6) / (holdEnd - 6);
    zoomScale = 1.0 + hProg * 0.05;
    bloodMeltIntro.fadeFactor = 1.0;
  } else {
    // Salida en ZOOM IN cinemático atravesando la pantalla hasta desaparecer
    const zProg = Math.min(1, (elapsed - holdEnd) / zoomDur);
    const accel = Math.pow(zProg, 2.9);
    zoomScale = 1.05 + accel * 11.5;
    textAlpha = zProg < 0.32 ? 1.0 : Math.max(0, 1 - Math.pow((zProg - 0.32) / 0.68, 1.55));
    bloodMeltIntro.fadeFactor = Math.max(0, 1 - Math.pow(zProg, 1.4));
  }

  if (!bloodMeltIntro.callbackFired && bloodMeltIntro.timer <= 14) {
    bloodMeltIntro.callbackFired = true;
    const cb = bloodMeltIntro.onDone;
    bloodMeltIntro.onDone = null;
    if (cb) cb();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const impactShakeX = elapsed < 6 ? (Math.random() - 0.5) * (9 - elapsed) : 0;
  const impactShakeY = elapsed < 6 ? (Math.random() - 0.5) * (7 - elapsed) : 0;

  const drawW = 834;
  const drawH = Math.round(drawW * (bloodMeltIntro.offCanvas.height / bloodMeltIntro.offCanvas.width));
  const startX = (850 - drawW) / 2;
  const baseY = Math.round(canvas.height / 2 - drawH * (bloodMeltIntro.centerY ?? .5));

  // Gotas sutiles cayendo solo durante la permanencia antes del zoom in
  if (elapsed >= 4 && elapsed < holdEnd - 4) {
    for (let s = 0; s < 2; s++) {
      let dx, dy;
      if (bloodMeltIntro.dripTips.length > 0) {
        const tip = bloodMeltIntro.dripTips[Math.floor(Math.random() * bloodMeltIntro.dripTips.length)];
        dx = startX + tip.nx * drawW;
        dy = baseY + tip.ny * drawH;
      } else {
        dx = startX + 35 + Math.random() * (drawW - 70);
        dy = baseY + drawH * (0.62 + Math.random() * 0.25);
      }
      bloodMeltIntro.drops.push({
        x: dx, y: dy,
        vy: 1.3 + Math.random() * 2.2,
        w: 3 + Math.floor(Math.random() * 3),
        h: 7 + Math.floor(Math.random() * 8)
      });
    }
  }

  if (textAlpha > 0.008) {
    ctx.save();
    ctx.globalAlpha = textAlpha;
    ctx.translate(425 + impactShakeX, canvas.height / 2 + impactShakeY);
    ctx.scale(zoomScale, zoomScale);
    ctx.translate(-425, -canvas.height / 2);

    ctx.fillStyle = bloodMeltIntro.exactColor;
    for (let i = bloodMeltIntro.drops.length - 1; i >= 0; i--) {
      const dr = bloodMeltIntro.drops[i];
      dr.y += dr.vy;
      dr.vy += 0.30;
      if (dr.y < canvas.height + 24) {
        ctx.fillRect(Math.round(dr.x - dr.w / 2), Math.round(dr.y), dr.w, Math.round(dr.h + dr.vy * 0.8));
        ctx.beginPath();
        ctx.arc(Math.round(dr.x), Math.round(dr.y + dr.h + dr.vy * 0.8), dr.w * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        bloodMeltIntro.drops.splice(i, 1);
      }
    }

    ctx.drawImage(bloodMeltIntro.offCanvas, startX, baseY, drawW, drawH);
    ctx.restore();
  }
  ctx.restore();

  if (bloodMeltIntro.timer <= 0) {
    bloodMeltIntro.active = false;
    bloodMeltIntro.fadeFactor = 0;
  }
}

const cutinState = {
  active: false,
  timer: 0,
  duration: 64,
  blurAmount: 0,
  onDone: null, startMs: 0
};

function triggerPerfectParryCutin(onDoneCallback) {
  cutinState.active = true;
  cutinState.timer = cutinState.duration;
  cutinState.startMs=clock
  $('headline').textContent='¡DEVUELTO! 3 / 3'
  $('callout').hidden=true
  cutinState.blurAmount = 0;
  cutinState.onDone = onDoneCallback || null;
}
function drawFullScreenParryCutin() {
  if (!cutinState.active) return;

  // v91: tiempo real, sin cámara lenta en móviles que pierden fotogramas.
  const sinceStart = Math.max(0, clock - cutinState.startMs);
  const prog = Math.min(1, sinceStart / (cutinState.duration * (1000/60)));
  cutinState.timer = Math.max(0, cutinState.duration * (1-prog));

  let offsetX = 0;
  let alpha = 1;
  let scaleX = 1.0;
  let scaleY = 1.0;

  if (prog < 0.11) {
    // Entrada relámpago instantánea con impulso elástico
    const tIn = prog / 0.11;
    const easeOut = 1 - Math.pow(1 - tIn, 4);
    offsetX = -680 * (1 - easeOut);
    alpha = Math.min(1, tIn * 1.6);
    scaleX = 1.18 - 0.18 * easeOut;
    scaleY = 0.93 + 0.07 * easeOut;
    cutinState.blurAmount = 0;
  } else if (prog > 0.76) {
    // Salida súper rápida y dinámica (whip-out acelerado)
    const tOut = (prog - 0.76) / 0.24;
    const easeIn = Math.pow(tOut, 3.2);
    offsetX = 1080 * easeIn;
    alpha = Math.max(0, 1 - Math.pow(tOut, 1.8));
    scaleX = 1.05 + 0.31 * easeIn;
    scaleY = 1.05 - 0.19 * easeIn;
    cutinState.blurAmount = 0;
  } else {
    const midProg = (prog - 0.11) / 0.65;
    scaleX = 1.0 + midProg * 0.05;
    scaleY = 1.0 + midProg * 0.05;
    cutinState.blurAmount = 0;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(5, 4, 10, ' + (0.42 * alpha) + ')';
  fillStage();

  ctx.strokeStyle = 'rgba(255, 234, 0, ' + (0.18 * alpha) + ')';
  ctx.lineWidth = 2;
  for (let l = 0; l < 7; l++) {
    const ly = 70 + l * 58;
    const lx = ((performance.now() * 1.4 + l * 130) % (canvas.width + 300)) - 200 - gutter;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 180, ly); ctx.stroke();
  }

  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(425 + offsetX, canvas.height / 2);
  ctx.scale(scaleX, scaleY);
  ctx.translate(-425, -canvas.height / 2);

  if(typeof Path2D!=="undefined"){

  ctx.save()
  const cover=canvas.width/850
  ctx.translate(425,224)
  ctx.scale(cover,cover)
  ctx.translate(-425,-224)
  ctx.fillStyle='#bc0835'
  ctx.fill(new Path2D('M0 160L850 22V342L0 462Z'))
  ctx.fillStyle='#170917'
  ctx.fill(new Path2D('M0 190L850 29V295L0 455Z'))
  if(stage.sprites?.[2]){
    ctx.save()
    ctx.scale(850/1672,480/941)
    // Mantener la silueta y dejar el espacio inferior libre para la devolución.
    ctx.clip(new Path2D('M0 0H1672V941H0V820H506L520 723L516 648L501 600L510 556L0 421Z'))
    ctx.drawImage(stage.sprites[2],0,0)
    ctx.restore()
  }
  ctx.save()
  ctx.translate(262,281)
  const pulse=Math.exp(-Math.abs(prog-.17)*9)
  ctx.scale(.52+pulse,.52+pulse)
  ctx.rotate((prog-.16)*.56)
  ctx.shadowColor='#ffad18'
  ctx.shadowBlur=14
  ctx.fillStyle='#fffde2'
  ctx.fill(new Path2D('M-150 0L-9 -4L0 -96L7 -4L150 0L7 4L0 96L-8 4Z'))
  ctx.restore()
  ctx.restore()
  ctx.transform(1,-.07,-.18,1,-gutter,0)
  ctx.fillStyle='#ed123c'
  ctx.fillRect(110,392,262,56)
  ctx.fillStyle='#fff5df'
  ctx.font='36px Anton, sans-serif'
  ctx.textAlign='left'
  ctx.fillText('¡DEVUELTO!   3 / 3',125,435)
  }
  ctx.restore()
  if (cutinState.timer <= 0) {
    cutinState.active=false
    $('callout').hidden=true
    $('callout').style.cssText='' 
    cutinState.blurAmount = 0;
    const doneCb = cutinState.onDone;
    cutinState.onDone = null;
    if (doneCb) doneCb();
  }
}
const ink='#100c17',paper='#fff1dc',red='#f21c46'
const reduceFX=matchMedia('(prefers-reduced-motion: reduce)')
function ribbon(x,y,w,h,color,cut=14){
 ctx.fillStyle=color
 ctx.beginPath()
 ctx.moveTo(x+cut,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-cut,y+h);ctx.lineTo(x,y+h)
 ctx.fill()
}
function lettering(text,x,y,size,color,width,align='center'){
 ctx.font=size+'px Anton, sans-serif'
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color
 ctx.fillText(text,x,y,width)
}
function drawFloatingShimmerBanner(b,centerY){
 const t=reduceFX.matches ? .5 : (clock-b.start)/b.time
 const enter=Math.max(0,1-t/.24),exit=Math.max(0,(t-.76)/.24)
 const rival=b.title.includes('ENEMIG')||b.category==='ACCIÓN RIVAL'||b.category==='IMPACTO'||b.sub?.startsWith('PIERDES ')
 const blood=b.category==='SANGRE'
 const image=stage.banners[blood?2:rival?1:0]
 const direction=rival?-1:1
 const slide=direction*(exit*exit-enter*enter)*(860+gutter)
 const pop=reduceFX.matches?1:1+.055*Math.sin(Math.min(1,t/.48)*Math.PI)
 ctx.save()
 ctx.translate(425+slide,centerY-12)
 ctx.scale(pop,pop)
 ctx.drawImage(image,-390,-130,780,260)
 ctx.save()
 ctx.translate(38,1)
 ctx.rotate(-.064)
 ctx.transform(1,0,-.11,1,0,0)
 const size=b.category==='INICIATIVA'?57:49
 lettering(b.title,2,2,size,red,445)
 lettering(b.title,0,0,size,ink,445)
 ctx.restore()
 if(b.sub){
  ribbon(-233,48,466,38,red)
  lettering(b.sub,0,68,23,paper,414)
 }
 ctx.restore()
}

const triggerHaptic=pattern=>{if(navigator.userActivation?.isActive)navigator.vibrate?.(pattern)}
const spawnNocturnaBloodFx=()=>{},triggerCombatImpactBulletTime=()=>stage.flash()
const triggerVampireActionAnim=()=>stage.gesture()
let meleeUntil=0
function animateMelee(a,b,special,dir,impact,end,double=false){
 const attacker=a==='PLAYER'?player:a
 const plan=stage.lunge(attacker,b||player,dir,special,double)
 meleeUntil=clock+plan.duration*1000
 setTimeout(()=>{stage.flash()
 const x=b?b.combatX+28:194,y=b?b.combatY-58:285
 combatVis.effects.push({type:b?'FX_SLASH':'BATON_SHOCK',x,y,isCrimson:special,slashDir:dir,timer:32,maxTimer:32})
 if(special)spawnCrimsonThunderEffect(x,y)
 impact(plan)},plan.contact*1000)
 if(end)setTimeout(end,plan.duration*1000)
}
function animateSingleShurikenThrow(target,cb){stage.flash();setTimeout(cb,115)}
function getActiveTargetEnemy(){return combatSession.activeTarget()}
function spawnBodyDamageText(who,isPlayer,num,kind,label){
 const el=document.createElement('div');el.className='number '+kind
 el.textContent=num+' '+(kind==='STUN'?'POSTURA':kind==='BLOOD'?'🩸':'')+' '+label
 el.style.left=(who===player?23:who.slot===0?51:75)+'%'
 el.style.top=(kind==='STUN'?46:kind==='BLOOD'?57:36)+'%'
 $('floats').append(el);setTimeout(()=>el.remove(),1100)
 if(kind==='HP_DMG'&&Number(num)<0){
  stage.hurt(who,-Number(num))
  if(who===player&&Number(num)<0)react('hurt')
 }
}
const groups=['attack','blood','items']
let currentDeck='',guardIntro=false
function inspectingMenu(){return !!currentDeck||guardIntro}
function deck(key='',back=false){
 currentDeck=key
 $('targets').classList.toggle('menu-view',inspectingMenu())
 stage.menu(key,back)
 $('mainDeck').hidden=!!key
 $('subDeck').hidden=!key
 for(const group of groups)$(group+'Deck').hidden=key!==group
 if(key)$('returnMenu').textContent='‹  '+$(key+'Menu').firstChild.textContent+'   /   Volver'
}
for(const group of groups)$(group+'Menu').onclick=()=>{if(enabled&&!paused)deck(group)}
$('returnMenu').onclick=()=>deck('',true)
function setPlayerMenuEnabled(v){if(v)guardIntro=false;deck();enabled=v;$('commands').hidden=!v;updateCombatUI()}
let picked=null
function bars(a,full=false){
 return [['Salud',a.hp,a.maxHp,'#56ed95'],['Postura',a.stun,a.maxStun,'#ffdc40'],['Sangre',a.blood,a.maxBlood,'#ff2144']].map(([label,n,max,color])=>{
  const value=Math.max(0,n)
  return (full?'<div class="measure">'+label+'<span>'+value+' / '+max+'</span></div>':'')+
   '<i style="--tone:'+color+';--level:'+Math.min(100,value/max*100)+'%"></i>'
 }).join('')
}
function inspectActor(a){
 const profile=[
  ['Independiente','Alterna entre técnicas de sangre y ataques con SED.'],
  ['Banda de la Corona','Patrulla las calles de Constitución. Se reconoce por sus gafas ámbar.'],
  ['Banda de la Corona','Se ocupa de los cobros del barrio. Lleva la corona bordada en el pasamontañas.']
 ][a.slot+1]
 const status=[a.stunnedTurns&&'Aturdimiento',a.hemorrhageTurns&&'Marca hemática',a.grenadeDebuffTurns&&'Vulnerable',a.defending&&'En guardia'].filter(Boolean).join(' · ')||'En pie'
 $('details').innerHTML='<h2>'+a.name+'</h2><small>AFILIACIÓN / '+profile[0]+'</small>'+bars(a,true)+
  '<p><b>ESTADO</b> '+status+'</p><p><b>DEBILIDAD</b> Sin identificar</p><p>'+profile[1]+'</p>'
 $('dossier').hidden=false
 stage.inspect(a.slot+1)
 $('backInfo').focus()
}
function closeInfo(){
 $('dossier').hidden=true
 stage.inspect(null)
}
$('dossier').onclick=e=>{if(e.target===$('dossier')||e.target===$('backInfo'))closeInfo()}
// Conservamos cada ficha entre actualizaciones para animar el cambio de posición.
const turnStrip=$('order')
const portraits=new Map()
let skipped=null
function renderTurns(){
 const {order,index}=combatSession
 const actors=order.map((_,i)=>order[(index+i)%order.length].actor).filter(a=>a.hp>0)
 for(const [actor,node] of portraits){
  if(actors.includes(actor))continue
  portraits.delete(actor)
  node.remove()
 }
 const labels=[]
 actors.forEach((actor,i)=>{
  let node=portraits.get(actor)
  if(!node){
   node=document.createElement('span')
   node.className='turn-face'
   node.dataset.slot=actor.slot
   const face=actor===player?panel.querySelectorAll('img')[1]:$('guard'+actor.slot)
   const img=face.cloneNode(false)
   img.removeAttribute('id');img.removeAttribute('style');img.hidden=false;img.alt=''
   const frame=document.createElement('span')
   frame.append(img);node.append(frame)
   portraits.set(actor,node);turnStrip.append(node)
  }
  const lost=actor===skipped||actor.stunnedTurns>0
  const label=actor.name+(lost?' · Aturdimiento, pierde el turno':i===0?' · En turno':'')
  labels.push(label)
  node.title=label
  node.style.setProperty('--place',i)
  node.classList.toggle('current',i===0)
  node.classList.toggle('lost',lost)
 })
 const label='Orden de turnos. '+labels.join(', ')
 if(turnStrip.getAttribute('aria-label')!==label)turnStrip.setAttribute('aria-label',label)
}
function updateCombatUI(){
 getActiveTargetEnemy()
 if(!enabled || picked!==combatSession.selected)picked=null
 $('targets').innerHTML=[player,...combatSession.enemies].filter(a=>a.hp>0).map(a=>
  '<button data-i="'+a.slot+'" aria-label="'+a.name+'" '+(!enabled&&!guardIntro?'disabled':'')+'><span class="meters">'+bars(a)+(a.slot===picked?'<strong>+</strong>':'')+'</span></button>'
 ).join('')
 stage.mark(picked)
 renderTurns()
 $('mark').disabled=player.blood<20;$('crimson').disabled=player.blood<35
 for(let k of ['hp','blood']){$(k).disabled=!player.items[k];$(k).querySelector('small').textContent=(k==='hp'?'+40':'+50')+'  /  × '+player.items[k]}
 stage.sync(player,combatSession.enemies,combatSession.selected)
}
$('targets').onclick=e=>{
 const btn=e.target.closest('[data-i]')
 if((!enabled&&!guardIntro)||!btn||btn.disabled)return
 if(paused||done)return
 const i=Number(btn.dataset.i)
 if(i===-1 || inspectingMenu() || picked===i)return inspectActor(i===-1?player:combatSession.enemies[i])
 picked=combatSession.selected=i
 updateCombatUI()
}
$('battle').addEventListener('click',e=>{
 if(currentDeck!=='items'||!enabled||paused||done||!$('dossier').hidden||e.target.closest('#commands,#pause,nocturna-pantalla'))return
 const id=stage.itemAt(e.clientX,e.clientY)
 if(id){e.stopPropagation();$(id).click()}
},true)
const commands={katana:()=>playerAttack('KATANA'),stars:()=>playerAttack('SHURIKEN'),crimson:()=>playerBloodSkill('CRIMSON'),drain:()=>playerBloodSkill('DRAIN'),mark:()=>playerBloodSkill('BLOOD_MARK'),defend:playerDefend,hp:()=>playerUseItem('HP'),blood:()=>playerUseItem('BLOOD')}
for(const [id,fn] of Object.entries(commands))$(id).onclick=()=>{
 if(!enabled||done||paused)return
 recoverSed=id!=='defend'
 if(id==='hp'||id==='blood'){
  enabled=false
  $('commands').hidden=true
  stage.selectItem(id)
  setTimeout(()=>{
   stage.selectItem('')
   deck('',true)
   stage.closeItems(()=>moveSed('store',fn))
  },320)
  return
 }
 if(['stars','drain','mark'].includes(id)){
  setPlayerMenuEnabled(false)
  if(id==='drain'||id==='mark')banner($(id).firstChild.textContent.toUpperCase(),525,null,'SANGRE')
  moveSed('store',fn)
  return
 }
 if(id==='crimson'){
  setPlayerMenuEnabled(false)
  const label=$(id).firstChild.textContent.toUpperCase()
  if(panel.querySelector('img').naturalWidth&&!reduceFX.matches)cut(1,label,780,fn)
  else banner(label,780,fn,'SANGRE')
 }else fn()
}
function checkEndCombat(){
 if(done)return true
 const result=CombatRules.result(player,combatSession.enemies)
 if(result==='ACTIVE')return false
 stage.guard(false);stage.focus('')
 done=true;queue=[];setPlayerMenuEnabled(false)
 $('callout').hidden=true;$('timing-container').className=''
 $('result').dataset.end=result
 $('config').hidden=false;$('result').textContent=result==='VICTORY'?'VICTORIA':'DERROTA'
 $('start').textContent='Otra ronda';$('pause').hidden=true
 return true
}
function start(){
 closeInfo();picked=null
 delete $('result').dataset.end
 $('battle').classList.remove('announcing')
 guardIntro=false;done=false;paused=false;clock=0;meleeUntil=0;queue=[];resetPads();qte.active=false;bloodDrainMG.active=false;balaceraMinigame.active=false
 $('config').hidden=true;$('pause').hidden=false;$('pause').textContent='Ⅱ';$('challenge').hidden=true;$('floats').replaceChildren();$('feedback').textContent='';$('timing-container').className=''
 const level=$('difficulty').value,advantage=$('entry').value
 practice=$('practice').value
 const enemies=CombatLabConfig.encounter({difficulty:level,enemies:+$('countLab').value}).enemies.map((e,i)=>({...e,name:i?'COBRADOR':'MAFIOSO',slot:i,maxHp:e.hp,stun:30,maxStun:30,blood:40,maxBlood:100,bloodVials:2,hemorrhageTurns:0,stunnedTurns:0,combatX:i?594:371,combatY:291}))
 player={name:'NOCTURNA',slot:-1,hp:100,maxHp:100,stun:30,maxStun:30,def:9,spd:15,blood:40,maxBlood:100,items:{hp:2,blood:2},defending:false,stunnedTurns:0,grenadeDebuffTurns:0}
 combatSession.begin(player,enemies,advantage,enemies[0],rollRange)
 skipped=null;portraits.clear();turnStrip.replaceChildren()
 firstTurn=true;stage.reset();setPlayerMenuEnabled(false);opening(advantage)
}
$('start').onclick=start
function pause(){
 if(done)return
 paused=!paused;$('paused').hidden=!paused
}
$('pause').onclick=pause;$('resume').onclick=pause
$('quit').onclick=()=>{panel.hidden=true;shot=null;done=true;paused=false;queue=[];resetPads();qte.active=false
 for(const id of ['paused','pause','commands','challenge','callout'])$(id).hidden=true
 $('timing-container').className='';$('config').hidden=false;$('result').textContent='COMBATE'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&!done)pause()})
function tap(e){
 if(done||paused)return
 if(qte.active)triggerActiveDefense(e)
 else if(bloodDrainMG.active)pumpBloodDrainVial()
}
$('btn-active-def').onpointerdown=tap
window.onkeydown=e=>{if(e.repeat)return;if((qte.active||bloodDrainMG.active)&&['Space','Enter','KeyK','ShiftLeft'].includes(e.code)){e.preventDefault();tap(e)}if(e.code==='Escape'){if(!$('dossier').hidden&&!paused)return closeInfo();if(currentDeck&&!paused)deck('',true);else pause()}}
function frame(ms){
 if(paused||!$("dossier").hidden)return
 if(done){stage.stepAttack(Math.min(ms,90)/1000);return}
 const dt=Math.min(ms,90);clock+=dt;stage.stepAttack(dt/1000);renderCut()
 if(sedTransition){
  const {mode,start,duration}=sedTransition
  stage.setSed(mode,Math.min(1,(clock-start)/duration))
 }
 const ready=queue.filter(t=>t.at<=clock);queue=queue.filter(t=>t.at>clock)
 for(const {fn} of ready)if(!done)fn()
 if(done)return
 if(clock>caption)$('feedback').textContent=''
 if(qte.active){
  qte.progress=(clock-qte.started)*qte.speed*.06
  $('timing-cursor').style.left=Math.min(100,qte.progress)+'%'
  $('timing-container').classList.toggle('in-sweet-spot',qte.progress>=58&&qte.progress<=91)
  if(qte.progress>=100)finishActiveDefense(false)
 }
 renderPads(dt)
 const close=pads.some(m=>m.active)||qte.active||cutinState.active
 stage.focus?.(close?'action':shimmer||shot?'banner':'')
}

function opening(advantage){
  startBloodMeltIntro(()=>moveSed('draw',()=>resolveOpening(advantage)))
}
function resolveOpening(advantage){
  const target=getActiveTargetEnemy()
  const proceedAfterOpening=()=>{
   if(advantage==='STEALTH_ADVANTAGE'||advantage==='PLAYER_ADVANTAGE')setTimeout(()=>restoreSed(processCurrentTurn),Math.max(500,meleeUntil-clock))
   else restoreSed(processCurrentTurn)
  }
  recoverSed=advantage!=='NEUTRAL'
    if (advantage === 'STEALTH_ADVANTAGE') {
      player.blood = Math.min(player.maxBlood, player.blood + 15);
      spawnBodyDamageText(player, true, '+15', 'BLOOD', 'SIGILO');
      updateCombatUI();
      showBulletTimeBanner('🗡️ ¡EMBOSCADA SIGILOSA!', '', '#ffea00', 95, function() {
        animateMelee('PLAYER', target, false, 'CROSS', function() {
          const raw = rollRange(22, 28);
          const dmg = Math.max(1, raw - target.def);
          const stunDmg = rollRange(14, 19);
          target.hp -= dmg;
          spawnBodyDamageText(target, false, '-' + dmg, 'HP_DMG', '');
          spawnBodyDamageText(target, false, '-' + stunDmg, 'STUN', '');
          applyStun(target, stunDmg);
          updateCombatUI();
          if (!checkEndCombat()) proceedAfterOpening();
        });
      }, { stackable: false });
    } else if (advantage === 'PLAYER_ADVANTAGE') {
      showBulletTimeBanner('🛡️ ¡BLOQUEO PERFECTO!', '', '#cbd5e1', 95, function() {
        animateMelee('PLAYER', target, false, 'CROSS', function() {
          const raw = rollRange(17, 24);
          const dmg = Math.max(1, raw - target.def);
          const stunDmg = rollRange(10, 15);
          target.hp -= dmg;
          spawnBodyDamageText(target, false, '-' + dmg, 'HP_DMG', '');
          spawnBodyDamageText(target, false, '-' + stunDmg, 'STUN', '');
          applyStun(target, stunDmg);
          updateCombatUI();
          if (!checkEndCombat()) proceedAfterOpening();
        });
      }, { stackable: false, style: 'METAL' });
    } else if (advantage === 'ENEMY_ADVANTAGE') {
      showBulletTimeBanner('⚠️ ¡EMBOSCADA ENEMIGA!', '', '#0088ff', 95, function() {
        applyStun('PLAYER', 10);
        spawnBodyDamageText(player, true, '-10', 'STUN', 'EMBOSCADA');
        updateCombatUI();
        proceedAfterOpening();
      }, { stackable: false, style: 'SIREN' });
    } else {
      proceedAfterOpening();
    }
}

function applyStun(target, amount) {
  if (target === 'PLAYER') {
    if (player.stunnedTurns > 0) return;
    if (CombatRules.posture(player, amount)) {
      if (prologueState.tutorialCombatActive && player.hp <= 0) return;
      triggerHaptic([30, 25, 50, 25, 110]);
      showBulletTimeBanner('⚡ ¡POSTURA ROTA!', 'PIERDES EL SIGUIENTE TURNO', '#ff2a6d', 105, null, { stackable: true });
    }
  } else if (target) {
    if (target.stunnedTurns > 0) return;
    if (CombatRules.posture(target, amount)) {
      target.postureRecoveryUntil = 0;
      target.shootTimer = 0; target.batonTimer = 0;
      if (target.hp <= 0) return;
      triggerHaptic([30, 25, 50, 25, 110]);
      showBulletTimeBanner('⚡ ¡POSTURA ROTA!', 'PIERDE EL SIGUIENTE TURNO', '#ffea00', 105, null, { stackable: true });
    }
  }
}
function advanceTurnQueue() {
  if(clock<meleeUntil)return setTimeout(advanceTurnQueue,meleeUntil-clock)
  if (checkEndCombat()) return;
  const finishedEntry = combatSession.current();
  if (finishedEntry && finishedEntry.type === 'PLAYER' && player.grenadeDebuffTurns > 0) {
    player.grenadeDebuffTurns--;
  }
  skipped=null
  combatSession.advance();
  renderTurns()
  // Con las manos en guardia, SED permanece en la funda durante los turnos rivales.
  if(player.defending){
    recoverSed=false
    if(combatSession.current()?.type==='PLAYER'){
      player.defending=false
      stage.guard(false)
      return moveSed('draw',processCurrentTurn)
    }
    return processCurrentTurn()
  }
  restoreSed(processCurrentTurn);
}

function processCurrentTurn() {
  if (checkEndCombat()) return;
  const entry = combatSession.current();
  if (!entry) return;
  if (entry.type === 'PLAYER') {
    startPlayerTurn();
  } else {
    if (!entry.actor || entry.actor.hp <= 0) { advanceTurnQueue(); return; }
    enemyTurn(entry.actor);
  }
}

function startPlayerTurn() {
  stage.guard?.(false)
  if (player.stunnedTurns > 0) {
    skipped=player
    notice('Aturdida · perdés el turno');player.stunnedTurns--; player.stun = player.maxStun;
    spawnBodyDamageText(player, true, '+30', 'STUN', 'RECUPERADA');
    updateCombatUI();
    setPlayerMenuEnabled(false);
    setTimeout(advanceTurnQueue, 450);
    return;
  }

  triggerHaptic(22);
  const ready=()=>setPlayerMenuEnabled(true)
  function enterTurn(){
    if(!firstTurn)return ready()
    firstTurn=false
    if(reduceFX.matches)return banner('TU TURNO',810,ready,'INICIATIVA')
    return cut(2,'TU TURNO',810,ready)
  }
  if(prologueState.tutorialCombatActive&&!tutorialCombatState.introHintShown)return showTutorialHintModal(enterTurn)
  enterTurn()
}

function checkBloodMarkContagion(deadTarget) {
  if (!deadTarget || deadTarget.hp > 0 || deadTarget.hemorrhageTurns <= 0) return;
  deadTarget.hemorrhageTurns = 0;
  for (let i = 0; i < combatSession.enemies.length; i++) {
    const other = combatSession.enemies[i];
    if (other && other !== deadTarget && other.hp > 0) {
      other.hemorrhageTurns = 2;
      player.blood = Math.min(player.maxBlood, player.blood + 15);
      spawnBodyDamageText(other, false, '👁️ CONTAGIO', 'BLOOD', 'MARCA HEREDADA');
      spawnBodyDamageText(player, true, '+15', 'BLOOD', 'COSECHA');
      break;
    }
  }
}

function applySingleDamageStep(target, rawDmg, rawStun, isBloodSkill, bonusDmg, customTag) {
  if (!target || target.hp <= 0) return;
  const hit = CombatRules.hit({ target, rawDmg, rawStun, isBloodSkill, bonusDmg, customTag, single: true });
  const {dmg, stunDmg, label: subLabel} = hit;
  const dmgCategory = 'HP_DMG';
  if (hit.consumeMark) target.hemorrhageTurns = 0;
  if (hit.heal) {
    player.hp = Math.min(player.maxHp, player.hp + hit.heal);
    spawnBodyDamageText(player, true, '+4', 'HP_HEAL', 'SIFÓN');
  }

  target.hp -= dmg;
  spawnBodyDamageText(target, false, '-' + dmg, dmgCategory, subLabel);
  spawnBodyDamageText(target, false, '-' + stunDmg, 'STUN', '');

  if (target.stunnedTurns === 0) applyStun(target, stunDmg);
  checkBloodMarkContagion(target);
  updateCombatUI();
}

function resolveHitOnEnemy(target, rawDmg, rawStun, isBloodSkill, bonusDmg) {
  if (!target) return;
  const hit = CombatRules.hit({ target, rawDmg, rawStun, isBloodSkill, bonusDmg });
  const {dmg, stunDmg, label: subLabel} = hit;
  const dmgCategory = 'HP_DMG';
  if (hit.consumeMark) target.hemorrhageTurns = 0;
  if (hit.heal) {
    player.hp = Math.min(player.maxHp, player.hp + hit.heal);
    spawnBodyDamageText(player, true, '+4', 'HP_HEAL', 'SIFÓN');
  }

  target.hp -= dmg;
  spawnBodyDamageText(target, false, '-' + dmg, dmgCategory, subLabel);
  spawnBodyDamageText(target, false, '-' + stunDmg, 'STUN', '');

  if (target.stunnedTurns === 0) applyStun(target, stunDmg);
  checkBloodMarkContagion(target);
  updateCombatUI();

  if (!checkEndCombat()) setTimeout(advanceTurnQueue, 820);
}

// --- ATAQUE KATANA (2 TAJOS) Y SHURIKEN (3 BLANCOS DE PRECISIÓN) ---
function playerAttack(weapon) {
  player.defending = false;
  setPlayerMenuEnabled(false);
  const target = getActiveTargetEnemy();
  if (!target) return;

  if (weapon === 'KATANA') {
    const totalRaw = rollRange(18, 24);
    const totalStun = rollRange(4, 8);
    const slash1Dmg = Math.floor(totalRaw / 2);
    const slash2Dmg = totalRaw - slash1Dmg;
    const slash1Stun = Math.max(2, Math.floor(totalStun / 2));
    const slash2Stun = Math.max(2, totalStun - slash1Stun);

    // Encadena Tajo 1 y Tajo 2 directamente sin cuelgues intermedios y luego ejecuta la ráfaga de cortes
    startKatanaSlashMinigame(0, function(hit1) {
      startKatanaSlashMinigame(1, function(hit2) {
        if (!hit1 && !hit2) {
          spawnBodyDamageText(target, false, 'FALLO', 'BLOCK', 'SIN CORTE');
          if (!checkEndCombat()) setTimeout(advanceTurnQueue, 480);
          return;
        }
        if (hit1 && hit2) {
          animateMelee('PLAYER', target, false, 'DOWN', function(plan) {
            applySingleDamageStep(target, slash1Dmg, slash1Stun, false, 0, 'TAJO 1/2');
            setTimeout(function() {
              if (target.hp > 0) {
                // Segundo contacto: el cuadro c=3 y el efecto nacen juntos.
                if (combatVis.playerMeleePose) {
                  combatVis.playerMeleePose.secondImpactUntil = performance.now() + 170;
                }
                const hit2X = target.combatX + 28, hit2Y = target.combatY - 58;
                combatVis.effects.push({
                  type: 'FX_SLASH', slashDir: 'UP',
                  x: hit2X, y: hit2Y,
                  color: '#e51c42', timer: 28, maxTimer: 28
                });

                spawnNocturnaBloodFx(hit2X,hit2Y,target.combatX+26,target.combatY-1);
                triggerCombatImpactBulletTime(58, target.combatX + 20, target.combatY - 56);
                target.shake = 18; target.hurtTimer = 30;
                applySingleDamageStep(target, slash2Dmg, slash2Stun, false, 0, 'TAJO 2/2');
              }
            }, (plan.second+.83-plan.contact)*1000);
          }, function() {
            if (!checkEndCombat()) setTimeout(advanceTurnQueue, 320);
          }, true);
        } else {
          const singleDmg = hit1 ? slash1Dmg : slash2Dmg;
          const singleStun = hit1 ? slash1Stun : slash2Stun;
          const singleDir = hit1 ? 'DOWN' : 'UP';
          const singleTag = hit1 ? 'TAJO 1/2' : 'TAJO 2/2';
          animateMelee('PLAYER', target, false, singleDir, function() {
            applySingleDamageStep(target, singleDmg, singleStun, false, 0, singleTag);
          }, function() {
            if (!checkEndCombat()) setTimeout(advanceTurnQueue, 480);
          });
        }
      });
    });
  } else {
    const totalRaw = rollRange(18, 24);
    const totalStun = rollRange(14, 20);
    const dmgParts = [];
    const stunParts = [];
    for (let k = 0; k < 5; k++) {
      dmgParts.push(Math.floor(totalRaw / 5) + (k < (totalRaw % 5) ? 1 : 0));
      stunParts.push(Math.floor(totalStun / 5) + (k < (totalStun % 5) ? 1 : 0));
    }

    startShurikenPrecisionMinigame(function(hitResults) {
      const hitIndices = [];
      for (let i = 0; i < hitResults.length; i++) {
        if (hitResults[i]) hitIndices.push(i);
      }

      if (hitIndices.length === 0) {
        triggerVampireActionAnim('SHURIKEN', 32);
        spawnBodyDamageText(target, false, 'FALLO', 'BLOCK', '0 / 5 IMPACTOS');
        if (!checkEndCombat()) setTimeout(advanceTurnQueue, 720);
        return;
      }

      let seq = 0;
      function throwNextHitShuriken() {
        if (seq >= hitIndices.length || target.hp <= 0) {
          if (!checkEndCombat()) setTimeout(advanceTurnQueue, 680);
          return;
        }
        const partIdx = hitIndices[seq];
        animateSingleShurikenThrow(target, function() {
          applySingleDamageStep(target, dmgParts[partIdx], stunParts[partIdx], false, 0, 'SHURIKEN ' + (partIdx + 1) + '/5');
          seq++;
          setTimeout(throwNextHitShuriken, 125);
        });
      }

      throwNextHitShuriken();
    });
  }
}

function playerBloodSkill(skill) {
  player.defending = false;
  setPlayerMenuEnabled(false);
  const target = getActiveTargetEnemy();
  if (!target) return;

  if (skill === 'DRAIN') {
    startBloodDrainMinigame(target, function(result) {
      if (result.failed) {
        combatVis.pShake = 18;
        player.hurtTimer = 26;
        player.hp = Math.max(1, player.hp - 14);
        triggerHaptic([120, 40, 150]);
        spawnBodyDamageText(player, true, '-14', 'HP_DMG', result.underfill ? '¡CARGA INSUFICIENTE!' : '¡VIAL DERRAMADO!');
        updateCombatUI();
        if (!checkEndCombat()) setTimeout(advanceTurnQueue, 820);
      } else {
        const gainBlood = Math.max(10, Math.round(result.fillRatio * 48));
        const gainHp = Math.max(4, Math.round(result.fillRatio * 18));
        animateMelee('PLAYER', target, false, 'CROSS', function() {
          player.blood = Math.min(player.maxBlood, player.blood + gainBlood);
          player.hp = Math.min(player.maxHp, player.hp + gainHp);
          spawnBodyDamageText(player, true, '+' + gainHp, 'HP_HEAL', '');
          spawnBodyDamageText(player, true, '+' + gainBlood, 'BLOOD', '');
          resolveHitOnEnemy(target, rollRange(8, 14), rollRange(3, 6), true, result.isOptimal ? 4 : 0);
        });
      }
    });
  } else if (skill === 'CRIMSON') {
    if (player.blood < 35) return;
    player.blood -= 35;
    spawnBodyDamageText(player, true, '-35', 'BLOOD', 'TAJO CARMESÍ');
    updateCombatUI();

    startCrimsonRuneMinigame(function(runeSuccess) {
      const bonus = runeSuccess ? 5 : 0;
      animateMelee('PLAYER', target, true, 'CROSS', function() {
        resolveHitOnEnemy(target, rollRange(28, 38), rollRange(14, 20), true, bonus);
      });
    });
  } else if (skill === 'BLOOD_MARK') {
    if (player.blood < 20) return;
    player.blood -= 20;
    target.hemorrhageTurns = 2;
    triggerVampireActionAnim('SHURIKEN', 34);
    triggerHaptic([30, 20, 60]);
    for (let k = 0; k < 22; k++) {
      spawnWallSpark(target.combatX + 30, target.combatY - 58, (Math.random() - 0.5) * 4, '#ff1e4d');
    }
    spawnBodyDamageText(player, true, '-20', 'BLOOD', 'MARCA HEMÁTICA');
    spawnBodyDamageText(target, false, '👁️ MARCADO', 'BLOOD', 'SIFÓN + DETONA CARMESÍ');
    const markDmg = Math.max(2, rollRange(7, 11) - Math.floor(target.def * 0.5));
    target.hp -= markDmg;
    target.shake = 10;
    target.hurtTimer = 16;
    spawnBodyDamageText(target, false, '-' + markDmg, 'HP_DMG', '');
    spawnBodyDamageText(target, false, '-6', 'STUN', '');
    if (target.stunnedTurns === 0) applyStun(target, 6);
    checkBloodMarkContagion(target);
    updateCombatUI();
    if (!checkEndCombat()) setTimeout(advanceTurnQueue, 820);
  }
}

function playerDefend() {
  guardIntro=true
  stage.guard?.(true)
  player.defending = true;
  combatVis.defensePulse = 32;
  combatVis.defenseReadyAt = performance.now();
  triggerHaptic([28,18,45]);
  player.stun = Math.min(player.maxStun, player.stun + 10);
  setPlayerMenuEnabled(false);
  spawnBodyDamageText(player, true, '+10', 'STUN', 'GUARDIA');
  updateCombatUI();
  moveSed('store',()=>setTimeout(()=>{
    stage.holdGuard(()=>{
      guardIntro=false
      deck()
      updateCombatUI()
      advanceTurnQueue()
    })
  }, 900))
}

function playerUseItem(type) {
  player.defending = false;
  setPlayerMenuEnabled(false);
  if (type === 'HP' && player.items.hp > 0) {
    player.items.hp--; player.hp = Math.min(player.maxHp, player.hp + 40);
    spawnBodyDamageText(player, true, '+40', 'HP_HEAL', 'VIAL VIDA');
  } else if (type === 'BLOOD' && player.items.blood > 0) {
    player.items.blood--; player.blood = Math.min(player.maxBlood, player.blood + 50);
    spawnBodyDamageText(player, true, '+50', 'BLOOD', 'VIAL SANGRE');
  }
  updateCombatUI();
  setTimeout(advanceTurnQueue, 650);
}

function startActiveDefense(labelText, speedOverride, callback) {
  qte.started=clock; qte.active = true; qte.progress = 0; qte.speed = speedOverride || 1.55;
  qte.resolved = false; qte.onComplete = callback;
  const timingCont = document.getElementById('timing-container');
  timingCont.classList.remove('mode-blood', 'hit-success', 'hit-miss', 'in-sweet-spot');
  timingCont.classList.add('mode-metal');
  // CACHIPORRAZO: misma barra grande, mismo look y transiciones que BALACERA.
  timingCont.classList.toggle('balacera-large', balaceraMinigame.active || /CACHIPORRA/i.test(labelText || ''));
  document.getElementById('timing-label').innerText = labelText || 'DEFENSA ACTIVA';
  document.getElementById('timing-cursor').style.left = '0%';
  timingCont.classList.add('visible');
  document.getElementById('btn-active-def').classList.add('ready');
}

function triggerActiveDefense(e) {
  if (e) e.preventDefault();
  if (bloodDrainMG.active) { pumpBloodDrainVial(e); return; }
  if (!qte.active || qte.resolved) return;
  const hit = qte.progress >= 58 && qte.progress <= 91;
  const timingCont = document.getElementById('timing-container');
  if (timingCont) {
    timingCont.classList.remove('in-sweet-spot');
    if (hit) {
      timingCont.style.setProperty('--hit-pos', Math.min(94, Math.max(58, qte.progress)).toFixed(1) + '%');
      timingCont.classList.add('hit-success');
      triggerHaptic([28, 18, 65]);
    } else {
      timingCont.classList.add('hit-miss');
      triggerHaptic(75);
    }
  }
  finishActiveDefense(hit);
}

// Un solo pulso por impacto, sincronizado con el reloj de combate.
let pulseId=0
function react(kind){
 const battle=$('battle'),id=++pulseId
 battle.dataset.reaction=kind
 setTimeout(()=>{if(pulseId===id)delete battle.dataset.reaction},320)
}
function finishActiveDefense(success) {
  react(success?'block':'hurt')
  qte.resolved = true; qte.active = false;
  const timingCont = document.getElementById('timing-container');
  if (timingCont) {
    timingCont.classList.remove('in-sweet-spot');
    if (!success && !timingCont.classList.contains('hit-miss')) {
      timingCont.classList.add('hit-miss');
    }
  }
  setTimeout(function() {
    if (!qte.active && timingCont) {
      timingCont.classList.remove('visible', 'hit-success', 'hit-miss');
    }
  }, success ? 220 : 150);
  document.getElementById('btn-active-def').classList.remove('ready');
  if (qte.onComplete) qte.onComplete(success);
}

function chooseAdaptiveEnemyAttack(enemyActor) {
  if(practice==='STUN_GRENADE'&&enemyActor.blood<40)return enemyActor.bloodVials?'BLOOD_VIAL':'BATON_STRIKE';return practice || CombatRules.enemyAction(enemyActor, player);
}

function executeEnemyBloodVial(enemyActor) {
  if (!enemyActor || enemyActor.bloodVials <= 0) {
    executeEnemyBatonAttack(enemyActor);
    return;
  }
  enemyActor.bloodVials--;
  const gain = 45;
  enemyActor.blood = Math.min(enemyActor.maxBlood || 100, (enemyActor.blood || 0) + gain);
  for (let k = 0; k < 14; k++) {
    spawnWallSpark(enemyActor.combatX + 30, enemyActor.combatY - 62, 1, '#ff1e4d');
  }
  spawnBodyDamageText(enemyActor, false, '+' + gain, 'BLOOD', 'VIAL SANGRE');
  updateCombatUI();
  setTimeout(advanceTurnQueue, 700);
}

function executeEnemyStunGrenade(enemyActor) {
  if (enemyActor) {
    enemyActor.blood = Math.max(0, (enemyActor.blood || 0) - 40);
    spawnBodyDamageText(enemyActor, false, '-40', 'BLOOD', 'GRANADA');
    updateCombatUI();
  }

  startGrenadeMistMinigame(enemyActor, function(res) {
    const defused = !!(res && res.defused);
    const speedRatio = (res && typeof res.speedRatio === 'number') ? res.speedRatio : 0;

    // La granada SIEMPRE inflige daño de impacto a salud y postura (tanto a Nocturna como a Noemi en Nivel 0)
    const raw = rollRange(14, 19);
    let dmg = Math.max(4, raw - Math.floor(player.def * 0.5));
    let stunDmg = rollRange(11, 15);
    if (player.defending) {
      dmg = Math.max(2, Math.floor(dmg * 0.65));
      stunDmg = Math.max(4, Math.floor(stunDmg * 0.65));
    }
    if (player.grenadeDebuffTurns > 0) {
      dmg = Math.round(dmg * 1.5);
      stunDmg = Math.round(stunDmg * 1.25);
    }

    if (prologueState.tutorialCombatActive && tutorialCombatState.enemyTurnsTaken >= 3) {
      const extraTutDmg = tutorialCombatState.enemyTurnsTaken === 3 ? 14 : (tutorialCombatState.enemyTurnsTaken === 4 ? 28 : 65);
      dmg += extraTutDmg;
    }

    combatVis.pShake = defused ? 13 : 19;
    player.hurtTimer = defused ? 20 : 28;
    triggerCombatImpactBulletTime(defused ? 40 : 56, 305, 290);
    player.hp -= dmg;

    if (defused) {
      // Desactivación parcial: evita la penalización de los siguientes 2 turnos; cuanto más rápido, menor daño de postura
      const speedMitigation = Math.round(speedRatio * 4);
      stunDmg = Math.max(5, stunDmg - speedMitigation);
      const tag = speedRatio >= 0.55 ? 'DESACT. RÁPIDA' : 'SIN PENALIZACIÓN';
      spawnBodyDamageText(player, true, '-' + dmg, 'HP_DMG', tag);
      spawnBodyDamageText(player, true, '-' + stunDmg, 'STUN', '');
      if (player.stunnedTurns === 0) applyStun('PLAYER', stunDmg);
    } else {
      // Falla la desactivación: sufre daño normal, aturdimiento y penalización por 2 turnos (+50% salud, +25% postura)
      player.grenadeDebuffTurns = 2;
      spawnBodyDamageText(player, true, '-' + dmg, 'HP_DMG', 'GRANADA +50% 2T');
      if (player.stunnedTurns === 0) {
        const stunDrop = Math.max(stunDmg, player.stun);
        spawnBodyDamageText(player, true, '-' + stunDrop, 'STUN', 'ATURDIDA');
        applyStun('PLAYER', stunDrop);
      }
    }

    updateCombatUI();
    if (!checkEndCombat()) setTimeout(advanceTurnQueue, 700);
  });
}

function executeEnemyBatonAttack(enemyActor) {
  startActiveDefense('BLOQUEAR CACHIPORRA', 1.5, function(activeBlocked) {
    animateMelee(enemyActor, null, false, 'CROSS', function() {
      const raw = rollRange(16, 23);
      let dmg = Math.max(1, raw - player.def);
      let stunDmg = rollRange(4, 7);
      let cat = 'HP_DMG'; let tag = '';

      if (player.stunnedTurns > 0) { dmg *= 2; tag = 'x2 ATURDIDA'; }
      if (player.defending) { dmg = Math.max(1, Math.floor(dmg * 0.5)); stunDmg = Math.max(1, Math.floor(stunDmg * 0.5)); }
      if (activeBlocked) {
        dmg = Math.max(1, Math.floor(dmg * 0.75));
        stunDmg = Math.max(1, Math.floor(stunDmg * 0.5));
        cat = 'HP_DMG'; tag = 'BLOQUEADO';
        combatVis.effects.push({type:'DEFENSE_PARRY',x:335,y:278,timer:17,maxTimer:17});
      }

      // Penalización activa de Granada de Aturdimiento (+50% daño a salud, +25% a postura)
      if (player.grenadeDebuffTurns > 0) {
        dmg = Math.round(dmg * 1.5);
        stunDmg = Math.max(1, Math.round(stunDmg * 1.25));
        tag = tag ? (tag + ' +50%') : 'VULNERABLE +50%';
      }

      // CACHIPORRAZO llena un poco la barra de sangre del enemigo
      if (enemyActor) {
        const bloodGain = 18;
        enemyActor.blood = Math.min(enemyActor.maxBlood || 100, (enemyActor.blood || 0) + bloodGain);
        spawnBodyDamageText(enemyActor, false, '+' + bloodGain, 'BLOOD', '');
      }

      if (prologueState.tutorialCombatActive && tutorialCombatState.enemyTurnsTaken >= 3) {
        const extraTutDmg = tutorialCombatState.enemyTurnsTaken === 3 ? 16 : (tutorialCombatState.enemyTurnsTaken === 4 ? 32 : 70);
        dmg += extraTutDmg;
      }
      player.hp -= dmg;
      spawnBodyDamageText(player, true, '-' + dmg, cat, tag);
      spawnBodyDamageText(player, true, '-' + stunDmg, 'STUN', '');

      if (player.stunnedTurns === 0) applyStun('PLAYER', stunDmg);
      updateCombatUI();

      if (!checkEndCombat()) setTimeout(advanceTurnQueue, 820);
    });
  });
}

function executeEnemyBurstPistol(enemyActor) {
  const totalRawHealth = rollRange(11, 14);
  const totalStun = rollRange(16, 21);

  const shotHealth = [
    Math.max(1, Math.floor(totalRawHealth / 3)),
    Math.max(1, Math.floor(totalRawHealth / 3)),
    Math.max(1, totalRawHealth - Math.floor(totalRawHealth / 3) * 2)
  ];
  const shotStun = [
    Math.max(4, Math.floor(totalStun / 3)),
    Math.max(4, Math.floor(totalStun / 3)),
    Math.max(5, totalStun - Math.floor(totalStun / 3) * 2)
  ];

  let blockedCount = 0;
  let shotIndex = 0;

  const slot=enemyActor.slot
  Object.assign(balaceraEnemyAsset,{slot,name:enemyActor.name,source:burstArt[slot],loaded:true})
  if(!burstArt[slot])assignPortrait(balaceraEnemyAsset,enemyActor)
  startBalaceraOverlay();

  const shotSpeeds = [2.25, 2.45, 2.70];

  function fireNextBullet() {
    if (shotIndex >= 3 || player.hp <= 0 || !enemyActor || enemyActor.hp <= 0) {
      stopBalaceraOverlay();
      if (!checkEndCombat()) setTimeout(advanceTurnQueue, 420);
      return;
    }

    const currentShot = shotIndex;
    const isThirdShot = currentShot === 2;
    balaceraMinigame.shotIndex = currentShot;

    startActiveDefense('BLOQUEO ACTIVO — TIRO ' + (currentShot + 1) + ' / 3', shotSpeeds[currentShot], function(activeBlocked) {
      if (activeBlocked) blockedCount++;
      // En el combate tutorial se ignora bloqueo_corte
      const reflectThirdShot = !prologueState.tutorialCombatActive && isThirdShot && blockedCount === 3;

      // Dispara visualmente la pistola en el primer plano en el instante exacto del Sweet Spot
      triggerBalaceraShotVisual(currentShot, activeBlocked);

      let dmg = Math.max(1, shotHealth[currentShot] - Math.floor(player.def * 0.45));
      let stunDmg = shotStun[currentShot];

      if (reflectThirdShot) {
        // Sincronización precisa del 3er acierto (3/3):
        // ~115ms después del fogonazo (justo cuando la bala choca en primer plano), irrumpe la protagonista cortando la pantalla
        triggerHaptic([35, 20, 80, 20, 120]);
        setTimeout(function() {
          stopBalaceraOverlay();
          triggerPerfectParryCutin(function() {
            // Al salir la protagonista, la bala devuelta impacta directamente al enemigo
            const startX = enemyActor.combatX + 20, startY = enemyActor.combatY - 74;
            combatVis.effects.push({
              type: 'BULLET', x1: 335, y1: 275, x2: startX, y2: startY,
              color: '#ffea00', timer: 14
            });
            for (let k = 0; k < 16; k++) spawnWallSpark(startX, startY, 1, k % 2 === 0 ? '#ffea00' : '#00f0ff');
            triggerCombatImpactBulletTime(48, startX, startY);
            enemyActor.shake = 20;
            enemyActor.hurtTimer = 34;

            const reflectedDmg = Math.max(5, dmg + 5);
            const reflectedStun = stunDmg + 5;
            enemyActor.hp -= reflectedDmg;
            spawnBodyDamageText(enemyActor, false, '-' + reflectedDmg, 'HP_DMG', '¡DEVUELTO 3/3!');
            spawnBodyDamageText(enemyActor, false, '-' + reflectedStun, 'STUN', '');
            if (enemyActor.stunnedTurns === 0) applyStun(enemyActor, reflectedStun);
            updateCombatUI();
            if (!checkEndCombat()) setTimeout(advanceTurnQueue, 420);
          });
        }, 30);
        return;
      }

      // En tiros 1 y 2 (o 3er tiro sin 3/3), el impacto ocurre rápido mientras el arma retrocede
      setTimeout(function() {
        let cat = 'HP_DMG'; let tag = '';
        if (player.stunnedTurns > 0) { dmg *= 2; tag = 'x2'; }
        if (player.defending) { dmg = Math.max(1, Math.floor(dmg * 0.5)); stunDmg = Math.max(1, Math.floor(stunDmg * 0.4)); }
        combatVis.effects.push({type:'FX_SHOT',x:330,y:278,timer:17,maxTimer:17});
        if (activeBlocked) {
          dmg = Math.max(1, Math.floor(dmg * 0.5));
          stunDmg = Math.max(1, Math.floor(stunDmg * 0.4));
          cat = 'HP_DMG'; tag = 'BLOQUEADO';
          combatVis.effects.push({type:'DEFENSE_PARRY',x:335,y:278,timer:17,maxTimer:17});
        } else {
          combatVis.pShake = 11;
          player.hurtTimer = 18;
        }

        if (player.grenadeDebuffTurns > 0) {
          dmg = Math.round(dmg * 1.5);
          stunDmg = Math.max(1, Math.round(stunDmg * 1.25));
          tag = tag ? (tag + ' +50%') : '+50%';
        }
        if (prologueState.tutorialCombatActive && tutorialCombatState.enemyTurnsTaken >= 3) {
          const extraShotDmg = tutorialCombatState.enemyTurnsTaken === 3 ? 8 : (tutorialCombatState.enemyTurnsTaken === 4 ? 18 : 42);
          dmg += extraShotDmg;
        }
        player.hp -= dmg;
        spawnBodyDamageText(player, true, '-' + dmg, cat, tag);
        spawnBodyDamageText(player, true, '-' + stunDmg, 'STUN', '');

        if (player.stunnedTurns === 0) applyStun('PLAYER', stunDmg);
        updateCombatUI();

        shotIndex++;
        if (player.hp <= 0) {
          stopBalaceraOverlay();
          checkEndCombat();
        } else {
          setTimeout(fireNextBullet, 110);
        }
      }, 95);
    });
  }

  fireNextBullet();
}

function enemyTurn(enemyActor) {
  if (!enemyActor) return;
  if (prologueState.tutorialCombatActive) {
    tutorialCombatState.enemyTurnsTaken++;
  }
  if (enemyActor.hemorrhageTurns > 0) enemyActor.hemorrhageTurns--;
  if (enemyActor.stunnedTurns > 0) {
    // Mantenerlo en el piso durante todo su turno perdido y breve recuperación.
    enemyActor.postureRecoveryUntil = performance.now() + 530;
    skipped=enemyActor
    notice(enemyActor.name+' pierde el turno');enemyActor.stunnedTurns--; enemyActor.stun = enemyActor.maxStun;
    spawnBodyDamageText(enemyActor, false, '+30', 'STUN', 'RECUPERADA');
    updateCombatUI();
    setTimeout(advanceTurnQueue, 450);
    return;
  }

  triggerHaptic(22);
  const chosenAttack = chooseAdaptiveEnemyAttack(enemyActor);
  recoverSed=chosenAttack!=='BLOOD_VIAL'
  if (chosenAttack === 'STUN_GRENADE') {
    showBulletTimeBanner('GRANADA CEGADORA', '', '#ffea00', 95, function() {
      executeEnemyStunGrenade(enemyActor);
    }, { stackable: true });
  } else if (chosenAttack === 'BLOOD_VIAL') {
    showBulletTimeBanner('🩸 VIAL DE SANGRE', '', '#ff1e4d', 88, function() {
      executeEnemyBloodVial(enemyActor);
    }, { stackable: true });
  } else if (chosenAttack === 'BURST_PISTOL') {
    showBulletTimeBanner('🔫 BALACERA', '', '#ffea00', 95, function() {
      executeEnemyBurstPistol(enemyActor);
    }, { stackable: true });
  } else {
    showBulletTimeBanner('⚡ CACHIPORRAZO', '', '#ff2a6d', 95, function() {
      executeEnemyBatonAttack(enemyActor);
    }, { stackable: true });
  }
}



const canvas=$('pad'),ctx=canvas.getContext('2d'),atmosphere={sparks:[]},vampiroSprite={}
const burstArt=(stage.sprites||[]).slice(0,2).map(img=>applyGreenChromaKey(img,false))
const shurikenTargetAsset={loaded:false},balaceraEnemyAsset={loaded:false},nocturnaCombatFx={loaded:false}
const traceMinigame = {
  active: false,
  mode: 'CRIMSON',
  title: '',
  accentColor: '#ff2a6d',
  introTimer: 0,
  introDuration: 34,
  timer: 0,
  maxTimer: 180,
  nodes: [],
  curvePts: [],
  slashDir: 0,
  fillProg: 0,
  currentNode: 0,
  isDrawing: false,
  fingerX: 0,
  fingerY: 0,
  trail: [],
  completed: false,
  successFlash: 0,
  onComplete: null
};

function startCrimsonRuneMinigame(callback) {
  traceMinigame.active = true;
  traceMinigame.mode = 'CRIMSON';
  traceMinigame.title = '⚡ TRAZÁ LA RUNA DEL RELÁMPAGO CARMESÍ (+5 DAÑO) ⚡';
  traceMinigame.accentColor = '#ff2a6d';
  traceMinigame.introTimer = 42;
  traceMinigame.introDuration = 42;
  traceMinigame.maxTimer = 180;
  traceMinigame.timer = 180;
  traceMinigame.nodes = [
    { x: 310, y: 295 },
    { x: 425, y: 415 },
    { x: 565, y: 235 },
    { x: 425, y: 68  },
    { x: 425, y: 295 }
  ];
  traceMinigame.currentNode = 0;
  traceMinigame.isDrawing = false;
  traceMinigame.trail = [];
  traceMinigame.completed = false;
  traceMinigame.successFlash = 0;
  traceMinigame.onComplete = callback;
}

let lastKatanaPatternIdx = -1;
function startKatanaSlashMinigame(slashIdx, callback) {
  const isDownward = slashIdx === 0;
  // 5 arquetipos de tajo bien distintos: diagonal descendente, diagonal ascendente, horizontal amplio, vertical veloz, arco profundo
  let patIdx = Math.floor(Math.random() * 5);
  if (patIdx === lastKatanaPatternIdx) patIdx = (patIdx + 1 + Math.floor(Math.random() * 3)) % 5;
  lastKatanaPatternIdx = patIdx;

  let startX, startY, endX, endY, bendAmt;
  const flip = Math.random() > 0.5;
  if (patIdx === 0) {
    // Diagonal descendente
    startX = flip ? rollRange(145, 265) : rollRange(585, 705);
    endX   = flip ? rollRange(565, 705) : rollRange(145, 285);
    startY = rollRange(78, 140);
    endY   = rollRange(335, 412);
    bendAmt = rollRange(75, 135) * (Math.random() > 0.5 ? 1 : -1);
  } else if (patIdx === 1) {
    // Diagonal ascendente
    startX = flip ? rollRange(145, 275) : rollRange(575, 705);
    endX   = flip ? rollRange(565, 705) : rollRange(145, 285);
    startY = rollRange(335, 412);
    endY   = rollRange(78, 145);
    bendAmt = rollRange(75, 135) * (Math.random() > 0.5 ? 1 : -1);
  } else if (patIdx === 2) {
    // Tajo horizontal amplio en arco (alto, medio o bajo)
    const bandY = rollRange(145, 345);
    startX = flip ? rollRange(125, 200) : rollRange(650, 725);
    endX   = flip ? rollRange(650, 725) : rollRange(125, 200);
    startY = Math.max(92, Math.min(395, bandY + rollRange(-35, 35)));
    endY   = Math.max(92, Math.min(395, bandY + rollRange(-35, 35)));
    bendAmt = rollRange(88, 145) * (bandY > 245 ? -1 : 1);
  } else if (patIdx === 3) {
    // Tajo vertical en media luna
    const colX = rollRange(245, 605);
    startX = colX + rollRange(-45, 45);
    endX   = colX + rollRange(-45, 45);
    startY = flip ? rollRange(76, 118) : rollRange(365, 415);
    endY   = flip ? rollRange(365, 415) : rollRange(76, 118);
    bendAmt = rollRange(92, 148) * (colX > 425 ? -1 : 1);
  } else {
    // Arco cruzado profundo de extremo a extremo
    startX = flip ? rollRange(130, 230) : rollRange(620, 720);
    endX   = flip ? rollRange(610, 715) : rollRange(135, 240);
    startY = rollRange(110, 365);
    endY   = Math.max(88, Math.min(405, 480 - startY + rollRange(-45, 45)));
    bendAmt = rollRange(105, 155) * (Math.random() > 0.5 ? 1 : -1);
  }

  // Curva de katana orgánica (Bézier cuadrática)
  const dx = endX - startX;
  const dy = endY - startY;
  const chordLen = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / chordLen;
  const ny = dx / chordLen;
  const ctrlX = Math.max(105, Math.min(745, (startX + endX) * 0.5 + nx * bendAmt));
  const ctrlY = Math.max(76, Math.min(420, (startY + endY) * 0.5 + ny * bendAmt));

  const curvePts = [];
  const samples = 28;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const inv = 1 - t;
    const px = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const py = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    curvePts.push({ x: px, y: py });
  }

  traceMinigame.active = true;
  traceMinigame.mode = 'KATANA_SLASH';
  traceMinigame.title = isDownward
    ? '🗡️ TAJO 1/2: ¡DESLIZÁ EN CUALQUIER SENTIDO!'
    : '🗡️ TAJO 2/2: ¡REMATE!';
  traceMinigame.accentColor = '#ff1e4d';
  traceMinigame.introTimer = slashIdx === 0 ? 12 : 5;
  traceMinigame.introDuration = slashIdx === 0 ? 12 : 5;
  traceMinigame.maxTimer = 128;
  traceMinigame.timer = traceMinigame.maxTimer;
  traceMinigame.nodes = [{ x: startX, y: startY }, { x: ctrlX, y: ctrlY }, { x: endX, y: endY }];
  traceMinigame.curvePts = curvePts;
  traceMinigame.slashDir = 0;
  traceMinigame.fillProg = 0;
  traceMinigame.currentNode = 0;
  traceMinigame.isDrawing = false;
  traceMinigame.trail = [];
  traceMinigame.completed = false;
  traceMinigame.successFlash = 0;
  traceMinigame.onComplete = callback;
}

// --- MINIJUEGO RÍTMICO DE PRECISIÓN PARA SHURIKEN (3 BLANCOS SOBRE EL ENEMIGO) ---
const shurikenMinigame = {
  active: false,
  introTimer: 0,
  introDuration: 12,
  round: 0,
  maxRounds: 5,
  hits: [false, false, false, false, false],
  targetX: 425,
  targetY: 240,
  startOuterRadius: 215,
  outerRadius: 215,
  innerRadius: 33,
  shrinkSpeed: 4.15,
  waitTimer: 0,
  feedbackTimer: 0,
  feedbackType: '',
  stuckShurikens: [],
  impactWaves: [],
  onComplete: null
};

// Sample the exact raster used on stage. Each candidate must contain the
// entire inner ring, including its outline, on opaque pixels.
const guards = new Map()
function guardFor(slot) {
  if (guards.has(slot)) return guards.get(slot)
  const image = document.createElement('canvas')
  image.width = image.height = 480
  const g = image.getContext('2d')
  g.drawImage(stage.sprites[3 + slot],0,0,480,480)
  const pixels = g.getImageData(0,0,480,480).data
  const points = []
  const margin = shurikenMinigame.innerRadius + 4
  for (let y=76; y<=400; y+=8) {
    candidate: for (let x=margin; x<480-margin; x+=8) {
      for (let v=y-margin; v<=y+margin; v++) {
        for (let u=x-margin; u<=x+margin; u++) {
          if (pixels[4*(v*480+u)+3]<235) continue candidate
        }
      }
      points.push({x:310+x,y})
    }
  }
  guards.set(slot,{image,points})
  return guards.get(slot)
}

function setupNextShurikenTarget() {
  const {guard,history} = shurikenMinigame
  let pool = guard.points
  for (const gap of [112,80,48]) {
    const spaced = pool.filter(p=>history.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=gap))
    if (spaced.length) { pool=spaced; break }
  }
  const pt = pool[Math.floor(Math.random()*pool.length)]
  history.push(pt)
  shurikenMinigame.targetX = pt.x;
  shurikenMinigame.targetY = pt.y;
  shurikenMinigame.startOuterRadius = 215;
  shurikenMinigame.outerRadius = 215;
  shurikenMinigame.waitTimer = 1;
  shurikenMinigame.feedbackTimer = 0;
  shurikenMinigame.feedbackType = '';
}

function assignPortrait(asset,actor){
 asset.source=stage.portrait?.(actor.slot)
 asset.loaded=!!asset.source
}
function startShurikenPrecisionMinigame(callback) {
  const actor = getActiveTargetEnemy()
  shurikenMinigame.guard = guardFor(actor.slot)
  shurikenMinigame.name = actor.name
  shurikenMinigame.history = []
  shurikenMinigame.active = true;
  shurikenMinigame.introTimer = shurikenMinigame.introDuration;
  shurikenMinigame.round = 0;
  shurikenMinigame.hits = [false, false, false, false, false];
  shurikenMinigame.stuckShurikens = [];
  shurikenMinigame.impactWaves = [];
  shurikenMinigame.onComplete = callback;
  setupNextShurikenTarget();
}

// --- MINIJUEGO DE ABSORBER SANGRE (TUBO DE ENSAYO FINO Y LARGO ANIMADO) ---
const bloodDrainMG = {
  active: false,
  target: null,
  fill: 12,
  displayFill: 12,
  drainDecay: 10,
  introTimer: 0,
  introDuration: 22,
  timer: 300,
  maxTimer: 300,
  wavePhase: 0,
  pumpPulse: 0,
  recoilY: 0,
  bubbles: [],
  droplets: [],
  dripStreams: [],
  overflowed: false,
  failedUnderfill: false,
  finishTimer: 0,
  finishDuration: 34,
  onComplete: null
};

function setBloodDrainButtonMode(active) {
  const btn = document.getElementById('btn-active-def');
  if (!btn) return;
  $('challenge').classList.toggle('vial',active)
  if (active) {
    btn.classList.remove('ready');
    btn.classList.add('blood-pump');
    btn.innerHTML = '<span style="font-size:18px;">🩸</span><span>MORDER</span>';
  } else {
    btn.classList.remove('blood-pump');
    btn.textContent='BLOQUEAR';
  }
}

function startBloodDrainMinigame(targetEnemy, callback) {
  bloodDrainMG.active = true;
  bloodDrainMG.target = targetEnemy;
  bloodDrainMG.fill = 14;
  bloodDrainMG.displayFill = 4;
  bloodDrainMG.introTimer = bloodDrainMG.introDuration;
  bloodDrainMG.timer = bloodDrainMG.maxTimer;
  bloodDrainMG.wavePhase = 0;
  bloodDrainMG.pumpPulse = 0;
  bloodDrainMG.recoilY = 0;
  bloodDrainMG.bubbles = [];
  bloodDrainMG.droplets = [];
  bloodDrainMG.dripStreams = [];
  bloodDrainMG.overflowed = false;
  bloodDrainMG.failedUnderfill = false;
  bloodDrainMG.finishTimer = 0;
  bloodDrainMG.onComplete = callback;
  triggerVampireActionAnim('CRIMSON', 220);
  setBloodDrainButtonMode(true);
}

// Puntos por toque. El drenaje se mide en puntos por segundo.
function vialGain(fill){return 13 - 3.5 * Math.min(1, fill / 75)}
function pumpBloodDrainVial(e) {
  if (e) e.preventDefault();
  if (!bloodDrainMG.active || bloodDrainMG.overflowed || bloodDrainMG.finishTimer > 0) return;

  bloodDrainMG.fill += vialGain(bloodDrainMG.fill);
  bloodDrainMG.pumpPulse = 1.0;
  bloodDrainMG.recoilY = -9;

  const intensity = Math.min(42, Math.round(14 + (bloodDrainMG.fill / 100) * 28));
  triggerHaptic(intensity);

  for (let b = 0; b < 5; b++) {
    bloodDrainMG.bubbles.push({
      x: (Math.random() - 0.5) * 20,
      y: 105,
      r: 1.5 + Math.random() * 2.8,
      vy: 2.2 + Math.random() * 3.0
    });
  }

  if (bloodDrainMG.target) {
    const sx = bloodDrainMG.target.combatX + 30;
    const sy = bloodDrainMG.target.combatY - 65;
    for (let k = 0; k < 7; k++) {
      spawnWallSpark(sx + (Math.random() - 0.5) * 24, sy + (Math.random() - 0.5) * 32, -1, '#ff1e4d');
    }
  }

  if (bloodDrainMG.fill > 100) {
    bloodDrainMG.overflowed = true;
    bloodDrainMG.finishTimer = bloodDrainMG.finishDuration;
    bloodDrainMG.recoilY = -16;
    triggerHaptic([120, 40, 150]);

    for (let d = 0; d < 36; d++) {
      bloodDrainMG.droplets.push({
        x: (Math.random() - 0.5) * 26,
        y: -118,
        vx: (Math.random() - 0.5) * 8.5,
        vy: -3.5 - Math.random() * 6.0,
        r: 2.5 + Math.random() * 3.8
      });
    }
    bloodDrainMG.dripStreams = [
      { side: -1, len: 15, speed: 4.5 },
      { side: 1,  len: 20, speed: 5.2 }
    ];
  }
}

function updateAndDrawBloodDrainMinigame() {
  if (!bloodDrainMG.active) return;

  bloodDrainMG.wavePhase += 0.28;
  if (bloodDrainMG.pumpPulse > 0) bloodDrainMG.pumpPulse = Math.max(0, bloodDrainMG.pumpPulse - 0.085);
  bloodDrainMG.recoilY += (0 - bloodDrainMG.recoilY) * 0.24;
  bloodDrainMG.displayFill += (bloodDrainMG.fill - bloodDrainMG.displayFill) * 0.28;

  let introProg = 1;
  if (bloodDrainMG.introTimer > 0) {
    bloodDrainMG.introTimer--;
    introProg = 1 - (bloodDrainMG.introTimer / bloodDrainMG.introDuration);
  }
  const springScale = introProg < 1
    ? (1 - Math.pow(1 - introProg, 3) * Math.cos(introProg * Math.PI * 1.5))
    : 1;
  const introOffsetY = (1 - introProg) * 180;
  const introRot = (1 - introProg) * -0.28;

  let exitScale = 1;
  let exitOffsetX = 0;
  let exitOffsetY = 0;
  let exitAlpha = 1;

  if (!bloodDrainMG.overflowed && bloodDrainMG.finishTimer <= 0) {
    const dynamicDecay = (bloodDrainMG.drainDecay + bloodDrainMG.fill * .11) / 60;
    if(introProg >= 1){
      bloodDrainMG.fill = Math.max(0, bloodDrainMG.fill - dynamicDecay);
      bloodDrainMG.timer--;
    }
    if (bloodDrainMG.timer <= 0) {
      bloodDrainMG.failedUnderfill = bloodDrainMG.fill < 75;
      bloodDrainMG.finishTimer = bloodDrainMG.finishDuration;
      if (bloodDrainMG.failedUnderfill) triggerHaptic([75,35,95]);
    }
  } else {
    bloodDrainMG.finishTimer--;
    const exitProg = 1 - (bloodDrainMG.finishTimer / bloodDrainMG.finishDuration);
    if (!bloodDrainMG.overflowed && exitProg > 0.35) {
      const tOut = (exitProg - 0.35) / 0.65;
      const easeIn = Math.pow(tOut, 2.5);
      exitOffsetX = -270 * easeIn;
      exitOffsetY = -165 * easeIn;
      exitScale = 1 - 0.72 * easeIn;
      exitAlpha = 1 - easeIn;
    } else if (bloodDrainMG.overflowed && exitProg > 0.65) {
      const tOut = (exitProg - 0.65) / 0.35;
      exitAlpha = 1 - tOut;
      exitScale = 1 - 0.25 * tOut;
    }

    if (bloodDrainMG.finishTimer <= 0) {
      bloodDrainMG.active = false;
      setBloodDrainButtonMode(false);
      vampiroSprite.actionTimer = 0;
      vampiroSprite.actionType = 'NONE';
      const cb = bloodDrainMG.onComplete;
      bloodDrainMG.onComplete = null;
      if (cb) {
        cb({
          overflow: bloodDrainMG.overflowed,
          failed: bloodDrainMG.overflowed || bloodDrainMG.failedUnderfill,
          underfill: bloodDrainMG.failedUnderfill,
          fillRatio: Math.min(1, bloodDrainMG.fill / 100),
          isOptimal: !bloodDrainMG.overflowed && !bloodDrainMG.failedUnderfill && bloodDrainMG.fill >= 75
        });
      }
      return;
    }
  }

  const cx = 404;
  const cy = 236;
  const tubeW = 68;
  const tubeH = 292;
  const halfW = tubeW / 2;
  const halfH = tubeH / 2;
  const scalePop = springScale * exitScale * (1 + bloodDrainMG.pumpPulse * 0.032);
  const shakeX = bloodDrainMG.overflowed ? (Math.random() - 0.5) * 16 : 0;

  const mg=bloodDrainMG,level=mg.fill,pulse=mg.pumpPulse
  const end=mg.finishTimer>0,danger=level+vialGain(level)>100
  const good=level>=75&&!mg.overflowed
  const tone=mg.overflowed||mg.failedUnderfill?'#ff365a':danger&&!end?'#ff9561':good?'#ffe16a':'#ff4266'
  const title=end?(mg.overflowed?'DERRAME':good?'¡ABSORBIDO!':'INSUFICIENTE'):danger?'ESPERÁ':good?'MANTENÉ':'LLENÁ'
  const line=end?(good?'Vial estabilizado':'Perdés hasta 14 de vida'):danger?'Otro toque lo derrama':good?'Regulá los toques':'Tocá para absorber'
  const label=(str,x,y,font,color='#fff5ef',align='left')=>{
    ctx.textAlign=align;ctx.font=font;ctx.fillStyle=color;ctx.fillText(str,x,y)
  }
  const plate=(x,y,w,h,c)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+9,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-9,y+h);ctx.lineTo(x,y+h);ctx.closePath();ctx.fill()
  }
  ctx.save()
  ctx.globalAlpha=Math.min(introProg*2,exitAlpha,1)
  ctx.translate(40*(1-introProg)**2,0)
  plate(16,332,237,35,'#e30940')
  label('N O C T U R N A',43,356,'italic 900 19px Arial')
  label('MORDIDA',24,407,'italic 1000 35px Arial')
  label('SANGRE   '+player.blood+' / 100',26,438,'bold 17px monospace','#ffd3d6')
  plate(314,64,3+9,350,'#fa1645')
  label('VIAL',404,62,'italic 900 20px Arial','#fff','center')
  label('75 – 100 %',404,433,'bold 20px monospace','#ffe16a','center')
  label('TIEMPO',543,72,'bold 17px monospace','#ead9e1')
  label((Math.ceil(mg.timer/6)/10).toFixed(1).replace('.',',')+' s',796,73,'bold 24px monospace',mg.timer<60?'#ff567a':'white','right')
  for(let i=0;i<25;i++)plate(540+i*10,88,17,9,i<25*mg.timer/mg.maxTimer?tone:'#433343')
  label(Math.min(100,Math.floor(level))+'%',535,198,'italic 1000 92px Arial',good?tone:'#fff6f5')
  plate(537,216,264,48,tone)
  label(title,669,249,'italic 1000 28px Arial','#160d1c','center')
  label(line,668,297,'bold 21px Arial','#fff','center')
  const button=$('btn-active-def')
  button.style.setProperty('--beat',pulse)
  button.style.setProperty('--vial',tone)
  const pumpCaption=end?'FIN':'MORDER'
  if(button.textContent!==pumpCaption)button.textContent=pumpCaption
  ctx.restore()
  ctx.save()
  ctx.globalAlpha = Math.max(0, Math.min(1, introProg * exitAlpha))
  ctx.translate(cx + shakeX + exitOffsetX, cy + introOffsetY + bloodDrainMG.recoilY + exitOffsetY);
  ctx.rotate(introRot);
  ctx.scale(scalePop, scalePop);

  const isOptimal = !bloodDrainMG.overflowed && level >= 75;
  if (isOptimal) {
    ctx.shadowColor = '#ffea00';
    ctx.shadowBlur = 30;
  }

  ctx.fillStyle = 'rgba(12, 16, 28, 0.85)';
  ctx.strokeStyle = bloodDrainMG.overflowed ? '#ff1e4d' : (isOptimal ? '#ffea00' : '#cbd5e1');
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-halfW, -halfH, tubeW, tubeH, [3, 3, halfW, halfW]);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
  ctx.strokeStyle = bloodDrainMG.overflowed ? '#ff1e4d' : (isOptimal ? '#ffea00' : '#f8fafc');
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-halfW - 5, -halfH - 5, tubeW + 10, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-halfW + 3, -halfH + 3, tubeW - 6, tubeH - 6, [1, 1, halfW - 3, halfW - 3]);
  ctx.clip();

  const clampedFill = Math.min(103, Math.max(0, bloodDrainMG.displayFill));
  const innerH = tubeH - 6;
  const liquidH = innerH * (clampedFill / 100);
  const liquidTopY = (halfH - 3) - liquidH;

  const bloodGrad = ctx.createLinearGradient(0, liquidTopY, 0, halfH);
  bloodGrad.addColorStop(0, '#ff2a6d');
  bloodGrad.addColorStop(0.45, '#b80028');
  bloodGrad.addColorStop(1, '#4a0012');
  ctx.fillStyle = bloodGrad;

  ctx.beginPath();
  ctx.moveTo(-halfW, halfH);
  for (let lx = -halfW; lx <= halfW; lx += 3) {
    const waveY = Math.sin(lx * 0.22 + bloodDrainMG.wavePhase) * (2.2 + bloodDrainMG.pumpPulse * 2.8);
    ctx.lineTo(lx, liquidTopY + waveY);
  }
  ctx.lineTo(halfW, halfH);
  ctx.closePath();
  ctx.fill();

  if (clampedFill > 2) {
    ctx.strokeStyle = '#ffccd5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-halfW + 3, liquidTopY);
    ctx.lineTo(halfW - 3, liquidTopY);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 205, 215, 0.75)';
  for (let i = bloodDrainMG.bubbles.length - 1; i >= 0; i--) {
    const b = bloodDrainMG.bubbles[i];
    b.y -= b.vy;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    if (b.y < liquidTopY) bloodDrainMG.bubbles.splice(i, 1);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fillRect(-halfW + 5, -halfH + 10, 3, tubeH - 28);

  for (let pct = 25; pct <= 100; pct += 25) {
    const markY = (halfH - 3) - innerH * (pct / 100);
    const isOptMark = pct === 75;
    const isMaxMark = pct === 100;
    ctx.strokeStyle = isMaxMark ? '#ff1e4d' : (isOptMark ? '#ffea00' : 'rgba(255, 255, 255, 0.55)');
    ctx.lineWidth = (isOptMark || isMaxMark) ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(halfW - 9, markY);
    ctx.lineTo(halfW + (isOptMark || isMaxMark ? 7 : 2), markY);
    ctx.stroke();

    if (isOptMark) {
      ctx.font = 'bold 15px monospace';
      ctx.fillStyle = '#ffea00';
      ctx.textAlign = 'left';
      ctx.fillText('75 %', halfW + 12, markY + 3.5);
    } else if (isMaxMark) {
      ctx.font = 'bold 15px monospace';
      ctx.fillStyle = '#ff1e4d';
      ctx.textAlign = 'left';
      ctx.fillText('100 %', halfW + 12, markY + 3.5);
    }
  }

  // Ventana de carga y silueta del próximo pulso
  ctx.fillStyle='#ffe16a22'
  ctx.fillRect(-halfW+4,-halfH+4,tubeW-8,innerH*.25)
  if(!end){
    const nextY=halfH-3-innerH*Math.min(1,(level+vialGain(level))/100)
    ctx.strokeStyle=danger?'#ff704d':'#fff8dc'
    ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath()
    ctx.moveTo(-halfW+4,nextY);ctx.lineTo(halfW-4,nextY);ctx.stroke();ctx.setLineDash([])
  }
  if(pulse>0){
    ctx.globalAlpha*=pulse;ctx.strokeStyle=tone;ctx.lineWidth=3
    const w=(1-pulse)*17
    ctx.beginPath();ctx.roundRect(-halfW-w,-halfH-w,tubeW+2*w,tubeH+2*w,[5,5,35,35]);ctx.stroke()
    ctx.globalAlpha=exitAlpha
  }
  for (let s = 0; s < bloodDrainMG.dripStreams.length; s++) {
    const st = bloodDrainMG.dripStreams[s];
    st.len = Math.min(tubeH - 12, st.len + st.speed);
    const sx = st.side * (halfW + 1.5);
    ctx.strokeStyle = '#ff1e4d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, -halfH + 2);
    ctx.lineTo(sx, -halfH + 2 + st.len);
    ctx.stroke();
  }

  for (let i = bloodDrainMG.droplets.length - 1; i >= 0; i--) {
    const dr = bloodDrainMG.droplets[i];
    dr.x += dr.vx;
    dr.y += dr.vy;
    dr.vy += 0.38;
    ctx.fillStyle = '#ff1e4d';
    ctx.beginPath();
    ctx.arc(dr.x, dr.y, dr.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function resolveShurikenTap(px, py) {
  if (!shurikenMinigame.active || shurikenMinigame.introTimer > 4 || shurikenMinigame.feedbackTimer > 0) return;

  const distToCenter = Math.hypot(px - shurikenMinigame.targetX, py - shurikenMinigame.targetY);
  const ringDiff = Math.abs(shurikenMinigame.outerRadius - shurikenMinigame.innerRadius);
  const isHit = (distToCenter <= 96) && (ringDiff <= 54);

  if (isHit) {
    shurikenMinigame.hits[shurikenMinigame.round] = true;
    shurikenMinigame.feedbackType = 'HIT';
    shurikenMinigame.feedbackTimer = 11;
    triggerHaptic(38);

    shurikenMinigame.stuckShurikens.push({
      x: shurikenMinigame.targetX,
      y: shurikenMinigame.targetY,
      angle: Math.random() * Math.PI
    });

    shurikenMinigame.impactWaves.push({
      x: shurikenMinigame.targetX,
      y: shurikenMinigame.targetY,
      r: 14,
      alpha: 1.0,
      color: red,
      speed: 6.2
    });
    shurikenMinigame.impactWaves.push({
      x: shurikenMinigame.targetX,
      y: shurikenMinigame.targetY,
      r: 8,
      alpha: 0.95,
      color: paper,
      speed: 4.4
    });

    for (let k = 0; k < (reduceFX.matches ? 0 : 32); k++) {
      const ang = (Math.PI * 2 / 32) * k + Math.random() * 0.25;
      const spd = 2.4 + Math.random() * 5.8;
      atmosphere.sparks.push({
        x: shurikenMinigame.targetX,
        y: shurikenMinigame.targetY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 18 + Math.floor(Math.random() * 14),
        color: k % 3 === 0 ? red : (k % 3 === 1 ? paper : '#ffffff')
      });
    }
  } else {
    shurikenMinigame.hits[shurikenMinigame.round] = false;
    shurikenMinigame.feedbackType = 'MISS';
    shurikenMinigame.feedbackTimer = 9;
  }
}

function spawnWallSpark(x, y, dir, customColor) {
  atmosphere.sparks.push({
    x: x, y: y,
    vx: -dir * (0.4 + Math.random() * 1.4),
    vy: -0.5 - Math.random() * 1.5,
    life: 16 + Math.floor(Math.random() * 12),
    color: customColor || (Math.random() > 0.4 ? '#00f0ff' : '#ffea00')
  });
}
function makeNocturnaCrimsonPath(tx,ty,seed){
  const nodes=[];
  const count=15;
  for(let i=0;i<=count;i++){
    const t=i/count;
    const pull=(1-t)*24;
    const noise=Math.sin(seed+i*2.43)*pull+Math.sin(seed*2.1+i*4.1)*7*(1-t);
    nodes.push({x:Math.round(tx+noise+(1-t)*27),y:Math.round(-18+(ty+18)*t)});
  }
  nodes[nodes.length-1]={x:Math.round(tx),y:Math.round(ty)};
  return nodes;
}
function spawnCrimsonThunderEffect(targetX,targetY) {
  if (combatVis.effects.length > 85) return;
  // Desactivar aviso previo: la trayectoria principal llega justo al golpe.
  combatVis.effects=combatVis.effects.filter(ef=>ef.type!=='CRIMSON_PRECHARGE');
  const seed=Math.random()*6.283;
  combatVis.effects.push({type:'CRIMSON_BOLT',x:targetX,y:targetY,
    timer:30,maxTimer:30,seed,nodes:makeNocturnaCrimsonPath(targetX,targetY,seed)});
  for(let k=0;k<13;k++) {
    const a=(k/13)*Math.PI*2;
    combatVis.effects.push({type:'CRIMSON_SPARK',x:targetX,y:targetY,
      vx:Math.cos(a)*(1.4+(k%3)*.55),vy:Math.sin(a)*(1.1+(k%4)*.35),
      timer:20+(k%6),maxTimer:26});
  }
}
function drawTaperedSlashBody(pts, maxHalfW, fillStyle, strokeStyle, strokeW) {
  if (!pts || pts.length < 2) return;
  const leftSide = [];
  const rightSide = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.max(0.001, Math.hypot(tx, ty));
    const nx = -ty / len;
    const ny = tx / len;
    const u = i / (n - 1);
    const halfW = Math.pow(Math.sin(u * Math.PI), 0.78) * maxHalfW;
    leftSide.push({ x: pts[i].x + nx * halfW, y: pts[i].y + ny * halfW });
    rightSide.push({ x: pts[i].x - nx * halfW, y: pts[i].y - ny * halfW });
  }
  ctx.beginPath();
  ctx.moveTo(leftSide[0].x, leftSide[0].y);
  for (let i = 1; i < n; i++) ctx.lineTo(leftSide[i].x, leftSide[i].y);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(rightSide[i].x, rightSide[i].y);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = strokeW || 2;
    ctx.stroke();
  }
}

function drawRedSlashElectricity(pts, intensity) {
  if (!pts || pts.length < 2) return;
  const n = pts.length;

  // 3 capas de arcos eléctricos rojos + filamento blanco incandescente a lo largo del tajo
  const layers = [
    { color: '#ff0033', blur: 24, width: 6.5 * intensity, jitter: 16 * intensity },
    { color: '#ff2a6d', blur: 16, width: 3.4 * intensity, jitter: 12 * intensity },
    { color: '#ffffff', blur: 10, width: 1.7 * intensity, jitter: 6 * intensity }
  ];

  for (let l = 0; l < layers.length; l++) {
    const ly = layers[l];
    ctx.save();
    ctx.strokeStyle = ly.color;
    ctx.shadowColor = '#ff0033';
    ctx.shadowBlur = ly.blur;
    ctx.lineWidth = ly.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < n; i++) {
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(n - 1, i + 1)];
      const tx = next.x - prev.x, ty = next.y - prev.y;
      const len = Math.max(0.001, Math.hypot(tx, ty));
      const nx = -ty / len, ny = tx / len;
      const edgeFade = Math.sin((i / (n - 1)) * Math.PI);
      const off = (Math.random() - 0.5) * 2 * ly.jitter * (0.25 + 0.75 * edgeFade);
      ctx.lineTo(pts[i].x + nx * off, pts[i].y + ny * off);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Ramificaciones eléctricas rojas cortas saltando hacia los costados del tajo
  ctx.save();
  ctx.strokeStyle = '#ff1e4d';
  ctx.shadowColor = '#ff0033';
  ctx.shadowBlur = 12;
  ctx.lineWidth = 1.8;
  const branchCount = Math.min(6, Math.max(2, Math.floor(n / 4)));
  for (let b = 0; b < branchCount; b++) {
    const idx = Math.floor(1 + Math.random() * Math.max(1, n - 2));
    const base = pts[idx];
    const ang = Math.random() * Math.PI * 2;
    const midR = 12 + Math.random() * 16;
    const endR = midR + 10 + Math.random() * 18;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(base.x + Math.cos(ang + 0.25) * midR, base.y + Math.sin(ang + 0.25) * midR);
    ctx.lineTo(base.x + Math.cos(ang - 0.2) * endR, base.y + Math.sin(ang - 0.2) * endR);
    ctx.stroke();
  }
  ctx.restore();
}

function updateAndDrawTraceMinigame() {
  if (!traceMinigame.active) return;

  let introProg = 1;
  if (traceMinigame.introTimer > 0) {
    traceMinigame.introTimer--;
    introProg = 1 - (traceMinigame.introTimer / traceMinigame.introDuration);
  }
  const easeScale = 0.45 + 0.55 * (1 - Math.pow(1 - introProg, 3));
  const now = performance.now();

  ctx.save();


  ctx.globalAlpha = introProg;
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = '#ff2a6d';
  ctx.fillText(traceMinigame.title, 425, 38);

  const timeRatio = Math.max(0, traceMinigame.timer / traceMinigame.maxTimer);
  ctx.fillStyle = '#161020'; ctx.fillRect(425 - 130, 48, 260, 7);
  ctx.fillStyle = '#ff1e4d'; ctx.fillRect(425 - 130, 48, 260 * timeRatio, 7);

  // --- RAMA DEDICADA PARA KATANA: TAJO CURVO AFILADO BIDIRECCIONAL, SIN NODOS Y CON ELECTRICIDAD ROJA ---
  if (traceMinigame.mode === 'KATANA_SLASH' && traceMinigame.curvePts.length > 1) {
    const pts = traceMinigame.curvePts;
    const midPt = pts[Math.floor(pts.length / 2)];
    ctx.translate(midPt.x, midPt.y);
    ctx.scale(easeScale, easeScale);
    ctx.translate(-midPt.x, -midPt.y);

    // 1. Silueta base del tajo curvo (puntas finas afiladas, centro más ancho, SIN nodos)
    ctx.save();
    ctx.shadowColor = '#ff1e4d';
    ctx.shadowBlur = 18;
    drawTaperedSlashBody(pts, 18, 'rgba(180, 12, 48, 0.24)', 'rgba(255, 42, 109, 0.65)', 1.8);
    ctx.restore();

    // Electricidad roja tenue recorriendo el contorno del tajo como guía viva
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 42, 109, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x + (Math.random() - 0.5) * 6, pts[i].y + (Math.random() - 0.5) * 6);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Puntas direccionales sutiles en AMBOS extremos para sugerir el swipe bidireccional
    const endPairs = [
      { tip: pts[0], next: pts[2] },
      { tip: pts[pts.length - 1], next: pts[pts.length - 3] }
    ];
    const tipPulse = 0.72 + Math.sin(now * 0.014) * 0.28;
    for (let e = 0; e < 2; e++) {
      const tip = endPairs[e].tip;
      const nxt = endPairs[e].next;
      const outAng = Math.atan2(tip.y - nxt.y, tip.x - nxt.x);
      ctx.save();
      ctx.translate(tip.x, tip.y);
      ctx.rotate(outAng);
      ctx.fillStyle = traceMinigame.completed ? '#ffea00' : 'rgba(255, 42, 109, ' + tipPulse.toFixed(2) + ')';
      ctx.shadowColor = '#ff1e4d';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-8, -7);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. Relleno activo del tajo mientras el usuario desliza + electricidad roja intensa
    const activeProg = traceMinigame.completed ? 1.0 : traceMinigame.fillProg;
    if (activeProg > 0.01) {
      const ordered = (traceMinigame.slashDir === -1) ? pts.slice().reverse() : pts;
      const endCount = Math.max(2, Math.min(ordered.length, Math.round(activeProg * ordered.length)));
      const filledPts = ordered.slice(0, endCount);

      ctx.save();
      ctx.shadowColor = '#ff0033';
      ctx.shadowBlur = 26;
      drawTaperedSlashBody(filledPts, 15, 'rgba(255, 20, 65, 0.78)', '#ff8fa3', 2.0);
      drawTaperedSlashBody(filledPts, 6.5, 'rgba(255, 245, 248, 0.92)', null, 0);
      ctx.restore();

      drawRedSlashElectricity(filledPts, traceMinigame.completed ? 1.35 : 1.05);

      const head = filledPts[filledPts.length - 1];
      if (head && Math.random() < 0.85) {
        spawnWallSpark(head.x, head.y, (Math.random() - 0.5) * 4, Math.random() > 0.35 ? '#ff1e4d' : '#ffffff');
      }
    }

    if (traceMinigame.completed) {
      ctx.font = '900 26px Georgia, serif'; ctx.fillStyle = '#ffea00';
      ctx.fillText('⚔️ ¡CORTE CERTERO! ⚔️', 425, 445);
      traceMinigame.successFlash--;
      if (traceMinigame.successFlash <= 0) {
        traceMinigame.active = false;
        const cb = traceMinigame.onComplete; traceMinigame.onComplete = null;
        if (cb) cb(true);
      }
    } else if (traceMinigame.introTimer <= 0) {
      traceMinigame.timer--;
      if (traceMinigame.timer <= 0) {
        traceMinigame.active = false;
        const cb = traceMinigame.onComplete; traceMinigame.onComplete = null;
        if (cb) cb(false);
      }
    }

    ctx.restore();
    return;
  }

  // --- RAMA DE RUNA DEL RELÁMPAGO CARMESÍ (TAJO CARMESÍ) ---
  const nodes = traceMinigame.nodes;
  let cx = 0, cy = 0;
  for (let i = 0; i < nodes.length; i++) { cx += nodes[i].x; cy += nodes[i].y; }
  cx /= nodes.length; cy /= nodes.length;

  ctx.translate(cx, cy);
  ctx.scale(easeScale, easeScale);
  ctx.translate(-cx, -cy);

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(220, 20, 60, 0.28)';
  ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
  for (let i = 1; i < nodes.length; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = '#ff2a6d';
  ctx.shadowColor = '#ff1e4d';
  ctx.shadowBlur = 14;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 1; i < nodes.length; i++) {
    const pA = nodes[i - 1], pB = nodes[i];
    const segSteps = 7;
    ctx.moveTo(pA.x, pA.y);
    for (let s = 1; s < segSteps; s++) {
      const t = s / segSteps;
      const jitterX = (Math.random() - 0.5) * 14;
      const jitterY = (Math.random() - 0.5) * 14;
      ctx.lineTo(pA.x + (pB.x - pA.x) * t + jitterX, pA.y + (pB.y - pA.y) * t + jitterY);
    }
    ctx.lineTo(pB.x, pB.y);
  }
  ctx.stroke();
  ctx.restore();

  const flowPhase = (now * 0.0022) % 1;
  for (let i = 1; i < nodes.length; i++) {
    const pA = nodes[i - 1], pB = nodes[i];
    const segAng = Math.atan2(pB.y - pA.y, pB.x - pA.x);
    for (let f = 0; f < 3; f++) {
      const tFlow = (flowPhase + f / 3) % 1;
      const fx = pA.x + (pB.x - pA.x) * tFlow;
      const fy = pA.y + (pB.y - pA.y) * tFlow;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(segAng);
      ctx.strokeStyle = 'rgba(255, 220, 225, ' + (Math.sin(tFlow * Math.PI) * 0.9) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-9, -8); ctx.lineTo(2, 0); ctx.lineTo(-9, 8);
      ctx.stroke();
      ctx.restore();
    }
  }

  const prevN = nodes[nodes.length - 2];
  const lastN = nodes[nodes.length - 1];
  const ang = Math.atan2(lastN.y - prevN.y, lastN.x - prevN.x);
  const arrowPulse = 1 + Math.sin(now * 0.015) * 0.16;

  ctx.save();
  ctx.translate(lastN.x, lastN.y);
  ctx.rotate(ang);
  ctx.scale(arrowPulse, arrowPulse);
  ctx.shadowColor = '#ff1e4d';
  ctx.shadowBlur = 20;
  ctx.fillStyle = traceMinigame.completed ? '#ffea00' : '#ff1e4d';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(-20, -15);
  ctx.lineTo(-14, 0);
  ctx.lineTo(-20, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (Math.random() < 0.55) {
    spawnWallSpark(lastN.x, lastN.y, (Math.random() - 0.5) * 3.2, Math.random() > 0.3 ? '#ff1e4d' : '#ffea00');
  }

  const completedIdx = traceMinigame.completed ? nodes.length - 1 : Math.max(0, traceMinigame.currentNode - 1);
  if (completedIdx > 0) {
    ctx.save();
    ctx.strokeStyle = traceMinigame.completed ? '#ffea00' : '#ff1e4d';
    ctx.shadowColor = '#ff1e4d'; ctx.shadowBlur = 22; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i <= completedIdx; i++) {
      const prev = nodes[i - 1], curr = nodes[i];
      const midX = (prev.x + curr.x) / 2 + (Math.random() - 0.5) * 9;
      const midY = (prev.y + curr.y) / 2 + (Math.random() - 0.5) * 9;
      ctx.lineTo(midX, midY); ctx.lineTo(curr.x, curr.y);
    }
    ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }

  if (traceMinigame.trail.length > 1) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(traceMinigame.trail[0].x, traceMinigame.trail[0].y);
    for (let i = 1; i < traceMinigame.trail.length; i++) ctx.lineTo(traceMinigame.trail[i].x, traceMinigame.trail[i].y);
    ctx.stroke();
  }

  const pulseRing = (now * 0.04) % 18;
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const isStart = i === 0;
    const isReached = i < traceMinigame.currentNode || traceMinigame.completed;
    const isNext = i === traceMinigame.currentNode && !traceMinigame.completed;

    if (isStart && traceMinigame.currentNode === 0) {
      ctx.strokeStyle = 'rgba(255, 30, 77, ' + (1 - pulseRing / 18) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(n.x, n.y, 15 + pulseRing, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.beginPath(); ctx.arc(n.x, n.y, isStart ? 15 : (isNext ? 12 : 8), 0, Math.PI * 2);
    if (isStart) {
      ctx.fillStyle = '#ff1e4d'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#ffea00'; ctx.stroke();
    } else if (isReached) {
      ctx.fillStyle = '#ffea00'; ctx.fill();
    } else if (isNext) {
      ctx.fillStyle = '#ff1e4d'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255, 42, 109, 0.5)'; ctx.fill();
    }
  }

  if (traceMinigame.completed) {
    ctx.font = '900 26px Georgia, serif'; ctx.fillStyle = '#ffea00';
    ctx.fillText('⚡ ¡SOBRECARGA CARMESÍ +5! ⚡', 425, 445);
    traceMinigame.successFlash--;
    if (traceMinigame.successFlash <= 0) {
      traceMinigame.active = false;
      const cb = traceMinigame.onComplete; traceMinigame.onComplete = null;
      if (cb) cb(true);
    }
  } else if (traceMinigame.introTimer <= 0) {
    traceMinigame.timer--;
    if (traceMinigame.timer <= 0) {
      traceMinigame.active = false;
      const cb = traceMinigame.onComplete; traceMinigame.onComplete = null;
      if (cb) cb(false);
    }
  }

  ctx.restore();
}

// --- MINIJUEGO DE PRECISIÓN DE SHURIKEN (3 CÍRCULOS SOBRE EL ENEMIGO) ---
function drawStarMark(x,y,angle) {
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.beginPath()
  for(let i=0;i<4;i++){
    ctx.lineTo(0,-20)
    ctx.lineTo(7,-5)
    ctx.rotate(Math.PI/2)
  }
  ctx.closePath()
  ctx.strokeStyle=ink
  ctx.lineWidth=4
  ctx.stroke()
  ctx.fillStyle=paper
  ctx.fill()
  ctx.fillStyle=red
  ctx.fillRect(-3,-3,6,6)
  ctx.restore()
}

function updateAndDrawShurikenMinigame() {
  const s=shurikenMinigame
  if(!s.active) return
  if(s.introTimer>0) s.introTimer--
  const motion=!reduceFX.matches
  const slide=motion ? Math.pow(Math.max(0,s.introTimer-4)/8,3) : 0
  const feedback=s.feedbackTimer>0
  const hit=feedback && s.feedbackType==='HIT'
  const {targetX:tx,targetY:ty,innerRadius:inR}=s
  if(s.introTimer<=4 && !feedback){
      if (shurikenMinigame.waitTimer > 0) {
        shurikenMinigame.waitTimer--;
      } else {
        const distRatio = Math.max(0, (shurikenMinigame.outerRadius - inR) / (shurikenMinigame.startOuterRadius - inR));
        const roundBoost = 1 + shurikenMinigame.round * 0.08;
        const dynamicStep = shurikenMinigame.shrinkSpeed * roundBoost * (1.28 - distRatio * 0.35);
        shurikenMinigame.outerRadius -= dynamicStep;
      }

  }
  const ready=Math.abs(s.outerRadius-inR)<=54
  ctx.save()
  ctx.fillStyle='rgba(15,7,19,.42)'
  fillStage()
  ctx.save()
  const recoil=motion && hit ? Math.sin((11-s.feedbackTimer)*.68)*s.feedbackTimer : 0
  ctx.translate(310*slide+recoil,-recoil*.38)
  ctx.save()
  if(motion && hit && s.feedbackTimer>=9) ctx.filter='brightness(1.6)'
  ctx.drawImage(s.guard.image,310,0)
  ctx.restore()
  for(const mark of s.stuckShurikens){
    const spin=motion && hit && mark===s.stuckShurikens.at(-1) ? Math.max(0,s.feedbackTimer-6) : 0
    drawStarMark(mark.x,mark.y,mark.angle+spin*.6)
  }
  for(const wave of s.impactWaves){
    if(motion){
      ctx.globalAlpha=wave.alpha
      ctx.strokeStyle=wave.color
      ctx.lineWidth=4*wave.alpha
      ctx.beginPath()
      ctx.arc(wave.x,wave.y,wave.r,0,Math.PI*2)
      ctx.stroke()
    }
    wave.r+=wave.speed
    wave.alpha-=.08
  }
  s.impactWaves=s.impactWaves.filter(w=>w.alpha>0)
  ctx.restore()
  if(!feedback && s.introTimer<=4){
    ctx.save()
    ctx.translate(tx,ty)
    const accent=ready ? paper : red
    for(const r of [inR,Math.max(8,s.outerRadius)]){
      ctx.beginPath()
      ctx.arc(0,0,r,0,2*Math.PI)
      if(r===inR){
        ctx.fillStyle=ready ? '#f21c46bf' : '#100c1788'
        ctx.fill()
      }
      ctx.strokeStyle=ink
      ctx.lineWidth=8
      ctx.stroke()
      ctx.strokeStyle=r===inR ? paper : accent
      ctx.lineWidth=4
      ctx.stroke()
    }
    drawStarMark(0,0,motion ? s.outerRadius*.015 : 0)
    if(ready){
      ribbon(-45,-69,90,29,red,8)
      lettering('¡TOCÁ!',0,-54,20,paper,74)
    }
    ctx.restore()
  }
  ctx.translate(25-310*slide,112)
  ctx.rotate(-.055)
  ribbon(12,-24,164,34,red)
  lettering(s.name,94,-7,19,paper,132)
  ribbon(0,8,260,74,ink)
  lettering('SHURIKEN',128,46,55,paper,221)
  for(let i=0;i<s.maxRounds;i++){
    const current=i===s.round
    const done=i<s.round || (current && feedback)
    const x=9+i*46
    ribbon(x,92,43,34,done ? (s.hits[i]?paper:ink) : current?red:'#312839',8)
    lettering(done ? (s.hits[i]?'＋':'×') : String(i+1),x+21,110,21,done?red:paper,30)
  }
  const cue=feedback ? (hit?'¡IMPACTO!':'FALLO') : ready?'¡AHORA!':'ESPERÁ'
  ribbon(0,146,204,49,hit||ready&&!feedback ? red:ink)
  lettering(cue,102,171,32,paper,174)
  ribbon(-7,195,260,34,paper)
  lettering('TOCÁ AL CERRARSE EL ARO',123,212,18,ink,228)
  ctx.restore()

  if(feedback && --s.feedbackTimer===0){
    if(++s.round<s.maxRounds) setupNextShurikenTarget()
    else {
      s.active=false
      const cb=s.onComplete
      s.onComplete=null
      cb?.(s.hits.slice())
    }
  } else if(!feedback && s.outerRadius<=10){
    s.feedbackType='MISS'
    s.feedbackTimer=9
  }
}

// --- MINIJUEGO CINEMÁTICO DE BALACERA (ENEMIGO DISPARANDO EN PRIMER PLANO + BARRA DE BLOQUEO GRANDE) ---
const balaceraMinigame = {
  active: false,
  introTimer: 0,
  introDuration: 16,
  shotIndex: 0,
  maxShots: 3,
  results: [null, null, null], // true = bloqueado, false = impacto
  recoilX: 0,
  recoilY: 0,
  recoilRot: 0,
  muzzleFlashTimer: 0,
  muzzleFlashType: 'FIRE', // 'FIRE' | 'PARRY'
  screenFlashAlpha: 0,
  screenFlashColor: '#ff1e4d',
  cameraShake: 0,
  shells: [],
  tracers: [],
  parryWaves: []
};

function startBalaceraOverlay() {
  balaceraMinigame.active = true;
  balaceraMinigame.introTimer = balaceraMinigame.introDuration;
  balaceraMinigame.shotIndex = 0;
  balaceraMinigame.results = [null, null, null];
  balaceraMinigame.recoilX = 0;
  balaceraMinigame.recoilY = 0;
  balaceraMinigame.recoilRot = 0;
  balaceraMinigame.muzzleFlashTimer = 0;
  balaceraMinigame.screenFlashAlpha = 0;
  balaceraMinigame.cameraShake = 0;
  balaceraMinigame.shells = [];
  balaceraMinigame.tracers = [];
  balaceraMinigame.parryWaves = [];
  const tc = document.getElementById('timing-container');
  if (tc) tc.classList.add('balacera-large');
}

function stopBalaceraOverlay() {
  balaceraMinigame.active = false;
  const tc = document.getElementById('timing-container');
  if (tc) tc.classList.remove('balacera-large');
}

function triggerBalaceraShotVisual(shotIdx, blocked) {
  balaceraMinigame.shotIndex = shotIdx;
  balaceraMinigame.results[shotIdx] = !!blocked;

  // Retroceso violento de disparo (empuja hacia la derecha y levanta el cañón)
  balaceraMinigame.recoilX = 36;
  balaceraMinigame.recoilY = -14;
  balaceraMinigame.recoilRot = 0.085;
  balaceraMinigame.muzzleFlashTimer = 14;
  balaceraMinigame.muzzleFlashType = blocked ? 'PARRY' : 'FIRE';
  balaceraMinigame.cameraShake = blocked ? 16 : 22;
  balaceraMinigame.screenFlashColor = blocked ? '#00f0ff' : '#ff1e4d';
  balaceraMinigame.screenFlashAlpha = blocked ? 0.34 : 0.44;

  // Posición de la boca del cañón y recámara en canvas (850x478)
  const muzzleX = balaceraEnemyAsset.slot ? 168 : 204;
  const muzzleY = balaceraEnemyAsset.slot ? 182 : 158;
  const breechX = 278;
  const breechY = 142;

  // Casquillo metálico eyectado girando
  balaceraMinigame.shells.push({
    x: breechX, y: breechY,
    vx: 3.2 + Math.random() * 2.8,
    vy: -5.5 - Math.random() * 2.5,
    angle: Math.random() * Math.PI,
    vAng: 0.35 + Math.random() * 0.25,
    life: 36
  });

  if (blocked) {
    // Trazadora que choca contra el bloqueo en el centro-izquierda y rebota en chispas cian/doradas
    const parryX = 92;
    const parryY = 178 + (Math.random() - 0.5) * 24;
    balaceraMinigame.tracers.push({
      x1: muzzleX, y1: muzzleY, x2: parryX, y2: parryY,
      color: '#ffea00', timer: 11, maxTimer: 11
    });
    balaceraMinigame.tracers.push({
      x1: parryX, y1: parryY,
      x2: parryX + 95, y2: parryY - 125,
      color: '#00f0ff', timer: 13, maxTimer: 13
    });
    balaceraMinigame.parryWaves.push({
      x: parryX, y: parryY, r: 10, alpha: 1.0, color: '#00f0ff', speed: 6.5
    });
    balaceraMinigame.parryWaves.push({
      x: parryX, y: parryY, r: 6, alpha: 0.95, color: '#ffea00', speed: 4.2
    });
    for (let k = 0; k < 26; k++) {
      const ang = (Math.PI * 2 / 26) * k;
      const spd = 2.5 + Math.random() * 5.5;
      atmosphere.sparks.push({
        x: parryX, y: parryY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 16 + Math.floor(Math.random() * 12),
        color: k % 2 === 0 ? '#00f0ff' : '#ffea00'
      });
    }
  } else {
    // Disparo directo a quemarropa hacia la pantalla
    balaceraMinigame.tracers.push({
      x1: muzzleX, y1: muzzleY, x2: -20, y2: 215 + (Math.random() - 0.5) * 35,
      color: '#ff1e4d', timer: 13, maxTimer: 13
    });
    for (let k = 0; k < 22; k++) {
      spawnWallSpark(muzzleX - 15, muzzleY, 1, k % 2 === 0 ? '#ff1e4d' : '#ffea00');
    }
  }
}

function updateAndDrawBalaceraMinigame() {
  if (!balaceraMinigame.active) return;

  let introProg = 1;
  if (balaceraMinigame.introTimer > 0) {
    balaceraMinigame.introTimer--;
    introProg = 1 - (balaceraMinigame.introTimer / balaceraMinigame.introDuration);
  }
  const easeOut = 1 - Math.pow(1 - introProg, 3);

  // Relajación elástica del retroceso del arma
  balaceraMinigame.recoilX += (0 - balaceraMinigame.recoilX) * 0.24;
  balaceraMinigame.recoilY += (0 - balaceraMinigame.recoilY) * 0.24;
  balaceraMinigame.recoilRot += (0 - balaceraMinigame.recoilRot) * 0.22;
  if (balaceraMinigame.muzzleFlashTimer > 0) balaceraMinigame.muzzleFlashTimer--;
  if (balaceraMinigame.cameraShake > 0) balaceraMinigame.cameraShake--;

  const inSweetSpot = qte.active && !qte.resolved && qte.progress >= 58 && qte.progress <= 91;
  const chargeRatio = (qte.active && !qte.resolved) ? Math.min(1, qte.progress / 60) : 0;

  ctx.save();
  // Oscurecimiento atmosférico dramático detrás del policía
  ctx.fillStyle = 'rgba(6, 5, 14, ' + (0.28 * introProg) + ')';
  fillStage();

  ctx.save()
  ctx.globalAlpha=introProg
  ctx.transform(1,-.055,-.38,1,0,0)
  ctx.fillStyle='#95082c'
  ctx.fillRect(465,60,720,390)
  ctx.fillStyle='#ff1b42'
  ctx.fillRect(435,60,16,390)
  for(let i=0;i<27;i++){
    ctx.fillStyle=i%4?'#180a1888':'#ffceae66'
    ctx.fillRect(1200-((i*173+clock*.65)%1420),65+i*14,90+i%6*48,i%5+1)
  }
  ctx.restore()
  ctx.save()
  ctx.translate(gutter,0)
  // Sacudida de cámara al disparar
  const shakeX = balaceraMinigame.cameraShake > 0 ? (Math.random() - 0.5) * balaceraMinigame.cameraShake * 1.1 : 0;
  const shakeY = balaceraMinigame.cameraShake > 0 ? (Math.random() - 0.5) * balaceraMinigame.cameraShake * 0.8 : 0;

  // Antelación del brazo hacia atrás mientras carga (0..58%) y tensión de puntería
  const cockBackX = (qte.active && !qte.resolved && qte.progress < 58) ? -(qte.progress / 58) * 7 : 0;
  const aimTensionX = (qte.active && !qte.resolved) ? (Math.random() - 0.5) * 3.5 * chargeRatio : 0;
  const aimTensionY = Math.sin(performance.now() * 0.015) * 3.0;

  const slideX = 240 * (1 - easeOut);
  const imgScale = (0.92 + 0.08 * easeOut) * (inSweetSpot ? 1.035 : 1.0);

  // Dibujo del policía (enemigo_balacera o fallback a enemigo_shuriken)
  const activeAsset = balaceraEnemyAsset.loaded ? balaceraEnemyAsset : shurikenTargetAsset;
  const muzzleX = balaceraEnemyAsset.slot ? 168 : 204;
  const muzzleY = balaceraEnemyAsset.slot ? 182 : 158;

  ctx.save();
  // Pivote cerca del hombro/torso derecho para que el retroceso levante el cañón con realismo
  const pivotX = 560;
  const pivotY = 290;
  ctx.translate(pivotX + slideX + cockBackX + balaceraMinigame.recoilX + shakeX + aimTensionX, pivotY + balaceraMinigame.recoilY + shakeY + aimTensionY);
  ctx.rotate(balaceraMinigame.recoilRot);
  ctx.scale(imgScale, imgScale);
  ctx.translate(-pivotX, -pivotY);

  if (activeAsset.loaded) {
    if (balaceraMinigame.muzzleFlashTimer > 8) {
      ctx.filter = 'brightness(1.75) contrast(1.18)';
    } else if (inSweetSpot) {
      ctx.filter = 'brightness(1.30) drop-shadow(0 0 20px #ff1e4d) drop-shadow(0 0 8px #ff2a6d)';
    }
    ctx.save()
    if (burstArt[activeAsset.slot]) {
      if(balaceraMinigame.muzzleFlashTimer<=8){
        const path=new Path2D(activeAsset.slot?'M185 0H850V480H179V200H165V168H185Z':'M204 0H850V480H204Z')
        ctx.clip(path)
      }
      ctx.drawImage(activeAsset.source,0,0,850,478)
    } else ctx.drawImage(activeAsset.source,35,12,785,446)
    ctx.restore()
    ctx.filter = 'none';
  }

  // Carga luminosa y anillo sincronizado al milímetro con la entrada al Sweet Spot (58%..91%)
  if (qte.active && !qte.resolved && qte.progress > 14) {
    const pulseR = (inSweetSpot ? 52 : 24 * chargeRatio) + Math.sin(performance.now() * 0.06) * 6;
    const glow = ctx.createRadialGradient(muzzleX, muzzleY, 2, muzzleX, muzzleY, pulseR);
    if (inSweetSpot) {
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.32, '#00ff88');
      glow.addColorStop(0.68, 'rgba(0, 240, 255, 0.85)');
      glow.addColorStop(1, 'rgba(0, 240, 255, 0)');
    } else {
      glow.addColorStop(0, '#ff8fa3');
      glow.addColorStop(0.5, 'rgba(255, 30, 77, 0.65)');
      glow.addColorStop(1, 'rgba(255, 30, 77, 0)');
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(muzzleX, muzzleY, pulseR, 0, Math.PI * 2);
    ctx.fill();

    // El anillo colapsa sobre el borde del cañón (12px) justo cuando qte.progress alcanza el 58%
    const syncDist = qte.progress < 58
      ? (12 + ((58 - qte.progress) / 58) * 78)
      : Math.max(6, 12 - ((qte.progress - 58) / 33) * 6);
    ctx.strokeStyle = inSweetSpot ? '#00ff88' : 'rgba(255, 234, 0, 0.85)';
    ctx.lineWidth = inSweetSpot ? 4.0 : 2.2;
    ctx.beginPath();
    ctx.arc(muzzleX, muzzleY, syncDist, 0, Math.PI * 2);
    ctx.stroke();

    if (inSweetSpot) {
      ctx.font = '900 16px Courier New, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText('¡BLOQUEÁ AHORA!', muzzleX + 1.5, muzzleY - 50);
      ctx.fillStyle = '#00ff88';
      ctx.fillText('¡BLOQUEÁ AHORA!', muzzleX, muzzleY - 52);
    }
  }

  // Fogonazo explosivo animado al disparar el arma
  if (balaceraMinigame.muzzleFlashTimer > 0) {
    const fRatio = balaceraMinigame.muzzleFlashTimer / 14;
    const fRadius = 85 * fRatio;
    const isParry = balaceraMinigame.muzzleFlashType === 'PARRY';

    const mGrad = ctx.createRadialGradient(muzzleX, muzzleY, 4, muzzleX, muzzleY, fRadius);
    mGrad.addColorStop(0, '#ffffff');
    mGrad.addColorStop(0.3, isParry ? '#00f0ff' : '#ffea00');
    mGrad.addColorStop(0.65, isParry ? 'rgba(0, 240, 255, 0.65)' : 'rgba(255, 30, 77, 0.85)');
    mGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(muzzleX, muzzleY, fRadius, 0, Math.PI * 2);
    ctx.fill();

    // Lengüetas de fuego horizontales saliendo del cañón
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(muzzleX, muzzleY - 12 * fRatio);
    ctx.lineTo(muzzleX - 135 * fRatio, muzzleY);
    ctx.lineTo(muzzleX, muzzleY + 12 * fRatio);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // Trazadoras y ondas de desvío
  for (let i = balaceraMinigame.tracers.length - 1; i >= 0; i--) {
    const tr = balaceraMinigame.tracers[i];
    const alpha = tr.timer / tr.maxTimer;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = tr.color;
    ctx.shadowColor = tr.color;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tr.x1, tr.y1);
    ctx.lineTo(tr.x2, tr.y2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    tr.timer--;
    if (tr.timer <= 0) balaceraMinigame.tracers.splice(i, 1);
  }

  for (let i = balaceraMinigame.parryWaves.length - 1; i >= 0; i--) {
    const pw = balaceraMinigame.parryWaves[i];
    ctx.save();
    ctx.strokeStyle = pw.color;
    ctx.globalAlpha = Math.max(0, pw.alpha);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pw.x, pw.y, pw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    pw.r += pw.speed;
    pw.alpha -= 0.06;
    if (pw.alpha <= 0) balaceraMinigame.parryWaves.splice(i, 1);
  }

  // Casquillos eyectados
  for (let i = balaceraMinigame.shells.length - 1; i >= 0; i--) {
    const sh = balaceraMinigame.shells[i];
    sh.x += sh.vx;
    sh.y += sh.vy;
    sh.vy += 0.42;
    sh.angle += sh.vAng;
    sh.life--;
    ctx.save();
    ctx.translate(sh.x, sh.y);
    ctx.rotate(sh.angle);
    ctx.fillStyle = '#ffea00';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.fillRect(-5, -2.5, 10, 5);
    ctx.strokeRect(-5, -2.5, 10, 5);
    ctx.restore();
    if (sh.life <= 0) balaceraMinigame.shells.splice(i, 1);
  }

  ctx.restore()
  ctx.globalAlpha=introProg
  ctx.save()
  // Leave room for pause and fullscreen even on short screens.
  const titleX=Math.max(0,144*480/Math.min(innerHeight,innerWidth*480/850)-gutter)
  ctx.translate(titleX-200*(1-easeOut),0)
  ctx.transform(1,-.045,-.22,1,0,0)
  ctx.fillStyle='#100c18'
  ctx.fillRect(0,12,354,54)
  ctx.fillStyle='#ec123d'
  ctx.fillRect(0,8,159,52)
  ctx.textAlign='left'
  ctx.font='34px Anton, sans-serif'
  ctx.fillStyle='#fff5e4'
  ctx.fillText('BALACERA',24,49)
  ctx.font='24px Anton, sans-serif'
  ctx.fillText(activeAsset.name,172,47)
  ctx.restore()
  for (let r = 0; r < 3; r++) {
    const ix = titleX+30+r*31;
    const iy = 80;
    ctx.beginPath();
    ctx.arc(ix, iy, 8.5, 0, Math.PI * 2);
    if (balaceraMinigame.results[r] === true) {
      ctx.fillStyle = '#00f0ff';
      ctx.fill();
    } else if (balaceraMinigame.results[r] === false) {
      ctx.fillStyle = '#ff1e4d';
      ctx.fill();
    } else if (r === balaceraMinigame.shotIndex) {
      ctx.fillStyle = '#ffea00';
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  if (balaceraMinigame.screenFlashAlpha > 0) {
    ctx.fillStyle = balaceraMinigame.screenFlashColor;
    ctx.globalAlpha = balaceraMinigame.screenFlashAlpha;
    fillStage();
    balaceraMinigame.screenFlashAlpha *= 0.78;
    if (balaceraMinigame.screenFlashAlpha < 0.01) balaceraMinigame.screenFlashAlpha = 0;
  }

  ctx.restore();
}

// --- MINIJUEGO GRANADA DE ATURDIMIENTO: DESACTIVACIÓN RADIAL (MANTENER DIRECCIÓN + ANIMACIONES ROJAS) ---
const grenadeMistMG = {
  active: false,
  attacker: null,
  phase: 'NONE', // 'THROW' | 'DIAL' | 'CIRCLE_OK' | 'RESOLVE'
  timer: 0,
  startX: 520, startY: 260,
  landX: 425, landY: 255,
  curX: 520, curY: 260,
  circleIdx: 0,
  totalCircles: 3,
  cx: 425, cy: 250,
  outerR: 152,
  centerR: 32,
  targetSlice: 0,
  hoveredSlice: -1,
  lastHoveredSlice: -1,
  isDragging: false,
  fingerX: 425, fingerY: 250,
  lockHoldTimer: 0,
  lockHoldRequired: 34,
  entryTimer: 0,
  entryDuration: 20,
  totalElapsed: 0,
  totalMaxTime: 1080,
  defused: false,
  speedRatio: 0,
  okShake: 0,
  mistParticles: [],
  okWaves: [],
  flashAlpha: 0,
  blastRingR: 0,
  resolveRays: 0,
  onComplete: null
};

function spawnNextGrenadeCircle() {
  const prevX = grenadeMistMG.cx;
  const prevY = grenadeMistMG.cy;
  let nx = 425, ny = 250;
  for (let attempt = 0; attempt < 24; attempt++) {
    nx = rollRange(220, 630);
    ny = rollRange(222, 296);
    if (grenadeMistMG.circleIdx === 0 || Math.hypot(nx - prevX, ny - prevY) >= 135) break;
  }
  grenadeMistMG.cx = nx;
  grenadeMistMG.cy = ny;
  grenadeMistMG.targetSlice = Math.floor(Math.random() * 10);
  grenadeMistMG.hoveredSlice = -1;
  grenadeMistMG.lastHoveredSlice = -1;
  grenadeMistMG.isDragging = false;
  grenadeMistMG.lockHoldTimer = 0;
  grenadeMistMG.entryTimer = grenadeMistMG.entryDuration;

  grenadeMistMG.okShake = 0;
  grenadeMistMG.okWaves = [
    { x: nx, y: ny, r: 24, alpha: 0.72, speed: 9.5, color: 'rgba(255, 42, 109, 0.85)' }
  ];
  grenadeMistMG.phase = 'DIAL';
  grenadeMistMG.timer = 0;
}

function startGrenadeMistMinigame(enemyActor, callback) {
  grenadeMistMG.active = true;
  grenadeMistMG.attacker = enemyActor;
  grenadeMistMG.phase = 'THROW';
  grenadeMistMG.timer = 0;
  grenadeMistMG.startX = enemyActor ? (enemyActor.combatX + 10) : 520;
  grenadeMistMG.startY = enemyActor ? (enemyActor.combatY - 72) : 265;
  grenadeMistMG.landX = 425;
  grenadeMistMG.landY = 258;
  grenadeMistMG.curX = grenadeMistMG.startX;
  grenadeMistMG.curY = grenadeMistMG.startY;
  grenadeMistMG.circleIdx = 0;
  grenadeMistMG.totalElapsed = 0;

  grenadeMistMG.defused = false;
  grenadeMistMG.speedRatio = 0;
  grenadeMistMG.isDragging = false;
  grenadeMistMG.hoveredSlice = -1;
  grenadeMistMG.lastHoveredSlice = -1;
  grenadeMistMG.lockHoldTimer = 0;
  grenadeMistMG.entryTimer = 0;
  grenadeMistMG.okShake = 0;
  grenadeMistMG.mistParticles = [];
  grenadeMistMG.okWaves = [];
  grenadeMistMG.flashAlpha = 0;
  grenadeMistMG.blastRingR = 0;
  grenadeMistMG.resolveRays = 0;
  grenadeMistMG.onComplete = callback || null;

  if (enemyActor) {
    enemyActor.batonDuration = 34;
    enemyActor.batonTimer = 34;
  }
}

function handleGrenadeDialDown(px, py) {
  if (!grenadeMistMG.active || grenadeMistMG.phase !== 'DIAL') return;
  const dist = Math.hypot(px - grenadeMistMG.cx, py - grenadeMistMG.cy);
  if (dist <= grenadeMistMG.centerR + 30) {
    grenadeMistMG.isDragging = true;
    grenadeMistMG.fingerX = px;
    grenadeMistMG.fingerY = py;
    grenadeMistMG.hoveredSlice = -1;
    triggerHaptic(28);
  }
}

function handleGrenadeDialMove(px, py) {
  if (!grenadeMistMG.active || grenadeMistMG.phase !== 'DIAL' || !grenadeMistMG.isDragging) return;
  grenadeMistMG.fingerX = px;
  grenadeMistMG.fingerY = py;

  const dx = px - grenadeMistMG.cx;
  const dy = py - grenadeMistMG.cy;
  const dist = Math.hypot(dx, dy);

  if (dist < 22) {
    grenadeMistMG.hoveredSlice = -1;
    return;
  }

  const rawAng = Math.atan2(dy, dx);
  const normAng = ((rawAng + Math.PI / 2) + Math.PI * 2) % (Math.PI * 2);
  const sliceIdx = Math.floor((normAng / (Math.PI * 2)) * 10) % 10;

  grenadeMistMG.hoveredSlice = sliceIdx;
  if (sliceIdx !== grenadeMistMG.lastHoveredSlice) {
    grenadeMistMG.sectorAt = clock;
    grenadeMistMG.lastHoveredSlice = sliceIdx;
    triggerHaptic(sliceIdx === grenadeMistMG.targetSlice ? 34 : 24);
    const sparkColor = (sliceIdx === grenadeMistMG.targetSlice) ? '#ff1e4d' : '#fff1dc';
    for (let k = 0; k < 4; k++) {
      spawnWallSpark(px, py, (Math.random() - 0.5) * 2.5, sparkColor);
    }
  }
}

function handleGrenadeDialUp() {
  if (!grenadeMistMG.active) return;
  grenadeMistMG.isDragging = false;
  if (grenadeMistMG.phase === 'DIAL') {
    grenadeMistMG.hoveredSlice = -1;
  }
}

function confirmGrenadeCircleLock() {
  grenadeMistMG.isDragging = false;
  react('block')
  grenadeMistMG.phase = 'CIRCLE_OK';
  grenadeMistMG.timer = 0;
  grenadeMistMG.flashAlpha = 0.44;
  grenadeMistMG.okShake = 14;
  grenadeMistMG.resolveRays = 24;
  triggerHaptic([45, 24, 95]);

  const sliceArc = (Math.PI * 2) / 10;
  const midAng = -Math.PI / 2 + (grenadeMistMG.targetSlice + 0.5) * sliceArc;
  const hitArcX = grenadeMistMG.cx + Math.cos(midAng) * grenadeMistMG.outerR;
  const hitArcY = grenadeMistMG.cy + Math.sin(midAng) * grenadeMistMG.outerR;

  // Doble onda expansiva en rojo carmesí + destello central
  grenadeMistMG.okWaves.push({ x: hitArcX, y: hitArcY, r: 12, alpha: 1.0, speed: 7.5, color: '#ff1e4d' });
  grenadeMistMG.okWaves.push({ x: grenadeMistMG.cx, y: grenadeMistMG.cy, r: grenadeMistMG.outerR * 0.65, alpha: 0.95, speed: 6.2, color: '#ff2a6d' });
  grenadeMistMG.okWaves.push({ x: grenadeMistMG.cx, y: grenadeMistMG.cy, r: grenadeMistMG.outerR * 0.92, alpha: 0.85, speed: 4.5, color: '#ffffff' });

  for (let k = 0; k < 42; k++) {
    const ang = midAng + (Math.random() - 0.5) * 1.8;
    const spd = 2.8 + Math.random() * 7.2;
    grenadeMistMG.mistParticles.push({
      x: hitArcX + (Math.random() - 0.5) * 26,
      y: hitArcY + (Math.random() - 0.5) * 26,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 3.5 + Math.random() * 6.0,
      alpha: 0.98,
      color: k % 4 === 0 ? '#ffffff' : (k % 2 === 0 ? '#ff0033' : '#ff2a6d')
    });
  }
}

function finishGrenadeDialPhase(defused) {
  if (!grenadeMistMG.active || grenadeMistMG.phase === 'RESOLVE') return;
  react(defused?'block':'hurt')
  grenadeMistMG.phase = 'RESOLVE';
  grenadeMistMG.timer = 0;
  grenadeMistMG.isDragging = false;
  grenadeMistMG.defused = !!defused;
  grenadeMistMG.speedRatio = defused ? Math.max(0, Math.min(1, 1 - (grenadeMistMG.totalElapsed / grenadeMistMG.totalMaxTime))) : 0;
  grenadeMistMG.blastRingR = 16;
  grenadeMistMG.resolveRays = defused ? 36 : 0;
  grenadeMistMG.flashAlpha = defused ? 0.42 : 0.82;

  const gx = grenadeMistMG.landX;
  const gy = grenadeMistMG.landY;
  if (defused) {
    triggerHaptic([38, 25, 85]);
    for (let k = 0; k < 32; k++) {
      const ang = (Math.PI * 2 / 32) * k;
      const spd = 2.4 + Math.random() * 5.2;
      grenadeMistMG.mistParticles.push({
        x: gx, y: gy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        r: 4 + Math.random() * 6, alpha: 0.92,
        color: k % 3 === 0 ? '#ffffff' : '#ff1e4d'
      });
    }
  } else {
    triggerHaptic([140, 45, 190]);
    for (let k = 0; k < 28; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3.0 + Math.random() * 6.5;
      grenadeMistMG.mistParticles.push({
        x: gx, y: gy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        r: 5 + Math.random() * 7, alpha: 0.90,
        color: k % 2 === 0 ? '#fff1dc' : '#ff1e4d'
      });
    }
  }
}

function drawGrenadeDialCircle(ok){
 const g=grenadeMistMG, r=g.outerR, tau=Math.PI*2
 const found=ok||g.isDragging&&g.hoveredSlice===g.targetSlice
 const progress=ok?1:g.lockHoldTimer/g.lockHoldRequired
 const time=Math.max(0,1-g.totalElapsed/g.totalMaxTime)
 const motion=!reduceFX.matches
 const pulse=motion?Math.max(0,1-(clock-(g.sectorAt??-1000))/165):0
 const side=g.cx<425?Math.min(688,g.cx+320):Math.max(162,g.cx-320)
 ctx.save()
 ctx.translate(side,246)
 if(Math.abs(side-g.cx)<310)ctx.scale(.7,.7)
 ctx.rotate(-.055)
 ribbon(-144,-74,292,144,ink,32)
 ribbon(-141,-82,212,32,red)
 lettering('GRANADA CEGADORA',-35,-65,19,paper,172)
 const action=ok?'¡LISTO!':found?'MANTENÉ':g.isDragging?'BUSCÁ':'ARRASTRÁ'
 lettering(action,0,-6,53,found?red:paper,235)
 lettering(ok?'DIRECCIÓN FIJADA':found?'SIN SOLTAR':g.isDragging?'GIRÁ HASTA DAR CON EL ROJO':'DESDE EL CENTRO',0,44,17,paper,220)
 for(let i=0;i<g.totalCircles;i++){
  const done=i<g.circleIdx||i===g.circleIdx&&ok
  ribbon(-113+i*75,79,72,32,done?red:i===g.circleIdx?paper:ink)
  lettering(done?'OK':'0'+(i+1),-77+i*75,96,19,!done&&i===g.circleIdx?ink:paper,42)
 }
 ctx.restore()
 // Tiempo restante independiente de la carga de la dirección.
 ribbon(126,33,598,12,ink,6)
 if(time<.25&&motion){
  ctx.save();ctx.globalAlpha=.45+.25*Math.sin(clock*.018)
  ribbon(118,28,615,22,red,12);ctx.restore()
 }
 if(time>.02)ribbon(126,33,598*time,12,time<.25?red:paper,6)
 lettering(((g.totalMaxTime-g.totalElapsed)/60).toFixed(1)+' s',764,39,23,paper,76)
 ctx.save()
 ctx.translate(g.cx,g.cy)
 if(!reduceFX.matches){
  const scale=ok?1+.06*Math.sin(g.timer*Math.PI/17):1-.18*(g.entryTimer/g.entryDuration)**3
  ctx.scale(scale,scale)
 }
 function ring(radius,start,end,color,weight){
  ctx.beginPath();ctx.arc(0,0,radius,start,end)
  ctx.lineWidth=weight;ctx.strokeStyle=color;ctx.stroke()
 }
 // Halo de carga y marcas exteriores. El área de toque permanece fija.
 ctx.save()
 ctx.shadowColor=found?red:'#0c0614'
 ctx.shadowBlur=found?16+progress*15:14
 ring(r/2,0,tau,ink,r+8)
 ctx.restore()
 if(!g.isDragging&&!ok&&motion){
  const phase=(clock%1050)/1050
  ctx.save();ctx.globalAlpha=.8*(1-phase)
  ring(48+phase*39,0,tau,paper,3);ctx.restore()
 }
 if(ok&&motion){
  const q=g.timer/34
  ctx.save();ctx.globalAlpha=(1-q)**2
  for(let k=0;k<22;k++){
   ctx.rotate(tau/22)
   ctx.fillStyle=k%3?paper:red
   ctx.fillRect(r+8+q*82,-2,(1-q)*(k%3?22:49),3)
  }
  ctx.restore()
 }
 ring(r+3,0,tau,paper,2)
 for(let i=0;i<10;i++){
  const start=i*tau/10-Math.PI/2, end=start+tau/10, mid=(start+end)/2
  const selected=ok?i===g.targetSlice:i===g.hoveredSlice
  if(selected&&motion){
   ring(r+6+pulse*10,start+.04,end-.04,found?red:paper,3+6*pulse)
  }
  ring(98,start+.014,end-.014,selected?(found?red:paper):'#352934',103)
  ring(r-6,start+.014,end-.014,selected?red:'#a28b91',6)
  ctx.save();ctx.rotate(mid)
  ctx.fillStyle=selected&&!found?ink:paper
  ctx.fillRect(121,-2,15,4)
  if(selected){
   ctx.beginPath();ctx.moveTo(105,0);ctx.lineTo(78,-14);ctx.lineTo(78,14);ctx.fill()
  }
  ctx.restore()
 }
 if(g.isDragging&&!ok){
  ctx.save()
  ctx.rotate(Math.atan2(g.fingerY-g.cy,g.fingerX-g.cx))
  ctx.fillStyle=found?paper:red;ctx.fillRect(0,-2,119,4)
  ctx.restore()
 }
 ring(20,0,tau,found?red:paper,40)
 ring(44,-Math.PI/2,-Math.PI/2+tau*progress,red,7)
 lettering(ok?'OK':found?Math.round(progress*100)+'%':'0'+(g.circleIdx+1),0,2,28,found?paper:ink,65)
 if(found){
  ring(r+4,-Math.PI/2,-Math.PI/2+tau*progress,red,9)
  const end=tau*progress-Math.PI/2
  ring(r+4,end-.054,end+.018,paper,10)
 }
 if(!reduceFX.matches)for(const wave of g.okWaves){
  wave.r+=wave.speed;wave.alpha-=.045
  if(wave.alpha<=0)continue
  ctx.globalAlpha=wave.alpha
  ring(wave.r,0,tau,paper,2)
 }
 ctx.restore()
}

function updateAndDrawGrenadeMistMinigame() {
  if (!grenadeMistMG.active) return;
  grenadeMistMG.timer++;
  if (grenadeMistMG.entryTimer > 0) grenadeMistMG.entryTimer--;
  if (grenadeMistMG.okShake > 0) grenadeMistMG.okShake = Math.max(0, grenadeMistMG.okShake - 0.85);
  if (grenadeMistMG.resolveRays > 0) grenadeMistMG.resolveRays--;

  ctx.save();
  ctx.fillStyle='#1008182b'
  fillStage()
  ribbon(-130-gutter,0,355+gutter,480,'#b3073644',190)
  ribbon(624,0,365+gutter,480,'#90072444',190)
  for(let i=0;i<5;i++)ribbon(637+12*i,0,194,480,'#13091544',190)
  if (grenadeMistMG.phase === 'THROW') {
    const dur = 22;
    const p = Math.min(1, grenadeMistMG.timer / dur);
    const arcH = Math.sin(p * Math.PI) * 115;
    grenadeMistMG.curX = grenadeMistMG.startX + (grenadeMistMG.landX - grenadeMistMG.startX) * p;
    grenadeMistMG.curY = grenadeMistMG.startY + (grenadeMistMG.landY - grenadeMistMG.startY) * p - arcH;

    ctx.strokeStyle = 'rgba(255, 241, 220, 0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(grenadeMistMG.startX, grenadeMistMG.startY);
    ctx.quadraticCurveTo(
      (grenadeMistMG.startX + grenadeMistMG.landX) / 2,
      Math.min(grenadeMistMG.startY, grenadeMistMG.landY) - 130,
      grenadeMistMG.curX, grenadeMistMG.curY
    );
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2a2f3d';
    ctx.strokeStyle = '#fff1dc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(grenadeMistMG.curX, grenadeMistMG.curY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff1e4d';
    ctx.beginPath();
    ctx.arc(grenadeMistMG.curX, grenadeMistMG.curY, 5, 0, Math.PI * 2);
    ctx.fill();

    if (grenadeMistMG.timer >= dur) {
      triggerHaptic(30);
      spawnNextGrenadeCircle();
    }
  } else if (grenadeMistMG.phase === 'DIAL' || grenadeMistMG.phase === 'CIRCLE_OK') {
    const isHoldingCorrect = (grenadeMistMG.phase === 'DIAL' && grenadeMistMG.isDragging && grenadeMistMG.hoveredSlice === grenadeMistMG.targetSlice);

    if (grenadeMistMG.phase === 'DIAL') {
      if (isHoldingCorrect) {
        grenadeMistMG.lockHoldTimer++;
        if (grenadeMistMG.lockHoldTimer % 10 === 0) triggerHaptic(28);
        const sliceArc = (Math.PI * 2) / 10;
        const midAng = -Math.PI / 2 + (grenadeMistMG.targetSlice + 0.5) * sliceArc;
        const sx = grenadeMistMG.cx + Math.cos(midAng) * grenadeMistMG.outerR;
        const sy = grenadeMistMG.cy + Math.sin(midAng) * grenadeMistMG.outerR;
        if (Math.random() < 0.75) {
          spawnWallSpark(sx + (Math.random() - 0.5) * 18, sy + (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 3, Math.random() > 0.3 ? '#ff1e4d' : '#ffffff');
        }
        if (grenadeMistMG.lockHoldTimer >= grenadeMistMG.lockHoldRequired) {
          confirmGrenadeCircleLock();
        }
      } else {
        grenadeMistMG.lockHoldTimer = Math.max(0, grenadeMistMG.lockHoldTimer - 2.5);
      }
    }

    drawGrenadeDialCircle(grenadeMistMG.phase === 'CIRCLE_OK');

    if (grenadeMistMG.flashAlpha > 0.01 && grenadeMistMG.phase === 'CIRCLE_OK') {
      ctx.fillStyle = 'rgba(255, 18, 62, ' + (reduceFX.matches?0:grenadeMistMG.flashAlpha*.55).toFixed(3) + ')';
      fillStage();
      grenadeMistMG.flashAlpha *= 0.84;
    }

    if (grenadeMistMG.phase === 'DIAL') {
      grenadeMistMG.totalElapsed++;
      if (grenadeMistMG.totalElapsed >= grenadeMistMG.totalMaxTime) {
        finishGrenadeDialPhase(false);
      }
    } else if (grenadeMistMG.phase === 'CIRCLE_OK') {
      if (grenadeMistMG.timer >= 34) {
        grenadeMistMG.circleIdx++;
        if (grenadeMistMG.circleIdx >= grenadeMistMG.totalCircles) {
          finishGrenadeDialPhase(true);
        } else {
          spawnNextGrenadeCircle();
        }
      }
    }
  } else if (grenadeMistMG.phase === 'RESOLVE') {
    const gx = grenadeMistMG.landX;
    const gy = grenadeMistMG.landY;
    grenadeMistMG.blastRingR += 9.5;

    if(!grenadeMistMG.defused&&!reduceFX.matches){
      const t=grenadeMistMG.timer/36
      const haze=ctx.createRadialGradient(gx,gy,0,gx,gy,120+520*t)
      haze.addColorStop(0,'rgba(255,239,216,'+(.68*(1-t))+')')
      haze.addColorStop(1,'rgba(255,215,190,0)')
      ctx.fillStyle=haze;fillStage()
    }
    // Final correcto: 3 anillos energizados convergen antes del fundido.
    if(grenadeMistMG.defused && grenadeMistMG.timer<29){
      const t=grenadeMistMG.timer/29;
      ctx.save();ctx.globalAlpha=Math.max(0,1-t);ctx.imageSmoothingEnabled=false;
      for(let k=0;k<3;k++){
        ctx.strokeStyle=k===1?'#ff8fa8':'#db1b44';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(gx,gy,110*(1-t)+12+k*7,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
    const ringAlpha = Math.max(0, 1 - grenadeMistMG.timer / 26);
    ctx.strokeStyle = grenadeMistMG.defused ? 'rgba(255, 30, 77, ' + ringAlpha + ')' : 'rgba(255, 241, 220, ' + ringAlpha + ')';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(gx, gy, grenadeMistMG.blastRingR, 0, Math.PI * 2);
    ctx.stroke();

    if (grenadeMistMG.flashAlpha > 0.01) {
      ctx.fillStyle = grenadeMistMG.defused
        ? 'rgba(255, 22, 68, ' + (reduceFX.matches?0:grenadeMistMG.flashAlpha*.55).toFixed(3) + ')'
        : 'rgba(255, 248, 220, ' + (reduceFX.matches?0:grenadeMistMG.flashAlpha*.55).toFixed(3) + ')';
      fillStage();
      grenadeMistMG.flashAlpha *= 0.84;
    }

    ctx.textAlign = 'center';
    if (grenadeMistMG.timer >= 36) {
      grenadeMistMG.active = false;
      grenadeMistMG.phase = 'NONE';
      const resultObj = { defused: grenadeMistMG.defused, speedRatio: grenadeMistMG.speedRatio };
      const cb = grenadeMistMG.onComplete;
      grenadeMistMG.onComplete = null;
      if (cb) cb(resultObj);
    }
  }

  // Partículas activas
  for (let i = grenadeMistMG.mistParticles.length - 1; i >= 0; i--) {
    const mp = grenadeMistMG.mistParticles[i];
    mp.x += mp.vx;
    mp.y += mp.vy;
    mp.alpha -= 0.025;
    if (mp.alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = mp.alpha;
      ctx.fillStyle = mp.color;
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, mp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      grenadeMistMG.mistParticles.splice(i, 1);
    }
  }

  if(grenadeMistMG.phase==='RESOLVE'){
    const success=grenadeMistMG.defused
    drawFloatingShimmerBanner({
      title:success?'¡PENALIZACIÓN ANULADA!':'¡GRANADA DETONADA!',
      category:success?'DEFENSA':'IMPACTO',
      sub:success?(grenadeMistMG.speedRatio>=.55?'RÁPIDA · SOLO DAÑO DE IMPACTO':'PARCIAL · SOLO DAÑO DE IMPACTO'):'DAÑO COMPLETO + 2 TURNOS VULNERABLE',
      start:clock-grenadeMistMG.timer*1000/60,time:600
    },240)

  }
  ctx.restore();
}

// --- CUT-IN SIN RECUADRO AL FRENTE CON FONDO DESENFOCADO Y MAYOR DURACIÓN ---

function drawImpacts(){
  for (let i = combatVis.effects.length - 1; i >= 0; i--) {
    const ef = combatVis.effects[i];
    if(ef.type==='FX_FLOOR') continue; // dibujado debajo de los personajes, ya actualizado.
    if (ef.type==='FX_SLASH' || ef.type==='SLASH' || ef.type==='CRIMSON_WAVE') {
      // V94: NO dibujar arcos de rectángulos. Sprite auténtico de 6 cuadros.
      const special=!!ef.isCrimson || ef.type==='CRIMSON_WAVE';
      const age=(ef.maxTimer||32)-ef.timer;
      const idx=Math.max(0,Math.min(5,Math.floor(age/4.5)));
      const alpha=ef.timer<9 ? ef.timer/9 : 1;
      drawNocturnaCombatFx('slash',idx,ef.x,ef.y,
        special?0.83:0.64,alpha,0,ef.slashDir==='UP');
    } else if (ef.type==='FX_AIR') {
      const age=(ef.maxTimer||18)-ef.timer;
      const idx=Math.max(0,Math.min(5,Math.floor(age/3)));
      drawNocturnaCombatFx('air',idx,ef.x,ef.y,0.23,
        Math.min(1,ef.timer/6));
    } else if(ef.type==='FX_SHOT') {
      const age=(ef.maxTimer||18)-ef.timer;
      const idx=Math.max(0,Math.min(5,Math.floor(age/3)));
      drawNocturnaCombatFx('shot',idx,ef.x,ef.y,0.39,
        Math.min(1,ef.timer/5));
    } else if (ef.type === 'CRIMSON_PRECHARGE') {
      const pct=1-ef.timer/(ef.maxTimer||10);
      const yStart=-15;
      const tip=yStart+(ef.y-yStart)*Math.min(1,.20+pct*.8);
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.globalAlpha=(1-Math.max(0,pct-.68)*3.0)*.75;
      ctx.strokeStyle='#a71945';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(ef.x+32,yStart);
      ctx.lineTo(ef.x+23,tip*.28);
      ctx.lineTo(ef.x+16,tip*.58);
      ctx.lineTo(ef.x+5,tip);ctx.stroke();
      ctx.fillStyle='#ff7b9f';
      for(let k=0;k<5;k++)ctx.fillRect(Math.round(ef.x+20+Math.sin(k*1.9+ef.seed)*11),Math.round(tip*k/5),2,4);
      ctx.restore();
    } else if (ef.type === 'CRIMSON_BOLT') {
      const age=(ef.maxTimer||30)-ef.timer;
      const reach=age<=2 ? Math.min(1,.42+age*.31) : 1;
      const intensity=age<5 ? 1 : Math.max(0,(30-age)/25);
      const nodes=ef.nodes||makeNocturnaCrimsonPath(ef.x,ef.y,ef.seed||0);
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.lineCap='square';ctx.lineJoin='miter';
      // Núcleo irregular con espesor variable; hasta 3 trazos y pocas ramas.
      if(age<23){
        const segments=Math.max(1,Math.min(nodes.length-1,Math.ceil((nodes.length-1)*reach)));
        ctx.globalAlpha=Math.min(1,intensity*1.05);
        const drawStroke=(stroke,width)=>{
          ctx.strokeStyle=stroke;ctx.lineWidth=width;
          ctx.beginPath();ctx.moveTo(nodes[0].x,nodes[0].y);
          for(let j=1;j<=segments;j++)ctx.lineTo(nodes[j].x,nodes[j].y);
          ctx.stroke();
        };
        drawStroke('#380719',18);
        drawStroke('#ae123d',12);
        drawStroke('#fa315e',7);
        if(age<14)drawStroke('#ffe4e5',3.5);
        if(age>=2 && age<15){
          ctx.globalAlpha=intensity*.78;
          for(let j=3;j<nodes.length-2;j+=4){
            const n=nodes[j];
            const dir=j%8===3?-1:1;
            ctx.strokeStyle='#dd2855';ctx.lineWidth=3;
            ctx.beginPath();ctx.moveTo(n.x,n.y);
            ctx.lineTo(n.x+dir*(17+(j%3)*5),n.y-13);
            ctx.lineTo(n.x+dir*(29+(j%3)*5),n.y-6);
            ctx.stroke();
          }
        }
      }
      if(age>=2 && age<26){
        const pct=(age-2)/24;
        // Destello puntual + anillo de descarga en plano del objetivo.
        ctx.globalAlpha=Math.max(0,Math.min(1,(26-age)/19));
        ctx.fillStyle=age<8?'rgba(255,232,235,.62)':'rgba(242,43,82,.20)';
        const flashSize=Math.max(0,16-age*.45);
        ctx.fillRect(Math.round(ef.x-flashSize),Math.round(ef.y-flashSize*.55),
          Math.round(flashSize*2),Math.round(flashSize*1.1));
        const radius=12+Math.min(1,pct*2.3)*51;
        ctx.strokeStyle=age<9?'#ff8da4':'#c72551';
        ctx.lineWidth=age<9?5:3;
        ctx.beginPath();ctx.ellipse(ef.x,ef.y+13,radius,radius*.29,0,0,Math.PI*2);ctx.stroke();
        // Fragmentos pequeños: energía, NO salpicaduras de sangre.
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4+ef.seed;
          const k=radius*.85;
          ctx.fillStyle=j%2?'#ffa1af':'#e02b53';
          ctx.fillRect(Math.round(ef.x+Math.cos(a)*k),Math.round(ef.y+13+Math.sin(a)*k*.29),3,2);
        }
      }
      ctx.restore();
    } else if (ef.type === 'CRIMSON_SPARK') {
      ef.x+=ef.vx;ef.y+=ef.vy;ef.vx*=.96;ef.vy*=.96;
      ctx.save();ctx.globalAlpha=Math.max(0,ef.timer/ef.maxTimer);
      ctx.fillStyle=ef.timer%4<2?'#f97891':'#bf193e';
      ctx.fillRect(Math.round(ef.x),Math.round(ef.y),2,2);ctx.restore();
    } else if (ef.type === 'DEFENSE_PARRY') {
      const a=Math.max(0,ef.timer/(ef.maxTimer||17));
      ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=a;
      ctx.strokeStyle='#f13761';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(ef.x,ef.y,(1-a)*26+9,-Math.PI*.6,Math.PI*.55);ctx.stroke();
      ctx.fillStyle='#ffb7c5';
      for(let k=0;k<6;k++){const ang=(k/6)*Math.PI*2;
        ctx.fillRect(Math.round(ef.x+Math.cos(ang)*(12+(1-a)*30)),Math.round(ef.y+Math.sin(ang)*(12+(1-a)*22)),3,3);}
      ctx.restore();
    } else if (ef.type === 'BATON_SHOCK') {
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.globalAlpha=Math.min(1,ef.timer/10);
      for(let j=0;j<12;j++){
        const a=(j/12)*Math.PI*2+ef.timer*.09;
        const radius=11+(1-ef.timer/(ef.maxTimer||32))*13;
        const xx=Math.round(ef.x+Math.cos(a)*radius),yy=Math.round(ef.y+Math.sin(a)*radius*.7);
        ctx.fillStyle=j%3===0?'#ffe2f1':'#c055a0';
        ctx.fillRect(xx,yy,3,2);
      }
      ctx.restore();
    } else if (ef.type === 'SHURIKEN_PROJ') {
      const prog=1-(ef.timer/ef.maxTimer);
      const cx=ef.startX+(ef.endX-ef.startX)*prog;
      const cy=ef.startY+(ef.endY-ef.startY)*prog;
      ef.angle+=.60;
      ctx.save();ctx.translate(Math.round(cx),Math.round(cy));
      ctx.rotate(ef.angle);ctx.imageSmoothingEnabled=false;
      // V94: shuriken de la tercera fila, elemento 3 (katana decorativa ignorada).
      const sprite=nocturnaCombatFx.loaded && nocturnaCombatFx.slices.items[2];
      if(sprite) {
        const w=Math.round(sprite.width*.27),h=Math.round(sprite.height*.27);
        ctx.drawImage(sprite,-Math.round(w/2),-Math.round(h/2),w,h);
      }
      ctx.restore();
    } else if (ef.type === 'BULLET') {
      ctx.save();ctx.imageSmoothingEnabled=false;
      const dx=ef.x2-ef.x1,dy=ef.y2-ef.y1;
      const count=Math.max(1,Math.min(35,Math.ceil(Math.hypot(dx,dy)/7)));
      for(let j=0;j<=count;j++){
        const t=j/count;
        ctx.fillStyle=j%4===0?'#fff3c7':(ef.color||'#dfae56');
        ctx.fillRect(Math.round(ef.x1+dx*t),Math.round(ef.y1+dy*t),4,2);
      }
      ctx.restore();
    }
    ef.timer--;
    if (ef.timer <= 0) combatVis.effects.splice(i, 1);
  }

}
function down(pt){
  if (grenadeMistMG.active) {
    handleGrenadeDialDown(pt.x, pt.y);
    return;
  }
  if (balaceraMinigame.active && qte.active && !qte.resolved) {
    triggerActiveDefense();
    return;
  }
  if (shurikenMinigame.active) {
    resolveShurikenTap(pt.x, pt.y);
    return;
  }

  if (traceMinigame.active && !traceMinigame.completed) {
    if (traceMinigame.introTimer > 8) return;
    if (traceMinigame.mode === 'KATANA_SLASH' && traceMinigame.curvePts.length > 1) {
      const firstPt = traceMinigame.curvePts[0];
      const lastPt = traceMinigame.curvePts[traceMinigame.curvePts.length - 1];
      const dStart = Math.hypot(pt.x - firstPt.x, pt.y - firstPt.y);
      const dEnd = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
      if (dStart <= 78 || dEnd <= 78) {
        traceMinigame.introTimer = 0;
        traceMinigame.isDrawing = true;
        traceMinigame.slashDir = (dStart <= dEnd) ? 1 : -1;
        traceMinigame.fillProg = 0.05;
        traceMinigame.fingerX = pt.x;
        traceMinigame.fingerY = pt.y;
        const originPt = traceMinigame.slashDir === 1 ? firstPt : lastPt;
        traceMinigame.trail = [{ x: originPt.x, y: originPt.y }];
        triggerHaptic(28);
        for (let k = 0; k < 10; k++) spawnWallSpark(originPt.x, originPt.y, (Math.random() - 0.5) * 3, k % 2 === 0 ? '#ff1e4d' : '#ffffff');
      }
      return;
    }
    const startNode = traceMinigame.nodes[0];
    const dist = Math.hypot(pt.x - startNode.x, pt.y - startNode.y);
    if (dist <= 58) {
      traceMinigame.introTimer = 0;
      traceMinigame.isDrawing = true;
      traceMinigame.currentNode = 1;
      traceMinigame.fingerX = pt.x;
      traceMinigame.fingerY = pt.y;
      traceMinigame.trail = [{ x: startNode.x, y: startNode.y }];
      for (let k = 0; k < 6; k++) spawnWallSpark(startNode.x, startNode.y, 1, traceMinigame.accentColor);
    }
    return;
  }

}
function handlePointerMove(clientX, clientY) {
  if (grenadeMistMG.active && grenadeMistMG.isDragging) {
    const gPt = getCanvasCoords(clientX, clientY);
    handleGrenadeDialMove(gPt.x, gPt.y);
    return;
  }
  if (!traceMinigame.active || !traceMinigame.isDrawing || traceMinigame.completed) return;
  const pt = getCanvasCoords(clientX, clientY);
  traceMinigame.fingerX = pt.x;
  traceMinigame.fingerY = pt.y;
  traceMinigame.trail.push({ x: pt.x, y: pt.y });
  if (traceMinigame.trail.length > 45) traceMinigame.trail.shift();

  if (traceMinigame.mode === 'KATANA_SLASH' && traceMinigame.curvePts.length > 1) {
    const pts = traceMinigame.curvePts;
    const lastIdx = pts.length - 1;
    let bestIdx = -1;
    let bestDist = 99999;
    for (let i = 0; i < pts.length; i++) {
      const d = Math.hypot(pt.x - pts[i].x, pt.y - pts[i].y);
      if (d < bestDist) { bestDist = d; bestIdx = i; }
    }
    if (bestDist <= 82 && bestIdx !== -1) {
      const tProg = (traceMinigame.slashDir === 1) ? (bestIdx / lastIdx) : ((lastIdx - bestIdx) / lastIdx);
      if (tProg > traceMinigame.fillProg && (tProg - traceMinigame.fillProg) <= 0.45) {
        traceMinigame.fillProg = tProg;
        for (let k = 0; k < 3; k++) {
          spawnWallSpark(pts[bestIdx].x + (Math.random() - 0.5) * 14, pts[bestIdx].y + (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 3.5, k === 0 ? '#ffffff' : '#ff1e4d');
        }
        if (traceMinigame.fillProg >= 0.90) {
          traceMinigame.fillProg = 1.0;
          traceMinigame.completed = true;
          traceMinigame.isDrawing = false;
          traceMinigame.successFlash = 10;
          triggerHaptic([36, 22, 68]);
          for (let i = 0; i < pts.length; i += 3) {
            spawnWallSpark(pts[i].x, pts[i].y, (Math.random() - 0.5) * 4, i % 2 === 0 ? '#ff1e4d' : '#ffffff');
          }
        }
      }
    }
    return;
  }

  if (Math.random() < 0.65) spawnWallSpark(pt.x, pt.y, (Math.random() - 0.5) * 2.5, traceMinigame.accentColor);

  const targetNode = traceMinigame.nodes[traceMinigame.currentNode];
  if (targetNode && Math.hypot(pt.x - targetNode.x, pt.y - targetNode.y) <= 48) {
    for (let k = 0; k < 12; k++) spawnWallSpark(targetNode.x, targetNode.y, (Math.random() - 0.5) * 3, '#ffea00');
    traceMinigame.currentNode++;
    if (traceMinigame.currentNode >= traceMinigame.nodes.length) {
      traceMinigame.completed = true;
      traceMinigame.isDrawing = false;
      traceMinigame.successFlash = 22;
      triggerHaptic([45, 30, 90]);
    }
  }
}

function handlePointerUp() {
  if (grenadeMistMG.active) {
    handleGrenadeDialUp();
    return;
  }
  if (traceMinigame.active && traceMinigame.isDrawing && !traceMinigame.completed) {
    traceMinigame.isDrawing = false;
    traceMinigame.currentNode = 0;
    traceMinigame.fillProg = 0;
    traceMinigame.slashDir = 0;
    traceMinigame.trail = [];
  }
}


function sparks(timeScale){
  for (let i = atmosphere.sparks.length - 1; i >= 0; i--) {
    const sp = atmosphere.sparks[i];
    ctx.fillStyle = sp.color;
    ctx.fillRect(sp.x, sp.y, 2.5, 2.5);
    sp.x += sp.vx * timeScale; sp.y += sp.vy * timeScale;
    sp.vy += 0.08 * timeScale; sp.life -= timeScale;
    if (sp.life <= 0) atmosphere.sparks.splice(i, 1);
  }
}
function drawNocturnaCombatFx(type,i,x,y,size,alpha,rotation,flip){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.globalAlpha=alpha
 ctx.shadowColor='#ff1747';ctx.shadowBlur=12
 if(type==='slash'){
  const pts=[]
  for(let k=0;k<=40;k++){
   const t=k/40
   pts.push({x:(t-.5)*320,y:(flip?-1:1)*(175*t-122+Math.sin(t*Math.PI)*60)})
  }
  const trail=pts.slice(Math.max(0,(i-3)*9),Math.min(41,14+i*12))
  drawTaperedSlashBody(trail,16-i,'#eb103f','#370521',2)
  drawTaperedSlashBody(trail,7-i,'#fff3e7','#ff5b82',1)
  if(size>.7)drawRedSlashElectricity(trail,1)
 }else{
  ctx.strokeStyle='#fff';ctx.lineWidth=6-i;ctx.beginPath();ctx.arc(0,0,18+i*13,0,Math.PI*2);ctx.stroke()
 }
 ctx.restore()
}
let pointerId=null,acc=0
const pads=[traceMinigame,shurikenMinigame,bloodDrainMG,grenadeMistMG,balaceraMinigame]
function resetPads(){
 resetSed()
 stage.guard(false);stage.focus('')
 $('challenge').classList.remove('mist')
 $('battle').removeAttribute('data-reaction')
 bloodMeltIntro.active=false;stage.intro?.(0)
 cutinState.active=false;shimmer=null;$('callout').style.cssText='' 
 for(const m of pads)m.active=false
 pointerId=null;acc=0;atmosphere.sparks=[];combatVis.effects=[]
 setBloodDrainButtonMode(false)
 $('timing-container').classList.remove('pump')
}
// Keep the 850 × 480 play field centered. Only scenery and effects
// extend into the extra horizontal space on wide phones.
let gutter=0
function fitPad(){
 const width=Math.max(850,Math.round(480*innerWidth/innerHeight))
 if(canvas.width!==width)canvas.width=width
 gutter=(width-850)/2
}
function fillStage(){
 ctx.fillRect(-gutter,0,canvas.width,canvas.height)
}
function getCanvasCoords(x,y){
 const r=canvas.getBoundingClientRect()
 return {x:(x-r.left)*canvas.width/r.width-gutter,y:(y-r.top)*480/r.height}
}
canvas.onpointerdown=e=>{
 if(paused||done||pointerId!==null)return
 e.preventDefault();pointerId=e.pointerId
 if(canvas.hasPointerCapture(pointerId)===false&&e.isTrusted)canvas.setPointerCapture(pointerId)
 if(bloodDrainMG.active)pumpBloodDrainVial(e)
 else down(getCanvasCoords(e.clientX,e.clientY))
}
canvas.onpointermove=e=>{if(!paused&&pointerId===e.pointerId)handlePointerMove(e.clientX,e.clientY)}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(pointerId===e.pointerId){pointerId=null;handlePointerUp()}
}
function renderPads(dt){
 acc+=dt*.06
 while(acc>=1){
  acc--
  const active=pads.some(m=>m.active)
  const fx=bloodMeltIntro.active||shimmer||cutinState.active||combatVis.effects.length||atmosphere.sparks.length
  $('challenge').hidden=!(active||fx)
  $('challenge').classList.toggle('playing',active)
  $('challenge').classList.toggle('trace',traceMinigame.active)
  $('challenge').classList.toggle('mist',grenadeMistMG.active)
  document.getElementById('challenge').classList.toggle('perfect',cutinState.active)
  document.getElementById('challenge').classList.toggle('burst',balaceraMinigame.active)
  $('timing-container').classList.toggle('pump',bloodDrainMG.active)
  $('battle').classList.toggle('announcing',!!shimmer)
  if(!active&&!fx)continue
  fitPad()
  ctx.resetTransform()
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.translate(gutter,0)
  ctx.save()
  if(traceMinigame.active)updateAndDrawTraceMinigame()
  else if(grenadeMistMG.active)updateAndDrawGrenadeMistMinigame()
  else if(shurikenMinigame.active)updateAndDrawShurikenMinigame()
  else if(bloodDrainMG.active)updateAndDrawBloodDrainMinigame()
  else if(balaceraMinigame.active)updateAndDrawBalaceraMinigame()
  ctx.restore()
  drawImpacts();sparks(1)
  if(bloodMeltIntro.active){updateAndDrawBloodMeltIntro();stage.intro?.(bloodMeltIntro.fadeFactor)}
  if(shimmer)drawFloatingShimmerBanner(shimmer,252)
  if(cutinState.active)drawFullScreenParryCutin()
 }
}

stage.bind(frame)
}
