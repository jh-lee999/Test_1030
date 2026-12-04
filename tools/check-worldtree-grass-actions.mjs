import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// Normal inputs from one complete earned save. No live model, item, position,
// combat-clock or coin edits; the known route is one step onto the cut patch.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-grass97/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
assert.ok(process.env.CHECKPOINT_FILE,'Pass the entire actually earned fenroad grass approach save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'fenroad');assert.deepEqual(earned.p,{x:7,y:6});assert.equal(earned.face,'right');assert.equal(earned.equipped,'rope');
assert.ok(earned.owned.includes('sword')&&earned.purse.cut.includes('foot/15,6')&&!earned.purse.cut.includes('fenroad/8,6'));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[],ledger={mode,before,checkpoint:process.env.CHECKPOINT_FILE};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>phone?l.tap():l.click();
 const saveShot=async name=>{await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});const s=await raw();await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(s,null,2));return s;};
 async function direction(face,x,y){
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x,y},{timeout:3000});await p.waitForTimeout(190);await ready();
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'folio96':'harvest97'));await ready();
  await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();assert.deepEqual(await raw(),earned);
  if(before){
   assert.equal(await p.locator('#inspect').isVisible(),false);ledger.approach=await saveShot('before-no-action');
   await p.keyboard.press('KeyE');await p.waitForTimeout(120);assert.ok(!(await raw()).purse.cut.includes('fenroad/8,6'));
   // Show that the old physical passage works after manually selecting its
   // sword. An absent contextual action is not a collision or door defect.
   if(phone){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic=sword]'));}else await p.keyboard.press('Digit3');
   if(phone)await activate(p.locator('#thumbUse'));else await p.keyboard.press('KeyX');
  }else{
   await p.waitForFunction(()=>!document.getElementById('inspect').hidden&&/검으로 풀 베기/.test(document.getElementById('inspect').innerText));
   const control=await p.locator('#inspect').boundingBox();assert.ok(control&&control.width>0&&control.height>0);
   for(const selector of ['.hud','.pad','.thumb']){
    const r=await p.locator(selector).boundingBox();if(r)assert.ok(control.x+control.width<=r.x||control.x>=r.x+r.width||control.y+control.height<=r.y||control.y>=r.y+r.height,selector+' leaves the action clear');
   }
   ledger.approach=await saveShot('action');assert.equal(ledger.approach.equipped,'rope');
   if(phone)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');
  }
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).purse.cut.includes('fenroad/8,6'),key,{timeout:3000});await ready();
  ledger.cut=await saveShot('cut');assert.equal(ledger.cut.equipped,'sword');assert.deepEqual(ledger.cut.p,earned.p);assert.equal(ledger.cut.purse.gold,earned.purse.gold);assert.equal(await p.locator('#inspect').isVisible(),false);
  await p.reload();await ready();assert.equal((await raw()).purse.gold,earned.purse.gold);assert.ok((await raw()).purse.cut.includes('fenroad/8,6'));assert.equal(await p.locator('#inspect').isVisible(),false);
  await direction('right',8,6);ledger.collected=await saveShot('collected');assert.equal(ledger.collected.purse.gold,earned.purse.gold+2);assert.ok(ledger.collected.purse.gathered.includes('fenroad/8,6'));
  await p.reload();await ready();await direction('left',7,6);await direction('right',8,6);
  if(phone)await activate(p.locator('#thumbUse'));else await p.keyboard.press('KeyE');
  await p.waitForTimeout(400);ledger.final=await raw();assert.equal(ledger.final.purse.gold,earned.purse.gold+2);assert.deepEqual(ledger.final.owned,earned.owned);assert.equal(ledger.final.hp,earned.hp);assert.deepEqual(ledger.final.archive,earned.archive);assert.deepEqual(ledger.final.witch,earned.witch);assert.deepEqual(errors,[]);
  console.log(mode+' '+(before?'frozen96 missing action/manual sword selection':'visible E owned-sword action')+' → cut-save reload → real step/2 coins → reload/revisit/no duplicate passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});throw e;}finally{ledger.errors=errors;await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));await ctx.close();}
}}finally{await browser.close();}
