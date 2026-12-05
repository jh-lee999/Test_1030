import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
// Whole earned checkpoint; uninterrupted real DOM actions for the two uses.
// No model imports, synthetic progress, position writes or game-clock changes.
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned west Emberway checkpoint');
const data=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),seed=data.save??data;
assert.equal(seed.scene,'emberway');assert.deepEqual(seed.p,{x:6,y:8});assert.equal(seed.owned.length,6);assert.equal(seed.root.crossed,false);
const seedSha256=createHash('sha256').update(JSON.stringify(seed)).digest('hex');
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-bank141/native',base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const modes={keys:{width:960,height:640},small:{width:568,height:320},touch:{width:412,height:785},landscape:{width:785,height:412},reduced:{width:568,height:320}};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of (process.env.MODES||Object.keys(modes).join(',')).split(','))for(const scenario of ['cross','start','quick']){
 const phone=!['keys','small'].includes(mode),ctx=await browser.newContext({viewport:modes[mode],hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(({key,seed})=>{
  if(!sessionStorage.getItem('bank-earned')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('bank-earned','yes');}
  window.bankInputs=[];for(const type of ['keydown','pointerdown'])addEventListener(type,e=>window.bankInputs.push({type,code:e.code,id:e.target.id,time:performance.now()}),true);
 },{key,seed});
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=sel=>phone?p.locator(sel).tap():p.locator(sel).click();
 async function input(code,sel){if(phone)await tap(sel);else await p.keyboard.press(code);}
 async function firstDash(){
  if(!phone){await p.keyboard.down('ArrowRight');await p.waitForTimeout(20);await p.keyboard.press('KeyX');await p.keyboard.up('ArrowRight');return;}
  const boxes=await Promise.all(['[data-face="right"]','#thumbUse'].map(sel=>p.locator(sel).boundingBox())),points=boxes.map((r,i)=>({id:i+1,x:r.x+r.width/2,y:r.y+r.height/2}));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[points[0]]});await p.waitForTimeout(20);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await p.waitForTimeout(70);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 const label=mode+'-'+scenario;
 try{
  await p.goto(base+'worldtree.html?v=bank141-native');await ready();
  await tap('#swap');await tap('#quickChoices [data-relic="bow"]');
  await input('ArrowUp','[data-face="up"]');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).p.y===7,key);
  await firstDash();await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===10&&s.p.y===7;},key);
  const landing=await raw();assert.equal(landing.root.crossed,false);
  await p.waitForTimeout(80);await input('KeyX','#thumbUse');
  let attempt;
  if(scenario==='cross'){
   await p.waitForTimeout(500);attempt=await raw();
   assert.deepEqual(attempt.p,{x:before?10:14,y:7});assert.equal(attempt.root.crossed,!before);
   await p.screenshot({path:out+'/'+label+'-attempt.png'});
   if(before){await input('KeyE','#inspect');await p.waitForTimeout(400);}
   else await p.waitForTimeout(250);
   assert.deepEqual((await raw()).p,{x:14,y:7},'one tap does not chain an extra dash');
  }else{
   const open=scenario==='start'?'#journal':'#swap',dialog=scenario==='start'?'#book':'#quickGear';
   await tap(open);assert.ok(await p.locator(dialog).evaluate(e=>e.open));const frozen=await raw();
   await p.waitForTimeout(450);assert.deepEqual(await raw(),frozen);
   if(scenario==='start')await tap('#closeBook');else await tap('#quickChoices [data-relic="staff"]');
   await p.waitForTimeout(450);attempt=await raw();assert.deepEqual(attempt.p,{x:10,y:7});assert.equal(attempt.root.crossed,false,'opening a menu cancels the pending crossing');
   assert.equal(attempt.equipped,scenario==='quick'?'staff':'bow');
   await p.screenshot({path:out+'/'+label+'-cancelled.png'});
   await input('KeyE','#inspect');await p.waitForTimeout(400);assert.deepEqual((await raw()).p,{x:14,y:7},'a fresh context action still crosses normally');
  }
  const final=await raw();assert.equal(final.root.crossed,true);assert.deepEqual(final.owned,seed.owned);assert.deepEqual(final.purse,seed.purse,'no currency or supplies granted/consumed');
  await tap('#journal');await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
  const result={mode,scenario,before,seedSha256,landing,attempt,final,wholeReloadExact:true,inputs:await p.evaluate(()=>window.bankInputs),errors};results.push(result);
  await writeFile(out+'/'+label+'.json',JSON.stringify(result,null,2));console.log(JSON.stringify({mode,scenario,before,attempt:attempt.p,final:final.p,hp:final.hp,wholeReloadExact:true,errors}));
 }catch(error){await p.screenshot({path:out+'/'+label+'-failure.png'});await writeFile(out+'/'+label+'-failure.json',JSON.stringify({error:String(error),save:await raw(),errors},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
