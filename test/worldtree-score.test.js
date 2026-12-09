import test from 'node:test';
import assert from 'node:assert/strict';

// Unit-only WebAudio fixture. These times/nodes are never put in a campaign.
function audio(){
 const ctx={currentTime:0,state:'running',destination:{},voices:[],gains:[]};
 ctx.createGain=()=>{
  const param={value:0,targets:[],setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(...args){this.targets.push(args);}};
  const gain={gain:param,connect(){},disconnect(){}};ctx.gains.push(gain);return gain;
 };
 ctx.createOscillator=()=>{
  const voice={frequency:{value:0},stops:[],connect(){},disconnect(){},start(t){this.startAt=t;},stop(t){this.stopAt=t;this.stops.push(t);}};
  ctx.voices.push(voice);return voice;
 };
 ctx.advance=t=>{ctx.currentTime=t;for(const v of ctx.voices)if(!v.ended&&v.stopAt<=t){v.ended=true;v.onended?.();}};
 return ctx;
}
let id=0;
const score=()=>import(new URL('../worldtree-score.js?audio232case='+ ++id,import.meta.url));
const pitch=n=>440*2**((n-69)/12);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} should equal ${b}`);
function firstHalf(ctx,frame){for(let i=0;i<=10;i++){ctx.advance(i/20);frame(ctx,'home');}}
function nextHomeNote(ctx,frame,at){ctx.advance(at+.06);frame(ctx,'home');ctx.advance(at+.36);frame(ctx,'home');}

test('music resumes after the rest at the next phrase note, without replaying the opening',async()=>{
 const {scoreFrame,hushScore}=await score(),ctx=audio();firstHalf(ctx,scoreFrame);
 const prior=ctx.voices.length;hushScore(ctx);ctx.advance(10);scoreFrame(ctx,'home');
 nextHomeNote(ctx,scoreFrame,10);
 const resumed=ctx.voices.slice(prior);assert.equal(resumed.length,1);
 near(resumed[0].frequency.value,pitch(84));near(resumed[0].startAt,10.465);
});

test('a beat queued just before pause is retained until its remaining audio-time delay',async()=>{
 const {scoreFrame,hushScore}=await score(),ctx=audio();scoreFrame(ctx,'home');
 assert.equal(ctx.voices.length,2);ctx.advance(.02);hushScore(ctx);
 const prior=ctx.voices.length;ctx.advance(4);scoreFrame(ctx,'home');
 const resumed=ctx.voices.slice(prior);assert.equal(resumed.length,2);
 for(const v of resumed)near(v.startAt,4.045);
 near(resumed[0].frequency.value,pitch(53));near(resumed[1].frequency.value,pitch(77));
});

test('changing region starts its new theme and does not restore an older region cursor',async()=>{
 const {scoreFrame,hushScore}=await score(),ctx=audio();firstHalf(ctx,scoreFrame);hushScore(ctx);
 let prior=ctx.voices.length;ctx.advance(1);scoreFrame(ctx,'wheels');
 let voices=ctx.voices.slice(prior);assert.equal(voices.length,2);near(voices[0].frequency.value,pitch(45));near(voices[0].startAt,1.065);
 ctx.advance(1.2);hushScore(ctx);prior=ctx.voices.length;ctx.advance(2);scoreFrame(ctx,'home');
 voices=ctx.voices.slice(prior);assert.equal(voices.length,2);near(voices[0].frequency.value,pitch(53));near(voices[1].frequency.value,pitch(77));near(voices[0].startAt,2.065);
});

test('repeated silent frames leave the paused position and old-source stop count intact',async()=>{
 const {scoreFrame,hushScore}=await score(),ctx=audio();firstHalf(ctx,scoreFrame);hushScore(ctx);
 const prior=ctx.voices.length,stops=ctx.voices.map(v=>v.stops.length);
 for(let i=1;i<20;i++){ctx.advance(i);scoreFrame(ctx,null);}
 assert.equal(ctx.voices.length,prior);assert.deepEqual(ctx.voices.map(v=>v.stops.length),stops);
 ctx.advance(20);scoreFrame(ctx,'home');nextHomeNote(ctx,scoreFrame,20);
 const resumed=ctx.voices.slice(prior);assert.equal(resumed.length,1);near(resumed[0].frequency.value,pitch(84));near(resumed[0].startAt,20.465);
});

test('ducking a playing theme changes gain while keeping the same band and next note',async()=>{
 const {scoreFrame}=await score(),ctx=audio();firstHalf(ctx,scoreFrame);
 const out=ctx.gains[0],prior=ctx.voices.length;ctx.advance(.52);scoreFrame(ctx,'home',true);
 ctx.advance(.58);scoreFrame(ctx,'home',true);ctx.advance(.87);scoreFrame(ctx,'home',false);
 assert.equal(ctx.gains[0],out);assert.deepEqual(out.gain.targets.map(a=>a[0]),[.62,.33,.62]);
 const next=ctx.voices.slice(prior);assert.equal(next.length,1);near(next[0].frequency.value,pitch(84));near(next[0].startAt,.965);
});

test('a suspended audio context resumes its phrase without advancing a wall-time catch-up',async()=>{
 const {scoreFrame}=await score(),ctx=audio();firstHalf(ctx,scoreFrame);
 const prior=ctx.voices.length;ctx.state='suspended';scoreFrame(ctx,'home');scoreFrame(ctx,'home');
 assert.equal(ctx.voices.length,prior);ctx.state='running';scoreFrame(ctx,'home');
 ctx.advance(.56);scoreFrame(ctx,'home');ctx.advance(.86);scoreFrame(ctx,'home');
 const resumed=ctx.voices.slice(prior);assert.equal(resumed.length,1);near(resumed[0].frequency.value,pitch(84));near(resumed[0].startAt,.965);
});
