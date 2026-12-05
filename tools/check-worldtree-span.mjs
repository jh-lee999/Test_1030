import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {observeArrivals} from './worldtree-arrival-observer.mjs';
import {observeSpan} from './worldtree-span-observer.mjs';
// Source-aware native routes and read-only source pixels, not blind human play.
// Whole earned records are restored once; no model imports or live state writes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-span127/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
assert.ok(process.env.CHECKPOINT_FILE&&process.env.BANK_CHECKPOINT&&process.env.PARTIAL_CHECKPOINT,'Pass whole earned west-entry, tied-bank and partial-clear records');
const load=async f=>JSON.parse(await readFile(f,'utf8'));
const entry=await load(process.env.CHECKPOINT_FILE),bank=await load(process.env.BANK_CHECKPOINT),partial=await load(process.env.PARTIAL_CHECKPOINT);
assert.equal(entry.scene,'rootLift');assert.deepEqual(entry.p,{x:4,y:10});assert.equal(entry.owned.length,6);assert.ok(!entry.witch.ties.includes('rootspan'));
assert.deepEqual(bank.p,{x:15,y:8});assert.ok(bank.witch.ties.includes('rootspan'));assert.ok(partial.cleared.includes('root-scout'));assert.equal(partial.hp,4);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
try{for(const mode of (process.env.MODES||'keys,touch,lowkeys,smalltouch,reducedtouch').split(',')){
 const touch=['touch','smalltouch','reducedtouch'].includes(mode),small=['lowkeys','smalltouch','reducedtouch'].includes(mode);
 const viewport=small?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640};
 for(const which of (process.env.CASES||'bypass,combat').split(',')){
  const earned=which==='bypass'?entry:which==='recovery'?partial:bank;
  const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:mode==='reducedtouch'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],stages=[];
  p.on('pageerror',e=>errors.push(e.message));await c.addInitScript({content:'('+observeArrivals.toString()+')();('+observeSpan.toString()+')();'});
  await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('span127-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('span127-earned','yes');}},{key,earned});
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  const activate=l=>touch?l.tap():l.click();
  async function snap(label){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+which+'-'+label+'.png'});stages.push({label,save});return save;}
  async function step(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);await ready();}
  async function travel(route){for(const d of route)await step({U:'up',R:'right',D:'down',L:'left'}[d]);}
  async function inspect(){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(180);await ready();}
  async function use(){if(touch)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');await p.waitForTimeout(320);await ready();}
  async function bow(){if(touch){await p.locator('#swap').tap();await p.locator('#quickChoices [data-relic=bow]').tap();}else await p.keyboard.press('Digit2');await p.waitForTimeout(80);assert.equal((await raw()).equipped,'bow');}
  async function holdAttack(ms){
   if(touch){const b=await p.locator('#thumbAttack').boundingBox(),cdp=await c.newCDPSession(p);assert.ok(b);try{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:331,radiusX:1,radiusY:1,force:1}]});await p.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await cdp.detach();}}
   else{await p.keyboard.down('KeyZ');await p.waitForTimeout(ms);await p.keyboard.up('KeyZ');}
   await p.waitForTimeout(230);await ready();
  }
  async function locked(){
   await p.evaluate(()=>{window.spanPaint.stage='lock';window.spanPaint.frames=[];});
   await p.waitForFunction(()=>window.spanPaint.frames.some(f=>!f.dialog&&f.targets.some(t=>t.locked)&&f.actors.some(a=>a.kind==='drone'&&[6,7,8].includes(a.pose))),null,{timeout:12000});
   const frame=await p.evaluate(()=>window.spanPaint.frames.findLast(f=>!f.dialog&&f.targets.some(t=>t.locked)&&f.actors.some(a=>a.kind==='drone'&&[6,7,8].includes(a.pose))));
   const controls=await p.evaluate(()=>[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const b=e.getBoundingClientRect();return {id:e.id||e.className,left:b.left,right:b.right,top:b.top,bottom:b.bottom};}).filter(b=>b.right>b.left&&b.bottom>b.top));
   const actors=frame.actors.filter(a=>a.rect&&a.alpha>.2),violations=[];
   assert.equal(actors.filter(a=>a.hero).length,1);assert.ok(actors.some(a=>a.kind==='drone'));assert.ok(actors.some(a=>!a.hero&&a.source.includes('small-foes')));
   for(const a of actors){const b=a.rect;if(b.left<0||b.top<0||b.right>viewport.width||b.bottom>viewport.height)violations.push({actor:a.kind||'hero/runner',type:'viewport',b});for(const q of controls)if(overlap(b,q))violations.push({actor:a.kind||'hero/runner',type:q.id,b});}
   await writeFile(out+'/'+mode+'-'+which+'-lock.json',JSON.stringify({frame,controls,violations},null,2));
   if(before)assert.ok(violations.some(v=>v.actor==='drone'&&v.type==='viewport'),'the unframed scout is visibly cut off');else assert.deepEqual(violations,[],'the actual original alpha bodies clear viewport and controls');
   await snap('lock');assert.equal((await raw()).hp,earned.hp,'the first warning precedes damage');
  }
  try{
   await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'span127'));await ready();assert.deepEqual(await raw(),earned);await snap('entry');
   if(which==='view'){
    await travel('LL');await locked();
   }else if(which==='recovery'){
    await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.hp===5&&s.p.x===4&&s.p.y===10;},key,{timeout:30000});await p.waitForTimeout(850);
    const saved=await snap('recovered');assert.deepEqual(saved,{...earned,hp:5,p:{x:4,y:10}});await p.reload();await ready();assert.deepEqual(await raw(),saved);await travel('DU');assert.deepEqual((await raw()).p,{x:4,y:10});
   }else if(which==='bypass'){
    await travel('RRRRRRUUR');await p.waitForTimeout(800);assert.equal((await raw()).hp,earned.hp);
    for(let n=0;n<14&&!((await p.locator('#inspect').innerText()).includes('황동'));n++){await inspect();if(!(await p.locator('#inspect').innerText()).includes('황동'))await p.waitForTimeout(350);}
    assert.match(await p.locator('#inspect').innerText(),/황동/);await inspect();assert.ok((await raw()).witch.ties.includes('rootspan'));await snap('tied');
    await travel('RRR');assert.deepEqual((await raw()).p,{x:13,y:8});await locked();await bow();await travel('R');await use();await travel('RRUUUU');
    const escaped=await snap('escaped');assert.equal(escaped.scene,'emberway');assert.equal(escaped.hp,earned.hp);assert.deepEqual(escaped.owned,earned.owned);assert.deepEqual(escaped.cleared,earned.cleared);assert.deepEqual(escaped.purse,earned.purse);assert.deepEqual(escaped.root,earned.root);
    await p.reload();await ready();assert.deepEqual(await raw(),escaped);await travel('L');assert.equal((await raw()).scene,'rootLift');await snap('return');await travel('U');assert.deepEqual(await raw(),escaped);await snap('return-exit');
   }else{
    assert.equal(which,'combat');await travel('RR');await holdAttack(1500);await snap('scout');assert.ok((await raw()).cleared.includes('root-scout'));
    await travel('U');await holdAttack(1500);
    if(!(await raw()).cleared.includes('root-runner')){await travel('U');await holdAttack(1000);}
    const won=await snap('cleared');assert.ok(won.cleared.includes('root-runner'));assert.ok(won.hp>0);assert.deepEqual(won.owned,earned.owned);
    await travel('UUUDDRLDDR');const hurt=await snap('before-rest');assert.deepEqual(hurt.p,{x:18,y:10});assert.equal(hurt.purse.gold,earned.purse.gold+3);assert.ok(hurt.purse.paid.includes('root-runner')&&hurt.purse.paid.includes('root-scout'));assert.ok(hurt.purse.bun&&hurt.purse.spare);
    await inspect();const healed=await snap('rested');assert.deepEqual(healed,{...hurt,hp:5});await p.reload();await ready();assert.deepEqual(await raw(),healed);await snap('resumed');
    await travel('RRUUUUUU');const exited=await snap('exit');assert.equal(exited.scene,'emberway');await travel('L');assert.equal((await raw()).scene,'rootLift');await travel('U');assert.deepEqual(await raw(),exited);
   }
   assert.deepEqual(errors,[]);console.log(mode+' '+which+' passed');results.push({mode,which});
  }catch(error){await snap('failure').catch(()=>{});throw error;}
  finally{const frames=await p.evaluate(()=>window.spanPaint?.frames||[]).catch(()=>[]);await writeFile(out+'/'+mode+'-'+which+'.json',JSON.stringify({mode,which,before,earned,stages,errors,frames},null,2));await c.close();}
 }
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify({before,results},null,2));}
