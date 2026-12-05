import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Whole earned checkpoint once per context. Only normal UI input and DOM/save
// observations; no live actor writes, model imports or game-clock changes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Supply the whole earned covered-winch checkpoint');
const seed=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(seed.scene,'entry');assert.deepEqual(seed.p,{x:16,y:11});assert.ok(seed.rig.exposed&&!seed.rig.open);
const before=!!process.env.BEFORE,base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-winch154/native';await mkdir(out,{recursive:true});
const modes={keys:[960,640,false],touch:[412,785,true],small:[360,640,true],landscape:[785,412,true],reduced:[568,320,true]};
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||Object.keys(modes).join(',')).split(','))for(const early of [true,false]){
 const[w,h,touch]=modes[mode],c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await c.addInitScript(({key,seed})=>{
  if(!sessionStorage.getItem('winch154-earned')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('winch154-earned','yes');}
  window.pinTiming={notices:[],menus:[]};new MutationObserver(()=>{if(document.querySelector('[data-notice-body]')?.textContent.includes('핀이 빠졌다')&&!pinTiming.notices.length)pinTiming.notices.push(performance.now());}).observe(document,{childList:true,subtree:true,characterData:true});
  addEventListener('keydown',e=>{if(e.code==='Enter')pinTiming.menus.push(performance.now());},true);
  addEventListener('pointerdown',e=>{if(e.target.closest('#journal'))pinTiming.menus.push(performance.now());},true);
 },{key,seed});
 const p=await c.newPage(),errors=[],tag=mode+'-'+(early?'early':'complete'),stages=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 async function act(key){if(touch)await p.locator({ArrowDown:'[data-face=down]',ArrowRight:'[data-face=right]',ArrowUp:'[data-face=up]',Space:'#thumbRanged'}[key]).tap();else await p.keyboard.press(key);}
 async function pause(){if(touch)await p.locator('#journal').tap();else await p.keyboard.press('Enter');await p.locator('#book').waitFor();}
 async function snap(name){const save=await raw();stages.push({name,save,objective:await p.locator('#objective').innerText(),timing:await p.evaluate(()=>pinTiming)});await p.screenshot({path:out+'/'+tag+'-'+name+'.png'});await writeFile(out+'/'+tag+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));return save;}
 try{
  await p.goto(base+'worldtree.html?v='+(before?'shop153':'winch154'));await ready();assert.deepEqual(await raw(),seed);
  for(const key of ['ArrowDown','ArrowRight','ArrowRight','ArrowUp']){await act(key);await p.waitForTimeout(220);}
  assert.deepEqual((await raw()).p,{x:18,y:11});await act('Space');await p.waitForFunction(()=>document.querySelector('[data-notice-body]')?.textContent.includes('핀이 빠졌다'));
  if(!early)await p.waitForTimeout(850);await pause();const hit=await snap('after-hit');
  assert.equal(hit.rig.open,!before||!early);assert.equal(hit.revealed.includes('entry'),!before||!early);
  if(early)assert.match(stages[0].objective,before?/제동핀 풀기/:/셔터가 올라가면/,'capture during the original unfinished fall');
  await p.reload();await ready();await pause();const reloaded=await snap('reload');
  await p.locator('#closeBook')[touch?'tap':'click']();await p.waitForTimeout(1100);await pause();const later=await snap('resumed');
  assert.deepEqual(later,reloaded);assert.equal(later.rig.open,!before||!early);assert.deepEqual(errors,[]);
  results.push({mode,early,hit,reloaded,later,errors});console.log(tag+': '+(before&&early?'reproduced lost pin hit':'pin state and whole reload preserved'));
 }catch(error){await p.screenshot({path:out+'/'+tag+'-failure.png'}).catch(()=>{});throw error;}
 finally{await writeFile(out+'/'+tag+'.json',JSON.stringify({before,seed,stages,errors},null,2));await c.close();}
}
 if(!before)for(const mode of Object.keys(modes)){const pair=results.filter(r=>r.mode===mode);if(pair.length===2)assert.deepEqual(pair[0].later,pair[1].later,'early reload equals the naturally completed whole result: '+mode);}
}finally{await b.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
