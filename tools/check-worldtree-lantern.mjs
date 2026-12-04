import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Native controls from one whole earned house save. This is a known route,
// not a first-time player's discovery or a device performance measurement.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned old-home bed approach save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'netiHut');assert.deepEqual(earned.p,{x:13,y:8});assert.equal(earned.equipped,'bow');assert.equal(earned.previous,'staff');assert.ok(earned.lanternOn&&earned.rig.compass);
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-budget118/native',base=process.env.BASE||'http://127.0.0.1:4178/',key='butter.elias-treasures.v1';await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,small,reduced').split(',')){
 const touch=mode!=='keys',ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='small'?{width:568,height:320}:{width:412,height:785},deviceScaleFactor:touch?2:1,hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({earned,key})=>{
  if(!sessionStorage.getItem('lantern-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('lantern-seeded','yes');}
  window.lanternProbe={hero:null,mask:null};const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(src,...a){
   if(this.canvas.id==='field'){
    if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544)window.lanternProbe.mask=src;
    if(src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8)window.lanternProbe.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};
   }return draw.call(this,src,...a);
  };
 },{earned,key});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 const mask=()=>p.evaluate(()=>window.lanternProbe.mask.toDataURL());
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));}
 async function step(face){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face),next=door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,next})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.lanternProbe.hero;return s.scene===next[0]&&s.p.x===next[1].x&&s.p.y===next[1].y&&h&&Math.hypot(h.x-s.p.x,h.y-s.p.y)<.12;},{key,next},{timeout:3000});await ready();await p.waitForTimeout(35);
 }
 async function go(x,y){
  const s=game(await raw()),q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES[s.scene].exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);}}
  assert.ok(path);for(const f of path)await step(f);
 }
 async function exit(to){const d=SCENES[(await raw()).scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await step(d.face);}
 async function toggle(on){if(touch)await activate(p.locator('#thumbUse'));else await p.keyboard.press('KeyX');await p.waitForTimeout(320);assert.equal((await raw()).lanternOn,on);}
 try{
  await p.goto(base+'worldtree.html?v=shade118');await ready();assert.deepEqual(await raw(),earned);await p.waitForTimeout(250);
  if(touch)await activate(p.locator('#previousGear'));else await p.keyboard.press('Digit1');assert.equal((await raw()).equipped,'staff');
  const lit=await mask();await toggle(false);const unlit=await mask();assert.notEqual(unlit,lit);await snap('off');await toggle(true);assert.equal(await mask(),lit,'restoring the lamp restores the exact whole original mask');await snap('on');
  const standing=await raw();await activate(p.locator('#journal'));const field=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(250);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),field);assert.deepEqual(await raw(),standing);await activate(p.locator('#closeBook'));
  await exit('netiStore');assert.equal((await raw()).scene,'netiStore');await p.waitForTimeout(300);const entrance=await mask();await step('up');assert.notEqual(await mask(),entrance,'the light follows an actual completed step');await snap('store');
  const store=await raw(),storeMask=await mask();await p.setViewportSize(mode==='keys'?{width:840,height:600}:{width:785,height:412});await p.waitForTimeout(250);assert.equal(await mask(),storeMask,'resizing keeps the same world-space light');assert.deepEqual(await raw(),store);await snap('resized');
  await toggle(false);await toggle(true);await exit('netiHut');assert.equal((await raw()).scene,'netiHut');await exit('netiCave');assert.equal((await raw()).scene,'netiCave');await p.waitForTimeout(300);await snap('cave');
  await toggle(false);await toggle(true);await exit('netiHut');const final=await raw();await p.reload();await ready();assert.deepEqual(await raw(),final);await snap('resumed');
  assert.deepEqual(final.owned,earned.owned);assert.deepEqual(final.purse,earned.purse);assert.equal(final.hp,earned.hp);assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-completed.json',JSON.stringify(final,null,2));console.log(mode+': original light off/on → real movement/room changes → pause/resize → whole save/reload');
 }catch(e){await snap('failure');throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
