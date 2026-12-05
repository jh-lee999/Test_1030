import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-rest145',key='butter.elias-treasures.v1',before=process.env.BEFORE==='1';
const files={need:process.env.NEED_CHECKPOINT,healed:process.env.HEALED_CHECKPOINT,stocked:process.env.STOCKED_CHECKPOINT};
for(const file of Object.values(files))assert.ok(file,'supply the three whole earned bakery checkpoints');
const earned=Object.fromEntries(await Promise.all(Object.entries(files).map(async([name,file])=>[name,JSON.parse(await readFile(file,'utf8'))])));
for(const raw of Object.values(earned))assert.equal(raw.scene,'bakery');
assert.deepEqual(earned.need.p,{x:12,y:12});assert.deepEqual(earned.healed.p,{x:8,y:6});
const modes={keys:[960,640,false],touch:[412,785,true],small:[360,740,true],landscape:[785,412,true],reduced:[568,320,true]};
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),rows=[];
try{for(const mode of (process.env.MODES||Object.keys(modes).join(',')).split(','))for(const state of (process.env.STATES||'need,healed,stocked').split(',')){
 const [width,height,touch]=modes[mode],initial=earned[state];
 const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch}),p=await c.newPage(),errors=[];
 await p.emulateMedia({reducedMotion:mode==='reduced'?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(({key,initial})=>{if(!sessionStorage.getItem('rest-earned')){localStorage.setItem(key,JSON.stringify(initial));sessionStorage.setItem('rest-earned','yes');}},{key,initial});
 const tap=async selector=>touch?p.locator(selector).tap():p.locator(selector).click();
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:30000});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const open=()=>tap('#journal'),close=()=>tap('#closeBook');
 const snap=name=>p.screenshot({path:out+'/'+mode+'-'+state+'-'+name+'.png'});
 const record={mode,state,kind:'whole-earned-save-native-input',earned:initial,errors};
 async function book(expected,name){
  assert.equal(await p.locator('#localSide').isVisible(),expected);
  const text=await p.locator('#sideMap').textContent();if(expected)assert.match(text,/화덕/);else assert.equal(text,'');
  record[name]={side:expected,objective:await p.locator('#objective').textContent(),chapter:await p.locator('#chapterTitle').textContent()};await snap(name);
 }
 async function map(name){
  const saved=await raw();await p.getByRole('tab',{name:'지도',exact:true})[touch?'tap':'click']();
  const rest=p.locator('#restPlaces [data-rest="bakeOven/8,5"]');assert.ok(await rest.count());assert.ok(!await rest.isDisabled());
  await rest[touch?'tap':'click']();assert.match(await p.locator('#routeInk').innerText(),/에슈르의 화덕/);assert.doesNotMatch(await p.locator('#routeInk').innerText(),/끊겨/);
  assert.deepEqual(await raw(),saved,'the recovery map cannot heal or alter the whole save');await snap(name);
 }
 try{
  await p.goto(base+'worldtree.html?v=rest-guidance-review');await ready();await open();assert.deepEqual(await raw(),initial);
  const cap=Number(await p.locator('#hp').getAttribute('aria-valuemax'));assert.equal(initial.hp<cap,state==='need');
  await book(before||state==='need','initial');await map('available-map');await close();
  if(state==='need'){
   for(const face of ['up','up','up','up','up','left','left','left','left','up']){
    if(touch)await tap('[data-face="'+face+'"]');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
    await p.waitForTimeout(190);
   }
  }
  if(state!=='stocked'){
   if(touch)await tap('#inspect');else await p.keyboard.press('KeyE');await p.waitForTimeout(80);
  }
  const recovered=await raw();assert.equal(recovered.hp,cap);
  assert.deepEqual(recovered,state==='need'?{...initial,p:{x:8,y:6},face:'up',hp:cap}:initial,'only the actual walk and recovery may change the earned state');
  await open();await book(before,'after-rest');assert.equal(record['after-rest'].objective,record.initial.objective);assert.equal(record['after-rest'].chapter,record.initial.chapter);
  await map('still-available-map');record.beforeReload=await raw();await p.reload();await ready();await open();record.afterReload=await raw();
  assert.deepEqual(record.afterReload,record.beforeReload);await book(before,'reloaded');assert.deepEqual(errors,[]);
  rows.push(record);await writeFile(out+'/results.json',JSON.stringify({before,complete:false,blindHuman:false,rows},null,2));
 }catch(error){await snap('failure');await writeFile(out+'/'+mode+'-'+state+'-failure.json',JSON.stringify({error:String(error),record,save:await raw()},null,2));throw error;}
 finally{await c.close();}
}
 await writeFile(out+'/results.json',JSON.stringify({before,complete:true,blindHuman:false,rows},null,2));console.log(JSON.stringify({before,cases:rows.length}));
}finally{await browser.close();}
