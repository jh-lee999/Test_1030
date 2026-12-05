import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Whole earned records, native buttons/keys, read-only original drawing/audio.
// No model imports, live position/progress writes or simulation clock changes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
for(const name of ['OPEN_CHECKPOINT','CLOSED_CHECKPOINT','NOTE_CHECKPOINT','LOOM_CHECKPOINT'])assert.ok(process.env[name],name+' must be a whole earned record');
const load=async f=>JSON.parse(await readFile(f,'utf8'));
const opened=await load(process.env.OPEN_CHECKPOINT),closed=await load(process.env.CLOSED_CHECKPOINT),note=await load(process.env.NOTE_CHECKPOINT),loom=await load(process.env.LOOM_CHECKPOINT);
assert.equal(opened.scene,'watchmere');assert.deepEqual(opened.p,{x:21,y:6});assert.ok(opened.veil.latch);
assert.equal(closed.scene,'watchmere');assert.deepEqual(closed.p,{x:18,y:10});assert.equal(closed.veil.latch,false);
assert.equal(note.scene,'loomhouse');assert.deepEqual(note.p,{x:16,y:6});assert.ok(note.veil.latch);
assert.equal(loom.scene,'loomhouse');assert.deepEqual(loom.p,{x:18,y:8});assert.equal(loom.veil.latch,false);
const base=process.env.BASE||'http://127.0.0.1:4178/',version=process.env.VERSION||'homeward128',before=!!process.env.BEFORE,out=process.env.OUTPUT_DIR||'/tmp/worldtree-homeward128/native',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
function observe(){
 const P=CanvasRenderingContext2D.prototype,path=new WeakMap(),begin=P.beginPath,move=P.moveTo,line=P.lineTo,fill=P.fill;
 window.homewardTrace={notes:[],opens:[],stage:'entry'};
 P.beginPath=function(...a){if(this.canvas.id==='field')path.set(this,[]);return begin.apply(this,a);};
 P.moveTo=function(x,y){path.get(this)?.push([x,y]);return move.call(this,x,y);};
 P.lineTo=function(x,y){path.get(this)?.push([x,y]);return line.call(this,x,y);};
 P.fill=function(...a){
  const points=path.get(this);
  if(this.canvas.id==='field'&&this.fillStyle==='#f2e2b8'&&points?.length===5){
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   if(Math.max(...xs)-Math.min(...xs)===15&&Math.max(...ys)-Math.min(...ys)===11){
    const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,q=points.map(([x,y])=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d}));
    window.homewardTrace.notes.push({stage:window.homewardTrace.stage,at:performance.now(),left:Math.min(...q.map(p=>p.x)),right:Math.max(...q.map(p=>p.x)),top:Math.min(...q.map(p=>p.y)),bottom:Math.max(...q.map(p=>p.y))});
    if(window.homewardTrace.notes.length>300)window.homewardTrace.notes.shift();
   }
  }
  return fill.apply(this,a);
 };
 const Audio=window.AudioContext||window.webkitAudioContext,params=new WeakSet(),osc=Audio.prototype.createOscillator,set=AudioParam.prototype.setValueAtTime;
 Audio.prototype.createOscillator=function(...a){const o=osc.apply(this,a);params.add(o.frequency);return o;};
 AudioParam.prototype.setValueAtTime=function(value,when){if(params.has(this)&&value===250)window.homewardTrace.opens.push({stage:window.homewardTrace.stage,at:performance.now(),when});return set.call(this,value,when);};
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of(process.env.MODES||'keys,touch,smalltouch').split(',')){
 const touch=mode!=='keys',viewport=mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320};
 for(const which of(process.env.CASES||'open,reopen,note,working').split(',')){
  const earned={open:closed,reopen:opened,note,working:loom}[which];assert.ok(earned);
  const c=await browser.newContext({viewport,hasTouch:touch,isMobile:touch}),p=await c.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
  await c.addInitScript(observe);await c.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('homeward128-seed')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('homeward128-seed','yes');}},{key,earned});
  const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),tap=l=>touch?l.tap():l.click();
  async function stage(label){await p.evaluate(label=>window.homewardTrace.stage=label,label);}
  async function snap(label){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+which+'-'+label+'.png'});stages.push({label,save});return save;}
  async function travel(route){for(const face of route){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(220);await ready();}}
  async function inspect(){if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');await p.waitForTimeout(240);}
  async function visibleNotice(pattern){
   const n=p.locator('#fieldNotice');assert.match(await n.innerText(),pattern);assert.equal(await p.locator('#speech').isHidden(),true,'written and physical results are not NPC dialogue');
   const box=await n.boundingBox();assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1);
   const visible=await n.evaluate(e=>getComputedStyle(e).visibility!=='hidden');assert.ok(visible);
  }
  try{
   await p.goto(base+'worldtree.html?v='+version);await ready();assert.deepEqual(await raw(),earned);
   // A real START interaction wakes audio before the measured field action.
   await tap(p.locator('#journal'));await p.waitForTimeout(160);await tap(p.locator('#closeBook'));await p.waitForTimeout(500);assert.deepEqual(await raw(),earned);
   if(which==='open'||which==='reopen'){
    if(which==='open')await travel(['right','right','right','up','up','up','up']);
    await stage('first');const count=await p.evaluate(()=>window.homewardTrace.opens.length);await inspect();
    const saved=await raw();if(which==='open'){
     assert.deepEqual(saved,{...earned,p:{x:21,y:6},face:'up',checkpoint:{x:20,y:8},veil:{...earned.veil,reached:true,latch:true}});
     assert.equal(await p.evaluate(()=>window.homewardTrace.opens.length),count+1,'the first opening keeps its original sound');
    }else assert.deepEqual(saved,earned);
    for(let i=0;i<3;i++){await stage('repeat');await inspect();assert.deepEqual(await raw(),saved);}
    assert.equal(await p.evaluate(count=>window.homewardTrace.opens.length-count,count),before?4:which==='open'?1:0,'only an actual first opening plays the opening cue');
    await visibleNotice(before?/젖은 빗장이 빠졌다/:/빗장을 빼 둔/);
    assert.match(await p.locator('#inspect').innerText(),before?/물문 안쪽 빗장/:/열린 물문/);await snap('inspected');
    await p.reload();await ready();assert.deepEqual(await raw(),saved);
   }else{
    if(which==='working')await travel(['left','left','up','up']);
    const saved=await raw();assert.deepEqual(saved,{...earned,p:{x:16,y:6},face:'up'});await stage('reading');await inspect();
    const hasNote=which==='note'&&!before;await visibleNotice(hasNote?/왕궁 안뜰/:/붉은 실/);assert.match(await p.locator('#inspect').innerText(),hasNote?/쪽지/:/재단본/);
    assert.deepEqual(await raw(),saved);await snap('read');
    const notes=await p.evaluate(()=>window.homewardTrace.notes),reading=notes.filter(n=>n.stage==='reading');assert.equal(reading.length>0,hasNote,'only the vacated workbench carries the actual original paper drawing');
    for(const r of reading)assert.ok(r.left>=0&&r.top>=0&&r.right<=viewport.width&&r.bottom<=viewport.height);
    await p.reload();await ready();assert.deepEqual(await raw(),saved);await p.waitForTimeout(600);await inspect();assert.deepEqual(await raw(),saved);await visibleNotice(hasNote?/왕궁 안뜰/:/붉은 실/);
   }
   assert.deepEqual(errors,[]);console.log(mode+' '+which+' passed');results.push({mode,which});
  }catch(error){await snap('failure').catch(()=>{});throw error;}
  finally{const trace=await p.evaluate(()=>window.homewardTrace).catch(()=>null);await writeFile(out+'/'+mode+'-'+which+'.json',JSON.stringify({before,mode,which,earned,stages,errors,trace},null,2));await c.close();}
 }
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify({before,results},null,2));}
