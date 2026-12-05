import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';

// One whole normally earned lower-stair checkpoint; real controls and saves.
// No model imports, pathfinding, live coordinates, clock or progression edits.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned refuge stair save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'refuge');assert.deepEqual(earned.p,{x:9,y:5});assert.equal(earned.face,'up');assert.equal(earned.archive.clasps,3);assert.equal(earned.archive.stair,false);assert.equal(earned.equipped,'rope');assert.equal(earned.previous,'sword');assert.equal(earned.purse.bun,true);
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-stair125/native',before=!!process.env.BEFORE,direct=!!process.env.DIRECT,feedback=!!process.env.FEEDBACK,missingFeedback=!!process.env.MISSING_FEEDBACK;
await mkdir(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),c=await b.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('stair-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('stair-earned','yes');}globalThis.stairFeedback={sounds:[],frames:[]};},{key,earned});
 if(feedback){
  // Optional private read-only witnesses around the original routines. Their
  // bodies still run unchanged; no actor, input, event or clock is modified.
  for(const [file,needle,observe]of[
   ['worldtree-sound.js','export function binderySound(kind){',"if(kind==='shelfUnroll')globalThis.stairFeedback.sounds.push(kind);"],
   ['worldtree-archive-art.js','export function archiveEffects(c,s,quiet){',"const observed=s.events.find(e=>e.type==='shelfUnroll');if(observed)globalThis.stairFeedback.frames.push({scene:s.scene,at:{...observed.at},age:s.clock-observed.t});"]
  ])await p.route('**/'+file+'*',async route=>{const response=await route.fetch(),source=await response.text();assert.ok(source.includes(needle),file+' observer entry');await route.fulfill({response,body:source.replace(needle,needle+'\n'+observe+'\n')});});
 }
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=l=>touch?l.tap():l.click();
 async function command(k){await p.keyboard.press(k);await p.waitForTimeout(230);await ready();}
 async function swap(){if(touch)await tap(p.locator('#previousGear'));else await p.keyboard.press('KeyC');await p.waitForTimeout(100);}
 async function use(){if(touch)await tap(p.locator('#thumbUse'));else await p.keyboard.press('KeyX');await p.waitForTimeout(350);}
 async function inspect(){if(touch)await tap(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForTimeout(350);}
 async function step(face,scene,at){
  if(touch)await tap(p.locator('[data-face='+face+']'));else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(230);await ready();const s=await raw();assert.equal(s.scene,scene);assert.deepEqual(s.p,at);
 }
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});const s=await raw();await writeFile(out+'/'+mode+'-'+name+'.json',JSON.stringify(s,null,2));return s;}
 async function resumeExact(s){await tap(p.locator('#journal'));const pixels=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(150);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),pixels);assert.deepEqual(await raw(),s);await p.reload();await ready();assert.deepEqual(await raw(),s);}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'stair125'));await ready();assert.deepEqual(await raw(),earned);
  if(before){
   await swap();assert.equal((await raw()).equipped,'sword');assert.equal(await p.locator('#inspect').isHidden(),true);await command('KeyE');assert.equal((await raw()).archive.stair,false);
   await swap();await use();assert.match(await p.locator('#fieldNotice').innerText(),/빈 올가미/);await snap('rope-misses');
   await step('up','refuge',{x:9,y:5});const blocked=await snap('blocked');assert.deepEqual(blocked,earned);await resumeExact(blocked);assert.deepEqual(errors,[]);
   await writeFile(out+'/'+mode+'-trace.json',JSON.stringify({blocked,errors},null,2));console.log(mode,'exact124 has no E action, X returns empty rope, stair remains blocked; whole reload unchanged');continue;
  }
  if(direct)await use();else{
   await swap();assert.equal((await raw()).equipped,'sword');assert.match(await p.locator('#inspect').innerText(),/밧줄로 접이계단 내리기/);await snap('prompt');await inspect();
  }
  const opened=await raw(),expected=structuredClone(earned);expected.archive.stair=true;expected.purse.spare=true;
  assert.deepEqual(opened,expected,'only the opened stair and original one-bread capacity reward change');assert.equal(await p.locator('#speech').isHidden(),true);
  const note=await p.locator('#fieldNotice').evaluate(el=>{const b=el.getBoundingClientRect(),text=el.querySelector('[data-notice-body]');return {hidden:el.hidden,visible:getComputedStyle(el).visibility!=='hidden',text:el.innerText,rect:{x:b.x,y:b.y,w:b.width,h:b.height},font:parseFloat(getComputedStyle(text).fontSize),viewport:{w:innerWidth,h:innerHeight}};});
  assert.ok(!note.hidden&&note.visible&&note.rect.w&&note.rect.h,'actual field result stays visible');assert.match(note.text,/두 칸/);assert.ok(note.font>=12);assert.ok(note.rect.x>=0&&note.rect.y>=0&&note.rect.x+note.rect.w<=note.viewport.w+1&&note.rect.y+note.rect.h<=note.viewport.h+1);
  const witnessed=feedback?await p.evaluate(()=>globalThis.stairFeedback):null;
  if(witnessed){
   if(missingFeedback){assert.equal(witnessed.frames.length,0);assert.equal(witnessed.sounds.length,0);}
   else{assert.ok(witnessed.frames.length>0,'lower room renders the original unfolding effect');assert.equal(witnessed.sounds.length,1,'original opening sound runs exactly once');for(const f of witnessed.frames){assert.equal(f.scene,'refuge');assert.deepEqual(f.at,{x:9,y:4});assert.ok(f.age>=0&&f.age<1.4);}}
  }
  await snap('opened');await use();assert.deepEqual(await raw(),opened);assert.match(await p.locator('#fieldNotice').innerText(),/위층/,'the repeated lower action actually ran without another reward');
  await step('up','firstLeaf',{x:5,y:8});await step('right','firstLeaf',{x:6,y:8});await step('up','firstLeaf',{x:6,y:8});await use();assert.match(await p.locator('#fieldNotice').innerText(),/아래층/);
  const upper=await raw();assert.deepEqual(upper.purse,opened.purse);assert.deepEqual(upper.archive,opened.archive);assert.equal(upper.hp,earned.hp);assert.deepEqual(upper.owned,earned.owned);
  await step('left','firstLeaf',{x:5,y:8});await step('left','refuge',{x:9,y:5});const returned=await snap('returned');assert.deepEqual(returned.purse,opened.purse);assert.deepEqual(returned.archive,opened.archive);assert.equal(returned.hp,earned.hp);await resumeExact(returned);assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-trace.json',JSON.stringify({opened,upper,returned,note,witnessed,errors},null,2));console.log(mode,(direct?'native X':'native E auto-equips rope')+' opens lower stairs; both-end repeats give no reward; actual round trip, START and whole reload passed'+(feedback?' · unfolding frames '+witnessed.frames.length+', opening sound '+witnessed.sounds.length:''));
 }catch(error){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),save:await raw(),errors},null,2));throw error;}finally{await c.close();}
}}finally{await b.close();}
