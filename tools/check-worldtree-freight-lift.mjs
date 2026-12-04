import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// One whole normally earned save, native input, and read-only paint observations.
// No live model, event, actor position or clock is changed by this controller.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole normally earned pre-freight dock save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'cache');assert.equal(earned.rig.freight,false);assert.ok(earned.owned.includes('bow'));
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-freight-lift',risingReload=!!process.env.RISING_RELOAD;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),context=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(({earned,key})=>{
  if(!sessionStorage.getItem('lift-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('lift-seeded','yes');}
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fill;let ground,current;
  window.liftPaint={watch:false,frames:[],hopperAt:0,mid:null,clear:null};
  proto.drawImage=function(src,...a){const result=draw.call(this,src,...a);if(this.canvas.id!=='field')return result;const v=window.liftPaint;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
    ground=this.getTransform();current=null;
    if(v.watch){current={at:performance.now(),save:JSON.parse(localStorage.getItem(key)),gate:null,hero:null};v.frames.push(current);
     const f=current;queueMicrotask(()=>{
      if(!f.save.rig.freight||f.save.scene!=='cache')return;
      if(f.gate&&!v.mid&&f.gate.y<277)v.mid=this.canvas.toDataURL('image/png');
      if(!f.gate&&!v.clear)v.clear=this.canvas.toDataURL('image/png');
     });
    }
   }
   if(ground&&src instanceof HTMLImageElement&&a.length===8){
    if(src.src.includes('journey-foundry')&&a[0]===96&&a[1]===0&&current)current.gate={y:a[5]};
    if(src.src.includes('butter-plush-64')&&current){const m=this.getTransform(),y=a[5]+a[7]*59/64;current.hero={feet:(m.b*(a[4]+a[6]/2)+m.d*y+m.f-ground.f)/ground.d};}
   }
   return result;
  };
  proto.fill=function(...a){const result=fill.apply(this,a);if(this.canvas.id==='field'&&this.fillStyle==='#d7b78a')window.liftPaint.hopperAt=performance.now();return result;};
 },{earned,key});
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=l=>touch?l.tap():l.click(),act=()=>touch?tap(page.locator('#inspect')):page.keyboard.press('KeyE');
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await page.locator('[data-face='+face+']').tap();else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await page.waitForFunction(({key,old,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene!==old.scene||s.p.x===x&&s.p.y===y;},{key,old,x:old.p.x+(solid?0:dx),y:old.p.y+(solid?0:dy)},{timeout:3000});await page.waitForTimeout(solid?110:50);}
 async function go(x,y){const s=game(await raw()),m=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const[p,route]of q){if(p.x===x&&p.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:p.x+dx,y:p.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||m.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);}}
  assert.ok(path);for(const f of path)await step(f);
 }
 const cdp=touch?await context.newCDPSession(page):null;
 async function hold(on){if(touch){const b=await page.locator('[data-face=up]').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:on?'touchStart':'touchEnd',touchPoints:on?[{x:b.x+b.width/2,y:b.y+b.height/2}]:[]});}else await page.keyboard[on?'down':'up']('ArrowUp');}
 try{
  await page.goto(base+'worldtree.html?v=clearance112');await ready();assert.deepEqual(await raw(),earned);
  // Set the outbound throw before pushing, then change the return after the
  // actual hopper paints ore. No test-suite load is added during this timed run.
  await go(13,10);await step('left',true);await act();await go(16,10);await step('right',true);await act();await go(13,10);await step('left',true);
  await page.waitForFunction(()=>performance.now()-window.liftPaint.hopperAt<90,null,{timeout:18000});await act();assert.equal((await raw()).rig.track,'receiving');
  await go(5,11);await page.evaluate(()=>window.liftPaint.watch=true);await hold(true);
  let beforeReload;
  if(risingReload){
   await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).rig.freight,key,{timeout:14000});await hold(false);await tap(page.locator('#journal'));
   beforeReload=await page.evaluate(()=>window.liftPaint);assert.ok(beforeReload.frames.at(-1).gate,'the actual paused picture still has rising bars');
   const saved=await raw(),still=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(180);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),still);
   await page.screenshot({path:out+'/'+mode+'-paused-rising.png'});await page.reload();await ready();assert.deepEqual(await raw(),saved);await page.evaluate(()=>window.liftPaint.watch=true);await hold(true);
  }
  await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).scene==='freightCut',key,{timeout:14000});await hold(false);await tap(page.locator('#journal'));
  const paint=await page.evaluate(()=>{window.liftPaint.watch=false;return window.liftPaint;}),paid=await raw();
  assert.equal(paid.purse.gold,earned.purse.gold+3);assert.equal(paid.hp,earned.hp);assert.deepEqual(paid.owned,earned.owned);
  const frames=(beforeReload??paint).frames,rising=frames.filter(f=>f.save.rig.freight&&f.gate);
  assert.ok(rising.length>1);assert.ok(rising.at(-1).gate.y<rising[0].gate.y,'the physically locked bars still rise');
  assert.ok(rising.every(f=>f.save.scene==='cache'&&f.save.p.x===5&&f.save.p.y===11&&f.hero&&f.hero.feet>379),'Butter stays in front of the bars');
  if(!risingReload){const cleared=frames.findIndex(f=>f.save.rig.freight&&!f.gate),outside=frames.findIndex(f=>f.save.scene==='freightCut');assert.ok(cleared>=0&&outside>cleared,'clear picture precedes the actual room transition');}
  for(const name of ['mid','clear'])if(paint[name]){await writeFile(out+'/'+mode+'-'+name+'.png',Buffer.from(paint[name].split(',')[1],'base64'));delete paint[name];}
  if(beforeReload){delete beforeReload.mid;delete beforeReload.clear;}
  await page.screenshot({path:out+'/'+mode+'-arrival.png'});await page.reload();await ready();assert.deepEqual(await raw(),paid);assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({risingReload,beforeReload,paint,errors},null,2));await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(paid,null,2));
  console.log(mode+': held direction waits outside rising bars, then '+(risingReload?'paused whole-save reload':'visible clearance')+' → real lift entry; fare once, possessions/HP/whole reload preserved');
 }catch(e){await page.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({save:await raw(),errors},null,2));throw e;}finally{await context.close();}
}}finally{await browser.close();}
