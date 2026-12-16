// Configuración de encuentros de prueba, sin dependencias de la campaña.
(function(root){
'use strict';
const arenas=['roof','interior'];const advantages=['neutral','player','enemy'];const difficulties=['easy','normal','hard'];
function parse(search){const p=new URLSearchParams(search);if(p.get('combatLab')!=='1')return null;
 const choose=(key,allowed,fallback)=>allowed.includes(p.get(key))?p.get(key):fallback;
 const number=(key,fallback,min,max)=>{const n=Number(p.get(key));return p.has(key)&&p.get(key)!==''&&Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n))):fallback;};
 return {arena:choose('arena',arenas,'roof'),advantage:choose('advantage',advantages,'neutral'),difficulty:choose('difficulty',difficulties,'normal'),enemies:number('enemies',1,1,2),hp:number('hp',100,1,100),blood:number('blood',40,0,100),stun:number('stun',30,1,30),items:number('items',2,0,5)};
}
function encounter(config){const stats={easy:{hp:50,spd:10,def:3},normal:{hp:77,spd:14,def:5},hard:{hp:105,spd:18,def:8}}[config.difficulty];return {advantage:{neutral:'NEUTRAL',player:'PLAYER_ADVANTAGE',enemy:'ENEMY_ADVANTAGE'}[config.advantage],enemies:Array.from({length:config.enemies},(_,i)=>({id:'lab_'+(i+1),name:'POLICÍA '+(i+1),...stats}))};}
root.CombatLabConfig=Object.freeze({parse,encounter});
})(globalThis);
