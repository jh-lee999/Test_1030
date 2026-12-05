import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {DECKS,cleat} from '../worldtree-witch.js';
// Earned checkpoints, native controls, known routes and read-only painted ring
// observations. No game clock/state hooks; this is not an unfamiliar playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const checkCue=process.env.CHECK_CUE==='1';
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-tether84/native',key='butter.elias-treasures.v1',deck=DECKS[process.env.DECK||'rootspan'];
assert.ok(deck&&process.env.CHECKPOINT_FILE,'Pass an actual earned root bank or witch palace rope save');await mkdir(out,{recursive:true});
const end=process.env.END||(deck.id==='bell'?'high':'low'),ringLong=end==='low'?deck.a+.72:deck.b-.72;
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true}),p=await ctx.newPage(),errors=[],observations=[],trace=[];
 let segment=0;p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,begin=proto.beginPath,ellipse=proto.ellipse,fill=proto.fill,stroke=proto.stroke,shapes=new WeakMap(),bounds=new Map();
  window.tetherPaint={phase:'arrival',frame:null,trace:[],tip:0};
  const point=(c,x,y)=>{const m=c.getTransform(),d=c.canvas.width/c.canvas.clientWidth;return {x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d};};
  const rect=(c,x,y,rx,ry)=>{const a=point(c,x-rx,y-ry),b=point(c,x+rx,y+ry);return {left:a.x,top:a.y,right:b.x,bottom:b.y};};
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'){
    const s=window.tetherPaint;if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){if(s.frame){s.trace.push(s.frame);if(s.trace.length>4000)s.trace.shift();}s.frame={phase:s.phase,at:performance.now(),rings:[],posts:[],cues:[],hero:null};}
    if(s.frame&&src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8){
     const id=a.slice(0,4).join(',');let box=bounds.get(id);if(!box){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const cc=cv.getContext('2d',{willReadFrequently:true});cc.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);const data=cc.getImageData(0,0,cv.width,cv.height).data;box={left:cv.width,top:cv.height,right:0,bottom:0};for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){box.left=Math.min(box.left,x);box.right=Math.max(box.right,x+1);box.top=Math.min(box.top,y);box.bottom=Math.max(box.bottom,y+1);}bounds.set(id,box);}
     const a0=point(this,a[4]+box.left/a[2]*a[6],a[5]+box.top/a[3]*a[7]),b0=point(this,a[4]+box.right/a[2]*a[6],a[5]+box.bottom/a[3]*a[7]);s.frame.hero={left:a0.x,top:a0.y,right:b0.x,bottom:b0.y};
    }
   }return draw.call(this,src,...a);
  };
  proto.beginPath=function(...a){shapes.delete(this);return begin.apply(this,a);};
  proto.ellipse=function(x,y,rx,ry,...args){if(this.canvas.id==='field')shapes.set(this,{x,y,rx,ry});return ellipse.call(this,x,y,rx,ry,...args);};
  proto.fill=function(...a){const q=shapes.get(this),s=window.tetherPaint;if(s.frame&&this.canvas.id==='field'&&q?.rx===4&&q.ry===3&&['#ffe8a8','#caa87b'].includes(this.fillStyle))s.frame.rings.push({x:q.x/32-.5,y:(q.y+1)/32-.5,glow:this.fillStyle==='#ffe8a8',rect:rect(this,q.x,q.y,4,3)});return fill.apply(this,a);};
  proto.stroke=function(...a){const q=shapes.get(this),s=window.tetherPaint;if(s.frame&&this.canvas.id==='field'&&q){if(q.rx===7.5&&q.ry===5.5&&this.strokeStyle==='#fff5d5')s.frame.cues.push({x:q.x/32-.5,y:(q.y+1)/32-.5,rect:rect(this,q.x,q.y,9,9)});if(q.rx===9&&q.ry===5&&this.strokeStyle==='#f3d69b')s.frame.posts.push({x:q.x/32-.5,y:(q.y-2)/32-.5,rect:rect(this,q.x,q.y,9,5)});if(q.rx===5&&q.ry===3.5)s.tip++;}return stroke.apply(this,a);};
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>phone?l.tap():l.click();
 async function phase(name){await p.evaluate(name=>{window.tetherPaint.phase=name;},name);}
 async function drain(){const frames=await p.evaluate(()=>{const t=window.tetherPaint.trace;window.tetherPaint.trace=[];return t;});trace.push(...frames.map(f=>({...f,segment})));segment++;}
 async function verifyCues(){
  if(!checkCue)return;
  let aligned=0,unaligned=0;
  for(const f of trace){
   const glowing=f.rings.filter(r=>r.glow);
   assert.equal(f.cues.length,glowing.length,'only the existing painted catch window gets a cue');
   for(const cue of f.cues)assert.ok(glowing.some(r=>Math.abs(r.x-cue.x)<1e-8&&Math.abs(r.y-cue.y)<1e-8),'cue shares the physical ring centre');
   aligned+=glowing.length;unaligned+=f.rings.filter(r=>!r.glow).length;
  }
  assert.ok(aligned>0&&unaligned>0);
  await writeFile(out+'/'+mode+'-cue-summary.json',JSON.stringify({frames:trace.length,alignedRings:aligned,unalignedRings:unaligned,exactExistingWindow:true,physicalCentre:true},null,2));
 }
 async function direction(face,solid=false){const old=await raw(),[dx,dy]=dirs[face],d=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face),expected=solid?[old.scene,old.p]:d?[d.to,d.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y;},{key,expected},{timeout:4000});await ready();assert.deepEqual([(await raw()).scene,(await raw()).p],expected);}
 async function go(x,y){const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;for(const[at,path]of q){if(at.x===x&&at.y===y){route=path;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...path,f]]);}}assert.ok(route);for(const f of route)await direction(f);}
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);}
 async function inspect(){if(phone)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForTimeout(100);await ready();}
 async function snap(name,check=true){await p.waitForTimeout(120);const v=await p.evaluate(()=>{const r=e=>{const q=e.getBoundingClientRect();return {left:q.left,right:q.right,top:q.top,bottom:q.bottom};},note=document.getElementById('fieldNotice');return {...window.tetherPaint.frame,width:innerWidth,height:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>e.getBoundingClientRect().width).map(r),notice:!note.hidden&&note.dataset.fit==='true'?r(note):null};});
  const near=v.rings.find(r=>Math.abs((deck.axis==='x'?r.x:r.y)-ringLong)<.05),parts=[v.hero,near?.rect,...v.posts.map(r=>r.rect),...(checkCue?v.cues.map(r=>r.rect):[])].filter(Boolean);if(check){assert.ok(v.hero&&near);for(const r of parts){assert.ok(r.left>=0&&r.right<=v.width&&r.top>=0&&r.bottom<=v.height,name+' body/ring/post in frame');assert.ok(!v.controls.some(c=>overlap(r,c)),name+' body/ring/post out of controls');assert.ok(!v.notice||!overlap(r,v.notice),name+' body/ring/post out of notice');}}
  observations.push({name,save:await raw(),view:v});await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));}
 async function ringWait(glow,far=false){const hero=await raw();await p.waitForFunction(({axis,ringLong,glow,far,hero})=>window.tetherPaint.frame?.rings.some(r=>Math.abs((axis==='x'?r.x:r.y)-ringLong)<.05&&(far?Math.abs((axis==='x'?r.y:r.x)-(axis==='x'?hero.p.y:hero.p.x))>1.15:r.glow===glow)),{axis:deck.axis,ringLong,glow,far,hero},{timeout:14000});}
 async function catchRing(){for(let attempt=0;attempt<8;attempt++){
  await ringWait(true);const tip=await p.evaluate(()=>window.tetherPaint.tip);await inspect();await p.waitForFunction(tip=>window.tetherPaint.tip>tip,tip,{timeout:5000});await p.waitForTimeout(350);
  if(await p.evaluate(()=>window.tetherPaint.frame.posts.length>0))return;
  assert.match(await p.locator('[data-notice-body]').innerText(),/비껴|빈 올가미/,'retry only a visibly missed throw');
 }throw Error('No native ring catch after eight real glint windows');}
 try{
  const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.ok(earned.owned.includes('rope')&&!earned.witch.ties.includes(deck.id));
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||(process.env.BEFORE?'reflection83':'tether84')));await ready();await p.evaluate(({key,earned})=>{localStorage.setItem(key,JSON.stringify(earned));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,earned});await p.reload();await ready();
  if((await raw()).scene!==deck.scene)await exit(deck.scene);const bank=cleat(deck,end);await go(bank.x,bank.y);const face=deck.axis==='x'?(end==='low'?'right':'left'):(end==='low'?'down':'up');await direction(face,true);
  if((await raw()).equipped!=='sword'){if(phone){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic=sword]'));}else await p.keyboard.press('Digit3');await p.waitForTimeout(100);}await phase('approach');
  if(process.env.BEFORE){assert.equal(await p.locator('#inspect').isVisible(),false);await snap('before-no-action',false);console.log(mode+' frozen83 actual bank shows no E cast with owned rope and another tool selected');continue;}
  assert.match(await p.locator('#inspect').innerText(),/밧줄로 발판 고리/);await ringWait(true);assert.equal((await raw()).equipped,'sword');await snap('approach');
  const off=phone;if(off){await direction(deck.axis==='x'?'down':'right');await direction(face,true);}
  await phase('miss');await ringWait(false,true);const oldTip=await p.evaluate(()=>window.tetherPaint.tip);await inspect();await p.waitForFunction(t=>window.tetherPaint.tip>t,oldTip,{timeout:5000});await p.waitForTimeout(350);assert.equal((await raw()).equipped,'rope');assert.ok(!(await raw()).witch.ties.includes(deck.id));assert.equal(await p.evaluate(()=>window.tetherPaint.frame.posts.length),0);assert.match(await p.locator('[data-notice-body]').innerText(),/비껴/);await snap('real-miss');
  await phase('catch');await catchRing();assert.ok(!(await raw()).witch.ties.includes(deck.id));await snap(off?'held-away-from-post':'held-at-post');
  if(off){assert.equal(await p.locator('#inspect').isVisible(),false);await direction(deck.axis==='x'?'up':'left');await p.waitForTimeout(250);}
  assert.match(await p.locator('#inspect').innerText(),/밧줄 묶기/);await snap('tie-ready');
  if(mode==='touch')for(const[width,height]of [[568,320],[785,412],[360,740],[430,932],[412,785]]){await p.setViewportSize({width,height});await p.waitForTimeout(750);await snap('tie-'+width+'x'+height);}
  const caught=await raw();await drain();await p.reload();await ready();assert.deepEqual((await raw()).purse,caught.purse);assert.ok(!(await raw()).witch.ties.includes(deck.id));assert.equal((await raw()).face,caught.face);assert.equal(await p.evaluate(()=>window.tetherPaint.frame.posts.length),0);
  // Hauling back onto the cleat faces across the bank. Reload preserves that
  // facing, so turn toward the moving ring again before expecting a cast.
  if((await raw()).face!==face)await direction(face,true);
  await p.waitForFunction(()=>/밧줄로 발판 고리/.test(document.getElementById('inspect').innerText),{},{timeout:4000});
  await phase('recatch');await catchRing();await inspect();await p.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)).witch.ties.includes(id),{key,id:deck.id},{timeout:5000});await p.waitForTimeout(450);await snap('knotted');
  await drain();await p.reload();await ready();assert.ok((await raw()).witch.ties.includes(deck.id));assert.equal(await p.locator('#inspect').isVisible(),false);const [dx,dy]=dirs[face];for(let n=0;n<deck.b-deck.a;n++)await direction(face);assert.deepEqual((await raw()).p,cleat(deck,end==='low'?'high':'low'));await snap('crossed',false);
  if(deck.id==='rootspan'){await exit('emberway');await snap('ember-entry',false);}assert.deepEqual((await raw()).purse,earned.purse);assert.equal((await raw()).hp,earned.hp);assert.deepEqual((await raw()).owned,earned.owned);assert.deepEqual(errors,[]);await drain();await verifyCues();await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(await raw(),null,2));console.log(mode+' '+deck.id+' actual save → owned tool glint/E → real miss → '+(off?'off-post catch/haul':'catch')+' → held-line reload/recatch → E knot/permanent reload → real crossing'+(deck.id==='rootspan'?'/ember entry':'')+' passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});console.error(await raw(),errors);throw e;}finally{await drain();await writeFile(out+'/'+mode+'-observations.json',JSON.stringify(observations,null,2));await writeFile(out+'/'+mode+'-paint.json',JSON.stringify(trace,null,2));await ctx.close();}
}}finally{await browser.close();}
