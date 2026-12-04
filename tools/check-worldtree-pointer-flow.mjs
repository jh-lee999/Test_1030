import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
// Genuine pointer/touch input and read-only Canvas/input observation, plus one
// explicitly injected compatibility-click fixture. One whole earned checkpoint
// per context; no live game/clock/partial-save edits. Not blind play/device FPS.
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-touch102/native',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned hub staff/bow checkpoint');
const seed=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
const shopSeed=process.env.SHOP_CHECKPOINT?JSON.parse(await readFile(process.env.SHOP_CHECKPOINT,'utf8')):null;
await mkdir(out,{recursive:true});assert.equal(seed.scene,'hub');assert.equal(seed.equipped,'bow');assert.equal(seed.previous,'staff');assert.deepEqual(seed.owned,['staff','bow']);
function observe({key,seed}){
 if(!/^https?:$/.test(location.protocol))return;
 if(!sessionStorage.getItem('pointer-flow-seeded')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('pointer-flow-seeded','1');}
 window.pressView={staff:[],events:[]};const draw=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLCanvasElement&&source.width===30&&source.height===54){const m=this.getTransform();pressView.staff.push({at:performance.now(),angle:Math.atan2(m.b,m.a)});}
  return draw.call(this,source,...a);
 };
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])addEventListener(type,e=>pressView.events.push({type,id:e.pointerId,target:e.target.id,face:e.target.dataset?.face,buttons:e.buttons,at:performance.now()}),true);
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'touch,small,reduced,mouse').split(',')){
 const phone=mode!=='mouse',ctx=await browser.newContext({viewport:mode==='small'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(observe,{key,seed});const p=await ctx.newPage(),errors=[],stages=[];let cdp,point;
 p.on('pageerror',e=>errors.push(e.message));const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const attack=phone?'#thumbAttack':'#attack';
 async function centre(selector){const r=await (typeof selector==='string'?p.locator(selector):selector).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2};}
 async function down(at){if(phone){point={...at,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});}else{await p.mouse.move(at.x,at.y);await p.mouse.down();}}
 async function move(at){if(phone){point={...at,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});}else await p.mouse.move(at.x,at.y);}
 async function up(){if(phone){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});point=null;}else await p.mouse.up();}
 async function secondTap(selector){
  const at=await centre(selector);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point,{...at,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{...at,id:2}]});
 }
 async function segment(name,time){
  const start=await p.evaluate(()=>performance.now());await p.waitForTimeout(time);
  const view=await p.evaluate(({start,attack})=>{
   const down=pressView.events.findLast(e=>e.type==='pointerdown'&&e.target===(attack==='#attack'?'attack':'thumbAttack'));
   return {draws:pressView.staff.filter(e=>e.at>=start).length,capture:down?document.querySelector(attack).hasPointerCapture(down.id):false,book:document.getElementById('book').open};
  },{start,attack});stages.push({name,...view,save:await raw()});return view;
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'touchflow102'));await ready();await p.locator('#field').focus();if(phone)cdp=await ctx.newCDPSession(p);assert.deepEqual(await raw(),seed);await p.waitForTimeout(500);
  const inside=await centre(attack),outside={x:inside.x,y:inside.y+(phone?-110:100)};
  await down(inside);assert.ok((await segment('held',650)).draws>12);
  await move(outside);await p.waitForTimeout(350);assert.equal((await segment('outside',350)).draws,0);
  await move(inside);const returned=await segment('same-contact-return',750);
  if(before)assert.equal(returned.draws,0,'frozen101 reproduces the silent stopped attack after return');
  else assert.ok(returned.draws>12,'same live contact resumes the staff after returning inside');
  await p.screenshot({path:out+'/'+mode+'-returned.png'});await up();await p.waitForTimeout(350);assert.equal((await segment('released',400)).draws,0);assert.deepEqual(await raw(),seed);
  await down(inside);assert.ok((await segment('fresh-contact',400)).draws>8);await move(outside);await p.waitForTimeout(350);
  if(phone&&!before){
   const at=await centre('#journal'),away={x:at.x-40,y:at.y+45,id:2};
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point,{...at,id:2}]});assert.equal(await p.locator('#book').isVisible(),false,'secondary buttons still wait for release');
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point,away]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point,{...at,id:2}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{...at,id:2}]});await p.waitForTimeout(100);
   assert.equal(await p.locator('#book').isVisible(),false,'dragging away and back does not click a menu');stages.push({name:'secondary-drag-canceled'});
  }
  if(phone)await secondTap('#journal');else await p.keyboard.press('Enter');
  await p.waitForTimeout(250);
  const opened=await p.locator('#book').isVisible();stages.push({name:'secondary-start-button',opened});
  if(before&&phone){assert.equal(opened,false,'frozen101 also reproduces a second-finger START tap without its click');console.log(mode+' frozen101 return stayed silent; second-finger START did not open');continue;}
  assert.ok(opened);const heldMenu=await segment('menu-cancels-old-contact',250);assert.equal(heldMenu.draws,0);if(!before)assert.equal(heldMenu.capture,false);
  if(phone){const map=p.getByRole('tab',{name:'지도',exact:true});await secondTap(map);assert.equal(await map.getAttribute('aria-selected'),'true');await p.screenshot({path:out+'/'+mode+'-secondary-map.png'});}
  if(phone)await secondTap('#closeBook');else await p.keyboard.press('Escape');await p.locator('#book').waitFor({state:'hidden'});
  await move(inside);assert.equal((await segment('old-contact-after-menu',600)).draws,0,'a canceled contact never rearms after a modal');
  await up();await down(inside);assert.ok((await segment('new-contact-after-menu',500)).draws>8);await up();await p.waitForTimeout(350);
  assert.deepEqual(await raw(),seed);
  if(phone&&!before){
   await down(inside);await p.waitForTimeout(180);await move(outside);await p.waitForTimeout(350);
   await secondTap('#swap');await p.locator('#quickGear').waitFor();await secondTap('#quickChoices [data-relic=staff]');await p.locator('#quickGear').waitFor({state:'hidden'});
   assert.equal((await raw()).equipped,'staff');assert.equal((await raw()).previous,'bow');
   await secondTap('#previousGear');assert.deepEqual(await raw(),seed,'second-finger C swaps exactly once');
   // Chromium does not emit this second-touch compatibility click. Inject
   // just that UI event to check the guard for browsers that do; not a claim
   // that another browser/device was exercised.
   await p.locator('#previousGear').dispatchEvent('click',{bubbles:true,cancelable:true,detail:1});
   assert.deepEqual(await raw(),seed,'a delayed compatibility click cannot swap a second time');
   await p.locator('#previousGear').focus();await p.keyboard.press('Enter');assert.equal((await raw()).equipped,'staff','keyboard activation remains live while the marker exists');
   await up();await p.locator('#previousGear').tap();assert.deepEqual(await raw(),seed,'a fresh primary touch remains live while the marker exists');
   stages.push({name:'explicit-compatibility-click-fixture'});
   await down(inside);await p.waitForTimeout(180);await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});point=null;await p.waitForTimeout(350);
   assert.equal((await segment('canceled-touch',350)).draws,0);
   const right=await centre('[data-face=right]'),offPad={x:right.x+90,y:right.y-100};await down(right);await p.waitForTimeout(210);await move(offPad);await p.waitForTimeout(350);
   const stopped=await raw();assert.ok(stopped.p.x>seed.p.x);assert.equal(stopped.p.y,seed.p.y);
   await secondTap('#journal');await p.locator('#book').waitFor();await secondTap('#closeBook');await p.locator('#book').waitFor({state:'hidden'});
   await move(right);await p.waitForTimeout(650);assert.deepEqual(await raw(),stopped,'an old outside-pad contact cannot restart movement after a modal');await up();
   await down(right);await p.waitForTimeout(220);await up();await p.waitForTimeout(200);const moved=await raw();assert.ok(moved.p.x>stopped.p.x,'fresh pad contact moves again');
   await p.waitForTimeout(350);assert.deepEqual(await raw(),moved);await p.reload();await ready();assert.deepEqual(await raw(),moved,'ordinary reload keeps actual new position and the whole earned inventory');
   stages.push({name:'secondary-gear-primary-keyboard-cancel-pad-reload',stopped,moved});
  }
  assert.deepEqual(errors,[]);await p.screenshot({path:out+'/'+mode+'-done.png'});
  console.log(mode+' pointer return '+returned.draws+' staff draws; release, modal cancellation and fresh contact passed');
 }catch(error){await p.screenshot({path:out+'/'+mode+'-failure.png'});throw error;}
 finally{await writeFile(out+'/'+mode+'.json',JSON.stringify({before,stages,trace:await p.evaluate(()=>pressView),errors},null,2));if(cdp)await cdp.detach();await ctx.close();}
}
if(shopSeed&&!before)for(const mode of (process.env.MODES||'touch,small,reduced,mouse').split(',').filter(m=>m!=='mouse')){
 const shop=shopSeed;assert.equal(shop.scene,'bakery');assert.equal(shop.purse.gold,2);assert.equal(shop.purse.bun,false);assert.equal(shop.equipped,'bow');
 const ctx=await browser.newContext({viewport:mode==='small'?{width:568,height:320}:{width:412,height:785},hasTouch:true,isMobile:true,reducedMotion:mode==='reduced'?'reduce':'no-preference'});await ctx.addInitScript(observe,{key,seed:shop});
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 let point;
 async function centre(selector){const r=await p.locator(selector).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2};}
 async function other(selector){const at=await centre(selector);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point,{...at,id:2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{...at,id:2}]});}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'touchflow102'));await ready();await p.locator('#field').focus();assert.deepEqual(await raw(),shop);
  const inside=await centre('#thumbAttack');point={...inside,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await p.waitForTimeout(180);
  point={x:inside.x,y:inside.y-110,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});await p.waitForTimeout(350);
  await other('#inspect');await p.locator('#pantry').waitFor();stages.push({name:'second-finger-shop',save:await raw()});assert.deepEqual(await raw(),shop);
  assert.equal(await p.locator('#pantry [data-buy=wrap]').isDisabled(),true);await other('#pantry [data-buy=wrap]');assert.deepEqual(await raw(),shop,'disabled stock stays disabled for a second touch');
  await other('#pantry [data-buy=bread]');const bought=await raw();assert.deepEqual(bought,{...shop,purse:{...shop.purse,gold:0,bun:true}});stages.push({name:'one-paid-loaf',save:bought});
  await p.screenshot({path:out+'/'+mode+'-secondary-shop.png'});await other('#pantry [data-close]');await p.locator('#pantry').waitFor({state:'hidden'});
  point={...inside,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});await p.waitForTimeout(350);const from=await p.evaluate(()=>performance.now());await p.waitForTimeout(450);
  assert.equal(await p.evaluate(from=>pressView.staff.filter(f=>f.at>=from).length,from),0,'the canceled shop contact cannot restart attack');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.reload();await ready();assert.deepEqual(await raw(),bought,'reload preserves the whole actually paid purchase');assert.deepEqual(errors,[]);
  console.log(mode+' second-finger E → pantry → disabled stock → exactly one paid loaf → close/no stale attack → whole-save reload passed');
 }catch(error){await p.screenshot({path:out+'/'+mode+'-shop-failure.png'});throw error;}
 finally{await writeFile(out+'/'+mode+'-shop.json',JSON.stringify({checkpoint:process.env.SHOP_CHECKPOINT,stages,errors},null,2));await cdp.detach();await ctx.close();}
}
}finally{await browser.close();}
