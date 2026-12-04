import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// One whole normally earned press entry. Source-aware paths and actual paint
// observations drive native controls; no live actor, clock or health edits.
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole normally earned letterpress entry save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1',before=!!process.env.BEFORE,base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-pressread114/native';
assert.equal(earned.scene,'letterpress');assert.equal(earned.archive.print,false);assert.deepEqual(earned.owned,['staff','bow','sword']);await mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
const touch=!['keys','lowkeys'].includes(mode),c=await b.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await c.addInitScript(({earned,key})=>{
 if(!sessionStorage.getItem('seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('seeded','yes');}
 window.readPaint={frames:[],circle:null,hero:null};
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,arc=proto.arc,fill=proto.fill,paths=new WeakMap();let current,ground;
 function xy(ctx,x,y){const m=ctx.getTransform(),r=ctx.canvas.getBoundingClientRect(),d=ctx.canvas.width/r.width;return {x:r.left+(m.a*x+m.c*y+m.e)/d,y:r.top+(m.b*x+m.d*y+m.f)/d};}
 function polyOverlap(poly,r){
 const corners=[[r.left+1,r.top+1],[r.right-1,r.top+1],[r.right-1,r.bottom-1],[r.left+1,r.bottom-1]],axes=[[1,0],[0,1]];
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len)axes.push([-dy/len,dx/len]);}
 for(const [x,y]of axes){const a=poly.map(p=>p.x*x+p.y*y),b=corners.map(p=>p[0]*x+p[1]*y);if(Math.max(...a)<=Math.min(...b)||Math.max(...b)<=Math.min(...a))return false;}return true;
 }
 function finish(frame){const el=document.getElementById('fieldNotice');if(el.hidden||getComputedStyle(el).visibility==='hidden')return;const r=el.getBoundingClientRect();frame.note={x:r.left,y:r.top,w:r.width,h:r.height,text:el.innerText};if(frame.circle){const q=frame.circle,dist=Math.hypot(Math.max(r.left-q.x,0,q.x-r.right),Math.max(r.top-q.y,0,q.y-r.bottom));frame.coveredCircle=dist<q.r-1;}frame.coveredPlate=frame.plate?.some(poly=>polyOverlap(poly,r))??false;}
 proto.drawImage=function(src,...a){const result=draw.call(this,src,...a);if(this.canvas.id!=='field')return result;
  if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){ground=this.getTransform();current={at:performance.now(),circle:null,plate:null};window.readPaint.frames.push(current);const frame=current;queueMicrotask(()=>finish(frame));}
  if(src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8)window.readPaint.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};return result;
 };
 proto.arc=function(x,y,r,...a){if(this.canvas.id==='field'&&Math.abs(r-33.6)<.001){const at=xy(this,x,y),scale=this.getTransform().a/(this.canvas.width/this.canvas.clientWidth);window.readPaint.circle={...at,r:r*scale,wx:x/32-.5,wy:y/32-.85,at:performance.now()};if(current)current.circle={...window.readPaint.circle};}return arc.call(this,x,y,r,...a);};
 for(const method of ['beginPath','moveTo','lineTo']){const original=proto[method];proto[method]=function(...a){if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(a);}return original.apply(this,a);};}
 proto.fill=function(...a){const result=fill.apply(this,a),pts=paths.get(this);if(this.canvas.id==='field'&&pts?.length===4&&current){if(this.fillStyle==='#b99c78')current.plate=[];if(current.plate&&['#b99c78','#8a7070','#9c8274'].includes(this.fillStyle))current.plate.push(pts.map(q=>xy(this,...q)));}return result;};
},{earned,key});
const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=l=>touch?l.tap():l.click(),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
async function step(f,solid=false){const s=await raw(),[dx,dy]=dirs[f],next={x:s.p.x+(solid?0:dx),y:s.p.y+(solid?0:dy)};if(touch)await p.locator('[data-face='+f+']').tap();else await p.keyboard.press('Arrow'+f[0].toUpperCase()+f.slice(1));await p.waitForFunction(({key,next})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.readPaint.hero;return s.p.x===next.x&&s.p.y===next.y&&h&&Math.hypot(h.x-next.x,h.y-next.y)<.13;},{key,next},{timeout:4000});if(solid)await p.waitForTimeout(110);}
async function go(x,y){const s=game(await raw()),q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;for(const[at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const[f,[dx,dy]]of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},k=n.x+','+n.y;if(seen.has(k)||blocked(s,n)||SCENES[s.scene].exits.some(d=>d.x===n.x&&d.y===n.y))continue;seen.add(k);q.push([n,[...route,f]]);}}assert.ok(path);for(const f of path)await step(f);}
try{await p.goto(base+'worldtree.html?v=pressread114');await ready();assert.deepEqual(await raw(),earned);
 await go(17,10);await step('right',true);if(touch)await tap(p.locator('#inspect'));else await p.keyboard.press('KeyE');
 await p.waitForFunction(()=>{const q=window.readPaint.circle;return q&&q.wx===17&&q.wy===10&&performance.now()-q.at<90;},null,{timeout:18000});
 if(touch)await tap(p.locator('#inspect'));else await p.keyboard.press('KeyE');
 await step('up');await step('up');await p.waitForTimeout(100);await p.screenshot({path:out+'/'+mode+'-reading.png'});await p.waitForTimeout(750);
 await tap(p.locator('#journal'));const data=await p.evaluate(()=>window.readPaint),read=await raw(),counts={frames:data.frames.length,noted:data.frames.filter(f=>f.note).length,circleWithNote:data.frames.filter(f=>f.note&&f.circle).length,coveredCircle:data.frames.filter(f=>f.coveredCircle).length,plateWithNote:data.frames.filter(f=>f.note&&f.plate?.length).length,coveredPlate:data.frames.filter(f=>f.coveredPlate).length};
 assert.ok(counts.circleWithNote>1&&counts.plateWithNote>1,'the explanatory note stays visible alongside the live press');if(before){if(mode==='small')assert.ok(counts.coveredCircle>0,'the actual baseline card hides the landing warning');}else{assert.equal(counts.coveredCircle,0,'whole landing circle outside the real card');assert.equal(counts.coveredPlate,0,'all three painted plate faces outside the real card');}
 assert.equal(read.hp,earned.hp);assert.deepEqual(read.purse,earned.purse);assert.equal(read.archive.print,false);
 const still=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(180);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),still);await p.reload();await ready();assert.deepEqual(await raw(),read);
 // Solve the existing imprint after a normal reload, using its actual lock.
 await go(15,7);await p.waitForFunction(()=>{const q=window.readPaint.circle;return q&&q.wx===15&&q.wy===7&&performance.now()-q.at<90;},null,{timeout:18000});await step('down');await step('down');
 await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).archive.print,key,{timeout:6000});const printed=await raw();assert.equal(printed.hp,earned.hp);assert.deepEqual(printed.purse,earned.purse);assert.deepEqual(printed.owned,earned.owned);
 await p.screenshot({path:out+'/'+mode+'-printed.png'});await tap(p.locator('#journal'));await p.reload();await ready();assert.deepEqual(await raw(),printed);await tap(p.locator('#journal'));
 await writeFile(out+'/'+mode+'-trace.json',JSON.stringify({data,read,printed,counts,errors},null,2));await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(printed,null,2));console.log(mode,JSON.stringify(counts),'read → actual lock/dodge → saved imprint passed');assert.deepEqual(errors,[]);
}catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify(await raw(),null,2));throw e;}finally{await c.close();}
}}finally{await b.close();}
