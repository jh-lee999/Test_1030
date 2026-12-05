import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {observeSentry,sentryReport} from './worldtree-sentry-observer.mjs';

// One whole earned field save per isolated context; actual UI inputs follow.
// Source-aware targeting and painted-frame observation are not blind play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned upper-road save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'works');assert.deepEqual(earned.p,{x:14,y:5});assert.ok(!earned.cleared.includes('yard-drone'));
const before=!!process.env.BEFORE,base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-fieldview151/native';
const modes={keys:[960,640,false],touch:[412,785,true],small:[360,640,true],landscape:[785,412,true],reduced:[568,320,true]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||Object.keys(modes).join(',')).split(',')){
 const [width,height,touch]=modes[mode],context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await context.addInitScript({content:'('+observeSentry.toString()+')({droneOnly:true});'});
 await context.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('field-drone-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('field-drone-earned','yes');}},{key,earned});
 const page=await context.newPage(),cdp=await context.newCDPSession(page),errors=[],stages=[];page.on('pageerror',e=>errors.push(e.message));
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
 async function step(face){
  const previous=await raw(),[dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[face];
  if(touch)await activate('[data-face='+face+']');else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await page.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:previous.p.x+dx,y:previous.p.y+dy},{timeout:5000});await ready();
 }
 async function snap(name){const save=await raw();await page.screenshot({path:out+'/'+mode+'-'+name+'.png'});stages.push({name,save});return save;}
 const overlap=(a,b)=>a.left<b.right-.3&&a.right>b.left+.3&&a.top<b.bottom-.3&&a.bottom>b.top+.3;
 function report(frames){
  const result=sentryReport(frames);result.targetIssues=[];
  for(const f of frames.filter(f=>!f.book))for(const r of f.targets){
   if(r.left<-.3||r.top<-.3||r.right>f.width+.3||r.bottom>f.height+.3||f.controls.some(c=>overlap(r,c)))result.targetIssues.push({at:f.at,rect:r});
  }
  return result;
 }
 try{
  await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'fieldview151')+'&book=map');await ready();assert.deepEqual(await raw(),earned);
  await activate('#closeBook');await page.evaluate(()=>{sentryPaint.trace=[];sentryPaint.phase='aim';});
  await page.waitForFunction(()=>sentryPaint.trace.some(f=>!f.book&&f.targets.some(t=>t.locked)),null,{timeout:8000});
  const aimed=(await page.evaluate(()=>sentryPaint.trace)).filter(f=>!f.book&&f.targets.some(t=>t.locked)),aim=report(aimed);assert.ok(aim.frames>0);
  if(before&&mode==='reduced')assert.ok(aim.issues.some(i=>i.role==='boss'&&i.control),'the firing field drone is actually behind the touch controls');
  if(!before){assert.deepEqual(aim.issues,[]);assert.deepEqual(aim.targetIssues,[]);}
  const atAim=await snap('locked-aim');assert.deepEqual(atAim,earned);
  await activate('#journal');const paused=await raw(),frame=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(120);assert.deepEqual(await raw(),paused);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),frame);
  await activate('#closeBook');await page.evaluate(()=>{sentryPaint.trace=[];sentryPaint.phase='approach';});
  // Leave the actual locked mark, approach along the upper edge, then face
  // the living body. Holding only Z cannot walk past it after the kill.
  for(const face of ['right','right','right','down'])await step(face);
  if(touch)await activate('[data-face=down]');else await page.keyboard.press('ArrowDown');
  let held=false;
  try{
   if(touch){const r=await page.locator('#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:151,x:r.x+r.width/2,y:r.y+r.height/2}]});}
   else await page.keyboard.down('KeyZ');held=true;
   await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).cleared.includes('yard-drone'),key,{timeout:7000});
  }finally{if(held){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up('KeyZ');}}
  await step('down');const final=await snap('staff-reward');assert.equal(final.purse.gold,earned.purse.gold+2);assert.equal(final.hp,earned.hp);assert.deepEqual(final.p,{x:17,y:7});
  const combat=report(await page.evaluate(()=>sentryPaint.trace));assert.ok(combat.frames>0);
  if(!before){assert.deepEqual(combat.issues,[]);assert.deepEqual(combat.targetIssues,[]);}
  await page.waitForTimeout(550);await snap('returned-to-exploration');await activate('#journal');const kept=await raw();await page.reload();await ready();assert.deepEqual(await raw(),kept);assert.deepEqual(errors,[]);
  const record={mode,before,sourceAware:true,blindHuman:false,aim,combat,stages,final,errors};results.push(record);await writeFile(out+'/'+mode+'.json',JSON.stringify(record,null,2));
  console.log(mode+' '+(before?'baseline observed':'original-alpha actors and actual reticles clear controls')+'; Staff kill, +2 gold, exact reload');
 }catch(error){await page.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw().catch(()=>null),frames:await page.evaluate(()=>sentryPaint.trace).catch(()=>[]),errors},null,2));throw error;}
 finally{await cdp.detach();await context.close();}
}await writeFile(out+'/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
