import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Whole earned checkpoints once per context; native UI input only. The virtual
// standard pad exercises UI polling, not a physical controller or blind play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/',before=!!process.env.BEFORE;
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-shop153/native';await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_FILE,'Supply the whole earned pre-purchase hub checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'hub');assert.deepEqual(earned.p,{x:12,y:6});assert.equal(earned.purse.gold,2);assert.equal(earned.hp,1);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
const cases={keys:[960,640,false],touch:[412,785,true],small:[360,640,true],landscape:[785,412,true],reduced:[568,320,true],pad:[960,640,false]};
try{for(const mode of(process.env.MODES||Object.keys(cases).join(',')).split(',')){
 const[w,h,touch]=cases[mode],c=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await c.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('shop153-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('shop153-earned','yes');}
  window.shopPad={buttons:Array(17).fill(false),serial:0,consumed:0};
  Object.defineProperty(navigator,'getGamepads',{value:()=>{const v=shopPad;v.consumed=v.serial;return [{id:'shop153 virtual standard',index:0,connected:true,mapping:'standard',axes:[0,0],buttons:v.buttons.map(pressed=>({pressed,touched:pressed,value:pressed?1:0})),timestamp:performance.now()}];}});
 },{key,earned});
 const p=await c.newPage(),errors=[],stages=[],cdp=touch?await c.newCDPSession(p):null;p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 async function pad(button){const serial=await p.evaluate(button=>{shopPad.buttons.fill(false);if(button!==null)shopPad.buttons[button]=true;return ++shopPad.serial;},button);await p.waitForFunction(n=>shopPad.consumed>=n,serial);await p.waitForTimeout(35);}
 async function press(which){
  if(mode==='pad'){await pad({left:14,right:15,inspect:1,confirm:0,close:1,food:4}[which]);await pad(null);}
  else if(touch)await p.locator({left:'[data-face=left]',right:'[data-face=right]',inspect:'#inspect',confirm:'#pantry [data-buy=bread]',close:'#pantry [data-close]',food:'#snack'}[which]).tap();
  else await p.keyboard.press({left:'ArrowLeft',right:'ArrowRight',inspect:'KeyE',confirm:'KeyZ',close:'Escape',food:'KeyH'}[which]);
 }
 async function snap(label){stages.push({label,save:await raw(),open:await p.locator('#pantry').evaluate(e=>e.open)});await p.screenshot({path:out+'/'+mode+'-'+label+'.png'});}
 try{
  await p.goto(base+'worldtree.html?v='+(before?'handoff152':'shop153'));await ready();assert.deepEqual(await raw(),earned);
  await press('left');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).p.x===11,key);await p.waitForTimeout(170);
  const offered=await raw();assert.equal(offered.purse.gold,2);const label=await p.locator('#inspect').innerText();await press('inspect');
  if(before){assert.equal(await p.locator('#pantry').evaluate(e=>e.open),false);assert.equal((await raw()).purse.gold,0);}
  else{
   await p.locator('#pantry').waitFor();assert.match(label,/가격표/);assert.deepEqual(await raw(),offered,'opening stock cannot spend');
   assert.equal(await p.locator('#pantryHeading').innerText(),'에슈르의 빵수레');assert.equal(await p.locator('#pantry [data-buy=wrap]').isVisible(),false);
   await p.waitForTimeout(300);assert.deepEqual(await raw(),offered);await snap('offer');
   if(mode==='pad'){await pad(12);await pad(null);assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-close')),true);await pad(13);await pad(null);assert.equal(await p.evaluate(()=>document.activeElement.dataset.buy),'bread');}
   await press('close');await p.locator('#pantry').waitFor({state:'hidden'});assert.deepEqual(await raw(),offered,'cancel keeps the whole earned state');
   if(mode==='touch'){
    const point=async(selector,id)=>{const r=await p.locator(selector).boundingBox();return {id,x:r.x+r.width/2,y:r.y+r.height/2};};
    const first=await point('#thumbAttack',1),second=await point('#inspect',2);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first]});await p.waitForTimeout(60);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[first,second]});await p.waitForTimeout(45);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.locator('#pantry').waitFor();assert.deepEqual(await raw(),offered,'second-finger stock opening cannot buy');
   }else await press('inspect');
   await p.locator('#pantry').waitFor();await press('confirm');
  }
  const bought=await raw();assert.deepEqual(bought,{...offered,purse:{...offered.purse,gold:0,bun:true}});
  if(!before){assert.equal(await p.locator('#pantry [data-buy=bread]').isDisabled(),true);await press('close');await p.locator('#pantry').waitFor({state:'hidden'});}
  await press('food');const healed=await raw();assert.deepEqual(healed,{...bought,hp:3,purse:{...bought.purse,bun:false}});
  await press('inspect');if(!before){await p.locator('#pantry').waitFor();assert.equal(await p.locator('#pantry [data-buy=bread]').isDisabled(),true);await snap('no-funds');await press('close');}
  assert.deepEqual(await raw(),healed);await press('right');await p.waitForTimeout(200);assert.equal((await raw()).p.x,12);await press('left');await p.waitForTimeout(200);
  const final=await raw();await p.reload();await ready();assert.deepEqual(await raw(),final,'ordinary reload preserves the actual paid meal');assert.deepEqual(errors,[]);
  await snap('reload');results.push({mode,final,errors});console.log(mode+': open/cancel/explicit purchase/food/reload passed');
 }catch(error){await snap('failure').catch(()=>{});throw error;}
 finally{await writeFile(out+'/'+mode+'.json',JSON.stringify({before,earned,stages,errors},null,2));if(cdp)await cdp.detach();await c.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
