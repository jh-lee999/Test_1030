import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {observeOreHopper,hopperReport} from './worldtree-hopper-observer.mjs';
// Whole earned dock save once, native directions/E/START. Source-aware read-only
// Canvas bucket/ore observations decide when to act, never a live model or clock.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a complete normally earned pre-freight dock save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-freight111/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE,hopperAudit=process.env.HOPPER_AUDIT||'';
assert.equal(earned.scene,'cache');assert.equal(earned.rig.freight,false);assert.equal(earned.rig.track,'receiving');await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),context=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',...(process.env.RECORD_VIDEO==='1'&&mode==='small'?{recordVideo:{dir:out+'/video',size:{width:568,height:320}}}:{})}),page=await context.newPage(),errors=[],reviews=[],hopperReadings=[];page.on('pageerror',e=>errors.push(e.message));
 if(hopperAudit)await context.addInitScript({content:'('+observeOreHopper.toString()+')();'});
 await context.addInitScript(({earned,key})=>{
  if(!sessionStorage.getItem('freight111-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('freight111-seeded','yes');}
  const P=CanvasRenderingContext2D.prototype,draw=P.drawImage,fill=P.fill,rect=P.fillRect,begin=P.beginPath,move=P.moveTo,line=P.lineTo,paths=new WeakMap();let base;
  window.freightPaint={cart:null,hopperAt:0,case:null,particles:[],peak:null,pending:false};
  const local=(c,x,y)=>{const m=c.getTransform();return {x:(m.a*x+m.c*y+m.e-base.e)/base.a,y:(m.b*x+m.d*y+m.f-base.f)/base.d};};
  const capture=c=>{const v=window.freightPaint;if(v.peak||v.pending)return;v.pending=true;queueMicrotask(()=>{v.peak=c.canvas.toDataURL('image/png');v.pending=false;});};
  const particle=(c,p,kind)=>{
   const r=c.canvas.getBoundingClientRect(),d=c.canvas.width/r.width,q={kind,at:performance.now(),x:p.x,y:p.y,sx:(base.a*p.x+base.c*p.y+base.e)/d+r.left,sy:(base.b*p.x+base.d*p.y+base.f)/d+r.top};
   window.freightPaint.particles.push(q);queueMicrotask(()=>{
    q.visible=q.sx>=r.left&&q.sx<=r.right&&q.sy>=r.top&&q.sy<=r.bottom;
    q.covered=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice,#speech')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden').some(e=>{const b=e.getBoundingClientRect();return b.width&&q.sx>=b.left&&q.sx<=b.right&&q.sy>=b.top&&q.sy<=b.bottom;});
   });if(kind==='dust'||p.y>7.9*32)capture(c);
  };
  P.drawImage=function(src,...a){const result=draw.call(this,src,...a);if(this.canvas.id!=='field')return result;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2)base=this.getTransform();
   if(base&&src instanceof HTMLImageElement&&src.src.includes('journey-foundry')&&a.length===8&&a[0]===0&&a[1]===96){
    const p=local(this,0,0);window.freightPaint.cart={x:p.x/32-.5-9/32,y:p.y/32-.5-5/32,at:performance.now()};
   }return result;
  };
  P.beginPath=function(...a){if(this.canvas.id==='field')paths.set(this,[]);return begin.apply(this,a);};
  P.moveTo=function(...a){if(this.canvas.id==='field')paths.get(this)?.push(a);return move.apply(this,a);};
  P.lineTo=function(...a){if(this.canvas.id==='field')paths.get(this)?.push(a);return line.apply(this,a);};
  P.fill=function(...a){const result=fill.apply(this,a),v=window.freightPaint,path=paths.get(this);
   if(this.canvas.id==='field'&&base&&this.fillStyle==='#d7b78a'&&path?.length===4){
    const p=local(this,path[0][0],path[0][1]);if(p.x>15.8*32&&p.x<17.2*32&&p.y>3*32&&p.y<4.7*32)v.hopperAt=performance.now();
    if(v.case&&Math.abs(p.x-8.5*32)<30&&p.y>7.1*32&&p.y<8.8*32)particle(this,p,'ore');
   }return result;
  };
  P.fillRect=function(x,y,w,h){const result=rect.apply(this,arguments),v=window.freightPaint;
   if(this.canvas.id==='field'&&base&&v.case&&this.fillStyle==='#aba18c'&&w<=4&&h<=3){const p=local(this,x,y);if(Math.abs(p.x-8.5*32)<30&&p.y>7.1*32&&p.y<8.8*32)particle(this,p,'dust');}
   return result;
  };
 },{earned,key});
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=l=>touch?l.tap():l.click(),act=()=>touch?tap(page.locator('#inspect')):page.keyboard.press('KeyE');
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await page.locator('[data-face='+face+']').tap();else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await page.waitForFunction(({key,from,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene!==from||s.p.x===x&&s.p.y===y;},{key,from:old.scene,x:old.p.x+(solid?0:dx),y:old.p.y+(solid?0:dy)},{timeout:3000});await page.waitForTimeout(solid?120:50);}
 async function go(x,y){const s=game(await raw()),m=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const p={x:at.x+dx,y:at.y+dy},id=p.x+','+p.y;if(seen.has(id)||blocked(s,p)||m.exits.some(e=>e.x===p.x&&e.y===p.y))continue;seen.add(id);q.push([p,[...route,f]]);}}assert.ok(path);for(const f of path)await step(f);}
 async function book(name,pattern){await tap(page.locator('#journal'));const text=await page.locator('#localSide').innerText();assert.match(text,pattern);await page.screenshot({path:out+'/'+mode+'-'+name+'.png'});reviews.push({name,text,save:await raw()});await tap(page.locator('#closeBook'));}
 async function dock(){await go(16,10);await step('right',true);}
 async function lever(){await go(13,10);await step('left',true);}
 async function atCart(x,y){await page.waitForFunction(({x,y})=>{const c=window.freightPaint.cart;return c&&Math.abs(c.x-x)<.11&&Math.abs(c.y-y)<.11&&performance.now()-c.at<100;},{x,y},{timeout:18000});}
 async function landed(name){await atCart(8,7);await page.waitForTimeout(150);await book(name,before?/광석을 실은 차/:name==='empty-miss'?/빈 광차|완충기/:/완충기|빈 광차/);}
 async function arm(name){await page.evaluate(name=>Object.assign(window.freightPaint,{case:name,particles:[],peak:null,pending:false}),name);}
 async function particles(name,kind){await page.waitForTimeout(330);const info=await page.evaluate(()=>({particles:window.freightPaint.particles,peak:window.freightPaint.peak}));if(before)assert.equal(info.particles.length,0);else{assert.ok(info.particles.some(p=>p.kind===kind),name+' real lost-payload/dust pixels');assert.ok(!info.particles.some(p=>p.kind!==kind),name+' no phantom ore in an empty truck');if(kind==='ore')assert.ok(info.particles.some(p=>p.y>7.9*32),name+' ore visibly leaves the bucket and drops into the shaft');assert.ok(info.particles.every(p=>p.visible&&!p.covered),name+' visible impact outside controls/notice');await writeFile(out+'/'+mode+'-'+name+'-field.png',Buffer.from(info.peak.split(',')[1],'base64'));}reviews.push({name,particles:info.particles});await page.evaluate(()=>window.freightPaint.case=null);}
 async function returned(){await atCart(17,10);await page.waitForTimeout(420);}
 async function ore(){await page.waitForFunction(()=>{const v=window.freightPaint;return v.cart&&Math.abs(v.cart.x-16)<.15&&Math.abs(v.cart.y-4)<.15&&performance.now()-v.hopperAt<90;},null,{timeout:18000});
  if(hopperAudit){
   const frames=await page.evaluate(()=>window.hopperPaint.frames),report=hopperReport(frames);assert.ok(report.samples>0,'observe the actual falling ore');hopperReadings.push(report);
   await page.screenshot({path:out+'/'+mode+'-hopper-'+hopperReadings.length+'.png'});
   await writeFile(out+'/'+mode+'-hopper-'+hopperReadings.length+'.json',JSON.stringify(report,null,2));
   await writeFile(out+'/'+mode+'-hopper-frames.json',JSON.stringify(frames));
   if(hopperAudit==='after')assert.deepEqual(report.issues,[],'the real hopper and ore source stay clear while loading');
  }
 }
 try{await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'freight111'));await ready();await page.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  // Wrong first throw: an empty truck returns, not a loaded truck.
  await arm('empty');await act();await book('outbound',before?/광석을 실은 차/:/빈 광차|광석통/);await lever();await landed('empty-miss');await particles('empty','dust');await returned();assert.equal((await raw()).purse.gold,earned.purse.gold);
  const retry=await raw();await page.reload();await ready();assert.deepEqual(await raw(),retry);
  // Reach the hopper, but deliberately leave the return throw pointing up.
  await act();assert.equal((await raw()).rig.track,'siding');await dock();await arm('loaded');await act();await lever();await ore();await book('loaded',/광석|하역장/);await landed('loaded-miss');await particles('loaded','ore');await returned();assert.equal((await raw()).purse.gold,earned.purse.gold);
  // Retry correctly, switching only after the real hopper drops its payload.
  await dock();await act();await lever();await ore();await act();assert.equal((await raw()).rig.track,'receiving');await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).rig.freight,key,{timeout:14000});
  const paid=await raw();assert.equal(paid.purse.gold,earned.purse.gold+3);assert.equal(paid.hp,earned.hp);assert.deepEqual(paid.owned,earned.owned);if(!before)await book('paid',/승강기/);
  await tap(page.locator('#journal'));const still=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(220);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),still);await page.reload();await ready();assert.deepEqual(await raw(),paid);
  await go(5,11);await step('up');await ready();assert.equal((await raw()).scene,'freightCut');await step('up');await ready();assert.equal((await raw()).scene,'cache');assert.equal((await raw()).purse.gold,earned.purse.gold+3);
  await dock();await act();assert.equal((await raw()).rig.freight,true);assert.equal((await raw()).purse.gold,earned.purse.gold+3);await tap(page.locator('#journal'));const saved=await raw();await page.reload();await ready();assert.deepEqual(await raw(),saved);assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({reviews,errors,hopperReadings},null,2));await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(saved,null,2));console.log(mode+': wrong empty throw → lost loaded throw → normal retry → fare/lift/return → pause/whole reload passed');
 }catch(e){await page.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({save:await raw(),reviews,errors,paint:await page.evaluate(()=>window.freightPaint)},null,2));throw e;}finally{await context.close();}
}}finally{await browser.close();}
