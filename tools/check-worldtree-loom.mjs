import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Source-aware routes, actually earned saves and ordinary keys/taps only.
// The Canvas observer reads original source cells; it never changes game state.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',version=process.env.VERSION||'loom88',out=process.env.OUTPUT_DIR||'/tmp/worldtree-loom88/native',key='butter.elias-treasures.v1';
const checkTargets=process.env.CHECK_TARGETS==='1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the actually earned, unsewn workshop entry save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'loomhouse');assert.equal(earned.veil.stitches,0);assert.equal(earned.owned.length,4);
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},cols={down:0,left:1,right:2,up:3};await mkdir(out,{recursive:true});
function observe(){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,cache=new WeakMap(),shapes=new WeakMap(),begin=proto.beginPath,ellipse=proto.ellipse,stroke=proto.stroke,fill=proto.fill;
 window.loomPaint={phase:'entry',cells:[],needle:null,dock:null};
 function outline(c,q,pad){
  const [x,y,rx,ry,a,start,end]=q,m=c.getTransform(),r=c.canvas.getBoundingClientRect(),d=c.canvas.width/r.width,points=[];
  for(let i=0;i<=48;i++){
   const t=start+(end-start)*i/48,xx=x+rx*Math.cos(t)*Math.cos(a)-ry*Math.sin(t)*Math.sin(a),yy=y+rx*Math.cos(t)*Math.sin(a)+ry*Math.sin(t)*Math.cos(a);
   for(const dx of [-pad,pad])for(const dy of [-pad,pad])points.push({x:(m.a*(xx+dx)+m.c*(yy+dy)+m.e)/d+r.left,y:(m.b*(xx+dx)+m.d*(yy+dy)+m.f)/d+r.top});
  }
  return {at:performance.now(),world:{x,y},rect:{left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}};
 }
 proto.beginPath=function(...a){if(this.canvas.id==='field')shapes.delete(this);return begin.apply(this,a);};
 proto.ellipse=function(...a){if(this.canvas.id==='field')shapes.set(this,a);return ellipse.apply(this,a);};
 proto.stroke=function(...a){const q=shapes.get(this);if(this.canvas.id==='field'&&q?.[2]===5&&q[3]===9&&this.strokeStyle==='#f1cc8b')window.loomPaint.needle=outline(this,q,2);return stroke.apply(this,a);};
 proto.fill=function(...a){const q=shapes.get(this);if(this.canvas.id==='field'&&q?.[2]===13&&q[3]===3&&this.fillStyle==='#958170')window.loomPaint.dock=outline(this,[q[0],q[1]-7,16,11,0,0,Math.PI*2],.5);return fill.apply(this,a);};
 CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
  if(this.canvas.id==='field'&&image instanceof HTMLImageElement&&a.length===8&&/journey-ghosts|butter-plush-64/.test(image.src)){
   let byCell=cache.get(image);if(!byCell){byCell=new Map();cache.set(image,byCell);}const id=a.slice(0,4).join('/');let bounds=byCell.get(id);
   if(!bounds){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(image,...a.slice(0,4),0,0,cv.width,cv.height);const data=c.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,r=-1,b=-1;
    for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>64){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}bounds=r<0?null:{l,t,r:r+1,b:b+1};byCell.set(id,bounds);
   }
   const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});let rect=null;
   if(bounds){const pts=[[bounds.l,bounds.t],[bounds.r,bounds.t],[bounds.l,bounds.b],[bounds.r,bounds.b]].map(([x,y])=>point(a[4]+x/a[2]*a[6],a[5]+y/a[3]*a[7]));rect={left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};}
   window.loomPaint.cells.push({phase:window.loomPaint.phase,ghost:image.src.includes('journey-ghosts'),source:image.src,decoded:image.complete&&image.naturalWidth>0,col:a[0]/a[2],row:a[1]/a[3],bounds,rect});if(window.loomPaint.cells.length>1800)window.loomPaint.cells.shift();
  }return draw.call(this,image,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of process.env.MODES==='retry'?[]:(process.env.MODES||'keys,touch,reduced').split(',')){
 const touch=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(observe);const p=await ctx.newPage(),errors=[],requests=[],ledger={input:process.env.CHECKPOINT_FILE,mode,spots:0};p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('journey-ghosts'))requests.push(r.url());});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 const phase=name=>p.evaluate(name=>window.loomPaint.phase=name,name);
 async function snap(name,check=true){
  const saved=await raw();
  if(checkTargets&&check&&saved.scene==='loomhouse'&&!saved.veil.hemmed){
   await p.waitForTimeout(70);
   const view=await p.evaluate(count=>{
    const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};},note=document.getElementById('fieldNotice');
    return {target:count<3?window.loomPaint.needle:window.loomPaint.dock,now:performance.now(),width:innerWidth,height:innerHeight,notice:!note.hidden?{...rect(note),text:note.innerText,fit:note.dataset.fit,visible:getComputedStyle(note).visibility!=='hidden'}:null,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>!e.hidden&&e.getBoundingClientRect().width).map(rect)};
   },saved.veil.stitches);
   ledger.targets??=[];ledger.targets.push({name,stitches:saved.veil.stitches,view});
   assert.ok(view.target&&view.now-view.target.at<300,'current physical next target is painted');
   const q=view.target.rect,overlaps=c=>q.left<c.right&&q.right>c.left&&q.top<c.bottom&&q.bottom>c.top;
   assert.ok(q.left>=0&&q.right<=view.width&&q.top>=0&&q.bottom<=view.height,'whole next target is in view');
   assert.ok(view.controls.every(c=>!overlaps(c)),'the next needle/dock is clear of actual controls');
   if(view.notice){assert.ok(view.notice.visible&&view.notice.fit==='true','the explanatory card remains readable');assert.ok(!overlaps(view.notice),'the hint does not cover its next golden needle/dock');}
  }
  await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));
 }
 async function action(command){if(touch)await activate(p.locator(command==='use'?'#thumbUse':'#inspect'));else await p.keyboard.press(command==='use'?'KeyX':'KeyE');await p.waitForTimeout(240);await ready();}
 async function step(face,{wall=false}={}){
  const before=await raw(),[dx,dy]=dirs[face],door=SCENES[before.scene].exits.find(d=>d.x===before.p.x+dx&&d.y===before.p.y+dy&&d.face===face);
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(before.worn?250:190);await ready();const after=await raw();
  if(wall){assert.deepEqual(after.p,before.p);return;}
  const expected=door?[door.to,door.arrive]:[before.scene,{x:before.p.x+dx,y:before.p.y+dy}];
  if(JSON.stringify([after.scene,after.p])!==JSON.stringify(expected)&&/나무눈이 번쩍/.test(await p.locator('[data-notice-body]').innerText())){ledger.spots++;return false;}
  assert.deepEqual([after.scene,after.p],expected,mode+' '+face+' from '+JSON.stringify(before.p));return true;
 }
 function route(s,x,y){const q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);for(const [at,path] of q){if(at.x===x&&at.y===y)return path;for(const [face,[dx,dy]] of Object.entries(dirs)){
  const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES[s.scene].exits.some(d=>d.x===n.x&&d.y===n.y))continue;seen.add(id);q.push([n,[...path,face]]);
 }}return null;}
 async function go(x,y){for(let i=0;i<160;i++){const s=game(await raw()),path=route(s,x,y);assert.ok(path,'real route '+s.scene+' '+x+','+y);if(!path.length)return;await step(path[0]);}assert.fail('route did not converge');}
 async function room(to){const s=await raw(),d=SCENES[s.scene].exits.find(d=>d.to===to);assert.ok(d,to);const [dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await step(d.face);assert.equal((await raw()).scene,to);}
 async function gear(id){await activate(p.locator('#swap'));assert.equal(await p.locator('#quickChoices button').count(),(await raw()).owned.length);await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(80);assert.equal((await raw()).equipped,id);}
 async function releaseUI(){const ui=await p.evaluate(()=>({title:document.getElementById('use').title,thumb:document.getElementById('thumbUse').getAttribute('aria-label'),inspect:document.getElementById('inspect').hidden?null:document.querySelector('#inspect span').textContent,icon:document.getElementById('toolIcon').toDataURL(),pressed:document.getElementById('use').getAttribute('aria-pressed')}));assert.match(ui.title,/수선 잠시 멈추기/);assert.equal(ui.thumb,'수선 잠시 멈추기');assert.equal(ui.inspect,'수선 잠시 멈추기');assert.equal(ui.pressed,null);return ui;}
 const icon=()=>p.locator('#toolIcon').evaluate(e=>e.toDataURL());
 async function drop(command){const before=await raw();await action(command);const after=await raw();assert.deepEqual(after,{...before,thread:null});}
 try{
  await p.goto(base+'worldtree.html?v='+version);await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();
  assert.ok(requests.length,'cloak is prepared before ownership');await go(10,9);const ropeIcon=await icon();await action('inspect');for(const f of ['up','up','right','right'])await step(f);assert.equal((await raw()).veil.stitches,1);
  const holding=await releaseUI();assert.notEqual(holding.icon,ropeIcon);await snap('holding');
  if(mode==='touch')for(const [width,height] of [[785,412],[360,740],[430,932],[568,320],[412,785]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(120);await releaseUI();const layout=await p.evaluate(()=>{const r=document.getElementById('inspect').getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:innerWidth,h:innerHeight,scroll:document.documentElement.scrollWidth};});assert.ok(layout.x>=0&&layout.y>=0&&layout.right<=layout.w&&layout.bottom<=layout.h&&layout.scroll<=layout.w);await snap('holding-'+width+'x'+height);
  }
  if(process.env.TARGETS_ONLY==='1'){await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));console.log(mode+' actual first seam/next golden needle and current hint remain visible');continue;}
  await drop('inspect');assert.equal(await icon(),ropeIcon);await snap('released');
  await gear('bow');const bowIcon=await icon();await action('inspect');assert.ok((await raw()).thread);assert.equal((await releaseUI()).icon,holding.icon);await drop('use');assert.equal(await icon(),bowIcon);
  await gear('staff');const staffIcon=await icon();await action('inspect');const thread=(await raw()).thread,light=(await raw()).lanternOn;assert.equal(await icon(),staffIcon);assert.match(await p.locator('#use').getAttribute('aria-label'),/등불/);await action('use');assert.deepEqual((await raw()).thread,thread);assert.equal((await raw()).lanternOn,!light);await drop('inspect');assert.equal((await raw()).lanternOn,!light);
  const partial=await raw();await room('dyeYard');await p.reload();await ready();assert.equal((await raw()).veil.stitches,1);assert.deepEqual((await raw()).seams,partial.seams);await room('loomhouse');await go(12,7);await gear('rope');await action('inspect');assert.ok((await raw()).thread);
  for(const f of ['down','down','down','right','right'])await step(f);assert.equal((await raw()).veil.stitches,2);await snap('second-seam');await drop('inspect');await p.reload();await ready();await action('inspect');assert.ok((await raw()).thread);
  for(const f of ['up','up','up','right','right'])await step(f);assert.equal((await raw()).veil.stitches,3);await snap('third-seam');
  for(const f of ['right','down'])await step(f);assert.equal((await raw()).veil.hemmed,true);assert.equal((await raw()).owned.length,4);await snap('hemmed');
  await step('right');await action('inspect');assert.deepEqual((await raw()).owned,[...earned.owned,'shroud']);assert.equal((await raw()).equipped,'shroud');
  // First use is in the acquisition room, with no intervening reload or doorway.
  await phase('firstWear');await action('use');assert.equal((await raw()).worn,true);await snap('first-wear');ledger.firstWear=await raw();ledger.facings={};
  for(const face of ['left','up','right','down']){await phase(face);await step(face);const cells=await p.evaluate(face=>window.loomPaint.cells.filter(c=>c.phase===face&&c.ghost),face);assert.ok(cells.some(c=>c.col===cols[face]&&[9,10].includes(c.row)&&c.decoded&&c.bounds),'real nonempty original worn '+face);ledger.facings[face]=cells;}
  await activate(p.locator('#journal'));const paused=await raw();await p.waitForTimeout(400);assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));await p.reload();await ready();assert.deepEqual(await raw(),paused);await snap('worn-reload');
  await room('dyeYard');await go(18,9);await go(15,10);await go(8,10);await room('watchmere');await go(9,10);await p.waitForTimeout(700);await action('use');assert.equal((await raw()).worn,false);await step('right',{wall:true});await action('use');assert.equal((await raw()).worn,true);await p.waitForTimeout(700);await snap('ward');
  for(const [x,y] of [[12,10],[13,12],[17,12],[17,10],[18,9],[21,8],[21,6]]){await go(x,y);await p.waitForTimeout(700);}await step('up',{wall:true});await action('inspect');assert.equal((await raw()).veil.latch,true);await snap('latch');
  await action('use');await room('hedgepath');await room('hub');await p.reload();await ready();const end=await raw();assert.equal(end.veil.latch,true);assert.equal(end.veil.stitches,3);assert.equal(end.owned.length,5);assert.equal(end.purse.gold,earned.purse.gold);assert.equal(end.cleared.includes('dye-forager'),earned.cleared.includes('dye-forager'));assert.deepEqual(errors,[]);ledger.end=end;ledger.requests=requests;await snap('return');
  await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));console.log(mode+' actual entry → release/staff exception → interrupted work/reload → three seams → same-room first wear/four facings/reload → cloak gate → latch → hub passed');
 }catch(error){await snap('failure',false);await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),errors,targets:ledger.targets,save:await raw()},null,2));throw error;}finally{await ctx.close();}
}
 // Deliberately failed required-art transport: preserve the earned save until retry.
 if(process.env.REPAIRED_CHECKPOINT){
  const repaired=JSON.parse(await readFile(process.env.REPAIRED_CHECKPOINT,'utf8'));assert.equal(repaired.owned.length,4);assert.ok(repaired.veil.hemmed);
  const ctx=await browser.newContext({viewport:{width:412,height:785},hasTouch:true,isMobile:true,ignoreHTTPSErrors:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{await p.goto(base+'worldtree.html?v='+version);await p.locator('main[aria-busy=false]').waitFor();await p.route('**/journey-ghosts.webp*',r=>r.abort());await p.evaluate(({key,repaired})=>localStorage.setItem(key,JSON.stringify(repaired)),{key,repaired});await p.reload();await p.locator('#retryArt').waitFor({state:'visible',timeout:60000});
   const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),before=await raw();assert.equal(await p.locator('main').getAttribute('aria-busy'),'true');for(const k of ['ArrowRight','KeyE','KeyX'])await p.keyboard.press(k);assert.deepEqual(await raw(),before);await p.screenshot({path:out+'/retry-blocked.png'});
   await p.unroute('**/journey-ghosts.webp*');await p.locator('#retryArt').tap();await p.locator('main[aria-busy=false]').waitFor();assert.deepEqual(await raw(),before);await p.locator('[data-face=right]').tap();await p.waitForTimeout(210);await p.locator('#inspect').tap();await p.waitForTimeout(180);await p.locator('#thumbUse').tap();await p.waitForTimeout(240);assert.ok((await raw()).worn);await p.locator('[data-face=left]').tap();await p.waitForTimeout(300);assert.deepEqual((await raw()).p,{x:17,y:8});assert.deepEqual(errors,[]);await p.screenshot({path:out+'/retry-worn.png'});await writeFile(out+'/retry-save.json',JSON.stringify(await raw(),null,2));console.log('injected sheet failure → input/save held → actual retry → same-room receive/wear/walk passed');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
