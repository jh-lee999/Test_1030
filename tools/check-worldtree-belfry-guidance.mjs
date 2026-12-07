import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-banks180/native-check',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
const seeds={};for(const name of ['north','south','returned'])seeds[name]=JSON.parse(await readFile(new URL('../docs/worldtree-banks180-'+name+'.json',import.meta.url),'utf8'));
assert.equal(seeds.north.scene,'belfry');assert.deepEqual(seeds.north.p,{x:12,y:4});assert.equal(seeds.north.owned.length,4);assert.ok(!seeds.north.witch.ties.includes('bell'));
assert.equal(seeds.south.scene,'witchCourt');assert.deepEqual(seeds.south.p,{x:14,y:5});assert.equal(seeds.south.owned.length,4);assert.ok(!seeds.south.witch.ties.includes('bell'));
assert.equal(seeds.returned.scene,'witchCourt');assert.deepEqual(seeds.returned.p,{x:15,y:6});assert.ok(seeds.returned.witch.ties.includes('bell'));
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [mode,width,height,touch] of [['keys',960,640,false],['small',360,640,true],['reduced',568,320,true]])for(const approach of ['north','south','returned']){
 const id=mode+'-'+approach;if(process.env.ONLY_CASES&&!process.env.ONLY_CASES.split(',').includes(id))continue;
 const seed=seeds[approach],video=process.env.RECORD_VIDEO==='1'&&id==='keys-north',ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',...(video?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})}),p=await ctx.newPage(),errors=[],views=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,seed})=>{if(!sessionStorage.getItem('belfry-earned-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('belfry-earned-once','yes');}window.belfryTrace={events:[],paths:[],entries:[]};},{key,seed});
 await p.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch();let source=await response.text();const witch=source.match(/from ['"]([^'"]*worldtree-witch\.js[^'"]*)/)[1];
  source=source.replace('export function tick(','function observed_tick(');
  source+=`\nimport {ropeTarget as observed_ropeTarget} from '${witch}';const belfrySeen=new WeakSet();
   export function tick(...a){const r=observed_tick(...a),s=a[0],t=window.belfryTrace;if(t){const ring=observed_ropeTarget(s);t.live={clock:s.clock,scene:s.scene,p:{...s.p},face:s.face,moving:!!s.motion,tether:s.tether&&{...s.tether},ring:ring&&{id:ring.deck.id,aligned:ring.aligned},hp:s.hp};for(const e of s.events)if(!belfrySeen.has(e)){belfrySeen.add(e);t.events.push(structuredClone(e));}}return r;}\n`;await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-itinerary.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function journalEntry(','function observed_journalEntry(');
  source+='\nexport function journalEntry(...a){const r=observed_journalEntry(...a);window.belfryTrace.entries.push(structuredClone(r));return r;}\n';await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-atlas.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function pencilTo(','function observed_pencilTo(');
  source+='\nexport function pencilTo(...a){const r=observed_pencilTo(...a),t=window.belfryTrace;t.paths.push({scene:a[1],to:a[2]&&{...a[2]},path:r&&r.map(p=>({...p}))});if(t.paths.length>120)t.paths.shift();return r;}\n';await route.fulfill({response,body:source});
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=async selector=>{if(touch)await p.locator(selector).tap();else await p.locator(selector).click();};
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await activate('#journal');await p.locator('#book').waitFor();}
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate('#closeBook');}
 async function view(name){
  const state=await raw();await p.screenshot({path:out+'/'+id+'-'+name+'.png'});await writeFile(out+'/'+id+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(c=>c.toDataURL().split(',')[1]),'base64'));
  const v={name,state,entry:await p.evaluate(()=>belfryTrace.entries.at(-1)),ui:await p.evaluate(()=>({speech:document.getElementById('speech').hidden?null:document.getElementById('speech').innerText,route:document.getElementById('routeInk').innerText,inspect:document.getElementById('inspect').hidden?null:document.getElementById('inspect').innerText,book:document.getElementById('book').open?document.getElementById('book').innerText:null}))};views.push(v);return v;
 }
 async function notebook(name){
  await pause();await p.getByRole('tab',{name:'모험수첩',exact:true}).click();await activate('#taskMap');const v=await view(name);
  const paths=await p.evaluate(()=>belfryTrace.paths);v.path=paths.findLast(x=>x.to?.title===v.entry.task.title)?.path??null;
  const saved=await raw(),clock=await p.evaluate(()=>belfryTrace.live.clock);await p.waitForTimeout(250);assert.deepEqual(await raw(),saved);assert.equal(await p.evaluate(()=>belfryTrace.live.clock),clock);return v;
 }
 async function step(face,scene,x,y){
  await resume();if(touch)await activate('.pad [data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,scene,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===scene&&s.p.x===x&&s.p.y===y;},{key,scene,x,y},{timeout:4000});await ready();await p.waitForTimeout(190);
 }
 async function aimUp(){if(touch)await activate('.pad [data-face=up]');else await p.keyboard.press('ArrowUp');await p.waitForTimeout(190);}
 async function interact(){if(touch)await activate('#inspect');else await p.keyboard.press('KeyE');}
 try{
  await p.goto(base+'worldtree.html?v='+(before?'cart179':'banks180'));await ready();await p.waitForFunction(()=>belfryTrace.live);
  if(approach==='south'){
   await step('down','witchCourt',14,6);for(let x=15;x<=17;x++)await step('right','witchCourt',x,6);
   await step('down','witchCourt',17,7);await step('down','witchCourt',17,8);for(let x=18;x<=20;x++)await step('right','witchCourt',x,8);await step('right','belfry',12,13);
  }
  if(approach!=='returned'){
   const start=await notebook('entrance');
   if(approach==='north'&&before){assert.equal(start.path,null);assert.deepEqual([start.entry.task.x,start.entry.task.y],[12,11]);assert.match(start.ui.route,/길이 끊겨/);}
   else {const target={x:12,y:approach==='north'?6:11};assert.deepEqual(start.path?.at(-1),target);assert.deepEqual({x:start.entry.task.x,y:start.entry.task.y},target);}
   await resume();await p.waitForFunction(()=>belfryTrace.live.ring?.id==='bell'&&belfryTrace.live.ring.aligned&&!belfryTrace.live.moving,null,{timeout:9000});await interact();await p.waitForFunction(()=>belfryTrace.live.tether?.id==='bell');
   const caught=await notebook('caught');assert.deepEqual(caught.path?.at(-1),{x:12,y:approach==='north'?6:11});
   const face=approach==='north'?'down':'up';for(const y of approach==='north'?[5,6]:[12,11])await step(face,'belfry',12,y);
   await interact();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).witch.ties.includes('bell'),key);
   const tied=await notebook('tied');assert.deepEqual(tied.path?.at(-1),{x:12,y:3});assert.equal(tied.state.relief.flask,undefined,'tying never awards an optional medicine dose');
   for(let y=approach==='north'?7:12;y<=13;y++)await step('down','belfry',12,y);await step('down','witchCourt',20,8);
   for(let x=19;x>=17;x--)await step('left','witchCourt',x,8);await step('up','witchCourt',17,7);await step('up','witchCourt',17,6);await step('left','witchCourt',16,6);await step('left','witchCourt',15,6);await aimUp();
  }
  await interact();await p.locator('#speech:not([hidden])').waitFor();const speech=await p.locator('#speech').innerText();
  assert.match(speech,before?/아직 못 건넌/:/걸어서 건널 수/);await view('belita');
  await pause();const final=await raw(),clock=await p.evaluate(()=>belfryTrace.live.clock);await p.waitForTimeout(300);assert.deepEqual(await raw(),final);assert.equal(await p.evaluate(()=>belfryTrace.live.clock),clock);
  assert.equal(final.hp,seed.hp);assert.deepEqual(final.purse,seed.purse);assert.deepEqual(final.owned,seed.owned);assert.ok(final.witch.ties.includes('bell'));
  if(approach==='returned')assert.deepEqual(final,seed,'postgame conversation is read-only');
  await p.reload();await ready();await pause();assert.deepEqual(await raw(),final,'whole final save reloads normally');assert.deepEqual(errors,[]);
  const result={id,before,source:'one whole earned checkpoint restored once into a new native context; known route and read-only state observation, not blind human play',liveGameplayWrites:false,views,final,speech,wholeReload:true,errors};records.push(result);await writeFile(out+'/'+id+'.json',JSON.stringify(result,null,2));console.log(id+': '+(before?'179':'180')+' actual catch/tie or returned conversation, pause and whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),trace:await p.evaluate(()=>belfryTrace),save:await raw(),errors},null,2));throw e;}
 finally{const file=video?await p.video().path():null;await ctx.close();if(file)await writeFile(out+'/video.json',JSON.stringify({file,source:'source-aware native replay of the earned four-treasure north arrival'},null,2));}
}}
finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,cases:records.length,sourceAware:true,liveGameplayWrites:false,normalReloads:records.length,records:records.map(x=>({id:x.id,wholeReload:x.wholeReload,errors:x.errors}))},null,2));
