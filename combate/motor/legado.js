import './rules.js'
import './lab-config.js'
export function combate(stage){
const $=id=>document.getElementById(id)
const prologueState={tutorialCombatActive:false},combatVis={effects:[]},qte={},traceMinigame={},bloodDrainMG={},balaceraMinigame={}
const combatSession=CombatRules.createSession(),rollRange=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
let player,practice='',clock=0,queue=[],paused=false,done=true,enabled=false,mini=null,caption=0,tick=0
function setTimeout(fn,ms){queue.push({fn,at:clock+ms})}
function notice(text){$('feedback').textContent=text;caption=clock+1150}
function banner(text,time,fn,portrait=false){
 const el=$('callout')
 el.className=portrait?'art':'stripe'
 $('headline').textContent=text.replace(/^[^A-ZÁÉÍÓÚ¡¿]+/u,'')
 el.hidden=false
 el.getAnimations().forEach(a=>{a.cancel();a.play()})
 const token=++tick
 setTimeout(()=>{if(token===tick)el.hidden=true;if(fn)fn()},time)
}
const showBulletTimeBanner=(t,sub,c,n,fn)=>banner(t+(sub?' · '+sub:''),sub?980:740,fn)
const startBloodMeltIntro=fn=>banner('¡QUE SANGREN!',1160,fn,true)
const triggerPerfectParryCutin=fn=>banner('¡DEVUELTO!   3 / 3',1050,fn,true)
const triggerHaptic=pattern=>{if(navigator.userActivation?.isActive)navigator.vibrate?.(pattern)}
const spawnWallSpark=()=>{},spawnNocturnaBloodFx=()=>{},triggerCombatImpactBulletTime=()=>stage.flash()
const startBalaceraOverlay=()=>balaceraMinigame.active=true,stopBalaceraOverlay=()=>balaceraMinigame.active=false
function triggerBalaceraShotVisual(n,ok){stage.flash();notice(ok?'Bloqueo  '+(n+1)+'/3':'Falló el bloqueo')}
const triggerVampireActionAnim=()=>stage.lunge(player,getActiveTargetEnemy(),380)
function animateMelee(a,b,special,dir,impact,end){
 const attacker=a==='PLAYER'?player:a
 stage.lunge(attacker,b||player,850)
 setTimeout(()=>{stage.flash();impact()},370)
 if(end)setTimeout(end,865)
}
function animateSingleShurikenThrow(target,cb){stage.flash();setTimeout(cb,115)}
function getActiveTargetEnemy(){return combatSession.activeTarget()}
function spawnBodyDamageText(who,isPlayer,num,kind,label){
 const el=document.createElement('div');el.className='number '+kind
 el.textContent=num+' '+(kind==='STUN'?'POSTURA':kind==='BLOOD'?'SANGRE':'')+' '+label
 el.style.left=(who===player?23:who.slot===0?51:75)+'%'
 el.style.top=(kind==='STUN'?46:kind==='BLOOD'?57:36)+'%'
 $('floats').append(el);setTimeout(()=>el.remove(),1100)
 if(kind==='HP_DMG')stage.hurt(who)
}
function setPlayerMenuEnabled(v){enabled=v;$('commands').hidden=!v;updateCombatUI()}
function card(a){
 const row=(label,n,max,color)=>'<div class="stat"><span>'+label+'</span><i style="--tone:'+color+';--size:'+Math.max(0,n/max*100)+'%"></i>'+Math.max(0,n)+'</div>'
 return '<b>'+a.name+'</b> '+(a.hp<=0?'FUERA':a.stunnedTurns?'ATURDIDA/O':a.hemorrhageTurns?'MARCA ×'+a.hemorrhageTurns:a.grenadeDebuffTurns?'VULNERABLE ×'+a.grenadeDebuffTurns:a.defending?'GUARDIA':'')+row('VIDA',a.hp,a.maxHp,'#fb3557')+row('POST.',a.stun,30,'#ffcb64')+row('SANG.',a.blood,100,'#bf77ff')
}
function updateCombatUI(){
 getActiveTargetEnemy()
 $('heroStats').innerHTML=card(player)
 $('targets').innerHTML=combatSession.enemies.map((a,i)=>'<button data-i="'+i+'" class="'+(i===combatSession.selected?'selected':'')+'" '+(a.hp<=0?'disabled':'')+'>'+card(a)+'</button>').join('')
 $('order').textContent=combatSession.order.map((_,i,arr)=>arr[(i+combatSession.index)%arr.length].actor).filter(a=>a.hp>0).map(a=>a.name).join('   ›   ')
 $('mark').disabled=player.blood<20;$('crimson').disabled=player.blood<35
 for(let k of ['hp','blood']){$(k).disabled=!player.items[k];$(k).querySelector('small').textContent='× '+player.items[k]}
 stage.sync(player,combatSession.enemies,combatSession.selected)
}
$('targets').onclick=e=>{
 const btn=e.target.closest('[data-i]')
 if(!enabled||!btn||btn.disabled)return
 combatSession.selected=Number(btn.dataset.i);updateCombatUI()
}
const commands={katana:()=>playerAttack('KATANA'),stars:()=>playerAttack('SHURIKEN'),crimson:()=>playerBloodSkill('CRIMSON'),drain:()=>playerBloodSkill('DRAIN'),mark:()=>playerBloodSkill('BLOOD_MARK'),defend:playerDefend,hp:()=>playerUseItem('HP'),blood:()=>playerUseItem('BLOOD')}
for(const [id,fn] of Object.entries(commands))$(id).onclick=()=>{
 if(!enabled||done||paused)return
 if(['crimson','drain','mark'].includes(id)){
  setPlayerMenuEnabled(false);banner($(id).firstChild.textContent,780,fn,true)
 }else fn()
}
function checkEndCombat(){
 if(done)return true
 const result=CombatRules.result(player,combatSession.enemies)
 if(result==='ACTIVE')return false
 done=true;queue=[];setPlayerMenuEnabled(false)
 $('callout').hidden=true;$('timing-container').className=''
 $('config').hidden=false;$('result').textContent=result==='VICTORY'?'VICTORIA':'DERROTA'
 $('start').textContent='Otra ronda';$('pause').hidden=true
 return true
}
function start(){
 done=false;paused=false;clock=0;queue=[];mini=null;qte.active=false;bloodDrainMG.active=false;balaceraMinigame.active=false
 $('config').hidden=true;$('pause').hidden=false;$('pause').textContent='Ⅱ';$('challenge').hidden=true;$('floats').replaceChildren();$('feedback').textContent='';$('timing-container').className=''
 const level=$('difficulty').value,advantage=$('entry').value
 practice=$('practice').value
 const enemies=CombatLabConfig.encounter({difficulty:level,enemies:+$('countLab').value}).enemies.map((e,i)=>({...e,name:i?'COBRADOR':'MAFIOSO',slot:i,maxHp:e.hp,stun:30,maxStun:30,blood:40,maxBlood:100,bloodVials:2,hemorrhageTurns:0,stunnedTurns:0,combatX:500,combatY:330}))
 player={name:'NOCTURNA',slot:-1,hp:100,maxHp:100,stun:30,maxStun:30,def:9,spd:15,blood:40,maxBlood:100,items:{hp:2,blood:2},defending:false,stunnedTurns:0,grenadeDebuffTurns:0}
 combatSession.begin(player,enemies,advantage,enemies[0],rollRange)
 stage.reset();setPlayerMenuEnabled(false);opening(advantage)
}
$('start').onclick=start
function pause(){
 if(done)return
 paused=!paused;$('paused').hidden=!paused
}
$('pause').onclick=pause;$('resume').onclick=pause
$('quit').onclick=()=>{done=true;paused=false;queue=[];mini=null;qte.active=false
 for(const id of ['paused','pause','commands','challenge','callout'])$(id).hidden=true
 $('timing-container').className='';$('config').hidden=false;$('result').textContent='COMBATE'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&!done)pause()})
