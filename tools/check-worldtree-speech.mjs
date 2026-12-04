import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
// Ordinary inputs from an entire actually earned approach save. The Canvas
// observer measures opaque source pixels; it never edits the simulation/view.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-river93/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the actual pre-lake western approach save');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(earned.scene,'falls');assert.deepEqual(earned.p,{x:2,y:6});assert.deepEqual(earned.owned,['staff','bow']);assert.ok(!earned.heard.includes('lake'));
await mkdir(out,{recursive:true});
function observe(){
 const draw=CanvasRenderingContext2D.prototype.drawImage,cache=new WeakMap();window.witnessPaint={last:null};
 CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
  if(this.canvas.id==='field'&&image instanceof HTMLImageElement&&/journey-npcs/.test(image.src)&&a.length===8&&a[1]>=3*64&&a[1]<6*64){
   let cells=cache.get(image);if(!cells){cells=new Map();cache.set(image,cells);}const key=a.slice(0,4).join('/');let bounds=cells.get(key);
   if(!bounds){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(image,...a.slice(0,4),0,0,cv.width,cv.height);const data=c.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,r=-1,b=-1;
    for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>64){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}bounds=r<0?null:{l,t,r:r+1,b:b+1};cells.set(key,bounds);
   }
   if(bounds){const m=this.getTransform(),field=this.canvas.getBoundingClientRect(),d=this.canvas.width/field.width,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d+field.x,y:(m.b*x+m.d*y+m.f)/d+field.y});
    const points=[[bounds.l,bounds.t],[bounds.r,bounds.t],[bounds.l,bounds.b],[bounds.r,bounds.b]].map(([x,y])=>point(a[4]+x/a[2]*a[6],a[5]+y/a[3]*a[7]));
    window.witnessPaint.last={x:Math.min(...points.map(p=>p.x)),y:Math.min(...points.map(p=>p.y)),right:Math.max(...points.map(p=>p.x)),bottom:Math.max(...points.map(p=>p.y)),row:a[1]/64,col:a[0]/64,at:performance.now()};
   }
  }return draw.call(this,image,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,small,reduced').split(',')){
 const touch=mode!=='keys',ctx=await browser.newContext({viewport:mode==='small'?{width:568,height:320}:touch?{width:412,height:785}:{width:960,height:640},hasTouch:touch,isMobile:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});await ctx.addInitScript(observe);
 const p=await ctx.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>touch?l.tap():l.click();
 async function step(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);await ready();}
 async function action(name){if(touch)await activate(p.locator(name==='use'?'#thumbUse':'#inspect'));else await p.keyboard.press(name==='use'?'KeyX':'KeyE');await p.waitForTimeout(230);await ready();}
 async function hold(face,ms){if(touch){const cdp=await ctx.newCDPSession(p),r=await p.locator('[data-face='+face+']').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});await p.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}else{const code='Arrow'+face[0].toUpperCase()+face.slice(1);await p.keyboard.down(code);await p.waitForTimeout(ms);await p.keyboard.up(code);}await p.waitForTimeout(150);}
 async function stage(name){
  const measured=await p.evaluate(()=>{const el=document.getElementById('speech'),r=el.getBoundingClientRect(),f=document.getElementById('field').getBoundingClientRect(),a=window.witnessPaint.last,style=getComputedStyle(el),visible=!el.hidden&&style.visibility!=='hidden'&&style.display!=='none';
   const overlap=a?Math.max(0,Math.min(r.right,a.right)-Math.max(r.x,a.x))*Math.max(0,Math.min(r.bottom,a.bottom)-Math.max(r.y,a.y)):null;
   return {hidden:el.hidden,visible,side:el.dataset.side,name:el.querySelector('[data-speaker]').textContent,voice:el.querySelector('[data-voice]').textContent,line:el.querySelector('[data-line]').textContent,rect:{x:r.x,y:r.y,right:r.right,bottom:r.bottom},actor:a,field:{x:f.x,y:f.y,right:f.right,bottom:f.bottom},overlap};
  });const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});stages.push({phase:name,...measured,save});return measured;
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'river93'));await ready();await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();
  assert.deepEqual(await raw(),earned,'restore the entire earned approach unchanged');
  for(let i=0;i<4&&(await raw()).scene!=='lake';i++)await step('left');assert.equal((await raw()).scene,'lake');assert.deepEqual((await raw()).p,{x:21,y:10});await p.waitForFunction(()=>window.witnessPaint.last);
  const arrival=await stage('arrival');assert.ok(arrival.visible);assert.equal(arrival.name,'겨우살이');assert.equal(arrival.voice,'전음');assert.ok(arrival.actor);
  if(process.env.BEFORE&&mode==='keys')assert.ok(arrival.overlap>100,'reproduce the speech card covering Naia’s opaque source pixels');
  if(!process.env.BEFORE)assert.equal(arrival.overlap,0,'the NPC named by the transmission stays visible');
  await step('left');await step('left');await step('up');await action('inspect');assert.ok((await raw()).water.spring);
  const talking=await stage('talking');assert.ok(talking.visible);assert.equal(talking.name,'나이아');assert.equal(talking.overlap,0);
  // Keep the physical line alive while moving naturally onto the upper shore.
  await step('left');await step('up');await step('left');await action('use');await hold('left',500);
  const away=await stage('away');assert.equal(away.hidden,false,'the dialogue has not expired');assert.equal(away.name,'나이아');
  if(away.actor)assert.ok(away.actor.x>=away.field.right||away.actor.right<=away.field.x||away.actor.y>=away.field.bottom||away.actor.bottom<=away.field.y,'speaker has actually left the visible field');
  assert.equal(away.visible,!!process.env.BEFORE,'a physical conversation follows its visible speaker');
  await activate(p.locator('#journal'));const paused=await raw();await p.waitForTimeout(220);assert.deepEqual(await raw(),paused);await activate(p.locator('#closeBook'));
  await step('right');await action('use');await hold('right',450);
  const returned=await stage('returned');assert.ok(returned.visible);assert.equal(returned.name,'나이아');assert.equal(returned.overlap,0);assert.deepEqual((await raw()).owned,earned.owned);assert.deepEqual((await raw()).purse,earned.purse);
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-stages.json',JSON.stringify({checkpoint:process.env.CHECKPOINT_FILE,before:!!process.env.BEFORE,stages,errors},null,2));
  console.log(mode+(process.env.BEFORE?' frozen arrival occlusion measured; distant physical speech persists':' source-pixel NPC clearance, physical speaker leave/return and paused progress passed'));
 }catch(error){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({error:String(error),stages,save:await raw(),errors},null,2));throw error;}finally{await ctx.close();}
}}finally{await browser.close();}
