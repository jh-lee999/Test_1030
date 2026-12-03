import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
// Deliberate encounter fixtures. Only browser inputs advance the real game;
// observing actual Canvas draws does not replace the simulation or its clock.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-hunt71/encounters',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.__bearDraws=[];const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
   if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&/small-foes/.test(source.src)&&args.length===8){
    const cell=source.naturalWidth/12,row=Math.round(args[1]/cell);
    if(row>=16&&row<20){
     const record=window.__bearDraws;
     if(record.length<1600)record.push({x:(args[4]+args[6]/2)/32-.5,y:(args[5]+args[7]*67/80)/32-.85,frame:Math.round(args[0]/cell),face:row%4});
    }
   }
   return draw.call(this,source,...args);
  };
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const snap=name=>p.screenshot({path:out+'/'+tag+'-'+name+'.png'});
 async function fixture(y){
  await p.evaluate(({key,y})=>localStorage.setItem(key,JSON.stringify({v:1,scene:'southwall',p:{x:19,y},face:'up',owned:['staff']})),{key,y});
  await p.reload();await ready();
 }
 async function action(which){if(phone)await p.locator(which==='shot'?'#thumbRanged':'#thumbAttack').tap();else await p.keyboard.press(which==='shot'?'Space':'KeyZ');}
 try{
  await p.goto(base+'worldtree.html?v=provisions75');await ready();
  await fixture(12);const hp=Number(await p.locator('#hp').getAttribute('aria-valuenow'));await snap('distant');
  for(let n=0;n<3;n++){await action('shot');await p.waitForTimeout(910);}
  await p.waitForTimeout(2200);await snap('approach');
  const trace=await p.evaluate(()=>window.__bearDraws);
  assert.ok(trace.some(p=>p.y>=10.4),'the actually rendered bear leaves its short original patrol');
  assert.ok(Number(await p.locator('#hp').getAttribute('aria-valuenow'))<hp,'standing ranged input receives a real attack');
  assert.ok(!(await raw()).cleared.includes('apple-bear'),'three stationary shots no longer pick off the unchanged bear');
  assert.ok(trace.some(p=>[2,3,4].includes(p.frame)),'approach retains actual walking poses');
  await writeFile(out+'/'+tag+'-approach-trace.json',JSON.stringify(trace));
  await p.locator('#journal').click();const frame=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(500);
  assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frame);await p.locator('#closeBook').click();
  // A separate close-range fixture verifies the primary attack remains usable.
  await fixture(9);await p.waitForTimeout(830);
  for(let n=0;n<3;n++){await action('staff');await p.waitForTimeout(550);}
  assert.ok((await raw()).cleared.includes('apple-bear'));await snap('staff-counter');
  const earned=await raw();await p.reload();await ready();assert.deepEqual((await raw()).cleared,earned.cleared);
  assert.deepEqual((await raw()).purse,earned.purse);assert.deepEqual(errors,[]);
  console.log(tag+' encounter fixtures: actual approach/walk poses, three-shot pressure, native staff kill, pause and saved drops passed');
 }catch(e){await snap('failure');console.error(await raw(),errors);throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
