import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINTS,'Pass whole actually earned north, first, shore and optional mid checkpoints');
const paths=JSON.parse(process.env.CHECKPOINTS),earned=Object.fromEntries(await Promise.all(Object.entries(paths).map(async([k,p])=>[k,JSON.parse(await readFile(p,'utf8'))])));
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-slab-return163/after',base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';await mkdir(out,{recursive:true});
const cases={north:{scene:'basaltRun',from:{x:8,y:5},to:{x:8,y:12}},first:{scene:'basaltRun',from:{x:8,y:11},to:{x:8,y:5}},shore:{scene:'gabiaHall',from:{x:13,y:9},to:{x:14,y:9}},mid:{scene:'basaltRun',from:{x:17,y:9},to:{x:17,y:6}}};
const modes={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,small,landscape,reduced').split(','))for(const kind of(process.env.CASES||'north,first,shore').split(',')){
 const seed=earned[kind],test=cases[kind];assert.ok(seed,kind);assert.equal(seed.scene,test.scene);assert.deepEqual(seed.p,test.from);
 const [width,height]=modes[mode],touch=mode!=='keys',c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],stages=[],inputs=[];
 const stem=out+'/'+mode+'-'+kind,raw=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=e=>touch?e.tap():e.click();p.on('pageerror',e=>errors.push(e.message));
 await c.addInitScript(({key,seed})=>{if(!sessionStorage.getItem('slab163-earned')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('slab163-earned','yes');}},{key,seed});
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#journal'));}
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function step(face){if(touch)await activate(p.locator('[data-face='+face+']'));else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));inputs.push({direction:face});await p.waitForTimeout(200);}
 async function act(which){if(touch)await activate(p.locator(which==='E'?'#inspect':'#thumbUse'));else await p.keyboard.press('Key'+which);inputs.push({action:which});}
 async function snap(name){
  if(name==='before'||kind==='first'&&name==='after')await p.screenshot({path:stem+'-'+name+'-active.png'});
  const ui=await p.evaluate(()=>({prompt:document.getElementById('inspect').innerText,notice:document.getElementById('fieldNotice').hidden?null:document.getElementById('fieldNotice').innerText}));await pause();const save=await raw();assert.deepEqual(await raw(),save);
  stages.push({name,save,ui});await p.screenshot({path:stem+'-'+name+'.png'});await writeFile(stem+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  await writeFile(stem+'.json',JSON.stringify({mode,kind,before,stages,inputs,errors},null,2));return save;
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'vigor162':'slab163'));await ready();assert.deepEqual(await raw(),seed);await snap('before');await resume();
  if(kind==='first')await step('up');
  if(kind==='mid'){
   if(before){await step('up');await act('E');await p.waitForTimeout(220);}
   else{
    if(touch){const r=await p.locator('[data-face=up]').boundingBox(),cdp=await c.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:163,x:r.x+r.width/2,y:r.y+r.height/2,radiusX:1,radiusY:1,force:1}]});await p.waitForTimeout(330);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    else{await p.keyboard.down('ArrowUp');await p.waitForTimeout(330);await p.keyboard.up('ArrowUp');}
    inputs.push({held:'up',milliseconds:330});await p.waitForTimeout(220);
   }
   for(let i=0;i<6&&(await raw()).p.y>6;i++)await step('up');
  }else{await act(kind==='north'&&before?'X':'E');await p.waitForTimeout(kind==='shore'?350:1400);}
  const landed=await snap('after');assert.deepEqual(landed.p,test.to);assert.deepEqual(landed.owned,seed.owned);assert.deepEqual(landed.purse,seed.purse);
  if(kind==='shore'||kind==='mid')assert.deepEqual(landed.earth[seed.scene].stone,seed.earth[seed.scene].stone,'walking leaves the platform parked');
  if(kind==='north')assert.deepEqual(landed.earth.basaltRun.stone,test.to);
  if(kind==='first'&&!before)assert.match(stages.at(-1).ui.notice||'',/방향.*내려서 걷기/);
  await p.reload();await ready();assert.deepEqual(await raw(),landed);await snap('whole-reload');assert.deepEqual(errors,[]);
  console.log(mode+' '+kind+': '+(before?'frozen162':'candidate')+' native action, intended landing, earned possessions and whole reload passed');
 }catch(error){await pause().catch(()=>{});await p.screenshot({path:stem+'-failure.png'}).catch(()=>{});await writeFile(stem+'-failure.json',JSON.stringify({error:String(error),save:await raw(),stages,inputs,errors},null,2));throw error;}
 finally{await writeFile(stem+'.json',JSON.stringify({mode,kind,before,stages,inputs,errors},null,2));await c.close();}
}}finally{await browser.close();}
