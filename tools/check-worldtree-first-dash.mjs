import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// Replays an actually earned plate save through ordinary inputs. No position,
// inventory, health or simulation-clock grants; the pad provider is virtual.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-timing92/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the exact earned first time-door plate save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'entry');assert.deepEqual(earned.p,{x:12,y:10});assert.equal(earned.face,'down');
assert.deepEqual(earned.owned,['staff','bow']);assert.equal(earned.equipped,'bow');assert.ok(!earned.latches.includes('main'));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced,pad').split(',')){
 const touch=mode==='touch'||mode==='reduced',pad=mode==='pad';
 const ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(pad=>{
  window.dashInputs=[];
  for(const kind of ['keydown','keyup','pointerdown','pointerup','click'])addEventListener(kind,e=>window.dashInputs.push({kind,code:e.code,id:e.target?.id,face:e.target?.dataset?.face,at:performance.now()}),true);
  window.virtualPad={enabled:pad,axes:[0,0],buttons:Array(17).fill(false)};
  Object.defineProperty(navigator,'getGamepads',{value:()=>{const p=window.virtualPad;window.padSeen={up:p.axes[1]<0,button:p.buttons[2]};return p.enabled?[{id:'first-dash virtual standard pad',index:0,connected:true,mapping:'standard',axes:p.axes,buttons:p.buttons.map(pressed=>({pressed,touched:pressed,value:pressed?1:0})),timestamp:performance.now()}]:[];}});
 },pad);
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[],cases=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=l=>touch?l.tap():l.click();
 const setPad=(up,button=false)=>p.evaluate(({up,button})=>{const v=window.virtualPad;v.axes=[0,up?-1:0];v.buttons[2]=button;window.dashInputs.push({kind:'virtual-pad',up,button,at:performance.now()});},{up,button});
 async function point(selector,id){const r=await p.locator(selector).boundingBox();assert.ok(r);return {x:r.x+r.width/2,y:r.y+r.height/2,id};}
 let up,x;
 async function begin(){if(pad){await setPad(true);await p.waitForFunction(()=>window.padSeen?.up);}else if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[up]});else await p.keyboard.down('ArrowUp');}
 async function end(){if(pad)await setPad(false);else if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('ArrowUp');}
 async function dash(held){
  if(pad){await setPad(held,true);await p.waitForFunction(()=>window.padSeen?.button);await setPad(held);}
  else if(touch){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:held?[up,x]:[x]});await p.waitForTimeout(30);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:held?[x]:[]});}
  else await p.keyboard.press('KeyX');
 }
 async function load(){await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();if(pad)await p.waitForTimeout(950);if(touch){up=await point('[data-face=up]',1);x=await point('#thumbUse',2);}await p.evaluate(()=>window.dashInputs=[]);}
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'timing92'));await ready();
  for(const name of ['held-then-dash','tap-then-dash','walk-only']){
   await load();await snap(name+'-before');const held=name!=='tap-then-dash';
   if(pad){
    // The virtual hardware schedules real-time button states inside the page;
    // protocol latency must neither erase a tap before its first poll nor add
    // a third walking stride. This never accesses the game or its clock.
    await p.evaluate(async name=>{
     const v=window.virtualPad,start=performance.now(),wait=ms=>new Promise(r=>setTimeout(r,ms));
     const set=(up,button=false)=>{v.axes=[0,up?-1:0];v.buttons[2]=button;window.dashInputs.push({kind:'virtual-pad',up,button,at:performance.now()});};
     set(true);if(name==='tap-then-dash'){await wait(60);set(false);}
     await wait(Math.max(0,start+230-performance.now()));
     if(name!=='walk-only'){set(name==='held-then-dash',true);await wait(60);set(name==='held-then-dash');}
     await wait(Math.max(0,start+720-performance.now()));set(false);
    },name);
   }else{
    await begin();if(!held)await end();
    // Time from the actual direction event, not the automation call's return.
    await p.waitForFunction(()=>{const e=window.dashInputs.find(e=>e.kind==='keydown'&&e.code==='ArrowUp'||e.kind==='pointerdown'&&e.face==='up');return e&&performance.now()-e.at>=230;},null,{polling:'raf'});
    if(name!=='walk-only')await dash(held);
    await p.waitForTimeout(470);if(held)await end();
   }
   await activate(p.locator('#journal'));
   const after=await raw(),crossed=after.latches.includes('main'),expected=!process.env.BEFORE&&name!=='walk-only';
   assert.equal(crossed,expected,mode+' '+name);assert.equal(after.hp,earned.hp);assert.deepEqual(after.owned,earned.owned);assert.deepEqual(after.purse,earned.purse);
   if(!crossed){assert.equal(after.scene,'entry');assert.deepEqual(after.p,{x:12,y:7});}
   const inputs=await p.evaluate(()=>window.dashInputs);await snap(name);const record={name,after,inputs};
   await p.reload();await ready();assert.deepEqual(await raw(),after,'earned position, HP and gate latch survive reload');
   if(crossed){
    await begin();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).scene==='works',key,{timeout:4000});await end();await ready();await activate(p.locator('#journal'));
    const returned=await raw();assert.ok(returned.returned);assert.ok(returned.latches.includes('main'));assert.equal(returned.hp,earned.hp);assert.deepEqual(returned.owned,earned.owned);assert.deepEqual(returned.purse,earned.purse);record.returned=returned;await snap(name+'-returned');
   }cases.push(record);
  }
  if(mode==='keys'&&!process.env.BEFORE){
   await load();await p.keyboard.press('Digit1');assert.ok((await raw()).lanternOn);
   const r=await p.locator('#use').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();
   await p.waitForTimeout(30);assert.equal((await raw()).lanternOn,false,'pointer contact activates without waiting for release');
   await p.mouse.up();await p.waitForTimeout(350);assert.equal((await raw()).lanternOn,false,'the later pointer click cannot toggle a second time');
   await p.locator('#use').focus();await p.keyboard.press('Space');assert.equal((await raw()).lanternOn,true,'keyboard button activation still works');
   assert.deepEqual((await raw()).owned,earned.owned);assert.ok(!(await raw()).latches.includes('main'));
  }
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-cases.json',JSON.stringify({checkpoint:process.env.CHECKPOINT_FILE,before:!!process.env.BEFORE,cases,errors},null,2));
  console.log(mode+(process.env.BEFORE?' frozen: both ordinary step-then-dash attempts miss, walking also misses':' step-then-dash and held-then-dash cross → exact reload → ground return; walking still misses'));
 }catch(error){await snap('failure');await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),errors,cases,inputs:await p.evaluate(()=>window.dashInputs)},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
