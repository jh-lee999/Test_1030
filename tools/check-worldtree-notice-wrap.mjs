import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// Whole normally earned pre-action saves, native inputs and read-only source
// alpha/DOM observations. No injected notice, actor, health, event or clock.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_DIR,'Pass earned stair.json and altar.json');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-wrap108/native',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},overlap=(a,b)=>a.left<b.right-.2&&a.right>b.left+.2&&a.top<b.bottom-.2&&a.bottom>b.top+.2;
const cases={stair:{scene:'emberway',goal:[20,7],flag:'retreat',text:'사슬을 당기자 계단의 빗장이'},altar:{scene:'nave',goal:[12,4],flag:'altar',text:'여섯 문양의 빛이 한곳에'}};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(','))for(const name of(process.env.CASES||'stair,altar').split(',')){
 const spec=cases[name],earned=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+name+'.json','utf8'));assert.equal(earned.scene,spec.scene);assert.ok(!earned.root[spec.flag]);
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[],reviews=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('wrap108-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('wrap108-seeded','yes');}},{key,earned});
 await ctx.addInitScript(()=>{
  const P=CanvasRenderingContext2D.prototype,draw=P.drawImage,begin=P.beginPath,move=P.moveTo,line=P.lineTo,ellipse=P.ellipse,fill=P.fill,stroke=P.stroke,boxes=new Map(),paths=new WeakMap(),ovals=new WeakMap();
  window.noticeWatch={active:false,phase:'idle',start:0,text:'',trace:[],frame:null,layoutReads:0};
  for(const key of ['offsetWidth','offsetHeight']){
   const original=Object.getOwnPropertyDescriptor(HTMLElement.prototype,key);
   Object.defineProperty(HTMLElement.prototype,key,{...original,get(){if(this.id==='fieldNotice'&&window.noticeWatch.active)window.noticeWatch.layoutReads++;return original.get.call(this);}});
  }
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
  const point=(c,x,y)=>{const m=c.getTransform(),r=c.canvas.getBoundingClientRect(),d=c.canvas.width/r.width;return {x:(m.a*x+m.c*y+m.e)/d+r.left,y:(m.b*x+m.d*y+m.f)/d+r.top};};
  P.drawImage=function(src,...a){
   const result=draw.call(this,src,...a);if(this.canvas.id!=='field')return result;const s=window.noticeWatch;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
    const f=s.frame={phase:s.phase,age:performance.now()-s.start,width:innerWidth,height:innerHeight,bodies:[],hazards:[]};
    queueMicrotask(()=>{if(!s.active)return;const e=document.getElementById('fieldNotice'),css=getComputedStyle(e);if(!e.textContent.includes(s.text))return;
     Object.assign(f,{layoutReads:s.layoutReads,visible:!e.hidden&&css.visibility!=='hidden'&&css.display!=='none',notice:rect(e),safe:rect(document.getElementById('speechLayer')),limit:e.style.maxWidth,font:css.fontSize,text:e.textContent,clipped:e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1,
      controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus,#speech')].filter(o=>o.getBoundingClientRect().width&&getComputedStyle(o).visibility!=='hidden'&&!o.hidden).map(rect)});
     s.trace.push(f);if(s.trace.length>3000)s.trace.shift();
    });
   }
   if(s.frame&&src instanceof HTMLImageElement&&a.length===8){
    const hero=src.src.includes('butter-plush-64'),arch=src.src.includes('/journey-roots.png')&&a[1]/96*4+a[0]/96===10;
    if(hero||arch){const id=src.src+'/'+a.slice(0,4).join('/');let b=boxes.get(id);
     if(!b){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const ink=cv.getContext('2d',{willReadFrequently:true});ink.drawImage(src,...a.slice(0,4),0,0,cv.width,cv.height);const data=ink.getImageData(0,0,cv.width,cv.height).data;b={left:cv.width,right:0,top:cv.height,bottom:0};
      for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){b.left=Math.min(b.left,x);b.right=Math.max(b.right,x+1);b.top=Math.min(b.top,y);b.bottom=Math.max(b.bottom,y+1);}boxes.set(id,b);
     }
     const u=point(this,a[4]+b.left/a[2]*a[6],a[5]+b.top/a[3]*a[7]),v=point(this,a[4]+b.right/a[2]*a[6],a[5]+b.bottom/a[3]*a[7]);s.frame.bodies.push({role:hero?'Butter':'open stair',left:Math.min(u.x,v.x),right:Math.max(u.x,v.x),top:Math.min(u.y,v.y),bottom:Math.max(u.y,v.y)});
    }
   }return result;
  };
  P.beginPath=function(...a){if(this.canvas.id==='field'){paths.set(this,[]);ovals.delete(this);}return begin.apply(this,a);};
  P.moveTo=function(x,y){if(this.canvas.id==='field')paths.get(this)?.push([x,y]);return move.call(this,x,y);};
  P.lineTo=function(x,y){if(this.canvas.id==='field')paths.get(this)?.push([x,y]);return line.call(this,x,y);};
  P.ellipse=function(...a){if(this.canvas.id==='field')ovals.set(this,a);return ellipse.apply(this,a);};
  P.fill=function(...a){const path=paths.get(this),f=window.noticeWatch.frame;
   if(this.canvas.id==='field'&&f&&path?.length===7&&this.fillStyle==='#8c817b'){
    const ps=path.map(([x,y])=>point(this,x,y));f.bodies.push({role:'return stair',left:Math.min(...ps.map(p=>p.x)),right:Math.max(...ps.map(p=>p.x)),top:Math.min(...ps.map(p=>p.y)),bottom:Math.max(...ps.map(p=>p.y))});
   }return fill.apply(this,a);
  };
  P.stroke=function(...a){const path=paths.get(this),f=window.noticeWatch.frame;
   const oval=ovals.get(this);if(this.canvas.id==='field'&&f&&oval&&this.strokeStyle==='#716c70'){
    const lo=point(this,oval[0]-oval[2]-1,oval[1]-oval[3]-1),hi=point(this,oval[0]+oval[2]+1,oval[1]+oval[3]+1);f.bodies.push({role:'stair chain',left:lo.x,right:hi.x,top:lo.y,bottom:hi.y});
   }
   if(this.canvas.id==='field'&&f&&path?.length===4&&['#b76d6a','#9b6c70'].includes(this.strokeStyle)){
    const xs=path.map(p=>p[0]),ys=path.map(p=>p[1]),lo=point(this,Math.min(...xs)-3,Math.min(...ys)-14),hi=point(this,Math.max(...xs)+3,Math.max(...ys)+3);f.hazards.push({left:lo.x,right:hi.x,top:lo.y,bottom:hi.y});
   }return stroke.apply(this,a);
  };
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:old.p.x+(solid?0:dx),y:old.p.y+(solid?0:dy)},{timeout:4000});await p.waitForTimeout(60);
 }
 async function go(x,y){const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[face,[dx,dy]]of Object.entries(dirs)){const v={x:at.x+dx,y:at.y+dy},id=v.x+','+v.y;if(seen.has(id)||blocked(s,v)||map.exits.some(e=>e.x===v.x&&e.y===v.y))continue;seen.add(id);q.push([v,[...route,face]]);}}
  assert.ok(path);for(const face of path)await step(face);
 }
 async function watch(phase){await p.evaluate(({phase,text})=>Object.assign(window.noticeWatch,{active:true,phase,start:performance.now(),text,layoutReads:0}),{phase,text:spec.text});}
 async function review(phase,font,required=1400){
  if(process.env.BEFORE)await p.waitForTimeout(850);else await p.waitForFunction(({phase,required})=>{
   const fs=window.noticeWatch.trace.filter(f=>f.phase===phase&&f.age>=200);let read=0;
   for(let i=1;i<fs.length;i++)if(fs[i].visible&&fs[i-1].visible)read+=Math.min(100,fs[i].age-fs[i-1].age);
   return read>=required;
  },{phase,required},{timeout:6500});
  const frames=await p.evaluate(phase=>window.noticeWatch.trace.filter(f=>f.phase===phase&&f.age>=200),phase),issues=[];assert.ok(frames.length>=10,'actual completed notice frames');
  for(const f of frames){if(!f.visible)continue;if(f.clipped)issues.push('text clipped');
   if(f.notice.left<f.safe.left-.3||f.notice.right>f.safe.right+.3||f.notice.top<f.safe.top-.3||f.notice.bottom>f.safe.bottom+.3)issues.push('outside safe area');
   if(f.controls.some(c=>overlap(f.notice,c)))issues.push('under control');
   if(f.bodies.some(b=>overlap(f.notice,b)))issues.push('over painted body/door');
   if(f.hazards.some(b=>overlap(f.notice,b)))issues.push('over active ember/flame');
   assert.equal(f.font,font,'this viewport keeps its actual existing font');
  }
  const visible=frames.filter(f=>f.visible),limits=[...new Set(visible.map(f=>f.limit))];if(!process.env.BEFORE){assert.deepEqual([...new Set(issues)],[],phase);assert.equal(limits.length,1,'the readable wrap remains stable at rest');}
  let read=0;for(let i=1;i<frames.length;i++)if(frames[i].visible&&frames[i-1].visible)read+=Math.min(100,frames[i].age-frames[i-1].age);
  const tail=visible.filter(f=>f.age>=frames.at(-1).age-250&&f.limit===frames.at(-1).limit),tailReads=tail.length>1?tail.at(-1).layoutReads-tail[0].layoutReads:null;
  if(!process.env.BEFORE&&tail.length>=5)assert.ok(tailReads<=2,'settled wrapping reuses its measured size instead of measuring every frame');
  const record={phase,frames:frames.length,visible:visible.length,readMs:read,issues:[...new Set(issues)],limits,cache:{tailFrames:tail.length,tailReads},first:frames[0],last:frames.at(-1)};reviews.push(record);
  await p.screenshot({path:out+'/'+mode+'-'+name+'-'+phase+'.png'});return record;
 }
 try{
  await p.goto(base+'worldtree.html?v=wrap108');await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  await go(...spec.goal);await step('up',true);const font=await p.locator('#fieldNotice').evaluate(e=>getComputedStyle(e).fontSize);await watch('opening');
  if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');
  await p.waitForFunction(({key,flag})=>JSON.parse(localStorage.getItem(key)).root[flag],{key,flag:spec.flag},{timeout:4000});const opening=await review('opening',font);
  if(process.env.BEFORE&&mode==='lowkeys'&&name==='stair')assert.equal(opening.visible,0,'reproduce the whole original stair message being hidden');
  if(!process.env.BEFORE&&mode==='keys'&&name==='stair'){
   await p.addStyleTag({content:'#fieldNotice{font-size:18px!important}'});await watch('larger-text');await review('larger-text','18px',500);
  }
  if(!process.env.BEFORE&&mode==='touch'&&name==='stair'){
   await p.evaluate(()=>window.noticeWatch.active=false);await activate(p.locator('#journal'));await p.setViewportSize({width:568,height:320});
   await p.addStyleTag({content:'#speechLayer{inset:16px 20px 18px}'});await p.waitForTimeout(120);await activate(p.locator('#closeBook'));await watch('rotated-insets');
   await review('rotated-insets',await p.locator('#fieldNotice').evaluate(e=>getComputedStyle(e).fontSize),500);
  }
  const saved=await raw();assert.ok(saved.root[spec.flag]);assert.equal(saved.hp,earned.hp);assert.deepEqual(saved.purse,earned.purse);assert.deepEqual(saved.owned,earned.owned);
  await activate(p.locator('#journal'));const still=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(250);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),still);assert.deepEqual(await raw(),saved);
  await p.reload();await ready();assert.deepEqual(await raw(),saved,'ordinary reload retains the complete earned result');assert.equal(await p.locator('#fieldNotice').isVisible(),false,'a transient notice does not replay');assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-'+name+'-audit.json',JSON.stringify({reviews,errors},null,2));await writeFile(out+'/'+mode+'-'+name+'-earned.json',JSON.stringify(saved,null,2));console.log(mode+' '+name+': '+opening.visible+'/'+opening.frames+' actual notice frames visible; whole save/pause/reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-'+name+'-failure.png'});await writeFile(out+'/'+mode+'-'+name+'-failure.json',JSON.stringify({save:await raw(),reviews,errors,trace:await p.evaluate(()=>window.noticeWatch.trace)},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
