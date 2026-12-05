import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';

// One whole, actually earned pre-dispatch save per isolated browser. Native
// inputs set the return route before loading. The tick wrapper only observes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned upper-turnout save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'cache');assert.deepEqual(earned.p,{x:12,y:11});
assert.equal(earned.rig.track,'siding');assert.equal(earned.rig.freight,false);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-turnout147/native';
const before=!!process.env.BEFORE,key='butter.elias-treasures.v1';
const configurations={keys:[960,640],touch:[412,785],small:[360,740],landscape:[785,412],reduced:[568,320]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of (process.env.MODES||'keys,touch,small,landscape,reduced').split(',')){
 assert.ok(configurations[mode]);const [width,height]=configurations[mode],touch=mode!=='keys';
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await context.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('return-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('return-earned','yes');}
 },{key,earned});
 const page=await context.newPage(),errors=[],record={mode,before,sourceAware:true,blindHuman:false,earned};page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch(),source=await response.text();assert.ok(source.includes('export function tick('));
  const body=source.replace('export function tick(','function observedTick(')+`
   export function tick(...args){const result=observedTick(...args),s=args[0];window.freightReturn={clock:s.clock,phase:s.cart?.phase,track:s.rig.track,message:s.message,freight:s.rig.freight};return result;}
  `;
  await route.fulfill({response,body});
 });
 const activate=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
 const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:30000});
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const observe=()=>page.evaluate(()=>window.freightReturn);
 const shot=name=>page.screenshot({path:out+'/'+mode+'-'+name+'.png'});
 async function step(face){
  const was=await raw(),dx=face==='right'?1:-1;
  if(touch)await activate('[data-face='+face+']');else await page.keyboard.press(face==='right'?'ArrowRight':'ArrowLeft');
  await page.waitForTimeout(220);assert.deepEqual((await raw()).p,{x:was.p.x+dx,y:was.p.y});
 }
 async function inspect(){if(touch)await activate('#inspect');else await page.keyboard.press('KeyE');}
 try{
  await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'turnout147')+'&book=notes');await ready();await page.locator('#book[open]').waitFor();assert.deepEqual(await raw(),earned);await activate('#closeBook');
  for(let n=0;n<5;n++)await step('right');await inspect();
  for(let n=0;n<5;n++)await step('left');
  await page.waitForFunction(()=>window.freightReturn?.phase==='collect',null,{timeout:5000});await inspect();
  assert.equal((await raw()).rig.track,'receiving');
  await page.waitForFunction(()=>window.freightReturn?.phase==='loading',null,{timeout:5000});record.loading=await observe();
  assert.equal(record.loading.track,'receiving');assert.match(await page.locator('#inspect').innerText(),/광석통 쪽/);
  record.loadingNotice=await page.locator('#fieldNotice').innerText();
  if(before)assert.match(record.loadingNotice,/돌릴 때/);
  else{assert.match(record.loadingNotice,/이어져/);assert.match(record.loadingNotice,/기다/);assert.doesNotMatch(record.loadingNotice,/돌릴 때|붙여야/);}
  await shot('01-already-correct-return');await activate('#journal');const paused=await raw(),clock=(await observe()).clock;
  await page.waitForTimeout(350);assert.deepEqual(await raw(),paused);assert.equal((await observe()).clock,clock);await activate('#closeBook');
  for(let n=0;n<5;n++)await step('right');await inspect();record.inspection=await observe();
  assert.ok(['loading','filled','delivery'].includes(record.inspection.phase));
  record.inspectNotice=await page.locator('#fieldNotice').innerText();
  if(before)assert.match(record.inspectNotice,/붙여야/);
  else{assert.match(record.inspectNotice,/기다|하역판/);assert.doesNotMatch(record.inspectNotice,/붙여야|돌릴 때/);}
  await shot('02-inspect-loaded-cart');await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).rig.freight,key,{timeout:8000});
  await activate('#journal');record.delivered=await raw();assert.equal(record.delivered.purse.gold,earned.purse.gold+3);
  assert.equal(record.delivered.hp,earned.hp);assert.deepEqual(record.delivered.owned,earned.owned);assert.deepEqual(record.delivered.root,earned.root);
  assert.deepEqual(record.delivered.purse,{...earned.purse,gold:earned.purse.gold+3});
  await activate('#closeBook');await inspect();await page.waitForTimeout(150);assert.deepEqual(await raw(),record.delivered,'repeat inspection cannot pay twice');
  await activate('#journal');await page.reload();await ready();await activate('#journal');record.reloaded=await raw();assert.deepEqual(record.reloaded,record.delivered);await shot('03-delivery-reloaded');
  assert.deepEqual(errors,[]);record.errors=errors;results.push(record);await writeFile(out+'/'+mode+'-result.json',JSON.stringify(record,null,2));
  console.log(mode+(before?' old: already correct turnout still receives switch instructions':' new: correct return says wait; loaded inspection agrees; same fare/save'));
 }catch(error){await shot('failure').catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),record,save:await raw().catch(()=>null),observed:await observe().catch(()=>null),errors},null,2));throw error;}
 finally{await context.close();}
}await writeFile(out+'/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
