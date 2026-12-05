import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {observeSentry,sentryReport} from './worldtree-sentry-observer.mjs';

// Whole earned west-bank save, then native context actions in both directions.
// Observe only source alpha and painted camera transforms; never drive a model.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned FreightCut west-bank save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'freightCut');assert.deepEqual(earned.p,{x:10,y:5});assert.equal(earned.face,'right');assert.equal(earned.equipped,'staff');assert.ok(!earned.cleared.includes('canal-drone'));
const before=!!process.env.BEFORE,base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-handoff152/native';
const modes={keys:[960,640,false],touch:[412,785,true],small:[360,640,true],landscape:[785,412,true],reduced:[568,320,true]};
await mkdir(out,{recursive:true});
function movement(frames){
 const steps=[];
 for(let n=1;n<frames.length;n++){
  const a=frames[n-1],b=frames[n],ms=b.raf-a.raf;
  if(a.book||b.book||a.width!==b.width||a.height!==b.height||ms<=0||ms>=60||!a.camera||!b.camera)continue;
  const px=Math.hypot(b.camera.x-a.camera.x,b.camera.y-a.camera.y);
  steps.push({at:b.at,ms,px,per60Hz:px*1000/(60*ms),tileBefore:a.camera.tile,tileAfter:b.camera.tile});
 }
 return {samples:steps.length,maxStep:Math.max(0,...steps.map(s=>s.px)),maxPer60Hz:Math.max(0,...steps.map(s=>s.per60Hz)),large:steps.filter(s=>s.per60Hz>40)};
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||Object.keys(modes).join(',')).split(',')){
 const [width,height,touch]=modes[mode],context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await context.addInitScript({content:'('+observeSentry.toString()+')({droneOnly:true,frameTime:true});'});
 await context.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('bank-drone-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('bank-drone-earned','yes');}},{key,earned});
 const page=await context.newPage(),cdp=await context.newCDPSession(page),errors=[],stages=[];page.on('pageerror',e=>errors.push(e.message));
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000});
 async function activate(selector){
  if(!touch)return page.locator(selector).click();
  const r=await page.locator(selector).boundingBox();assert.ok(r,'visible native touch control '+selector);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:152,x:r.x+r.width/2,y:r.y+r.height/2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function arm(name){await page.evaluate(name=>{sentryPaint.trace=[];sentryPaint.phase=name;sentryPaint.since=performance.now();},name);}
 async function cross(name,x){
  assert.match(await page.locator('#inspect').innerText(),/건너기/);
  if(touch)await activate('#inspect');else await page.keyboard.press('KeyE');
  await page.waitForFunction(({key,x})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===5;},{key,x},{timeout:5000});
  // Capture the landing before the cue, then pause immediately at the cue.
  // Image encoding and report I/O must not turn into standing on a locked shot.
  await page.screenshot({path:out+'/'+mode+'-'+name+'.png'});
  if(name==='outbound')await page.waitForFunction(()=>sentryPaint.trace.some(f=>f.at>=sentryPaint.since&&!f.book&&f.targets.some(t=>t.locked)),null,{timeout:7000});
  else await page.waitForTimeout(300);
  await activate('#journal');
  const save=await raw();assert.equal(save.hp,earned.hp);assert.deepEqual(save.purse,earned.purse);assert.deepEqual(save.owned,earned.owned);assert.equal(save.equipped,'bow');
  const frames=await page.evaluate(()=>sentryPaint.trace.filter(f=>f.at>=sentryPaint.since)),camera=movement(frames),paint=sentryReport(frames);
  assert.ok(camera.samples>=8);assert.ok(paint.frames>0);assert.deepEqual(paint.issues,[],'both whole actors stay clear while the view changes');
  if(!before)assert.ok(camera.maxPer60Hz<40,'continuous camera handoff: '+camera.maxPer60Hz);
  await writeFile(out+'/'+mode+'-'+name+'-frames.json',JSON.stringify(frames));stages.push({name,save,camera,paint});
  const frozen=await raw(),canvas=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(100);assert.deepEqual(await raw(),frozen);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),canvas);
 }
 try{
  await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'handoff152')+'&book=map');await ready();assert.deepEqual(await raw(),earned);await activate('#closeBook');await page.waitForTimeout(100);
  await arm('outbound');await cross('outbound',14);
  await activate('#closeBook');await arm('homebound');
  if(touch)await activate('[data-face=left]');else await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(()=>document.getElementById('inspect').innerText.includes('건너기'));
  await cross('homebound',10);
  if(before&&mode==='reduced')assert.ok(stages.some(s=>s.camera.maxPer60Hz>80),'the original mode change has a visible one-frame jump');
  const final=await raw();await page.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
  const result={mode,before,sourceAware:true,blindHuman:false,physicalDeviceFPS:false,stages,final,wholeReloadExact:true,errors};results.push(result);await writeFile(out+'/'+mode+'.json',JSON.stringify(result,null,2));
  console.log(mode+' '+(before?'baseline':'continuous')+' crossings; max pixels per equivalent60Hz frame '+stages.map(s=>s.camera.maxPer60Hz.toFixed(1)).join('/')+'; exact save/reload');
 }catch(error){await page.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw().catch(()=>null),frames:await page.evaluate(()=>sentryPaint.trace).catch(()=>[]),errors},null,2));throw error;}
 finally{await cdp.detach();await context.close();}
}await writeFile(out+'/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
