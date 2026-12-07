import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-facet178/native',before=process.env.BEFORE==='1';
const key='butter.elias-treasures.v1',seed=JSON.parse(await readFile(new URL('../docs/worldtree-facet178-earned.json',import.meta.url),'utf8'));
assert.equal(seed.scene,'heartwell');assert.equal(seed.battleHp,1);assert.equal(seed.equipped,'rope');assert.ok(seed.root.bound);
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['reduced',568,320,true]];
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [mode,width,height,touch] of modes)for(const scenario of ['right','wrong',...(['keys','reduced'].includes(mode)?['queued']:[])]){
 const id=mode+'-'+scenario;if(process.env.ONLY_CASES&&!process.env.ONLY_CASES.split(',').includes(id))continue;
 const video=process.env.RECORD_VIDEO==='1'&&id==='keys-right',ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',...(video?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})});
 await ctx.addInitScript(({key,seed})=>{
  if(!sessionStorage.getItem('crown-earned-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('crown-earned-once','yes');}
  window.guardTrace={events:[],sounds:[],frames:{},calls:[]};
 },{key,seed});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  for(const name of ['tick','interact','use'])source=source.replace('export function '+name+'(','function observed_'+name+'(');
  source+=`\nconst guardSeen=new WeakSet();function guardRead(s){const v=window.guardTrace;if(!v)return;const b=s.uros;
   v.live={clock:s.clock,p:{...s.p},face:s.face,equipped:s.equipped,focus:s.focus,buffer:s.buffer&&structuredClone(s.buffer),motion:s.motion&&{start:s.motion.start,dash:!!s.motion.dash},phase:b?.phase,boss:b?.hp,shots:b?.shots.map(a=>({turned:a.turned,gone:!!a.gone})),defeated:s.root.defeated,hp:s.hp};
   for(const e of s.events)if(!guardSeen.has(e)){guardSeen.add(e);v.events.push(structuredClone(e));}}
   export function tick(...a){const r=observed_tick(...a);guardRead(a[0]);return r;}
   export function interact(...a){const r=observed_interact(...a);guardRead(a[0]);if(a[0].buffer?.item==='crown')window.guardTrace.queued=true;return r;}
   export function use(...a){const r=observed_use(...a);guardRead(a[0]);if(a[0].buffer?.item==='crown')window.guardTrace.queued=true;return r;}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-sound.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function glassSound(','function observedGlassSound(');
  source+=`\nexport function glassSound(...a){window.guardTrace?.sounds.push(a[0]);return observedGlassSound(...a);}\n`;await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function renderer(','function observedRenderer(');
  source+=`\nexport function renderer(canvas,art){const draw=observedRenderer(canvas,art);return(...a)=>{const r=draw(...a),s=a[0],v=window.guardTrace;
   const stage=s.root.defeated?'win':s.events.some(e=>e.type==='returnLight')?'return':s.focus?'ready':null;
   if(stage&&!v.frames[stage])v.frames[stage]={clock:s.clock,png:canvas.toDataURL()};return r;};}\n`;await route.fulfill({response,body:source});
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const action=async name=>{if(touch&&scenario!=='queued')await p.locator(name==='inspect'?'#inspect':'#thumbUse').tap();else await p.keyboard.press(name==='inspect'?'KeyE':'KeyX');};
 const pause=async()=>{await p.locator('#journal').click();await p.locator('#book').waitFor();};
 try{
  await p.goto(base+'worldtree.html?v='+(before?'grip177':'facet178'));await ready();await p.waitForFunction(()=>guardTrace.live?.phase==='aim');
  const offered=await p.locator('#inspect').innerText();assert.equal(await p.locator('#inspect').isVisible(),!before);
  if(!before)assert.match(offered,/왕관으로 금빛 탄환 받기/);
  await p.screenshot({path:out+'/'+id+'-tell.png'});
  await writeFile(out+'/'+id+'-tell-field.png',Buffer.from(await p.locator('#field').evaluate(c=>c.toDataURL().split(',')[1]),'base64'));
  if(scenario==='queued'){
   await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>guardTrace.live.motion&&!guardTrace.live.motion.dash);await p.waitForTimeout(15);
   if(before){await p.keyboard.press('Digit6');await action('use');}else await action('inspect');
   assert.ok(await p.evaluate(()=>guardTrace.queued),'the real movement queued a crown use');await p.keyboard.up('ArrowRight');
  }else if(before){
   if(touch){await p.locator('#swap').tap();await p.locator('#quickChoices [data-relic="crown"]').tap();}else await p.keyboard.press('Digit6');
   await action('use');
  }else await action('inspect');
  await p.waitForFunction(()=>guardTrace.live.focus);
  const at=await raw();if(scenario!=='queued'&&scenario!=='wrong'){
   const prior={...at.p};if(touch)await p.locator('.pad [data-face="right"]').tap();else await p.keyboard.press('ArrowRight');assert.deepEqual((await raw()).p,prior,'aiming does not auto-move');
  }
  if(scenario==='wrong')assert.equal((await raw()).face,'down','the shortcut never auto-aims');
  if(!touch||scenario==='queued')await action('inspect');
  else assert.equal(await p.locator('#inspect').isHidden(),true,'the touch shortcut disappears once the guard is raised');
  assert.ok(await p.evaluate(()=>guardTrace.live.focus),'repeating E cannot lower the guard');
  if(scenario==='wrong'){
   await p.waitForFunction(()=>guardTrace.events.some(e=>e.type==='returnLight'));
   await p.waitForFunction(()=>guardTrace.live.shots?.length===0&&guardTrace.live.phase!=='aim');assert.equal((await raw()).battleHp,1);assert.equal((await raw()).root.defeated,false);
  }else{await p.waitForFunction(()=>guardTrace.live.defeated,null,{timeout:7000});assert.ok((await raw()).root.defeated);}
  await pause();const data=await p.evaluate(()=>guardTrace),save=await raw();
  assert.equal(save.hp,seed.hp);assert.deepEqual(save.purse,seed.purse);assert.deepEqual(save.owned,seed.owned);assert.equal(save.equipped,'crown');assert.equal(save.previous,'rope');
  assert.equal(data.events.filter(e=>e.type==='returnLight').length,1);
  assert.equal(data.sounds.filter(e=>e==='facet').length,before&&scenario==='queued'?0:1,'the ready stance sounds once, including a queued landing');
  const frozen=await p.locator('#field').evaluate(c=>c.toDataURL()),clock=data.live.clock;await p.waitForTimeout(350);
  assert.equal(await p.evaluate(()=>guardTrace.live.clock),clock);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frozen);assert.deepEqual(await raw(),save);
  for(const [stage,frame] of Object.entries(data.frames)){await writeFile(out+'/'+id+'-'+stage+'-field.png',Buffer.from(frame.png.split(',')[1],'base64'));delete frame.png;}
  await p.reload();await ready();await pause();assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
  const result={id,before,source:'one whole genuinely earned main355 save restored once into a new context; source-aware replay, not blind human play',liveGameplayWrites:false,queued:!!data.queued,offered,save,facetSounds:data.sounds.filter(e=>e==='facet').length,events:data.events.map(({type,t})=>({type,t})),wholeReload:true,errors};
  records.push(result);await writeFile(out+'/'+id+'.json',JSON.stringify(result,null,2));console.log(id+': '+(before?'manual equip+X':'context E')+', '+(scenario==='wrong'?'wrong bearing misses':'one real golden return defeats')+', pause/whole reload passed');
 }catch(error){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(error),trace:await p.evaluate(()=>guardTrace),errors},null,2));throw error;}
 finally{const file=video?await p.video().path():null;await ctx.close();if(file)await writeFile(out+'/video.json',JSON.stringify({file,source:'native replay of one whole earned save'},null,2));}
}}
finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,cases:records.length,sourceAwareReplay:true,liveGameplayWrites:false,records:records.map(x=>({id:x.id,wholeReload:x.wholeReload,facetSounds:x.facetSounds,errors:x.errors}))},null,2));
