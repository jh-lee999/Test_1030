import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.EARNED_PRESS);assert.ok(process.env.OUTPUT_DIR);
const earned=JSON.parse(await readFile(process.env.EARNED_PRESS,'utf8')),
 out=process.env.OUTPUT_DIR,base=process.env.BASE||'http://127.0.0.1:4178/',
 version=process.env.VERSION||'follow175',key='butter.elias-treasures.v1';
assert.equal(earned.scene,'letterpress');assert.deepEqual(earned.p,{x:4,y:8});assert.equal(earned.archive.print,false);
await mkdir(out,{recursive:true});
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true],['narrow',430,320,true]],
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const[id,width,height,touch]of modes){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id))continue;
 const c=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:id==='quiet'?'reduce':'no-preference'});
 // One whole, actually earned checkpoint per context. Reload keeps its own
 // subsequent save; observation never writes a live actor or gameplay clock.
 await c.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('press-follow175')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('press-follow175','yes');}
  window.pressFollow=[];
 },{key,earned});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const res=await route.fetch();let src=await res.text();src=src.replace('export function renderer(','function original_renderer(');
  src+=`\nexport function renderer(...args){const draw=original_renderer(...args);return function(s,...rest){const e=s.compositor,f=e?{clock:s.clock,phase:e.phase,at:{...pressPosition(s)},aim:e.aim?{...e.aim}:null,p:{...position(s)}}:null;const view=draw(s,...rest);if(f){f.view=view;queueMicrotask(()=>{if(document.getElementById('book').open)return;const r=args[0].getBoundingClientRect();f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const q=e.getBoundingClientRect();return{id:e.id||e.className,left:q.left-r.left,top:q.top-r.top,right:q.right-r.left,bottom:q.bottom-r.top};});window.pressFollow.push(f);});}return view;};}\n`;
  await route.fulfill({response:res,body:src});
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function step(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(170);}
 async function dash(){if(touch)await p.locator('#thumbDash').tap();else await p.keyboard.press('KeyV');await p.waitForTimeout(700);}
 async function menu(open){if(touch)await p.locator(open?'#journal':'#closeBook').tap();else await p.keyboard.press(open?'Enter':'Escape');await p.locator('#book').waitFor({state:open?'visible':'hidden'});}
 // Source-aware read-only observation of the rendered, locked circle. This
 // is not a blind player's reaction-time or difficulty measurement.
 async function poise(onDie=false){await p.waitForFunction(onDie=>{const f=pressFollow.at(-1);return f?.phase==='poise'&&(!onDie||f.aim.x===15&&f.aim.y===7);},onDie,{timeout:12000});}
 async function capture(stage){await p.screenshot({path:out+'/'+id+'-'+stage+'.png'});await writeFile(out+'/'+id+'-'+stage+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));}
 try{
  await p.goto(base+'worldtree.html?v='+version+'&book=notes');await ready();await p.locator('#book').waitFor();assert.deepEqual(await raw(),earned);await menu(false);
  for(let i=0;i<6;i++)await step('right');await step('up');await step('up');assert.deepEqual((await raw()).p,{x:10,y:6});
  await poise();await capture('first-lock');await step('right');await dash();assert.deepEqual((await raw()).p,{x:15,y:6});
  await step('down');await poise(true);await capture('die-lock');await step('down');await dash();
  await p.waitForFunction(()=>document.getElementById('fieldNotice').textContent.includes('방화포가 회랑으로 풀려'),null,{timeout:12000});await menu(true);
  const save=await raw(),frames=await p.evaluate(()=>pressFollow);
  assert.equal(save.archive.print,true);assert.equal(save.hp,earned.hp);assert.deepEqual(save.owned,earned.owned);assert.deepEqual(save.purse,earned.purse);
  assert.deepEqual(save.p,{x:15,y:11});assert.equal(save.equipped,'bow');assert.equal(save.previous,'sword');assert.deepEqual(errors,[]);await capture('opened');
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),save);
  const record={id,version,input:touch?'native touch':'native keyboard',sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,save,frames,wholeReload:true,errors};records.push(record);
  await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': actual press, two dodges, die opening and whole reload passed');
 }catch(e){await capture('failure').catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),save:await raw(),frames:await p.evaluate(()=>pressFollow),errors},null,2));throw e;}
 finally{await c.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({version,records:records.map(({frames,...r})=>r)},null,2));
