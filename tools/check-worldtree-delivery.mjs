import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';

// Restore one whole, genuinely earned pending clinic visit per isolated browser.
// All progression after that uses normal inputs and real animation frames.
// The Canvas observer records original NPC draws; it never drives the model.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned clinic save with the cart still approaching');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'dispensary');assert.deepEqual(earned.p,{x:12,y:12});
assert.equal(earned.relief.at,20);assert.equal(earned.relief.u,0);
assert.ok(earned.witch.medicine&&['west','east'].every(id=>earned.witch.ties.includes(id)));
assert.equal(earned.relief.flask,undefined);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-delivery146/native';
const key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
const configurations={keys:[960,640],touch:[412,785],small:[360,740],landscape:[785,412],reduced:[568,320]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const results=[];
try{
 for(const mode of (process.env.MODES||'keys,touch,small,landscape,reduced').split(',')){
  assert.ok(configurations[mode]);const [width,height]=configurations[mode],touch=mode!=='keys';
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
  await context.addInitScript(({key,earned})=>{
   if(!sessionStorage.getItem('delivery146-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('delivery146-earned','yes');}
   window.deliveryPaint=[];const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
    if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('journey-npcs.webp')){
     window.deliveryPaint.push({source:source.src,decoded:source.complete&&source.naturalWidth>0,args});
     if(window.deliveryPaint.length>120)window.deliveryPaint.shift();
    }
    return original.call(this,source,...args);
   };
  },{key,earned});
  const page=await context.newPage(),errors=[],record={mode,before,sourceAware:true,blindHuman:false,earned};
  page.on('pageerror',error=>errors.push(error.message));
  const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:30000});
  const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const activate=selector=>touch?page.locator(selector).tap():page.locator(selector).click();
  const shot=name=>page.screenshot({path:out+'/'+mode+'-'+name+'.png'});
  async function step(face,solid=false){
   const was=await raw(),[dx,dy]=({up:[0,-1],right:[1,0]})[face];
   if(touch)await activate('[data-face='+face+']');else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
   await page.waitForTimeout(210);
   assert.deepEqual((await raw()).p,solid?was.p:{x:was.p.x+dx,y:was.p.y+dy});
  }
  try{
   // The existing notebook link opens START before the first simulation tick.
   await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'delivery146')+'&book=notes');
   await ready();await page.locator('#book[open]').waitFor();assert.deepEqual(await raw(),earned);
   await page.waitForTimeout(350);assert.deepEqual(await raw(),earned,'START cannot advance an offscreen delivery');await shot('00-pending');
   await activate('#closeBook');await page.waitForTimeout(1500);await shot('01-waiting');await activate('#journal');
   record.waited=await raw();record.paint=await page.evaluate(()=>window.deliveryPaint);
   if(before){
    assert.deepEqual(record.waited,earned,'the old cart is stuck outside while Butter waits inside');
    assert.ok(!record.paint.length);await page.reload();await ready();await activate('#journal');
    assert.deepEqual(await raw(),earned);record.reloaded=await raw();await shot('02-still-stalled');
   }else{
    assert.deepEqual(record.waited,{...earned,relief:{...earned.relief,at:22,u:0}},'arrival alone grants neither healing nor the carried reward');
    assert.ok(record.paint.length&&record.paint.every(frame=>frame.decoded),'the original arriving NPC is actually drawn from a decoded sheet');
    assert.match(await page.locator('#book').innerText(),/비상약 받기/);await shot('02-reward-ready');await activate('#closeBook');
    for(let n=0;n<5;n++)await step('up');await step('right');await step('up',true);
    assert.match(await page.locator('#inspect').innerText(),/비상약 받기/);await shot('03-before-gift');
    const atGift=await raw();if(touch)await activate('#inspect');else await page.keyboard.press('KeyE');await page.waitForTimeout(200);
    record.gift=await raw();assert.deepEqual(record.gift,{...atGift,relief:{...atGift.relief,flask:'full'}});
    assert.equal(await page.locator('#speech').isVisible(),false);assert.match(await page.locator('#fieldNotice').innerText(),/치명상 1회 방어/);
    await shot('04-earned-gift');await activate('#journal');await page.reload();await ready();await activate('#journal');
    record.reloaded=await raw();assert.deepEqual(record.reloaded,record.gift);await shot('05-gift-reloaded');
   }
   assert.deepEqual(errors,[]);record.errors=errors;results.push(record);
   await writeFile(out+'/'+mode+'-result.json',JSON.stringify(record,null,2));
   console.log(mode+(before?' old: clinic wait/reload leaves the earned cart stuck':' new: clinic wait → original NPC → deliberate gift → exact reload'));
  }catch(error){await shot('failure').catch(()=>{});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),record,save:await raw().catch(()=>null),errors},null,2));throw error;}
  finally{await context.close();}
 }
 if(process.env.ART_FAILURE&&!before){
  const context=await browser.newContext({viewport:{width:412,height:785},hasTouch:true,isMobile:true});
  await context.addInitScript(({key,earned})=>{
   if(!sessionStorage.getItem('delivery146-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('delivery146-earned','yes');}
  },{key,earned});
  const page=await context.newPage(),raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  try{
   await page.route('**/journey-npcs.webp*',route=>route.abort());
   await page.goto(base+'worldtree.html?v=delivery146-art-failure&book=notes');await page.locator('#retryArt').waitFor({state:'visible',timeout:30000});
   assert.equal(await page.locator('main').getAttribute('aria-busy'),'true');assert.deepEqual(await raw(),earned);
   await page.keyboard.press('ArrowUp');await page.keyboard.press('KeyE');assert.deepEqual(await raw(),earned);
   await page.screenshot({path:out+'/required-npc-blocked.png'});await page.unroute('**/journey-npcs.webp*');await page.locator('#retryArt').tap();
   await page.locator('main[aria-busy=false]').waitFor();await page.locator('#book[open]').waitFor();assert.deepEqual(await raw(),earned);
   await page.locator('#closeBook').tap();await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).relief.at===22,key,{timeout:5000});
   const arrived=await raw();assert.deepEqual(arrived,{...earned,relief:{...earned.relief,at:22,u:0}});
   await page.screenshot({path:out+'/required-npc-retried.png'});results.push({mode:'required-npc-failure',earned,arrived});
   console.log('required NPC failure: whole pending save held → retry → native delivery');
  }finally{await context.close();}
 }
 await writeFile(out+'/results.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
