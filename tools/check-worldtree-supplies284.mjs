import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,readdir,access} from 'node:fs/promises';
import {game} from '../worldtree-journey.js';
import {supplyPlaces} from '../worldtree-resupply.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.OUTPUT_DIR||'/tmp/worldtree-supplies284';
const campaign=process.env.CAMPAIGN_DIR;
assert.ok(campaign,'Provide the actually earned campaign records directory');
await mkdir(root,{recursive:true});
const key='butter.elias-treasures.v1',files=await readdir(campaign);
const sources={};
for(const n of [715,723])sources[n]=JSON.parse(await readFile(campaign+'/'+files.find(f=>f.startsWith(n+'-')&&f.endsWith('.json')),'utf8')).save;
const modes={desktop:{width:960,height:640},portrait:{width:360,height:640,touch:true},shortReduced:{width:568,height:320,touch:true,reduce:true}};
const plans=Object.keys(modes).flatMap(mode=>['before','after'].map(version=>({id:version+'-'+mode,mode,version,record:723})))
 .concat(['before','after'].map(version=>({id:version+'-healthy',mode:'portrait',version,record:715})));
let history={rows:[],history:[]};try{history=JSON.parse(await readFile(root+'/supplies-ui.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const requested=process.argv[2]||'all',chosen=plans.filter(p=>requested==='all'?!history.rows.some(r=>r.id===p.id&&r.ok):p.id===requested);
assert.ok(chosen.length);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin=plan.version==='before'?(process.env.BEFORE_BASE||'http://127.0.0.1:4180'):(process.env.BASE||'http://127.0.0.1:4178');
 let dir=root+'/'+plan.id,attempt=1;for(;;){try{await access(dir+'/result.json');dir=root+'/'+plan.id+'-attempt'+(++attempt);}catch(e){if(e.code==='ENOENT')break;throw e;}}
 await mkdir(dir,{recursive:true});
 const source=sources[plan.record],sites=supplyPlaces(game(source)),expected=sites.map(s=>({id:s.id,text:s.name+' · '+s.offer}));
 const c=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:!!mode.touch,hasTouch:!!mode.touch,reducedMotion:mode.reduce?'reduce':'no-preference',recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 // Private virtual hardware only. The whole earned save is imported through
 // initial storageState once. Never import on reload or write a live game field.
 if(plan.version==='after')await c.addInitScript(()=>{
  window.supplyPad={buttons:[],serial:0,consumed:0};
  Object.defineProperty(navigator,'getGamepads',{value:()=>{const p=supplyPad;p.consumed=p.serial;return[{id:'supplies284 virtual standard controller',index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:p.buttons.includes(i),value:p.buttons.includes(i)?1:0,touched:p.buttons.includes(i)})),timestamp:performance.now()}];}});
 });
 const result={...plan,dir,ok:false,errors:[],samples:[],expected,method:'Private source-aware UI review. Import actual whole715 or723 once before first document. Ordinary pointer,touch,keyboard and virtual standard-gamepad UI only. No renderer observer or live actor/HP/foe/clock/phase/item/door/save writes;no combat,reset,reseed,merge,auto move or purchase. Normal reload never reseeds. Not the unimported native campaign or blind-human/device-FPS evidence.'};
 let p;
 try{
  p=await c.newPage();p.on('pageerror',e=>result.errors.push(e.stack));const modules=new Map();
  p.on('response',r=>{const u=new URL(r.url()),n=u.pathname.split('/').at(-1);if(n.startsWith('worldtree-')&&n.endsWith('.js')){if(!modules.has(n))modules.set(n,new Set());modules.get(n).add(n+u.search);}});
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const activate=el=>mode.touch?el.tap():el.click();
  async function sample(label){
   const layout=await p.evaluate(()=>{
    const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,top:r.top,bottom:r.bottom};};
    return{panel:rect('atlas'),list:rect('mapSupplies'),chart:rect('localChart'),detail:rect('routeDetail'),scroll:document.getElementById('atlas').scrollTop,overflow:document.documentElement.scrollWidth>innerWidth,active:document.activeElement.id,ink:document.getElementById('routeInk').textContent};
   });
   await p.screenshot({path:dir+'/'+label+'.png'});result.samples.push({label,...layout});return layout;
  }
  function visibleRoute(v){for(const r of [v.chart,v.detail])assert.ok(r.top>=v.panel.top-.5&&r.bottom<=v.panel.bottom+.5,JSON.stringify(v));assert.equal(v.overflow,false);}
  async function choose(id){
   if(plan.version==='before')await activate(p.locator('#supplyPlaces [data-supply='+id+']'));
   else await p.locator('#supplyPlaces').selectOption(id);
   assert.deepEqual(await raw(),source);assert.match(await p.locator('#routeInk').innerText(),new RegExp(expected.find(s=>s.id===id).text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
   assert.equal(await p.evaluate(()=>document.activeElement.id),'localChart');
  }
  await p.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-supplies284':'supplies284')+'&book=notes');
  await p.locator('main[aria-busy=false]').waitFor({timeout:60000});await p.locator('#book[open]').waitFor();
  assert.deepEqual(await raw(),source);result.initialWholeExact=true;
  await activate(p.locator('#supplyMap'));
  const actual=await p.locator(plan.version==='before'?'#supplyPlaces button':'#supplyPlaces option').evaluateAll(es=>es.filter(e=>e.tagName==='BUTTON'||e.value).map(e=>({id:e.dataset.supply||e.value,text:e.textContent})));
  assert.deepEqual(actual,expected);assert.equal(expected.length,plan.record===723?11:1);
  const opened=await sample('open-choices');
  if(plan.version==='before'&&plan.mode==='portrait'&&plan.record===723)assert.ok(opened.chart.top>opened.panel.bottom,'reproduce the long list hiding the map');
  if(plan.version==='after'){
   assert.ok(opened.list.h<=86,'keep the picker to at most label plus one control');assert.equal(opened.overflow,false);
   if(mode.touch)assert.ok(await p.locator('#supplyPlaces').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=16),'use a readable native touch selector without small-text focus zoom');
   assert.equal(await p.locator('#supplyPlaces').inputValue(),'','opening does not choose a goal');
   if(plan.mode==='desktop'){
    await p.locator('#supplyPlaces').focus();await p.keyboard.press('ArrowDown');
    assert.equal(await p.locator('#supplyPlaces').inputValue(),'cart');assert.equal(await p.evaluate(()=>document.activeElement.id),'localChart');
   }
  }
  await choose('cart');const selected=await sample('cart-route');if(plan.version==='after')visibleRoute(selected);
  const sameRoute=await p.locator('#routeInk').textContent();
  if(plan.version==='after'){
   await choose(expected.at(-1).id);visibleRoute(await sample('last-recovery-route'));
   await choose('cart');
  }
  await activate(p.locator('[role=tab][aria-controls=notes]'));await activate(p.locator('#supplyMap'));
  const reopened=await sample('reopened-route');assert.equal(await p.locator('#routeInk').textContent(),sameRoute);
  if(plan.version==='after'){
   visibleRoute(reopened);assert.equal(await p.locator('#supplyPlaces').inputValue(),'cart');
   async function pad(button){const serial=await p.evaluate(button=>{supplyPad.buttons=button===null?[]:[button];return++supplyPad.serial;},button);await p.waitForFunction(serial=>supplyPad.consumed>=serial,serial);}
   async function press(button){await pad(button);await pad(null);}
   // Left/right cycles existing sites while the selector retains focus. A
   // confirms and moves to the route; vertical navigation remains ordinary.
   await press(15);
   assert.equal(await p.evaluate(()=>document.activeElement.id),'supplyPlaces');
   assert.equal(await p.locator('#supplyPlaces').inputValue(),expected[1%expected.length].id);
   for(let i=1;i<expected.length;i++)await press(15);
   assert.equal(await p.locator('#supplyPlaces').inputValue(),'cart');
   await press(0);assert.equal(await p.evaluate(()=>document.activeElement.id),'localChart');visibleRoute(await sample('pad-confirmed-route'));
   await press(12);assert.equal(await p.evaluate(()=>document.activeElement.id),'supplyPlaces');
   await press(14);assert.equal(await p.locator('#supplyPlaces').inputValue(),expected.at(-1).id);
   await press(0);await press(13);assert.equal(await p.evaluate(()=>document.activeElement.id),'clearSupply');
   await press(0);assert.equal(await p.locator('#mapSupplies').isHidden(),true);assert.deepEqual(await raw(),source);
   await activate(p.locator('[role=tab][aria-controls=notes]'));await activate(p.locator('#supplyMap'));
   assert.equal(await p.locator('#supplyPlaces').inputValue(),'');
   // A on the untouched prompt chooses the first known supplier, never a
   // new scene or a purchase. No target is silently chosen on opening.
   await press(0);assert.equal(await p.evaluate(()=>document.activeElement.id),'localChart');assert.equal(await p.locator('#supplyPlaces').inputValue(),'cart');
   visibleRoute(await sample('pad-first-choice'));
  }
  assert.deepEqual(await raw(),source);result.final=await raw();
  await p.reload();await p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  assert.deepEqual(await raw(),source);result.normalReloadWholeExact=true;
  await activate(p.locator('#journal'));await activate(p.locator('#supplyMap'));
  if(plan.version==='after')assert.equal(await p.locator('#supplyPlaces').inputValue(),'','the destination remains temporary UI state');
  assert.deepEqual(await raw(),source);assert.equal(modules.size,145);assert.ok([...modules.values()].every(u=>u.size===1));
  result.moduleURLs=Object.fromEntries([...modules].map(([k,v])=>[k,[...v]]));result.canonicalModules=145;assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(e){result.error=e.stack;if(p)await p.screenshot({path:dir+'/failure.png'}).catch(()=>{});}
 finally{const video=p?.video();await c.close();if(video)await video.saveAs(dir+'/native.webm');await writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');const i=history.rows.findIndex(r=>r.id===result.id);if(i>=0)history.history.push(history.rows.splice(i,1)[0]);history.rows.push(result);await writeFile(root+'/supplies-ui.json',JSON.stringify(history,null,2)+'\n');console.log(JSON.stringify({id:result.id,ok:result.ok,error:result.error}));}
 if(!result.ok){process.exitCode=1;break;}
}}finally{await browser.close();}
