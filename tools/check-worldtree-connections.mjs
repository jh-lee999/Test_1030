// Native DOM navigation of an earned checkpoint, not a blind exploration test.
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {game,progress} from '../worldtree-journey.js';
import {SCENES,TREASURES} from '../worldtree-journey-world.js';
import {MAP_AREAS} from '../worldtree-region-map.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-review69/map',key='butter.elias-treasures.v1';await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_DIR,'Pass the earned chapter-two OUTPUT_DIR as CHECKPOINT_DIR');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/keys-checkpoint.json'));
assert.equal(earned.scene,'hub');assert.deepEqual(earned.owned,['staff','bow','sword']);
const base=process.env.BASE||'http://127.0.0.1:4178/';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [tag,width,height] of [['pc',960,640],['phone',412,785],['small',320,568],['landscape',844,390]]){
 const ctx=await b.newContext({viewport:{width,height},isMobile:tag!=='pc',hasTouch:tag!=='pc',ignoreHTTPSErrors:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'worldtree.html?v=routes69');await p.locator('main[aria-busy=false]').waitFor();await p.locator('#skip').click();await p.locator('#journal').click();
 assert.equal(await p.locator('#practicePages').isVisible(),false);
 await p.locator('#closeBook').click();await p.evaluate(({key,earned})=>{localStorage.setItem(key,JSON.stringify(earned));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,earned});await p.reload();await p.locator('main[aria-busy=false]').waitFor();
 const saved=await p.evaluate(key=>localStorage.getItem(key),key);await p.locator('#journal').click();const frame=await p.locator('#field').evaluate(c=>c.toDataURL());
 await p.getByRole('tab',{name:'지도',exact:true}).click();await p.locator('#regionView').click();await p.locator('#mapArea').selectOption('spirit');
 assert.equal(await p.locator('#regionDiagram [data-room]').count(),7);await p.locator('#regionDiagram [data-room=lake]').click();assert.match(await p.locator('#regionDetail').innerText(),/정령산 기슭/);
 await p.screenshot({path:out+'/'+tag+'-spirit.png'});
 assert.equal(await p.locator('#book').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true,'no horizontal menu overflow');
 await p.locator('#mapArea').selectOption('excavation');
 const dig=MAP_AREAS.find(a=>a.id==='excavation').rooms.filter(([id])=>earned.seen.includes(id)),chosen=earned.seen.includes('serviceHall')?'serviceHall':'gallery';
 assert.equal(await p.locator('#regionDiagram [data-room]').count(),dig.length);assert.equal(await p.locator('[data-room=serviceHall]').count(),Number(earned.seen.includes('serviceHall')));
 await p.locator('[data-room='+chosen+']').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('[data-room='+chosen+']').getAttribute('aria-pressed'),'true');
 await p.screenshot({path:out+'/'+tag+'-excavation.png'});await p.locator('#regionLocal').click();assert.equal(await p.locator('#mapRoom').inputValue(),chosen);assert.equal(await p.locator('#localView').getAttribute('aria-pressed'),'true');
 await p.locator('#regionView').click();await p.locator('#mapArea').selectOption('spirit');await p.locator('[data-room=foot]').click();await p.locator('#regionDetail button').filter({hasText:'에르피엔 외곽'}).click();assert.equal(await p.locator('#mapArea').inputValue(),'erphien');
 assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frame,'reading connections pauses the world');assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),saved,'map navigation does not write campaign progress');
 await p.locator('#closeBook').click();await p.goto(base+'worldtree.html?v=routes69&trial=lake');await p.locator('main[aria-busy=false]').waitFor();await p.locator('#journal').click();assert.equal(await p.locator('#practicePages').isVisible(),true);await p.getByRole('button',{name:'원래 모험으로',exact:true}).click();await p.waitForTimeout(150);assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).scene,key),'hub');// Deliberately fabricated completion state: layout and unlock coverage only.
 const fixture=progress(game({...earned,scene:'hub',p:{x:12,y:8},owned:TREASURES.map(t=>t.id),seen:Object.keys(SCENES),
  court:{glass:true,procession:true},witch:{ties:['rootspan']},root:{altar:true,shown:true,cooled:true,crossed:true,defeated:true,ending:true,home:true}}));
 assert.ok(fixture.root.home);if(await p.locator('#book').evaluate(e=>e.open))await p.locator('#closeBook').click();
 await p.evaluate(({key,fixture})=>localStorage.setItem(key,JSON.stringify(fixture)),{key,fixture});await p.reload();await p.locator('main[aria-busy=false]').waitFor();
 await p.locator('#journal').click();assert.equal(await p.locator('#practicePages').isVisible(),true);
 await p.getByRole('tab',{name:'지도',exact:true}).click();await p.locator('#regionView').click();
 for(const area of MAP_AREAS){
  await p.locator('#mapArea').selectOption(area.id);assert.equal(await p.locator('#regionDiagram [data-room]').count(),area.rooms.length);
  const overlap=await p.locator('#regionDiagram').evaluate(el=>{
   const boxes=[...el.querySelectorAll('button')].map(e=>({id:e.dataset.room,r:e.getBoundingClientRect()}));
   return boxes.flatMap((a,i)=>boxes.slice(i+1).filter(b=>Math.min(a.r.right,b.r.right)>Math.max(a.r.left,b.r.left)+1&&Math.min(a.r.bottom,b.r.bottom)>Math.max(a.r.top,b.r.top)+1).map(b=>a.id+' / '+b.id));
  });assert.deepEqual(overlap,[],area.id+' room labels should not overlap');
  if(['belitien','roots'].includes(area.id))await p.screenshot({path:out+'/'+tag+'-fixture-'+area.id+'.png'});
 }
 assert.deepEqual(errors,[]);await ctx.close();console.log(tag,'earned region graph, keyboard/touch activation, local view, cross-region visit, pause, save and isolated trial return passed; all-region layout and completed-menu fixtures passed');
}}finally{await b.close()}
