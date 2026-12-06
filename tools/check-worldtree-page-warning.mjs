import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.OUTPUT_DIR,base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1',acquire=process.env.SCENARIO==='acquire';
assert.ok(out);assert.ok(process.env.EARNED_RIGHT);assert.ok(process.env.EARNED_LEFT);await mkdir(out,{recursive:true});
const checkpoints={right:JSON.parse(await readFile(process.env.EARNED_RIGHT,'utf8')),left:JSON.parse(await readFile(process.env.EARNED_LEFT,'utf8'))};
const entry=acquire?JSON.parse(await readFile(process.env.EARNED_ENTRY,'utf8')):null;
const modes=[['keys',960,640,false],['touch',412,785,true],['small',360,640,true],['landscape',785,412,true],['quiet',568,320,true],['narrow',430,320,true]];
const key='butter.elias-treasures.v1',browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{for(const direction of ['right','left'])for(const[id,width,height,touch]of modes){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id)||process.env.DIRECTIONS&&!process.env.DIRECTIONS.split(',').includes(direction))continue;
 if(acquire&&direction!=='left')continue;
 const earned=acquire?entry:checkpoints[direction],mask=direction==='right'?2:1,home=acquire?{x:8,y:9}:earned.p;assert.equal(earned.archive.clasps,acquire?0:mask);const name=direction+'-'+id;
 if(process.env.SKIP_CASES?.split(',').includes(name))continue;
 const c=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:id==='quiet'?'reduce':'no-preference'});
 await c.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('page-warning174')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('page-warning174','yes');}
  const w=window.pageWarning={frames:[],paint:null},proto=CanvasRenderingContext2D.prototype,paths=new WeakMap();
  for(const method of ['beginPath','moveTo','lineTo']){const original=proto[method];proto[method]=function(...args){if(this.canvas.id==='field'){if(method==='beginPath')paths.set(this,[]);else paths.get(this)?.push(args);}return original.apply(this,args);};}
  const project=(ctx,points)=>{const t=ctx.getTransform(),d=ctx.canvas.width/ctx.canvas.clientWidth;return points.map(([x,y])=>({x:(t.a*x+t.c*y+t.e)/d,y:(t.b*x+t.d*y+t.f)/d}));};
  const stroke=proto.stroke;proto.stroke=function(...args){const pts=paths.get(this),f=w.paint;
   if(this.canvas.id==='field'&&f&&pts){
    if(this.strokeStyle==='#d1d8bd'&&pts.length===2){const x=(f.p.x+.5)*32,a=Math.max(Math.min(pts[0][0],pts[1][0]),x-32),b=Math.min(Math.max(pts[0][0],pts[1][0]),x+32);if(a<b)f.lane.push(...project(this,[[a,pts[0][1]],[b,pts[1][1]]]));}
    if(this.strokeStyle==='#c7c6a4'&&pts.length===3)f.arrow.push(...project(this,pts));
   }return stroke.apply(this,args);};
  const fill=proto.fill;proto.fill=function(...args){const pts=paths.get(this),f=w.paint;if(this.canvas.id==='field'&&f&&this.fillStyle==='#e6cfa5'&&pts?.length===6){const row=Math.round((Math.min(...pts.map(p=>p[1]))+Math.max(...pts.map(p=>p[1])))/64-.5);f.pages.push({row,worldX:(Math.min(...pts.map(p=>p[0]))+Math.max(...pts.map(p=>p[0])))/64,points:project(this,pts)});}return fill.apply(this,args);};
 },{key,earned});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const res=await route.fetch();let src=await res.text();src=src.replace('export function renderer(','function original_renderer(');
  src+=`\nexport function renderer(...args){const draw=original_renderer(...args);return function(s,...rest){const w=window.pageWarning,e=s.compositor,f=e?.book?{clock:s.clock,phase:e.phase,age:s.clock-e.since,at:{...pressPosition(s)},aim:e.aim?{...e.aim}:null,p:{...position(s)},gap:s.archive.clasps===1?9:7,lane:[],arrow:[],pages:[]}:null;w.paint=f;const view=draw(s,...rest);w.paint=null;if(f){f.view=view;const point=(x,y)=>({x:x*view.tile+view.offsetX,y:y*view.tile+view.offsetY}),a=point(f.p.x-.55,f.p.y-.9),b=point(f.p.x+1.55,f.p.y+1.2);f.hero={left:a.x,top:a.y,right:b.x,bottom:b.y};queueMicrotask(()=>{if(document.getElementById('book').open)return;const r=args[0].getBoundingClientRect();f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus,#fieldNotice,#speech')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const q=e.getBoundingClientRect();return{id:e.id||e.className,left:q.left-r.left,top:q.top-r.top,right:q.right-r.left,bottom:q.bottom-r.top,width:q.width,height:q.height};}).filter(r=>r.width&&r.height);w.frames.push(f);});}return view;};}\n`;
  await route.fulfill({response:res,body:src});
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 const phase=text=>p.waitForFunction(text=>(document.getElementById('bossStatus').getAttribute('aria-valuetext')||'').includes(text),text,{timeout:12000});
 async function step(face){if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);}
 async function menu(open){if(touch)await p.locator(open?'#journal':'#closeBook').tap();else await p.keyboard.press(open?'Enter':'Escape');await p.locator('#book').waitFor({state:open?'visible':'hidden'});}
 async function capture(stage){await p.screenshot({path:out+'/'+name+'-'+stage+'.png'});await writeFile(out+'/'+name+'-'+stage+'-field.png',Buffer.from(await p.locator('#field').evaluate(e=>e.toDataURL().split(',')[1]),'base64'));}
 async function holdTouch(face,duration){const d=await c.newCDPSession(p),r=await p.locator('[data-face='+face+']').boundingBox();await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});await p.waitForTimeout(duration);await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(180);await d.detach();}
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||(before?'quickbow173':'pageview174'))+'&book=notes');await ready();await p.locator('#book').waitFor();assert.deepEqual(await raw(),earned);await menu(false);
  if(acquire){
   if(touch){await holdTouch('up',180);await holdTouch('left',500);await holdTouch('up',350);}
   else for(const code of ['ArrowUp','ArrowUp','ArrowLeft','ArrowLeft','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp','ArrowUp']){await p.keyboard.press(code);await p.waitForTimeout(170);}
   assert.deepEqual((await raw()).p,{x:8,y:8});await phase('내리찍기 직전');
   if(touch){await p.locator('[data-face=down]').tap();await p.locator('#thumbDash').tap();}else{await p.keyboard.press('ArrowDown');await p.keyboard.press('KeyV');}
   await p.waitForTimeout(1100);await step('up');await step('up');if(touch)await p.locator('#inspect').tap();else await p.keyboard.press('KeyE');
   assert.equal((await raw()).archive.clasps,1);await capture('actual-cut');
  }else{await phase('내리찍기 직전');await step('right');await step('right');await phase('날아오르는 중');await step('left');await step('left');}
  await phase('낱장이 일어남');await p.waitForTimeout(100);await capture('warning');await phase('낱장이 쓸고 지나감');await p.waitForTimeout(100);await capture('early-wave');
  // One ordinary step followed by the existing quick Bow: remain in the
  // real empty row while testing a moving/dashing combat camera.
  if(touch){await p.locator('[data-face=right]').tap();await p.locator('#thumbDash').tap();}else{await p.keyboard.press('ArrowRight');await p.keyboard.press('KeyV');}
  await p.waitForTimeout(650);await capture('moving-wave');await phase('책등을 세우는 중');await menu(true);const dashed=await raw();assert.deepEqual(dashed.p,{x:home.x+5,y:home.y});assert.equal(dashed.hp,earned.hp);
  await menu(false);for(let i=0;i<5;i++)await step('left');if(touch)await p.locator('#previousGear').tap();else await p.keyboard.press('KeyC');await menu(true);
  const save=await raw(),watch=await p.evaluate(()=>pageWarning);assert.deepEqual(save.purse,earned.purse);assert.deepEqual(save.owned,earned.owned);assert.equal(save.archive.clasps,mask);assert.equal(save.hp,earned.hp);assert.deepEqual(save.p,home);assert.equal(save.equipped,'sword');assert.deepEqual(errors,[]);
  const overlap=(a,b)=>a.left<b.right-.1&&a.right>b.left+.1&&a.top<b.bottom-.1&&a.bottom>b.top+.1,box=points=>points.length?{left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}:null;
  const bad=(r,controls)=>!r?['missing']:((r.left<-.1||r.top<-.1||r.right>width+.1||r.bottom>height+.1)?['outside']:[]).concat(controls.filter(c=>overlap(r,c)).map(c=>'covered:'+c.id));
  const tells=watch.frames.filter(f=>['ruffle','fan'].includes(f.phase)),problems=[];let arrowOutside=0,checkedPages=0;
  assert.ok(tells.some(f=>f.phase==='ruffle')&&tells.some(f=>f.phase==='fan'));
  for(const f of tells){
   const oldArrow=box(f.arrow);if(oldArrow&&bad(oldArrow,[]).includes('outside'))arrowOutside++;
   if(before)continue;
   for(const kind of ['lane','hero']){const r=kind==='lane'?box(f.lane):f.hero;const reasons=bad(r,f.controls);if(reasons.length)problems.push({clock:f.clock,phase:f.phase,kind,reasons,rect:r,controls:f.controls});}
   for(const page of f.pages)if(Math.abs(page.worldX-(f.p.x+.5))<=4.5&&((f.p.x+.5)-page.worldX)*(direction==='left'?1:-1)>=-1.2&&(Math.abs(page.row-f.gap)===1||page.row===Math.round(f.p.y))){checkedPages++;const r=box(page.points),reasons=bad(r,f.controls);if(reasons.length)problems.push({clock:f.clock,phase:f.phase,kind:'incoming-page',row:page.row,reasons,rect:r,controls:f.controls});}
  }
  if(!before){assert.ok(checkedPages>0,'real nearby incoming page polygons were observed');assert.deepEqual(problems,[],'painted local lane, whole hero and nearby incoming pages remain visible');}
  await p.reload();await ready();if(!await p.locator('#book').evaluate(e=>e.open))await menu(true);assert.deepEqual(await raw(),save);
  // Very short/narrow layouts may defer a result card to preserve the live
  // figures and attack. Keep the original card check by default; a broader
  // camera-only comparison can explicitly record that deferral instead.
  const cardWithCue=tells.filter(f=>f.controls.some(c=>c.id==='fieldNotice')).length;if(acquire&&process.env.REQUIRE_CARD!=='0')assert.ok(cardWithCue>0,'the actual cut notice remains present alongside the attack');
  const record={name,id,direction,before,scenario:acquire?'actual-first-binding':'resumed-binding',input:touch?'native touch':'native keyboard',sourceAware:true,seededOncePerContext:true,liveGameplayWrites:false,save,dashed,frames:watch.frames,problems,counts:{tellFrames:tells.length,arrowOutside,checkedPages,cardWithCue},wholeReload:true,errors};records.push(record);await writeFile(out+'/'+name+'.json',JSON.stringify(record,null,2));console.log(name+': '+JSON.stringify(record.counts)+' whole return and reload passed');
 }catch(e){await capture('failure').catch(()=>{});await writeFile(out+'/'+name+'-failure.json',JSON.stringify({error:String(e),save:await raw(),watch:await p.evaluate(()=>pageWarning),errors},null,2));throw e;}
 finally{await c.close();}
}}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({before,records:records.map(({frames,...r})=>r)},null,2));
