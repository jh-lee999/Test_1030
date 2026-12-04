import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// Restore one whole normally earned source-cleared save. Thereafter use only
// native controls, ordinary reload and read-only Canvas/DOM observations.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned source-cleared root cellar save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'rootCellar');assert.deepEqual(earned.p,{x:6,y:8});assert.ok(earned.root.shown&&!earned.root.cooled&&!earned.root.cup);assert.equal(earned.root.valve,'shut');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-rootflow107/native';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},overlap=(a,b)=>a.left<b.right-.2&&a.right>b.left+.2&&a.top<b.bottom-.2&&a.bottom>b.top+.2;
try{for(const mode of (process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[],reviews=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('rootflow107-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('rootflow107-seeded','yes');}},{key,earned});
 await ctx.addInitScript(()=>{
  const P=CanvasRenderingContext2D.prototype,draw=P.drawImage,begin=P.beginPath,move=P.moveTo,line=P.lineTo,stroke=P.stroke,boxes=new Map(),paths=new WeakMap();
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};};
  const point=(c,x,y)=>{const m=c.getTransform(),r=c.canvas.getBoundingClientRect(),d=c.canvas.width/r.width;return {x:(m.a*x+m.c*y+m.e)/d+r.left,y:(m.b*x+m.d*y+m.f)/d+r.top};};
  window.sumpPaint={phase:'arrival',phaseSince:performance.now(),frame:null,trace:[]};
  P.drawImage=function(src,...a){
   const result=draw.call(this,src,...a);if(this.canvas.id!=='field')return result;const s=window.sumpPaint;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
    const f=s.frame={phase:s.phase,phaseAge:performance.now()-s.phaseSince,at:performance.now(),objects:{},water:[],width:innerWidth,height:innerHeight};
    queueMicrotask(()=>{f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>e.getBoundingClientRect().width).map(rect);const note=document.getElementById('fieldNotice');f.notice=!note.hidden&&note.dataset.fit==='true'?rect(note):null;s.trace.push(f);if(s.trace.length>6000)s.trace.shift();});
   }
   if(s.frame&&src instanceof HTMLImageElement&&a.length===8){
    const root=src.src.includes('/journey-roots.png'),hero=src.src.includes('butter-plush-64'),i=root?a[1]/96*4+a[0]/96:null,id=hero?'hero':{0:'spring',1:'valve',2:'cup',3:'grip',10:'arch'}[i];
    if(id){const key=src.src+'/'+a.slice(0,4).join('/');let b=boxes.get(key);
     if(!b){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const ink=cv.getContext('2d',{willReadFrequently:true});ink.drawImage(src,...a.slice(0,4),0,0,cv.width,cv.height);const data=ink.getImageData(0,0,cv.width,cv.height).data;b={left:cv.width,top:cv.height,right:0,bottom:0};
      for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){b.left=Math.min(b.left,x);b.right=Math.max(b.right,x+1);b.top=Math.min(b.top,y);b.bottom=Math.max(b.bottom,y+1);}boxes.set(key,b);
     }
     const u=point(this,a[4]+b.left/a[2]*a[6],a[5]+b.top/a[3]*a[7]),v=point(this,a[4]+b.right/a[2]*a[6],a[5]+b.bottom/a[3]*a[7]);s.frame.objects[id]={left:Math.min(u.x,v.x),top:Math.min(u.y,v.y),right:Math.max(u.x,v.x),bottom:Math.max(u.y,v.y)};
    }
   }return result;
  };
  P.beginPath=function(...a){if(this.canvas.id==='field')paths.set(this,[]);return begin.apply(this,a);};
  P.moveTo=function(x,y){if(this.canvas.id==='field')paths.get(this)?.push([x,y]);return move.call(this,x,y);};
  P.lineTo=function(x,y){if(this.canvas.id==='field')paths.get(this)?.push([x,y]);return line.call(this,x,y);};
  P.stroke=function(...a){const path=paths.get(this),f=window.sumpPaint.frame;
   if(this.canvas.id==='field'&&this.strokeStyle==='#809d9f'&&f&&path){const pivot=path.findIndex(([x,y])=>x===400&&y===272);if(pivot>=0)for(let i=pivot+1;i<path.length;i++){const a=point(this,...path[i-1]),b=point(this,...path[i]);f.water.push({left:Math.min(a.x,b.x)-2,right:Math.max(a.x,b.x)+2,top:Math.min(a.y,b.y)-2,bottom:Math.max(a.y,b.y)+2});}}
   return stroke.apply(this,a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  const door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y;},{key,expected},{timeout:4000});await p.waitForTimeout(60);
 }
 async function go(x,y){const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[face,[dx,dy]]of Object.entries(dirs)){const v={x:at.x+dx,y:at.y+dy},id=v.x+','+v.y;if(seen.has(id)||blocked(s,v)||map.exits.some(e=>e.x===v.x&&e.y===v.y))continue;seen.add(id);q.push([v,[...route,face]]);}}
  assert.ok(path);for(const face of path)await step(face);
 }
 async function inspect(){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(80);}
 const flag=name=>p.waitForFunction(({key,name})=>JSON.parse(localStorage.getItem(key)).root[name],{key,name},{timeout:10000});
 async function view(name,ids){await p.evaluate(name=>{window.sumpPaint.phase=name;window.sumpPaint.phaseSince=performance.now();},name);await p.waitForTimeout(850);const f=await p.evaluate(()=>window.sumpPaint.frame),issues=[];
  for(const id of ids){const r=f.objects[id];assert.ok(r,'actual source '+id);if(r.left<0||r.top<0||r.right>f.width||r.bottom>f.height)issues.push(id+' clipped');if(f.controls.some(c=>overlap(r,c)))issues.push(id+' under control');if(f.notice&&overlap(r,f.notice))issues.push(id+' under notice');}
  for(const r of f.water){if(r.left<0||r.top<0||r.right>f.width||r.bottom>f.height)issues.push('water clipped');if(f.controls.some(c=>overlap(r,c)))issues.push('water under control');if(f.notice&&overlap(r,f.notice))issues.push('water under notice');}
  if(!process.env.BEFORE&&name==='north-open')assert.ok(f.notice,'the original arrival notice remains readable beside the water branch');
  reviews.push({name,issues,frame:f});await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-earned.json',JSON.stringify(await raw(),null,2));
  if(!process.env.BEFORE)assert.deepEqual(issues,[],name);else console.log(mode+' '+name+': '+issues.join(', '));
 }
 try{
  await p.goto(base+'worldtree.html?v=rootflow107');await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  await step('left',true);const sourceLabel=await p.locator('#inspect').innerText();if(!process.env.BEFORE)assert.match(sourceLabel,/되살아난 벽샘/);
  await go(11,8);await step('right',true);await inspect();await flag('cup');await view('side-filled',['hero','valve','cup']);
  const saved=await raw();await activate(p.locator('#journal'));await p.waitForTimeout(50);const still=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(350);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),still,'START freezes the actual water and camera');assert.deepEqual(await raw(),saved);
  await p.reload();await ready();assert.deepEqual(await raw(),saved,'ordinary reload preserves the complete earned optional branch');
  await go(12,9);await step('up',true);await inspect();await view('north-running',['hero','valve','arch']);await flag('cooled');await view('north-open',['hero','valve','arch']);
  await p.waitForFunction(()=>window.sumpPaint.trace.filter(f=>f.phase==='north-open'&&f.phaseAge>=750&&f.water.length).length>=12,null,{timeout:10000});
  const waterFrames=await p.evaluate(()=>window.sumpPaint.trace.filter(f=>f.phase==='north-open'&&f.phaseAge>=750&&f.water.length)),waterIssues=[];
  for(const f of waterFrames)for(const r of f.water){if(r.left<0||r.top<0||r.right>f.width||r.bottom>f.height)waterIssues.push('water clipped');if(f.controls.some(c=>overlap(r,c)))waterIssues.push('water under control');if(f.notice&&overlap(r,f.notice))waterIssues.push('water under notice');}
  if(!process.env.BEFORE)assert.deepEqual(waterIssues,[],'continuous actual branch water clears controls and arrival notices');
  const northLabel=await p.locator('#inspect').innerText();if(!process.env.BEFORE)assert.match(northLabel,/북쪽 물길 확인하기/);
  const north=await raw();assert.ok(north.root.cup&&north.root.cooled);assert.equal(north.hp,earned.hp);assert.deepEqual(north.purse,earned.purse);assert.deepEqual(north.owned,earned.owned);
  await p.reload();await ready();assert.deepEqual(await raw(),north);await view('north-reloaded',['hero','valve','arch']);
  await go(12,4);await step('up');assert.equal((await raw()).scene,'rootLift');assert.deepEqual(errors,[]);
  const frames=await p.evaluate(()=>window.sumpPaint.trace);await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({sourceLabel,northLabel,reviews,errors,frames:frames.length,waterSamples:waterFrames.length,waterIssues},null,2));await writeFile(out+'/'+mode+'-final-earned.json',JSON.stringify(await raw(),null,2));
  if(process.env.BEFORE)assert.ok(reviews.some(r=>r.issues.includes('arch clipped')||r.issues.includes('arch under control')),'reproduce the actual blocked view');
  console.log(mode+' actual optional cup → north water/door → pause and whole reload → open passage passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({save:await raw(),reviews,errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
