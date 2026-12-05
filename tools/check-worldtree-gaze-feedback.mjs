import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// One complete earned shroud save, normal X/E/movement inputs, actual Canvas
// warning geometry and painted light. No model, clock or possession writes.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-hem98/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned watchmere18,9 worn-shroud checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'watchmere');assert.deepEqual(earned.p,{x:18,y:9});assert.ok(earned.worn);assert.equal(earned.equipped,'shroud');assert.ok(earned.owned.includes('shroud')&&!earned.veil.reached);
await mkdir(out,{recursive:true});
function observe(before){
 const proto=CanvasRenderingContext2D.prototype,paths=new WeakMap(),fill=proto.fill,clear=proto.fillRect;
 let mark=null,beam=false;window.eyeWitness={frames:[],shots:{},frame:null,concealed:0};
 const add=(ctx,kind,args)=>{if(ctx.canvas.id==='field')paths.get(ctx)?.[kind].push(args);};
 const begin=proto.beginPath;proto.beginPath=function(...a){if(this.canvas.id==='field')paths.set(this,{points:[],quads:[],ellipses:[]});return begin.apply(this,a);};
 for(const name of ['moveTo','lineTo','quadraticCurveTo','ellipse']){const original=proto[name];proto[name]=function(...a){add(this,name==='ellipse'?'ellipses':name==='quadraticCurveTo'?'quads':'points',a);return original.apply(this,a);};}
 function box(ctx,x,y,rx,ry){
  const m=ctx.getTransform(),r=ctx.canvas.getBoundingClientRect(),d=ctx.canvas.width/r.width,pts=[[-rx,-ry],[rx,-ry],[-rx,ry],[rx,ry]].map(([a,b])=>({x:(m.a*(x+a)+m.c*(y+b)+m.e)/d+r.left,y:(m.b*(x+a)+m.d*(y+b)+m.f)/d+r.top}));
  return {left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};
 }
 proto.fill=function(...a){
  const result=fill.apply(this,a);if(this.canvas.id!=='field')return result;const p=paths.get(this);if(!p)return result;
  if(p.points.length===22&&typeof this.fillStyle!=='string'){
   const m=this.getTransform(),x=(18+.5)*32,y=(9+.88)*32;
   if(this.isPointInPath(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f))beam=true;
  }
  if(before){for(const [x,y,rx,ry] of p.ellipses)if(x===(18+.5)*32&&y===(9+.5)*32-32&&Math.abs(ry-2.8)<.001&&rx>6&&rx<=9)mark={amount:(rx-6)/3,box:box(this,x,y,rx,ry),shape:'oval'};}
  else if(p.points.length===1&&p.points[0][0]===-10&&p.points[0][1]===0&&p.quads.length===2&&p.quads[0][2]===10&&p.quads[1][2]===-10){
   const h=Math.abs(p.quads[0][1])/2;mark={amount:(h-2)/4,box:box(this,0,0,10,h),shape:'eye'};
  }
  return result;
 };
 proto.fillRect=function(x,y,w,h){
  if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height){
   const state=window.eyeWitness,worn=document.getElementById('use')?.getAttribute('aria-pressed')==='true',frame={at:performance.now(),amount:mark?.amount??0,box:mark?.box??null,shape:mark?.shape??null,beam,worn};
   state.frame=frame;state.frames.push(frame);if(state.frames.length>1800)state.frames.shift();
   if(!worn&&frame.amount>=.3&&frame.amount<=.6&&!state.shots.rising)state.shots.rising={...frame,png:this.canvas.toDataURL()};
   if(!worn&&frame.amount>=.72&&!state.shots.high)state.shots.high={...frame,png:this.canvas.toDataURL()};
   if(worn&&frame.amount>.05&&frame.amount<.2&&!state.shots.clearing)state.shots.clearing={...frame,png:this.canvas.toDataURL()};
   state.concealed=worn&&beam&&frame.amount===0?state.concealed+1:0;
   if(state.concealed===12&&!state.shots.concealed)state.shots.concealed={...frame,png:this.canvas.toDataURL()};
   mark=null;beam=false;
  }return clear.call(this,x,y,w,h);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 await ctx.addInitScript(observe,before);const p=await ctx.newPage(),errors=[],ledger={mode,before,checkpoint:process.env.CHECKPOINT_FILE};p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 async function action(name){if(phone)await p.locator(name==='use'?'#thumbUse':'#inspect').tap();else await p.keyboard.press(name==='use'?'KeyX':'KeyE');await ready();}
 async function step(face,x,y,scene='watchmere'){
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y,scene})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===scene&&s.p.x===x&&s.p.y===y;},{key,x,y,scene},{timeout:3000});await p.waitForTimeout(200);await ready();
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||(before?'harvest97':'eyelight98')));await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();assert.deepEqual(await raw(),earned);
  await p.evaluate(()=>{window.eyeWitness.frames=[];window.eyeWitness.shots={};window.eyeWitness.concealed=0;});
  await action('use');assert.equal((await raw()).worn,false);
  if(process.env.FAILURE_ONLY==='1'){
   await p.waitForFunction(()=>window.eyeWitness.shots.high,{},{timeout:18000});
   await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===7&&s.p.y===10;},key,{timeout:6000});
   await action('use');ledger.caught=await raw();assert.deepEqual(ledger.caught,{...earned,p:{x:7,y:10}},'a real sighting returns to shade, preserving earned progress and health');
   const {png,...info}=await p.evaluate(()=>window.eyeWitness.shots.high);ledger.high=info;await writeFile(out+'/'+mode+'-high-field.png',Buffer.from(png.split(',')[1],'base64'));await p.screenshot({path:out+'/'+mode+'-spotted.png'});
   assert.deepEqual(errors,[]);console.log(mode+' '+(before?'frozen97 oval':'eye/rays')+' actual high warning → spotted/return to shade → rewear with unchanged HP/items/coins passed');continue;
  }
  await p.waitForTimeout(360);
  await p.waitForFunction(()=>{const f=window.eyeWitness.frame;return f&&f.beam&&f.amount>=.3&&f.amount<=.65;},{},{timeout:18000});
  await action('use');assert.equal((await raw()).worn,true);assert.deepEqual((await raw()).p,earned.p);
  await p.waitForFunction(()=>window.eyeWitness.shots.clearing&&window.eyeWitness.concealed>=12,{},{timeout:18000});
  const shots=await p.evaluate(()=>window.eyeWitness.shots);ledger.shots={};
  for(const name of ['rising','clearing','concealed']){const {png,...info}=shots[name];ledger.shots[name]=info;await writeFile(out+'/'+mode+'-'+name+'-field.png',Buffer.from(png.split(',')[1],'base64'));}
  assert.ok(ledger.shots.clearing.amount<ledger.shots.rising.amount);assert.ok(ledger.shots.concealed.beam&&ledger.shots.concealed.worn&&ledger.shots.concealed.amount===0);
  for(const name of ['rising','clearing']){
   const b=ledger.shots[name].box,field=await p.locator('#field').boundingBox();assert.ok(b.left>=field.x&&b.right<=field.x+field.width&&b.top>=field.y&&b.bottom<=field.y+field.height);
   for(const selector of ['.hud','.start','.pad','.thumb','#inspect','#fieldNotice']){const c=await p.locator(selector).boundingBox();if(c)assert.ok(b.right<=c.x||b.left>=c.x+c.width||b.bottom<=c.y||b.top>=c.y+c.height,name+' clear of '+selector);}
  }
  ledger.cycle=await raw();assert.deepEqual(ledger.cycle,earned,'unwear/rewear and real alert decay retain the whole earned save');
  if(process.env.CYCLE_ONLY==='1'){console.log(mode+' actual exposed warning → stationary shroud/alert decay in painted light → unchanged whole earned save passed');continue;}
  await step('right',19,9);await step('right',20,9);await step('up',20,8);await step('up',20,7);await step('up',20,6);await step('up',20,5);await action('inspect');
  assert.ok((await raw()).veil.latch);await step('up',20,4);await step('up',20,10,'hedgepath');ledger.exit=await raw();
  assert.equal(ledger.exit.hp,earned.hp);assert.deepEqual(ledger.exit.purse,earned.purse);assert.deepEqual(ledger.exit.owned,earned.owned);assert.deepEqual(errors,[]);
  await p.screenshot({path:out+'/'+mode+'-exit.png'});await writeFile(out+'/'+mode+'-exit-save.json',JSON.stringify(ledger.exit,null,2));
  console.log(mode+' '+(before?'frozen97 oval':'opening/closing eye')+' actual exposed warning → stationary shroud/alert decay in painted light → real latch/return passage passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});throw e;}finally{ledger.errors=errors;await writeFile(out+'/'+mode+'-ledger.json',JSON.stringify(ledger,null,2));await writeFile(out+'/'+mode+'-paint.json',JSON.stringify(await p.evaluate(()=>window.eyeWitness.frames),null,2));await ctx.close();}
}}finally{await browser.close();}
