import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// One whole earned checkpoint per isolated context, then ordinary keys/taps.
// Wrappers observe the original damage and drawing calls; no clock/model writes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/';
const before=process.env.BEFORE==='1',out=process.env.OUTPUT_DIR||'/tmp/worldtree-feedback160/native';
assert.ok(process.env.BRIDGE_CHECKPOINT&&process.env.UROS_CHECKPOINT,'Pass both whole actually earned checkpoints');
const bridge=JSON.parse(await readFile(process.env.BRIDGE_CHECKPOINT,'utf8')),uros=JSON.parse(await readFile(process.env.UROS_CHECKPOINT,'utf8'));
assert.deepEqual([bridge.scene,bridge.p],['rootLift',{x:9,y:8}]);assert.ok(!bridge.witch.ties.includes('rootspan'));
assert.deepEqual([uros.scene,uros.p,uros.battleHp],['heartwell',{x:12,y:11},8]);
const modes={keys:[960,640],touch:[412,785],small:[360,640],landscape:[785,412],reduced:[568,320]};
await mkdir(out,{recursive:true});
function observe(){
 window.feedbackWitness={opening:null,strikes:[],winch:null,alignedAt:0,post:null};
 const proto=CanvasRenderingContext2D.prototype,ellipse=proto.ellipse,begin=proto.beginPath,stroke=proto.stroke,shapes=new WeakMap();
 proto.beginPath=function(...args){if(this.canvas.id==='field')shapes.delete(this);return begin.apply(this,args);};
 proto.ellipse=function(...args){if(this.canvas.id==='field')shapes.set(this,args);return ellipse.apply(this,args);};
 proto.stroke=function(...args){
  const q=shapes.get(this);if(this.canvas.id==='field'&&q){
   if(q[2]===7.5&&q[3]===5.5&&this.strokeStyle==='#fff5d5')feedbackWitness.alignedAt=performance.now();
   if(q[2]===9&&q[3]===5&&this.strokeStyle==='#f3d69b'){
    const m=this.getTransform(),r=this.canvas.getBoundingClientRect(),cv=this.canvas;
    const pts=[[q[0]-10,q[1]-10],[q[0]+10,q[1]-10],[q[0]-10,q[1]+7],[q[0]+10,q[1]+7]].map(([x,y])=>({x:r.left+(m.a*x+m.c*y+m.e)*r.width/cv.width,y:r.top+(m.b*x+m.d*y+m.f)*r.height/cv.height}));
    feedbackWitness.post={at:performance.now(),left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};
   }
  }return stroke.apply(this,args);
 };
}
const bossWrapper=`
export function urosOpening(...args){
 const result=observedUrosOpening(...args),s=args[0],b=s.uros;
 if(window.feedbackWitness)feedbackWitness.opening={ready:result,hp:b?.hp,phase:b?.phase,spent:b?.openHits,hitAge:b?s.clock-b.hitAt:null};
 return result;
}
export function strikeUros(...args){
 const [s,power]=args,b=s.uros,record=b?{before:b.hp,phase:b.phase,power,hitAge:s.clock-b.hitAt}:null;
 const result=observedStrikeUros(...args);
 if(record&&window.feedbackWitness){record.after=s.uros?.hp;feedbackWitness.strikes.push(record);}
 return result;
}
`;
const rootWrapper=`
export function rootsInteract(...args){
 const [s,o]=args,result=observedRootsInteract(...args);
 if(o.kind==='rootWinch'&&window.feedbackWitness)feedbackWitness.winch={tied:s.witch.ties.has('rootspan'),held:s.tether?.id==='rootspan',p:{...s.p}};
 return result;
}
`;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(','))for(const kind of (process.env.CASES||'winch,staff,ranged').split(',')){
 const [width,height]=modes[mode],touch=mode!=='keys',earned=kind==='winch'?bridge:uros;
 const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('feedback160-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('feedback160-earned','yes');}},{key,earned});await c.addInitScript(observe);
 await c.route('**/worldtree-uros.js*',async route=>{const response=await route.fetch(),src=await response.text();assert.ok(src.includes('export function urosOpening(')&&src.includes('export function strikeUros('));await route.fulfill({response,body:src.replace('export function urosOpening(','function observedUrosOpening(').replace('export function strikeUros(','function observedStrikeUros(')+bossWrapper});});
 await c.route('**/worldtree-roots.js*',async route=>{const response=await route.fetch(),src=await response.text();assert.ok(src.includes('export function rootsInteract('));await route.fulfill({response,body:src.replace('export function rootsInteract(','function observedRootsInteract(')+rootWrapper});});
 const p=await c.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
 const stem=out+'/'+mode+'-'+kind,raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=el=>touch?el.tap():el.click(),boss=()=>p.locator('#bossStatus').getAttribute('aria-valuetext');
 async function resume(){if(await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#closeBook'));}
 async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await activate(p.locator('#journal'));}
 async function step(face,bump=false){
  const a=await raw(),[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[face];
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);await ready();assert.deepEqual((await raw()).p,bump?a.p:{x:a.p.x+dx,y:a.p.y+dy});
 }
 async function action(name){if(touch)await activate(p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack',shoot:'#thumbRanged'}[name]));else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ',shoot:'Space'}[name]);await ready();}
 async function equip(id){
  if(touch){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));}
  else await p.keyboard.press('Digit'+(['staff','bow','sword','rope','shroud','crown'].indexOf(id)+1));
  await p.waitForTimeout(90);await ready();assert.equal((await raw()).equipped,id);
 }
 async function hp(value){await p.waitForFunction(({key,value})=>JSON.parse(localStorage.getItem(key)).battleHp===value,{key,value},{timeout:3000});}
 async function phase(text){await p.waitForFunction(text=>(document.getElementById('bossStatus').getAttribute('aria-valuetext')||'').includes(text),text,{timeout:10000});}
 async function snap(name,activeImage=false){
  const save=await raw(),view=await p.evaluate(()=>{
   const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};},notice=document.getElementById('fieldNotice');
   const note=!notice.hidden&&getComputedStyle(notice).visibility!=='hidden'?{...rect(notice),text:notice.innerText,fit:notice.dataset.fit}:null;
   return {boss:document.getElementById('bossStatus').hidden?null:document.getElementById('bossStatus').getAttribute('aria-valuetext'),notice:note,inspect:document.getElementById('inspect').hidden?null:document.getElementById('inspect').innerText,witness:structuredClone(feedbackWitness)};
  });
  if(activeImage)await p.screenshot({path:stem+'-'+name+'-active.png'});
  await pause();assert.deepEqual(await raw(),save,'START preserves the whole earned checkpoint');
  await p.screenshot({path:stem+'-'+name+'.png'});await writeFile(stem+'-'+name+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));
  stages.push({name,save,view});await writeFile(stem+'.json',JSON.stringify({mode,kind,before,earned,stages,errors},null,2));return stages.at(-1);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'court159':'feedback160'));await ready();assert.deepEqual(await raw(),earned);await pause();
  if(kind==='winch'){
   await resume();await step('up');await step('left');await action('inspect');await p.waitForTimeout(90);const loose=await snap('moving',true);assert.deepEqual(loose.view.witness.winch,{tied:false,held:false,p:{x:8,y:7}});assert.match(loose.view.notice.text,/아직 움직인다/);
   await resume();await step('right');await step('down');await step('right');await equip('rope');
   await p.waitForFunction(()=>performance.now()-feedbackWitness.alignedAt<90,{},{timeout:8000});await action('inspect');await p.waitForTimeout(100);
   await step('up');await step('left');await step('left');await action('inspect');await p.waitForTimeout(90);const held=await snap('held',true);assert.ok(held.view.witness.winch.held&&!held.view.witness.winch.tied);
   assert.match(held.view.notice.text,before?/아직 움직인다/:/둑 끝에 빛나는 황동 굽쇠/);
   if(held.view.witness.post&&held.view.notice){const a=held.view.witness.post,b=held.view.notice;held.view.postCovered=a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}
   if(process.env.CHECK_POST==='1')assert.equal(held.view.postCovered,false,'actual held-rope cleat stays clear of its explanation');
   await resume();await step('right');await step('right');await step('down');await action('inspect');await p.waitForTimeout(100);assert.ok((await raw()).witch.ties.includes('rootspan'));
   await step('up');await step('left');await step('left');await action('inspect');await p.waitForTimeout(90);const tied=await snap('fixed',true);assert.ok(tied.view.witness.winch.tied&&!tied.view.witness.winch.held);assert.match(tied.view.notice.text,before?/아직 움직인다/:/단단히 걸렸다/);
  }else{
   await resume();await equip('crown');await phase('금빛 탄환 조준');await action('use');await phase('시위가 풀린 순간');await hp(7);const reflected=await snap('reflected');assert.match(reflected.view.boss,/시위가 풀린 순간/);
   await resume();
   if(kind==='staff'){
    await equip('bow');await action('use');await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===12&&s.p.y===7;},key,{timeout:2000});await step('up');await action('attack');await hp(5);
    const spent=await snap('spent',true);assert.match(spent.view.boss,before?/시위가 풀린 순간/:/붉은 고리를 여미는 중/);
    await resume();await p.waitForFunction(()=>feedbackWitness.opening?.hitAge>.46,{},{timeout:2000});const n=await p.evaluate(()=>feedbackWitness.strikes.length);await action('attack');await p.waitForTimeout(130);
    const blocked=await snap('blocked-followup',true);assert.equal(blocked.save.battleHp,5);const extra=blocked.view.witness.strikes.slice(n);assert.ok(extra.some(a=>a.before===5&&a.after===5&&a.hitAge>.42),'a real in-range followup after hit immunity deals no damage');assert.match(blocked.view.boss,before?/시위가 풀린 순간/:/붉은 고리를 여미는 중/);
    await resume();for(let i=0;i<5;i++)await step('down');
   }else{
    await p.waitForFunction(()=>feedbackWitness.opening?.ready,{},{timeout:2000});await action('shoot');await hp(6);const first=await snap('one-ranged-hit');assert.match(first.view.boss,/시위가 풀린 순간/);
    await resume();await p.waitForFunction(()=>!document.getElementById('ranged').disabled,{},{timeout:2000});await action('shoot');await hp(5);const spent=await snap('spent');assert.match(spent.view.boss,before?/시위가 풀린 순간/:/붉은 고리를 여미는 중/);await resume();
   }
  }
  const final=await raw();assert.equal(final.hp,earned.hp);assert.deepEqual(final.owned,earned.owned);assert.deepEqual(final.purse,earned.purse);await pause();await resume();await p.reload();await ready();assert.deepEqual(await raw(),final);await snap('whole-reload');assert.deepEqual(errors,[]);
  console.log(mode+' '+kind+': '+(before?'frozen original':'candidate')+' native feedback, real damage/blocks, unchanged belongings and whole reload; errors 0');
 }catch(error){await pause().catch(()=>{});await p.screenshot({path:stem+'-failure.png'}).catch(()=>{});await writeFile(stem+'-failure.json',JSON.stringify({error:String(error),save:await raw(),stages,errors},null,2));throw error;}
 finally{await writeFile(stem+'.json',JSON.stringify({mode,kind,before,earned,stages,errors},null,2));await c.close();}
}}finally{await browser.close();}
