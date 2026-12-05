import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {observeSentry,sentryReport} from './worldtree-sentry-observer.mjs';
// Whole actually earned records, then normal keys/touches. The controller
// knows the route and watches painted armour/reticles; this is not novice play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.ENTRY_CHECKPOINT&&process.env.EDGE_CHECKPOINT,'Pass whole earned entry and right-dash saves');
const load=async path=>JSON.parse(await readFile(path,'utf8'));
const entry=await load(process.env.ENTRY_CHECKPOINT),edge=await load(process.env.EDGE_CHECKPOINT),key='butter.elias-treasures.v1';
assert.equal(entry.scene,'serviceHall');assert.deepEqual(entry.p,{x:4,y:12});assert.equal(entry.hp,3);
assert.equal(edge.scene,'serviceHall');assert.deepEqual(edge.p,{x:18,y:10});assert.equal(edge.hp,3);
const base=process.env.BASE||'http://127.0.0.1:4178/',version=process.env.VERSION||'follow131',out=process.env.OUTPUT_DIR||'/tmp/worldtree-follow131/native',before=!!process.env.BEFORE;
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,smalltouch,reducedtouch').split(','))for(const which of(process.env.CASES||'edge,combat').split(',')){
 const touch=['touch','smalltouch','reducedtouch'].includes(mode),small=['lowkeys','smalltouch','reducedtouch'].includes(mode);
 const viewport=small?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},earned=which==='edge'?edge:entry;
 const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:mode==='reducedtouch'?'reduce':'no-preference'}),p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[],stages=[];
 p.on('pageerror',e=>errors.push(e.message));await c.addInitScript({content:'('+observeSentry.toString()+')();'});
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('sentry130-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('sentry130-earned','yes');}},{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>touch?l.tap():l.click();
 const vigor=()=>p.locator('#bossStatus').getAttribute('aria-valuenow').then(Number);
 async function snap(label){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+which+'-'+label+'.png'});stages.push({label,save});return save;}
 async function step(face){
  const saved=await raw(),[dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[face];
  const sideDoor=saved.scene==='serviceHall'&&saved.p.x===20&&saved.p.y===6&&face==='right';
  const expected={scene:sideDoor?'entry':saved.scene,p:sideDoor?{x:5,y:9}:{x:saved.p.x+dx,y:saved.p.y+dy}};
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===expected.scene&&s.p.x===expected.p.x&&s.p.y===expected.p.y;},{key,expected},{timeout:5000});await ready();
 }
 async function travel(route){for(const d of route)await step({U:'up',R:'right',D:'down',L:'left'}[d]);}
 async function use(expected){
  if(touch)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===expected.x&&s.p.y===expected.y;},{key,expected},{timeout:5000});await ready();
 }
 async function review(label){
  await snap(label);await activate(p.locator('#journal'));const saved=await raw();await p.waitForTimeout(150);assert.deepEqual(await raw(),saved);
  await activate(p.locator('#closeBook'));await p.waitForTimeout(70);
 }
 async function freshFrame(predicate){
  await p.evaluate(()=>{window.sentryPaint.since=performance.now();});
  await p.waitForFunction(predicate,null,{timeout:12000});
 }
 async function locked(){await freshFrame(()=>window.sentryPaint.trace.some(f=>f.at>=window.sentryPaint.since&&!f.book&&f.targets.some(t=>t.locked)&&f.boss.some(b=>[5,6].includes(b.pose))));}
 async function opened(){await freshFrame(()=>window.sentryPaint.trace.some(f=>f.at>=window.sentryPaint.since&&!f.book&&f.boss.some(b=>b.pose===9)));}
 async function hit(){
  const hp=await vigor();assert.ok(hp>0);let started=false;
  try{
   if(touch){const b=await p.locator('#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:130,radiusX:1,radiusY:1,force:1}]});}
   else await p.keyboard.down('KeyZ');started=true;
   await p.waitForFunction(hp=>{const e=document.getElementById('bossStatus');return hp===2?e.hidden:Number(e.getAttribute('aria-valuenow'))===hp-2;},hp,{timeout:4500});
  }finally{if(started){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('KeyZ');}}
  await p.waitForTimeout(120);if(hp===2)assert.ok(await p.locator('#bossStatus').isHidden());else assert.equal(await vigor(),hp-2);
  const health=(await raw()).hp;assert.ok(health>0,'the normal counter sequence must survive');if(hp===2)assert.equal(health,6);
 }
 try{
  await p.goto(base+'worldtree.html?v='+version);await ready();assert.deepEqual(await raw(),earned);
  if(which==='edge'){
   await p.waitForTimeout(380);await snap('right-flank');
   const frames=await p.evaluate(()=>window.sentryPaint.trace),report=sentryReport(frames);assert.ok(report.frames>0);
   if(before&&mode==='smalltouch')assert.ok(report.issues.some(i=>i.role==='boss'&&i.control),'the unchanged drone really overlaps equipment before the fix');
   if(!before)assert.deepEqual(report.issues,[],'the original source alpha clears viewport and all real controls');
   await writeFile(out+'/'+mode+'-'+which+'-report.json',JSON.stringify(report,null,2));
   if(!before&&mode==='touch')for(const[w,h]of [[785,412],[568,320],[360,740],[412,785]]){
    await p.evaluate(()=>{window.sentryPaint.trace=[];});await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250);
    const rotated=sentryReport((await p.evaluate(()=>window.sentryPaint.trace)).filter(f=>f.width===w&&f.height===h));assert.ok(rotated.frames>0);assert.deepEqual(rotated.issues,[]);
    await snap(w+'x'+h);await writeFile(out+'/'+mode+'-'+which+'-'+w+'x'+h+'-report.json',JSON.stringify(rotated,null,2));
   }
   assert.deepEqual(await raw(),earned);await review('paused');await p.reload();await ready();assert.deepEqual(await raw(),earned);
  }else{
   assert.equal(which,'combat');await travel('UURRRR');assert.deepEqual((await raw()).p,{x:8,y:10});
   await p.evaluate(()=>{window.sentryPaint.phase='combat';window.sentryPaint.trace=[];});
   await locked();await travel('R');await use({x:13,y:10});await travel('UU');await hit();await review('counter-1');
   for(let cycle=2;cycle<=5;cycle++){
    await locked();await travel('L');await use({x:9,y:8});assert.deepEqual((await raw()).p,{x:9,y:8});
    await opened();await travel('R');await use({x:14,y:8});await travel('L');await hit();await review('counter-'+cycle);
   }
   const collected=await p.evaluate(()=>window.sentryPaint.trace);
   await writeFile(out+'/'+mode+'-'+which+'-trace.json',JSON.stringify({frames:collected,inputs:await p.evaluate(()=>window.sentryPaint.inputs)}));
   let won=await raw();assert.ok(won.cleared.includes('foundry-sentry'));assert.equal(won.hp,6);assert.equal(Number(await p.locator('#hp').getAttribute('aria-valuemax')),6);
   await travel('UL');assert.equal((await raw()).purse.gold,2);await travel('RRRRRRRRUR');assert.equal((await raw()).scene,'entry');assert.deepEqual((await raw()).p,{x:5,y:9});
   won=await snap('reward-and-return');await p.reload();await ready();assert.deepEqual(await raw(),won);
   const report=sentryReport(collected.filter(f=>f.phase==='combat'));assert.ok(report.frames>50);assert.ok(report.poses.boss>=4);
   if(!before)assert.deepEqual(report.issues,[],'attacker and Butter stay clear throughout both attack phases and real counter movement');
   await writeFile(out+'/'+mode+'-'+which+'-report.json',JSON.stringify(report,null,2));
  }
  assert.deepEqual(errors,[]);results.push({mode,which});console.log(mode+' '+which+' passed');
 }catch(error){await snap('failure').catch(()=>{});await writeFile(out+'/'+mode+'-'+which+'-failure-frames.json',JSON.stringify(await p.evaluate(()=>window.sentryPaint.trace).catch(()=>[])));throw error;}
 finally{await writeFile(out+'/'+mode+'-'+which+'.json',JSON.stringify({before,mode,which,earned,stages,errors},null,2));await c.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
