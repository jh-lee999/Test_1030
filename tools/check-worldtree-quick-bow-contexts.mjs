import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR,base=process.env.BASE||'http://127.0.0.1:4178/',combat=process.env.SCENARIO==='combat';
assert.ok(out);assert.ok(process.env.EARNED_SAVE);
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,combat?'hearth':'netiStore');await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [id,width,height,touch]of [['keys',960,640,false],['small',360,640,true]]){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id))continue;
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch});
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('quickbow-context173')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('quickbow-context173','yes');}
  const w=window.quickContextWatch={live:null,frames:[],events:[],seen:{},paint:null,marking:false,impact:null};
  const proto=CanvasRenderingContext2D.prototype,fill=proto.fill;
  proto.fill=function(...args){if(w.paint&&w.marking)w.paint.marks++;return fill.apply(this,args);};
 },{key,earned});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();
  const journey=source.match(/import \{position,[^\n]+ from '([^']+)'/)[1];
  source=source.replace('export function renderer(','function observed_renderer(');
  source+=`\nimport {canFinish as observedFinish} from './worldtree-finisher.js?v=finisher167';
import {canQuickBow as observedQuick} from '${journey}';
export function renderer(...args){const draw=observed_renderer(...args);return function(s,...rest){
 const w=window.quickContextWatch,e=s.foes.find(e=>e.id==='basalt'),f={clock:s.clock,p:{...s.p},face:s.face,hp:s.hp,equipped:s.equipped,marks:0,quick:observedQuick(s),finisher:!!s.finisher,target:e?{hp:e.hp,p:{...e.p},phase:e.phase,remaining:e.until-s.clock,hurtUntil:e.hurtUntil,finishable:observedFinish(s,e,'down')}:null};
 for(const event of s.events){const key=event.type+':'+event.t+':'+(event.id??'');if(!w.seen[key]){w.seen[key]=true;w.events.push({...event});}}
 w.paint=f;const result=draw(s,...rest);w.paint=null;w.live=f;w.frames.push(f);
 if(!w.impact&&s.finisher?.struck&&s.events.some(e=>e.type==='finishImpact'))w.impact=args[0].toDataURL().split(',')[1];return result;
};}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-finisher-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function finisherMark(','function observed_mark(');
  source+=`\nexport function finisherMark(...args){const w=window.quickContextWatch;w.marking=true;try{return observed_mark(...args);}finally{w.marking=false;}}\n`;
  await route.fulfill({response,body:source});
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function menu(open){if(touch)await p.locator(open?'#journal':'#closeBook').tap();else await p.keyboard.press(open?'Enter':'Escape');await p.locator('#book').waitFor({state:open?'visible':'hidden'});}
 async function step(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);}
 async function inspect(){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(330);}
 async function shortcut(){if(touch)await p.locator('#thumbDash').tap();else await p.keyboard.press('KeyV');}
 async function field(name){await writeFile(out+'/'+id+'-'+name+'.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));}
 try{
  await p.goto(base+'worldtree.html?v=quickbow173&book=notes');await ready();await p.locator('#book').waitFor();await menu(false);
  if(!combat){
   assert.equal(await p.locator('#thumbDash').evaluate(e=>e.hidden),true);const locked=await raw();await p.keyboard.press('KeyV');await p.waitForTimeout(100);assert.deepEqual(await raw(),locked);
   for(const face of ['up','up','up','right','right','right'])await step(face);await inspect();
   assert.ok((await raw()).owned.includes('bow'));assert.equal(await p.locator('#thumbDash').evaluate(e=>e.hidden),false);
   await p.waitForTimeout(130);const notice=await p.locator('#fieldNotice').innerText();assert.match(notice,touch?/질주 버튼 바로 질주/:/V 바로 질주/);
   assert.equal(await p.locator('#fieldNotice').getAttribute('data-fit'),'true','the acquired tool hint has a visible place outside actors and controls');
   await p.screenshot({path:out+'/'+id+'-unlocked-ui.png'});await menu(true);await field('unlocked');await menu(false);await shortcut();await p.waitForTimeout(650);await menu(true);
   const save=await raw();assert.deepEqual(save.p,{x:17,y:8});assert.equal(save.equipped,'bow');assert.equal(save.previous,'staff');assert.deepEqual(save.purse,earned.purse);assert.equal(save.lanternOn,earned.lanternOn);
   const watch=await p.evaluate(()=>quickContextWatch);assert.equal(watch.events.filter(e=>e.type==='dash').length,1);assert.equal(watch.events.filter(e=>e.type==='acquire'&&e.id==='bow').length,1);
   await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
   const r={id,scenario:'unlock',sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,notice,save,wholeReload:true,errors};records.push(r);await writeFile(out+'/'+id+'.json',JSON.stringify(r,null,2));console.log(id+': ownership lock, real Bow acquisition hint, one shortcut and whole reload passed');continue;
  }
  if(touch)await p.locator('#previousGear').tap();else await p.keyboard.press('Digit1');
  await step('down');await step('left');
  const attack=touch?await p.locator('#thumbAttack').boundingBox():null;
  const cdp=touch?await ctx.newCDPSession(p):null;
  if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:attack.x+attack.width/2,y:attack.y+attack.height/2,id:1}]});else await p.keyboard.down('KeyZ');
  try{await p.waitForFunction(()=>quickContextWatch.live?.target?.hp===1,null,{timeout:7000});}
  finally{if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('KeyZ');}
  await p.waitForFunction(()=>quickContextWatch.live?.marks===2&&quickContextWatch.live.quick,null,{timeout:2000});
  await menu(true);const marked=await p.evaluate(()=>quickContextWatch.live);assert.equal(marked.equipped,'staff');await field('staff-selected-finisher-mark');await menu(false);await shortcut();
  await p.waitForFunction(()=>quickContextWatch.impact!==null,null,{timeout:3000});await p.waitForTimeout(500);await step('left');await step('left');await menu(true);
  const watch=await p.evaluate(()=>quickContextWatch),save=await raw();
  assert.ok(save.cleared.includes('basalt'));assert.equal(save.purse.gold,earned.purse.gold+2);assert.ok(save.hp>0);assert.equal(save.equipped,'bow');assert.equal(save.previous,'staff');
  assert.equal(watch.events.filter(e=>e.type==='finishImpact'&&e.id==='basalt').length,1);assert.equal(watch.events.filter(e=>e.type==='foeDown'&&e.id==='basalt').length,1);
  await writeFile(out+'/'+id+'-actual-finisher.png',Buffer.from(watch.impact,'base64'));
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
  const r={id,scenario:'combat',sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,marked,events:watch.events,save,wholeReload:true,errors};records.push(r);await writeFile(out+'/'+id+'.json',JSON.stringify(r,null,2));console.log(id+': actual staff fight, ready mark on Staff, shortcut finisher, one reward and whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),save:await raw(),watch:await p.evaluate(()=>quickContextWatch),errors},null,2));throw e;}
 finally{await ctx.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({records},null,2));
