import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs';

const root='/workspace/.worldtree-qa/review287',campaign='/workspace/.worldtree-qa/goal-run267';
const key='butter.elias-treasures.v1';
const names=await fs.readdir(campaign+'/records');
const sourceFile=campaign+'/records/'+names.find(name=>name.startsWith('864-')&&name.endsWith('.json'));
const source=JSON.parse(await fs.readFile(sourceFile,'utf8')).save;
assert.equal(source.scene,'rootLift');assert.deepEqual(source.p,{x:14,y:8});
assert.equal(source.equipped,'crown');assert.ok(source.upgrades.includes('crown'));
await fs.writeFile(root+'/source-whole-864.json',JSON.stringify(source,null,2)+'\n');
const modes={
 desktop:{width:960,height:640,mobile:false,quiet:false},
 portrait:{width:360,height:640,mobile:true,quiet:false},
 shortReduced:{width:568,height:320,mobile:true,quiet:true}
};
const plans=Object.keys(modes).flatMap(mode=>['early','return'].flatMap(scenario=>['before','after'].map(version=>({id:version+'-'+mode+'-'+scenario,mode,scenario,version}))));
let bank={rows:[],history:[]};
try{bank=JSON.parse(await fs.readFile(root+'/crown-ui.json','utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
const requested=process.argv[2]??'all';
const chosen=plans.filter(plan=>requested==='all'?!bank.rows.some(row=>row.id===plan.id&&row.ok):plan.id===requested);
assert.ok(chosen.length,'No remaining or matching cases');
const observer=`
import {progress as probeProgress287} from './worldtree-journey.js?v=contact264';
import {crownReturnReady as probeReady287} from './worldtree-crown-return.js?v=crown256';
export function fieldNotices(...args){
 const api=observedFieldNotices287(...args),place=api.place;
 const probe=globalThis.crownProbe287={frames:{},live:null,events:[],seen:new WeakSet()};
 api.place=function(s,...rest){
  const result=place(s,...rest),element=args[0];
  const rect=node=>{const r=node.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};};
  const facet=s.events.findLast(event=>event.type==='facet');
  const scout=s.foes.find(foe=>foe.id==='root-scout');
  const active=scout?.hp>0&&['wind','strike'].includes(scout.phase)&&scout.targets.some(p=>p.x===s.p.x&&p.y===s.p.y);
  const stage=s.focus&&active?(probeReady287(s)?'ready':facet&&s.crownPulseFacet===facet.t?'spent':'expired'):null;
  const paused=[...document.querySelectorAll('dialog')].some(dialog=>dialog.open);
  const value={clock:s.clock,p:{...s.p},hp:s.hp,focus:s.focus,stage,paused,
   facet:facet?.t,counterReady:!!probeReady287(s),equipped:s.equipped,
   scout:scout?{hp:scout.hp,phase:scout.phase,targets:structuredClone(scout.targets)}:null,
   pulses:s.pulses.map(shot=>({returned:!!shot.returned,start:shot.start,duration:shot.duration,to:{...shot.to}})),
   note:{visible:!element.hidden&&getComputedStyle(element).visibility!=='hidden',text:element.innerText,fit:element.dataset.fit,rect:rect(element),
    controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].map(rect).filter(box=>box.w&&box.h),
    field:rect(document.querySelector('#field'))}};
  probe.live=value;
  for(const event of s.events)if(!probe.seen.has(event)){probe.seen.add(event);probe.events.push(structuredClone(event));}
  if(stage&&!paused&&!probe.frames[stage])probe.frames[stage]={...value,whole:probeProgress287(s),field:document.querySelector('#field').toDataURL()};
  return result;
 };
 return api;
}
`;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin='http://127.0.0.1:'+(plan.version==='before'?'4180':'4178');
 let dir=root+'/crown-'+plan.id,attempt=1;
 for(;;){try{await fs.access(dir+'/result.json');dir=root+'/crown-'+plan.id+'-attempt'+(++attempt);}catch(error){if(error.code==='ENOENT')break;throw error;}}
 await fs.mkdir(dir,{recursive:true});
 const graph=JSON.parse(await fs.readFile(root+'/'+(plan.version==='before'?'before':'active')+'-graph.json','utf8'));
 const ctx=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:mode.mobile,hasTouch:mode.mobile,reducedMotion:mode.quiet?'reduce':'no-preference',
  recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},
  storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 const result={...plan,dir,viewport:mode,ok:false,errors:[],inputs:[],
  method:'Private source-aware replay. Import actual earned864 whole save once before first document through storageState. A read-only notice-placement wrapper observes existing clocks/foes/events/DOM; ordinary keys or touch raise/lower/attack/walk/START and real doors only. No init script,live actor/HP/foe/clock/phase/item/door/save writes,reset,reseed,merge,resurrection,autoaim or pathfinder. Leave the ordinary encounter by walking before whole-save reload. Not native267 campaign,blind-human fun,difficulty or realdeviceFPS evidence.'};
 let page;
 try{
  page=await ctx.newPage();const modules=new Map();
  page.on('pageerror',error=>result.errors.push(error.stack));
  page.on('response',response=>{const url=new URL(response.url()),name=url.pathname.split('/').at(-1);if(graph[name]){if(!modules.has(name))modules.set(name,new Set());modules.get(name).add(name+url.search);}});
  await page.route('**/worldtree-field-notices.js*',async route=>{
   const response=await route.fetch(),original=await response.text();
   assert.ok(original.includes('export function fieldNotices('));
   await route.fulfill({response,body:original.replace('export function fieldNotices(','function observedFieldNotices287(')+observer});
  });
  const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000});
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  await page.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-crown287':'crown287')+'&book=notes');await ready();await page.locator('#book[open]').waitFor();
  assert.deepEqual(await saved(),source);result.initialWholeExact=true;
  const selectors={close:'#closeBook',start:'#journal',use:'#thumbUse',attack:'#thumbAttack',left:'[data-face=left]',down:'[data-face=down]'};
  const keys={use:'KeyX',attack:'KeyZ',left:'ArrowLeft',down:'ArrowDown'},points={},cdp=mode.mobile?await ctx.newCDPSession(page):null;
  if(cdp)for(const[name,selector]of Object.entries(selectors)){
   const box=await page.locator(selector).boundingBox();assert.ok(box,name+' visible');assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=mode.width+1&&box.y+box.height<=mode.height+1);
   points[name]={x:box.x+box.width/2,y:box.y+box.height/2};
  }
  async function input(name,after=0){
   result.inputs.push({name,wall:Date.now()});
   if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,...points[name]}]});await page.waitForTimeout(20);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else if(keys[name])await page.keyboard.press(keys[name]);else await page.locator(selectors[name]).click();
   if(after)await page.waitForTimeout(after);
  }
  function checkLayout(sample){
   assert.equal(sample.note.visible,true);assert.equal(sample.note.fit,'true');
   const a=sample.note.rect,b=sample.note.field;
   assert.ok(a.x>=b.x-.1&&a.y>=b.y-.1&&a.x+a.w<=b.x+b.w+.1&&a.y+a.h<=b.y+b.h+.1,'notice stays in game viewport');
   const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
   assert.ok(sample.note.controls.every(box=>!overlap(a,box)),'notice leaves real controls clear');
  }
  await input('close');
  await page.waitForFunction(()=>crownProbe287.live?.scout?.phase==='wind',null,{polling:16,timeout:8000});
  if(plan.scenario==='return')await page.waitForFunction(()=>{
   const s=crownProbe287.live;return s?.pulses.some(shot=>!shot.returned&&shot.start<=s.clock&&shot.start+shot.duration-s.clock>.10&&shot.start+shot.duration-s.clock<.22);
  },null,{polling:10,timeout:8000});
  await input('use');
  await page.waitForFunction(()=>crownProbe287.frames.ready,null,{polling:10,timeout:4000});
  result.ready=await page.evaluate(()=>crownProbe287.frames.ready);checkLayout(result.ready);
  if(plan.version==='after')assert.match(result.ready.note.text,/왕관.*순간 반사[\s\S]*반짝이는 동안/);else assert.match(result.ready.note.text,/반사 자세/);
  const target=plan.scenario==='early'?'expired':'spent';
  await page.waitForFunction(stage=>!!crownProbe287.frames[stage],target,{polling:10,timeout:5000});
  result.target=await page.evaluate(stage=>crownProbe287.frames[stage],target);checkLayout(result.target);
  if(plan.version==='after')assert.match(result.target.note.text,plan.scenario==='early'?/반사 시간 끝/ :/한 번 반사/);
  else assert.match(result.target.note.text,/반사 자세/);
  if(mode.mobile&&plan.version==='after')assert.match(result.target.note.text,/도구로 내리기/);
  await page.screenshot({path:dir+'/target.png'});
  result.captureAfter=await page.evaluate(()=>crownProbe287.live);
  if(plan.scenario==='return'){
   await page.waitForFunction(()=>crownProbe287.live&&!crownProbe287.live.focus&&crownProbe287.live.scout?.hp===2,null,{timeout:5000});
   assert.equal((await saved()).hp,source.hp);result.returnHitConfirmed=true;
  }
  await input('start',30);await page.locator('#book[open]').waitFor();
  const clock=await page.evaluate(()=>crownProbe287.live.clock),atPause=await saved();await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>crownProbe287.live.clock),clock);assert.deepEqual(await saved(),atPause);result.pauseWholeExact=true;
  await input('close');await input('attack',200);
  await page.waitForFunction(()=>crownProbe287.live&&!crownProbe287.live.focus,null,{timeout:3000});
  result.ended=await page.evaluate(()=>crownProbe287.live);assert.equal(result.ended.note.visible,false,'an actual Staff attack ends the Crown guidance');
  for(const name of [...Array(5).fill('left'),...Array(2).fill('down'),...Array(5).fill('left'),...Array(4).fill('down')])await input(name,200);
  const escaped=await saved();assert.equal(escaped.scene,'rootCellar');assert.deepEqual(escaped.p,{x:12,y:4});
  await input('start',30);await page.locator('#book[open]').waitFor();result.save=await saved();
  assert.equal(result.save.hp,source.hp);assert.deepEqual(result.save.purse,source.purse);assert.deepEqual(result.save.root,source.root);
  result.events=await page.evaluate(()=>crownProbe287.events);
  assert.equal(result.events.filter(event=>event.type==='returnLight'&&event.normalPulse).length,plan.scenario==='return'?1:0);
  await page.reload();await ready();await input('start',30);await page.locator('#book[open]').waitFor();
  assert.deepEqual(await saved(),result.save);result.safeWholeReloadExact=true;
  assert.equal(modules.size,145);
  for(const[name,urls]of modules){assert.equal(urls.size,1,name);assert.ok(urls.has(graph[name].url),name);}
  result.canonicalModules=modules.size;result.moduleURLs=Object.fromEntries([...modules].map(([name,urls])=>[name,[...urls]]));
  for(const[name,sample]of Object.entries({ready:result.ready,[target]:result.target})){
   await fs.writeFile(dir+'/'+name+'-field.png',Buffer.from(sample.field.split(',')[1],'base64'));delete sample.field;
  }
  assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(error){
  result.error=error.stack;
  if(page)try{result.failedProbe=await page.evaluate(()=>globalThis.crownProbe287);delete result.failedProbe?.seen;result.save=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);await page.screenshot({path:dir+'/failure.png'});}catch{}
 }finally{
  const video=page?.video();await ctx.close();if(video)await video.saveAs(dir+'/native.webm');
  await fs.writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');
  const previous=bank.rows.findIndex(row=>row.id===plan.id);if(previous>=0)bank.history.push(bank.rows.splice(previous,1)[0]);bank.rows.push(result);
  await fs.writeFile(root+'/crown-ui.json',JSON.stringify(bank,null,2)+'\n');
  console.log(JSON.stringify({id:plan.id,ok:result.ok,error:result.error}));
 }
 if(!result.ok){process.exitCode=1;break;}
}}
finally{await browser.close();}
