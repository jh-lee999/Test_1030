import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Whole earned standing checkpoint. Known floor routes, actually painted lock
// brackets and accessible boss status drive normal inputs, never model writes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-rain96/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned first-clasp standing save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'firstLeaf');assert.deepEqual(earned.p,{x:8,y:8});assert.equal(earned.archive.clasps,0);assert.deepEqual(earned.owned,['staff','bow','sword']);
await mkdir(out,{recursive:true});
function observe(foot){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillRect,stroke=proto.stroke,paths=new WeakMap();
 let hero=null,lock=null,range=null;window.bookWitness={frames:[],lastLock:null,shot:null,record:true};
 const arc=proto.arc;proto.arc=function(x,y,r,...a){if(this.canvas.id==='field'&&Math.abs(r-1.05*32)<.01){
  const m=this.getTransform(),f=this.canvas.getBoundingClientRect(),d=this.canvas.width/f.width,points=[[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]].map(([xx,yy])=>({x:(m.a*xx+m.c*yy+m.e)/d+f.x,y:(m.b*xx+m.d*yy+m.f)/d+f.y}));
  const rect={left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))};
  const controls=window.bookWitness.controls??=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].map(el=>{const b=el.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};}).filter(b=>b.width&&b.height);
  range={x:x/32-.5,y:y/32-foot,radius:r/32,rect,field:{left:f.left,right:f.right,top:f.top,bottom:f.bottom},controls};
 }return arc.call(this,x,y,r,...a);};
 for(const method of ['beginPath','moveTo','lineTo']){
  const original=proto[method];proto[method]=function(...a){if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(a);}return original.apply(this,a);};
 }
 proto.stroke=function(...a){const p=paths.get(this);
  if(this.canvas.id==='field'&&this.strokeStyle==='#f5d5a2'&&this.lineWidth===2&&p?.length===2&&p[0][1]===p[1][1]&&p[1][0]-p[0][0]===8){lock={x:Math.round((p[0][0]+4)/32-.5),y:Math.round(p[0][1]/32-foot),at:performance.now()};window.bookWitness.lastLock=lock;}
  return stroke.apply(this,a);
 };
 proto.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('butter-plush-64')&&a.length===8){const m=this.getTransform();hero={source,a,m:{a:m.a,b:m.b,c:m.c,d:m.d,e:m.e,f:m.f},smoothing:this.imageSmoothingEnabled,alpha:this.globalAlpha,foot:{x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32}};}
  return draw.call(this,source,...a);
 };
 proto.fillRect=function(x,y,w,h){
  if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height){
   const state=window.bookWitness;
   if(state.record&&hero&&lock&&Math.hypot(hero.foot.x-lock.x,hero.foot.y-(lock.y-1))<.08){
    const {a,m}=hero,points=[[a[4],a[5]],[a[4]+a[6],a[5]],[a[4],a[5]+a[7]],[a[4]+a[6],a[5]+a[7]]].map(([xx,yy])=>({x:m.a*xx+m.c*yy+m.e,y:m.b*xx+m.d*yy+m.f}));
    const left=Math.max(0,Math.floor(Math.min(...points.map(p=>p.x)))),top=Math.max(0,Math.floor(Math.min(...points.map(p=>p.y)))),right=Math.min(w,Math.ceil(Math.max(...points.map(p=>p.x)))),bottom=Math.min(h,Math.ceil(Math.max(...points.map(p=>p.y))));
    if(right>left&&bottom>top){
     const cv=document.createElement('canvas');cv.width=right-left;cv.height=bottom-top;const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=hero.smoothing;c.globalAlpha=hero.alpha;c.setTransform(m.a,m.b,m.c,m.d,m.e-left,m.f-top);draw.call(c,hero.source,...a);
     const expected=c.getImageData(0,0,cv.width,cv.height).data,actual=this.getImageData(left,top,cv.width,cv.height).data;let opaque=0,matching=0;
     for(let i=0;i<expected.length;i+=4)if(expected[i+3]>250){opaque++;if(Math.max(Math.abs(expected[i]-actual[i]),Math.abs(expected[i+1]-actual[i+1]),Math.abs(expected[i+2]-actual[i+2]))<=5)matching++;}
     if(opaque){state.frames.push({at:performance.now(),foot:hero.foot,lock,range,opaque,matching,ratio:matching/opaque,pose:a.slice(0,4),rect:{left,top,right,bottom}});if(!state.shot)state.shot=this.canvas.toDataURL();if(state.frames.length>300)state.frames.shift();}
    }
   }hero=null;lock=null;range=null;
  }return fill.call(this,x,y,w,h);
 };
}
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'||mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(observe,process.env.BEFORE ? .5 : .85);const p=await ctx.newPage(),errors=[],ledger={checkpoint:process.env.CHECKPOINT_FILE,mode,before:!!process.env.BEFORE,samples:[]};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>phone?l.tap():l.click();
 async function step(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(d=>d.x===old.p.x+dx&&d.y===old.p.y+dy&&d.face===face),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  if(solid)await p.waitForTimeout(90);else await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y;},{key,expected},{timeout:2000});await ready();
 }
 async function phase(pattern){await p.waitForFunction(pattern=>new RegExp(pattern).test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),pattern,{timeout:16000});}
 async function inspect(){if(phone)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(120);await ready();}
 async function snap(name){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(save,null,2));return save;}
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const [at,route] of q){if(at.x===x&&at.y===y){path=route;break;}for(const [face,[dx,dy]] of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(d=>d.x===n.x&&d.y===n.y))continue;seen.add(id);q.push([n,[...route,face]]);}}
  assert.ok(path,'known real floor route');for(const face of path)await step(face);
 }
 async function sample(index,x){
  await p.evaluate(()=>{window.bookWitness.frames=[];window.bookWitness.shot=null;window.bookWitness.record=true;});
  await p.waitForFunction(x=>{const l=window.bookWitness.lastLock;return l?.x===x&&l.y===8&&performance.now()-l.at<90;},x,{timeout:16000});
  await step('up');
  await p.waitForFunction(()=>window.bookWitness.frames.length>=2);
  // Leave on the actual lock cue. Reading/encoding the captured frame happens
  // after dodging so diagnostic work cannot spend the avoidance window.
  await step('up');
  const witness=await p.evaluate(()=>{window.bookWitness.record=false;return {frames:window.bookWitness.frames,shot:window.bookWitness.shot};});
  assert.ok(witness.frames.length>=2);const score=Math.min(...witness.frames.map(f=>f.ratio));
  await writeFile(out+'/'+mode+'-clasp'+index+'-field.png',Buffer.from(witness.shot.split(',')[1],'base64'));ledger.samples.push({index,score,frames:witness.frames});
  if(process.env.BEFORE)assert.ok(score<.65,'the old book covers a substantial part of the actual original body');else{
   assert.ok(score>.92,'the original body stays visible during the overlapping airborne attack');
   for(const f of witness.frames){assert.ok(f.range);assert.ok(Math.hypot(f.range.x-f.lock.x,f.range.y-f.lock.y)<1e-6);assert.equal(f.range.radius,1.05);assert.ok(Math.hypot(f.foot.x-f.range.x,f.foot.y-f.range.y)<f.range.radius,'a one-step retreat is still visibly inside the real impact region');
    const {rect:r,field:field,controls}=f.range;assert.ok(r.left>=field.left&&r.right<=field.right&&r.top>=field.top&&r.bottom<=field.bottom,'the complete danger circle stays inside the actual field');
    assert.ok(!controls.some(b=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top),'danger circle clear of actual HUD/touch controls');
   }
  }
  await phase('붉은 책끈이 드러남');await step('down');assert.match(await p.locator('#inspect').innerText(),/붉은 책끈/);await inspect();assert.equal((await raw()).archive.clasps,index?3:1);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'folio96'));await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();assert.deepEqual(await raw(),earned);
  await sample(0,8);
  // Reach the real safe row before diagnostic screenshots/I/O. Observe the
  // first wave before travelling; a late phase wait could catch a later wave.
  await step('right');await step('down');await step('down');await phase('낱장이 쓸고 지나감');for(let n=0;n<7;n++)await step('right');
  await p.waitForFunction(()=>!/낱장이 쓸고 지나감/.test(document.getElementById('bossStatus').getAttribute('aria-valuetext')),null,{timeout:16000});
  const partial=await raw();assert.equal(partial.hp,earned.hp);ledger.partial=partial;await p.reload();await ready();assert.equal((await raw()).archive.clasps,1);assert.equal((await raw()).hp,partial.hp);await step('up');await sample(1,16);
  ledger.victory=await snap('closed-book');assert.equal(ledger.victory.archive.clasps,3);assert.equal(ledger.victory.hp,earned.hp);assert.equal(await p.locator('#bossStatus').isHidden(),true);assert.deepEqual(ledger.victory.owned,earned.owned);assert.deepEqual(ledger.victory.purse,earned.purse);
  await go(19,6);await step('right');assert.equal((await raw()).scene,'witchCourt');await go(15,6);await step('up',true);await inspect();ledger.rope=await snap('rope');assert.deepEqual(ledger.rope.owned,[...earned.owned,'rope']);assert.equal(ledger.rope.hp,earned.hp);assert.deepEqual(ledger.rope.purse,earned.purse);
  await activate(p.locator('#journal'));const paused=await raw();await p.waitForTimeout(250);assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));await p.reload();await ready();assert.equal((await raw()).archive.clasps,3);assert.deepEqual((await raw()).owned,ledger.rope.owned);
  assert.deepEqual(errors,[]);ledger.errors=errors;await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));console.log(mode+' '+(process.env.BEFORE?'frozen95 body occlusion reproduced':'original body remains visible')+'; both locks/cuts, page-fan gap, partial reload, victory and NPC rope passed; body color matches '+ledger.samples.map(s=>s.score.toFixed(3)).join('/'));
 }catch(error){await snap('failure');const witness=await p.evaluate(()=>({frames:window.bookWitness.frames,lastLock:window.bookWitness.lastLock}));await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),ledger,witness,errors},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
