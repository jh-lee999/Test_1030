import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Actually earned saves, ordinary DOM inputs and an explicitly virtual gamepad.
// The optional shop route knows the source map; this is not unfamiliar-user play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-resume89/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass an earned witch10,9 staff save with a clear eastern road');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.equal(earned.scene,'witch');assert.deepEqual(earned.p,{x:10,y:9});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const touch=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(()=>{
  window.returnInputs=[];for(const kind of ['keydown','keyup','pointerdown','pointerup'])addEventListener(kind,e=>window.returnInputs.push({kind,code:e.code,face:e.target?.dataset?.face,at:performance.now()}),true);
  document.addEventListener('close',e=>window.returnInputs.push({kind:'close',id:e.target.id,at:performance.now()}),true);
  window.virtualPad={enabled:false,axes:[0,0],buttons:Array(17).fill(false)};
  Object.defineProperty(navigator,'getGamepads',{value:()=>{const p=window.virtualPad;return p.enabled?[{id:'resume-check virtual standard pad',index:0,connected:true,mapping:'standard',axes:p.axes,buttons:p.buttons.map(pressed=>({pressed,touched:pressed,value:pressed?1:0})),timestamp:performance.now()}]:[];}});
 });
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p),errors=[],cases=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function load(save){await p.evaluate(({key,save})=>localStorage.setItem(key,JSON.stringify(save)),{key,save});await p.reload();await ready();}
 async function point(face){const r=await p.locator('[data-face='+face+']').boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2,id:7};}
 async function start(face,at){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at]});else await p.keyboard.down('Arrow'+face[0].toUpperCase()+face.slice(1));}
 async function end(face){if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('Arrow'+face[0].toUpperCase()+face.slice(1));}
 async function travel(face,at){await start(face,at);await p.waitForTimeout(760);await end(face);await p.waitForTimeout(180);}
 async function record(name,before,face,min){const after=await raw(),[dx,dy]=dirs[face],steps=(after.p.x-before.p.x)*dx+(after.p.y-before.p.y)*dy;assert.ok(steps>=min,name+' held movement stopped after '+steps+' steps');assert.equal(after.scene,before.scene);assert.equal(after.hp,before.hp);assert.deepEqual(after.owned,before.owned);assert.deepEqual(after.purse,before.purse);const trace=await p.evaluate(()=>window.returnInputs);cases.push({name,before,after,steps,trace});await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function resetTrace(){await p.evaluate(()=>window.returnInputs=[]);}
 function clearRun(save){const s=game(save),runs=Object.entries(dirs).map(([face,[dx,dy]])=>{let cells=0;for(let n=1;n<=6;n++){const at={x:s.p.x+dx*n,y:s.p.y+dy*n};if(blocked(s,at)||SCENES[s.scene].exits.some(d=>d.x===at.x&&d.y===at.y))break;cells++;}return {face,cells};}).sort((a,b)=>b.cells-a.cells);assert.ok(runs[0].cells>=3,'real open corridor');return runs[0];}
 async function go(x,y){const s=game(await raw()),q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;for(const [at,route] of q){if(at.x===x&&at.y===y){path=route;break;}for(const [face,[dx,dy]] of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES[s.scene].exits.some(d=>d.x===n.x&&d.y===n.y))continue;seen.add(id);q.push([n,[...route,face]]);}}assert.ok(path);for(const face of path){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);}}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'resume89'));await ready();
  for(let i=0;i<6;i++){
   await load(earned);const at=touch?await point('right'):null;await activate(p.locator('#journal'));const still=await raw();await p.waitForTimeout(150);assert.deepEqual(await raw(),still);await resetTrace();await activate(p.locator('#closeBook'));if(i===5)await p.waitForTimeout(150);await travel('right',at);await record(i===5?'settled-control':'immediate-'+i,earned,'right',4);
  }
  // Keeping a pre-menu input physically held must not restore the old walk.
  await load(earned);const at=touch?await point('right'):null;await start('right',at);await p.waitForTimeout(280);await p.keyboard.press('Enter');const paused=await raw();await p.waitForTimeout(350);assert.deepEqual(await raw(),paused);await p.keyboard.press('Escape');await p.waitForTimeout(760);const finished=await raw();assert.ok(finished.p.x-paused.p.x>=0&&finished.p.x-paused.p.x<=1,'only an already started half-step can finish');assert.deepEqual(finished,{...paused,p:finished.p});await end('right');await travel('right',at);await record('old-hold-released',finished,'right',3);
  if(process.env.GEAR_CHECKPOINT){const save=JSON.parse(await readFile(process.env.GEAR_CHECKPOINT,'utf8'));await load(save);const {face,cells}=clearRun(save),at=touch?await point(face):null;await activate(p.locator('#swap'));await resetTrace();await activate(p.locator('#quickClose'));await travel(face,at);await record('quick-return',save,face,Math.min(4,cells));}
  if(process.env.SHOP_CHECKPOINT){
   const save=JSON.parse(await readFile(process.env.SHOP_CHECKPOINT,'utf8'));assert.equal(save.scene,'hub');await load(save);await go(8,6);if(touch)await p.locator('[data-face=up]').tap();else await p.keyboard.press('ArrowUp');await p.waitForTimeout(190);await ready();assert.equal((await raw()).scene,'bakery');await go(11,9);const before=await raw(),{face,cells}=clearRun(before),at=touch?await point(face):null;if(touch)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.locator('#pantry').waitFor({state:'visible'});await resetTrace();await activate(p.locator('#pantry [data-close]'));await travel(face,at);await record('shop-return',before,face,Math.min(4,cells));
  }
  // New game: the final actual opening button also has an asynchronous close.
  await p.evaluate(key=>localStorage.removeItem(key),key);await p.reload();await ready();await activate(p.locator('#advance'));await activate(p.locator('#advance'));const initial=await raw(),up=touch?await point('up'):null;await resetTrace();await activate(p.locator('#advance'));await travel('up',up);await record('opening-return',initial,'up',3);
  // Virtual hardware: B and a held stick cannot leak through menu closure.
  await load(earned);const setPad=(button,axis=0)=>p.evaluate(({button,axis})=>{window.virtualPad.enabled=true;window.virtualPad.buttons=Array(17).fill(false);if(button!==null)window.virtualPad.buttons[button]=true;window.virtualPad.axes=[axis,0];},{button,axis});
  await setPad(null);await p.waitForTimeout(950);await setPad(9);await p.locator('#book').waitFor({state:'visible'});await setPad(null);await p.waitForTimeout(180);await setPad(1,1);await p.locator('#book').waitFor({state:'hidden'});await p.waitForTimeout(760);assert.deepEqual(await raw(),earned,'held virtual close/stick stays neutral');await setPad(null);await p.waitForTimeout(180);await setPad(null,1);await p.waitForTimeout(760);await setPad(null);await p.waitForTimeout(180);await record('virtual-pad-release',earned,'right',4);
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-cases.json',JSON.stringify({input:process.env.CHECKPOINT_FILE,cases,errors},null,2));console.log(mode+' immediate/settled START, old held input, optional gear/shop, actual opening and virtual-pad release passed');
 }catch(error){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),errors,cases},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
