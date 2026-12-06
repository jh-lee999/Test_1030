import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR,before=process.env.BEFORE==='1';
assert.ok(out);assert.ok(process.env.EARNED_SAVE,'use a whole actually earned checkpoint');
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
assert.ok(earned.owned.includes('shroud')&&earned.owned.includes('crown'));
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true]],records=[];
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [mode,width,height,touch]of modes){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(mode))continue;
 for(const item of ['shroud','crown'])for(const end of ['attack','equip']){
  const id=mode+'-'+item+'-'+end,ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='quiet'?'reduce':'no-preference'});
  await ctx.addInitScript(({key,earned})=>{
   if(!sessionStorage.getItem('stance169-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('stance169-earned','yes');}
   window.stanceCheck={trace:[],live:null};
  },{key,earned});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/worldtree-field-notices.js*',async route=>{
   const response=await route.fetch();let source=await response.text();source=source.replace('export function fieldNotices(','function observed_fieldNotices(');
   source+=`\nexport function fieldNotices(...args){const api=observed_fieldNotices(...args),show=api.show;api.show=function(s,...rest){const result=show(s,...rest),v={clock:s.clock,p:{...s.p},hp:s.hp,worn:s.worn,focus:s.focus,equipped:s.equipped,message:s.message,until:s.messageUntil,melee:!!s.melee,paused:!!rest[1],hidden:args[0].hidden};window.stanceCheck.live=v;const list=window.stanceCheck.trace;if(list.length<400)list.push(v);return result;};return api;}\n`;
   await route.fulfill({response,body:source});
  });
  const cdp=touch?await ctx.newCDPSession(p):null;
  async function point(selector){const b=await p.locator(selector).boundingBox();assert.ok(b,selector);return{x:b.x+b.width/2,y:b.y+b.height/2};}
  async function tap(at){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...at,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  const ui=()=>p.evaluate(()=>{const n=document.getElementById('fieldNotice'),speech=document.getElementById('speech'),r=n.getBoundingClientRect();return{live:stanceCheck.live,trace:stanceCheck.trace,visible:!n.hidden&&getComputedStyle(n).visibility!=='hidden',text:n.innerText,rect:{x:r.x,y:r.y,w:r.width,h:r.height},speechVisible:!speech.hidden};});
  try{
   await p.goto(base+'worldtree.html?v='+(before?'tap168':'stance169')+'&book=notes');await ready();await p.locator('#book').waitFor();
   const useAt=touch?await point('#thumbUse'):null,attackAt=touch?await point('#thumbAttack'):null,swapAt=touch?await point('#swap'):null;
   if(touch)await tap(await point('#closeBook'));else await p.keyboard.press('Escape');
   await p.locator('#book').waitFor({state:'hidden'});
   let bowAt;
   if(touch){
    await tap(swapAt);await p.locator('#quickGear').waitFor();bowAt=await point('#quickChoices [data-relic=bow]');await tap(await point('#quickChoices [data-relic='+item+']'));
   }else await p.keyboard.press(item==='shroud'?'Digit5':'Digit6');
   await p.waitForFunction(({key,item})=>JSON.parse(localStorage.getItem(key)).equipped===item,{key,item},{timeout:3000});
   const equipped=await raw();assert.equal(equipped.equipped,item);
   if(touch)await tap(useAt);else await p.keyboard.press('KeyX');
   await p.waitForFunction(item=>{const s=stanceCheck.live;return s?.equipped===item&&(item==='shroud'?s.worn:s.focus)&&!document.getElementById('fieldNotice').hidden&&getComputedStyle(document.getElementById('fieldNotice')).visibility!=='hidden';},item,{timeout:3000});
   const active=await ui();assert.equal(active.visible,true);assert.match(active.text,item==='shroud'?/수의 착용/:/반사 자세/);assert.equal(active.speechVisible,false);
   if(end==='attack'){if(touch)await tap(attackAt);else await p.keyboard.press('KeyZ');}
   else if(touch){await tap(swapAt);await p.locator('#quickGear').waitFor();await tap(bowAt);}
   else await p.keyboard.press('Digit2');
   await p.waitForFunction(({item,end})=>{const s=stanceCheck.live;return s&&!(item==='shroud'?s.worn:s.focus)&&(end==='attack'?stanceCheck.trace.some(v=>v.melee):s.equipped==='bow');},{item,end},{timeout:3000});
   await p.locator('#quickGear').waitFor({state:'hidden'});
   await p.waitForFunction(before=>{const s=stanceCheck.live,n=document.getElementById('fieldNotice');return s&&!s.paused&&(!n.hidden&&getComputedStyle(n).visibility!=='hidden')===before;},before,{timeout:3000});
   const ended=await ui();assert.equal(ended.live.paused,false);assert.ok(ended.live.clock<ended.live.until,'measure before the original notice expires');assert.equal(ended.live.message,active.live.message);
   assert.equal(ended.visible,before,'old build reproduces the stale mode; new build hides it immediately');assert.equal(ended.speechVisible,false);
   assert.deepEqual(ended.live.p,earned.p);assert.equal(ended.live.hp,earned.hp);
   await p.screenshot({path:out+'/'+id+'.png'});await writeFile(out+'/'+id+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
   if(touch)await tap(await point('#journal'));else await p.keyboard.press('Enter');await p.locator('#book').waitFor();
   const save=await raw();assert.equal(save.equipped,end==='attack'?item:'bow');assert.equal(save.worn,false);assert.deepEqual(save.purse,earned.purse);
   assert.deepEqual(save.owned,earned.owned);assert.deepEqual(save.root,earned.root);assert.equal(save.hp,earned.hp);
   await p.reload();await ready();if(touch)await tap(await point('#journal'));else await p.keyboard.press('Enter');await p.locator('#book').waitFor();assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
   const record={id,before,sourceAware:true,earnedCheckpoint:process.env.EARNED_SAVE,seededOncePerContext:true,liveGameplayWrites:false,active,ended,save,wholeReload:true,errors};
   records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': active → '+(before?'stale notice reproduced':'inactive notice hidden')+'; whole save/reload passed');
  }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),ui:await ui(),save:await raw(),errors},null,2));throw e;}
  finally{await ctx.close();}
 }
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records},null,2));
