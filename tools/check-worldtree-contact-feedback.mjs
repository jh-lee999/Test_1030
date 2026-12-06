import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR,base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1',ordinary=process.env.SCENARIO==='ordinary';
assert.ok(out);assert.ok(process.env.EARNED_SAVE);
const earned=JSON.parse(await readFile(process.env.EARNED_SAVE,'utf8')),key='butter.elias-treasures.v1';
if(ordinary){assert.equal(earned.scene,'foot');assert.deepEqual(earned.p,{x:18,y:10});assert.equal(earned.face,'down');assert.ok(!earned.cleared.includes('willow-axe'));}
else{assert.equal(earned.scene,'heartwell');assert.deepEqual(earned.p,{x:12,y:13});assert.equal(earned.battleHp,8);assert.equal(earned.root.bound,false);}
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const [id,width,height,touch]of [['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true]]){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id))continue;
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:id==='quiet'?'reduce':'no-preference'});
 await ctx.addInitScript(({key,earned,ordinary})=>{
  if(!sessionStorage.getItem('contact171-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('contact171-earned','yes');}
  const w=window.contactWatch={ordinary,frames:[],live:null,paint:null,active:null,events:[],seen:{},sounds:[],boundAt:null,hitAt:null,woundedHp:null,shot:null};
  const proto=CanvasRenderingContext2D.prototype,fill=proto.fillRect;
  proto.fillRect=function(x,y,a,b){
   if(w.paint&&w.active&&this.canvas.id==='field'&&this.globalAlpha>.02){
    const m=this.getTransform(),dpr=this.canvas.width/this.canvas.clientWidth;
    const pts=[[x,y],[x+a,y],[x,y+b],[x+a,y+b]].map(([u,v])=>({x:(m.a*u+m.c*v+m.e)/dpr,y:(m.b*u+m.d*v+m.f)/dpr}));
    w.paint.boxes.push({left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y)),color:this.fillStyle});
   }
   return fill.call(this,x,y,a,b);
  };
 },{key,earned,ordinary});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();const module=source.match(/import \{urosPosition\} from '([^']+)'/)[1];
  source=source.replace('export function renderer(','function observed_renderer(');
  source+=`\nimport {urosOpening as observedOpening} from '${module}';
export function renderer(...args){const draw=observed_renderer(...args);return function(s,...rest){
 const w=window.contactWatch,b=s.uros,at=position(s);
 if(b?.hp===2&&s.root.bound&&b.phase==='stun'&&w.boundAt===null)w.boundAt=b.hurtAt;
 const f={clock:s.clock,p:{...s.p},at:{...at},face:s.face,motion:!!s.motion,hp:s.hp,bossHp:b?.hp??0,phase:b?.phase,openHits:b?.openHits,hurtAt:b?.hurtAt,hurtUntil:b?.hurtUntil,opening:observedOpening(s),bound:s.root.bound,age:w.boundAt===null?null:s.clock-w.boundAt,melee:s.melee?{start:s.melee.start,face:s.melee.face,bossContact:s.melee.bossContact}:null,boxes:[]};
 if(w.ordinary){const e=s.foes.find(e=>e.id==='willow-axe');f.target=e?{id:e.id,hp:e.hp,phase:e.phase,hurtAt:e.hurtAt,hurtUntil:e.hurtUntil}:null;f.contact=!!s.melee?.contacts.has(e?.id);if(w.hitAt===null&&e?.hurtAt>=0){w.hitAt=e.hurtAt;w.woundedHp=e.hp;}}
 for(const e of s.events){const key=e.type+':'+e.t+':'+(e.id??'');if(!w.seen[key]){w.seen[key]=true;w.events.push({...e});}}
 w.paint=f;const result=draw(s,...rest);w.paint=null;f.view=result;w.live=f;
 queueMicrotask(()=>{const field=document.getElementById('field'),origin=field.getBoundingClientRect();f.aria=document.getElementById('bossStatus').getAttribute('aria-valuetext');
 const rect=e=>{const r=e.getBoundingClientRect();return{left:r.left-origin.left,right:r.right-origin.left,top:r.top-origin.top,bottom:r.bottom-origin.top,width:r.width};};
 f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice,#bossStatus')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden').map(rect);
 if(w.frames.length<2400)w.frames.push(f);
 if(!w.shot&&f.bossHp===2&&f.bound&&f.clock<f.hurtUntil&&f.melee?.bossContact&&f.clock-f.melee.start>=.085)w.shot=field.toDataURL().split(',')[1];
 if(w.ordinary&&!w.shot&&f.contact&&f.target.hp>0&&f.clock<f.target.hurtUntil&&f.melee.start>w.hitAt+1e-8&&f.clock-f.melee.start>=.085)w.shot=field.toDataURL().split(',')[1];
 });return result;};}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-impact-art.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function foeImpact(','function observed_impact(');
  source+=`\nexport function foeImpact(c,e,age,quiet){const w=window.contactWatch,previous=w.active;w.active=e.type==='recoverContact'?e:null;try{return observed_impact(c,e,age,quiet);}finally{w.active=previous;}}\n`;
  await route.fulfill({response,body:source});
 });
 await p.route('**/worldtree-sound.js*',async route=>{
  const response=await route.fetch();let source=await response.text();source=source.replace('export function combatSound(','function observed_sound(');
  source+=`\nexport function combatSound(kind){window.contactWatch.sounds.push({kind,clock:window.contactWatch.live?.clock});return observed_sound(kind);}\n`;
  await route.fulfill({response,body:source});
 });
 const cdp=touch?await ctx.newCDPSession(p):null;
 async function point(selector){const r=await p.locator(selector).boundingBox();assert.ok(r,selector);return{x:r.x+r.width/2,y:r.y+r.height/2};}
 async function down(points){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points.map((q,n)=>({...q,id:n+1}))});}
 async function up(){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 async function tap(selector){await down([await point(selector)]);await up();}
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function step(face,ms=220){if(touch)await tap('[data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(ms);}
 async function use(){if(touch)await tap('#thumbUse');else await p.keyboard.press('KeyX');await p.waitForTimeout(35);}
 async function inspect(){if(touch)await tap('#inspect');else await p.keyboard.press('KeyE');await p.waitForTimeout(220);}
 async function staff(ms){if(touch){await down([await point('#thumbAttack')]);await p.waitForTimeout(ms);await up();}else{await p.keyboard.down('KeyZ');await p.waitForTimeout(ms);await p.keyboard.up('KeyZ');}}
 async function phase(text){await p.waitForFunction(text=>(document.getElementById('bossStatus').getAttribute('aria-valuetext')||'').includes(text),text,{timeout:14000});}
 async function hp(value){await p.waitForFunction(value=>Number(document.getElementById('bossStatus').getAttribute('aria-valuenow'))===value,value,{timeout:14000});}
 async function menu(open){if(touch)await tap(open?'#journal':'#closeBook');else await p.keyboard.press(open?'Enter':'Escape');await p.locator('#book').waitFor({state:open?'visible':'hidden'});await p.waitForTimeout(35);}
 try{
  await p.goto(base+'worldtree.html?v='+(before?'boulder170':'contact171')+'&book=notes');await ready();await p.locator('#book').waitFor();await menu(false);
  if(ordinary){
   await staff(700);await menu(true);const observed=await p.evaluate(()=>contactWatch),save=await raw();
   const frames=observed.frames.filter(f=>f.target&&f.contact&&f.melee?.start>observed.hitAt+1e-8&&f.clock<f.target.hurtUntil&&f.target.hurtAt===observed.hitAt);
   assert.ok(frames.length>=2);assert.ok(frames.every(f=>f.target.hp===observed.woundedHp&&Math.abs(f.target.hurtUntil-observed.hitAt-.42)<1e-6));
   const taps=observed.events.filter(e=>e.type==='recoverContact'&&e.id==='willow-axe');assert.equal(taps.length,before?0:1);
   const sounds=observed.sounds.filter(e=>e.kind==='recover');assert.equal(sounds.length,before?0:1);assert.ok(observed.shot);
   assert.equal(save.hp,earned.hp);assert.deepEqual(save.p,earned.p);assert.deepEqual(save.purse,earned.purse);assert.deepEqual(save.owned,earned.owned);
   const marks=observed.frames.flatMap(f=>f.boxes.map(b=>({f,b}))),overlap=(a,b)=>b.width>0&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   if(!before)assert.ok(marks.length>0);const problems=marks.filter(({f,b})=>b.left<0||b.top<0||b.right>width||b.bottom>height||f.controls.some(c=>overlap(b,c)));assert.equal(problems.length,0);assert.deepEqual(errors,[]);
   await writeFile(out+'/'+id+'-protected-field.png',Buffer.from(observed.shot,'base64'));
   const record={id,before,scenario:'ordinary',sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,earnedCheckpoint:process.env.EARNED_SAVE,protectedFrames:frames,taps,sounds,marks:marks.length,problems,save,wholeReload:false,errors};records.push(record);await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': real ordinary protected tap; no encounter win or mid-fight reload claimed');continue;
  }
  if(touch){await tap('#swap');await p.locator('#quickGear').waitFor();await tap('#quickChoices button[data-relic=crown]');await p.locator('#quickGear').waitFor({state:'hidden'});await p.waitForTimeout(35);}else await p.keyboard.press('Digit6');
  for(let n=0;n<4;n++)await step('up');await use();await hp(7);
  await use();await step('up');await step('up');await staff(700);await hp(5);
  await phase('붉은 꽃비');await step('left');await step('left');await phase('시위를 내린 순간');await staff(650);await hp(3);
  await phase('가시 지팡이 투척 준비');await step('down');await step('down');await phase('바닥에 박힌 가시');await step('up');await inspect();
  await step('left');await step('left');await inspect();
  // Move beside the landing during the real haul, before its damage/protection
  // starts. Host input latency must not decide whether a .42s test hits early.
  await step('right',180);await hp(2);
  await p.waitForFunction(()=>contactWatch.boundAt!==null&&contactWatch.live.clock-contactWatch.boundAt>=.05,null,{timeout:3000});
  if(touch){await tap('[data-face=down]');await tap('#thumbAttack');}
  else{await p.keyboard.press('ArrowDown');await p.keyboard.press('KeyZ');}
  await p.waitForFunction(()=>contactWatch.shot!==null,null,{timeout:2000});
  assert.equal(Number(await p.locator('#bossStatus').getAttribute('aria-valuenow')),2,'protected contact cannot remove boss HP');
  await p.waitForFunction(()=>contactWatch.live.clock-contactWatch.boundAt>=.48,null,{timeout:2000});
  await staff(650);await hp(0);await menu(true);
  const observed=await p.evaluate(()=>contactWatch),save=await raw();assert.ok(save.root.defeated);assert.deepEqual(save.owned,earned.owned);assert.deepEqual(save.purse,earned.purse);assert.deepEqual(save.relief,earned.relief);assert.equal(save.hp,earned.hp);
  const protectedFrames=observed.frames.filter(f=>f.bossHp===2&&f.bound&&f.age>=.05&&f.clock<f.hurtUntil);
  assert.ok(protectedFrames.length>=5);assert.ok(protectedFrames.every(f=>!f.opening&&f.openHits===0));
  assert.ok(protectedFrames.some(f=>f.melee?.bossContact),'the actual original swing path accepted a protected contact');
  assert.ok(protectedFrames.every(f=>Math.abs(f.hurtUntil-observed.boundAt-.42)<1e-6),'no contact extends the existing protection');
  if(before)assert.ok(protectedFrames.some(f=>f.aria?.includes('시위가 풀린 순간')),'reproduce the premature opening announcement');
  else assert.ok(protectedFrames.every(f=>f.aria?.includes('피격 반응 중')),'announce the real protected state');
  const taps=observed.events.filter(e=>e.type==='recoverContact'&&e.boss&&e.t>=observed.boundAt&&e.t<observed.boundAt+.42);
  assert.equal(taps.length,before?0:1);
  const sounds=observed.sounds.filter(e=>e.kind==='recover'&&e.clock>=observed.boundAt&&e.clock<observed.boundAt+.42);
  assert.equal(sounds.length,before?0:1,'exactly one light cue for the protected contact');
  const marks=observed.frames.flatMap(f=>f.boxes.map(b=>({f,b}))),overlap=(a,b)=>b.width>0&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  if(!before){assert.ok(marks.length>0);assert.ok(protectedFrames.some(f=>f.boxes.length),'the protected post-haul mark was actually drawn');}
  const problems=marks.filter(({f,b})=>b.left<0||b.top<0||b.right>width||b.bottom>height||f.controls.some(c=>overlap(b,c)));
  assert.equal(problems.length,0,'actual tiny contact pixels stay clear of frame, HUD, controls and notices');
  await writeFile(out+'/'+id+'-protected-field.png',Buffer.from(observed.shot,'base64'));await p.screenshot({path:out+'/'+id+'-final.png'});
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);await p.locator('#book').waitFor();assert.deepEqual(await raw(),save);assert.deepEqual(errors,[]);
  const record={id,before,sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,earnedCheckpoint:process.env.EARNED_SAVE,protectedFrames,taps,sounds,marks:marks.length,problems,save,wholeReload:true,errors};records.push(record);
  await writeFile(out+'/'+id+'.json',JSON.stringify(record,null,2));console.log(id+': protected contact/cue/unchanged protection/whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),save:await raw(),watch:await p.evaluate(()=>contactWatch),errors},null,2));throw e;}
 finally{await ctx.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records},null,2));
