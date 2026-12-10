import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs';

const root='/workspace/.worldtree-qa/review289',campaign='/workspace/.worldtree-qa/goal-run267',key='butter.elias-treasures.v1';
const sourceFile=(await fs.readdir(campaign+'/records')).find(n=>n.startsWith('937-')&&n.endsWith('.json'));
const source=JSON.parse(await fs.readFile(campaign+'/records/'+sourceFile,'utf8')).save;
assert.equal(source.scene,'basaltRun');assert.deepEqual(source.p,{x:8,y:12});assert.equal(source.face,'down');assert.deepEqual(source.earth.basaltRun.stone,source.p);assert.ok(source.patrolDown.includes('cave-pebble'));
await fs.writeFile(root+'/source-whole-937.json',JSON.stringify(source,null,2)+'\n');
const modes={desktop:{width:960,height:640,mobile:false,quiet:false},portrait:{width:360,height:640,mobile:true,quiet:false},shortReduced:{width:568,height:320,mobile:true,quiet:true}};
const plans=Object.keys(modes).flatMap(mode=>['before','after'].map(version=>({id:version+'-'+mode,mode,version})));
let bank={rows:[],history:[]};try{bank=JSON.parse(await fs.readFile(root+'/slab-ui.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const requested=process.argv[2]??'all',chosen=plans.filter(p=>requested==='all'?!bank.rows.some(r=>r.id===p.id&&r.ok):p.id===requested);assert.ok(chosen.length,'No remaining or matching case');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin='http://127.0.0.1:'+(plan.version==='before'?'4180':'4178');
 let dir=root+'/slab-'+plan.id,attempt=1;for(;;){try{await fs.access(dir+'/result.json');dir=root+'/slab-'+plan.id+'-attempt'+(++attempt);}catch(e){if(e.code==='ENOENT')break;throw e;}}
 await fs.mkdir(dir,{recursive:true});const graph=JSON.parse(await fs.readFile(root+'/'+(plan.version==='before'?'before':'active')+'-graph.json','utf8'));
 const ctx=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:mode.mobile,hasTouch:mode.mobile,reducedMotion:mode.quiet?'reduce':'no-preference',recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 const result={...plan,dir,mode,ok:false,errors:[],inputs:[],stages:{},method:'Private source-aware normal-control replay. Import actually earned937 whole save once before first document via storageState. No init script or renderer/engine observer. Read only DOM and actual persisted save. Normal touch/keys,real slab glides,walking/doors/START and a safe NPC-room reload only. No live actor/HP/foe/clock/phase/item/door/save writes,reset,reseed,merge,resurrection,auto aim,pathfinder or midfight reload. Not the original native267 campaign,blind-human fun/difficulty,animation approval or realdeviceFPS evidence.'};
 let page;const modules=new Map();
 try{
  page=await ctx.newPage();page.on('pageerror',e=>result.errors.push(e.stack||e.message));page.on('response',response=>{const u=new URL(response.url()),name=u.pathname.split('/').at(-1);if(graph[name]){if(!modules.has(name))modules.set(name,new Set());modules.get(name).add(name+u.search);}});
  const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-slab289':'slab289')+'&book=notes');await ready();await page.locator('#book[open]').waitFor();assert.deepEqual(await saved(),source);result.initialWholeExact=true;
  const selectors={close:'#closeBook',start:'#journal',dash:'#thumbDash',up:'[data-face=up]',down:'[data-face=down]',left:'[data-face=left]',right:'[data-face=right]'},keys={dash:'KeyV',up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
  const points={},cdp=mode.mobile?await ctx.newCDPSession(page):null;
  if(cdp)for(const[name,selector]of Object.entries(selectors)){const b=await page.locator(selector).boundingBox();assert.ok(b,name+' visible');assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=mode.width+1&&b.y+b.height<=mode.height+1);points[name]={x:b.x+b.width/2,y:b.y+b.height/2};}
  async function input(name,after=0){result.inputs.push({name,wall:Date.now()});if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,...points[name]}]});await page.waitForTimeout(20);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else if(keys[name])await page.keyboard.press(keys[name]);else await page.locator(selectors[name]).click();if(after)await page.waitForTimeout(after);}
  const at=async(x,y,scene='basaltRun')=>page.waitForFunction(({k,x,y,scene})=>{const s=JSON.parse(localStorage.getItem(k));return s.scene===scene&&s.p.x===x&&s.p.y===y;},{k:key,x,y,scene},{polling:10,timeout:6000});
  const state=kind=>page.waitForFunction(kind=>document.getElementById('dash').dataset.state===kind,kind,{polling:10,timeout:2500});
  async function sample(name){
   const info=await page.evaluate(({mobile,k})=>{const button=document.getElementById(mobile?'thumbDash':'dash'),caption=document.querySelector('#thumbDash>span'),hint=document.getElementById('thumbDashHint'),rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};},textRect=n=>{const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height};};return{caption:caption.textContent,hint:hint.textContent,title:button.title,aria:button.getAttribute('aria-label'),state:button.dataset.state,disabled:button.disabled,button:rect(button),captionBox:textRect(caption),hintBox:hint.textContent?textRect(hint):null,field:rect(document.getElementById('field')),save:JSON.parse(localStorage.getItem(k))};},{mobile:mode.mobile,k:key});
   assert.equal(info.title,info.aria);assert.equal(info.disabled,false);const inside=(a,b)=>a.x>=b.x-1&&a.y>=b.y-1&&a.x+a.w<=b.x+b.w+1&&a.y+a.h<=b.y+b.h+1;assert.ok(inside(info.button,info.field));if(mode.mobile){assert.ok(inside(info.captionBox,info.button),'caption stays in actual button');if(info.hintBox)assert.ok(inside(info.hintBox,info.button),'hint stays in actual button');}
   result.stages[name]=info;return info;
  }
  const board=(info,active=false)=>{
   assert.equal(info.caption,plan.version==='after'?'돌판':'돌진');if(plan.version==='after'){assert.doesNotMatch(info.title,/접촉 타격|마무리 표시|방향키로 한 번 꺾기/);assert.match(info.title,/돌판/);assert.equal(info.hint,active?'이동 중':'밀기');}else assert.match(info.title,/방향키로 한 번 꺾기/);
  };
  await input('close',50);board(await sample('mounted'));await page.screenshot({path:dir+'/mounted.png'});
  await input('up',240);assert.deepEqual((await saved()).p,{x:8,y:12});await input('dash');await state('active');board(await sample('gliding'),true);await page.screenshot({path:dir+'/gliding.png'});
  await at(8,5);await state('ready');board(await sample('northRest'));
  await input('down',240);await input('dash');await at(8,12);await state('ready');
  await input('left',240);await input('left');await state('step');const off=await sample('steppingOff');assert.deepEqual(off.save.p,{x:8,y:12});assert.equal(off.caption,'돌진');if(plan.version==='after')assert.match(off.title,/총 돌진/);else assert.match(off.title,/돌판 밀기/);
  await at(7,12);await state('ready');const ground=await sample('ground');assert.equal(ground.caption,'돌진');assert.match(ground.title,/총 돌진.*접촉 타격.*방향키로 한 번 꺾기/);
  await input('right');await state('step');const onto=await sample('steppingOn');assert.deepEqual(onto.save.p,{x:7,y:12});assert.equal(onto.caption,plan.version==='after'?'돌판':'돌진');if(plan.version==='after'){assert.match(onto.title,/돌판 밀기/);assert.doesNotMatch(onto.title,/접촉 타격|마무리 표시|방향키로 한 번 꺾기/);}else assert.match(onto.title,/총 돌진/);
  await at(8,12);await state('ready');board(await sample('mountedAgain'));
  await input('left',240);await input('left',230);for(const name of ['left','left','left','down','down'])await input(name,230);
  await at(20,5,'gabiaHall');await input('start',30);await page.locator('#book[open]').waitFor();result.save=await saved();for(const k of ['hp','owned','upgrades','equipped','previous','purse','water','earth','root'])assert.deepEqual(result.save[k],source[k],k+' preserved');
  await page.reload();await ready();if(!await page.locator('#book').evaluate(e=>e.open))await input('start',30);await page.locator('#book[open]').waitFor();assert.deepEqual(await saved(),result.save);result.safeWholeReloadExact=true;
  assert.equal(modules.size,145);for(const[name,urls]of modules){assert.equal(urls.size,1,name);assert.ok(urls.has(graph[name].url),name);}result.canonicalModules=modules.size;result.moduleURLs=Object.fromEntries([...modules].map(([n,u])=>[n,[...u]]));assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(error){result.failure=error.stack;process.exitCode=1;if(page)try{await page.screenshot({path:dir+'/failure.png'});}catch{}}
 const video=page?.video();await ctx.close();if(video){result.video=await video.path();await fs.copyFile(result.video,dir+'/replay.webm');}await fs.writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');bank.history.push({id:plan.id,dir,ok:result.ok,failure:result.failure});bank.rows=bank.rows.filter(r=>r.id!==plan.id);bank.rows.push(result);await fs.writeFile(root+'/slab-ui.json',JSON.stringify(bank,null,2)+'\n');console.log(JSON.stringify({id:plan.id,ok:result.ok,failure:result.failure,dir}));if(!result.ok)break;
 }}finally{await browser.close();}
if(bank.rows.length===plans.length&&bank.rows.every(r=>r.ok)){
 const pairs=[];for(const mode of Object.keys(modes)){const before=bank.rows.find(r=>r.id==='before-'+mode),after=bank.rows.find(r=>r.id==='after-'+mode);assert.deepEqual(after.save,before.save);for(const stage of ['mounted','northRest','ground','mountedAgain'])assert.deepEqual(after.stages[stage].save,before.stages[stage].save);pairs.push({mode,finalWholeExact:true,restingStageWholePairs:4,normalGroundCaptionAndCombatInstructionsPreserved:true});}
 await fs.writeFile(root+'/ui-comparisons.json',JSON.stringify({contexts:6,pairs,safeWholeReloads:6,canonicalModulesEach:145,noInitOrRendererObserver:true},null,2)+'\n');console.log(JSON.stringify({allPass:true,contexts:6,wholePairs:3,safeWholeReloads:6}));
}
