import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// Resume one whole earned mold checkpoint. Observe original paint and use real
// keys/touches; no model imports, actor/clock edits or granted puzzle progress.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass a whole earned letterpress mold save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'letterpress');assert.deepEqual(earned.p,{x:15,y:7});assert.equal(earned.archive.print,false);
const key='butter.elias-treasures.v1',before=!!process.env.BEFORE,base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-plate124/native';
await mkdir(out,{recursive:true});
function witness({key,earned}){
 if(!sessionStorage.getItem('plate-earned')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('plate-earned','yes');}
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fill,clear=proto.fillRect,arc=proto.arc,paths=new WeakMap();
 const state=window.plateWitness={frames:[],shot:null,circle:null,hero:null};let hero=null,plate=[],range=null;
 const xy=(m,x,y)=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f});
 function inside(x,y,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)yes=!yes;
 }return yes;}
 function finish(c){
  if(!hero||!plate.length)return;
  const {a,m}=hero,points=[[a[4],a[5]],[a[4]+a[6],a[5]],[a[4],a[5]+a[7]],[a[4]+a[6],a[5]+a[7]]].map(p=>xy(m,...p));
  const left=Math.max(0,Math.floor(Math.min(...points.map(p=>p.x)))),top=Math.max(0,Math.floor(Math.min(...points.map(p=>p.y)))),right=Math.min(c.canvas.width,Math.ceil(Math.max(...points.map(p=>p.x)))),bottom=Math.min(c.canvas.height,Math.ceil(Math.max(...points.map(p=>p.y))));
  if(right<=left||bottom<=top)return;
  const cv=document.createElement('canvas');cv.width=right-left;cv.height=bottom-top;const paint=cv.getContext('2d',{willReadFrequently:true});
  paint.imageSmoothingEnabled=hero.smoothing;paint.globalAlpha=hero.alpha;paint.setTransform(m.a,m.b,m.c,m.d,m.e-left,m.f-top);draw.call(paint,hero.source,...a);
  const expected=paint.getImageData(0,0,cv.width,cv.height).data,actual=c.getImageData(left,top,cv.width,cv.height).data;let opaque=0,matching=0,overlap=0;
  for(let i=0;i<expected.length;i+=4)if(expected[i+3]>250){
   opaque++;if(Math.max(Math.abs(expected[i]-actual[i]),Math.abs(expected[i+1]-actual[i+1]),Math.abs(expected[i+2]-actual[i+2]))<=5)matching++;
   const n=i/4;if(plate.some(p=>inside(left+n%cv.width+.5,top+Math.floor(n/cv.width)+.5,p)))overlap++;
  }
  if(opaque&&overlap/opaque>.1){
   const frame={at:performance.now(),foot:hero.foot,pose:a.slice(0,4),opaque,matching,overlap,ratio:matching/opaque,range};state.frames.push(frame);
   if(!state.shot&&overlap/opaque>.18)state.shot=c.canvas.toDataURL();if(state.frames.length>180)state.frames.shift();
  }
 }
 proto.drawImage=function(src,...a){
  const result=draw.call(this,src,...a);
  if(this.canvas.id==='field'&&src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8){
   const m=this.getTransform();hero={source:src,a,m:{a:m.a,b:m.b,c:m.c,d:m.d,e:m.e,f:m.f},smoothing:this.imageSmoothingEnabled,alpha:this.globalAlpha,foot:{x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32}};state.hero=hero.foot;
  }return result;
 };
 for(const method of ['beginPath','moveTo','lineTo']){const original=proto[method];proto[method]=function(...a){if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(a);}return original.apply(this,a);};}
 proto.fill=function(...a){
  const result=fill.apply(this,a),pts=paths.get(this);
  if(this.canvas.id==='field'&&pts?.length===4){if(this.fillStyle==='#b99c78')plate=[];if(['#b99c78','#8a7070','#9c8274'].includes(this.fillStyle))plate.push(pts.map(p=>xy(this.getTransform(),...p)));}return result;
 };
 proto.arc=function(x,y,r,...a){
  if(this.canvas.id==='field'&&Math.abs(r-33.6)<.001){const m=this.getTransform(),rect=this.canvas.getBoundingClientRect(),scale=this.canvas.width/rect.width,p=xy(m,x,y);
   range={x:rect.left+p.x/scale,y:rect.top+p.y/scale,r:r*m.a/scale,wx:x/32-.5,wy:y/32-.85,radius:r/32,at:performance.now()};state.circle=range;
  }return arc.call(this,x,y,r,...a);
 };
 proto.fillRect=function(x,y,w,h){
  if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height){finish(this);hero=null;plate=[];range=null;}
  return clear.call(this,x,y,w,h);
 };
}
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const touch=!['keys','lowkeys'].includes(mode),c=await b.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await c.addInitScript(witness,{key,earned});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'plate124'));await ready();assert.deepEqual(await raw(),earned);
  const pad=touch?await p.locator('[data-face=left]').boundingBox():null;
  await p.waitForFunction(()=>{const q=window.plateWitness.circle;return q?.wx===15&&q.wy===7&&performance.now()-q.at<90;},null,{timeout:18000});
  for(const x of[14,13]){
   if(touch)await p.touchscreen.tap(pad.x+pad.width/2,pad.y+pad.height/2);else await p.keyboard.press('ArrowLeft');
   await p.waitForFunction(({key,x})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.plateWitness.hero;return s.p.x===x&&s.p.y===7&&h&&Math.hypot(h.x-x,h.y-7)<.12;},{key,x},{timeout:3000});
  }
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).archive.print,key,{timeout:6000});
  const printed=await raw();assert.equal(printed.hp,earned.hp);assert.deepEqual(printed.purse,earned.purse);assert.deepEqual(printed.owned,earned.owned);
  await p.locator('#journal').click();const data=await p.evaluate(()=>window.plateWitness),frames=data.frames.filter(f=>Math.hypot(f.foot.x-15,f.foot.y-7)<.1);
  assert.ok(frames.length>=2&&data.shot,'actual overlapping original frames captured');const score=Math.min(...frames.map(f=>f.ratio));
  if(before)assert.ok(score<.9,'the exact old plate hides the original body');else assert.ok(score>.92,'original body remains visible beneath the overlapping plate');
  assert.ok(frames.some(f=>f.range),'the landing circle still appears during the overlap');
  for(const f of frames.filter(f=>f.range)){assert.equal(f.range.wx,15);assert.equal(f.range.wy,7);assert.equal(f.range.radius,1.05);}
  await writeFile(out+'/'+mode+'-field.png',Buffer.from(data.shot.split(',')[1],'base64'));await p.screenshot({path:out+'/'+mode+'-printed.png'});
  const frozen=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(180);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frozen);
  await p.reload();await ready();assert.deepEqual(await raw(),printed);assert.deepEqual(errors,[]);await p.locator('#journal').click();
  await writeFile(out+'/'+mode+'-trace.json',JSON.stringify({score,frames,printed,errors},null,2));await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(printed,null,2));
  console.log(mode,'body match '+score.toFixed(4),frames.length+' overlapping frames; actual lock/dodge/imprint, pause and whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(e),save:await raw(),witness:await p.evaluate(()=>window.plateWitness),errors},null,2));throw e;}finally{await c.close();}
}}finally{await b.close();}
