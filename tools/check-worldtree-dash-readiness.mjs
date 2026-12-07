import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,progress} from '../worldtree-journey.js';
import {CAVES} from '../worldtree-cave.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-action182/readiness',base=process.env.BASE||'http://127.0.0.1:4178/',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const earned=JSON.parse(await readFile(new URL('../docs/worldtree-quickbow173-earned.json',import.meta.url),'utf8'));
const vehicle=progress(game({v:1,scene:'basaltRun',p:CAVES.basaltRun.start,face:'right',owned:['staff','bow','sword'],equipped:'sword',earth:{met:true},water:{spring:true}}));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const id of ['keys','touch','slab']){
 const touch=id!=='keys',seed=id==='slab'?vehicle:earned,ctx=await browser.newContext({viewport:touch?{width:360,height:640}:{width:960,height:640},isMobile:touch,hasTouch:touch}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await ctx.addInitScript(({key,seed})=>{
  if(!sessionStorage.getItem('dash182-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('dash182-once','once');}
  window.dashWatch={live:null,events:[],seen:{},queued:[],dashProps:[]};const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==='field'&&dashWatch.live?.dash&&image instanceof HTMLImageElement&&image.src.includes('/treasures.png')&&(a[0]===133||a[0]===67))dashWatch.dashProps.push({kind:a[0]===133?'sword':'bow',clock:dashWatch.live.clock});return draw.call(this,image,...a);};
 },{key,seed});
 await p.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function tick(','function observed_tick(');
  source+=`\nexport function tick(...args){const result=observed_tick(...args),s=args[0],w=window.dashWatch;w.live={clock:s.clock,p:{...s.p},moving:!!s.motion,dash:!!s.motion?.dash,dashReady:s.dashReady,glide:!!s.glide,equipped:s.equipped,buffer:s.buffer?{...s.buffer}:null};if(s.buffer?.dash)w.queued.push({...s.buffer,at:s.clock});for(const e of s.events){const id=e.type+':'+e.t;if(!w.seen[id]){w.seen[id]=true;w.events.push({...e});}}return result;}\n`;await route.fulfill({response,body:source});
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const dash=async()=>{if(touch)await p.locator('#thumbDash').tap();else await p.keyboard.press('KeyV');};
 const step=async face=>{if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(200);};
 try{
  await p.goto(base+'worldtree.html?v=action182&book=notes');await ready();await p.locator('#book').waitFor();assert.deepEqual(await raw(),seed);await p.locator('#closeBook').click();
  let denied=null,wall=null;
  if(id==='slab'){
   await dash();await p.waitForFunction(()=>dashWatch.live?.glide);const active=await p.evaluate(()=>dashWatch.live);await dash();await p.waitForFunction(()=>dashWatch.live&&!dashWatch.live.glide&&dashWatch.live.p.x===15);
   assert.equal(active.equipped,'sword');assert.equal((await raw()).equipped,'sword');assert.deepEqual((await raw()).p,{x:15,y:11});
  }else{
   await step('left');await dash();await p.waitForFunction(()=>dashWatch.live?.p.x===10&&!dashWatch.live.moving);
   await dash();await p.locator('#fieldNotice').waitFor({state:'visible'});denied=await p.locator('#fieldNotice').innerText();assert.match(denied,/돌진 준비 중/);assert.deepEqual((await raw()).p,{x:10,y:5});
   await p.screenshot({path:out+'/'+id+'-cooldown.png'});
   await p.waitForFunction(()=>dashWatch.live.clock>=dashWatch.live.dashReady);await step('right');await dash();
   await p.waitForFunction(()=>dashWatch.live?.p.x===15&&!dashWatch.live.moving);
   // A single real directional step overlaps the end of cooldown. Observe the
   // clock only; do not write it or a position into the running game.
   if(touch)await p.locator('[data-face=left]').tap();else await p.keyboard.press('ArrowLeft');
   await p.waitForFunction(()=>{const s=dashWatch.live;return s&&s.dashReady-s.clock<=.115&&s.dashReady-s.clock>0;},null,{timeout:4000});await dash();
   await p.waitForFunction(()=>dashWatch.events.filter(e=>e.type==='dash').length===3&&dashWatch.live?.p.x===10&&!dashWatch.live.moving,null,{timeout:4000});
   assert.equal((await raw()).equipped,'sword');assert.equal((await raw()).previous,'bow');assert.ok((await p.evaluate(()=>dashWatch.queued)).length,'late native press retained once');
   await p.waitForFunction(()=>dashWatch.live.clock>=dashWatch.live.dashReady);
   if(touch)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');await dash();
   await p.waitForFunction(()=>dashWatch.live?.p.x===7&&!dashWatch.live.moving);
   const props=await p.evaluate(()=>dashWatch.dashProps);assert.ok(props.some(e=>e.kind==='bow'));assert.ok(props.every(e=>e.kind!=='sword'),'a recent Sword cast cannot override the independent gun-dash animation');
   await step('up');for(let n=0;n<11;n++)await step('right');await dash();await p.locator('#fieldNotice').waitFor({state:'visible'});wall=await p.locator('#fieldNotice').innerText();assert.match(wall,/막혀/);assert.deepEqual((await raw()).p,{x:18,y:4});
   assert.equal((await p.evaluate(()=>dashWatch.events)).filter(e=>e.type==='dash').length,4);await p.screenshot({path:out+'/'+id+'-wall.png'});
  }
  await p.locator('#journal').click();await p.locator('#book').waitFor();const final=await raw(),clock=await p.evaluate(()=>dashWatch.live.clock);await p.waitForTimeout(160);assert.equal(await p.evaluate(()=>dashWatch.live.clock),clock);
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await p.locator('#journal').click();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
  assert.equal(final.hp,seed.hp);assert.deepEqual(final.purse,seed.purse);assert.deepEqual(final.owned,seed.owned);
  const r={id,kind:id==='slab'?'authored vehicle fixture, not earned progress':'one whole earned hearth checkpoint; source-aware native input',liveGameplayWrites:false,denied,wall,final,wholeReload:true,errors};results.push(r);await writeFile(out+'/'+id+'.json',JSON.stringify(r,null,2));console.log(id+': readiness, input, selected treasure, pause and whole reload passed');
 }catch(error){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(error),save:await raw(),trace:await p.evaluate(()=>dashWatch),errors},null,2));throw error;}
 finally{await ctx.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({contexts:results.length,results},null,2));
