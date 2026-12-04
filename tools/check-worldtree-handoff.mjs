import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';

// One whole earned pre-shroud save, native controls and read-only source-alpha
// /Canvas/DOM observations. No actor, acquisition event or clock injection.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole earned hemmed-loom checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),key='butter.elias-treasures.v1';
assert.equal(earned.scene,'loomhouse');assert.ok(earned.veil.hemmed);assert.deepEqual(earned.owned,['staff','bow','sword','rope']);assert.deepEqual(earned.p,{x:17,y:8});
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-handoff106/native';await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,lowkeys,small,reduced').split(',')){
 const phone=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('handoff106-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('handoff106-seeded','yes');}
  const draw=CanvasRenderingContext2D.prototype.drawImage,cache=new Map();window.exchangeAudit={start:Infinity,frames:[],peak:null};
  CanvasRenderingContext2D.prototype.drawImage=function(src,...a){
   const result=draw.call(this,src,...a),audit=window.exchangeAudit,age=performance.now()-audit.start;
   if(this.canvas.id!=='field'||!(src instanceof HTMLImageElement)||!src.src.includes('/treasures.png')||a.length!==8||Math.floor(a[0]/64)!==4||age<650||age>1750)return result;
   const id=a.slice(0,4).join('/');let dots=cache.get(id);
   if(!dots){
    const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const ink=cv.getContext('2d');ink.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);const data=ink.getImageData(0,0,cv.width,cv.height).data;dots=[];
    for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>32)dots.push([(x+.5)/cv.width,(y+.5)/cv.height]);cache.set(id,dots);
   }
   const m=this.getTransform(),field=this.canvas,rect=field.getBoundingClientRect(),rx=rect.width/field.width,ry=rect.height/field.height;
   const points=dots.map(([u,v])=>{const x=a[4]+a[6]*u,y=a[5]+a[7]*v;return {x:(m.a*x+m.c*y+m.e)*rx+rect.x,y:(m.b*x+m.d*y+m.f)*ry+rect.y};});
   // Run after the whole frame and its DOM placement, not during a partial draw.
   queueMicrotask(()=>{
    const el=document.getElementById('speech'),r=el.getBoundingClientRect(),style=getComputedStyle(el),visible=!el.hidden&&style.visibility!=='hidden'&&style.display!=='none';
    const inside=(q,pad=0)=>q.x>r.x+pad&&q.x<r.right-pad&&q.y>r.y+pad&&q.y<r.bottom-pad;
    const covered=visible?points.filter(q=>inside(q,6)).length:0,bounds=visible?points.filter(q=>inside(q)).length:0;
    const frame={age,covered,bounds,total:points.length,visible,side:el.dataset.side,speech:{x:r.x,y:r.y,w:r.width,h:r.height,font:style.fontSize},text:el.querySelector('[data-line]').textContent};audit.frames.push(frame);
    if(!audit.peak||covered>audit.peak.covered)audit.peak=frame;
   });return result;
  };
 },{key,earned});
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),click=l=>phone?l.tap():l.click();
 async function direction(face,solid=false){const old=await raw(),dx=face==='right'?1:0;
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('ArrowRight');
  await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x:old.p.x+(solid?0:dx),y:old.p.y},{timeout:4000});await p.waitForTimeout(80);
 }
 try{
  await p.goto(base+'worldtree.html?v=handoff106');await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  const originalFont=await p.locator('#speech').evaluate(el=>getComputedStyle(el).fontSize);
  await direction('right');await direction('right',true);await p.evaluate(()=>{window.exchangeAudit.start=performance.now();});
  if(phone)await click(p.locator('#inspect'));else await p.keyboard.press('KeyE');
  await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).owned.includes('shroud'),key,{timeout:3000});
  await p.waitForFunction(()=>window.exchangeAudit.frames.length>=5,null,{timeout:5000});await p.screenshot({path:out+'/'+mode+'-exchange.png'});
  await p.waitForTimeout(1000);const audit=await p.evaluate(()=>window.exchangeAudit);assert.ok(audit.frames.length>=10);
  if(process.env.BEFORE)assert.ok(audit.peak.covered>0,'105 source pixels are actually hidden by the dialogue');
  else{assert.equal(audit.peak.covered,0,'the source-opaque treasure stays clear of dialogue');assert.ok(audit.frames.every(f=>!f.visible),'the acquisition is shown before its NPC dialogue');}
  assert.ok(audit.frames.every(f=>f.speech.font===originalFont),'retain this viewport’s existing dialogue font size');
  await p.waitForTimeout(900);
  if(!process.env.BEFORE){
   const voiced=await p.locator('#speech').evaluate(el=>{const r=el.getBoundingClientRect(),area=r.width*r.height,style=getComputedStyle(el);return {visible:!el.hidden&&style.visibility!=='hidden'&&area>0,font:style.fontSize,text:el.querySelector('[data-line]').textContent,overlaps:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].map(o=>{const b=o.getBoundingClientRect();return {id:o.id||o.className,area:Math.max(0,Math.min(r.right,b.right)-Math.max(r.left,b.left))*Math.max(0,Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top))};})};});
   assert.ok(voiced.visible,'the complete original NPC line appears after the exchange');assert.equal(voiced.font,originalFont);assert.equal(voiced.text,audit.frames[0].text);assert.ok(voiced.overlaps.every(o=>o.area===0),'dialogue clears every actual control');
   await p.screenshot({path:out+'/'+mode+'-dialogue.png'});await p.waitForTimeout(2300);assert.equal(await p.locator('#speech').isVisible(),true,'its original reading time remains after the old world toast would expire');audit.voice=voiced;
  }
  await click(p.locator('#journal'));const saved=await raw();assert.deepEqual(saved.owned,[...earned.owned,'shroud']);assert.deepEqual(saved.purse,earned.purse);assert.equal(saved.hp,earned.hp);assert.deepEqual(saved.relief,earned.relief);assert.deepEqual(saved.seams,earned.seams);
  await p.reload();await ready();assert.deepEqual(await raw(),saved,'ordinary reload keeps the whole earned treasure/food/flask/thread result');assert.equal(await p.locator('#speech').isVisible(),false,'reload does not replay a transient gift line');assert.deepEqual(errors,[]);
  await writeFile(out+'/'+mode+'-earned.json',JSON.stringify(saved,null,2));await writeFile(out+'/'+mode+'-audit.json',JSON.stringify({audit,errors,saved},null,2));
  console.log(mode+' real shroud exchange; peak hidden source pixels '+audit.peak.covered+'/'+audit.peak.total+'; whole reload passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-failure.png'});await writeFile(out+'/'+mode+'-failure.json',JSON.stringify({save:await raw(),audit:await p.evaluate(()=>window.exchangeAudit),errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
