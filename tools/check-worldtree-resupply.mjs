import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Whole actually earned, spent records; subsequent input is native. No model
// imports, pathfinding controller, live progress/position writes or clock edits.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
for(const key of ['DEPLETED_CHECKPOINT','EMPTY_CHECKPOINT','GIFT_CHECKPOINT'])assert.ok(process.env[key],key+' must be an earned whole record');
const load=async f=>JSON.parse(await readFile(f,'utf8'));
const depleted=await load(process.env.DEPLETED_CHECKPOINT),empty=await load(process.env.EMPTY_CHECKPOINT),gift=await load(process.env.GIFT_CHECKPOINT);
const poor=process.env.POOR_CHECKPOINT?await load(process.env.POOR_CHECKPOINT):null;
assert.equal(depleted.scene,'hub');assert.deepEqual(depleted.p,{x:5,y:5});assert.equal(depleted.purse.bun,false);assert.equal(depleted.hp,4);
assert.equal(empty.scene,'ashmarket');assert.deepEqual(empty.p,{x:20,y:11});assert.equal(empty.relief.flask,'empty');assert.ok(empty.purse.bun&&empty.purse.spare);assert.equal(empty.hp,2);
assert.equal(gift.scene,'dispensary');assert.deepEqual(gift.p,{x:7,y:6});assert.ok(!gift.relief.flask);
const base=process.env.BASE||'http://127.0.0.1:4178/',version=process.env.VERSION||'refill129',out=process.env.OUTPUT_DIR||'/tmp/worldtree-refill129/native',before=!!process.env.BEFORE,key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||'keys,touch,smalltouch').split(',')){
 const touch=['touch','smalltouch','reducedtouch'].includes(mode),small=['lowkeys','smalltouch','reducedtouch'].includes(mode),viewport=small?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640};
 for(const which of(process.env.CASES||'pantry,cart,clinic,gift').split(',')){
  const earned=which==='poor'?poor:which==='clinic'?empty:which==='gift'?gift:depleted;assert.ok(earned);
  const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:mode==='reducedtouch'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
  await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('refill129-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('refill129-earned','yes');}},{key,earned});
  const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),tap=l=>touch?l.tap():l.click();
  async function snap(label){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+which+'-'+label+'.png'});stages.push({label,save});return save;}
  async function openBook(){if(!await p.locator('#book').evaluate(e=>e.open))await tap(p.locator('#journal'));await p.locator('#book').waitFor({state:'visible'});}
  async function closeBook(){
   if(!touch&&await p.locator('#localChart').evaluate(e=>document.activeElement===e))await p.keyboard.press(which==='poor'?'NumpadEnter':'Enter');
   else await tap(p.locator('#closeBook'));
   assert.equal(await p.locator('#book').evaluate(e=>e.open),false);await p.waitForTimeout(90);
  }
  async function tab(name){await tap(p.getByRole('tab',{name,exact:true}));}
  async function travel(route){for(const d of route){const face={L:'left',R:'right',U:'up',D:'down'}[d];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(230);await ready();}}
  async function inspect(){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(180);}
  async function chart(label){
   const info=await p.locator('#localChart').evaluate(e=>{const b=e.getBoundingClientRect(),panel=document.getElementById('atlas').getBoundingClientRect(),r=document.getElementById('routeDetail').getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,detail:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},panel:{left:panel.left,right:panel.right,top:panel.top,bottom:panel.bottom},ink:document.getElementById('routeInk').textContent,legend:document.getElementById('localLegend').textContent,objective:document.getElementById('objective').textContent};});
   assert.ok(info.left>=info.panel.left-1&&info.right<=info.panel.right+1&&info.top>=info.panel.top-1&&info.bottom<=info.panel.bottom+1,'the actual selected map fits inside the scroll panel');
   assert.ok(info.detail.top>=info.panel.top-1&&info.detail.bottom<=info.panel.bottom+1,'the destination instruction and cancel button remain visible with the map');
   await writeFile(out+'/'+mode+'-'+which+'-'+label+'-map.json',JSON.stringify(info,null,2));await snap(label);return info;
  }
  async function choose(id,label){
   const saved=await raw(),goal=await p.locator('#objective').textContent();await tap(p.locator('#supplyMap'));await tap(p.locator('#supplyPlaces [data-supply='+id+']'));
   assert.deepEqual(await raw(),saved,'selecting a destination cannot spend, heal, move or unlock anything');assert.equal(await p.locator('#objective').textContent(),goal);assert.equal(await p.locator('#supplyPlaces [data-supply='+id+']').getAttribute('aria-pressed'),'true');await chart(label);
  }
  async function buyBread(){
   await inspect();assert.ok(await p.locator('#pantry').evaluate(e=>e.open));const saved=await raw();await tap(p.locator('#pantry [data-buy=bread]'));await p.waitForTimeout(90);
   const after=await raw();assert.deepEqual(after,{...saved,purse:{...saved.purse,gold:saved.purse.gold-2,bun:true,spare:saved.purse.bun}});
   assert.equal(await p.locator('#pantry [data-buy=bread]').isDisabled(),true);await tap(p.locator('#pantry [data-close]'));return after;
  }
  async function food(){
   const saved=await raw(),max=Number(await p.locator('#hp').getAttribute('aria-valuemax'));
   if(touch)await p.locator('#snack').tap();else await p.keyboard.press('KeyH');await p.waitForTimeout(100);
   assert.deepEqual(await raw(),{...saved,hp:Math.min(max,saved.hp+(saved.purse.wrap?3:2)),purse:{...saved.purse,bun:saved.purse.spare,spare:false}});
  }
  try{
   await p.goto(base+'worldtree.html?v='+version);await ready();assert.deepEqual(await raw(),earned);await openBook();const chapter=await p.locator('#chapterTitle').textContent();await snap('spent');
   if(which==='poor'){
    assert.equal(earned.purse.gold,0);assert.equal(earned.purse.bun,false);
    if(before)assert.equal(await p.locator('#supplyMap').count(),0);
    else{
     assert.match(await p.locator('#wallet').innerText(),/0골드 · 우유빵 0 \/ 1개/);await choose('cart','known-cart');
     assert.equal(await p.locator('#supplyPlaces [data-supply=pantry]').count(),0,'an unvisited bakery stays unknown');
    }
    assert.deepEqual(await raw(),earned);await closeBook();await p.reload();await ready();assert.deepEqual(await raw(),earned);assert.deepEqual(errors,[]);results.push({mode,which});console.log(mode+' poor passed');continue;
   }
   if(which==='clinic'){
    // An actual parcel is consumed to travel with one of two pockets occupied.
    const saved=await raw(),max=Number(await p.locator('#hp').getAttribute('aria-valuemax'));await tap(p.locator('#eat'));await openBook();
    assert.deepEqual(await raw(),{...saved,hp:Math.min(max,saved.hp+3),purse:{...saved.purse,bun:true,spare:false}});await snap('one-pocket');
   }
   if(!before){
    if(which==='pantry'||which==='cart')assert.match(await p.locator('#wallet').innerText(),/우유빵 0 \/ 1개/);
    if(which==='clinic')assert.match(await p.locator('#wallet').innerText(),/우유빵 1 \/ 2개/);
    await choose(which==='gift'?'clinic':which,'selected');
    if(which==='cart'&&mode==='keys'){
     const saved=await raw();await tap(p.locator('#clearSupply'));assert.equal(await p.locator('#mapSupplies').isHidden(),true);
     await tab('모험수첩');await tap(p.locator('#taskMap'));assert.equal(await p.locator('#mapSupplies').isHidden(),true);assert.deepEqual(await raw(),saved);
     await tab('모험수첩');await choose('cart','reselected');
    }
   }else assert.equal(await p.locator('#supplyMap').count(),0);
   await closeBook();
   if(which==='pantry'){
    await travel('RDRRU');await p.waitForTimeout(350);assert.equal((await raw()).scene,'bakery');await openBook();assert.equal(await p.locator('#chapterTitle').textContent(),chapter);
    if(!before){await tab('지도');assert.equal(await p.locator('#supplyPlaces [data-supply=pantry]').getAttribute('aria-pressed'),'true');assert.match(await p.locator('#routeInk').innerText(),/빵집 진열대/);await chart('arrived-map');}
    await closeBook();await travel('UUUU');await buyBread();await snap('bought');await food();await snap('ate');await buyBread();await snap('restocked');
    await travel('DDDDD');await p.waitForTimeout(350);assert.equal((await raw()).scene,'hub');await travel('LLUL');
   }else if(which==='cart'){
    await travel('RDRRR');let saved=await raw();await inspect();assert.deepEqual(await raw(),{...saved,purse:{...saved.purse,gold:saved.purse.gold-2,bun:true}});await snap('bought');await food();await snap('ate');
    saved=await raw();await inspect();assert.deepEqual(await raw(),{...saved,purse:{...saved.purse,gold:saved.purse.gold-2,bun:true}});await snap('restocked');
   }else{
    if(which==='clinic'){
     await travel('LUUUU');await p.waitForTimeout(350);assert.equal((await raw()).scene,'dispensary');await openBook();
     if(!before){await tab('지도');assert.equal(await p.locator('#supplyPlaces [data-supply=clinic]').getAttribute('aria-pressed'),'true');await chart('arrived-map');}
     await closeBook();await travel('UUUUURRR');
    }else await travel('RRRRR');
    const saved=await raw();await inspect();assert.deepEqual(await raw(),{...saved,relief:{...saved.relief,flask:'full'}});await snap('dose');
    if(which==='clinic'){await travel('DDDLLLDDDD');await p.waitForTimeout(350);assert.equal((await raw()).scene,'ashmarket');assert.deepEqual((await raw()).p,{x:19,y:9});}
   }
   await openBook();const final=await snap('finished');assert.equal(await p.locator('#chapterTitle').textContent(),chapter);
   if(which==='pantry'||which==='cart'){assert.equal(final.purse.gold,earned.purse.gold-4);assert.ok(final.purse.bun);assert.equal(final.hp,Number(await p.locator('#hp').getAttribute('aria-valuemax')));assert.equal(await p.locator('#eat').isDisabled(),true);}
   if(!before){
    if(which==='pantry'||which==='cart')assert.equal(await p.locator('#supplyMap').isHidden(),true);
    await tab('지도');assert.equal(await p.locator('#clearSupply').isHidden(),true,'a filled request ends without turning into another purchase');
   }
   await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);results.push({mode,which});console.log(mode+' '+which+' passed');
  }catch(error){await snap('failure').catch(()=>{});throw error;}
  finally{await writeFile(out+'/'+mode+'-'+which+'.json',JSON.stringify({before,mode,which,earned,stages,errors},null,2));await c.close();}
 }
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify({before,results},null,2));}
