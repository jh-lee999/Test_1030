import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-impact143/audio';
const before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
const view=process.env.VIEW_MODE||'keys',views={keys:[960,640,false],touch:[412,785,true],small:[360,740,true],quiet:[568,320,true]};
assert.ok(views[view],'unknown viewport');const [width,height,touch]=views[view];
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const rows=[];
try{
 for(const mode of (process.env.CASES||'direct-sword,queued-sword,staff-then-sling').split(',')){
  // Authored combat fixtures, not earned campaign states or human playtests.
  const ranged=mode==='staff-then-sling',target=ranged?'yard':'crag-axe',cause=ranged?'staff':'sword';
  const landing=ranged?{x:10,y:8}:{x:11,y:8};
  const fixture={v:1,scene:ranged?'works':'highpass',p:ranged?landing:{x:mode==='queued-sword'?12:11,y:8},face:ranged?'up':'left',intro:3,
   owned:['staff','bow','sword'],equipped:'sword'};
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch}),p=await ctx.newPage(),errors=[];
  await p.emulateMedia({reducedMotion:view==='quiet'?'reduce':'no-preference'});
  p.on('pageerror',e=>errors.push(e.message));
  await ctx.addInitScript(({key,fixture})=>localStorage.setItem(key,JSON.stringify(fixture)),{key,fixture});
  await p.route('**/worldtree-journey.js*',async route=>{
   const response=await route.fetch();let source=await response.text();
   for(const name of ['tick','use']){
    const needle='export function '+name+'(';assert.ok(source.includes(needle));
    source=source.replace(needle,'function observed_'+name+'(');
   }
   source+=`\nconst seenFeedback=new WeakSet();
function readFeedback(s){window.__feedbackLive={clock:s.clock,motion:!!s.motion,p:{...s.p},buffer:!!s.buffer};window.__feedbackEvents??=[];for(const e of s.events){if(seenFeedback.has(e))continue;seenFeedback.add(e);if(['foeHit','foeDown','guardBlock'].includes(e.type))window.__feedbackEvents.push(structuredClone(e));}}
export function tick(...args){const result=observed_tick(...args);readFeedback(args[0]);return result;}
export function use(...args){const result=observed_use(...args);readFeedback(args[0]);return result;}\n`;
   await route.fulfill({response,body:source});
  });
  await p.route('**/worldtree-sound.js*',async route=>{
   const response=await route.fetch();let source=await response.text();
   source=source.replace('export function combatSound(','function observedCombatSound(');
   source+=`\nexport function combatSound(...args){window.__feedbackSounds??=[];window.__feedbackSounds.push(args[0]);return observedCombatSound(...args);}\n`;
   await route.fulfill({response,body:source});
  });
  await p.route('**/worldtree-journey-art.js*',async route=>{
   const response=await route.fetch();let source=await response.text();
   source=source.replace('export function renderer(','function observedRenderer(');
   source+=`\nexport function renderer(canvas,art){const paint=observedRenderer(canvas,art);return (...args)=>{const result=paint(...args),s=args[0];window.__feedbackFrames??={};for(const e of s.events){const age=s.clock-e.t;if(['foeHit','foeDown'].includes(e.type)&&age>=.07&&age<.14&&!window.__feedbackFrames[e.type])window.__feedbackFrames[e.type]={png:canvas.toDataURL(),age,event:structuredClone(e),view:result};}return result;};}\n`;
   await route.fulfill({response,body:source});
  });
  const tap=async selector=>touch?p.locator(selector).tap():p.locator(selector).click();
  const action=async sling=>touch?p.locator(sling?'#thumbRanged':'#thumbUse').tap():p.keyboard.press(sling?'Space':'KeyX');
  await p.goto(base+'worldtree.html?v=combat-feedback-diagnostic');
  await p.locator('main[aria-busy=false]').waitFor();await tap('#journal');await tap('#closeBook');
  if(mode==='queued-sword'){
   if(touch)await p.locator('[data-face="left"]').tap();else await p.keyboard.down('ArrowLeft');
   await p.waitForFunction(()=>window.__feedbackLive?.motion);if(!touch)await p.keyboard.up('ArrowLeft');
  }
  if(ranged){if(touch)await p.locator('#thumbAttack').tap();else await p.keyboard.press('KeyZ');}else await action(false);
  try{await p.waitForFunction(cause=>window.__feedbackEvents?.some(e=>e.type==='foeHit'&&e.cause===cause),cause,{timeout:4000});}
  catch(e){await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({errors,trace:await p.evaluate(()=>({live:window.__feedbackLive,events:window.__feedbackEvents,sounds:window.__feedbackSounds,save:localStorage.getItem('butter.elias-treasures.v1')}))},null,2));await p.screenshot({path:out+'/'+mode+'-failure.png'});throw e;}
  await p.waitForTimeout(70);
  const contact=await p.evaluate(()=>({events:window.__feedbackEvents,sounds:window.__feedbackSounds,live:window.__feedbackLive}));
  assert.equal(contact.events.filter(e=>e.type==='foeHit').length,1);
  assert.equal(contact.sounds.filter(s=>s==='hit').length,before&&mode==='queued-sword'?2:1,mode+' contact must have exactly one sound');
  assert.deepEqual(contact.live.p,landing);
  await p.waitForTimeout(450);
  await action(ranged);
  await p.waitForFunction(()=>window.__feedbackEvents?.some(e=>e.type==='foeDown'),null,{timeout:4000});
  await p.waitForFunction(()=>window.__feedbackFrames?.foeDown);
  const final=await p.evaluate(key=>({events:window.__feedbackEvents,sounds:window.__feedbackSounds,save:JSON.parse(localStorage.getItem(key))}),key);
  const down=final.events.find(e=>e.type==='foeDown');
  assert.equal(down.cause,ranged?'sling':'sword');
  assert.equal(final.sounds.filter(s=>s==='defeat').length,before?0:1,'last contact has one distinct defeat cue, including Sling');
  assert.equal(final.save.cleared.filter(id=>id===target).length,1);
  const frames=await p.evaluate(()=>window.__feedbackFrames);
  for(const [type,frame] of Object.entries(frames)){
   await writeFile(out+'/'+mode+'-'+type+'-field.png',Buffer.from(frame.png.split(',')[1],'base64'));delete frame.png;
  }
  assert.deepEqual(errors,[]);await p.screenshot({path:out+'/'+mode+'.png'});
  rows.push({mode,view,kind:'authored-native-input-fixture',contact,final,frames,errors});await ctx.close();
  await writeFile(out+'/results.json',JSON.stringify({before,complete:false,blindHuman:false,rows},null,2));
 }
 await writeFile(out+'/results.json',JSON.stringify({before,complete:true,blindHuman:false,rows},null,2));
 console.log(JSON.stringify({before,cases:rows.map(r=>({mode:r.mode,hitCues:r.contact.sounds.filter(s=>s==='hit').length,defeatCues:r.final.sounds.filter(s=>s==='defeat').length}))}));
}finally{await browser.close();}
