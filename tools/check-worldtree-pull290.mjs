import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs';

const root='/workspace/.worldtree-qa/review290',key='butter.elias-treasures.v1';
const source=JSON.parse(await fs.readFile(root+'/source-whole-952.json','utf8'));
assert.equal(source.scene,'basaltRun');assert.deepEqual(source.p,{x:20,y:6});assert.equal(source.equipped,'sword');assert.equal(source.previous,'rope');assert.equal(source.purse.gold,60);assert.deepEqual(source.purse.drops,[['cave-skewer',{x:20,y:5}]]);
const modes={desktop:{width:960,height:640,mobile:false,quiet:false},portrait:{width:360,height:640,mobile:true,quiet:false},shortReduced:{width:568,height:320,mobile:true,quiet:true}};
const plans=Object.keys(modes).flatMap(mode=>['before','after'].map(version=>({id:version+'-'+mode,mode,version})));
let bank={rows:[],history:[]};try{bank=JSON.parse(await fs.readFile(root+'/pull-ui.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const requested=process.argv[2]??'all',chosen=plans.filter(p=>requested==='all'?!bank.rows.some(r=>r.id===p.id&&r.ok):p.id===requested);assert.ok(chosen.length,'No remaining case');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin='http://127.0.0.1:'+(plan.version==='before'?'4190':'4178');
 let dir=root+'/pull-'+plan.id,attempt=1;for(;;){try{await fs.access(dir+'/result.json');dir=root+'/pull-'+plan.id+'-attempt'+(++attempt);}catch(e){if(e.code==='ENOENT')break;throw e;}}
 await fs.mkdir(dir,{recursive:true});const graph=JSON.parse(await fs.readFile(root+'/'+(plan.version==='before'?'before':'active')+'-graph.json','utf8'));
 const ctx=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:mode.mobile,hasTouch:mode.mobile,reducedMotion:mode.quiet?'reduce':'no-preference',recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 const result={...plan,dir,mode,ok:false,errors:[],inputs:[],stages:{},method:'Private normal-control UI replay. Import actually earned952 whole save once before first document. No init script or renderer/engine observer. Read only DOM and actual persisted save. Normal touch/keys,E,previous gear,START and safe whole reload. No native save import or actor/HP/foe/clock/phase/item/door/save writes,reset,reseed,merge,resurrection,auto aim,pathfinder or midfight reload. Not the continuing UI-born267 campaign,blind-human fun/difficulty,character animation approval or realdeviceFPS evidence.'};
 let page;const modules=new Map();
 try{
  const beforePage=Date.now();page=await ctx.newPage();result.videoBounds={beforePage,afterPage:Date.now()};
  page.on('pageerror',e=>result.errors.push(e.stack||e.message));page.on('response',response=>{const u=new URL(response.url()),name=u.pathname.split('/').at(-1);if(graph[name]){if(!modules.has(name))modules.set(name,new Set());modules.get(name).add(name+u.search);}});
  const ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-pull290':'pull290')+'&book=notes');await ready();await page.locator('#book[open]').waitFor();assert.deepEqual(await saved(),source);result.initialWholeExact=true;
  const selectors={close:'#closeBook',start:'#journal',inspect:'#inspect',previous:'#previousGear'},keys={inspect:'KeyE',previous:'KeyC'};
  const points={},cdp=mode.mobile?await ctx.newCDPSession(page):null;
  if(cdp)for(const[name,selector]of Object.entries(selectors)){const b=await page.locator(selector).boundingBox();assert.ok(b,name+' visible');assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=mode.width+1&&b.y+b.height<=mode.height+1);points[name]={x:b.x+b.width/2,y:b.y+b.height/2};}
  async function input(name,after=0){result.inputs.push({name,wall:Date.now()});if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,...points[name]}]});await page.waitForTimeout(20);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else if(keys[name])await page.keyboard.press(keys[name]);else await page.locator(selectors[name]).click();if(after)await page.waitForTimeout(after);}
  async function sample(name){const info=await page.evaluate(k=>{const n=document.getElementById('inspect'),b=n.getBoundingClientRect();return{save:JSON.parse(localStorage.getItem(k)),inspect:n.hidden?null:n.innerText,inspectBox:{x:b.x,y:b.y,w:b.width,h:b.height},use:document.getElementById('use').title,previous:document.getElementById('previousGear').title};},key);result.stages[name]=info;return info;}
  await input('close',40);const before=await sample('before');assert.match(before.inspect,/밧줄로 전리품 끌어오기/);assert.ok(before.inspectBox.y>=0&&before.inspectBox.y+before.inspectBox.h<=mode.height+1);
  await input('inspect');await page.screenshot({path:dir+'/pulling.png'});await page.waitForTimeout(450);
  const after=await sample('retrieved');assert.equal(after.save.purse.gold,62);assert.deepEqual(after.save.purse.drops,[]);assert.equal(after.save.hp,6);assert.equal(after.save.equipped,plan.version==='before'?'rope':'sword');assert.equal(after.save.previous,plan.version==='before'?'sword':'rope');
  for(const name of ['p','face','owned','upgrades','earth','root','water','secrets','cleared','patrolDown','relief'])assert.deepEqual(after.save[name],source[name],name);
  await page.screenshot({path:dir+'/retrieved.png'});
  // Real deliberate slot exchange still works and returns to the actual choice.
  await input('previous',80);const exchanged=await saved();assert.equal(exchanged.equipped,after.save.previous);assert.equal(exchanged.previous,after.save.equipped);
  await input('previous',80);assert.deepEqual(await saved(),after.save);result.deliberateTwoExchangesWholeExact=true;
  await input('start',30);await page.locator('#book[open]').waitFor();result.save=await saved();
  await page.reload();await ready();if(!await page.locator('#book').evaluate(e=>e.open))await input('start',30);assert.deepEqual(await saved(),result.save);result.safeWholeReloadExact=true;
  assert.equal(modules.size,145);for(const[name,urls]of modules){assert.equal(urls.size,1,name);assert.ok(urls.has(graph[name].url),name);}result.canonicalModules=modules.size;result.moduleURLs=Object.fromEntries([...modules].map(([n,u])=>[n,[...u]]));assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(error){result.failure=error.stack;process.exitCode=1;if(page)try{await page.screenshot({path:dir+'/failure.png'});}catch{}}
 const video=page?.video();await ctx.close();if(video){result.video=await video.path();await fs.copyFile(result.video,dir+'/replay.webm');}await fs.writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');bank.history.push({id:plan.id,dir,ok:result.ok,failure:result.failure});bank.rows=bank.rows.filter(r=>r.id!==plan.id);bank.rows.push(result);await fs.writeFile(root+'/pull-ui.json',JSON.stringify(bank,null,2)+'\n');console.log(JSON.stringify({id:plan.id,ok:result.ok,failure:result.failure,dir}));if(!result.ok)break;
 }}finally{await browser.close();}
if(bank.rows.length===plans.length&&bank.rows.every(r=>r.ok)){
 const pairs=[];for(const mode of Object.keys(modes)){const before=bank.rows.find(r=>r.id==='before-'+mode),after=bank.rows.find(r=>r.id==='after-'+mode);const world=save=>{const{equipped,previous,...rest}=save;return rest;};assert.deepEqual(world(after.save),world(before.save));assert.equal(after.save.equipped,'sword');assert.equal(after.save.previous,'rope');pairs.push({mode,wholeWorldExceptTwoIntentionalGearSlotsExact:true,beforeSlots:{equipped:before.save.equipped,previous:before.save.previous},afterSlots:{equipped:after.save.equipped,previous:after.save.previous}});}
 await fs.writeFile(root+'/ui-comparisons.json',JSON.stringify({contexts:6,pairs,safeWholeReloads:6,deliberateTwoExchangesEach:6,canonicalModulesEach:145,noInitOrRendererObserver:true},null,2)+'\n');console.log(JSON.stringify({allPass:true,contexts:6,worldPairs:3,safeWholeReloads:6}));
}
