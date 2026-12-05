import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// A virtual standard hardware provider, then real UI polling/actions. Whole
// earned saves are loaded once; no model imports, live writes or clock edits.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/',version=process.env.VERSION||'pad133',before=!!process.env.BEFORE;
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-pad133/native';await mkdir(out,{recursive:true});
const sources={journey:process.env.DEPLETED_CHECKPOINT,clinic:process.env.EMPTY_CHECKPOINT,poor:process.env.POOR_CHECKPOINT};
for(const f of Object.values(sources))assert.ok(f,'supply the three whole earned records');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},codes={up:12,down:13,left:14,right:15};
const doors={
 'hub:8,5':'bakery:12,12','bakery:12,13':'hub:8,6','hub:1,8':'witch:22,9','witch:23,9':'hub:2,8',
 'witch:11,3':'refuge:12,12','refuge:12,13':'witch:11,4','ashmarket:19,7':'dispensary:12,12','dispensary:12,13':'ashmarket:19,8'
};
try{for(const mode of(process.env.MODES||'wide,small,touch').split(','))for(const which of(process.env.CASES||'journey,clinic,poor').split(',')){
 const touch=mode==='touch'||mode==='smalltouch',small=mode==='small'||mode==='smalltouch';
 const viewport=small?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},earned=JSON.parse(await readFile(sources[which],'utf8'));
 const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:mode==='smalltouch'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],stages=[];
 p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('pad133-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('pad133-earned','yes');}
  window.virtualPad={connected:true,axes:[0,0],buttons:Array(17).fill(false),polls:0,serial:0,consumed:0,inputs:[]};
  Object.defineProperty(navigator,'getGamepads',{value:()=>{const v=virtualPad;v.polls++;v.consumed=v.serial;return v.connected?[{id:'journey133 virtual standard controller',index:0,connected:true,mapping:'standard',axes:[...v.axes],buttons:v.buttons.map(pressed=>({pressed,touched:pressed,value:pressed?1:0})),timestamp:performance.now()}]:[];}});
  window.padUi={disabled:[]};new MutationObserver(records=>{
   for(const r of records)if(r.target.id==='ranged'&&r.target.disabled)padUi.disabled.push(performance.now());
  }).observe(document,{subtree:true,attributes:true,attributeFilter:['disabled']});
 },{key,earned});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 async function setPad(buttons=[],face=null,connected=true){
  const sent=await p.evaluate(({buttons,face,connected,codes})=>{const v=virtualPad;v.buttons=Array(17).fill(false);for(const b of buttons)v.buttons[b]=true;if(face)v.buttons[codes[face]]=true;v.connected=connected;v.serial++;v.inputs.push({at:performance.now(),buttons,face,connected});return {serial:v.serial,polls:v.polls};},{buttons,face,connected,codes});
  await p.waitForFunction(sent=>virtualPad.consumed>=sent.serial&&virtualPad.polls>=sent.polls+2,sent,{timeout:6000});
 }
 async function press(button=null,face=null){await setPad(button===null?[]:[button],face);await setPad();}
 const active=()=>p.evaluate(()=>{const a=document.activeElement,s=getComputedStyle(a),r=a.getBoundingClientRect();return {id:a.id,tag:a.tagName,text:a.textContent.slice(0,90),outline:s.outlineStyle,width:s.outlineWidth,offset:s.outlineOffset,focusVisible:a.matches(':focus-visible'),rect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},mode:document.body.dataset.inputDevice};});
 async function highlighted(){const a=await active();if(!before){assert.equal(a.outline,'solid');assert.equal(a.width,'3px');assert.equal(a.offset,'-3px','keep the complete focus ring inside scrollable narrow controls');assert.equal(a.mode,'gamepad');}return a;}
 async function snap(label){await p.screenshot({path:out+'/'+mode+'-'+which+'-'+label+'.png'});const s=await raw();stages.push({label,save:s,active:await active(),ink:await p.locator('#routeInk').textContent()});return s;}
 async function focusNext(selector,face='down'){
  for(let i=0;i<70;i++){if(await p.locator(selector).evaluateAll(es=>es.includes(document.activeElement)))return;await press(null,face);}
  throw Error('gamepad could not reach '+selector+' from '+JSON.stringify(await active()));
 }
 async function openBook(){await press(9);await p.locator('#book').waitFor({state:'visible'});}
 async function closeBook(){await press(1);await p.locator('#book').waitFor({state:'hidden'});await setPad();}
 async function step(face){
  const s=await raw(),[dx,dy]=directions[face],at={x:s.p.x+dx,y:s.p.y+dy},mapped=doors[s.scene+':'+at.x+','+at.y];
  const expected=mapped?(()=>{const[scene,pair]=mapped.split(':'),[x,y]=pair.split(',').map(Number);return {scene,p:{x,y}};})():{scene:s.scene,p:at};
  await press(null,face);await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===expected.scene&&s.p.x===expected.p.x&&s.p.y===expected.p.y;},{key,expected},{timeout:6000});await ready();
  // A newly prepared room deliberately requires neutral hardware. Let it
  // observe this release after readiness before asking for a fresh step.
  if(expected.scene!==s.scene)await setPad();
 }
 async function travel(route){for(const f of route)await step({U:'up',D:'down',L:'left',R:'right'}[f]);}
 async function chooseSupply(id){
  const saved=await raw();await focusNext('#supplyMap');await press(0);await focusNext('#supplyPlaces [data-supply='+id+']','right');await highlighted();await snap('supply-choice-'+stages.length);await press(0);
  assert.equal((await active()).id,'localChart');assert.deepEqual(await raw(),saved);assert.equal(await p.locator('#supplyPlaces [data-supply='+id+']').getAttribute('aria-pressed'),'true');
 }
 async function routeNeighbours(id){
  const saved=await raw();await press(null,'down');assert.equal((await active()).id,before?'closeBook':'clearSupply');
  if(before)await focusNext('#clearSupply');else await highlighted();await snap('route-cancel-neighbour');
  // Return through the canvas once more, then verify the previous real
  // control above it. The chart is deliberately absent from the button list.
  await press(0);await press(4);await chooseSupply(id);await press(null,'up');
  if(!before)assert.equal(await p.locator('#supplyPlaces [data-supply='+id+']').evaluate(e=>e===document.activeElement),true);
  await press(0);assert.deepEqual(await raw(),saved);
 }
 async function buyBread(){
  await press(1);await p.locator('#pantry').waitFor({state:'visible'});await highlighted();const s=await raw();
  await setPad([0]);await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).purse.bun,key);await p.waitForTimeout(180);
  assert.deepEqual(await raw(),{...s,purse:{...s.purse,gold:s.purse.gold-2,bun:true}});await setPad();await highlighted();await snap('purchase-'+stages.length);await press(1);await p.locator('#pantry').waitFor({state:'hidden'});await setPad();
 }
 try{
  await p.goto(base+'worldtree.html?v='+version);await ready();await p.waitForFunction(()=>virtualPad.polls>2);assert.deepEqual(await raw(),earned);
  // A real pointer opens START first. Gamepad focus must remain visible even
  // though browser :focus-visible is still false after that pointer contact.
  if(touch)await p.locator('#journal').tap();else await p.locator('#journal').click();await setPad();await press(null,'down');
  assert.equal((await active()).id,'closeBook');if(before)assert.equal((await active()).outline,'none');else await highlighted();await snap('pointer-to-pad');
  if(which==='clinic'){
   await focusNext('#eat');const s=await raw();await press(0);assert.deepEqual(await raw(),{...s,hp:5,purse:{...s.purse,bun:true,spare:false}});await openBook();
  }
  const site=which==='clinic'?'clinic':which==='poor'?'cart':'pantry';await chooseSupply(site);await routeNeighbours(site);
  if(process.env.FOCUS_ONLY){
   // A presentation-only follow-up: recheck narrow outlines and both chart
   // neighbours without claiming another complete field or shopping loop.
   await press(null,'up');await highlighted();await snap('focus-only');
   results.push({mode,which,focusOnly:true,final:await raw()});console.log(mode+' '+which+' focus-only passed');continue;
  }
  if(which==='poor'){
   assert.equal(await p.locator('#supplyPlaces [data-supply=pantry]').count(),0);await closeBook();assert.deepEqual(await raw(),earned);
  }else if(which==='clinic'){
   await closeBook();await travel('LUUUU');assert.equal((await raw()).scene,'dispensary');await openBook();await press(5);
   assert.equal(await p.locator('#supplyPlaces [data-supply=clinic]').getAttribute('aria-pressed'),'true');await snap('clinic-route');await closeBook();await travel('UUUUURRR');
   const s=await raw();await press(1);assert.deepEqual(await raw(),{...s,relief:{...s.relief,flask:'full'}});await travel('DDDLLLDDDD');await openBook();await press(5);assert.ok(await p.locator('#clearSupply').isHidden());await closeBook();
  }else{
   await closeBook();const still=await raw();
   await press(3);await press(null,'left');await highlighted();await p.evaluate(()=>{padUi.disabled=[];});
   await setPad([0],'right');await p.locator('#quickGear').waitFor({state:'hidden'});await p.waitForTimeout(340);
   assert.deepEqual(await raw(),{...still,equipped:'bow',previous:'sword'});assert.deepEqual(await p.evaluate(()=>padUi.disabled),[],'held confirm cannot become staff attacks after closing the tray');await setPad();await press(5);assert.deepEqual(await raw(),still);
   await openBook();await setPad([1],'right');await p.locator('#book').waitFor({state:'hidden'});await p.waitForTimeout(340);assert.deepEqual(await raw(),still,'held B/stick cannot leak out of START');await setPad();await travel('RL');
   await setPad([], 'down');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).p.y>=6,key);await setPad([], 'down',false);await p.waitForTimeout(250);const stopped=await raw();assert.ok(stopped.p.y<=7);await setPad([], 'down',true);await p.waitForTimeout(250);assert.deepEqual(await raw(),stopped,'held reconnect needs neutral');await setPad();while((await raw()).p.y>5)await step('up');
   await travel('RDRRU');assert.equal((await raw()).scene,'bakery');await openBook();await press(5);assert.equal(await p.locator('#supplyPlaces [data-supply=pantry]').getAttribute('aria-pressed'),'true');await snap('shop-route');await closeBook();await travel('UUUU');
   await buyBread();const s=await raw();await press(4);assert.deepEqual(await raw(),{...s,hp:6,purse:{...s.purse,bun:false}});await buyBread();await travel('DDDDDLLUL');
   const resupplied=await snap('restocked-and-returned');assert.equal(resupplied.hp,6);assert.equal(resupplied.purse.gold,7);assert.ok(resupplied.purse.bun);
   await openBook();await press(5);assert.ok(await p.locator('#clearSupply').isHidden());await focusNext('#regionView');await press(0);await focusNext('#mapArea');const area=await p.locator('#mapArea').inputValue();await press(null,'right');assert.notEqual(await p.locator('#mapArea').inputValue(),area);await highlighted();assert.deepEqual(await raw(),resupplied);await snap('regional-map');await closeBook();
   // Return with the earned sword and reopen the real prologue entrance.
   await travel('DDDLLLLLLLLLLLLLLLULUURUU');assert.equal((await raw()).scene,'witch');assert.deepEqual((await raw()).p,{x:11,y:4});
   await press(1);await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).water.rubble,key);await step('up');assert.equal((await raw()).scene,'refuge');await snap('reopened-dungeon');
   await travel('DDDLDDRDRRRRRRRRRRRRRRRUUU');assert.equal((await raw()).scene,'hub');assert.deepEqual((await raw()).p,{x:5,y:5});
  }
  const final=await snap('finished');await openBook();
  if(touch)await p.getByRole('tab',{name:'조작',exact:true}).tap();else await p.getByRole('tab',{name:'조작',exact:true}).click();
  if(!before)assert.equal((await active()).mode,'pointer');
  await setPad();await press(4);await highlighted();await p.keyboard.press('Tab');
  if(!before)assert.equal((await active()).mode,'keyboard');assert.equal((await active()).outline,'solid');
  await p.keyboard.press('Escape');assert.deepEqual(await raw(),final);
  await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
  results.push({mode,which,final});console.log(mode+' '+which+' passed');
 }catch(error){await snap('failure').catch(()=>{});throw error;}
 finally{await writeFile(out+'/'+mode+'-'+which+'.json',JSON.stringify({before,earned,stages,errors,inputs:await p.evaluate(()=>virtualPad.inputs).catch(()=>[])},null,2));await c.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
