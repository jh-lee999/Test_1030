import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Whole earned bank visit; native controls, saved state and read-only paint.
// The controller knows the rules and pauses to review. Not a novice/fun test.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-warden138/native',key='butter.elias-treasures.v1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned western bank checkpoint');
const initial=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));
assert.equal(initial.scene,'watchmere');assert.deepEqual(initial.p,{x:5,y:11});assert.equal(initial.equipped,'shroud');assert.equal(initial.owned.length,5);assert.ok(!initial.cleared.includes('mist-warden'));
await mkdir(out,{recursive:true});
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
function observe(){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,ellipse=proto.ellipse,stroke=proto.stroke,fill=proto.fill;
 const bounds=new Map(),paths=new WeakMap(),polygons=new WeakMap();let shadow=null;window.wardenPaint={frame:{targets:[]}};
 const box=(c,x,y,w,h)=>{
  const m=c.getTransform(),r=c.canvas.getBoundingClientRect(),d=c.canvas.width/r.width;
  const points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([x,y])=>({x:(m.a*x+m.c*y+m.e)/d+r.left,y:(m.b*x+m.d*y+m.f)/d+r.top}));
  return {left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))};
 };
 const begin=proto.beginPath;proto.beginPath=function(...a){if(this.canvas.id==='field'){paths.set(this,[]);polygons.set(this,[]);}return begin.apply(this,a);};
 for(const name of ['moveTo','lineTo']){const method=proto[name];proto[name]=function(...a){if(this.canvas.id==='field')polygons.get(this)?.push(a);return method.apply(this,a);};}
 proto.ellipse=function(...a){if(this.canvas.id==='field')paths.get(this)?.push(a);return ellipse.apply(this,a);};
 proto.fill=function(...a){
  if(this.canvas.id==='field')for(const p of paths.get(this)||[])if(p[2]===8&&p[3]===3)shadow={x:p[0]/32-.5,y:(p[1]+1)/32-.85};
  const polygon=polygons.get(this);if(this.canvas.id==='field'&&typeof this.fillStyle!=='string'&&polygon?.length===22&&Math.abs(polygon[0][0]/32-.5-12)<.01)window.wardenPaint.frame.firstEye=polygon.slice(1).map(([x,y])=>({x:x/32-.5,y:y/32-.88}));
  return fill.apply(this,a);
 };
 proto.stroke=function(...a){
  if(this.canvas.id==='field'&&['#a65d52','#ffe1ae','#c8dbd0'].includes(this.strokeStyle))for(const [x,y,rx,ry] of paths.get(this)||[]){
   if(rx>=9&&rx<=13&&Math.abs(ry-rx*.48)<.01&&x/32-.5<10)window.wardenPaint.frame.targets.push({p:{x:x/32-.5,y:(y-3)/32-.5},box:box(this,x-rx-2,y-ry-2,2*rx+4,2*ry+4),color:this.strokeStyle});
  }
  return stroke.apply(this,a);
 };
 proto.drawImage=function(src,...a){
  if(this.canvas.id==='field'){
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2)window.wardenPaint.frame={targets:[]};
   const hero=src instanceof HTMLImageElement&&src.src.includes('butter-plush-64'),cell=src instanceof HTMLImageElement?src.naturalWidth/12:0;
   const warden=src instanceof HTMLImageElement&&src.src.includes('small-foes')&&a.length===8&&a[1]>=12*cell&&a[1]<16*cell&&(a[4]+a[6]/2)/32-.5<10;
   if((hero||warden)&&a.length===8){
    const id=hero?'hero':'warden',tag=src.src+'/'+a.slice(0,4).join(',');let b=bounds.get(tag);
    if(!b){
     const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);
     const data=c.getImageData(0,0,cv.width,cv.height).data;b={left:cv.width,top:cv.height,right:0,bottom:0};
     for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){b.left=Math.min(b.left,x);b.top=Math.min(b.top,y);b.right=Math.max(b.right,x+1);b.bottom=Math.max(b.bottom,y+1);}bounds.set(tag,b);
    }
    window.wardenPaint.frame[id]={box:box(this,a[4]+b.left/a[2]*a[6],a[5]+b.top/a[3]*a[7],(b.right-b.left)/a[2]*a[6],(b.bottom-b.top)/a[3]*a[7]),source:a.slice(0,4),p:warden&&shadow?{...shadow}:null};
   }
  }return draw.call(this,src,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const results=[];
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(','))for(const tactic of (process.env.TACTICS||'shroud,dodge').split(',')){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
 await ctx.addInitScript(observe);await ctx.addInitScript(({key,initial})=>{if(!sessionStorage.getItem('warden-earned')){localStorage.setItem(key,JSON.stringify(initial));sessionStorage.setItem('warden-earned','yes');}},{key,initial});
 const p=await ctx.newPage(),errors=[],views=[],rounds=[],moves=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
 const status=()=>p.locator('#bossStatus').getAttribute('aria-valuetext');
 const tap=async id=>{if(phone)await p.locator(id).tap();else await p.locator(id).click();};
 const pause=async()=>{if(!await p.locator('#book').evaluate(e=>e.open))await tap('.start');};
 const resume=async()=>{if(await p.locator('#book').evaluate(e=>e.open))await tap('#closeBook');};
 async function direction(face,step=true){
  const a=await raw();if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  const [dx,dy]={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}[face],target={x:a.p.x+dx,y:a.p.y+dy};
  if(step)await p.waitForFunction(({key,a,target})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene!==a.scene||s.p.x===target.x&&s.p.y===target.y;},{key,a,target},{timeout:2000});
  await p.waitForTimeout(step?200:35);await ready();moves.push({from:a.p,face,step,to:(await raw()).p});
 }
 const act=async name=>{if(phone)await p.locator(name==='use'?'#thumbUse':'#thumbAttack').tap();else await p.keyboard.press(name==='use'?'KeyX':'KeyZ');};
 async function view(name,actors=true){
  const v=await p.evaluate(()=>{
   const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
   return {frame:window.wardenPaint.frame,width:innerWidth,height:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus,#fieldNotice[data-fit="true"]')].filter(e=>e.getBoundingClientRect().width).map(rect)};
  });
  for(const id of actors?['hero','warden']:['hero']){
   const b=v.frame[id]?.box;assert.ok(b,name+' '+id+' actually painted');assert.ok(b.left>=0&&b.right<=v.width&&b.top>=0&&b.bottom<=v.height,name+' '+id+' in view');assert.ok(!v.controls.some(c=>overlap(b,c)),name+' '+id+' clear of controls');
  }
  for(const {box:b} of v.frame.targets){assert.ok(b.left>=0&&b.right<=v.width&&b.top>=0&&b.bottom<=v.height,name+' landing in view');assert.ok(!v.controls.some(c=>overlap(b,c)),name+' landing clear of controls');}
  if(name.startsWith('opening-')){const cell=v.frame.warden.source,pose=cell[0]/cell[2];assert.ok(pose===9||pose===10,'a real opening keeps its approved stagger pose');if(mode==='reduced')assert.equal(pose,9,'reduced motion keeps a steady stagger');}
  const saved=await raw();if(saved.wardenHp>0&&v.frame.firstEye)assert.ok(v.frame.firstEye.every(p=>p.x>=10-1e-6),'the painted gaze stops at the bound cloth');
  views.push({name,...v});await p.screenshot({path:out+'/'+mode+'-'+tactic+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+tactic+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'warden138'));await ready();await p.waitForTimeout(100);assert.deepEqual(await raw(),initial);await view('arrival');
  for(let round=0;round<6&&!(await raw()).cleared.includes('mist-warden');round++){
   await resume();if(tactic==='shroud'&&!(await raw()).worn)await act('use');
   if(tactic==='shroud'){
    await p.waitForFunction(()=>/발소리를 쫓는 중/.test(document.getElementById('bossStatus').getAttribute('aria-valuetext')||''),{},{timeout:12000});
    const s=await raw(),at=await p.evaluate(()=>window.wardenPaint.frame.warden.p);
    if(Math.hypot(s.p.x-at.x,s.p.y-at.y)<1.6){
     const candidates=[['left',s.p.x-1,s.p.y],['right',s.p.x+1,s.p.y],['up',s.p.x,s.p.y-1],['down',s.p.x,s.p.y+1]];
     const away=candidates.filter(([,x,y])=>x>=3&&x<=9&&y>=7&&y<=12).sort((a,b)=>Math.hypot(b[1]-at.x,b[2]-at.y)-Math.hypot(a[1]-at.x,a[2]-at.y))[0];assert.ok(away);await direction(away[0]);
    }
   }
   await p.waitForFunction(()=>/도약할 곳 고정|버터를 놓침/.test(document.getElementById('bossStatus').getAttribute('aria-valuetext')||''),{},{timeout:12000});
   const pose=await status();assert.equal(/버터를 놓침/.test(pose),tactic==='shroud');
   const locked=await p.evaluate(()=>window.wardenPaint.frame.targets.map(t=>t.p));assert.equal(locked.length,2);
   if(tactic==='dodge'){
    const s=await raw(),at=await p.evaluate(()=>window.wardenPaint.frame.warden.p),side=Math.abs(at.x-s.p.x)>=Math.abs(at.y-s.p.y);
    const horizontal=[['right',s.p.x+1,s.p.y],['left',s.p.x-1,s.p.y]],vertical=[['up',s.p.x,s.p.y-1],['down',s.p.x,s.p.y+1]],choices=side?[...vertical,...horizontal]:[...horizontal,...vertical];
    const dodge=choices.find(([,x,y])=>x>=3&&x<=9&&y>=7&&y<=12&&(x<=6||y<=12)&&locked.every(q=>Math.hypot(x-q.x,y-q.y)>=.95));assert.ok(dodge);await direction(dodge[0]);
   }
   await view('locked-'+round);
   if(round===0){
    await pause();const saved=await raw(),paint=await p.evaluate(()=>window.wardenPaint.frame.targets);await p.waitForTimeout(550);assert.deepEqual(await raw(),saved);assert.deepEqual(await p.evaluate(()=>window.wardenPaint.frame.targets),paint);await resume();
   }
   await p.waitForFunction(()=>/착지 뒤 빈틈|긴 빈틈/.test(document.getElementById('bossStatus').getAttribute('aria-valuetext')||''),{},{timeout:6000});
   await view('opening-'+round);
   const before=await raw(),at=await p.evaluate(()=>window.wardenPaint.frame.warden.p);assert.ok(at);const q={x:Math.round(at.x),y:Math.round(at.y)};
   let s=await raw();if(Math.abs(q.x-s.p.x)+Math.abs(q.y-s.p.y)>1){await direction(q.x!==s.p.x?(q.x>s.p.x?'right':'left'):(q.y>s.p.y?'down':'up'));s=await raw();}
   const face=q.x!==s.p.x?(q.x>s.p.x?'right':'left'):(q.y>s.p.y?'down':'up');await direction(face,false);await act('attack');await p.waitForTimeout(470);
   if(tactic==='shroud'){await act('attack');await p.waitForTimeout(120);}else await p.waitForTimeout(100);
   const after=await raw(),power=before.wardenHp-(after.wardenHp??0);assert.equal(power,tactic==='shroud'?4:2,'actual staff opening damage');
   rounds.push({round,before:before.wardenHp,after:after.wardenHp??0,hp:after.hp,landings:locked});await view('counter-'+round,!after.cleared.includes('mist-warden'));
   await pause();
   if(round===0){const saved=await raw();await p.reload();await ready();assert.deepEqual(await raw(),saved);assert.equal(await p.locator('#bossStatus').getAttribute('aria-valuenow'),String(saved.wardenHp));await pause();}
  }
  let s=await raw();assert.ok(s.cleared.includes('mist-warden'));assert.equal(rounds.length,tactic==='shroud'?2:4);assert.equal(s.hp,initial.hp);assert.equal(s.veil.reached,false);assert.equal(s.veil.latch,false);assert.deepEqual(s.owned,initial.owned);
  const drop=s.purse.drops.find(([id])=>id==='mist-warden');assert.ok(drop);await resume();
  for(let i=0;i<8;i++){s=await raw();if(s.p.x===drop[1].x&&s.p.y===drop[1].y)break;await direction(s.p.x!==drop[1].x?(drop[1].x>s.p.x?'right':'left'):(drop[1].y>s.p.y?'down':'up'));}
  s=await raw();assert.equal(s.purse.gold,initial.purse.gold+3);assert.ok(s.purse.paid.includes('mist-warden'));await view('victory',false);await pause();
  const won=await raw();await p.reload();await ready();assert.deepEqual(await raw(),won);assert.ok(await p.locator('#bossStatus').isHidden());await view('victory-reload',false);
  if(phone&&tactic==='shroud')for(const [i,size] of [[785,412],[568,320],[320,568],[412,785],[mode==='reduced'?568:412,mode==='reduced'?320:785]].entries()){
   await p.setViewportSize({width:size[0],height:size[1]});await p.waitForTimeout(120);await view('rotate-'+i,false);assert.deepEqual(await raw(),won,'rotation consumes no reward or progress');
  }
  if(!(await raw()).worn){await act('use');await p.waitForTimeout(80);}
  for(let i=0;i<12;i++){s=await raw();if(s.p.x===9&&s.p.y===10)break;await direction(s.p.x!==9?(s.p.x<9?'right':'left'):(s.p.y<10?'down':'up'));}assert.deepEqual((await raw()).p,{x:9,y:10});
  await direction('right');s=await raw();assert.deepEqual(s.p,{x:10,y:10});assert.equal(s.veil.guardianPassed,undefined);assert.equal(s.veil.reached,false);assert.equal(s.veil.latch,false);await view('released-ward',false);
  await p.reload();await ready();assert.deepEqual(await raw(),s,'the real crossed ward reloads exactly without a migration waiver');await direction('left');assert.deepEqual((await raw()).p,{x:9,y:10});assert.equal((await raw()).purse.gold,initial.purse.gold+3);
  assert.deepEqual(errors,[]);const result={mode,tactic,rounds,views,moves,errors,final:await raw()};results.push(result);await writeFile(out+'/'+mode+'-'+tactic+'.json',JSON.stringify(result,null,2));console.log(mode+' '+tactic+': '+rounds.length+' real openings, pause, current HP reload, permanent victory, one paid drop and real ward round trip passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-'+tactic+'-failure.png'});await writeFile(out+'/'+mode+'-'+tactic+'-failure.json',JSON.stringify({save:await raw(),pose:await status(),paint:await p.evaluate(()=>window.wardenPaint.frame),views,rounds,moves,errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
