// Native browser controls with explicit save/gamepad/focus fixtures; not a blind human playtest.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const base=(process.env.BASE||process.argv[2]||'http://127.0.0.1:4178').replace(/\/$/,'')+'/',key='butter.elias-treasures.v1';
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-controls62';fs.mkdirSync(out,{recursive:true});
const safe={v:1,scene:'hub',p:{x:12,y:8},face:'up',owned:['staff','bow','sword'],equipped:'bow'};
const guard={v:1,scene:'works',p:{x:6,y:9},face:'down',owned:['staff'],equipped:'staff',cleared:['yard','yard-drone']};
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});try{
 for(const phone of [false,true]){
  const context=await browser.newContext({ignoreHTTPSErrors:process.env.IGNORE_HTTPS_ERRORS==='1',viewport:phone?{width:412,height:785}:{width:840,height:550},isMobile:phone,hasTouch:phone});
  const p=await context.newPage(),errors=[],label=phone?'touch':'keys';p.on('pageerror',e=>errors.push(e.message));
  // Read-only traces of committed shots and the running state; no game decisions are replaced.
  await p.route('**/worldtree-journey.js*',async route=>{
   const response=await route.fetch();let body=await response.text();
   body=body.replace('s.shotReady=s.clock+.28;',"(globalThis.__shots??=[]).push(s.clock);s.shotReady=s.clock+.28;")
    .replace('export function tick(s,elapsed,held=null){','export function tick(s,elapsed,held=null){globalThis.__journey=s;');
   await route.fulfill({response,body});
  });
  await p.addInitScript(()=>{window.__pad={id:'test standard pad',index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.__pad]});});
  await p.goto(base+'worldtree.html?v=steady62&trial=cave');await p.locator('main[aria-busy=false]').waitFor();
  async function seed(raw){await p.evaluate(({key,raw})=>{localStorage.setItem(key,JSON.stringify(raw));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,raw});await p.goto(base+'worldtree.html?v=steady62');await p.locator('main[aria-busy=false]').waitFor();await p.waitForFunction(()=>!!window.__journey);}
  const shots=()=>p.evaluate(()=>window.__shots?.length||0);
  const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const capture=name=>p.screenshot({path:path.join(out,label+'-'+name+'.png')});
  const cdp=await context.newCDPSession(p);
  const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([id,x,y])=>({id,x,y}))});
  async function buttonPoint(id){const r=await p.locator(id).boundingBox();return [r.x+r.width/2,r.y+r.height/2];}
  await seed(guard);await p.keyboard.press('KeyZ');await p.waitForTimeout(140);await capture('hit');
  assert.equal(await p.evaluate(()=>__journey.foes[0].hp),2);
  await seed(safe);
  if(phone){const xy=await buttonPoint('#thumbAttack');await touch('touchStart',[[0,...xy]]);}
  else await p.keyboard.down('KeyZ');
  await p.waitForTimeout(1200);const held=await shots();assert.ok(held>=4&&held<=6,label+' held shots '+held);
  if(phone)await touch('touchEnd',[]);else await p.keyboard.up('KeyZ');
  await p.waitForTimeout(450);assert.equal(await shots(),held,label+' stopped on release');
  assert.ok(await p.evaluate(()=>__shots.every((t,i)=>!i||t-__shots[i-1]>=.28-1e-8)),'unchanged firing cadence');
  if(phone){
   const xy=await buttonPoint('#thumbAttack');await touch('touchStart',[[0,...xy]]);await p.waitForTimeout(150);
   await touch('touchMove',[[0,xy[0]-100,xy[1]-100]]);const released=await shots();await p.waitForTimeout(500);assert.equal(await shots(),released,'dragging away cancels');await touch('touchEnd',[]);
   await touch('touchStart',[[0,...xy]]);await p.waitForTimeout(100);await touch('touchCancel',[]);const cancelled=await shots();await p.waitForTimeout(450);assert.equal(await shots(),cancelled,'cancel clears capture');
  }else{
   await p.keyboard.down('KeyZ');await p.keyboard.down('Space');await p.waitForTimeout(350);await p.keyboard.up('KeyZ');
   const both=await shots();await p.waitForTimeout(400);assert.ok(await shots()>both,'remaining held source fires');await p.keyboard.up('Space');
  }
  await p.keyboard.down('KeyZ');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.locator('#book[open]').waitFor();
  const paused=await shots();await p.waitForTimeout(350);await p.keyboard.press('Escape');await p.waitForTimeout(450);assert.equal(await shots(),paused,'menu cancels a held shot until a fresh press');await p.keyboard.up('KeyZ');
  await p.keyboard.down('KeyZ');await p.waitForTimeout(120);await p.locator('#swap').click();await p.locator('#quickGear[open]').waitFor();const gearPaused=await shots();await p.locator('#quickClose').click();await p.waitForTimeout(420);assert.equal(await shots(),gearPaused);await p.keyboard.up('KeyZ');
  await p.keyboard.down('KeyZ');await p.waitForTimeout(120);await p.evaluate(()=>window.dispatchEvent(new Event('blur')));const blurred=await shots();await p.waitForTimeout(450);assert.equal(await shots(),blurred,'blur handler cancels fire (event fixture in headless Chromium)');await p.keyboard.up('KeyZ');
  // Standard gamepad fixture: held A, release, and LB food without entering START.
  await seed({...safe,hp:2,purse:{bun:true}});await p.waitForTimeout(850);
  const pad=(index,pressed)=>p.evaluate(({index,pressed})=>{__pad.buttons[index]={pressed,value:pressed?1:0};},{index,pressed});
  await pad(0,true);await p.waitForTimeout(930);assert.ok(await shots()>=3);await pad(0,false);const released=await shots();await p.waitForTimeout(400);assert.equal(await shots(),released);
  await pad(0,true);await p.waitForTimeout(100);await p.evaluate(()=>__pad.connected=false);await p.waitForTimeout(40);const unplugged=await shots();await p.waitForTimeout(400);assert.equal(await shots(),unplugged,'disconnect cancels held gamepad fire');await p.evaluate(()=>__pad.connected=true);await p.waitForTimeout(900);assert.equal(await shots(),unplugged,'held reconnect waits for neutral');await pad(0,false);await p.waitForTimeout(40);
  await pad(4,true);await p.waitForFunction(()=>__journey.hp===4);await pad(4,false);assert.equal((await saved()).purse.bun,false);
  await seed({...safe,hp:2,purse:{bun:true}});await capture('food');
  if(phone)await p.locator('#snack').tap();else await p.keyboard.press('KeyH');
  await p.waitForFunction(()=>__journey.hp===4);assert.equal((await saved()).purse.bun,false);assert.equal(await p.locator('#book').evaluate(e=>e.open),false);
  await p.reload();await p.locator('main[aria-busy=false]').waitFor();assert.equal((await saved()).hp,4);assert.equal(await p.locator('#snack').isVisible(),false);
  await seed({...safe,hp:5,purse:{bun:true}});assert.ok(await p.locator('#snack').isDisabled());await p.keyboard.press('KeyH');assert.ok((await saved()).purse.bun);
  // Down is blocked beside the lava wall. Death must clear both held sources.
  await seed({v:1,scene:'hearth',p:{x:12,y:7},face:'down',owned:['staff','bow'],equipped:'bow',water:{spring:true},hp:1});
  if(phone){await touch('touchStart',[[0,...await buttonPoint('[data-face=down]')],[1,...await buttonPoint('#thumbAttack')]]);}else{await p.keyboard.down('ArrowDown');await p.keyboard.down('KeyZ');}
  await p.waitForFunction(()=>__journey.recoveryUntil>__journey.clock,{},{timeout:12000});await capture('recover');const count=await shots();
  await p.waitForTimeout(1200);assert.deepEqual((await saved()).p,{x:7,y:14});assert.equal(await shots(),count,'recovery clears shooting');assert.equal((await saved()).hp,5);
  if(phone){await touch('touchEnd',[]);await p.locator('[data-face=right]').tap();}else{await p.keyboard.up('ArrowDown');await p.keyboard.up('KeyZ');await p.keyboard.press('ArrowRight');}await p.waitForTimeout(180);assert.deepEqual((await saved()).p,{x:8,y:14});
  const boss={v:1,scene:'heartwell',p:{x:12,y:12},owned:['staff','bow','sword','rope','shroud','crown'],equipped:'crown',hp:2,purse:{bun:true},witch:{ring:true,ties:['reeds','rootspan']},court:{inside:true,glass:true,procession:true},root:{altar:true,shown:true,cooled:true,crossed:true},water:{spring:true,rubble:true}};
  for(const width of [320,412]){
   await p.setViewportSize({width,height:740});await seed(boss);assert.ok(await p.locator('#bossStatus').isVisible(),'boss fixture rendered');await capture('boss-'+width);
   const overlap=await p.evaluate(()=>{const b=document.querySelector('#bossStatus').getBoundingClientRect();return ['.vitals','.slots'].some(q=>{const r=document.querySelector(q).getBoundingClientRect();return Math.min(b.right,r.right)>Math.max(b.left,r.left)&&Math.min(b.bottom,r.bottom)>Math.max(b.top,r.top);});});assert.equal(overlap,false,'boss HUD overlaps at '+width);
  }
  assert.deepEqual(errors,[]);console.log(label,'held/released/cancelled fire, menus, blur event fixture, standard-pad fixture, food/reload, death/control and narrow HUD passed');await context.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
