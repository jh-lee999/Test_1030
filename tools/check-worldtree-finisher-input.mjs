import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR,before=process.env.BEFORE==='1';assert.ok(out);
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true]],key='butter.elias-treasures.v1',records=[];
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [mode,width,height,touch]of modes){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(mode))continue;
 for(const kind of ['tap','latest','modal']){
  const id=mode+'-'+kind,fixture={v:1,scene:'works',p:{x:10,y:8},face:'up',owned:['staff','bow'],equipped:'bow',intro:3};
  const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='quiet'?'reduce':'no-preference'});
  await ctx.addInitScript(({key,fixture})=>{if(!sessionStorage.getItem('tap168-fixture')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('tap168-fixture','yes');}},{key,fixture});
  await ctx.addInitScript(()=>{window.tapCheck={events:[],commands:[],live:null};});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/worldtree-journey.js*',async route=>{
   const response=await route.fetch();let source=await response.text();
   for(const name of ['tick','pressDirection'])source=source.replace('export function '+name+'(','function observed_'+name+'(');
   source+=`\nconst tapEvents=new WeakSet();
function readTap(s){const v=window.tapCheck;if(!v)return;v.live={clock:s.clock,p:{...s.p},face:s.face,finisher:s.finisher&&structuredClone(s.finisher),motion:!!s.motion,turn:s.turn&&{...s.turn},hp:s.hp,foes:s.foes.map(e=>({id:e.id,hp:e.hp,hurtUntil:e.hurtUntil??0}))};for(const e of s.events)if(!tapEvents.has(e)){tapEvents.add(e);v.events.push(structuredClone(e));}}
export function tick(...args){const r=observed_tick(...args);readTap(args[0]);return r;}
export function pressDirection(...args){const s=args[0],during=!!s.finisher,age=during?s.clock-s.finisher.start:null,r=observed_pressDirection(...args);window.tapCheck?.commands.push({face:args[1],source:args[2],during,age,turn:s.turn&&{...s.turn},accepted:r,actorFace:s.face});readTap(s);return r;}\n`;
   await route.fulfill({response,body:source});
  });
  const cdp=touch?await ctx.newCDPSession(p):null;
  async function point(selector){const b=await p.locator(selector).boundingBox();assert.ok(b,selector);return{x:b.x+b.width/2,y:b.y+b.height/2};}
  async function tapAt(at){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...at,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const activate=async selector=>touch?tapAt(await point(selector)):p.locator(selector).click();
  async function direction(face,at){if(touch)await tapAt(at);else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));}
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  try{
   // The normal book deep link pauses play while device coordinates are read.
   // Setup latency must not become an unplanned wait next to a live attacker.
   await p.goto(base+'worldtree.html?v='+(before?'finisher167':'tap168')+'&book=notes');await ready();await p.locator('#book').waitFor();
   const left=touch?await point('[data-face=left]'):null,right=touch?await point('[data-face=right]'):null,journal=touch?await point('#journal'):null;
   const attackAt=touch?await point('#thumbAttack'):null,useAt=touch?await point('#thumbUse'):null;await activate('#closeBook');
   if(touch)await tapAt(attackAt);else await p.keyboard.press('KeyZ');
   await p.waitForFunction(()=>{const s=tapCheck.live,e=s?.foes.find(e=>e.id==='yard');return e?.hp===1&&s.clock>=e.hurtUntil+.01;},null,{timeout:4000});
   if(touch)await tapAt(useAt);else await p.keyboard.press('KeyX');
   await p.waitForFunction(()=>tapCheck.live?.finisher?.struck,null,{timeout:4000});
   if(kind==='latest')await direction('left',left);
   await direction('right',right);
   if(kind==='modal'){
    if(touch)await tapAt(journal);else await p.keyboard.press('Enter');await p.locator('#book').waitFor();await activate('#closeBook');
   }
   await p.waitForFunction(()=>tapCheck.live&&!tapCheck.live.finisher&&!tapCheck.live.motion,null,{timeout:4000});
   // With no held key or finger left, a further beat must not add another step.
   await p.waitForTimeout(220);await activate('#journal');await p.locator('#book').waitFor();
   const observed=await p.evaluate(()=>tapCheck),save=await raw(),commands=observed.commands;
   assert.equal(commands.length,kind==='latest'?2:1);assert.ok(commands.every(c=>c.during&&c.age>=.12&&c.age<.36),'all actual released inputs occurred within recovery');
   assert.ok(commands.every(c=>c.actorFace==='up'),'captured strike does not turn early');
   if(before)assert.ok(commands.every(c=>!c.accepted&&!c.turn));else assert.ok(commands.every(c=>c.accepted&&c.turn?.face===c.face));
   const moved=!before&&kind!=='modal';assert.deepEqual(save.p,{x:moved?11:10,y:8});assert.equal(save.face,moved?'right':'up');
   assert.equal(save.hp,5);assert.deepEqual(save.owned,fixture.owned);assert.equal(save.equipped,'bow');assert.equal(save.cleared.filter(id=>id==='yard').length,1);
   assert.equal(observed.events.filter(e=>e.type==='foeDown').length,1);assert.equal(observed.events.filter(e=>e.type==='finishImpact').length,1);
   assert.equal(observed.live.turn,null);assert.equal(observed.live.finisher,null);
   await writeFile(out+'/'+id+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));await p.screenshot({path:out+'/'+id+'.png'});
   await activate('#closeBook');await p.reload();await ready();await activate('#journal');await p.locator('#book').waitFor();assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
   const record={id,before,fixture,authoredFixture:true,observed,save,wholeReload:true,errors};records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));
   console.log(id+': actual released recovery input '+(moved?'walked exactly once':kind==='modal'?'cleared by START':'reproduced old loss')+'; one reward and whole reload passed');
  }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),observed:await p.evaluate(()=>tapCheck),save:await raw(),errors},null,2));throw e;}
  finally{await ctx.close();}
 }
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,seededOncePerContext:true,liveGameplayWrites:false,records},null,2));
