import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs';

const root='/workspace/.worldtree-qa/review291',key='butter.elias-treasures.v1';
const source=JSON.parse(await fs.readFile(root+'/source-whole-966.json','utf8'));
assert.equal(source.scene,'hearth');assert.deepEqual(source.p,{x:7,y:10});assert.equal(source.face,'up');assert.equal(source.purse.gold,62);assert.deepEqual(source.purse.drops,[['basalt',{x:7,y:7}]]);assert.ok(source.patrolDown.includes('basalt'));
const modes={desktop:{width:960,height:640,mobile:false,quiet:false},portrait:{width:360,height:640,mobile:true,quiet:false},shortReduced:{width:568,height:320,mobile:true,quiet:true}};
const plans=Object.keys(modes).flatMap(mode=>['sling','bow','reverseSling'].flatMap(action=>['before','after'].map(version=>({id:version+'-'+mode+'-'+action,mode,action,version}))));
let bank={rows:[],history:[]};try{bank=JSON.parse(await fs.readFile(root+'/release-ui.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const graphDigest=graph=>createHash('sha256').update(JSON.stringify(graph)).digest('hex');
const currentDigest=graphDigest(JSON.parse(await fs.readFile(root+'/active-graph.json','utf8')));
const requested=process.argv[2]??'all',chosen=plans.filter(p=>requested==='all'?!bank.rows.some(r=>r.id===p.id&&r.ok&&(p.version==='before'||r.sourceGraphDigest===currentDigest)):p.id===requested);assert.ok(chosen.length,'No remaining case');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin='http://127.0.0.1:'+(plan.version==='before'?'4192':'4178');
 let dir=root+'/release-'+plan.id,attempt=1;for(;;){try{await fs.access(dir+'/result.json');dir=root+'/release-'+plan.id+'-attempt'+(++attempt);}catch(e){if(e.code==='ENOENT')break;throw e;}}
 await fs.mkdir(dir,{recursive:true});const graph=JSON.parse(await fs.readFile(root+'/'+(plan.version==='before'?'before':'active')+'-graph.json','utf8'));
 const ctx=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:mode.mobile,hasTouch:mode.mobile,reducedMotion:mode.quiet?'reduce':'no-preference',recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 const result={...plan,dir,mode,ok:false,sourceGraphDigest:graphDigest(graph),errors:[],inputs:[],stages:{},method:'Private normal-control replay. Import actually earned966 whole save once before first document. No init script or renderer/engine observer. Read only DOM and actual persisted save. Normal touch/keys,E,Sling or dedicated Bow,deliberate recovery E,START and safe whole reload. No native save import or actor/HP/foe/clock/phase/item/door/save writes,reset,reseed,merge,resurrection,auto aim,pathfinder or midfight reload. Not the continuing native267 adventure,blind-human fun/difficulty,character motion approval or realdeviceFPS evidence.'};
 let page;const modules=new Map();
 try{
  const beforePage=Date.now();page=await ctx.newPage();result.videoBounds={beforePage,afterPage:Date.now()};
  page.on('pageerror',e=>result.errors.push(e.stack||e.message));page.on('response',response=>{const u=new URL(response.url()),name=u.pathname.split('/').at(-1);if(graph[name]){if(!modules.has(name))modules.set(name,new Set());modules.get(name).add(name+u.search);}});
  const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-release291':'release291')+'&book=notes');await ready();await page.locator('#book[open]').waitFor();assert.deepEqual(await saved(),source);result.initialWholeExact=true;
  const selectors={close:'#closeBook',start:'#journal',inspect:'#inspect',sling:'#thumbRanged',bow:'#thumbDash'},keys={inspect:'KeyE',sling:'Space',bow:'KeyV'};
  const points={},cdp=mode.mobile?await ctx.newCDPSession(page):null;
  if(cdp)for(const[name,selector]of Object.entries(selectors)){const b=await page.locator(selector).boundingBox();assert.ok(b,name+' visible');assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=mode.width+1&&b.y+b.height<=mode.height+1);points[name]={x:b.x+b.width/2,y:b.y+b.height/2};}
  async function input(name,after=0){result.inputs.push({name,wall:Date.now()});if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,...points[name]}]});await page.waitForTimeout(20);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else if(keys[name])await page.keyboard.press(keys[name]);else await page.locator(selectors[name]).click();if(after)await page.waitForTimeout(after);}
  const inspect=()=>page.locator('#inspect').innerText();
  await input('close',30);assert.match(await inspect(),/밧줄로 전리품 끌어오기/);
  if(plan.action==='reverseSling'){await input('sling',60);await input('inspect');}
  else{await input('inspect');await input(plan.action);}
  await page.screenshot({path:dir+'/handoff.png'});await page.waitForTimeout(650);
  const interrupted=await saved();result.stages.afterFirstAction=interrupted;
  assert.equal(interrupted.equipped,source.equipped);assert.equal(interrupted.previous,source.previous);assert.equal(interrupted.hp,6);
  if(plan.action==='sling'){
   assert.deepEqual(interrupted.p,source.p);assert.equal(interrupted.purse.gold,plan.version==='before'?64:62);
   if(plan.version==='after'){
    assert.equal(interrupted.purse.paid.includes('basalt'),false);assert.equal(interrupted.purse.drops.length,1);const[id,at]=interrupted.purse.drops[0];assert.equal(id,'basalt');assert.equal(at.x,7);assert.ok(at.y>=7&&at.y<=9,'unpaid coin rests on the same reachable corridor');
    assert.match(await inspect(),/밧줄로 전리품 끌어오기/);await page.screenshot({path:dir+'/unpaid.png'});
    await input('inspect',650);result.deliberateSecondRetrieval=true;
   }
  }else if(plan.action==='bow'){
   assert.deepEqual(interrupted.p,{x:7,y:6});assert.equal(interrupted.purse.gold,64);assert.deepEqual(interrupted.purse.drops,[]);result.ordinaryDashFootPickupPreserved=true;
  }else{
   assert.deepEqual(interrupted.p,source.p);assert.equal(interrupted.purse.gold,64);assert.deepEqual(interrupted.purse.drops,[]);result.reverseOrderReusesSameSlingPoseDuration=true;
  }
  result.save=await saved();assert.equal(result.save.purse.gold,64);assert.deepEqual(result.save.purse.drops,[]);assert.equal(result.save.purse.paid.filter(id=>id==='basalt').length,1);
  for(const name of ['face','owned','upgrades','equipped','previous','hp','earth','root','water','secrets','cleared','patrolDown','relief'])assert.deepEqual(result.save[name],source[name],name);
  await page.screenshot({path:dir+'/finished.png'});await input('start',30);await page.locator('#book[open]').waitFor();
  await page.reload();await ready();if(!await page.locator('#book').evaluate(e=>e.open))await input('start',30);assert.deepEqual(await saved(),result.save);result.safeWholeReloadExact=true;
  assert.equal(modules.size,145);for(const[name,urls]of modules){assert.equal(urls.size,1,name);assert.ok(urls.has(graph[name].url),name);}result.canonicalModules=modules.size;result.moduleURLs=Object.fromEntries([...modules].map(([n,u])=>[n,[...u]]));assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(error){result.failure=error.stack;process.exitCode=1;if(page)try{await page.screenshot({path:dir+'/failure.png'});}catch{}}
 const video=page?.video();await ctx.close();if(video){result.video=await video.path();await fs.copyFile(result.video,dir+'/replay.webm');}await fs.writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');bank.history.push({id:plan.id,dir,ok:result.ok,failure:result.failure});bank.rows=bank.rows.filter(r=>r.id!==plan.id);bank.rows.push(result);await fs.writeFile(root+'/release-ui.json',JSON.stringify(bank,null,2)+'\n');console.log(JSON.stringify({id:plan.id,ok:result.ok,failure:result.failure,dir}));if(!result.ok)break;
 }}finally{await browser.close();}
if(bank.rows.length===plans.length&&bank.rows.every(r=>r.ok)){
 const pairs=[];for(const mode of Object.keys(modes))for(const action of ['sling','bow','reverseSling']){const before=bank.rows.find(r=>r.id==='before-'+mode+'-'+action),after=bank.rows.find(r=>r.id==='after-'+mode+'-'+action);assert.equal(after.sourceGraphDigest,currentDigest);assert.deepEqual(after.save,before.save);pairs.push({mode,action,finalWholeSaveExact:true,extraDeliberateEAfterSling:action==='sling',ordinaryDashFootPickupPreserved:action==='bow'});}
 await fs.writeFile(root+'/ui-comparisons.json',JSON.stringify({contexts:18,pairs,safeWholeReloads:18,canonicalModulesEach:145,noInitOrRendererObserver:true,finalCandidateGraphDigest:currentDigest},null,2)+'\n');console.log(JSON.stringify({allPass:true,contexts:18,wholePairs:9,safeWholeReloads:18}));
}
