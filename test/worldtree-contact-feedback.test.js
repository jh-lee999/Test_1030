import test from 'node:test';
import assert from 'node:assert/strict';
import {game,progress,tick} from '../worldtree-journey.js';
import {hurtFoe,staffStrike} from '../worldtree-journey-combat.js';
import {markFoeHurt,FOE_HURT_SECONDS} from '../worldtree-foe-hurt.js';
import {strikeUros,urosPosition,urosOpening} from '../worldtree-uros.js';
import {bossContactPosture} from '../worldtree-contact-feedback.js';
import {contactPause} from '../worldtree-finisher.js';
import {foeImpact} from '../worldtree-impact-art.js';

// Controlled contact fixtures; the native comparison starts from a complete
// actually earned checkpoint and never edits an actor or its clock.
test('a protected physical staff contact responds once without damage, extra protection or a fake wall hit',()=>{
 const s=game({v:1,scene:'highpass',p:{x:11,y:8},face:'left',owned:['staff','bow']}),e=s.foes[0];
 s.foes=[e];Object.assign(e,{p:{x:10,y:8},phase:'wind',until:5,face:'down',targets:[{x:10,y:9}]});
 hurtFoe(s,e,1,'left','staff');s.clock=.28;
 const before=progress(s),body=structuredClone(e),contacts=new Set();
 staffStrike(s,s.p,'right',()=>false);staffStrike(s,s.p,'left',()=>true);
 assert.equal(s.events.some(a=>a.type==='recoverContact'),false,'an empty/occluded swing cannot report a body contact');
 staffStrike(s,s.p,'left',()=>false,contacts);staffStrike(s,s.p,'left',()=>false,contacts);
 const marks=s.events.filter(a=>a.type==='recoverContact');assert.equal(marks.length,1);
 assert.equal(marks[0].id,e.id);assert.equal(marks[0].boss,false);
 assert.deepEqual(e,body);assert.deepEqual(progress(s),before);
 assert.equal(contactPause(marks,new WeakSet()),0,'a protected tap is not a damaging hit pause');
 s.clock=FOE_HURT_SECONDS;staffStrike(s,s.p,'left',()=>false,new Set());
 assert.equal(e.hp,2);assert.equal(s.events.filter(a=>a.type==='recoverContact').length,1);
});

test('the post-haul boss cue waits for real hurt protection and keeps the spent-opening limit',()=>{
 const owned=['staff','bow','sword','rope','shroud','crown'];
 const s=game({v:1,scene:'heartwell',p:{x:9,y:8},face:'down',owned,equipped:'rope',court:{met:true,glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true,marks:1},witch:{ring:true,ties:['reeds','rootspan']}});
 const b=s.uros;Object.assign(b,{p:{x:9,y:9},hp:2,phase:'stun',until:3,openHits:0});markFoeHurt(b,s.clock);
 const until=b.hurtUntil,before=progress(s);assert.equal(urosOpening(s),false);
 assert.equal(bossContactPosture(b,s.clock),'피격 반응 중');
 assert.ok(strikeUros(s,2,urosPosition(s),()=>{}));assert.deepEqual(progress(s),before);
 assert.equal(b.hp,2);assert.equal(b.openHits,0);assert.equal(b.hurtUntil,until);
 assert.equal(s.events.filter(a=>a.type==='recoverContact'&&a.boss).length,1);
 for(let left=FOE_HURT_SECONDS;left>1e-8;left-=1/120)tick(s,Math.min(left,1/120));
 assert.ok(urosOpening(s));assert.equal(bossContactPosture(b,s.clock),'시위가 풀린 순간');
 const observed=structuredClone(b);bossContactPosture(b,s.clock);assert.deepEqual(b,observed);
 assert.equal(bossContactPosture({...b,openHits:2,hurtUntil:s.clock+1},s.clock),'붉은 고리를 여미는 중');
 assert.ok(strikeUros(s,2,urosPosition(s),()=>{}));assert.equal(b.hp,0);assert.ok(s.root.defeated);
});

test('protected contact marks stay present in reduced motion and drawing cannot alter the event',()=>{
 const e={type:'recoverContact',id:'actual-contact',at:{x:12,y:6},face:'up',boss:true,t:1},before=structuredClone(e);
 for(const quiet of [false,true]){
  let painted=0,depth=0;const c={globalAlpha:1,save(){depth++;},restore(){depth--;},fillRect(){painted++;}};
  foeImpact(c,e,.05,quiet);assert.ok(painted>0);assert.equal(depth,0);assert.deepEqual(e,before);
  painted=0;foeImpact(c,e,.2,quiet);assert.equal(painted,0,'the light contact cue ends without a persistent overlay');
 }
});
