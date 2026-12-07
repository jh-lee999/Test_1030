import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-cart179/native',before=process.env.BEFORE==='1';
const key='butter.elias-treasures.v1';
const late=JSON.parse(await readFile(new URL('../docs/worldtree-cart179-earned.json',import.meta.url),'utf8'));
const early=JSON.parse(await readFile(new URL('../docs/worldtree-cart179-early.json',import.meta.url),'utf8'));
assert.equal(late.scene,'ashmarket');assert.deepEqual(late.p,{x:6,y:10});assert.equal(late.relief.at,3);assert.ok(!late.witch.ties.includes('west'));
assert.equal(early.scene,'stackroom');assert.deepEqual(early.p,{x:7,y:8});assert.equal(early.owned.length,3);assert.equal(early.relief.at,0);
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
const cases=[['keys',960,640,false],['small',360,640,true],['reduced',568,320,true]];
try{for(const [mode,width,height,touch] of cases)for(const stage of ['early','delivery']){
 const id=mode+'-'+stage;if(process.env.ONLY_CASES&&!process.env.ONLY_CASES.split(',').includes(id))continue;
 const seed=stage==='early'?early:late,video=process.env.RECORD_VIDEO==='1'&&id==='keys-delivery';
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',...(video?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})}),p=await ctx.newPage(),errors=[],views=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,seed})=>{if(!sessionStorage.getItem('cart-earned-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('cart-earned-once','yes');}window.cartTrace={events:[],paths:[],entries:[]};},{key,seed});
 await p.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch();let source=await response.text();const witch=source.match(/from ['"]([^'"]*worldtree-witch\.js[^'"]*)/)[1];
  source=source.replace('export function tick(','function observed_tick(');
  source+=`\nimport {ropeTarget as observed_ropeTarget} from '${witch}';const cartSeen=new WeakSet();
   export function tick(...a){const r=observed_tick(...a),s=a[0],t=window.cartTrace;if(t){const ring=observed_ropeTarget(s);t.live={clock:s.clock,scene:s.scene,p:{...s.p},face:s.face,moving:!!s.motion,tether:s.tether&&{...s.tether},ring:ring&&{id:ring.deck.id,aligned:ring.aligned},relief:{...s.relief},hp:s.hp};for(const e of s.events)if(!cartSeen.has(e)){cartSeen.add(e);t.events.push(structuredClone(e));}}return r;}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-itinerary.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function journalEntry(','function observed_journalEntry(');
  source+='\nexport function journalEntry(...a){const r=observed_journalEntry(...a);window.cartTrace.entries.push(structuredClone(r));return r;}\n';await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-atlas.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function pencilTo(','function observed_pencilTo(');
  source+='\nexport function pencilTo(...a){const r=observed_pencilTo(...a);const t=window.cartTrace;t.paths.push({scene:a[1],to:a[2]&&{...a[2]},path:r&&r.map(p=>({...p}))});if(t.paths.length>120)t.paths.shift();return r;}\n';await route.fulfill({response,body:source});
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const tap=async selector=>{const el=p.locator(selector);if(touch)await el.tap();else await el.click();};
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await tap('#journal');await p.locator('#book').waitFor();}
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await tap('#closeBook');}
 async function view(name){
  const state=await raw();await p.screenshot({path:out+'/'+id+'-'+name+'.png'});await writeFile(out+'/'+id+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(c=>c.toDataURL().split(',')[1]),'base64'));
  const data={name,state,ui:await p.evaluate(()=>({book:document.getElementById('book').open?document.getElementById('book').innerText:null,side:document.getElementById('sideMap').innerText,reward:document.getElementById('sideReward')?.innerText??null,route:document.getElementById('routeInk').innerText,inspect:document.getElementById('inspect').hidden?null:document.getElementById('inspect').innerText})),entry:await p.evaluate(()=>cartTrace.entries.at(-1))};views.push(data);return data;
 }
 async function notebook(name){
  await pause();await p.getByRole('tab',{name:'모험수첩',exact:true}).click();
  const side=await p.locator('#sideMap').innerText();if(!before){
   const reward=p.locator('#sideReward');assert.match(await reward.innerText(),/치명상 때 체력 2칸/);assert.ok(await reward.isVisible());await reward.scrollIntoViewIfNeeded();
   const bounds=await reward.evaluate(e=>{const a=e.getBoundingClientRect(),b=e.closest('[role=tabpanel]').getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,panel:{left:b.left,right:b.right,top:b.top,bottom:b.bottom},w:innerWidth,h:innerHeight};});
   assert.ok(bounds.left>=0&&bounds.right<=width&&bounds.top>=Math.max(0,bounds.panel.top)&&bounds.bottom<=Math.min(height,bounds.panel.bottom)+1,'reward remains readable in the scrolling notebook');
  }
  await view(name+'-note');const saved=await raw(),clock=await p.evaluate(()=>cartTrace.live.clock);await p.waitForTimeout(300);assert.deepEqual(await raw(),saved);assert.equal(await p.evaluate(()=>cartTrace.live.clock),clock);
  await tap('#sideMap');const v=await view(name+'-map'),entry=v.entry;
  const trace=await p.evaluate(()=>cartTrace.paths);const target=entry.side??entry.task,found=trace.findLast(x=>x.to?.title===target.title);
  assert.ok(found,'the pin uses the real pencil-route function');assert.ok(found.path?.length,'the shown target is reachable from this bank');
  v.path=found.path;return {v,side,target};
 }
 async function step(face,scene,x,y){
  await resume();if(touch)await tap('.pad [data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,scene,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===scene&&s.p.x===x&&s.p.y===y;},{key,scene,x,y},{timeout:4000});await ready();await p.waitForTimeout(190);
 }
 async function faceBlocked(face){
  if(touch)await tap('.pad [data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);
 }
 async function inspect(){if(touch)await tap('#inspect');else await p.keyboard.press('KeyE');}
 async function tie(id){
  await p.waitForFunction(id=>cartTrace.live?.ring?.id===id&&cartTrace.live.ring.aligned&&!cartTrace.live.moving,id,{timeout:9000});await inspect();await p.waitForFunction(id=>cartTrace.live?.tether?.id===id,id);
  if(!before){const caught=await notebook(id+'-caught');assert.match(caught.side,/황동 고리에 묶기/);}
  await resume();await p.waitForTimeout(400);await inspect();await p.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)).witch.ties.includes(id),{key,id});await p.waitForTimeout(100);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'facet178':'cart179'));await ready();await p.waitForFunction(()=>cartTrace.live);
  if(stage==='early'){
   for(const [face,x,y] of [['left',6,8],['left',5,8],['down',5,9],['down',5,10],['down',5,11],['left',4,11]])await step(face,'stackroom',x,y);
   await step('left','ashmarket',6,5);await p.waitForTimeout(300);const check=await notebook('deferred');
   if(!before){assert.match(check.side,/밧줄을 얻은 뒤/);assert.match(check.v.entry.task.title,/서가/);}else assert.match(check.side,/길 잇기/);
   assert.equal((await raw()).owned.length,3);assert.equal((await raw()).relief.at,3);
  }else{
   const check=await notebook('start');assert.deepEqual(check.v.path.at(-1),before?{x:6,y:10}:{x:7,y:8});
   if(!before)assert.match(check.side,/서쪽 다리/);
   await step('right','ashmarket',7,10);await step('up','ashmarket',7,9);await step('up','ashmarket',7,8);await faceBlocked('right');await tie('west');
   const second=await notebook('west-tied');if(!before){assert.match(second.side,/동쪽 다리/);assert.deepEqual({x:second.target.x,y:second.target.y},{x:14,y:10});}
   for(let x=8;x<=12;x++)await step('right','ashmarket',x,8);
   await step('down','ashmarket',12,9);await step('down','ashmarket',12,10);await step('right','ashmarket',13,10);await step('right','ashmarket',14,10);await faceBlocked('right');await tie('east');
   if(!before){const opened=await notebook('both-tied');assert.match(opened.side,/동쪽 약방/);assert.deepEqual(opened.v.path.at(-1),{x:19,y:7});}
   for(let x=15;x<=19;x++)await step('right','ashmarket',x,10);
   await step('up','ashmarket',19,9);await step('up','ashmarket',19,8);await step('up','dispensary',12,12);
   await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).relief.at===22,key,{timeout:7000});
   assert.equal((await raw()).relief.flask,undefined,'arrival never auto-awards the dose');
   for(let y=11;y>=7;y--)await step('up','dispensary',12,y);
   await step('right','dispensary',13,7);await faceBlocked('up');assert.match(await p.locator('#inspect').innerText(),/포셔/);await inspect();
   await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).relief.flask==='full',key);await pause();await view('claimed');
   assert.equal(await p.locator('#localSide').isHidden(),true);if(!before)assert.equal(await p.locator('#sideReward').isHidden(),true);
   const result=await raw();assert.equal(result.hp,seed.hp);assert.deepEqual(result.purse,seed.purse);assert.deepEqual(result.owned,seed.owned);assert.ok(result.root.home);
  }
  const final=await raw(),clock=await p.evaluate(()=>cartTrace.live.clock);await p.waitForTimeout(350);assert.equal(await p.evaluate(()=>cartTrace.live.clock),clock);assert.deepEqual(await raw(),final);
  await p.reload();await ready();await pause();assert.deepEqual(await raw(),final,'normal reload keeps the whole earned outcome');assert.deepEqual(errors,[]);
  const result={id,before,source:'one whole truly earned main173 or main370 checkpoint restored once into a new context; source-aware native replay',liveGameplayWrites:false,views,final,wholeReload:true,errors};
  records.push(result);await writeFile(out+'/'+id+'.json',JSON.stringify(result,null,2));console.log(id+': '+(before?'178':'179')+' normal inputs, '+(stage==='early'?'deferred errand':'actual reward')+', pause/whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),trace:await p.evaluate(()=>cartTrace),save:await raw(),errors},null,2));throw e;}
 finally{const file=video?await p.video().path():null;await ctx.close();if(file)await writeFile(out+'/video.json',JSON.stringify({file,source:'native replay of the earned main370 checkpoint'},null,2));}
}}
finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,cases:records.length,sourceAwareReplay:true,liveGameplayWrites:false,records:records.map(x=>({id:x.id,wholeReload:x.wholeReload,errors:x.errors}))},null,2));
