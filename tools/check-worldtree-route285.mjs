import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.OUTPUT_DIR||'/tmp/worldtree-route285',sourceFile=process.env.SOURCE_CHECKPOINT;
assert.ok(sourceFile,'Supply the whole actually earned first-clinic767 checkpoint');
const imported=JSON.parse(await readFile(sourceFile,'utf8')),source=imported.save??imported,key='butter.elias-treasures.v1';
assert.equal(source.scene,'dispensary');assert.deepEqual(source.p,{x:12,y:12});assert.equal(source.witch.medicine,false);assert.ok(!source.relief.stair);
await mkdir(root,{recursive:true});
const modes={desktop:{width:960,height:640},portrait:{width:360,height:640,touch:true},shortReduced:{width:568,height:320,touch:true,reduce:true}};
const plans=Object.keys(modes).flatMap(mode=>['before','after'].map(version=>({id:version+'-'+mode,mode,version})));
let history={rows:[],history:[]};try{history=JSON.parse(await readFile(root+'/route-ui.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const requested=process.argv[2]||'all',chosen=plans.filter(p=>requested==='all'?!history.rows.some(r=>r.id===p.id&&r.ok):p.id===requested);assert.ok(chosen.length);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const plan of chosen){
 const mode=modes[plan.mode],origin=plan.version==='before'?(process.env.BEFORE_BASE||'http://127.0.0.1:4180'):(process.env.BASE||'http://127.0.0.1:4178');
 let dir=root+'/'+plan.id,attempt=1;for(;;){try{await access(dir+'/result.json');dir=root+'/'+plan.id+'-attempt'+(++attempt);}catch(e){if(e.code==='ENOENT')break;throw e;}}
 await mkdir(dir,{recursive:true});
 const c=await browser.newContext({viewport:{width:mode.width,height:mode.height},isMobile:!!mode.touch,hasTouch:!!mode.touch,reducedMotion:mode.reduce?'reduce':'no-preference',recordVideo:{dir:dir+'/video',size:{width:mode.width,height:mode.height}},storageState:{cookies:[],origins:[{origin,localStorage:[{name:key,value:JSON.stringify(source)}]}]}});
 const result={...plan,dir,ok:false,errors:[],layouts:[],method:'Private source-aware UI review. Import the entire actually earned767 save once through initial storageState. Ordinary touch,pointer,keyboard,START,tabs and scrolling only. No init script,renderer observer or live game/actor/HP/foe/clock/phase/item/door/save writes;no combat,reset,reseed,merge,auto move or purchase. Normal reload never reseeds. Not the unimported native campaign or blind-human/device-FPS evidence.'};
 let p;
 try{
  p=await c.newPage();p.on('pageerror',e=>result.errors.push(e.stack));const modules=new Map();
  p.on('response',r=>{const u=new URL(r.url()),n=u.pathname.split('/').at(-1);if(n.startsWith('worldtree-')&&n.endsWith('.js')){if(!modules.has(n))modules.set(n,new Set());modules.get(n).add(n+u.search);}});
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=el=>mode.touch?el.tap():el.click();
  async function layout(){return p.evaluate(()=>{
   const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,top:r.top,bottom:r.bottom};};
   const panel=rect('atlas'),chart=rect('localChart'),detail=rect('routeDetail'),inside=r=>r.top>=panel.top-.5&&r.bottom<=panel.bottom+.5;
   const active=document.activeElement,box=active.getBoundingClientRect(),scope=active.closest('#atlas')?panel:rect('book');
   return{panel,chart,detail,chartVisible:inside(chart),detailVisible:inside(detail),combinedHeight:Math.max(chart.bottom,detail.bottom)-Math.min(chart.top,detail.top),scroll:document.getElementById('atlas').scrollTop,ink:document.getElementById('routeInk').textContent,overflow:document.documentElement.scrollWidth>innerWidth,active:active.id,activeVisible:box.top>=scope.top-.5&&box.bottom<=scope.bottom+.5};
  });}
  async function sample(label){const v=await layout();await p.screenshot({path:dir+'/'+label+'.png'});result.layouts.push({label,...v});return v;}
  async function openNotes(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));await activate(p.locator('#journal'));assert.deepEqual(await raw(),source);}
  await p.goto(origin+'/worldtree.html?v='+(plan.version==='before'?'before-route285':'route285')+'&book=notes');await p.locator('main[aria-busy=false]').waitFor({timeout:60000});await p.locator('#book[open]').waitFor();await p.evaluate(()=>document.fonts.ready);
  assert.deepEqual(await raw(),source);result.initialWholeExact=true;
  for(const kind of ['task','rest','exit']){
   if(kind!=='task')await openNotes();
   if(kind==='task'){
    if(mode.touch)await activate(p.locator('#sideMap'));else{await p.locator('#sideMap').focus();await p.keyboard.press('Enter');}
   }else{
    await activate(p.locator('[role=tab][aria-controls=atlas]'));
    await activate(p.locator(kind==='rest'?'#restPlaces button':'#passages [data-exit="2"]'));
   }
   assert.deepEqual(await raw(),source,'choosing a route cannot move,heal,pay,open a latch or change any earned progress');
   const v=await sample(kind+'-route');assert.equal(v.overflow,false);assert.ok(v.ink.length>12);
   if(kind==='task')assert.match(v.ink,/빗장 열기/);else if(kind==='rest')assert.match(v.ink,/약방의 침상/);else{assert.match(v.ink,/잠긴 출입구/);assert.equal(await p.locator('#passages [data-exit="2"]').getAttribute('aria-pressed'),'true');}
   if(plan.version==='before'&&plan.mode==='portrait')assert.equal(v.detailVisible,false,'reproduce the clipped first-clinic description');
   if(plan.version==='after'){
    assert.ok(v.chartVisible,'keep the plotted map visible');
    assert.ok(v.activeVisible,'route confirmation must leave focus on a visible control or the map');
    if(plan.mode==='portrait'||v.combinedHeight<=v.panel.h)assert.ok(v.detailVisible,'show the complete route description together whenever both fit');
   }
   // Larger maps or very short windows can still require ordinary scrolling.
   // Confirm the whole instruction remains accessible without a gameplay action.
   await p.locator('#routeDetail').scrollIntoViewIfNeeded();const read=await sample(kind+'-description');assert.ok(read.detailVisible);assert.deepEqual(await raw(),source);
  }
  await openNotes();await activate(p.locator('#sideMap'));const reopened=await sample('reopened-task-route');if(plan.version==='after'&&plan.mode==='portrait')assert.ok(reopened.chartVisible&&reopened.detailVisible);
  result.final=await raw();assert.deepEqual(result.final,source);
  await p.reload();await p.locator('main[aria-busy=false]').waitFor({timeout:60000});assert.deepEqual(await raw(),source);result.normalReloadWholeExact=true;
  assert.equal(modules.size,145);assert.ok([...modules.values()].every(u=>u.size===1));result.canonicalModules=145;result.moduleURLs=Object.fromEntries([...modules].map(([k,v])=>[k,[...v]]));assert.deepEqual(result.errors,[]);result.ok=true;
 }catch(e){result.error=e.stack;if(p)await p.screenshot({path:dir+'/failure.png'}).catch(()=>{});}
 finally{const video=p?.video();await c.close();if(video)await video.saveAs(dir+'/native.webm');await writeFile(dir+'/result.json',JSON.stringify(result,null,2)+'\n');const i=history.rows.findIndex(r=>r.id===result.id);if(i>=0)history.history.push(history.rows.splice(i,1)[0]);history.rows.push(result);await writeFile(root+'/route-ui.json',JSON.stringify(history,null,2)+'\n');console.log(JSON.stringify({id:result.id,ok:result.ok,error:result.error}));}
 if(!result.ok){process.exitCode=1;break;}
}}finally{await browser.close();}
