import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// One whole earned visit; native controls and read-only paint/storage observation.
// Known doors, not a blind novice, pathfinding bot or device performance measure.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-choice137/native';
const key='butter.elias-treasures.v1',before=process.env.BEFORE==='1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actual, undelivered clinic visit at 7,6');
const initial=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(initial.scene,'dispensary');assert.deepEqual(initial.p,{x:7,y:6});assert.equal(initial.relief.at,-1);assert.ok(!initial.relief.stair);assert.ok(initial.owned.includes('sword'));
await mkdir(out,{recursive:true});
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 const page=await ctx.newPage(),errors=[],views=[];page.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,initial})=>{if(!sessionStorage.getItem('clinic-earned')){localStorage.setItem(key,JSON.stringify(initial));sessionStorage.setItem('clinic-earned','yes');}},{key,initial});
 await page.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,begin=proto.beginPath,move=proto.moveTo,line=proto.lineTo,stroke=proto.stroke;
  const bounds=new Map(),paths=new WeakMap();window.clinicPaint={frame:{},bars:[]};
  const point=(c,x,y)=>{const m=c.getTransform(),d=c.canvas.width/c.canvas.clientWidth;return {x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d};};
  proto.drawImage=function(src,...a){
   if(this.canvas.id==='field'){
    if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2)window.clinicPaint.frame={};
    const id=src instanceof HTMLImageElement&&a.length===8?(src.src.includes('journey-apothecary')&&a[0]===96&&a[1]===0?'stair':src.src.includes('butter-plush-64')?'hero':null):null;
    if(id){
     const tag=src.src+'/'+a.slice(0,4).join(',');let box=bounds.get(tag);
     if(!box){
      const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);
      const data=c.getImageData(0,0,cv.width,cv.height).data;box={left:cv.width,right:0,top:cv.height,bottom:0};
      for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){box.left=Math.min(box.left,x);box.top=Math.min(box.top,y);box.right=Math.max(box.right,x+1);box.bottom=Math.max(box.bottom,y+1);}bounds.set(tag,box);
     }
     const p=point(this,a[4]+box.left/a[2]*a[6],a[5]+box.top/a[3]*a[7]),q=point(this,a[4]+box.right/a[2]*a[6],a[5]+box.bottom/a[3]*a[7]);
     window.clinicPaint.frame[id]={left:p.x,right:q.x,top:p.y,bottom:q.y};
    }
   }return draw.call(this,src,...a);
  };
  proto.beginPath=function(...a){if(this.canvas.id==='field')paths.set(this,[]);return begin.apply(this,a);};
  proto.moveTo=function(x,y){paths.get(this)?.push({x,y});return move.call(this,x,y);};
  proto.lineTo=function(x,y){paths.get(this)?.push({x,y});return line.call(this,x,y);};
  proto.stroke=function(...a){
   const p=paths.get(this);if(this.canvas.id==='field'&&this.strokeStyle==='#584554'&&this.lineWidth===5&&p?.length===2&&Math.abs(p[1].x-p[0].x-29)<.01){
    const a=point(this,p[0].x,p[0].y),b=point(this,p[1].x,p[1].y);window.clinicPaint.bars.push({at:performance.now(),alpha:this.globalAlpha,raw:p.map(p=>({...p})),left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),top:Math.min(a.y,b.y),bottom:Math.max(a.y,b.y)});if(window.clinicPaint.bars.length>3000)window.clinicPaint.bars.shift();
   }return stroke.apply(this,a);
  };
 });
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const activate=l=>phone?l.tap():l.click();
 async function direction(face,scene,p){
  if(phone)await page.locator('[data-face='+face+']').tap();else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await page.waitForFunction(({key,scene,p})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene===scene&&s.p.x===p.x&&s.p.y===p.y;},{key,scene,p},{timeout:5000});await page.waitForTimeout(200);await ready();
 }
 async function view(name){
  const v=await page.evaluate(()=>{
   const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};},notice=document.getElementById('fieldNotice');
   return {frame:window.clinicPaint.frame,w:innerWidth,h:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>e.getBoundingClientRect().width).map(rect),notice:!notice.hidden&&notice.dataset.fit==='true'?rect(notice):null};
  });
  for(const id of ['hero','stair']){
   const r=v.frame[id];assert.ok(r,'actual original '+id+' painted');assert.ok(r.left>=0&&r.right<=v.w&&r.top>=0&&r.bottom<=v.h,id+' in view');
   assert.ok(!v.controls.some(c=>overlap(r,c)),id+' clear of controls');assert.ok(!v.notice||!overlap(r,v.notice),id+' clear of field result');
  }
  views.push({name,...v});await page.screenshot({path:out+'/'+mode+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));
 }
 try{
  await page.goto(base+'worldtree.html?v='+(process.env.VERSION||'clinic137'));await ready();await page.waitForTimeout(150);
  assert.deepEqual(await raw(),initial);await view('closed');
  await direction('up','dispensary',{x:7,y:6});const closed=await raw();assert.ok(!closed.relief.stair,'walking does not unlatch');
  if(before){
   assert.ok(await page.locator('#inspect').isHidden(),'old version offers no inside latch');await page.keyboard.press('KeyE');assert.deepEqual(await raw(),closed);await view('still-closed');
   assert.deepEqual(errors,[]);console.log(mode+' old whole visit: inside bar blocks walking and has no unlatch action');continue;
  }
  assert.match(await page.locator('#inspect').innerText(),/계단 빗장 열기/);await page.evaluate(()=>{window.clinicPaint.bars=[];});
  if(phone)await activate(page.locator('#inspect'));else await page.keyboard.press('KeyE');
  await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).relief.stair===true,key);
  const expected=structuredClone(closed);expected.relief.stair=true;assert.deepEqual(await raw(),expected,'only the earned latch is saved');
  await page.waitForTimeout(45);await view('lifting');await activate(page.locator('#journal'));
  const paused=await raw(),still=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(220);
  assert.deepEqual(await raw(),paused);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),still,'START freezes the physical bar animation');
  await activate(page.locator('#closeBook'));await page.waitForTimeout(400);await view('open');
  const bars=await page.evaluate(()=>window.clinicPaint.bars),moving=bars.filter(b=>b.alpha>0&&b.alpha<.98);
  assert.ok(moving.length>=2,'real paint includes a lifting/fading bar');assert.ok(new Set(moving.map(b=>b.raw[0].y.toFixed(2))).size>=2,'bar position follows the game clock');
  await writeFile(out+'/'+mode+'-bar-paint.json',JSON.stringify(bars,null,2));
  const saved=await raw();await page.reload();await ready();assert.deepEqual(await raw(),saved);assert.equal((await page.evaluate(()=>window.clinicPaint.bars)).length,0,'a restored open stair does not replay the bar');
  if(mode==='touch')for(const [width,height]of [[568,320],[785,412],[360,740],[430,932],[412,785]]){await page.setViewportSize({width,height});await page.waitForTimeout(180);await view('open-'+width+'x'+height);}
  await direction('up','refuge',{x:6,y:8});assert.equal((await raw()).relief.at,-1);
  await direction('left','dispensary',{x:7,y:6});await view('returned');const returned=await raw();await page.reload();await ready();assert.deepEqual(await raw(),returned);
  assert.deepEqual(returned.purse,initial.purse);assert.equal(returned.hp,initial.hp);assert.deepEqual(returned.owned,initial.owned);assert.equal(returned.witch.medicine,false);assert.equal(returned.relief.flask,undefined);
  assert.deepEqual(errors,[]);await writeFile(out+'/'+mode+'-checkpoint.json',JSON.stringify(returned,null,2));console.log(mode+' actual clinic → inside E/lifting bar/START → reload → real stair round trip → reload; no delivery, flask or resource grants');
 }catch(error){await page.screenshot({path:out+'/'+mode+'-failure.png'});console.error(await raw(),errors);throw error;}
 finally{await writeFile(out+'/'+mode+'-views.json',JSON.stringify(views,null,2));await ctx.close();}
}}finally{await browser.close();}
