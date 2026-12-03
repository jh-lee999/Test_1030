import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// Use actual earned provisions checkpoints. Only the standard gamepad provider
// is simulated; saved possessions, clock, physics and purchases are not patched.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-provisions75/pantry',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_DIR,'Run check-worldtree-provisions.mjs and pass its OUTPUT_DIR as CHECKPOINT_DIR');await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const phone of [false,true]){
 const tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,ignoreHTTPSErrors:true}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.__pad={active:false,index:0,id:'provisions-standard-input',mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  Object.defineProperty(navigator,'getGamepads',{value:()=>window.__pad.active?[window.__pad]:[]});
  window.__staffFrames=0;const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(source,...a){
   if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&/worldtree-plush\/butter/.test(source.src)&&a.length===8&&[3,4].includes(Math.round(a[0]/(source.naturalWidth/9))))window.__staffFrames++;
   return draw.call(this,source,...a);
  };
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const snap=name=>p.screenshot({path:out+'/'+tag+'-'+name+'.png'});
 async function open(){if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.locator('#pantry').waitFor();}
 async function layout(name){
  const boxes=await p.locator('#pantry').evaluate(d=>({w:innerWidth,h:innerHeight,items:[...d.querySelectorAll('[data-close],[data-buy]')].map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};})}));
  for(const b of boxes.items)assert.ok(b.x>=0&&b.y>=0&&b.right<=boxes.w&&b.bottom<=boxes.h&&b.width>=40&&b.height>=36,'visible purchase/close button '+name+' '+JSON.stringify(b));
  await snap(name);await writeFile(out+'/'+tag+'-'+name+'.json',JSON.stringify(boxes,null,2));
 }
 const button=async(index,down)=>{await p.evaluate(({index,down})=>{window.__pad.buttons[index]={pressed:down,value:Number(down)};},{index,down});await p.waitForTimeout(130);};
 try{
  const earned=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+tag+'-checkpoint.json','utf8'));
  assert.equal(earned.scene,'bakery');assert.ok(earned.purse.wrap&&earned.purse.spare);
  await p.goto(base+'worldtree.html?v=provisions75');await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();
  await open();const original=await raw(),field=await p.locator('#field').evaluate(c=>c.toDataURL());
  for(const code of ['KeyW','KeyH','KeyC','Digit1','Tab'])await p.keyboard.press(code);
  await p.waitForTimeout(450);assert.deepEqual(await raw(),original);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),field);assert.equal(await p.locator('#quickGear').isVisible(),false);assert.equal(await p.locator('#book').isVisible(),false);
  assert.ok(await p.locator('#pantry [data-buy=wrap]').isDisabled());assert.ok(await p.locator('#pantry [data-buy=bread]').isDisabled());await layout('offers');
  if(phone)for(const [width,height] of [[785,412],[568,320],[412,785]]){await p.setViewportSize({width,height});await layout(width+'x'+height);}
  await p.keyboard.press('Escape');await p.waitForTimeout(150);assert.equal(await p.locator('#pantry').isVisible(),false);assert.deepEqual((await raw()).purse,original.purse);
  await p.evaluate(()=>window.__pad.active=true);await p.waitForTimeout(1000);
  await button(1,true);assert.equal(await p.locator('#pantry').isVisible(),true);await button(1,false);
  await p.evaluate(()=>window.__staffFrames=0);await button(0,true);assert.equal(await p.locator('#pantry').isVisible(),false);await p.waitForTimeout(750);
  assert.equal(await p.evaluate(()=>window.__staffFrames),0,'holding confirm through closing cannot become a field attack');
  await button(0,false);await button(0,true);assert.ok(await p.evaluate(()=>window.__staffFrames)>0,'a fresh field press really swings the staff');await button(0,false);await p.waitForTimeout(600);
  await button(1,true);await button(1,false);assert.equal(await p.locator('#pantry').isVisible(),true);await button(9,true);await button(9,false);assert.equal(await p.locator('#pantry').isVisible(),false);assert.equal(await p.locator('#book').isVisible(),false);
  assert.deepEqual((await raw()).purse,original.purse);assert.deepEqual((await raw()).owned,original.owned);assert.deepEqual(errors,[]);await snap('returned');
  console.log(tag+' earned counter, paused field/keyboard focus, short landscape purchase controls, Escape/cancel, simulated standard gamepad and confirm release isolation passed');
 }catch(e){await snap('failure');console.error(errors,await raw());throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
