import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// One whole actually earned, injured approach save, restored once per mode.
// Known room coordinates and read-only Canvas observations are not blind play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-choice100/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned injured old-home bed approach save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'netiHut');assert.deepEqual(earned.p,{x:13,y:8});assert.equal(earned.face,'up');assert.ok(earned.hp>0&&earned.hp<5);assert.deepEqual(earned.owned,['staff','bow']);assert.ok(earned.rig.compass);
await mkdir(out,{recursive:true});
function observe(){
 const proto=CanvasRenderingContext2D.prototype,round=proto.roundRect,draw=proto.drawImage;window.restPaint={field:[],map:[],hero:null};
 proto.roundRect=function(x,y,w,h,...a){
  if(x===-7&&y===-6&&w===14&&h===13&&['field','localChart'].includes(this.canvas.id)){
   const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,list=window.restPaint[this.canvas.id==='field'?'field':'map'];list.push({x:m.e/d,y:m.f/d,scale:m.a/d,at:performance.now()});if(list.length>240)list.shift();
  }return round.call(this,x,y,w,h,...a);
 };
 proto.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('butter-plush-64')&&a.length===8){
   const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});window.restPaint.hero={upper:point(a[4],a[5]),lower:point(a[4]+a[6],a[5]+a[7]*59/64)};
  }return draw.call(this,source,...a);
 };
}
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});await ctx.addInitScript(observe);
 const p=await ctx.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>phone?l.tap():l.click();
 async function snap(name){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});stages.push({name,save});return save;}
 async function step(face){if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);await ready();}
 async function inspect(){if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(170);await ready();}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'home100'));await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();assert.deepEqual(await raw(),earned);
  await step('up');assert.deepEqual(await raw(),earned,'the same physical bed blocks walking in both versions');await snap('injured');
  if(before){assert.equal(await p.locator('#inspect').isVisible(),false);if(!phone)await p.keyboard.press('KeyE');assert.deepEqual(await raw(),earned);}
  else{
   assert.match(await p.locator('#inspect').innerText(),/체력 회복/);
   const view=await p.evaluate(()=>({tag:window.restPaint.field.at(-1),hero:window.restPaint.hero,w:innerWidth,h:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};}).filter(r=>r.w&&r.h)}));
   assert.ok(view.tag&&view.hero);const tag={x:view.tag.x-7*view.tag.scale,y:view.tag.y-6*view.tag.scale,w:14*view.tag.scale,h:13*view.tag.scale};
   const hero={x:view.hero.upper.x,y:view.hero.upper.y,w:view.hero.lower.x-view.hero.upper.x,h:view.hero.lower.y-view.hero.upper.y};
   for(const r of [tag,hero]){assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=view.w&&r.y+r.h<=view.h);for(const ui of view.controls)assert.equal(overlap(r,ui),0,'rest tag and original Butter stay clear of controls');}assert.equal(overlap(tag,hero),0);await writeFile(out+'/'+mode+'-field-view.json',JSON.stringify(view,null,2));
  }
  await activate(p.locator('#journal'));await p.getByRole('tab',{name:'지도',exact:true}).click();const rest=p.locator('[data-rest="hutBed/13,7"]');
  if(before)assert.equal(await rest.count(),0);
  else{await activate(rest);assert.equal(await rest.getAttribute('aria-pressed'),'true');assert.match(await p.locator('#routeInk').innerText(),/목적지|바로 옆/);assert.ok(await p.evaluate(()=>window.restPaint.map.length>0));}
  await snap('map');assert.deepEqual(await raw(),earned,'map and destination selection do not heal or move');await activate(p.locator('#closeBook'));
  if(before){assert.deepEqual(errors,[]);console.log(mode+' frozen99 physical bed has no rest action/map stamp and leaves the injured save exact');continue;}
  const cap=Number(await p.locator('#hp').getAttribute('aria-valuemax'));assert.equal(cap,5);await p.evaluate(()=>{window.restPaint.field=[];});await inspect();
  const healed=await raw();assert.deepEqual(healed,{...earned,hp:cap},'only health changes in the entire persistent state');await p.waitForFunction(()=>window.restPaint.field.length>3,null,{timeout:1500});assert.equal(await p.locator('#speech').isVisible(),false,'rest is a field result, not an NPC speech bubble');await snap('recovered');
  await p.waitForFunction(()=>performance.now()-window.restPaint.field.at(-1).at>120,null,{timeout:4000});await p.evaluate(()=>{window.restPaint.field=[];});await inspect();assert.deepEqual(await raw(),healed);assert.equal(await p.evaluate(()=>window.restPaint.field.length),0,'full health cannot farm recovery feedback');
  await p.reload();await ready();assert.deepEqual(await raw(),healed);await snap('resumed');
  for(const face of ['right','right','right','up','up','up'])await step(face);const after=await snap('storeroom-return');assert.equal(after.scene,'netiStore');assert.deepEqual(after.p,{x:10,y:11});assert.equal(after.hp,cap);assert.deepEqual(after.owned,earned.owned);assert.deepEqual(after.purse,earned.purse);assert.deepEqual(after.rig,earned.rig);assert.deepEqual(after.latches,earned.latches);
  await p.reload();await ready();assert.deepEqual(await raw(),after);assert.deepEqual(errors,[]);console.log(mode+' real injured bed approach → read-only map → E rest/whole save → no full-HP farming → reload → actual storeroom door/reload passed');
 }catch(e){await snap('failure');throw e;}finally{await writeFile(out+'/'+mode+'-stages.json',JSON.stringify({checkpoint:process.env.CHECKPOINT_FILE,before,stages,errors},null,2));await ctx.close();}
}}finally{await browser.close();}
