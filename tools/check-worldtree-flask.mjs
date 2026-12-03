import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Source-aware native routes from a genuinely earned, separately recorded delivery.
// Reads storage/HUD/Canvas observations; never changes HP, clocks, actors or game rules.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-phial86/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass an actual earned ashmarket medicine-delivery save');
const initial=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(initial.scene,'ashmarket');assert.equal(initial.relief.at,22);assert.equal(initial.relief.flask,undefined);
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[],ledger={input:process.env.CHECKPOINT_FILE,mode,before:!!process.env.BEFORE};
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.flaskPaint=[];const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
   if(source instanceof HTMLImageElement&&source.src.includes('journey-apothecary')&&((this.canvas.id==='flaskStatus')||(this.canvas.id==='field'&&a[0]===288&&a[1]===192))){
    window.flaskPaint.push({canvas:this.canvas.id,source:source.src,args:a,full:source.complete&&source.naturalWidth>0});
    if(window.flaskPaint.length>500)window.flaskPaint.shift();
   }return draw.call(this,source,...a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=l=>phone?l.tap():l.click();
 async function snap(name){await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(195);await ready();
  const expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  assert.deepEqual([(await raw()).scene,(await raw()).p],expected,mode+' '+face+' from '+old.scene+JSON.stringify(old.p));
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){if(at.x===x&&at.y===y){route=path;break;}for(const [face,[dx,dy]] of Object.entries(dirs)){
   const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;
   if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...path,face]]);
  }}assert.ok(route,'real route '+s.scene+' '+x+','+y);for(const face of route)await direction(face);
 }
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);}
 async function act(){if(phone)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForTimeout(130);}
 async function pause(){await activate(p.locator('#journal'));assert.ok(await p.locator('#book').isVisible());}
 async function resume(){await activate(p.locator('#closeBook'));}
 async function reload(){await p.reload();await ready();}
 async function bottle(full){
  const canvas=p.locator('#flaskStatus');assert.ok(await canvas.isVisible());assert.equal(await canvas.getAttribute('data-full'),String(full));
  const paint=await p.evaluate(()=>({alpha:[...document.getElementById('flaskStatus').getContext('2d').getImageData(0,0,24,28).data].filter((_,i)=>i%4===3).filter(a=>a>64).length,trace:window.flaskPaint.filter(p=>p.canvas==='flaskStatus')}));
  assert.ok(paint.alpha>100,'actual decoded phial is visible');assert.ok(paint.trace.length&&paint.trace.every(f=>f.full));
  const rect=await canvas.boundingBox(),hp=await p.locator('#hp').boundingBox();assert.ok(rect.x>=hp.x&&rect.x+rect.width<=hp.x+hp.width&&rect.y>=hp.y&&rect.y+rect.height<=hp.y+hp.height);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.BEFORE?'duel85b':process.env.VERSION||'phial86'));await ready();
  await p.evaluate(({key,initial})=>localStorage.setItem(key,JSON.stringify(initial)),{key,initial});await reload();
  await exit('dispensary');await go(13,7);await direction('up',true);await snap('before-gift');
  if(process.env.BEFORE){await act();await snap('old-reward');assert.equal((await raw()).relief.flask,undefined);console.log(mode+' frozen85 native delivery → clinic conversation; no carried supply');continue;}
  assert.match(await p.locator('#inspect').innerText(),/비상약 받기/);
  const giftBefore=await raw();await act();const gift=await raw();ledger.gift=gift;
  assert.equal(gift.relief.flask,'full');assert.equal(gift.hp,giftBefore.hp);assert.deepEqual(gift.purse,giftBefore.purse);assert.deepEqual(gift.owned,initial.owned);
  assert.ok(await p.locator('#speech').isHidden());assert.match(await p.locator('#fieldNotice').innerText(),/치명상 1회 방어/);await bottle(true);await snap('gift');
  await pause();assert.match(await p.locator('#wallet').innerText(),/비상약 1회분/);assert.match(await p.locator('#flaskHelp').innerText(),/치명상/);
  const paused=await raw();await p.waitForTimeout(500);assert.deepEqual(await raw(),paused,'START freezes the actual run');await snap('book');await resume();
  await reload();await bottle(true);await exit('ashmarket');await bottle(true);await snap('outside-full');await reload();await bottle(true);
  await go(20,11);
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).hp===1,key,{timeout:35000,polling:40});
  await pause();const nearDeath=await raw();assert.equal(nearDeath.hp,1);assert.equal(nearDeath.relief.flask,'full');ledger.earnedOneHp=nearDeath;await snap('one-hp');
  // Resume an actual earned one-HP save, rather than granting health or a bottle.
  await reload();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).relief.flask==='empty',key,{timeout:15000,polling:30});
  const consumed=await raw();ledger.consumed=consumed;assert.equal(consumed.hp,2);assert.deepEqual(consumed.p,nearDeath.p);assert.deepEqual(consumed.checkpoint,nearDeath.checkpoint);assert.deepEqual(consumed.purse,nearDeath.purse);
  assert.match(await p.locator('#fieldNotice').innerText(),/비상약 사용/);await bottle(false);await snap('dose-active');await pause();await snap('consumed');
  const paint=await p.evaluate(()=>window.flaskPaint);assert.ok(paint.some(f=>f.canvas==='field'),'existing phial effect actually painted in the field');await writeFile(out+'/'+mode+'-paint.json',JSON.stringify(paint,null,2));
  await reload();await bottle(false);assert.equal((await raw()).hp,2);
  await go(19,8);await direction('up');await go(13,7);await direction('up',true);await act();assert.equal((await raw()).relief.flask,'empty');
  await go(15,7);await direction('up',true);assert.match(await p.locator('#inspect').innerText(),/비상약 채우기/);await snap('before-refill');
  const beforeRefill=await raw();await act();const refill=await raw();ledger.refill=refill;assert.equal(refill.relief.flask,'full');assert.equal(refill.hp,beforeRefill.hp);assert.deepEqual(refill.purse,initial.purse);
  await bottle(true);await snap('refilled');await reload();await bottle(true);assert.equal((await raw()).relief.flask,'full');
  if(mode==='touch')for(const [width,height] of [[785,412],[360,740],[430,932],[568,320],[412,785]]){await p.setViewportSize({width,height});await p.waitForTimeout(150);await bottle(true);await snap('bottle-'+width+'x'+height);}
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));
  console.log(mode+' actual delivery → claim/reload → native 1HP → reload/lethal saved in place → empty/reload → real clinic refill/reload passed');
 }catch(error){await snap('failure');console.error(mode,await raw(),errors);throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
