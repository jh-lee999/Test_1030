import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
// Normal inputs, a fresh start, and actual earned chapter saves. Routing knows
// the source map; Canvas observations measure the images/tells actually painted.
// This is not a blind playtest, human reaction test, or device FPS benchmark.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-notices77/browser',key='butter.elias-treasures.v1';
const records=process.env.CHECKPOINT_ROOT||'/tmp',dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(',')){
 const phone=mode!=='keys',tag=phone?'touch':'keys',ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,ellipse=proto.ellipse,stroke=proto.stroke,begin=proto.beginPath,move=proto.moveTo,line=proto.lineTo,bounds=new Map(),paths=new WeakMap(),segments=new WeakMap();
  const rect=Element.prototype.getBoundingClientRect;window.__noticeReads=0;
  Element.prototype.getBoundingClientRect=function(...a){if(this.matches('.hud,.start,.pad,.thumb,#inspect,#bossStatus,#field'))window.__noticeReads++;return rect.apply(this,a);};
  const point=(c,x,y)=>{const m=c.getTransform(),d=c.canvas.width/c.canvas.clientWidth;return {x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d};};
  const box=points=>({left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))});
  proto.drawImage=function(source,...a){
   if(this.canvas.id==='field'){
    if(source instanceof HTMLCanvasElement&&source.width===800&&source.height===544&&a.length===2){window.__noticeFrame={bodies:[],tells:[],width:this.canvas.clientWidth,height:this.canvas.clientHeight};}
    else if(window.__noticeFrame&&source instanceof HTMLImageElement&&a.length===8){
     const hero=source.src.includes('butter-plush-64'),actor=hero||/journey-(npcs|erpin-home|mountain-foes|patrols|uros)|small-foes/.test(source.src);
     if(actor&&(!source.src.includes('journey-uros')||a[1]<384)){
      const id=source.src+a.slice(0,4).join(',');let q=bounds.get(id);
      if(!q){
       const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const cc=cv.getContext('2d');draw.call(cc,source,...a.slice(0,4),0,0,cv.width,cv.height);
       const data=cc.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,r=0,t=cv.height,b=0;
       for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>128){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);}
       q={l:l/cv.width,r:r/cv.width,t:t/cv.height,b:b/cv.height};bounds.set(id,q);
      }
      window.__noticeFrame.bodies.push({...box([[q.l,q.t],[q.r,q.t],[q.l,q.b],[q.r,q.b]].map(([x,y])=>point(this,a[4]+a[6]*x,a[5]+a[7]*y))),hero});
     }
    }
   }return draw.call(this,source,...a);
  };
  proto.beginPath=function(...a){paths.delete(this);segments.set(this,[]);return begin.apply(this,a);};
  proto.moveTo=function(...a){segments.get(this)?.push(a);return move.apply(this,a);};
  proto.lineTo=function(...a){segments.get(this)?.push(a);return line.apply(this,a);};
  proto.ellipse=function(...a){paths.set(this,a);return ellipse.apply(this,a);};
  proto.stroke=function(...a){
   const e=paths.get(this),inks=['#f1d69f','#c8afa1','#af7481','#ad6376','#edd1ae','#985758','#517f83'];
   if(this.canvas.id==='field'&&window.__noticeFrame&&e&&e[2]<=18&&e[2]>=3&&e[3]>=2&&inks.includes(this.strokeStyle))window.__noticeFrame.tells.push(box([point(this,e[0]-e[2],e[1]-e[3]),point(this,e[0]+e[2],e[1]+e[3])]));
   if(this.canvas.id==='field'&&window.__noticeFrame&&this.strokeStyle==='#e4b095'&&segments.get(this)?.length===2)window.__noticeFrame.tells.push(box(segments.get(this).map(([x,y])=>point(this,x,y))));
   return stroke.apply(this,a);
  };
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),activate=l=>phone?l.tap():l.click();
 async function act(which){if(phone)await p.locator({inspect:'#inspect',attack:'#thumbAttack'}[which]).tap();else await p.keyboard.press({inspect:'KeyE',attack:'KeyZ'}[which]);await p.waitForTimeout(100);}
 async function direction(face,solid=false){
  const old=await raw(),[dx,dy]=dirs[face],door=SCENES[old.scene].exits.find(e=>e.x===old.p.x+dx&&e.y===old.p.y+dy&&e.face===face);
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(195);await ready();
  assert.deepEqual([(await raw()).scene,(await raw()).p],solid?[old.scene,old.p]:door?[door.to,door.arrive]:[old.scene,{x:old.p.x+dx,y:old.p.y+dy}]);
 }
 async function go(x,y){
  const s=game(await raw()),map=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let route;
  for(const [at,path] of q){if(at.x===x&&at.y===y){route=path;break;}
   for(const [face,[dx,dy]] of Object.entries(dirs)){const n={x:at.x+dx,y:at.y+dy},id=n.x+','+n.y;if(seen.has(id)||blocked(s,n)||map.exits.some(e=>e.x===n.x&&e.y===n.y))continue;seen.add(id);q.push([n,[...path,face]]);}
  }assert.ok(route,'route '+s.scene+' '+x+','+y);for(const f of route)await direction(f);
 }
 async function exit(to){const s=await raw(),d=SCENES[s.scene].exits.find(e=>e.to===to),[dx,dy]=dirs[d.face];await go(d.x-dx,d.y-dy);await direction(d.face);}
 async function load(path){const earned=JSON.parse(await readFile(records+'/'+path,'utf8'));await p.evaluate(({key,earned})=>localStorage.setItem(key,JSON.stringify(earned)),{key,earned});await p.reload();await ready();return earned;}
 const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 async function measure(name,required=true){
  const v=await p.evaluate(()=>{const e=document.querySelector('#fieldNotice'),r=e.getBoundingClientRect(),css=getComputedStyle(e),toRect=r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom});
   return {...window.__noticeFrame,visible:!e.hidden&&css.visibility!=='hidden',notice:toRect(r),kind:e.dataset.kind,text:e.innerText,clipped:e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1,
    safe:toRect(document.querySelector('#speechLayer').getBoundingClientRect()),blockers:['.hud','.start','.pad','.thumb','#inspect','#bossStatus','#speech'].map(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();return {show:!!r.width&&!!r.height&&getComputedStyle(el).visibility!=='hidden',rect:toRect(r),sel};})};});
  if(required)assert.ok(v.visible,name+' receipt actually visible');
  if(v.visible){
   assert.ok(!v.clipped,name+' text fits');assert.ok(v.notice.left>=0&&v.notice.right<=v.width+1&&v.notice.top>=0&&v.notice.bottom<=v.height+1,name+' inside viewport');
   assert.ok(v.notice.left>=v.safe.left-1&&v.notice.right<=v.safe.right+1&&v.notice.top>=v.safe.top-1&&v.notice.bottom<=v.safe.bottom+1,name+' inside measured safe area');
   for(const b of v.bodies)assert.ok(!overlaps(v.notice,b),name+' clear of painted '+(b.hero?'Butter':'actor')+' '+JSON.stringify(b));
   for(const b of v.tells)assert.ok(!overlaps(v.notice,b),name+' clear of painted attack tell');
   for(const b of v.blockers)if(b.show)assert.ok(!overlaps(v.notice,b.rect),name+' clear of '+b.sel);
  }
  await writeFile(out+'/'+mode+'-'+name+'.json',JSON.stringify(v,null,2));await p.screenshot({path:out+'/'+mode+'-'+name+'.png'});return v;
 }
 try{
  await p.goto(base+'worldtree.html?v=notices77');await ready();
  if(!process.env.EXTRA_ONLY){
  await activate(p.locator('#skip'));await ready();await go(10,7);await act('inspect');
  assert.deepEqual((await raw()).owned,['staff']);await p.waitForTimeout(350);assert.equal((await measure('first-staff')).kind,'treasure');
  await activate(p.locator('#journal'));await p.waitForTimeout(100);assert.equal(await p.locator('#fieldNotice').isVisible(),false);
  const stopped=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(300);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),stopped);await activate(p.locator('#closeBook'));await p.waitForTimeout(100);await measure('gift-after-pause');
  if(mode==='touch')for(const [w,h] of [[785,412],[568,320],[360,740],[412,785]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100);await measure('gift-'+w+'x'+h,false);}

  await load('worldtree-crag76/spirit/'+tag+'-checkpoint.json');await go(12,10);await direction('left',true);await act('inspect');await measure('sign-reading');assert.equal(await p.locator('#speech').isVisible(),false);
  const safeStyle=await p.addStyleTag({content:'#speechLayer{inset:30px 44px 28px}'});await p.waitForTimeout(150);await measure('simulated-safe-insets');await safeStyle.evaluate(el=>el.remove());
  await p.waitForTimeout(200);await p.evaluate(()=>{window.__noticeReads=0;});await p.waitForTimeout(300);assert.ok(await p.evaluate(()=>window.__noticeReads<6),'stable receipt does not measure every UI control on every frame');
  await exit('foot');await exit('lake');await go(18,9);await direction('right',true);await act('inspect');await p.waitForTimeout(100);assert.equal(await p.locator('#speech').isVisible(),true);await measure('dialogue-and-heal');

  await load('worldtree-court73/roots-public/'+tag+'-checkpoint.json');
  const sizes=mode==='touch'?[[412,785],[785,412],[568,320],[360,740],[412,785]]:[phone?[412,785]:[960,640]];
  for(const [w,h] of sizes){await direction('down');assert.equal((await raw()).scene,'emberway');await p.setViewportSize({width:w,height:h});await p.waitForTimeout(50);const s=await raw(),door=SCENES.emberway.exits.find(e=>e.to==='heartwell');assert.equal(Math.abs(s.p.x-door.x)+Math.abs(s.p.y-door.y),1);await direction(door.face);await measure('uros-entry-'+w+'x'+h);}
  const hp=(await raw()).hp;await p.waitForFunction(({key,hp})=>JSON.parse(localStorage.getItem(key)).hp<hp,{key,hp},{timeout:12000});await measure('real-arrow-hit',false);
  await p.waitForFunction(()=>document.querySelector('#bossStatus').getAttribute('aria-valuetext').includes('붉은 꽃비'),null,{timeout:12000});
  const before=(await raw()).hp;await p.waitForFunction(({key,before})=>JSON.parse(localStorage.getItem(key)).hp<before,{key,before},{timeout:7000});
  const rain=await measure('real-rain-hit',false);assert.ok(rain.tells.length,'actual unfallen flower tells observed');
  await direction('left');await measure('moving-under-hint',false);await p.reload();await ready();assert.equal((await raw()).owned.length,6);await measure('boss-save-resume',false);
  await load('worldtree-court73/uros-public/'+tag+'-half-checkpoint.json');
  await p.waitForFunction(()=>document.querySelector('#bossStatus').getAttribute('aria-valuetext').includes('뿌리에 불을 모으는 중'),null,{timeout:12000});
  const health=(await raw()).hp;await p.waitForFunction(({key,health})=>JSON.parse(localStorage.getItem(key)).hp<health,{key,health},{timeout:3500});
  await measure('real-wave-hit',false);await p.waitForTimeout(120);await measure('moving-wave-band',false);
  }

  await load('worldtree-court73/palace-public/'+tag+'-garden-entry-save.json');await exit('throneHall');await go(12,6);await direction('up',true);
  await activate(p.locator('#swap'));await activate(p.locator('#quickChoices [data-relic=shroud]'));if(!(await raw()).worn){if(phone)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');}
  await p.waitForTimeout(1250);if(phone)await p.setViewportSize({width:568,height:320});await act('inspect');assert.equal((await raw()).owned.length,6);
  await p.waitForFunction(()=>{const e=document.querySelector('#fieldNotice');return e.dataset.kind==='treasure'&&!e.hidden&&getComputedStyle(e).visibility!=='hidden';},null,{timeout:8000});
  await measure('crown-receipt');await p.waitForTimeout(750);await measure('crown-readable-time');
  if(phone)await p.setViewportSize({width:412,height:785});

  // Delay only the real next-room sheet, leaving the simulation and input code
  // untouched. The old card must disappear with the rest of the field HUD.
  let release;const gate=new Promise(resolve=>{release=resolve;});
  await p.route('**/journey-cloudpass.webp*',async route=>{await gate;await route.continue();});
  try{
   await load('worldtree-crag76/spirit/'+tag+'-checkpoint.json');await go(4,5);await direction('up',true);await act('inspect');await measure('before-loading');await direction('right');
   if(phone)await p.locator('[data-face=up]').tap();else await p.keyboard.press('ArrowUp');
   await p.locator('main[aria-busy=true]').waitFor({timeout:10000});assert.equal(await p.locator('#fieldNotice').isVisible(),false);
   await p.waitForTimeout(300);release();await ready();assert.equal((await raw()).scene,'foot');await measure('after-loading');assert.equal((await raw()).owned.length,3);
  }finally{release();await p.unroute('**/journey-cloudpass.webp*');}
  assert.deepEqual(errors,[]);console.log(mode+' native receipt/body/tell safety, readable crown gift, paused/rotated UI, real delayed-room loading and save preservation passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});console.error(errors,await raw());throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
