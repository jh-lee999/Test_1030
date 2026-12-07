import assert from 'node:assert/strict';
import test from 'node:test';
import {bubblePosition,fitBubble,speechActor,dialogueRecord,telepathyRecord} from '../worldtree-speech.js';
import {game,progress} from '../worldtree-journey.js';

const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));

test('an obstructed transmission keeps only its unread presentation time through a normal action message, then expires once',()=>{
 const s=game({v:1,scene:'hub',p:{x:12,y:8},owned:['staff']});
 s.notice=1;s.messageUntil=4;
 let dialogue=dialogueRecord(s,'겨우살이　“북동쪽 등불 너머를 봐.”'),voice=telepathyRecord(s,dialogue);
 const saved=progress(s);assert.equal(voice.remaining,4);
 voice.shown=true;s.clock=1;voice=telepathyRecord(s,dialogue,voice);assert.equal(voice.remaining,3);
 s.clock=5;s.notice=2;dialogue=dialogueRecord(s,'매듭이 조여졌다.',dialogue);voice=telepathyRecord(s,dialogue,voice);
 assert.equal(voice.remaining,3,'blocked and action-card time does not consume the unread words');assert.equal(voice.line.name,'겨우살이');
 voice.shown=true;s.clock=8;voice=telepathyRecord(s,dialogue,voice);assert.equal(voice.remaining,0);
 s.clock=9;voice=telepathyRecord(s,dialogue,voice);assert.equal(voice.remaining,0,'a finished message never starts again from the same notice');
 assert.deepEqual(progress(s),saved);assert.equal(s.notice,2);assert.equal(s.messageUntil,4,'the saved story and original deadline are never prolonged');
});

test('a transmission belongs to one scene and yields to an actual new resident conversation',()=>{
 const s=game({v:1,scene:'hub',p:{x:12,y:8},owned:['staff']});s.notice=1;s.messageUntil=7;
 let dialogue=dialogueRecord(s,'겨우살이　“등불이 보이지?”'),voice=telepathyRecord(s,dialogue);
 s.notice=2;dialogue=dialogueRecord(s,'에르핀　“버터, 이쪽이야!”',dialogue);assert.equal(telepathyRecord(s,dialogue,voice),null);
 s.scene='witch';assert.equal(telepathyRecord(s,{line:null},voice),null);
 const other=game(progress(s));assert.equal(telepathyRecord(other,{line:null},voice),null,'an old presentation cannot attach to another loaded state');
});

test('a physical voice requires its resident or real medicine cart; only winter telepathy may follow Butter',()=>{
 const hub=game({v:1,scene:'hub',p:{x:12,y:8},owned:['staff','bow','sword']}),before=progress(hub);
 assert.equal(speechActor(hub,{name:'포셔'}),null);assert.equal(speechActor(hub,{name:'가비아'}),null);
 const winter=speechActor(hub,{name:'겨우살이'});assert.equal(winter.remote,true);assert.equal(winter.x,hub.p.x+.5);
 assert.deepEqual(progress(hub),before);
 const cave=game({v:1,scene:'gabiaHall',p:{x:5,y:11},owned:['staff','bow'],water:{spring:true}});
 assert.equal(speechActor(cave,{name:'가비아'}).remote,false);assert.equal(speechActor(cave,{name:'가비아'}).foot,10+27/32);
 const road=game({v:1,scene:'ashmarket',p:{x:5,y:10},owned:['staff','bow','sword','rope'],water:{rubble:true},witch:{medicine:true},relief:{at:3,u:0}});
 assert.equal(speechActor(road,{name:'포셔'}).remote,false);
 const clinic=game({...progress(road),scene:'dispensary',p:{x:12,y:12}});assert.equal(speechActor(clinic,{name:'포셔'}),null);
});

test('a short field can fit dialogue below the HUD and beside the hinted resident without covering controls or either character',()=>{
 const actor={x:424,top:142,bottom:194,half:22},bounds={w:544,h:296},size={w:312,h:87};
 const obstacles=[
  {x:4,y:5,w:193,h:79},{x:468,y:5,w:71,h:40},
  {x:0,y:189,w:124,h:107},{x:382,y:248,w:160,h:48},
  {x:325,y:107,w:44,h:53,weight:12}
 ];
 const at=bubblePosition(actor,size,bounds,obstacles);
 assert.ok(at.x>=0&&at.y>=0&&at.x+at.w<=bounds.w&&at.y+at.h<=bounds.h);
 for(const obstacle of [...obstacles,{x:actor.x-actor.half,y:actor.top,w:actor.half*2,h:actor.bottom-actor.top}])assert.equal(overlap(at,obstacle),0);
 assert.equal(at.side,'left');assert.ok(at.x+at.w<actor.x-actor.half,'the tail still points towards its speaker');
});

test('ordinary clear dialogue keeps its familiar position and previous side, even when another character is far away',()=>{
 const actor={x:480,top:260,bottom:350,half:36},size={w:312,h:87},bounds={w:936,h:616};
 const at=bubblePosition(actor,size,bounds,[]);
 assert.deepEqual({x:at.x,y:at.y,side:at.side},{x:324,y:160,side:'above'});
 const occupied=bubblePosition(actor,size,bounds,[{x:20,y:490,w:80,h:90}],at.side);
 assert.deepEqual({x:occupied.x,y:occupied.y,side:occupied.side},{x:at.x,y:at.y,side:at.side});
 assert.deepEqual(fitBubble(actor,size,bounds,[],()=>{throw Error('clear dialogue must not be remeasured');}),at);
});

test('a royal audience on a short touch screen can reflow beside both characters instead of hiding words under START',()=>{
 const actor={x:273,top:106,bottom:158,half:21.5},bounds={w:544,h:296},size={w:312,h:87};
 const obstacles=[
  {x:4,y:5,w:193,h:79,fixed:true},{x:468,y:5,w:71,h:40,fixed:true},
  {x:0,y:189,w:124,h:107,fixed:true},{x:382,y:248,w:160,h:48,fixed:true},
  {x:404,y:184,w:136,h:43,fixed:true},{x:251.5,y:139,w:43,h:52,weight:4}
 ];
 assert.ok(bubblePosition(actor,size,bounds,obstacles).blocked>0,'a fixed wide box has no clear placement');
 const at=fitBubble(actor,size,bounds,obstacles,w=>({w,h:w>=288?87:107}));
 assert.equal(at.blocked,0);assert.ok(at.w<size.w);assert.equal(at.h,107,'the full additional line remains present');
 for(const obstacle of [...obstacles,{x:actor.x-actor.half,y:actor.top,w:actor.half*2,h:actor.bottom-actor.top}])assert.equal(overlap(at,obstacle),0);
 assert.ok(at.x>=0&&at.y>=0&&at.x+at.w<=bounds.w&&at.y+at.h<=bounds.h);
});
