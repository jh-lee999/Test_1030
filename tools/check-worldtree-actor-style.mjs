import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const residents=process.env.RESIDENTS_ONLY==='1';
const seeds=JSON.parse(await readFile(new URL(residents?'../docs/worldtree-focus187-earned.json':'../docs/worldtree-actors183-earned.json',import.meta.url),'utf8'));
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-actors183/native',base=process.env.BASE||'http://127.0.0.1:4178/',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
const quality=process.env.QUALITY_AUDIT||'';
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const [mode,width,height,touch,quiet]of [['keys',960,640,false,false],['small',360,640,true,false],['quiet',568,320,true,true]]){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(mode))continue;
 for(const which of residents?['gabia','queen']:['hub','gallery']){
  const seed=seeds[which].save,ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:Number(process.env.DPR||1),hasTouch:touch,isMobile:touch,reducedMotion:quiet?'reduce':'no-preference',...(process.env.RECORD_VIDEO==='1'&&mode==='keys'?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})}),p=await ctx.newPage(),errors=[],stages=[];p.on('pageerror',e=>errors.push(e.message));
  await ctx.addInitScript(({key,seed})=>{
   if(!sessionStorage.getItem('whole-earned-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('whole-earned-once','yes');}
   const w=window.actorWatch={frames:[],live:null},draw=CanvasRenderingContext2D.prototype.drawImage,boxes=new Map();
   const role=src=>/twohand182\/atlas|native187\/(butter|sword)\.png/.test(src)?'hero':/journey-npcs|journey-erpin-home|native187\/npcs\.(png|webp)/.test(src)?'npc':/journey-patrols/.test(src)?'patrol':/small-foes|journey-mountain-foes/.test(src)?'creature':null;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
    if(image instanceof HTMLImageElement&&a.length===8&&role(image.src)){
     if(this.canvas.id!=='field')this.canvas.actorMask={source:image.src,rect:a.slice(0,4)};
     else if(w.frame){
      const k=image.src+'|'+a.slice(0,4);let box=boxes.get(k);
      if(!box){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const g=cv.getContext('2d',{willReadFrequently:true});draw.call(g,image,...a.slice(0,4),0,0,cv.width,cv.height);const d=g.getImageData(0,0,cv.width,cv.height).data;box={left:cv.width,top:cv.height,right:0,bottom:0};for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>=64){box.left=Math.min(box.left,x);box.top=Math.min(box.top,y);box.right=Math.max(box.right,x+1);box.bottom=Math.max(box.bottom,y+1);}boxes.set(k,box);}
      const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,points=[[box.left,box.top],[box.left,box.bottom],[box.right,box.top],[box.right,box.bottom]].map(([x,y])=>{const xx=a[4]+x/a[2]*a[6],yy=a[5]+y/a[3]*a[7];return {x:(m.a*xx+m.c*yy+m.e)/d,y:(m.b*xx+m.d*yy+m.f)/d};});
      w.frame.actors.push({role:role(image.src),source:image.src.split('/assets/')[1],clip:a.slice(0,4),size:a.slice(6),smooth:this.imageSmoothingEnabled,rect:{left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}});
     }
    }else if(this.canvas.id==='field'&&image instanceof HTMLCanvasElement&&image.actorMask&&w.frame){w.frame.ink.push({source:image.actorMask.source,rect:image.actorMask.rect,dest:a,alpha:this.globalAlpha});}
    return draw.call(this,image,...a);
   };
  },{key,seed});
  await p.route('**/worldtree-journey-art.js*',async route=>{
   const r=await route.fetch();let source=await r.text();source=source.replace('export function renderer(','function observedRenderer(');
   source+=`\nexport function renderer(...args){const paint=observedRenderer(...args);return(s,...rest)=>{const w=window.actorWatch,f=w.frame={clock:s.clock,scene:s.scene,p:{...s.p},actors:[],ink:[]};const result=paint(s,...rest);f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#bossStatus,#inspect')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return {id:e.id||e.className,left:r.left,top:r.top,right:r.right,bottom:r.bottom};}).filter(r=>r.right>r.left&&r.bottom>r.top);w.live=f;if(w.frames.length<5000)w.frames.push(f);return result;};}\n`;
   await route.fulfill({response:r,body:source});
  });
  const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),tap=async s=>touch?p.locator(s).tap():p.locator(s).click();
  async function step(face){const start=await raw();if(touch)await tap('[data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForFunction(({key,start})=>{const s=JSON.parse(localStorage.getItem(key));return s.scene!==start.scene||s.p.x!==start.p.x||s.p.y!==start.p.y;},{key,start},{timeout:5000});await ready();}
  const travel=async route=>{for(const d of route)await step({U:'up',R:'right',D:'down',L:'left'}[d]);};
  async function snap(name){const save=await raw();await p.screenshot({path:out+'/'+mode+'-'+which+'-'+name+'.png'});stages.push({name,save});}
  async function review(){await tap('#journal');const save=await raw(),clock=await p.evaluate(()=>actorWatch.live.clock);await p.waitForTimeout(300);assert.deepEqual(await raw(),save);assert.equal(await p.evaluate(()=>actorWatch.live.clock),clock);await tap('#closeBook');}
  async function dash(to){if(touch)await tap('#thumbDash');else await p.keyboard.press('KeyV');await p.waitForFunction(({key,to})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===to.x&&s.p.y===to.y;},{key,to},{timeout:5000});await p.waitForTimeout(60);}
  const phase=text=>p.waitForFunction(text=>(document.getElementById('bossStatus').getAttribute('aria-valuetext')||'').includes(text),text,{timeout:12000});
  async function hit(){const hp=Number(await p.locator('#bossStatus').getAttribute('aria-valuenow'));let cdp;
   if(touch){cdp=await ctx.newCDPSession(p);const r=await p.locator('#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:183}]});}else await p.keyboard.down('KeyZ');
   try{await p.waitForFunction(hp=>{const e=document.getElementById('bossStatus');return hp===2?e.hidden:Number(e.getAttribute('aria-valuenow'))===hp-2;},hp,{timeout:5000});}finally{if(touch){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}else await p.keyboard.up('KeyZ');}
  }
  try{
   await p.goto(base+'worldtree.html?v='+(process.env.VERSION||(before?'action182':'actors183'))+'&book=notes');await ready();assert.deepEqual(await raw(),seed);await tap('#closeBook');
   if(residents){
    await p.waitForTimeout(1800);await snap('nearby');await tap('#inspect');await p.waitForTimeout(350);await snap('dialogue');await review();
   }else if(which==='hub'){
    await travel('RRRRRRRRRRUUU');assert.deepEqual((await raw()).p,{x:12,y:5});await p.waitForTimeout(850);await snap('erpin');await review();
    await travel('DDLLLLU');await step('up');await step('up');assert.equal((await raw()).scene,'bakery');await travel('UUUUUL');await p.waitForTimeout(850);await snap('eshur');await review();
   }else{
    await p.waitForTimeout(220);await snap('larger-stone');await travel('URRRRR');assert.equal((await raw()).scene,'serviceHall');await snap('hall-entry');await travel('UURRRR');
    await phase('조준 고정');await travel('R');await dash({x:13,y:10});await travel('UU');await hit();await snap('counter-1');
    for(let cycle=2;cycle<=5;cycle++){
     await phase('조준 고정');await travel('L');await dash({x:9,y:8});await phase('방열');await travel('R');await dash({x:14,y:8});await travel('L');await hit();
    }
    assert.ok((await raw()).cleared.includes('foundry-sentry'));assert.equal((await raw()).hp,6);await travel('UL');await snap('won');
   }
   const frames=await p.evaluate(()=>actorWatch.frames),heroes=frames.flatMap(f=>f.actors.filter(a=>a.role==='hero')),npcs=frames.flatMap(f=>f.actors.filter(a=>a.role==='npc')),foes=frames.flatMap(f=>f.actors.filter(a=>['patrol','creature'].includes(a.role)));
   assert.ok(heroes.length);assert.ok(heroes.every(h=>h.smooth===(quality==='after'||before)));if(npcs.length)assert.ok(npcs.every(n=>n.smooth===(quality==='after'&&n.source.includes('native187/npcs.'))));
   if(!before&&!quiet){assert.ok(frames.some(f=>f.ink.length));if(which==='hub'||residents)assert.ok(frames.some(f=>f.ink.some(i=>/journey-(npcs|erpin-home)|native187\/npcs/.test(i.source))));}else assert.ok(frames.every(f=>f.ink.length===0));
   const sizes=[...new Set(foes.map(f=>f.size[0]))];if(which==='gallery')assert.ok(sizes.includes(before?51:61));
   if(residents)assert.ok(npcs.length,'the actual resident is present beside Butter');
   const issues=[];for(const [i,f]of frames.entries()){
    if(!residents&&(f.scene!=='serviceHall'||Math.hypot(f.p.x-12,f.p.y-7)>7.5))continue;
    for(const a of f.actors.filter(a=>a.role==='hero'||a.role===(residents?'npc':'patrol'))){
     const r=a.rect,clip=r.left<-.3||r.right>width+.3||r.top<-.3||r.bottom>height+.3;
     const controls=f.controls.filter(c=>r.left<c.right-.3&&r.right>c.left+.3&&r.top<c.bottom-.3&&r.bottom>c.top+.3);
     if(clip||controls.length)issues.push({frame:i,role:a.role,clip,controls:controls.map(c=>c.id)});
    }
   }assert.deepEqual(issues,[],'the actual hero and enlarged hull clear the viewport and controls during the five counters');
   const final=await raw();await tap('#journal');const cache=before?null:await p.evaluate(async version=>{const m=await import('./worldtree-actor-ink.js?v='+version);return m.actorInkCacheInfo();},process.env.INK_VERSION||'actors183');
   if(cache)assert.ok(cache.bytes<=cache.budget&&cache.entries<=cache.limit);
   const objects=quality==='after'?await p.evaluate(async()=>{const m=await import('./worldtree-object-ink.js?v=focus187');return m.objectInkCacheInfo();}):null;if(objects)assert.ok(objects.bytes<=objects.budget&&objects.entries<=objects.limit);
   await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
   const report={mode,which,before,dpr:Number(process.env.DPR||1),source:seeds[which].source,stages,final,errors,frames:frames.length,heroSampling:[...new Set(heroes.map(h=>h.smooth))],npcSampling:[...new Set(npcs.map(h=>h.smooth))],monsterSizes:sizes,inkDraws:frames.reduce((n,f)=>n+f.ink.length,0),cache,objects,issues};
   await writeFile(out+'/'+mode+'-'+which+'.json',JSON.stringify(report,null,2));await writeFile(out+'/'+mode+'-'+which+'-trace.json',JSON.stringify(frames));results.push(report);console.log(mode+' '+which+' passed');
  }catch(error){await snap('failure').catch(()=>{});await writeFile(out+'/'+mode+'-'+which+'-failure.json',JSON.stringify({stages,errors,live:await p.evaluate(()=>actorWatch.live).catch(()=>null)},null,2));throw error;}finally{await ctx.close();}
 }
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