function tap(e){
 if(done||paused)return
 if(qte.active)triggerActiveDefense(e)
 else if(mini?.mode==='drain')pumpBloodDrainVial()
}
$('btn-active-def').onpointerdown=tap
window.onkeydown=e=>{if(e.repeat)return;if((qte.active||mini?.mode==='drain')&&['Space','Enter','KeyK','ShiftLeft'].includes(e.code)){e.preventDefault();tap(e)}if(e.code==='Escape')pause()}
function panel(mode,title,ms,callback,extra={}){
 mini={mode,ms,callback,start:clock,...extra}
 $('challenge').hidden=false;$('objective').textContent=title
}
function finish(value){
 const m=mini;mini=null;$('challenge').hidden=true
 setTimeout(()=>m.callback(value),190)
}
function traceStart(){
 const t=traceMinigame,rune=t.mode==='CRIMSON'
 const pts=(rune?t.nodes:t.curvePts).map(({x,y})=>[x,y])
 panel('trace',rune?'Runa · Seguí los puntos desde el rojo':t.title.includes('1/2')?'Tajo 1/2 · Deslizá por la línea':'Tajo 2/2 · Deslizá por la línea',t.maxTimer*1000/60,t.onComplete,{pts,rune,index:0})
}
function startBloodDrainMinigame(target,cb){panel('drain','Pulsá varias veces · Terminá entre 75 y 100',3250,cb,{fill:14})}
function pumpBloodDrainVial(){
 if(mini?.mode!=='drain')return
 let f=mini.fill
 mini.fill+=10.8*Math.max(f<75?.56:.79,1-.0044*f)
 if(mini.fill>100){notice('Desborde');finish({failed:true})}
}
function startShurikenPrecisionMinigame(cb){
 const hits=[]
 function next(){
 if(hits.length===5){notice(hits.filter(Boolean).length+' / 5 aciertos');cb(hits);return}
 panel('pulse','Precisión  '+(hits.length+1)+'/5 · Tocá al coincidir los aros',1050,ok=>{hits.push(ok);next()},{cx:255+Math.random()*340,cy:160+Math.random()*160})
 }
 next()
}
function startGrenadeMistMinigame(enemy,cb){
 panel('mist','Niebla · Tocá los símbolos en orden',3600,cb,{index:0,pts:[[145,245],[340,110],[500,340],[705,175]].sort(()=>Math.random()-.5)})
}
const pad=$('pad'),ctx=pad.getContext('2d')
function pointer(e){
 const m=mini;if(!m||paused)return
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)*850/r.width,y=(e.clientY-r.top)*480/r.height
 const near=([a,b],radius=60)=>Math.hypot(x-a,y-b)<radius
 if(e.type==='pointerdown'){
  pad.setPointerCapture(e.pointerId)
  if(m.mode==='drain')return pumpBloodDrainVial()
  if(m.mode==='pulse'){
   const ok=near([m.cx,m.cy],73)&&clock-m.start>=650&&clock-m.start<=970
   notice(ok?'Acierto':'Fallo');finish(ok);return
  }
  if(m.mode==='mist'){
   if(near(m.pts[m.index])&&++m.index===4)finish({defused:true,speedRatio:1-(clock-m.start)/m.ms})
   return
  }
  if(!m.index&&!m.rune&&near(m.pts.at(-1)))m.pts.reverse()
 }
 if(m.mode!=='trace'||!e.buttons&&e.type!=='pointerdown')return
 for(let i=Math.min(m.pts.length-1,m.index+(m.rune?0:5));i>=m.index;i--){
  if(near(m.pts[i])){m.index=i+1;break}
 }
 if(m.index>=m.pts.length){notice('¡Perfecto!');finish(true)}
}
pad.onpointerdown=pad.onpointermove=pointer
function challenge(dt){
 const m=mini,t=(clock-m.start)/m.ms
 ctx.clearRect(0,0,850,480);ctx.fillStyle='#fb3356';ctx.fillRect(0,469,850*(1-t),8)
 const circle=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=7;ctx.stroke()}
 if(m.mode==='trace'){
  ctx.beginPath();m.pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.lineWidth=11;ctx.strokeStyle='#fff4df';ctx.stroke()
  m.pts.slice(0,m.index).forEach(([x,y])=>circle(x,y,9,'#ff2756'))
  circle(...m.pts[m.index],30,'#ff385c')
  if(!m.index&&!m.rune)circle(...m.pts.at(-1),27,'#ff385c')
 }else if(m.mode==='drain'){
  m.fill=Math.max(0,m.fill-(.42+m.fill*.0026)*dt*.06)
  ctx.fillStyle='#432639';ctx.fillRect(135,205,580,60);ctx.fillStyle='#2a937c';ctx.fillRect(570,205,145,60)
  ctx.fillStyle='#ff3156';ctx.fillRect(135,218,m.fill*5.8,34)
  ctx.fillStyle='white';ctx.font='bold 38px monospace';ctx.fillText(Math.floor(m.fill)+' %',360,174)
 }else if(m.mode==='pulse'){
  circle(m.cx,m.cy,48,'#fff');circle(m.cx,m.cy,Math.max(9,177-165*t),t>=650/1050&&t<=970/1050?'#5df9cf':'#fa3552')
 }else m.pts.forEach(([x,y],i)=>{circle(x,y,48,i===m.index?'#ff3156':'#767184');ctx.fillStyle='white';ctx.font='bold 40px monospace';ctx.fillText(i+1,x-12,y+14)})
 if(t>=1){
  if(m.mode==='drain')finish({failed:m.fill<75,fillRatio:m.fill/100,isOptimal:m.fill>=75})
  else if(m.mode==='mist')finish({defused:false})
  else{notice('Tiempo agotado');finish(false)}
 }
}
function frame(ms){
 if(paused||done)return
 const dt=Math.min(ms,90);clock+=dt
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
 if(mini)challenge(dt)
 combatVis.effects.length=0
}
stage.bind(frame)
function opening(advantage){const target=getActiveTargetEnemy(),cu=null,proceedAfterOpening=processCurrentTurn;
  // UI limpia al iniciar: primero corre 'QUE SANGREN!' sin superponerse con ningún otro anuncio
  triggerHaptic([35, 25, 65]);
  startBloodMeltIntro(function() {
    if (cu) cu.classList.remove('ui-clean');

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
  });
}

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
  traceMinigame.onComplete = callback; traceStart();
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
  traceMinigame.onComplete = callback; traceStart();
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
  if (checkEndCombat()) return;
  const finishedEntry = combatSession.current();
  if (finishedEntry && finishedEntry.type === 'PLAYER' && player.grenadeDebuffTurns > 0) {
    player.grenadeDebuffTurns--;
  }
  combatSession.advance();
  processCurrentTurn();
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
  if (player.stunnedTurns > 0) {
    notice('Aturdida · perdés el turno');player.stunnedTurns--; player.stun = player.maxStun;
    spawnBodyDamageText(player, true, '+30', 'STUN', 'RECUPERADA');
    updateCombatUI();
    setPlayerMenuEnabled(false);
    setTimeout(advanceTurnQueue, 450);
    return;
  }

  triggerHaptic(22);
  if (prologueState.tutorialCombatActive && !tutorialCombatState.introHintShown) {
    showTutorialHintModal(function() {
      showBulletTimeBanner('TU TURNO', '', '#ff2a6d', 86, function() {
        setPlayerMenuEnabled(true);
      }, { stackable: false, style: 'TURN_BIG' });
    });
    return;
  }
  showBulletTimeBanner('TU TURNO', '', '#ff2a6d', 98, function() {
    setPlayerMenuEnabled(true);
  }, { stackable: false, style: 'TURN_BIG' });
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
          animateMelee('PLAYER', target, false, 'DOWN', function() {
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
            }, 260);
          }, function() {
            if (!checkEndCombat()) setTimeout(advanceTurnQueue, 760);
          });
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
  player.defending = true;
  combatVis.defensePulse = 32;
  combatVis.defenseReadyAt = performance.now();
  triggerHaptic([28,18,45]);
  player.stun = Math.min(player.maxStun, player.stun + 10);
  setPlayerMenuEnabled(false);
  spawnBodyDamageText(player, true, '+10', 'STUN', 'GUARDIA');
  updateCombatUI();
  setTimeout(advanceTurnQueue, 650);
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

function finishActiveDefense(success) {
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
    notice(enemyActor.name+' pierde el turno');enemyActor.stunnedTurns--; enemyActor.stun = enemyActor.maxStun;
    spawnBodyDamageText(enemyActor, false, '+30', 'STUN', 'RECUPERADA');
    updateCombatUI();
    setTimeout(advanceTurnQueue, 450);
    return;
  }

  triggerHaptic(22);
  showBulletTimeBanner('TURNO ENEMIGO', '', '#0088ff', 98, function() {
    const chosenAttack = chooseAdaptiveEnemyAttack(enemyActor);
    if (chosenAttack === 'STUN_GRENADE') {
      showBulletTimeBanner('💣 GRANADA DE ATURDIMIENTO', '', '#ffea00', 95, function() {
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
  }, { stackable: false, style: 'TURN_BIG' });
}


}
