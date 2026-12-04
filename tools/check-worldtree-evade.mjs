import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {observeCombat} from './worldtree-combat-observer.mjs';

// One whole earned room save per private context, native input and read-only
// attack observations. This is a source-aware reproduction, not a blind test.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the entire earned pre-fork millRace save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'millRace');assert.deepEqual(earned.p,{x:16,y:8});assert.deepEqual(earned.owned,['staff','bow']);assert.equal(earned.hp,5);
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-evade122/native',base=process.env.BASE||'http://127.0.0.1:4178/';await mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,lowkeys,small,reduced').split(','))for(const scenario of process.env.ESCAPE_ONLY||!['keys','touch'].includes(mode)?['escape']:['escape','idle','late']){
 const phone=!['keys','lowkeys'].includes(mode),c=await b.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],name=mode+'-'+scenario;p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('evade-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('evade-seeded','yes');}},{key,earned});await observeCombat(p);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),live=()=>p.evaluate(()=>window.__evadeLive),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>phone?l.tap():l.click();
 async function step(face){
  const a=await raw(),[dx,dy]={up:[0,-1],left:[-1,0],right:[1,0],down:[0,1]}[face];if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:a.p.x+dx,y:a.p.y+dy},{timeout:4000});await p.waitForTimeout(65);
 }
 try{
  await p.goto(base+'worldtree.html?v=evade122');await ready();await step('up');await step('left');if(phone)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).p.x===11,key);await p.waitForTimeout(80);for(let i=0;i<3;i++)await step('left');
  await p.waitForFunction(()=>{const s=window.__evadeLive,e=s?.foes.find(e=>e.id==='white-fork');return e?.phase==='wind'&&e.targets.some(t=>t.x===s.p.x&&t.y===s.p.y);},null,{timeout:12000});
  const wind=await live();assert.deepEqual(wind.p,{x:8,y:7});assert.equal(wind.hp,5);
  const winding=wind.foes.find(e=>e.id==='white-fork'),expectedFace=Math.abs(winding.p.x-wind.p.x)>Math.abs(winding.p.y-wind.p.y)?'up':'left';
  // Measure the fixed pad during the long windup. A locator's two-frame
  // actionability wait must not turn the timed native touch into a late dodge.
  const button=phone?await p.locator('[data-face='+expectedFace+']').boundingBox():null;
  await p.screenshot({path:out+'/'+name+'-wind.png'});
  // Chromium delivers native mobile touch later than a keyboard event. Start
  // its request earlier; the recorded body call retains the actual game time.
  await p.waitForFunction(age=>{const s=window.__evadeLive,e=s?.foes.find(e=>e.id==='white-fork');return e?.phase==='strike'&&s.clock-e.since>=age;},scenario==='late'?.30:phone?.14:.18,{timeout:12000});
  const before=await live(),e=before.foes.find(e=>e.id==='white-fork'),face=Math.abs(e.p.x-before.p.x)>Math.abs(e.p.y-before.p.y)?'up':'left',oldCalls=await p.evaluate(()=>window.__evadeCalls?.length||0);
  assert.equal(face,expectedFace);
  if(scenario!=='idle'){if(phone)await p.touchscreen.tap(button.x+button.width/2,button.y+button.height/2);else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));}
  await p.waitForTimeout(470);const after=await live(),calls=await p.evaluate(n=>window.__evadeCalls.slice(n),oldCalls);
  await p.screenshot({path:out+'/'+name+'-after.png'});await activate(p.locator('#journal'));const saved=await raw();
  await writeFile(out+'/'+name+'-audit.json',JSON.stringify({wind,before,after,face,calls,saved,errors},null,2));
  if(scenario==='escape'){
   assert.equal(calls.length,1,'one deliberate native direction');assert.equal(calls[0].result,!!process.env.BEFORE,'incoming motion must not reject the escape');
   const dx=face==='left'?-1:0,dy=face==='up'?-1:0;assert.deepEqual(after.p,process.env.BEFORE?before.p:{x:before.p.x+dx,y:before.p.y+dy});
   assert.equal(after.hp,process.env.BEFORE?4:5,'the same properly timed native dodge escapes the landing');
  }else assert.equal(after.hp,4,'standing still or a late dodge retains the original landing damage');
  assert.equal(after.foes.find(e=>e.id==='white-fork').hp,2,'the escape grants no damage or free kill');
  for(const key of ['owned','equipped','purse','latches','cleared','water','rig'])assert.deepEqual(saved[key],earned[key],'no unrelated progression or payment');
  await p.reload();await ready();assert.deepEqual(await raw(),saved,'the whole actual dodge/health result survives normal reload');assert.deepEqual(errors,[]);
  await writeFile(out+'/'+name+'-earned.json',JSON.stringify(saved,null,2));console.log(name+' actual incoming attack → native '+(scenario==='idle'?'wait':face)+' → HP '+saved.hp+' → exact whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+name+'-failure.png'});await writeFile(out+'/'+name+'-failure.json',JSON.stringify({live:await live(),calls:await p.evaluate(()=>window.__evadeCalls),saved:await raw(),errors},null,2));throw e;}finally{await c.close();}
}}finally{await b.close();}
