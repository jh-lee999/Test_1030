import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-finisher167/native';
const immediate=process.env.IMMEDIATE==='1',captureExpected=process.env.EXPECT_CAPTURE!=='0';
const pathApproach=process.env.PATH_APPROACH==='1';
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true]];
const faces={up:{x:10,y:8},down:{x:10,y:6},left:{x:11,y:7},right:{x:9,y:7}},key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [mode,width,height,touch]of modes)for(const face of Object.keys(faces)){
 const id=mode+'-'+face,video=process.env.RECORD_VIDEO==='1'&&id===(process.env.RECORD_CASE||'keys-right');
 if(process.env.ONLY_CASES&&!process.env.ONLY_CASES.split(',').includes(id))continue;
 if((process.env.SKIP_CASES||'').split(',').includes(id))continue;
 const fixture={v:1,scene:'works',p:faces[face],face,owned:['staff','bow'],equipped:'bow',intro:3};
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='quiet'?'reduce':'no-preference',...(video?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})});
 await ctx.addInitScript(({key,fixture})=>{if(!sessionStorage.getItem('finisher167-fixture')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('finisher167-fixture','yes');}},{key,fixture});
 await ctx.addInitScript(()=>{window.finishCheck={events:[],ticks:[],poses:[],frames:{},sounds:[]};});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function tick(','function observedTick(');
  source+=`\nconst recordedEvents=new WeakSet();
export function tick(...args){const r=observedTick(...args),s=args[0],v=window.finishCheck;
 if(!v)return r;v.live={clock:s.clock,hp:s.hp,p:{...s.p},finisher:s.finisher&&structuredClone(s.finisher),foes:s.foes.map(e=>({id:e.id,hp:e.hp,phase:e.phase,p:foePosition(e,s.clock),hurtAt:e.hurtAt,hurtUntil:e.hurtUntil}))};
 if(s.finisher&&!v.capture)v.capture=structuredClone(s.finisher);
 const wounded=s.foes.find(e=>e.id==='yard'&&e.hp===1);if(wounded&&v.firstHurtUntil===undefined)v.firstHurtUntil=wounded.hurtUntil;
 if(v.ticks.length<2000)v.ticks.push({clock:s.clock,wall:performance.now(),elapsed:args[1],active:!!s.finisher});
 for(const e of s.events)if(!recordedEvents.has(e)){recordedEvents.add(e);v.events.push(structuredClone(e));}return r;}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-finisher-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function drawFinisher(','function observedFinisher(');
  source+=`\nexport function drawFinisher(...args){const [c,s,art,p,x,y,options]=args,v=window.finishCheck;
 const pose=finisherPose(s.finisher,s.clock);if(v&&v.poses.length<1000)v.poses.push({clock:s.clock,face:s.finisher.face,quiet:options.quiet,p:{...p},...pose});return observedFinisher(...args);}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function renderer(','function observedRenderer(');
  source+=`\nexport function renderer(canvas,art){const draw=observedRenderer(canvas,art);let hadFinisher=false;return(...args)=>{
 const view=draw(...args),s=args[0],v=window.finishCheck;if(!v)return view;
 const f=s.finisher,age=f?s.clock-f.start:0;
 const hit=s.events.findLast(e=>e.type==='foeHit'&&e.cause==='staff');
 const stage=f?(f.struck?'impact':age>.045?'wind':null):hadFinisher?'land':hit&&s.clock-hit.t<.12?'hit':null;
 if(stage&&!v.frames[stage])v.frames[stage]={png:canvas.toDataURL(),clock:s.clock,view};hadFinisher=!!f;return view;};}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-sound.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function combatSound(','function observedSound(');
  source+=`\nexport function combatSound(...args){window.finishCheck?.sounds.push(args[0]);return observedSound(...args);}\n`;
  await route.fulfill({response,body:source});
 });
 const action=async(type)=>{if(touch)await p.locator(type==='attack'?'#thumbAttack':type==='dash'?'#thumbDash':'#thumbUse').tap();else await p.keyboard.press(type==='attack'?'KeyZ':type==='dash'?'KeyV':'KeyX');};
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'finisher167'));await p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  await p.locator('#journal').click();await p.locator('#book').waitFor();await p.locator('#closeBook').click();
  await action('attack');await p.waitForFunction(()=>finishCheck.live?.foes.find(e=>e.id==='yard')?.hp===1,null,{timeout:4000});
  if(pathApproach){
   assert.ok(face==='left'||face==='right');const away=face==='right'?'left':'right',names={left:'ArrowLeft',right:'ArrowRight'};
   const retreat=Number(process.env.RETREAT_STEPS||3);assert.ok(Number.isInteger(retreat)&&retreat>=2&&retreat<=4);
   for(const direction of [...Array(retreat).fill(away),face]){
    const next=await p.evaluate(direction=>({x:finishCheck.live.p.x+(direction==='right'?1:-1),y:finishCheck.live.p.y}),direction);
    if(touch)await p.locator('.pad [data-face="'+direction+'"]').tap();else await p.keyboard.press(names[direction]);
    await p.waitForFunction(next=>finishCheck.live.p.x===next.x&&finishCheck.live.p.y===next.y,next,{timeout:4000});
   }
   await p.evaluate(()=>{const v=finishCheck,target=v.live.foes.find(e=>e.id==='yard');v.pathApproach={from:{...v.live.p},target:{...target.p},distance:Math.hypot(target.p.x-v.live.p.x,target.p.y-v.live.p.y),clock:v.live.clock};});
   assert.ok(await p.evaluate(()=>finishCheck.pathApproach.distance>1.9),'the dash really starts beyond the adjacent target');
  }else await p.waitForTimeout(immediate?Number(process.env.LINK_DELAY_MS||90):540);
  await p.evaluate(()=>{finishCheck.linkRequest={clock:finishCheck.live.clock,protectedUntil:finishCheck.firstHurtUntil};});
  if(immediate)assert.ok(await p.evaluate(()=>finishCheck.linkRequest.clock<finishCheck.firstHurtUntil-.04),'the requested test dash is actually during hurt protection');
  await action(immediate||pathApproach?'dash':'use');
  if(process.env.PAUSE_WIND==='1'||process.env.RELOAD_WIND==='1'){
   assert.ok(immediate&&captureExpected);await p.waitForFunction(()=>finishCheck.live.finisher&&finishCheck.live.clock<finishCheck.firstHurtUntil,null,{timeout:4000});
   await p.locator('#journal').click();await p.locator('#book').waitFor();
   const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),clock=await p.evaluate(()=>finishCheck.live.clock),image=await p.locator('#field').evaluate(cv=>cv.toDataURL());
   assert.ok(await p.evaluate(()=>finishCheck.live.finisher&&!finishCheck.live.finisher.struck&&finishCheck.live.clock<finishCheck.firstHurtUntil),'START was reached during the protected preparation');
   await p.waitForTimeout(500);assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),saved);assert.equal(await p.evaluate(()=>finishCheck.live.clock),clock);assert.equal(await p.locator('#field').evaluate(cv=>cv.toDataURL()),image);
   await p.evaluate(clock=>{finishCheck.pausedPreparation={clock,wallWait:500};},clock);
   if(process.env.RELOAD_WIND==='1'){
    const preparation=await p.evaluate(()=>finishCheck);await p.reload();await p.locator('main[aria-busy=false]').waitFor({timeout:60000});await p.locator('#journal').click();await p.locator('#book').waitFor();
    assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),saved);assert.equal(await p.evaluate(()=>finishCheck.live.finisher),null);assert.equal(saved.cleared.includes('yard'),false);assert.deepEqual(errors,[]);
    const record={id,fixture,kind:'authored native-input fixture, not earned campaign',immediate,captureExpected,preparation,save:saved,reloadDuringPreparation:true,wholeReload:true,errors};records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': extended preparation paused and reloaded without a kill or reward');continue;
   }
   await p.locator('#closeBook').click();
  }
  if(!captureExpected){
   assert.ok(immediate);await p.waitForFunction(()=>finishCheck.live.clock>=finishCheck.firstHurtUntil+.25,null,{timeout:4000});
   await p.locator('#journal').click();await p.locator('#book').waitFor();
   const observed=await p.evaluate(key=>({save:JSON.parse(localStorage.getItem(key)),...finishCheck}),key);
   assert.equal(observed.events.some(e=>e.type==='finishWind'||e.type==='finishImpact'),false);assert.equal(observed.live.foes.find(e=>e.id==='yard').hp,1);assert.equal(observed.save.cleared.includes('yard'),false);
   const before=observed.save;await p.locator('#closeBook').click();await p.reload();await p.locator('main[aria-busy=false]').waitFor({timeout:60000});await p.locator('#journal').click();await p.locator('#book').waitFor();assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),before);assert.deepEqual(errors,[]);
   if(observed.frames.hit){await writeFile(out+'/'+id+'-hit-field.png',Buffer.from(observed.frames.hit.png.split(',')[1],'base64'));delete observed.frames.hit.png;}
   const record={id,fixture,kind:'authored native-input fixture, not earned campaign',immediate,captureExpected,observed,wholeReload:true,errors};records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': baseline immediate dash did not capture the protected1HP foe; whole reload passed');continue;
  }
  await p.waitForFunction(()=>finishCheck.events.some(e=>e.type==='finishImpact'),null,{timeout:4000});
  await p.waitForFunction(()=>!finishCheck.live.finisher&&finishCheck.frames.land,null,{timeout:4000});
  await p.locator('#journal').click();await p.locator('#book').waitFor();
  const observed=await p.evaluate(key=>({save:JSON.parse(localStorage.getItem(key)),...finishCheck}),key);
  assert.equal(observed.events.filter(e=>e.type==='finishWind').length,1);assert.equal(observed.events.filter(e=>e.type==='finishImpact').length,1);
  const down=observed.events.filter(e=>e.type==='foeDown'&&e.id==='yard');assert.equal(down.length,1);assert.equal(down[0].cause,'finisher');
  const wind=observed.events.find(e=>e.type==='finishWind'),impact=observed.events.find(e=>e.type==='finishImpact');
  if(immediate){assert.ok(wind.t<observed.firstHurtUntil);assert.ok(Math.abs(impact.t-Math.max(wind.t+.12,observed.firstHurtUntil))<1e-7,'real damage respects both the initial protection deadline and the minimum preparation');if(observed.capture.wind>.12+1e-8)assert.ok(observed.poses.some(p=>p.clock<observed.firstHurtUntil&&p.lift>8),'the extended waiting interval contains the actual preparation');}
  else assert.ok(Math.abs(impact.t-wind.t-.12)<1e-7);
  if(pathApproach){assert.notDeepEqual(observed.capture.home,observed.pathApproach.from,'the actual later dash segment captures the foe');assert.ok(wind.t>observed.pathApproach.clock+.03);}
  assert.equal(observed.save.hp,5);assert.deepEqual(observed.save.p,pathApproach?observed.capture.home:fixture.p);assert.deepEqual(observed.save.owned,fixture.owned);assert.equal(observed.save.equipped,'bow');
  assert.equal(observed.sounds.filter(s=>s==='finish').length,1);assert.ok(observed.poses.some(p=>p.lift>8));assert.ok(observed.poses.some(p=>p.recovery>.7));
  assert.ok(observed.ticks.some((t,i,a)=>i>0&&t.clock===a[i-1].clock&&t.wall>a[i-1].wall+3),'actual UI contact hold');
  for(const stage of ['hit','wind','impact','land']){
   assert.ok(observed.frames[stage],stage+' recorded after actual final field draw');await writeFile(out+'/'+id+'-'+stage+'-field.png',Buffer.from(observed.frames[stage].png.split(',')[1],'base64'));delete observed.frames[stage].png;
  }
  const before=observed.save;await p.locator('#closeBook').click();await p.reload();await p.locator('main[aria-busy=false]').waitFor({timeout:60000});await p.locator('#journal').click();await p.locator('#book').waitFor();
  assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),before,'whole save including one earned drop');assert.deepEqual(errors,[]);
  records.push({id,fixture,kind:'authored native-input fixture, not earned campaign',immediate,captureExpected,observed,wholeReload:true,errors});
  await p.screenshot({path:out+'/'+id+'.png'});await writeFile(out+'/'+id+'.json',JSON.stringify(records.at(-1),null,2));console.log(id+': real staff hit, dash capture, timed slam, recovery, single reward and whole reload passed');
 }catch(error){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(error),data:await p.evaluate(()=>finishCheck),errors},null,2));throw error;}
 finally{if(video){const file=await p.video().path();await ctx.close();await writeFile(out+'/video.json',JSON.stringify({file,kind:'native authored encounter recording'},null,2));}else await ctx.close();}
}}
finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({fixtureNotBlindHuman:true,liveGameplayWrites:false,onceSeededPerContext:true,cases:records.map(r=>({id:r.id,wholeReload:r.wholeReload,errors:r.errors}))},null,2));
