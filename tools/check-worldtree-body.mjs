import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Normal inputs from whole earned room entries. The optional return controller
// uses known source-map paving and read-only actual Canvas feet. No live model,
// clock, position, health or inventory is written; this is not a blind playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-contact94/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned hearth room-entry save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'hearth');assert.deepEqual(earned.p,{x:7,y:14});assert.deepEqual(earned.owned,['staff','bow']);assert.ok(!earned.cleared.includes('basalt'));
await mkdir(out,{recursive:true});
function observe(){
 const proto=CanvasRenderingContext2D.prototype,fill=proto.fillRect,draw=proto.drawImage;
 let actors=[];window.bodyPaint={frames:[],latest:[],record:false};
 proto.fillRect=function(x,y,w,h){
  if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height){
   const hero=actors.find(a=>a.hero),foe=actors.find(a=>!a.hero&&a.row>=8&&a.row<12&&a.pose!==11);
   if(hero)window.bodyPaint.latest=actors;
   if(window.bodyPaint.record&&hero&&foe){window.bodyPaint.frames.push({at:performance.now(),hero,foe,gap:Math.hypot(hero.x-foe.x,hero.y-foe.y)});if(window.bodyPaint.frames.length>600)window.bodyPaint.frames.shift();}
   actors=[];
  }return fill.call(this,x,y,w,h);
 };
 proto.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&a.length===8&&/butter-plush-64|small-foes|journey-mountain-foes/.test(source.src)){
   const hero=source.src.includes('butter-plush-64');actors.push({hero,row:a[1]/a[3],pose:a[0]/a[2],x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*(hero?59/64:67/80))/32-(hero?27/32:.85)});
  }return draw.call(this,source,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'||mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(observe);const p=await ctx.newPage(),errors=[],ledger={checkpoint:process.env.CHECKPOINT_FILE,before:!!process.env.BEFORE,mode};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const activate=l=>phone?l.tap():l.click();
 async function step(face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await ready();}
 async function inspect(){if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(550);await ready();}
 async function hold(face,ms){
  if(phone){const cd=await ctx.newCDPSession(p),r=await p.locator('[data-face='+face+']').boundingBox();await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});await p.waitForTimeout(ms);await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cd.detach();}
  else{const code='Arrow'+face[0].toUpperCase()+face.slice(1);await p.keyboard.down(code);await p.waitForTimeout(ms);await p.keyboard.up(code);}await p.waitForTimeout(230);await ready();
 }
 async function snap(name){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(save,null,2));return save;}
 async function go(x,y){
  const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},refused=new Map();
  for(let n=0;n<90;n++){
   const saved=await raw();if(saved.p.x===x&&saved.p.y===y)return;
   const s=game(saved),map=SCENES[s.scene],bodies=(await p.evaluate(()=>window.bodyPaint.latest)).filter(a=>!a.hero&&a.pose!==11),now=Date.now();
   const q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
   for(const [at,route] of q){if(at.x===x&&at.y===y){path=route;break;}for(const [face,[dx,dy]] of Object.entries(dirs)){
    const to={x:at.x+dx,y:at.y+dy},id=to.x+','+to.y,edge=at.x+','+at.y+'>'+id;
    if(seen.has(id)||blocked(s,to)||map.exits.some(d=>d.x===to.x&&d.y===to.y)||(refused.get(edge)||0)>now)continue;
    if(bodies.some(b=>{const u=Math.max(0,Math.min(1,(b.x-at.x)*dx+(b.y-at.y)*dy));return Math.hypot(at.x+u*dx-b.x,at.y+u*dy-b.y)<.8;}))continue;
    seen.add(id);q.push([to,[...route,face]]);
   }}
   if(!path?.length){await p.waitForTimeout(190);continue;}
   const face=path[0],[dx,dy]=dirs[face];await step(face);const after=await raw();
   if(after.p.x===saved.p.x&&after.p.y===saved.p.y)refused.set(saved.p.x+','+saved.p.y+'>'+(saved.p.x+dx)+','+(saved.p.y+dy),Date.now()+600);
  }assert.fail('no native walking route around the actual living bodies');
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'contact94'));await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();assert.deepEqual(await raw(),earned);
  for(let n=0;n<8;n++)await step('up');assert.deepEqual((await raw()).p,{x:7,y:6});await snap('approach');
  await p.evaluate(()=>{window.bodyPaint.frames=[];window.bodyPaint.record=true;});await hold('right',1250);await p.evaluate(()=>{window.bodyPaint.record=false;});
  ledger.walk=await snap('walk');ledger.frames=await p.evaluate(()=>window.bodyPaint.frames);assert.ok(ledger.frames.length>15,'actual moving source cells were observed');ledger.minimumGap=Math.min(...ledger.frames.map(f=>f.gap));
  if(process.env.BEFORE){assert.ok(ledger.minimumGap<.2,'the unchanged prior game really walks through the live body');console.log(mode+' frozen93 live-body crossing reproduced, minimum rendered foot gap '+ledger.minimumGap.toFixed(3));}
  else{
   assert.ok(ledger.minimumGap>.64,'ordinary walking cannot sweep through the living stone');assert.equal(ledger.walk.face,'right');assert.ok(ledger.walk.p.x<=14);assert.ok(!ledger.walk.cleared.includes('basalt'));
   const at=ledger.walk.p;await step('right');assert.deepEqual((await raw()).p,at,'holding toward the body keeps the intended facing at the near tile');
   await activate(p.locator('#journal'));const paused=await raw();await p.waitForTimeout(300);assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));
   let swings=0;for(;swings<8&&!(await raw()).cleared.includes('basalt');swings++){if(phone)await p.locator('#thumbAttack').tap();else await p.keyboard.press('KeyZ');await p.waitForTimeout(560);await ready();}
   const killed=await raw();assert.ok(killed.cleared.includes('basalt'));assert.deepEqual(killed.p,at,'Z hits from the stopped adjacent tile');assert.ok(killed.hp>0&&killed.hp<=earned.hp);assert.equal(killed.equipped,earned.equipped);
   await step('right');ledger.reward=await snap('fight-reward');assert.equal(ledger.reward.purse.gold,earned.purse.gold+2);assert.deepEqual(ledger.reward.owned,earned.owned);assert.ok(!ledger.reward.purse.drops.some(([id])=>id==='basalt'));
   await p.reload();await ready();const reloaded=await raw();assert.equal(reloaded.purse.gold,ledger.reward.purse.gold);assert.equal(reloaded.hp,ledger.reward.hp);assert.ok(reloaded.cleared.includes('basalt'));ledger.swings=swings;ledger.reloaded=reloaded;
   console.log(mode+' walk body → facing/Z fight → dead-body passage/reward → unchanged save/reload passed; minimum rendered foot gap '+ledger.minimumGap.toFixed(3));
   if(process.env.LAKE_CHECKPOINT_FILE){
    const lake=JSON.parse(await readFile(process.env.LAKE_CHECKPOINT_FILE,'utf8'));assert.equal(lake.scene,'lake');assert.deepEqual(lake.p,{x:12,y:12});assert.equal(lake.water.lake,0);assert.deepEqual(lake.owned,['staff','bow','sword']);
    // Independent whole earned checkpoint, not a progress grant to the above
    // fight. Preserve the optional guardian and the three-lane return route.
    await p.evaluate(({key,lake})=>localStorage.setItem(key,JSON.stringify(lake)),{key,lake});await p.reload();await ready();assert.deepEqual(await raw(),lake);
    await step('up');await step('left');assert.deepEqual((await raw()).p,{x:12,y:11});await inspect();assert.equal((await raw()).water.lake,1);
    await step('left');await inspect();assert.equal((await raw()).water.lake,2);
    await step('down');await step('left');await step('left');await step('up');assert.deepEqual((await raw()).p,{x:9,y:12});await inspect();assert.equal((await raw()).water.lake,3);await snap('open-ford');
    // The living guardian chooses its own lane after the impact. Replan around
    // its actually painted feet instead of assuming its next cell is empty.
    await go(2,11);await step('left');
    ledger.bypass=await snap('no-kill-return');assert.equal(ledger.bypass.scene,'foot');assert.deepEqual(ledger.bypass.p,{x:3,y:7});assert.equal(ledger.bypass.hp,lake.hp);
    assert.ok(!ledger.bypass.cleared.includes('sluice-stone'));assert.ok(!ledger.bypass.cleared.includes('sluice-bead'));assert.deepEqual(ledger.bypass.cleared,lake.cleared);assert.deepEqual(ledger.bypass.owned,lake.owned);assert.deepEqual(ledger.bypass.purse,lake.purse);
    await p.reload();await ready();const returned=await raw();assert.equal(returned.water.lake,3);assert.equal(returned.hp,lake.hp);assert.deepEqual(returned.cleared,lake.cleared);ledger.bypassReloaded=returned;
    console.log(mode+' earned sword return → three real weight pushes/guardian impact → open ford bypass, no kill/damage/payment → save/reload passed');
   }
  }
  assert.deepEqual(errors,[]);ledger.errors=errors;await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));
 }catch(error){await snap('failure');await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),ledger,errors},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
