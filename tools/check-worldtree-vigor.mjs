import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {hookVigor} from './worldtree-vigor-observer.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINTS,'Pass JSON paths to the whole earned fork, drone and companion saves');
const paths=JSON.parse(process.env.CHECKPOINTS),saves=Object.fromEntries(await Promise.all(Object.entries(paths).map(async([id,path])=>[id,JSON.parse(await readFile(path,'utf8'))])));
const key='butter.elias-treasures.v1',out=process.env.OUTPUT_DIR||'/tmp/worldtree-vigor162/after',base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1';await mkdir(out,{recursive:true});
const cases={fork:{id:'rail-fork',approach:[],side:'right',p:{x:8,y:6}},drone:{id:'canal-drone',approach:['down','left'],side:'right',p:{x:15,y:4}},companion:{id:'cave-bead',approach:['left','down','left'],side:'right',p:{x:22,y:6}},notice:{id:'rail-fork',approach:['left','up','up','up','right','up','up'],side:'right',p:{x:8,y:11}}};
const modes={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320]},overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,small,landscape,reduced').split(','))for(const kind of(process.env.CASES||'fork,drone,companion').split(',')){
 const test=cases[kind],earned=saves[kind];assert.ok(earned,kind);assert.deepEqual(earned.p,test.p);
 const [width,height]=modes[mode],touch=mode!=='keys',c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),cdp=await c.newCDPSession(p),errors=[],stages=[];
 const stem=out+'/'+mode+'-'+kind,raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=e=>touch?e.tap():e.click();
 p.on('pageerror',e=>errors.push(e.message));await hookVigor(c,test.id);
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('vigor162-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('vigor162-earned','yes');}},{key,earned});
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#journal'));}
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function step(face){if(touch)await activate(p.locator('[data-face='+face+']'));else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await ready();}
 async function snap(name){
  // Pause before sampling: a real enemy can still land a legitimate hit while
  // the click/tap is travelling to START. Check the stable paused save itself.
  await pause();const saved=await raw();assert.deepEqual(await raw(),saved,'START holds the whole actually earned campaign');
  const watch=await p.evaluate(()=>({rows:vigorWatch.rows,hits:vigorWatch.hits,target:vigorWatch.target}));stages.push({name,save:saved,watch});
  await p.screenshot({path:stem+'-'+name+'.png'});await writeFile(stem+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  await writeFile(stem+'.json',JSON.stringify({mode,kind,before,earned,stages,errors},null,2));return saved;
 }
 async function attackToFirstHit(){
  if(kind==='companion'){
   // A wizard can jump away during the three-step approach, especially while
   // capturing a small touch screen. Follow the real rendered positions with
   // ordinary direction/attack input; never move an actor or advance its clock.
   for(let i=0;i<20;i++){
    const {hero,target,hit}=await p.evaluate(id=>({hero:vigorWatch.hero,target:vigorWatch.target,hit:vigorWatch.hits.some(h=>h.id===id&&h.after>0&&h.after<h.before)}),test.id);
    if(hit)return;
    assert.ok(hero&&target?.hp>0,'a living native target remains');
    const dx=target.p.x-hero.p.x,dy=target.p.y-hero.p.y;
    const face=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
    if(Math.abs(dx)+Math.abs(dy)>1.1||hero.face!==face)await step(face);
    if(touch)await activate(p.locator('#thumbAttack'));else await p.keyboard.press('KeyZ');
    await p.waitForTimeout(85);
   }
   assert.fail('normal native pursuit did not land a partial hit');
  }
  if(touch){const r=await p.locator('#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:162,x:r.x+r.width/2,y:r.y+r.height/2,radiusX:1,radiusY:1,force:1}]});}
  else await p.keyboard.down('KeyZ');
  try{await p.waitForFunction(id=>vigorWatch.hits.some(h=>h.id===id&&h.after>0&&h.after<h.before),test.id,{timeout:4000});}
  finally{if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('KeyZ');}
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'crossing161':'vigor162'));await ready();assert.deepEqual(await raw(),earned);await pause();await resume();
  if(kind==='notice'){if(touch)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.locator('#fieldNotice').waitFor({state:'visible'});}
  for(const face of test.approach)await step(face);
  await attackToFirstHit();await snap('hit');
  await p.evaluate(()=>{vigorWatch.phase='side';});await resume();await step(test.side);await snap('side');
  const shots=await p.evaluate(()=>vigorWatch.shots);for(const shot of shots)await writeFile(stem+'-'+shot.phase+'-actual.png',Buffer.from(shot.png.split(',')[1],'base64'));
  const rows=stages.at(-1).watch.rows.filter(r=>r.id===test.id&&r.active&&r.colored>5);assert.ok(rows.length,'the real damaged bar was drawn');
  if(kind==='notice')assert.ok(rows.some(r=>r.notice?.text.includes('운행표')),'a real inspected sign remains alongside the damaged foe');
  if(!before){
   const all=stages.at(-1).watch.rows.filter(r=>r.active&&r.colored>5);
   for(const row of all)assert.equal(row.covered,0,'both damaged neighbours retain their label pixels after the full frame');
   for(const row of rows){
    assert.equal(row.covered,0,'ordinary label pixels survive the full frame');assert.equal(row.clipped,false,'complete label stays inside field');assert.ok(row.body&&row.rect.bottom<=row.body.top-1,'label is above the actual original body cell');
    if(row.notice)assert.ok(!overlap(row.css,row.notice),'the actual field notice leaves the raised label clear');
    assert.ok(row.controls.every(c=>!overlap(row.css,c)),'the actual label clears game controls');
   }
  }else if(kind==='fork')assert.ok(rows.some(r=>r.playerCovered===r.playerColored&&r.playerColored>5),'original close-up health pixels are completely overwritten by Butter');
  const final=await raw();assert.deepEqual(final.owned,earned.owned);assert.deepEqual(final.purse,earned.purse);await p.reload();await ready();assert.deepEqual(await raw(),final);await snap('whole-reload');
  assert.deepEqual(errors,[]);console.log(mode+' '+kind+': '+(before?'frozen original':'candidate')+' real hit, raised-bar pixels, body bounds, controls and whole reload; errors 0');
 }catch(error){await pause().catch(()=>{});await p.screenshot({path:stem+'-failure.png'}).catch(()=>{});await writeFile(stem+'-failure.json',JSON.stringify({error:String(error),save:await raw(),stages,watch:await p.evaluate(()=>({rows:vigorWatch.rows,hits:vigorWatch.hits,target:vigorWatch.target})),errors},null,2));throw error;}
 finally{await writeFile(stem+'.json',JSON.stringify({mode,kind,before,earned,stages,errors},null,2));await c.close();}
}}finally{await browser.close();}
