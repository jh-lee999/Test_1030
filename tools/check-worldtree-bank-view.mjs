import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {observeSentry} from './worldtree-sentry-observer.mjs';
// Whole earned saves, then ordinary keys/touches. Canvas observation reads
// source alpha and transforms only; it never imports or changes the model.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/',before=!!process.env.BEFORE;
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-fields132/native',version=process.env.VERSION||'banks132';
const sources=[['gallery',process.env.GALLERY_CHECKPOINT,13,9,8],['freightCut',process.env.FREIGHT_CHECKPOINT,14,10,5],['falls',process.env.FALLS_CHECKPOINT,15,11,10]];
for(const[,file]of sources)assert.ok(file,'provide all three whole earned checkpoints');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
const overlap=(a,b)=>a.left<b.right-.3&&a.right>b.left+.3&&a.top<b.bottom-.3&&a.bottom>b.top+.3;
function bankReport(frames,west,east,y){
 const active=frames.filter(f=>!f.book&&f.hero.length),issues=[],settledAt=(active.at(-1)?.at??0)-120;let banksClear=0,settledFrames=0,settledBanksClear=0;
 for(const f of active){
  for(const r of f.hero)if(r.left<-.3||r.right>f.width+.3||r.top<-.3||r.bottom>f.height+.3||f.controls.some(c=>overlap(r,c)))issues.push({at:f.at,hero:r,controls:f.controls});
  const boxes=[west,east].map(x=>({left:f.camera.x+(x-.55-12.5)*f.camera.tile,right:f.camera.x+(x+1.55-12.5)*f.camera.tile,top:f.camera.y+(y-.9-9)*f.camera.tile,bottom:f.camera.y+(y+1.2-9)*f.camera.tile}));
  // The planned view reserves12px (unit checked). This moving, pixel-rounded
  // Canvas may still be easing toward it: require the full banks with8px here.
  const clear=boxes.every(r=>r.left>=8&&r.right<=f.width-8&&r.top>=8&&r.bottom<=f.height-8&&!f.controls.some(c=>overlap(r,c)));
  if(clear)banksClear++;
  if(f.at>=settledAt){settledFrames++;if(clear)settledBanksClear++;}
 }
 return {frames:active.length,banksClear,settledFrames,settledBanksClear,issues};
}
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,smalltouch,reducedtouch').split(','))for(const[scene,file,east,west,y]of sources){
 const touch=['touch','smalltouch','reducedtouch'].includes(mode),small=['lowkeys','smalltouch','reducedtouch'].includes(mode);
 const viewport=small?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},earned=JSON.parse(await readFile(file,'utf8'));
 assert.equal(earned.scene,scene);const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:mode==='reducedtouch'?'reduce':'no-preference'}),p=await c.newPage(),errors=[],stages=[];
 p.on('pageerror',e=>errors.push(e.message));await c.addInitScript({content:'('+observeSentry.toString()+')();'});
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('banks132-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('banks132-earned','yes');}},{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>touch?l.tap():l.click();
 async function input(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));}
 async function step(face,to){await input(face);await p.waitForFunction(({key,to})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===to.x&&s.p.y===to.y;},{key,to},{timeout:5000});await ready();}
 async function snap(label){await p.screenshot({path:out+'/'+mode+'-'+scene+'-'+label+'.png'});stages.push({label,save:await raw(),inspect:await p.locator('#inspect').textContent()});}
 async function clearTrace(){await p.evaluate(()=>{window.sentryPaint.trace=[];});}
 async function preview(label,row=y){
  await clearTrace();await p.waitForTimeout(700);await snap(label);
  const frames=await p.evaluate(()=>window.sentryPaint.trace),report=bankReport(frames,west,east,row);
  await writeFile(out+'/'+mode+'-'+scene+'-'+label+'-trace.json',JSON.stringify(frames));
  await writeFile(out+'/'+mode+'-'+scene+'-'+label+'-report.json',JSON.stringify(report,null,2));
  assert.ok(report.frames>0);assert.deepEqual(report.issues,[],'original Butter alpha clears measured controls');
  if(!before)assert.ok(report.settledFrames>0&&report.settledBanksClear===report.settledFrames,'both whole bank envelopes are visible after easing, before choosing to use the bow');
  if(before&&mode==='touch')assert.equal(report.banksClear,0,'reproduce the clipped far bank in the former portrait view');
  return report;
 }
 async function jump(to,label){
  await clearTrace();if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');
  await p.waitForFunction(({key,to})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===to.x&&s.p.y===to.y;},{key,to},{timeout:5000});await ready();await p.waitForTimeout(180);
  const frames=await p.evaluate(()=>window.sentryPaint.trace),report=bankReport(frames,west,east,to.y);
  if(!before)assert.deepEqual(report.issues,[],'Butter stays clear throughout the real four-step jump and return pan');
  await writeFile(out+'/'+mode+'-'+scene+'-'+label+'-trace.json',JSON.stringify(frames));await snap(label);
 }
 async function clearDrone(){
  // The earned east-bank record still has its real drone on the next tile.
  // Fight it with Z rather than pretending the occupied bank is a free step.
  await input('left');
  if(touch){
   const cdp=await c.newCDPSession(p),r=await p.locator('#thumbAttack').boundingBox();
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:132,radiusX:1,radiusY:1,force:1}]});
   try{await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).cleared.includes('canal-drone'),key,{timeout:6000});}
   finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
  }else{
   await p.keyboard.down('KeyZ');
   try{await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).cleared.includes('canal-drone'),key,{timeout:6000});}
   finally{await p.keyboard.up('KeyZ');}
  }
  await snap('drone-cleared');
 }
 try{
  await p.goto(base+'worldtree.html?v='+version);await ready();assert.deepEqual(await raw(),earned);
  if(scene==='freightCut'){await step('down',{x:15,y:5});await clearDrone();await step('left',{x:14,y:5});}
  else await input('left');
  await p.waitForTimeout(120);await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic=staff]'));
  assert.equal((await raw()).equipped,'staff');await p.locator('#inspect').filter({hasText:'활로 맞은편 건너기'}).waitFor();
  const report=await preview('both-banks');
  if(!before&&mode==='touch'&&scene==='gallery')for(const[w,h]of [[785,412],[568,320],[360,740],[412,785]]){
   const saved=await raw();await p.setViewportSize({width:w,height:h});await preview(w+'x'+h);assert.deepEqual(await raw(),saved);
  }
  await jump({x:west,y},'west-landing');assert.equal((await raw()).equipped,'bow','E selects the actual needed tool');
  await input('right');await preview('return-banks');await jump({x:east,y},'east-landing');
  if(scene==='falls'){
   for(let row=9;row>=6;row--)await step('up',{x:east,y:row});await input('left');await preview('upper-banks',6);
   await jump({x:west,y:6},'upper-west-landing');await input('right');await preview('upper-return',6);await jump({x:east,y:6},'upper-east-landing');
  }
  await activate(p.locator('#journal'));const saved=await raw();await p.waitForTimeout(170);assert.deepEqual(await raw(),saved);await activate(p.locator('#closeBook'));
  const final=await raw();await p.reload();await ready();assert.deepEqual(await raw(),final);await snap('reload');assert.deepEqual(errors,[]);
  results.push({mode,scene,report,final});console.log(mode+' '+scene+' passed');
 }catch(error){await snap('failure').catch(()=>{});throw error;}
 finally{await writeFile(out+'/'+mode+'-'+scene+'.json',JSON.stringify({earned,stages,errors},null,2));await c.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
