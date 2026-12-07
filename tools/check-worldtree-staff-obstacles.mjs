import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR,before=process.env.BEFORE==='1';
assert.ok(out);assert.ok(process.env.EARNED_SAVE);
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'southwall');assert.deepEqual(earned.p,{x:9,y:10});assert.equal(earned.face,'right');
assert.deepEqual(earned.owned,['staff']);assert.equal(earned.trails.orchardSpan,false);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const mode of (process.env.MODES||'keys,small,quiet').split(',')){
 const touch=mode!=='keys',width=touch?568:960,height=touch?320:640;
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='quiet'?'reduce':'no-preference',...(process.env.RECORD_VIDEO==='1'&&mode==='keys'?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})});
 // One complete, actually earned checkpoint per isolated comparison context.
 // All subsequent progress uses real controls; the original two runs stay live.
 await ctx.addInitScript(({earned,key})=>{
  if(!sessionStorage.getItem('staff185-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('staff185-earned','yes');}
  window.staffObstacleWatch={events:[],seen:{},frames:[],captures:{},sounds:[]};
 },{earned,key});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  assert.ok(source.includes('export function renderer('));source=source.replace('export function renderer(','function observed_renderer(');
  source+=`\nexport function renderer(...args){const draw=observed_renderer(...args);return function(s,...rest){
   const w=window.staffObstacleWatch;
   for(const e of s.events){const id=e.type+':'+e.t+':'+(e.id??'');if(!w.seen[id]){w.seen[id]=true;w.events.push({...e});}}
   const f={clock:s.clock,scene:s.scene,p:{...s.p},hp:s.hp,equipped:s.equipped,open:s.trails.orchardSpan,age:s.melee?s.clock-s.melee.start:null,hit:!!s.melee?.hit};
   const result=draw(s,...rest);if(w.frames.length<1200)w.frames.push(f);
   const phase=f.age===null?(f.open?'open':'ready'):f.age<.12?'wind':f.age<.25?'contact':'recover';
   if(!w.captures[phase])w.captures[phase]=args[0].toDataURL().split(',')[1];
   return result;
  };}\n`;
  await route.fulfill({response,body:source});
 });
 await page.route('**/worldtree-sound.js*',async route=>{
  const response=await route.fetch();let source=await response.text();assert.ok(source.includes('export function mineSound('));
  source=source.replace('export function mineSound(','function observed_mineSound(');
  source+='\nexport function mineSound(kind,...rest){window.staffObstacleWatch.sounds.push(kind);return observed_mineSound(kind,...rest);}\n';
  await route.fulfill({response,body:source});
 });
 const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function menu(open){if(touch)await page.locator(open?'#journal':'#closeBook').tap();else await page.keyboard.press(open?'Enter':'Escape');await page.locator('#book').waitFor({state:open?'visible':'hidden'});}
 async function right(){if(touch)await page.locator('[data-face=right]').tap();else await page.keyboard.press('ArrowRight');await page.waitForTimeout(235);}
 async function snap(name){await page.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-field.png',Buffer.from(await page.locator('#field').evaluate(c=>c.toDataURL().split(',')[1]),'base64'));return await raw();}
 try{
  await page.goto(base+'worldtree.html?v='+(process.env.VERSION||(before?'hopper184':'lesson185'))+'&book=notes');await ready();await page.locator('#book').waitFor();await page.bringToFront();assert.deepEqual(await raw(),earned);
  await snap('ready');await menu(false);
  if(touch)await page.locator('#thumbAttack').tap();else await page.keyboard.press('KeyZ');
  await page.waitForTimeout(265);await menu(true);const contact=await snap('staff-contact'),watch=await page.evaluate(()=>staffObstacleWatch);
  assert.equal(contact.trails.orchardSpan,!before);assert.deepEqual(contact.p,earned.p);assert.deepEqual(contact.owned,earned.owned);assert.equal(contact.equipped,earned.equipped);assert.deepEqual(contact.purse,earned.purse);
  const wind=watch.events.find(e=>e.type==='staffWind'),hit=watch.events.find(e=>e.type==='staffSwing');assert.ok(wind&&hit);assert.ok(Math.abs(hit.t-wind.t-.12)<1e-6);
  const breaks=watch.events.filter(e=>e.type==='breakBarrier');assert.equal(breaks.length,before?0:1);
  if(!before){assert.equal(breaks[0].cause,'staff');assert.ok(Math.abs(breaks[0].t-hit.t)<1e-6);assert.equal(hit.hit,true);assert.deepEqual(watch.sounds,['boards']);}
  for(const [phase,png]of Object.entries(watch.captures))await writeFile(out+'/'+mode+'-'+phase+'-field.png',Buffer.from(png,'base64'));
  // The old body push remains a valid alternative. Do not repair HP, timing,
  // flags or enemy states to make the two real routes produce an equal outcome.
  await menu(false);await page.waitForTimeout(200);if(before){await right();await page.waitForTimeout(220);}else await page.waitForTimeout(455);
  for(let i=0;i<4;i++)await right();await menu(true);const crossed=await snap('crossed');assert.equal(crossed.trails.orchardSpan,true);assert.deepEqual(crossed.p,{x:13,y:10});assert.equal(crossed.equipped,earned.equipped);assert.equal(crossed.purse.gold,earned.purse.gold);
  await page.reload();await ready();if(!await page.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),crossed,'whole normally saved state survives reload');
  const still=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(160);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),still,'START freezes the actual field');assert.deepEqual(errors,[]);
  delete watch.captures;
  const record={mode,before,input:touch?'native touch':'native keyboard',sourceAware:true,earnedCheckpoint:process.env.EARNED_SAVE,restoredWholeSaveOnce:true,liveGameplayWrites:false,contact,crossed,watch,wholeReloads:1,errors};
  records.push(record);await writeFile(out+'/'+mode+'.json',JSON.stringify(record,null,2));console.log(mode+': actual staff contact, legacy shoulder alternative, crossing and whole reload passed');
 }catch(error){await page.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),watch:await page.evaluate(()=>staffObstacleWatch),errors},null,2));throw error;}
 finally{const video=page.video()?await page.video().path():null;await ctx.close();if(video)await writeFile(out+'/'+mode+'-video.json',JSON.stringify({file:video,source:'whole actually earned checkpoint once, source-aware native input'},null,2));}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records},null,2));
