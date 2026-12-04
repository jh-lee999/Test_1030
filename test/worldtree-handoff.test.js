import test from 'node:test';
import assert from 'node:assert/strict';
import {treasureExchangeZone,noticeZones} from '../worldtree-notice-space.js';
import {dialogueRecord} from '../worldtree-speech.js';
import {acquiredTreasure} from '../worldtree-relic-art.js';
import {treasureBounds} from '../worldtree-art-library.js';
import {TREASURES} from '../worldtree-journey-world.js';
import {game,progress,walk,tick,position} from '../worldtree-journey.js';

// Geometry fixtures. Earned native acquisition and source-alpha/DOM overlap
// are checked separately by check-worldtree-handoff.mjs.
function context(){
 let m={a:1,b:0,c:0,d:1,e:0,f:0};const stack=[];
 return {canvas:{width:800,height:544},globalAlpha:1,getTransform:()=>({...m}),
  save(){stack.push([{...m},this.globalAlpha]);},restore(){[m,this.globalAlpha]=stack.pop();},
  translate(x,y){m.e+=m.a*x+m.c*y;m.f+=m.b*x+m.d*y;},
  rotate(t){const {a,b,c,d}=m,co=Math.cos(t),si=Math.sin(t);Object.assign(m,{a:a*co+c*si,b:b*co+d*si,c:-a*si+c*co,d:-b*si+d*co});},
  scale(x,y){m.a*=x;m.b*=x;m.c*=y;m.d*=y;},
  beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},fillRect(){},drawImage(){}
 };
}
test('the actual existing poses of all six treasures and their remedies fit the shared exchange space, from four giver directions and either presentation side',t=>{
 const original=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>context()})};t.after(()=>{if(original===undefined)delete globalThis.document;else globalThis.document=original;});
 const art={treasures:{width:384,height:64}};
 for(const heroX of [.2,12,24])for(const {id}of TREASURES)for(const side of [-1,1])for(const face of ['up','right','down','left'])for(const [dx,dy]of [[-1,0],[0,-1],[1,0],[0,1]])for(const age of [0,.2,.37,.38,.7,.95,1.3,1.9]){
  const p={x:heroX,y:8},event={type:'acquire',id,t:0,side,from:{x:p.x+dx,y:p.y+dy,face}},s={clock:age,p,events:[event]},zone=treasureExchangeZone(s,p),c=context();let sprites=0;
  acquiredTreasure(c,art,event,p,face,age,false,(ink,atlas,which,x,base,size)=>{
   if(ink.globalAlpha<=0)return;const i=TREASURES.findIndex(v=>v.id===which),[,,w,h]=treasureBounds[i],width=size*w/Math.max(w,h),height=size*h/Math.max(w,h),m=ink.getTransform();sprites++;
   for(const [a,b]of [[x-width/2,base-height],[x+width/2,base-height],[x-width/2,base],[x+width/2,base]]){
    const xx=m.a*a+m.c*b+m.e,yy=m.b*a+m.d*b+m.f;
    assert.ok(xx>=zone.x*32-1e-6&&xx<=(zone.x+zone.w)*32+1e-6&&yy>=zone.y*32-1e-6&&yy<=(zone.y+zone.h)*32+1e-6,JSON.stringify({id,side,face,dx,dy,age,heroX,xx,yy,zone}));
   }
  });assert.ok(sprites);
 }
});

test('exchange protection follows a real partial walking step, is pure and ends when the newest actual exchange is stowed or finished',()=>{
 const s=game({v:1,scene:'hub',p:{x:12,y:8},owned:['staff']});s.events.push({type:'acquire',id:'staff',t:s.clock});assert.ok(walk(s,'right'));tick(s,.075);
 const before=JSON.stringify(progress(s)),events=JSON.stringify(s.events),zone=treasureExchangeZone(s),hero=position(s);assert.ok(zone.x>12-1.75);assert.ok(noticeZones(s).some(r=>r.x===zone.x&&r.y===zone.y&&r.w===zone.w&&r.h===zone.h));
 assert.ok(hero.x>12);assert.equal(JSON.stringify(progress(s)),before);assert.equal(JSON.stringify(s.events),events);
 s.events.push({type:'acquire',id:'bow',t:s.clock,stowed:true});assert.equal(treasureExchangeZone(s),null,'an older event cannot revive a completed newer exchange');
 s.events.at(-1).stowed=false;s.clock=s.events.at(-1).t+2;assert.equal(treasureExchangeZone(s),null);s.clock=s.events.at(-1).t-.01;assert.equal(treasureExchangeZone(s),null);
});

const quote='베루　“네 덕분에 다시 한 벌이 됐어. 빌려주는 거다? 꼭 돌아와, 버터.”';
function voice(){return {clock:10,scene:'loomhouse',notice:1,message:quote,messageUntil:14.4,events:[{type:'acquire',id:'shroud',t:10}]};}

test('a treasure is shown first, then its complete original dialogue retains its original reading duration beyond the world toast expiry',()=>{
 const s=voice(),original=JSON.stringify(s);let r=dialogueRecord(s,quote);assert.ok(r.waiting);assert.equal(r.line.body,'네 덕분에 다시 한 벌이 됐어. 빌려주는 거다? 꼭 돌아와, 버터.');assert.equal(JSON.stringify(s),original);
 assert.equal(dialogueRecord(s,quote,r),r,'a paused game clock cannot consume or advance the delay');s.clock=11.99;r=dialogueRecord(s,quote,r);assert.ok(r.waiting);
 s.clock=12;r=dialogueRecord(s,quote,r);assert.equal(r.waiting,false);assert.equal(r.until,16.4);assert.equal(s.messageUntil,14.4);
 s.clock=14.5;assert.equal(dialogueRecord(s,'',r),r,'the full line remains after the ordinary toast expires');s.clock=16.4;r=dialogueRecord(s,'',r);assert.equal(r.line,null);assert.equal(s.message,quote);assert.equal(s.messageUntil,14.4);
});

test('stowing the exchange starts its voice immediately; fresh notices, scene changes and reloads supersede the deferred line while ordinary dialogue stays immediate',()=>{
 const s=voice();let r=dialogueRecord(s,quote);s.clock=10.4;s.events[0].stowed=true;r=dialogueRecord(s,quote,r);assert.equal(r.waiting,false);assert.equal(r.until,14.8);
 s.notice++;s.messageUntil=15;const next='베루　“잘 어울리네.”';r=dialogueRecord(s,next,r);assert.equal(r.waiting,false);assert.equal(r.line.body,'잘 어울리네.');
 const moved={...s,scene:'dyeYard'};assert.equal(dialogueRecord(moved,'',r).line,null);
 const loaded={...s,events:[],message:'',messageUntil:0};assert.equal(dialogueRecord(loaded,'',r).line,null);
 const plain=dialogueRecord({...s,events:[]},quote);assert.equal(plain.waiting,false);
});
