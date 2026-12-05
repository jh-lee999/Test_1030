import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// One whole, actually earned bank save. Observe the real Canvas and UI while
// the ordinary simulation notices Butter; never write live state or clocks.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-shroud135/native',key='butter.elias-treasures.v1',updated=process.env.EXPECT_NEW!=='0';
const moving=process.env.CASE==='moving';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned, worn-shroud bank save at dyeYard13,8');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'dyeYard');assert.deepEqual(earned.p,{x:13,y:8});assert.ok(earned.worn&&earned.equipped==='shroud'&&earned.owned.includes('shroud'));
await mkdir(out,{recursive:true});
function eyeObserver(){
 const proto=CanvasRenderingContext2D.prototype,paths=new WeakMap(),begin=proto.beginPath,fill=proto.fill;
 const probe=document.createElement('canvas').getContext('2d');probe.fillStyle='#fae3a62b';const coreColor=probe.fillStyle;
 window.shroudWarning={eye:null,frames:[],core:false,coreAt:-1000};
 proto.beginPath=function(...a){if(this.canvas.id==='field')paths.set(this,{points:[],quads:[]});return begin.apply(this,a);};
 for(const name of ['moveTo','lineTo','quadraticCurveTo']){
  const original=proto[name];proto[name]=function(...a){if(this.canvas.id==='field')paths.get(this)?.[name==='quadraticCurveTo'?'quads':'points'].push(a);return original.apply(this,a);};
 }
 proto.fill=function(...a){
  const result=fill.apply(this,a),p=paths.get(this);
  if(this.canvas.id==='field'&&this.fillStyle===coreColor&&p?.points.length===12){
   const m=this.getTransform(),x=14.5*32,y=8.88*32;
   window.shroudWarning.core=this.isPointInPath(m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f);
   window.shroudWarning.coreAt=performance.now();
  }
  if(this.canvas.id==='field'&&p?.points.length===1&&p.points[0][0]===-10&&p.points[0][1]===0&&p.quads.length===2&&p.quads[0][2]===10&&p.quads[1][2]===-10){
   const h=Math.abs(p.quads[0][1])/2,m=this.getTransform(),r=this.canvas.getBoundingClientRect(),d=this.canvas.width/r.width;
   const pts=[[-10,-h],[10,-h],[-10,h],[10,h]].map(([x,y])=>({x:(m.a*x+m.c*y+m.e)/d+r.left,y:(m.b*x+m.d*y+m.f)/d+r.top}));
   const eye={amount:(h-2)/4,color:this.fillStyle,box:{left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))}};
   window.shroudWarning.eye=eye;window.shroudWarning.frames.push(eye);
  }return result;
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small').split(',')){
 const phone=mode!=='keys',viewport=mode==='small'?{width:568,height:320}:mode==='wide'?{width:785,height:412}:phone?{width:412,height:785}:{width:960,height:640};
 const ctx=await browser.newContext({viewport,hasTouch:phone,isMobile:phone,reducedMotion:mode==='small'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(eyeObserver);await ctx.addInitScript(({key,earned})=>{if(!sessionStorage.getItem('warning135')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('warning135','yes');}},{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>phone?l.tap():l.click();
 async function snap(name){await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});}
 async function step(face,x){
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press(face==='right'?'ArrowRight':'ArrowLeft');
  await p.waitForFunction(({key,x})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===8;},{key,x},{timeout:3000});await p.waitForTimeout(250);await ready();
 }
 let endHold=null;
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'gaze135'));await ready();
  if(moving){
   // Take the ordinary outward step during the existing entry grace, then
   // wait for painted central light before walking continuously across it.
   await step('right',14);await p.waitForTimeout(450);
   await p.waitForFunction(()=>window.shroudWarning.core&&performance.now()-window.shroudWarning.coreAt<100,{},{timeout:18000});
   if(phone){
    const cd=await ctx.newCDPSession(p),r=await p.locator('[data-face=right]').boundingBox();
    await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});
    endHold=()=>cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }else{await p.keyboard.down('ArrowRight');endHold=()=>p.keyboard.up('ArrowRight');}
  }
  await p.waitForFunction(()=>{const e=window.shroudWarning.eye;return e&&e.amount>=.4&&e.amount<.8;},{},{timeout:10000});
  const warning=await p.evaluate(()=>{
   const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
   return {eye:window.shroudWarning.eye,notice:document.getElementById('fieldNotice').hidden?null:document.getElementById('fieldNotice').innerText,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden&&e.getBoundingClientRect().width).map(e=>({id:e.id||e.className,rect:rect(e)})),width:innerWidth,height:innerHeight};
  });
  assert.equal(warning.eye.color,updated?(moving?'#f1d49a':'#f0ba9e'):'#f1e5cd');
  if(updated)assert.match(warning.notice,moving?/계속 걸으면.*잠깐 멈추자/s:/너무 가깝다.*한 걸음 물러나자/s);else assert.equal(warning.notice,null);
  const b=warning.eye.box;assert.ok(b.left>=0&&b.top>=0&&b.right<=warning.width&&b.bottom<=warning.height,'whole actual eye is visible');
  for(const {id,rect:c}of warning.controls)assert.ok(b.right<=c.left||b.left>=c.right||b.bottom<=c.top||b.top>=c.bottom,'actual eye is clear of '+id);
  await snap('warning');
  let result,notice;
  if(moving){
   await endHold();endHold=null;await p.waitForTimeout(450);
   if(updated)assert.ok(await p.evaluate(()=>window.shroudWarning.frames.some(f=>f.color==='#c9d8bd'&&f.amount>.05)),'the actual lid cools when walking stops');
   // Finish both runs with the same visible steps after the warning capture.
   for(let i=0;i<8&&(await raw()).p.x!==17;i++){const s=await raw();await step(s.p.x<17?'right':'left',s.p.x+(s.p.x<17?1:-1));}
   assert.equal((await raw()).p.x,17);await step('left',16);await p.waitForTimeout(450);
   result=await raw();assert.deepEqual(result,{...earned,p:{x:16,y:8},face:'left'},'stopping conceals the moving wearer without spending any earned resource');notice=warning.notice;await snap('concealed');
  }else{
   await p.waitForFunction(({key})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===6&&s.p.y===4;},{key},{timeout:6000});
   result=await raw();assert.deepEqual(result,{...earned,p:{x:6,y:4}},'same real return, health, tools, work and rewards');
   notice=await p.locator('[data-notice-body]').innerText();assert.match(notice,updated?/수의를 입어도 눈 바로 앞에서는 들킨다/:/갈대 그늘로 몸을 피했다/);await snap('caught');
  }
  const paint=await p.evaluate(()=>window.shroudWarning.frames);
  await activate(p.locator('#journal'));await p.waitForTimeout(200);assert.deepEqual(await raw(),result);await activate(p.locator('#closeBook'));await p.reload();await ready();assert.deepEqual(await raw(),result);await snap('reload');
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-result.json',JSON.stringify({mode,updated,moving,warning,...(moving?{end:result}:{caught:result}),notice,errors,paint},null,2));
  console.log(mode+' '+(moving?'real continuous walk → warning → stop/conceal':updated?'near-cloak warning/reason → real return':'original generic catch → real return')+' → unchanged earned resources → menu/reload passed');
 }catch(e){if(endHold){await endHold();endHold=null;}await snap('failure');await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(e),save:await raw(),errors},null,2));throw e;}finally{if(endHold)await endHold();await ctx.close();}
}}finally{await browser.close();}
