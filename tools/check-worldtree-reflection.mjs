import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Actual earned crown saves, normal controls, known routes and read-only Canvas
// observation. This is a presentation/progression check, not blind human play.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-reflection83/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_DIR,'Pass earned palace {keys,touch}-crown-save.json');await mkdir(out,{recursive:true});
const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',c=await b.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await c.newPage(),errors=[],reviews=[],observedFrames=[];let segment=0;p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,begin=proto.beginPath,move=proto.moveTo,line=proto.lineTo,fill=proto.fill,bounds=new Map(),paths=new WeakMap();
  window.reflectionPaint={phase:'arrival',settled:false,frame:null,trace:[]};
  const point=(ctx,x,y)=>{const m=ctx.getTransform(),d=ctx.canvas.width/ctx.canvas.clientWidth;return {x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d};};
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'){
    const state=window.reflectionPaint;
    if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
     if(state.frame&&state.frame.width===innerWidth&&state.frame.height===innerHeight){
      const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};},note=document.getElementById('fieldNotice');
      state.frame.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>e.getBoundingClientRect().width).map(rect);
      state.frame.notice=!note.hidden&&note.dataset.fit==='true'?rect(note):null;state.trace.push(state.frame);if(state.trace.length>6000)state.trace.shift();
     }
     state.frame={phase:state.phase,settled:state.settled,width:innerWidth,height:innerHeight,at:performance.now(),objects:{},rays:[]};
    }
    if(state.frame&&src instanceof HTMLImageElement&&a.length===8){
     const court=src.src.includes('journey-court.png'),hero=src.src.includes('butter-plush-64');
     const i=court?a[1]/128*4+a[0]/128:null,name=hero?'hero':{2:'font',3:'socket',12:'cart',13:'leaf',14:'seed'}[i];
     if(name){
      const id=src.src+'/'+a.slice(0,4).join(',');let box=bounds.get(id);
      if(!box){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const cc=cv.getContext('2d',{willReadFrequently:true});cc.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);const data=cc.getImageData(0,0,cv.width,cv.height).data;box={left:cv.width,top:cv.height,right:0,bottom:0};
       for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){box.left=Math.min(box.left,x);box.right=Math.max(box.right,x+1);box.top=Math.min(box.top,y);box.bottom=Math.max(box.bottom,y+1);}bounds.set(id,box);
      }
      const u=point(this,a[4]+box.left/a[2]*a[6],a[5]+box.top/a[3]*a[7]),v=point(this,a[4]+box.right/a[2]*a[6],a[5]+box.bottom/a[3]*a[7]);state.frame.objects[name]={left:u.x,top:u.y,right:v.x,bottom:v.y};
     }
    }
   }return draw.call(this,src,...a);
  };
  proto.beginPath=function(...a){if(this.canvas.id==='field')paths.set(this,[]);return begin.apply(this,a);};
  proto.moveTo=function(x,y){paths.get(this)?.push(point(this,x,y));return move.call(this,x,y);};
  proto.lineTo=function(x,y){paths.get(this)?.push(point(this,x,y));return line.call(this,x,y);};
  proto.fill=function(...a){const points=paths.get(this),s=window.reflectionPaint;if(s.frame&&this.canvas.id==='field'&&points?.length&&['#eed19a','#e9b8a9','#c4dac0'].includes(this.fillStyle))s.frame.rays.push({left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y)),tint:this.fillStyle});return fill.apply(this,a);};
 });
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>phone?l.tap():l.click();
 async function direction(face,solid=false,aim=false){
  const old=await raw(),[dx,dy]=directions[face],d=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  const expected=solid||aim?[old.scene,old.p]:d?[d.to,d.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}];
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);
  // Wait for this one input to finish and persist; never resend a delayed step.
  await p.waitForFunction(({key,expected})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===expected[0]&&s.p.x===expected[1].x&&s.p.y===expected[1].y;},{key,expected},{timeout:4000});await ready();const after=await raw();
  assert.deepEqual([after.scene,after.p],expected);
 }
 async function go(x,y){const s=game(await raw()),map=SCENES[s.scene],queue=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const [at,route]of queue){if(at.x===x&&at.y===y){path=route;break;}for(const[face,[dx,dy]]of Object.entries(directions)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);queue.push([n,[...route,face]]);}}
  assert.ok(path);for(const face of path)await direction(face);
 }
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=directions[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);}
 async function act(which){if(phone)await activate(p.locator(which==='use'?'#thumbUse':'#inspect'));else await p.keyboard.press(which==='use'?'KeyX':'KeyE');await p.waitForTimeout(240);await ready();}
 async function wear(id){await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic='+id+']'));await p.waitForTimeout(100);}
 const flag=name=>p.waitForFunction(({key,name})=>JSON.parse(localStorage.getItem(key)).court[name],{key,name},{timeout:12000});
 const phase=name=>p.evaluate(name=>{window.reflectionPaint.phase=name;window.reflectionPaint.settled=false;},name);
 async function drain(){const frames=await p.evaluate(()=>{const frames=window.reflectionPaint?.trace??[];if(window.reflectionPaint)window.reflectionPaint.trace=[];return frames;});observedFrames.push(...frames.map(f=>({...f,segment})));segment++;}
 async function view(name,ids,wait=750){
  await phase(name);
  await p.waitForTimeout(wait);const v=await p.evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};},note=document.getElementById('fieldNotice');return {...window.reflectionPaint.frame,width:innerWidth,height:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>e.getBoundingClientRect().width).map(rect),notice:!note.hidden&&note.dataset.fit==='true'?rect(note):null};});
  const issues=[];for(const id of ids){const r=v.objects[id];assert.ok(r,'actual '+id+' source painted');if(r.left<0||r.top<0||r.right>v.width||r.bottom>v.height)issues.push(id+' offscreen');if(v.controls.some(c=>overlap(r,c)))issues.push(id+' under controls');if(v.notice&&overlap(r,v.notice))issues.push(id+' under notice');}
  for(const r of v.rays){if(v.controls.some(c=>overlap(r,c)))issues.push('light under controls');if(v.notice&&overlap(r,v.notice))issues.push('light under notice');}
  reviews.push({name,issues,view:v});await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));
  if(process.env.BEFORE)console.log(mode,name,JSON.stringify(issues));else assert.deepEqual(issues,[],name);
  await p.evaluate(()=>{window.reflectionPaint.settled=true;});
 }
 try{
  const earned=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+(phone?'touch':'keys')+'-crown-save.json','utf8'));assert.equal(earned.scene,'throneHall');assert.equal(earned.owned.length,6);
  await p.goto(base+'worldtree.html?v='+(process.env.BEFORE?'sluice82':'reflection83'));await ready();await p.evaluate(({key,earned})=>{localStorage.setItem(key,JSON.stringify(earned));localStorage.setItem('worldtree-sfx','off');localStorage.setItem('worldtree-music','off');},{key,earned});await p.reload();await ready();
  await exit('sunPorch');await go(13,8);await phase('first');await act('use');await direction('up',false,true);await view('first-focus',['hero','font','socket']);await flag('glass');await view('first-lit',['hero','font','socket'],50);
  const paused=await raw();await activate(p.locator('#journal'));const still=await p.locator('#field').evaluate(cv=>cv.toDataURL());await p.waitForTimeout(300);assert.equal(await p.locator('#field').evaluate(cv=>cv.toDataURL()),still,'START freezes real light and camera clocks');assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));await view('first-resumed',['hero','font','socket']);
  if(mode==='touch')for(const[width,height]of [[568,320],[785,412],[360,740],[430,932],[412,785]]){await phase('resize');await p.setViewportSize({width,height});await view('first-'+width+'x'+height,['hero','font','socket']);}
  await phase('travel');await act('use');await exit('palaceGarden');await go(17,10);await phase('split-miss');await act('use');await direction('right',false,true);await view('garden-focus',['hero','font','leaf','seed','cart']);await flag('east');assert.equal((await raw()).court.north,false);await view('east-only',['hero','font','leaf','seed','cart'],50);
  if(mode==='touch')for(const[width,height]of [[568,320],[785,412],[360,740],[430,932],[412,785]]){await phase('resize');await p.setViewportSize({width,height});await view('garden-'+width+'x'+height,['hero','font','leaf','seed','cart']);}
  const saved=await raw();await drain();await p.reload();await ready();assert.deepEqual((await raw()).court,saved.court);assert.deepEqual((await raw()).purse,saved.purse);
  await go(18,10);await direction('right',true);await act('inspect');await p.waitForTimeout(550);await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).court.carriage===20,key,{timeout:4000});assert.equal((await raw()).court.carriage,20);await go(17,10);await wear('crown');await phase('split-hit');await act('use');await direction('right',false,true);await view('aligned-focus',['hero','font','leaf','seed','cart']);await flag('procession');await view('both-lit',['hero','font','leaf','seed','cart'],50);await phase('travel');await act('use');await exit('nave');await drain();await p.reload();await ready();assert.ok((await raw()).court.procession);assert.deepEqual((await raw()).owned,earned.owned);assert.deepEqual((await raw()).purse,earned.purse);assert.equal((await raw()).hp,earned.hp);
  const rayFrames=observedFrames.filter(f=>f.settled&&f.rays.length),violations=[];
  for(const frame of rayFrames)for(const ray of frame.rays){if(frame.controls.some(c=>overlap(ray,c)))violations.push({phase:frame.phase,at:frame.at,kind:'controls',ray});if(frame.notice&&overlap(ray,frame.notice))violations.push({phase:frame.phase,at:frame.at,kind:'notice',ray});}
  await writeFile(out+'/'+mode+'-light-check.json',JSON.stringify({paintSamples:observedFrames.length,settledLightSamples:rayFrames.length,violations},null,2));
  if(!process.env.BEFORE){assert.ok(rayFrames.length>=8,'actual moving light is observed after framing settles');assert.deepEqual(violations,[],'moving light clears real controls and live notices');}
  await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(await raw(),null,2));assert.deepEqual(errors,[]);console.log(mode+' actual crown save → both reflection rooms/native aim → first pane/missed second → real cart push/reload → both panes → chapel, same HP/possessions passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});console.error(await raw(),errors);throw e;}finally{await drain();await writeFile(out+'/'+mode+'-reviews.json',JSON.stringify(reviews,null,2));await writeFile(out+'/'+mode+'-frames.json',JSON.stringify(observedFrames,null,2));await c.close();}
}}finally{await b.close();}
