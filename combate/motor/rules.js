// Reglas compartidas de combate, sin DOM, Canvas ni referencias al mundo.
(function(root){
'use strict';
function initiative(player,enemies,advantage,primary,roll){
 const p=r=>({type:'PLAYER',actor:player,name:'NOCTURNA',roll:r});
 const e=(actor,r)=>({type:'ENEMY',actor,name:actor.name,roll:r});
 if(['STEALTH_ADVANTAGE','PLAYER_ADVANTAGE','TUTORIAL'].includes(advantage)) return [p(999),...enemies.slice().sort((a,b)=>b.spd-a.spd).map(a=>e(a,a.spd))];
 if(advantage==='ENEMY_ADVANTAGE') return [e(primary,999),...enemies.filter(a=>a!==primary).map(a=>e(a,a.spd)),p(player.spd)];
 return [p(player.spd+roll(1,10)),...enemies.map(a=>e(a,a.spd+roll(1,10)))].sort((a,b)=>b.roll-a.roll);
}
function nextTurn(order,index){return order.length?(index+1)%order.length:0;}
function targetIndex(enemies,index){if(enemies[index]?.hp>0)return index;const found=enemies.findIndex(e=>e&&e.hp>0);return found<0?index:found;}
function posture(actor,amount){if(actor.stunnedTurns>0)return false;actor.stun=Math.max(0,actor.stun-amount);if(actor.stun===0){actor.stunnedTurns=1;return true;}return false;}
function defenseChance(actor){return !actor||actor.stunnedTurns>0?0:Math.min(45,actor.spd*1.6);}
function hit({target,rawDmg,rawStun,isBloodSkill=false,bonusDmg=0,customTag='',single=false,random=Math.random}){
 let dmg=Math.max(1,rawDmg-(single?Math.floor(target.def*.5):target.def))+bonusDmg;
 let stunDmg=rawStun,heal=0,consumeMark=false,label=customTag||(bonusDmg?'¡RUNA +5!':'');
 if(target.hemorrhageTurns>0){if(isBloodSkill&&!single){dmg=Math.round(dmg*1.5);stunDmg=Math.max(stunDmg,target.stun);consumeMark=true;label='¡RUPTURA HEMÁTICA x1.5!';}else{stunDmg+=5;heal=4;}}
 if(target.stunnedTurns>0){dmg*=2;label='CRÍTICO x2';}else if(random()*100<defenseChance(target)){dmg=Math.max(1,Math.floor(dmg*.75));stunDmg=Math.max(1,Math.floor(stunDmg*.75));label='BLOQUEADO';}
 return {dmg,stunDmg,heal,consumeMark,label};
}
// El reloj se comparte entre los tres nodos. La guardia reduce ambos daños.
function hackDamage(remaining,player){
 const elapsed=player.stunnedTurns>0 ? 1 : 1-Math.max(0,Math.min(1,remaining));
 const guard=player.defending && !player.stunnedTurns ? .65 : 1;
 const vulnerable=player.hackDebuffTurns>0;
 return {
  dmg:Math.round(Math.max(1,8+12*elapsed-Math.floor(player.def*.5))*guard*(vulnerable?1.5:1)),
  stunDmg:Math.round((5+13*elapsed)*guard*(vulnerable?1.25:1))
 };
}
function enemyAction(enemy,player,random=Math.random){
 const blood=enemy?.blood??0,vials=enemy?.bloodVials??0;
 if(blood>=40&&!player.hackCooldown&&!player.hackDebuffTurns&&random()<.20)return 'HACK';
 if(blood<40&&vials>0&&random()<.32)return 'BLOOD_VIAL';
 let weight=.48;if(player.stunnedTurns>0)weight=.18;else if(player.hp<=42)weight=.25;else if(player.stun>=18||player.defending)weight=.68;else if(player.stun<=10)weight=.65;
 return random()<weight?'BURST_PISTOL':'BATON_STRIKE';
}
function result(player,enemies){if(enemies.length&&enemies.every(e=>e.hp<=0))return 'VICTORY';if(player.hp<=0)return 'DEFEAT';return 'ACTIVE';}
function snapshot(player,enemies,outcome){return {outcome,player:{hp:Math.max(0,player.hp),blood:player.blood,stun:player.stun,items:{...player.items}},enemies:enemies.map(e=>({id:e.id,hp:Math.max(0,e.hp),alive:e.hp>0}))};}
function createSession(){
 return {enemies:[],selected:0,order:[],index:0,
   begin(player,enemies,advantage,primary,roll){this.enemies=enemies.slice();this.selected=0;this.order=initiative(player,this.enemies,advantage,primary,roll);this.index=0;},
   current(){return this.order[this.index];},
   advance(){this.index=nextTurn(this.order,this.index);return this.current();},
   activeTarget(){this.selected=targetIndex(this.enemies,this.selected);return this.enemies[this.selected]||this.enemies[0];}
 };
}
root.CombatRules=Object.freeze({initiative,nextTurn,targetIndex,posture,defenseChance,hit,hackDamage,enemyAction,result,snapshot,createSession});
})(globalThis);
