import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';

// Source-aware native inputs; one complete earned save at each private-context
// startup, never rewritten on reload. Canvas/Audio observations are read-only.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_DIR,'Pass complete earned metal-earned.json and town-earned.json');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-staff-scenery/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE;
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(','))for(const room of(process.env.ROOMS||'metal,town').split(',')){
 const earned=JSON.parse(await readFile(process.env.CHECKPOINT_DIR+'/'+room+'-earned.json','utf8')),touch=!['keys','lowkeys'].includes(mode),context=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),page=await context.newPage(),errors=[],reviews=[];page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('knock109-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('knock109-seeded','yes');}
  const P=CanvasRenderingContext2D.prototype,draw=P.drawImage,fill=P.fillRect,cache=new Map();window.staffPaint={active:false,frames:[],frame:null,tones:[],peak:null,pending:false};
  const point=(ctx,x,y)=>{const m=ctx.getTransform(),r=ctx.canvas.getBoundingClientRect(),d=ctx.canvas.width/r.width;return {x:(m.a*x+m.c*y+m.e)/d+r.left,y:(m.b*x+m.d*y+m.f)/d+r.top};};
  const capture=ctx=>{const s=window.staffPaint;if(s.peak||s.pending)return;s.pending=true;queueMicrotask(()=>{s.peak=ctx.canvas.toDataURL('image/png');s.pending=false;});};
  P.drawImage=function(src,...a){const result=draw.call(this,src,...a),s=window.staffPaint;if(this.canvas.id!=='field'||!s.active)return result;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){s.frame={at:performance.now()-s.start,staff:[],effects:[],hero:null};s.frames.push(s.frame);}
   const f=s.frame;if(!f)return result;
   if(src instanceof HTMLImageElement&&src.src.includes('butter-plush-64')&&a.length===8){const id=src.src+'/'+a.slice(0,4).join('/');let data=cache.get(id);
    if(!data){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const ink=cv.getContext('2d',{willReadFrequently:true});ink.drawImage(src,...a.slice(0,4),0,0,cv.width,cv.height);data=ink.getImageData(0,0,cv.width,cv.height).data;cache.set(id,data);}
    const inverse=this.getTransform().inverse();f.hero={dst:a.slice(4),width:a[2],height:a[3],data,inverse};
   }
   if(src instanceof HTMLCanvasElement&&src.width===30&&src.height===54){const m=this.getTransform(),angle=Math.atan2(m.b,m.a);f.staff.push(angle);
    if(!s.expect&&Math.abs(Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle)))<.55)capture(this);
   }return result;
  };
  P.fillRect=function(x,y,w,h){const result=fill.apply(this,arguments),s=window.staffPaint;
   if(this.canvas.id!=='field'||!s.active||!s.frame||!['#ffe6b0','#fff0b3','#bf9961','#ccae80','#a58865','#9b9e88','#ddcfac'].includes(this.fillStyle)||!new Error().stack.includes('at slingImpact'))return result;
   const f=s.frame,central=this.fillStyle==='#ffe6b0'&&w===2&&h===6,q=point(this,x+w/2,y+h/2),m=this.getTransform(),raw={x:m.a*(x+w/2)+m.c*(y+h/2)+m.e,y:m.b*(x+w/2)+m.d*(y+h/2)+m.f};let heroOpaque=false;
   if(central&&f.hero){const hero=f.hero,p=new DOMPoint(raw.x,raw.y).matrixTransform(hero.inverse),[dx,dy,dw,dh]=hero.dst,ix=Math.floor((p.x-dx)/dw*hero.width),iy=Math.floor((p.y-dy)/dh*hero.height);heroOpaque=ix>=0&&iy>=0&&ix<hero.width&&iy<hero.height&&hero.data[(iy*hero.width+ix)*4+3]>=64;}
   f.effects.push({x:q.x,y:q.y,color:this.fillStyle,central,heroOpaque});if(central&&s.expect)capture(this);return result;
  };
  const original=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){const s=window.staffPaint;if(s.active&&new Error().stack.includes('at slingSound'))s.tones.push({at:performance.now()-s.start,frequency:this.frequency.value});return original.apply(this,a);};
 },{key,earned});
 const raw=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>page.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click();
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await page.locator('[data-face='+face+']').tap();else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await page.waitForFunction(({key,from,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene!==from||s.p.x===x&&s.p.y===y;},{key,from:old.scene,x:old.p.x+(solid?0:dx),y:old.p.y+(solid?0:dy)},{timeout:3000});await page.waitForTimeout(solid?180:55);
 }
 async function go(x,y){const s=game(await raw()),m=SCENES[s.scene],q=[[s.p,[]]],seen=new Set([s.p.x+','+s.p.y]);let path;
  for(const [at,route]of q){if(at.x===x&&at.y===y){path=route;break;}for(const [f,[dx,dy]]of Object.entries(dirs)){const p={x:at.x+dx,y:at.y+dy},id=p.x+','+p.y;if(seen.has(id)||blocked(s,p)||m.exits.some(e=>e.x===p.x&&e.y===p.y))continue;seen.add(id);q.push([p,[...route,f]]);}}
  assert.ok(path);for(const face of path)await step(face);
 }
 async function strike(name,p,face,surface,moving=false){
  await go(...p);if(moving)await page.waitForTimeout(200);else if(surface||name==='person'||name==='grass')await step(face,true);else{if(touch)await page.locator('[data-face='+face+']').tap();else await page.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await page.waitForTimeout(200);}
  const saved=await raw(),[dx,dy]=dirs[face],expect=!!surface&&!before;
  await page.evaluate(({expect,angle})=>Object.assign(window.staffPaint,{active:true,start:performance.now(),frames:[],tones:[],peak:null,pending:false,expect,angle}),{expect,angle:Math.atan2(dy,dx)+Math.PI/2});
  if(moving&&touch){
   const session=await context.newCDPSession(page),pad=await page.locator('[data-face=up]').boundingBox(),z=await page.locator('#thumbAttack').boundingBox(),finger={id:1,x:pad.x+pad.width/2,y:pad.y+pad.height/2};
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,{id:2,x:z.x+z.width/2,y:z.y+z.height/2}]});
   await page.waitForTimeout(100);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await session.detach();
  }else{
   if(moving)await page.keyboard.down('ArrowUp');
   if(touch)await page.locator('#thumbAttack').tap();else await page.keyboard.press('KeyZ');
   if(moving){await page.waitForTimeout(100);await page.keyboard.up('ArrowUp');}
  }
  await page.waitForTimeout(320);
  const report=await page.evaluate(()=>{const s=window.staffPaint;s.active=false;return {frames:s.frames.map(({hero,...f})=>f),tones:s.tones,peak:s.peak,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};})};});
  const effects=report.frames.flatMap(f=>f.effects),centers=effects.filter(e=>e.central),poses=report.frames.flatMap(f=>f.staff);assert.ok(poses.length>=3,name+' actual swing frames');assert.ok(new Set(poses.map(a=>Math.round(a*100))).size>=3,name+' moving staff');
  if(expect){assert.ok(centers.length,name+' actual material flash');assert.equal(centers.some(e=>e.heroOpaque),false,name+' contact stays off Butter’s opaque source');assert.equal(centers.some(e=>report.controls.some(r=>e.x>=r.left&&e.x<=r.right&&e.y>=r.top&&e.y<=r.bottom)),false,name+' contact stays outside controls');assert.ok(report.tones.length,name+' actual material sound scheduled');}
  else{assert.equal(effects.length,0,name+' silent scenery');assert.equal(report.tones.length,0,name+' no material sound');}
  assert.deepEqual(await raw(),moving?{...saved,p:{x:p[0],y:p[1]-1},face}:saved,name+' exact whole saved state after primary attack');
  assert.ok(report.peak,name+' actual native frame captured');await writeFile(out+'/'+mode+'-'+name+'.png',Buffer.from(report.peak.split(',')[1],'base64'));delete report.peak;
  reviews.push({name,surface,frames:report.frames,tones:report.tones,controls:report.controls,wholeSaveEqual:true});
 }
 try{await page.goto(base+'worldtree.html?v=swing110');await ready();await page.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  if(room==='metal'){
   for(const [p,face]of [[[6,7],'up'],[[5,6],'right'],[[6,5],'down'],[[7,6],'left']])await strike('metal-'+face,p,face,'metal');
  }else{
   for(const [p,face]of [[[10,7],'up'],[[9,6],'right'],[[10,5],'down'],[[11,6],'left']])await strike('wood-'+face,p,face,'wood');
   await strike('moving',[10,8],'up','wood',true);
   await strike('grass',[16,6],'up',null);await strike('empty',[10,9],'right',null);
   await go(8,6);await step('up');await ready();assert.equal((await raw()).scene,'bakery');await strike('stone',[9,5],'left','stone');await strike('person',[10,7],'up',null);
  }
  const saved=await raw();await activate(page.locator('#journal'));const still=await page.locator('#field').evaluate(c=>c.toDataURL());await page.waitForTimeout(200);assert.equal(await page.locator('#field').evaluate(c=>c.toDataURL()),still);await page.reload();await ready();assert.deepEqual(await raw(),saved);assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-'+room+'-audit.json',JSON.stringify({reviews,errors},null,2));await writeFile(out+'/'+mode+'-'+room+'-earned.json',JSON.stringify(saved,null,2));console.log(mode+' '+room+': '+reviews.length+' native swings; '+(before?'original no taps':'actual contact/alpha/audio')+', whole save/pause/reload passed');
 }catch(e){await page.screenshot({path:out+'/'+mode+'-'+room+'-failure.png'});await writeFile(out+'/'+mode+'-'+room+'-failure.json',JSON.stringify({save:await raw(),reviews,errors,trace:await page.evaluate(()=>({frames:window.staffPaint.frames.map(({hero,...f})=>f),tones:window.staffPaint.tones}))},null,2));throw e;}finally{await context.close();}
}}finally{await browser.close();}
