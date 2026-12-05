import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Native doorway entry from one whole earned pending-clinic save per context.
// The tick wrapper only observes rendered world positions and cart reservations.
// An optional frozen source file reproduces the intermediate entry defect.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE);
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'dispensary');assert.deepEqual(earned.p,{x:12,y:12});assert.equal(earned.relief.at,20);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-delivery146/entry';
const key='butter.elias-treasures.v1',frozen=process.env.BASELINE_JOURNEY_FILE&&await readFile(process.env.BASELINE_JOURNEY_FILE,'utf8');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of (process.env.MODES||'keys,touch').split(',')){
 const touch=mode==='touch',context=await browser.newContext({viewport:touch?{width:412,height:785}:{width:960,height:640},hasTouch:touch,isMobile:touch});
 await context.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('entry-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('entry-earned','yes');}
 },{key,earned});
 const page=await context.newPage(),errors=[],record={mode,sourceAware:true,blindHuman:false,earned};page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/worldtree-journey.js*',async route=>{
  const response=await route.fetch(),source=frozen||await response.text();record.journeySHA256=createHash('sha256').update(source).digest('hex');
  assert.ok(source.includes('export function tick('));
  const observed=source.replace('export function tick(','function observedTick(')+`
   export function tick(...args){const result=observedTick(...args),s=args[0];window.deliveryEntry??=[];if(s.scene==='ashmarket'&&window.deliveryEntry.length<240){const cart=aidPosition(s),p=position(s);window.deliveryEntry.push({clock:s.clock,p:{...p},saved:{...s.p},cart,reserved:aidSolid(s,s.p),distance:cart?Math.hypot(cart.x-p.x,cart.y-p.y):null});}return result;}
  `;
  await route.fulfill({response,body:observed});
 });
 const activate=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 try{
  await page.goto(base+'worldtree.html?v=delivery146-entry&book=notes');await page.locator('main[aria-busy=false]').waitFor();await page.locator('#book[open]').waitFor();assert.deepEqual(await raw(),earned);
  await activate('#closeBook');await page.waitForTimeout(100);
  if(touch)await activate('[data-face=down]');else await page.keyboard.press('ArrowDown');
  await page.waitForFunction(()=>window.deliveryEntry?.length>0);
  await page.locator('main[aria-busy=false]').waitFor();
  if(frozen)await page.waitForFunction(()=>{const frame=window.deliveryEntry.at(-1);return frame.distance!==null&&frame.distance<.55;});
  await page.screenshot({path:out+'/'+mode+'-doorway.png'});await page.waitForTimeout(650);await activate('#journal');
  record.frames=await page.evaluate(()=>window.deliveryEntry);record.final=await raw();
  assert.equal(record.final.scene,'ashmarket');assert.equal(record.final.relief.at,22);
  if(frozen){assert.ok(record.frames.some(frame=>frame.reserved));assert.ok(record.frames.some(frame=>frame.distance!==null&&frame.distance<.55));}
  else{assert.ok(record.frames.every(frame=>!frame.reserved));assert.ok(record.frames.every(frame=>frame.distance===null||frame.distance>=.8));}
  assert.deepEqual(errors,[]);record.errors=errors;results.push(record);
  await writeFile(out+'/'+mode+'-result.json',JSON.stringify(record,null,2));
  console.log(mode+(frozen?' intermediate source: native doorway overlaps the moving cart':' corrected: native doorway stays clear while the cart completes delivery'));
 }catch(error){await page.screenshot({path:out+'/'+mode+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),record,save:await raw().catch(()=>null),errors},null,2));throw error;}
 finally{await context.close();}
}await writeFile(out+'/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
