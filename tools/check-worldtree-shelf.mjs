import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// Whole earned save + normal keys/touch. DOM notices and original Canvas body
// draws are read-only witnesses. No model, clock, item or health grants.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-ash95/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the entire earned pre-tip stackroom save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'stackroom');assert.deepEqual(earned.p,{x:7,y:8});assert.equal(earned.witch.shelf,'standing');assert.deepEqual(earned.owned,['staff','bow','sword']);
await mkdir(out,{recursive:true});
function observe(){
 window.shelfWitness={trace:[],inputs:[],foot:null,record:false};
 const input=e=>{
  const face=e.type==='keydown'?{ArrowRight:'right',ArrowUp:'up'}[e.code]:e.target.closest?.('[data-face]')?.dataset.face;
  if(!face||!e.isTrusted)return;
  queueMicrotask(()=>window.shelfWitness.inputs.push({at:performance.now(),face,line:document.getElementById('fieldNotice').textContent.trim(),foot:window.shelfWitness.foot}));
 };
 addEventListener('keydown',input);addEventListener('pointerdown',input);
 const draw=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('butter-plush-64')&&a.length===8){
   const w=window.shelfWitness;w.foot={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};
   if(w.record){w.trace.push({at:performance.now(),foot:w.foot,line:document.getElementById('fieldNotice').textContent.trim()});if(w.trace.length>500)w.trace.shift();}
  }return draw.call(this,source,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'||mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(observe);const p=await ctx.newPage(),errors=[],ledger={checkpoint:process.env.CHECKPOINT_FILE,mode,before:!!process.env.BEFORE};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),line=()=>p.locator('#fieldNotice').textContent();
 const activate=l=>phone?l.tap():l.click();
 async function direction(face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));}
 async function step(face){await direction(face);await p.waitForTimeout(190);await ready();}
 async function inspect(){if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');}
 async function restore(){await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();assert.deepEqual(await raw(),earned);}
 async function snap(name){const save=await raw(),notice=await line();await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'.json',JSON.stringify({save,notice,paint:await p.evaluate(()=>window.shelfWitness.foot)},null,2));return {save,notice};}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'hinge95'));await ready();await restore();await step('right');await step('right');assert.deepEqual((await raw()).p,{x:9,y:8});
  await p.evaluate(()=>{window.shelfWitness.trace=[];window.shelfWitness.inputs=[];window.shelfWitness.record=true;});
  await inspect();await direction('right');await p.waitForTimeout(80);
  ledger.early={save:await raw(),line:await line(),inputs:await p.evaluate(()=>window.shelfWitness.inputs)};assert.deepEqual(ledger.early.save.p,{x:9,y:8},'the original fall still blocks an early tap');assert.equal(ledger.early.save.witch.shelf,'right');
  const tap=ledger.early.inputs.find(i=>i.face==='right');assert.ok(tap,'the native direction event was observed');
  if(process.env.BEFORE)assert.match(tap.line,/끼울 홈|층계가 됐다/,'the prior game claims completion or asks for the lever again');
  else assert.match(tap.line,/내려오고/,'the actual input, not a later tool-return timestamp, sees the pending move');
  await snap('falling');await p.waitForTimeout(500);ledger.landed=await snap('landed');
  if(!process.env.BEFORE){assert.match(ledger.landed.notice,/동쪽.*걸렸다/);assert.doesNotMatch(ledger.landed.notice,/끼울 홈/);}
  ledger.trace=await p.evaluate(()=>{window.shelfWitness.record=false;return window.shelfWitness.trace;});assert.ok(ledger.trace.length>10);
  assert.ok(ledger.trace.every(f=>Math.hypot(f.foot.x-9,f.foot.y-8)<.07),'the early tap never starts a hidden walk during or after the fall');
  if(!process.env.BEFORE){assert.ok(ledger.trace.some(f=>/내려오고/.test(f.line)));assert.ok(ledger.trace.some(f=>/동쪽.*걸렸다/.test(f.line)));}
  for(let n=0;n<4;n++)await step('right');ledger.crossed=await snap('crossed');assert.deepEqual(ledger.crossed.save.p,{x:13,y:8});assert.equal(ledger.crossed.save.hp,earned.hp);assert.deepEqual(ledger.crossed.save.owned,earned.owned);assert.deepEqual(ledger.crossed.save.purse,earned.purse);
  await p.reload();await ready();assert.equal((await raw()).witch.shelf,'right');assert.deepEqual((await raw()).p,{x:13,y:8});await activate(p.locator('#journal'));const paused=await raw();await p.waitForTimeout(280);assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));
  if(!process.env.BEFORE){
   // Independent replay of the same whole earned save for the optional north
   // branch. No saved position/health is spliced to reach the other socket.
   await restore();await step('down');for(let n=0;n<3;n++)await step('right');await step('up');assert.deepEqual((await raw()).p,{x:10,y:9});
   await p.evaluate(()=>{window.shelfWitness.inputs=[];});await inspect();await direction('up');await p.waitForTimeout(80);assert.deepEqual((await raw()).p,{x:10,y:9});ledger.northInput=await p.evaluate(()=>window.shelfWitness.inputs.find(i=>i.face==='up'));assert.match(ledger.northInput?.line||'',/내려오고/);await p.waitForTimeout(500);assert.match(await line(),/북쪽.*닿았다/);
   for(let n=0;n<4;n++)await step('up');assert.deepEqual((await raw()).p,{x:10,y:5});await inspect();await p.waitForTimeout(150);ledger.medicine=await snap('medicine');assert.ok(ledger.medicine.save.witch.medicine);assert.deepEqual(ledger.medicine.save.purse,earned.purse);
   for(let n=0;n<3;n++)await step('down');await step('left');await step('left');await step('right');assert.deepEqual((await raw()).p,{x:9,y:8});await inspect();await p.waitForTimeout(500);
   assert.equal((await raw()).witch.shelf,'right');assert.match(await line(),/동쪽.*걸렸다/);for(let n=0;n<4;n++)await step('right');ledger.returned=await snap('both-branches');
   assert.deepEqual(ledger.returned.save.p,{x:13,y:8});assert.ok(ledger.returned.save.witch.medicine);assert.deepEqual(ledger.returned.save.owned,earned.owned);assert.equal(ledger.returned.save.hp,earned.hp);assert.deepEqual(ledger.returned.save.purse,earned.purse);
   await p.reload();await ready();assert.ok((await raw()).witch.medicine);assert.equal((await raw()).witch.shelf,'right');
  }
  assert.deepEqual(errors,[]);ledger.errors=errors;await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));console.log(mode+(process.env.BEFORE?' frozen94 premature completion/stale lever notice reproduced; later crossing remains possible':' fall/blocked tap → real landing → east crossing/save → north medicine → east again/pause/reload passed'));
 }catch(error){await snap('failure');const witness=await p.evaluate(()=>window.shelfWitness);await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),ledger,witness,errors},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
