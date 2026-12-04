import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// Source-aware routes with native controls, actual painted locks/material
// flashes and accessible book phases. One whole earned save per private
// context, no live actor/phase/clock edits. Not blind play or device testing.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned firstLeaf or letterpress entry save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
const press=earned.scene==='letterpress';assert.ok(press||earned.scene==='firstLeaf');assert.equal(earned.archive.clasps,0);assert.deepEqual(earned.owned,['staff','bow','sword']);if(press)assert.equal(earned.archive.print,false);
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-bindery105/native';await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 const p=await ctx.newPage(),errors=[],reviews=[];p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('bindery105-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('bindery105-seeded','yes');}
  window.materialPaint={lock:null,flashes:[],hero:null,shadow:null,plate:null};const proto=CanvasRenderingContext2D.prototype,paths=new WeakMap(),stroke=proto.stroke,draw=proto.drawImage,fill=proto.fill,ellipse=proto.ellipse;
  window.materialInputs=[];for(const type of ['keydown','keyup','pointerdown','pointerup'])document.addEventListener(type,e=>window.materialInputs.push({type,t:performance.now(),code:e.code??null,repeat:e.repeat??false}),true);
  for(const method of ['beginPath','moveTo','lineTo']){const original=proto[method];proto[method]=function(...a){if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(a);}return original.apply(this,a);};}
  proto.stroke=function(...a){
   const points=paths.get(this),t=performance.now();
   const flash=this.strokeStyle==='#f3b49a'||this.strokeStyle==='#fff0b3'&&points?.length===2&&points[1][0]-points[0][0]===6&&points[0][1]===points[1][1];
   if(this.canvas.id==='field'){
    if(this.strokeStyle==='#f5d5a2'&&this.lineWidth===2&&points?.length===2&&points[0][1]===points[1][1]&&points[1][0]-points[0][0]===8)window.materialPaint.lock={x:Math.round((points[0][0]+4)/32-.5),y:Math.round(points[0][1]/32-.85),t};
    if(flash)window.materialPaint.flashes.push({t,material:this.strokeStyle==='#f3b49a'?'paper':'metal',points:points?.map(q=>[...q])});
   }
   const result=stroke.apply(this,a);
   if(this.canvas.id==='field'&&flash&&window.materialArm){window.materialArm=false;const cv=this.canvas;queueMicrotask(()=>{window.materialFrame={t:performance.now(),data:cv.toDataURL('image/png')};});}
   return result;
  };
  proto.ellipse=function(...a){if(this.canvas.id==='field'&&this.fillStyle==='#796672'&&a[2]===16&&a[3]===7)window.materialPaint.shadow={x:a[0],y:a[1],t:performance.now()};return ellipse.apply(this,a);};
  proto.fill=function(...a){
   const pts=paths.get(this),shadow=window.materialPaint.shadow;
   if(this.canvas.id==='field'&&this.fillStyle==='#b99c78'&&pts?.length===4&&shadow)window.materialPaint.plate={x:(pts[0][0]+17)/32-.5,y:(shadow.y-3)/32-.85,lift:shadow.y-pts[0][1]-12,t:performance.now()};
   return fill.apply(this,a);
  };
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'&&src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8)window.materialPaint.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32,t:performance.now()};
   return draw.call(this,src,...a);
  };
 },{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),click=l=>phone?l.tap():l.click();
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  const expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  // Wait for the actual completed step, not an assumed wall-clock duration.
  // A busy renderer can otherwise receive the next tap during the old step
  // and legitimately queue it, making a route controller overshoot its cell.
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key)),hero=window.materialPaint.hero;return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y&&hero&&Math.hypot(hero.x-s.p.x,hero.y-s.p.y)<.13;},{key,expected},{timeout:4000});
  await ready();const after=await raw();assert.deepEqual([after.scene,after.p],expected,mode+' '+face+' from '+JSON.stringify(old.p));
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path]of q){if(at.x===x&&at.y===y){route=path;break;}for(const [face,[dx,dy]]of Object.entries(dirs)){
   const next={x:at.x+dx,y:at.y+dy},id=next.x+','+next.y;if(seen.has(id)||blocked(s,next)||map.exits.some(e=>e.x===next.x&&e.y===next.y))continue;seen.add(id);q.push([next,[...path,face]]);
  }}assert.ok(route,'static floor route');for(const face of route)await direction(face);
 }
 async function exit(to){const old=await raw(),door=SCENES[old.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[door.face];await go(door.x-dx,door.y-dy);await direction(door.face);assert.equal((await raw()).scene,to);}
 async function act(which){if(phone)await click(p.locator({staff:'#thumbAttack',sling:'#thumbRanged',sword:'#thumbUse',inspect:'#inspect'}[which]));else await p.keyboard.press({staff:'KeyZ',sling:'Space',sword:'KeyX',inspect:'KeyE'}[which]);}
 async function phase(pattern){await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:18000});}
 async function lock(x,y){await p.waitForFunction(({x,y})=>{const q=window.materialPaint.lock;return q?.x===x&&q.y===y&&performance.now()-q.t<90;},{x,y},{timeout:18000});}
 async function snap(name){
  // Read one complete already-painted frame before filesystem/page captures
  // consume a short reaction window. The pixels themselves are untouched.
  const {save,paint,data,capturedAt}=await p.evaluate(key=>{const captured=window.materialFrame;window.materialFrame=null;return {save:JSON.parse(localStorage.getItem(key)),paint:window.materialPaint,data:captured?.data??document.getElementById('field').toDataURL('image/png'),capturedAt:captured?.t??null};},key);reviews.push({name,save,paint,capturedAt});
  await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(save,null,2));await writeFile(out+'/'+mode+'-'+name+'-field.png',Buffer.from(data.split(',')[1],'base64'));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});
 }
 try{
  await p.goto(base+'worldtree.html?v=bindery105');await ready();assert.deepEqual(await raw(),earned);
  if(press){
   await go(12,9);await lock(12,9);await direction('down');await direction('down');
   await p.waitForFunction(()=>{const q=window.materialPaint.plate;return q&&Math.abs(q.x-12)<.05&&Math.abs(q.y-9)<.05&&q.lift<.1&&performance.now()-q.t<100;},null,{timeout:18000});
   await direction('up');const before=await raw(),time=await p.evaluate(()=>{window.materialArm=true;window.materialFrame=null;return performance.now();});await act('staff');await p.waitForTimeout(100);
   assert.equal(await p.evaluate(t=>window.materialPaint.flashes.some(f=>f.t>t&&f.material==='metal'),time),!process.env.BEFORE,'actual plate resistance flash');assert.deepEqual(await raw(),before);await snap('press-material');
   await go(13,10);await go(15,7);await lock(15,7);await direction('down');await direction('down');await p.waitForTimeout(1000);assert.equal((await raw()).archive.print,true);await click(p.locator('#journal'));await snap('printed-cloth');
   const saved=await raw();await p.reload();await ready();assert.deepEqual(await raw(),saved);assert.deepEqual(errors,[]);
   console.log(mode+' earned press entry → actual ground contact/material → fixed lock/dodge → print → exact reload passed'+(process.env.BEFORE?' (104 baseline: no resistance flash)':''));continue;
  }
  await go(8,8);await lock(8,8);await direction('down');await direction('down');await phase('붉은 책끈이 드러남');await direction('up');
  const before=await raw();assert.match(await p.locator('#inspect').innerText(),/붉은 책끈 끊기/);
  const t=await p.evaluate(()=>{window.materialArm=true;window.materialFrame=null;return performance.now();});await act('staff');await p.waitForTimeout(125);
  const staffFlashes=await p.evaluate(t=>window.materialPaint.flashes.filter(f=>f.t>t),t);
  assert.equal(staffFlashes.length>0,!process.env.BEFORE,'actual staff material flash');assert.deepEqual(await raw(),before,'staff contact cannot cut or damage');
  await snap('staff-material');await p.waitForTimeout(200);
  const shot=await p.evaluate(()=>{window.materialArm=true;window.materialFrame=null;return performance.now();});await act('sling');await p.waitForTimeout(170);
  const slingFlashes=await p.evaluate(t=>window.materialPaint.flashes.filter(f=>f.t>t),shot);
  assert.equal(slingFlashes.length>0,!process.env.BEFORE,'a new actual stone material flash after the staff flash expired');assert.deepEqual(await raw(),before);
  await snap('sling-material');await act('sword');await p.waitForTimeout(120);assert.equal((await raw()).archive.clasps,1);await snap('first-binding');
  // A real ordinary reload retains the binding and purse, without re-seeding.
  await click(p.locator('#journal'));const partial=await raw();await p.reload();await ready();assert.deepEqual(await raw(),partial);await click(p.locator('#journal'));await snap('partial-reload');await click(p.locator('#closeBook'));
  await go(16,8);await lock(16,8);await direction('down');await direction('down');await phase('붉은 책끈이 드러남');await direction('up');await act('sword');await p.waitForTimeout(150);
  assert.equal((await raw()).archive.clasps,3);await snap('book-closed');await exit('witchCourt');await go(15,6);await direction('up',true);await act('inspect');await p.waitForTimeout(200);
  assert.deepEqual((await raw()).owned,['staff','bow','sword','rope']);await click(p.locator('#journal'));await snap('rope');
  const saved=await raw();await p.reload();await ready();assert.deepEqual(await raw(),saved);assert.deepEqual(errors,[]);
  console.log(mode+' earned firstLeaf → actual book lock → staff/stone resistance → sword bindings → exact reload → rope passed'+(process.env.BEFORE?' (104 baseline: no resistance flash)':''));
 }catch(e){await snap('failure');throw e;}finally{await writeFile(out+'/'+mode+'-review.json',JSON.stringify({reviews,errors,save:await raw(),inputs:await p.evaluate(()=>window.materialInputs)},null,2));await ctx.close();}
}}finally{await browser.close();}
