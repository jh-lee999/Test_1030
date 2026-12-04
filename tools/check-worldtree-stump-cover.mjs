import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {observeDuel,duelReport} from './worldtree-duel-observer.mjs';
// Source-aware native combat from a whole staff-earned four-HP boss save.
// No live actor, health, clock, treasure or progress edits. This is not blind play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-opening116/cover',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
assert.ok(process.env.CHECKPOINT_FILE,'Pass an actual earned heartwell entry save');
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const tag of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=tag!=='keys',ctx=await browser.newContext({viewport:tag==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:tag==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(observeDuel);
 const p=await ctx.newPage(),errors=[],paint=[];let segment=0,completed=false;p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;window.actualHero=null;
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'&&src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8)window.actualHero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};
   return draw.call(this,src,...a);
  };
 });
  async function drain(){const frames=await p.evaluate(()=>{const a=window.duelPaint.trace;window.duelPaint.trace=[];return a;});paint.push(...frames.map(f=>({...f,segment})));segment++;}

 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const snap=async name=>{await p.evaluate(name=>{window.duelPaint.phase=name;},name);await writeFile(out+'/'+tag+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+tag+'-'+name+'.png'});};
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForTimeout(old.worn?250:190);await ready();
  const expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));const h=window.actualHero;return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y&&h&&Math.hypot(h.x-s.p.x,h.y-s.p.y)<.13;},{key,expected},{timeout:4000});
  const after=await raw();
  assert.deepEqual([after.scene,after.p],expected,tag+' '+face+' from '+old.scene+' '+JSON.stringify(old.p));
 }
 async function act(which){
  if(phone)await p.locator({inspect:'#inspect',use:'#thumbUse',attack:'#thumbAttack'}[which]).tap();
  else await p.keyboard.press({inspect:'KeyE',use:'KeyX',attack:'KeyZ'}[which]);
  await p.waitForTimeout(which==='use'?250:which==='inspect'?220:110);
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){
   if(at.x===x&&at.y===y){route=path;break;}
   for(const [face,[dx,dy]] of Object.entries(dirs)){
    const next={x:at.x+dx,y:at.y+dy},id=next.x+','+next.y;
    if(seen.has(id)||blocked(s,next)||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;
    seen.add(id);q.push([next,[...path,face]]);
   }
  }
  assert.ok(route,'route '+s.scene+' '+x+','+y);for(const face of route)await direction(face);
 }
 try{
  const checkpoint=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.equal(checkpoint.scene,'heartwell');assert.equal(checkpoint.owned.length,6);assert.ok(checkpoint.root.crossed);
  await p.goto(base+'worldtree.html?v='+(process.env.BEFORE?'clinic115':process.env.VERSION||'opening116'));await ready();await p.evaluate(({key,checkpoint})=>localStorage.setItem(key,JSON.stringify(checkpoint)),{key,checkpoint});await drain();await p.reload();await ready();
  async function phase(pattern){await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:15000});}
  assert.equal((await raw()).battleHp,4);await go(7,11);await phase('금빛 탄환 조준');await p.waitForTimeout(600);await go(6,11);await phase('시위를 내린 순간');await go(7,11);const covered=await raw();await phase('뿌리의 파동');await snap('wave-cover');await p.waitForTimeout(900);assert.equal((await raw()).hp,covered.hp);await go(9,9);await go(9,8);await phase('시위를 내린 순간');await act('attack');await p.waitForTimeout(180);assert.equal((await raw()).battleHp,2);await snap('wave-counter');
  await go(15,9);await phase('붉은 꽃비');await direction('up');await phase('시위를 내린 순간');await act('attack');await p.waitForTimeout(180);assert.ok((await raw()).root.defeated);await p.waitForTimeout(1500);await snap('defeated');await writeFile(out+'/'+tag+'-checkpoint.json',JSON.stringify(await raw(),null,2));assert.deepEqual(errors,[]);completed=true;console.log(tag+' whole actual staff-earned4HP fight → native arrow sidestep → real stump wave cover → staff counter → rain sidestep → staff victory; no relic use, sling or supply spent',JSON.stringify({hp:(await raw()).hp,relief:(await raw()).relief}));

 }catch(error){await snap('failure');console.error(await raw(),errors);throw error;}finally{
  await drain();await writeFile(out+'/'+tag+'-paint.json',JSON.stringify(paint,null,2));const report=duelReport(paint);await writeFile(out+'/'+tag+'-view-check.json',JSON.stringify(report,null,2));await ctx.close();
  if(completed){assert.ok(report.frames>100);assert.ok(report.poses.hero>3&&report.poses.boss>3);assert.deepEqual(report.issues,[],'whole original hero, boss and fork must remain visible and clear of controls/notices');if(process.env.BEFORE)assert.ok(report.camera.largeSteps.length,'the old walking cut is reproduced');else assert.deepEqual(report.camera.largeSteps,[],'no large camera cut during the fight or its return');console.log(tag+' '+report.frames+' actual combat source observations, zero clipped/control/notice overlaps; camera max step '+report.camera.maxStep.toFixed(2)+'px');}
 }
}}finally{await browser.close();}
