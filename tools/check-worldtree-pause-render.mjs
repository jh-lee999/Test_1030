import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Whole earned saves, real DOM input and read-only Canvas/rAF observation.
// CPU throttling is a diagnostic, not physical-device FPS or battery evidence.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-pause140/native',key='butter.elias-treasures.v1',before=process.env.BEFORE==='1',rate=Number(process.env.CPU_RATE||1);
assert.ok(process.env.GARDEN_CHECKPOINT&&process.env.WARDEN_CHECKPOINT,'Pass both whole actually earned checkpoints');
const seeds={garden:JSON.parse(await readFile(process.env.GARDEN_CHECKPOINT,'utf8')),warden:JSON.parse(await readFile(process.env.WARDEN_CHECKPOINT,'utf8'))};
assert.equal(seeds.garden.scene,'palaceGarden');assert.deepEqual(seeds.garden.p,{x:17,y:10});
assert.equal(seeds.warden.scene,'watchmere');assert.deepEqual(seeds.warden.p,{x:5,y:11});
await mkdir(out,{recursive:true});
function observe(){
 window.pauseProfile={on:false,frames:[],paints:0,heroes:0,weapons:0};const raf=window.requestAnimationFrame;
 window.requestAnimationFrame=cb=>raf.call(window,time=>{const t=performance.now();try{cb(time);}finally{if(window.pauseProfile.on&&cb.name==='loop')window.pauseProfile.frames.push(performance.now()-t);}});
 const draw=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
  const trace=window.pauseProfile;
  if(trace.on&&this.canvas.id==='field'){
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544)trace.paints++;
   if(src instanceof HTMLCanvasElement&&src.width===30&&src.height===54)trace.weapons++;
   if(src instanceof HTMLImageElement&&src.src.includes('butter-plush-64'))trace.heroes++;
  }return draw.call(this,src,...args);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(','))for(const room of ['garden','warden']){
 const phone=mode!=='keys',viewport=mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},seed=seeds[room];
 const ctx=await browser.newContext({viewport,hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(observe);await ctx.addInitScript(({key,seed})=>{if(!sessionStorage.getItem('pause-earned')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('pause-earned','yes');}},{key,seed});
 const p=await ctx.newPage(),errors=[],measurements=[],rotations=[];p.on('pageerror',e=>errors.push(e.message));const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=sel=>phone?p.locator(sel).tap():p.locator(sel).click();
 const start=()=>p.evaluate(()=>{window.pauseProfile={on:true,frames:[],paints:0,heroes:0,weapons:0};}),trace=()=>p.evaluate(()=>{window.pauseProfile.on=false;return window.pauseProfile;});
 async function measure(name){
  const state=await raw(),image=await p.locator('#field').evaluate(c=>c.toDataURL());await start();await p.waitForTimeout(1800);const t=await trace();
  assert.deepEqual(await raw(),state);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),image);assert.ok(t.frames.length>15);
  if(before&&name.startsWith('quick'))assert.ok(t.paints>15);else assert.equal(t.paints,0,name+' does not repaint a frozen field');
  const times=t.frames.sort((a,b)=>a-b),n=times.length;measurements.push({name,windowMs:1800,callbacks:n,paints:t.paints,medianMs:times[Math.floor(n*.5)],p95Ms:times[Math.floor(n*.95)],totalCallbackMs:times.reduce((s,v)=>s+v,0),wholeSaveExact:true,fieldPixelsExact:true});
  await p.screenshot({path:out+'/'+mode+'-'+room+'-'+name+'.png'});
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'pause140'));await ready();await p.waitForTimeout(180);await activate('#swap');await p.waitForTimeout(180);assert.ok(await p.locator('#quickGear').evaluate(e=>e.open));
  await measure('quick');const frozen=await raw();
  for(const size of [{width:viewport.height,height:viewport.width},viewport]){
   await start();await p.setViewportSize(size);await p.waitForTimeout(300);const t=await trace();assert.ok(t.paints>=1&&t.heroes>=1,'resize redraws the original hero even while paused');if(!before)assert.ok(t.paints<=3,'only resize redraws');assert.deepEqual(await raw(),frozen);rotations.push({size,paints:t.paints,heroes:t.heroes});
  }
  await p.screenshot({path:out+'/'+mode+'-'+room+'-rotated.png'});await measure('quick-after-rotation');
  await activate('#quickClose');await activate('#journal');await p.waitForTimeout(180);assert.ok(await p.locator('#book').evaluate(e=>e.open));await measure('start');await activate('#closeBook');
  await activate('#swap');const preEquip=await raw();assert.notEqual(preEquip.equipped,'staff');await activate('#quickChoices [data-relic="staff"]');await p.waitForFunction(()=>!document.getElementById('quickGear').open);
  assert.deepEqual(await raw(),{...preEquip,equipped:'staff',previous:preEquip.equipped,worn:false});
  await start();if(phone)await activate('[data-face="down"]');else await p.keyboard.press('ArrowDown');
  await p.waitForFunction(({key,seed})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===seed.p.x&&s.p.y===seed.p.y+1;},{key,seed});
  if(phone){const r=await p.locator('#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});}else await p.keyboard.down('KeyZ');
  await p.waitForTimeout(450);if(phone)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('KeyZ');const resumed=await trace();assert.ok(resumed.paints>0&&resumed.heroes>0&&resumed.weapons>0,'real walking and staff frames resume');
  await p.screenshot({path:out+'/'+mode+'-'+room+'-resumed.png'});await activate('#journal');const saved=await raw();await p.reload();await ready();assert.deepEqual(await raw(),saved);assert.deepEqual(errors,[]);
  const result={mode,room,rate,before,measurements,rotations,resumed:{paints:resumed.paints,heroes:resumed.heroes,weapons:resumed.weapons},final:saved,errors};results.push(result);await writeFile(out+'/'+mode+'-'+room+'.json',JSON.stringify(result,null,2));console.log(JSON.stringify({...result,final:undefined}));
 }catch(e){await p.screenshot({path:out+'/'+mode+'-'+room+'-failure.png'});await writeFile(out+'/'+mode+'-'+room+'-failure.json',JSON.stringify({error:String(e),save:await raw(),measurements,rotations,errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
