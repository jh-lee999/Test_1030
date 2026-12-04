import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Whole earned pre-epilogue save, source-aware native walking and read-only
// Canvas/DOM observations. No actor, effect, clock or progress injection.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned heartwell save immediately before inspecting the restored bud');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'heartwell');assert.deepEqual(earned.p,{x:12,y:5});assert.equal(earned.face,'up');assert.ok(earned.root.defeated&&!earned.root.ending);
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-ending117/native',base=process.env.BASE||'http://127.0.0.1:4178/',before=!!process.env.BEFORE;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('ending-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('ending-seeded','yes');}
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fill,fillRect=proto.fillRect,paths=new WeakMap(),cache=new Map();
  window.endingAudit={enabled:false,frames:[],frame:null,hero:null,pauses:[]};
  let pausedAt=null;
  const observeBook=()=>new MutationObserver(()=>{const open=document.getElementById('book').open,now=performance.now();
   if(open&&pausedAt===null)pausedAt=now;
   else if(!open&&pausedAt!==null){window.endingAudit.pauses.push([pausedAt,now]);pausedAt=null;}
  }).observe(document.getElementById('book'),{attributes:true,attributeFilter:['open']});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeBook,{once:true});else observeBook();
  const visible=e=>!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
  const hit=(p,r)=>p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom;
  function project(canvas,m,x,y){const r=canvas.getBoundingClientRect(),d=canvas.width/r.width;return {x:r.left+(m.a*x+m.c*y+m.e)/d,y:r.top+(m.b*x+m.d*y+m.f)/d};}
  function alphaPoints(src,a){const key=src.src+'|'+a.slice(0,4);let dots=cache.get(key);if(dots)return dots;
   const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d');c.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);const data=c.getImageData(0,0,cv.width,cv.height).data;dots=[];
   for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=180)dots.push([(x+.5)/cv.width,(y+.5)/cv.height]);cache.set(key,dots);return dots;
  }
  function audit(frame){
   if(!window.endingAudit.enabled||!frame.bud)return;
   const speech=document.getElementById('speech'),notice=document.getElementById('fieldNotice'),shown=visible(speech),note=visible(notice)&&notice.dataset.fit==='true';
   if(!shown&&!note)return;
   const blocks=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].filter(visible).map(rect),s=shown?rect(speech):null,n=note?rect(notice):null;
   const covers=points=>({pixels:points.length,speech:s?points.filter(p=>hit(p,s)).length:0,notice:n?points.filter(p=>hit(p,n)).length:0,controls:points.filter(p=>blocks.some(r=>hit(p,r))).length});
   const paint=item=>item.dots.map(([u,v])=>project(item.canvas,item.m,item.a[4]+u*item.a[6],item.a[5]+v*item.a[7]));
   const bud=covers(paint(frame.bud)),hero=frame.hero?covers(paint(frame.hero)):null;
   const portal=frame.door?covers(frame.door.points.map(([x,y])=>project(frame.door.canvas,frame.door.m,x,y))):null;
   const glints=frame.glints.map(g=>{const a=project(g.canvas,g.m,g.x,g.y),b=project(g.canvas,g.m,g.x+g.w,g.y+g.h);return {left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),top:Math.min(a.y,b.y),bottom:Math.max(a.y,b.y)};});
   const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   const glow={pieces:glints.length,speech:s?glints.filter(g=>overlaps(g,s)).length:0,notice:n?glints.filter(g=>overlaps(g,n)).length:0,controls:glints.filter(g=>blocks.some(r=>overlaps(g,r))).length};
   window.endingAudit.frames.push({at:performance.now(),bud,portal,hero,glow,shown,note,font:getComputedStyle(speech).fontSize,line:speech.querySelector('[data-line]').textContent,speech:s,notice:n,
    textControlOverlap:shown?blocks.some(r=>overlaps(s,r)):false,resultControlOverlap:note?blocks.some(r=>overlaps(n,r)):false,textResultOverlap:!!(s&&n&&overlaps(s,n))});
  }
  for(const method of ['beginPath','moveTo','lineTo']){const original=proto[method];proto[method]=function(...a){if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(a);}return original.apply(this,a);};}
  proto.fill=function(...a){const f=window.endingAudit.frame,path=paths.get(this);
   if(this.canvas.id==='field'&&f&&this.fillStyle==='#7f8879'&&path?.length===7&&path[0][0]===448&&path[0][1]===120){
    const key=JSON.stringify(path);let points=cache.get(key);if(!points){points=[];
     for(let y=79.5;y<121;y++)for(let x=448.5;x<481;x++){let inside=false;for(let i=0,j=path.length-1;i<path.length;j=i++){
      const[a,b]=path[i],[u,v]=path[j];if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside;
     }if(inside)points.push([x,y]);}cache.set(key,points);
    }f.door={canvas:this.canvas,m:this.getTransform(),points};
   }return fill.apply(this,a);
  };
  proto.fillRect=function(x,y,w,h){if(this.canvas.id==='field'&&this.fillStyle==='#dce6ab'&&this.globalAlpha>.05)window.endingAudit.frame?.glints.push({canvas:this.canvas,m:this.getTransform(),x,y,w,h});return fillRect.call(this,x,y,w,h);};
  proto.drawImage=function(src,...a){const s=window.endingAudit;
   if(this.canvas.id==='field'&&src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){const frame={bud:null,hero:null,door:null,glints:[]};s.frame=frame;queueMicrotask(()=>audit(frame));}
   if(this.canvas.id==='field'&&src instanceof HTMLImageElement&&a.length===8&&s.frame){
    if(src.src.includes('journey-roots.png')&&a[0]===96&&a[1]===192&&a[4]===352&&a[5]===74)s.frame.bud={src,a,m:this.getTransform(),canvas:this.canvas,dots:alphaPoints(src,a)};
    if(src.src.includes('butter-plush-64')){s.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};s.frame.hero={src,a,m:this.getTransform(),canvas:this.canvas,dots:alphaPoints(src,a)};}
   }return draw.call(this,src,...a);
  };
 },{key,earned});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function snap(name){await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face),expected=solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.endingAudit.hero;return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y&&h&&Math.hypot(h.x-s.p.x,h.y-s.p.y)<.13;},{key,expected},{timeout:4000});await ready();await p.waitForTimeout(solid?80:35);
 }
 async function go(x,y){const s=game(await raw()),q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||SCENES[s.scene].exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...route,f]]);}}
  assert.ok(path);for(const f of path)await step(f);
 }
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await step(d.face);assert.equal((await raw()).scene,to);}
 async function inspect(){if(touch)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');}
 let frames=[];
 try{
  await p.goto(base+'worldtree.html?v='+(before?'opening116':'bud117'));await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  const font=await p.locator('#speech').evaluate(e=>getComputedStyle(e).fontSize);await p.evaluate(()=>{window.endingAudit.enabled=true;});await inspect();
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).root.ending,key,{timeout:3000});const end=await raw();assert.deepEqual({...end,root:earned.root},earned,'the real epilogue interaction changes only its existing ending flag');
  await p.waitForTimeout(180);await snap('ending');await p.waitForTimeout(520);frames=await p.evaluate(()=>window.endingAudit.frames);
  assert.ok(frames.length>8&&frames.some(f=>f.portal)&&frames.some(f=>f.glow.pieces));
  if(before)assert.ok(frames.some(f=>f.bud.speech>0),'the old bubble really covers source pixels');
  else for(const f of frames){
   for(const region of [f.bud,f.portal,f.hero,f.glow].filter(Boolean))assert.equal(region.speech+region.notice+region.controls,0,'actual bud/door/Butter/effects clear dialogue, results and controls');
   assert.equal(f.textControlOverlap||f.resultControlOverlap||f.textResultOverlap,false);if(f.shown)assert.equal(f.font,font);
  }
  assert.ok(frames.some(f=>f.shown&&f.note));assert.equal(await p.locator('#speech [data-line]').innerText(),'버터였구나. 처음부터 끝까지. …다 같이 집에 가자.');
  await activate(p.locator('#journal'));const field=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(220);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),field);await activate(p.locator('#closeBook'));
  await snap('resumed-dialogue');await p.waitForFunction(()=>document.getElementById('speech').hidden,null,{timeout:12000});frames=await p.evaluate(()=>window.endingAudit.frames);
  const spoken=frames.filter(f=>f.shown&&f.line==='버터였구나. 처음부터 끝까지. …다 같이 집에 가자.'),pauses=await p.evaluate(()=>window.endingAudit.pauses);
  assert.ok(spoken.length>20);const first=spoken[0].at,last=spoken.at(-1).at,readingMs=last-first-pauses.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(last,b)-Math.max(first,a)),0);
  assert.ok(readingMs>=6500,'the full original line has its reading time, excluding the actual START pause: '+readingMs);
  if(!before)for(const f of frames){for(const region of [f.bud,f.portal,f.hero,f.glow].filter(Boolean))assert.equal(region.speech+region.notice+region.controls,0);assert.equal(f.textControlOverlap||f.resultControlOverlap||f.textResultOverlap,false);if(f.shown){assert.equal(f.font,font);assert.equal(f.note,true);}}
  await writeFile(out+'/'+mode+'-reading.json',JSON.stringify({first,last,pauses,readingMs,font},null,2));await p.evaluate(()=>{window.endingAudit.enabled=false;});
  await exit('nave');await snap('chapel');await exit('hub');await exit('witch');await go(10,7);await step('right',true);await inspect();assert.ok((await raw()).root.home);await snap('home');
  const home=await raw();assert.deepEqual(home.purse,earned.purse);assert.deepEqual(home.relief,earned.relief);assert.equal(home.hp,earned.hp);assert.deepEqual(home.owned,earned.owned);
  await activate(p.locator('#journal'));assert.match(await p.locator('#objective').innerText(),/모험 완료/);await p.reload();await ready();assert.deepEqual(await raw(),home);assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-completed.json',JSON.stringify(home,null,2));
  console.log(mode+': '+(before?'old ending overlap reproduced':'bud/light/stair/effect/dialogue clear')+' → original line/read time/pause → real chapel/town/Winter home → whole reload');
 }catch(e){await snap('failure');throw e;}finally{
  const latest=await p.evaluate(()=>window.endingAudit.frames);if(latest.length>frames.length)frames=latest;await writeFile(out+'/'+mode+'-frames.json',JSON.stringify(frames));await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({before,frames:frames.length,peakBudSpeech:Math.max(0,...frames.map(f=>f.bud.speech)),peakBudNotice:Math.max(0,...frames.map(f=>f.bud.notice)),peakDoorSpeech:Math.max(0,...frames.map(f=>f.portal?.speech??0)),peakDoorNotice:Math.max(0,...frames.map(f=>f.portal?.notice??0)),glowFrames:frames.filter(f=>f.glow.pieces).length,errors},null,2));await ctx.close();
 }
}}finally{await browser.close();}
