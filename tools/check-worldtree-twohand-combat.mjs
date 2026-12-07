import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-action182/combat',before=process.env.BEFORE==='1',key='butter.elias-treasures.v1';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
const records=[];
try{
  const seed=JSON.parse(await readFile(new URL('../docs/worldtree-impact181-earned.json',import.meta.url),'utf8'));assert.equal(seed.scene,'switchyard');assert.deepEqual(seed.p,{x:12,y:7});assert.equal(seed.hp,4);assert.equal(seed.trails.contacts,1);assert.ok(!seed.cleared.includes('inspection-drone'));
  for(const [mode,width,height,touch]of [['keys',960,640,false],['small',360,640,true],['quiet',568,320,true]])for(const approach of ['above','below']){
   const id=mode+'-'+approach;if(process.env.ONLY_CASES&&!process.env.ONLY_CASES.split(',').includes(id))continue;
   const video=process.env.RECORD_VIDEO==='1'&&id==='keys-above',ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:mode==='quiet'?'reduce':'no-preference',...(video?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await ctx.addInitScript(({key,seed})=>{
    if(!sessionStorage.getItem('impact-earned-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('impact-earned-once','yes');}
    const w=window.droneTrace={samples:[],events:[],seen:{},live:null,active:null,captures:{},pending:null},proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,begin=proto.beginPath,move=proto.moveTo,line=proto.lineTo,fill=proto.fill,rect=proto.fillRect,cache=new Map();let path=[],body=null,grey=[];
    const point=(c,x,y)=>{const m=c.getTransform();return{x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f};};
    function sample(c,at){
     if(!body||!w.active)return;const tag=w.active.type+':'+w.active.t;if(w.seen[tag])return;w.seen[tag]=true;
     const m=body.m,det=m.a*m.d-m.b*m.c,x=at.x-m.e,y=at.y-m.f,lx=(m.d*x-m.c*y)/det,ly=(-m.b*x+m.a*y)/det;
     const sx=Math.floor((lx-body.dx)/body.dw*body.sw),sy=Math.floor((ly-body.dy)/body.dh*body.sh),alpha=sx>=0&&sx<body.sw&&sy>=0&&sy<body.sh?body.pixels[(sy*body.sw+sx)*4+3]:0;
     const result={type:w.active.type,t:w.active.t,age:w.active.age,point:at,sourcePixel:{x:sx,y:sy,alpha},source:{sx:body.sx,sy:body.sy,sw:body.sw,sh:body.sh},frame:{dx:body.dx,dy:body.dy,dw:body.dw,dh:body.dh},matrix:body.m};w.samples.push(result);if(!w.captures[w.active.type])w.pending=w.active.type;
    }
    proto.drawImage=function(src,...a){
     if(this.canvas.id==='field'){
      if(src instanceof HTMLImageElement&&src.src.includes('overhead186/effects.png')&&w.active?.type==='foeHit'&&a.length===8&&(a[1]===64||a[1]===128))sample(this,point(this,a[4]+a[6]/2,a[5]+a[7]/2));
      if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2)body=null;
      if(src instanceof HTMLImageElement&&src.src.includes('journey-patrols')&&a.length===8){
       const row=Math.round(a[1]/a[3]);if(row<4||row>=8){
        const tag=src.src+'/'+a.slice(0,4).join(',');let pixels=cache.get(tag);
        if(!pixels){const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const cc=cv.getContext('2d',{willReadFrequently:true});draw.call(cc,src,...a.slice(0,4),0,0,cv.width,cv.height);pixels=cc.getImageData(0,0,cv.width,cv.height).data;cache.set(tag,pixels);}
        const m=this.getTransform();body={sx:a[0],sy:a[1],sw:a[2],sh:a[3],dx:a[4],dy:a[5],dw:a[6],dh:a[7],pixels,m:{a:m.a,b:m.b,c:m.c,d:m.d,e:m.e,f:m.f}};
       }
      }
     }return draw.call(this,src,...a);
    };
    proto.beginPath=function(...a){if(this.canvas.id==='field')path=[];return begin.apply(this,a);};
    proto.moveTo=function(x,y){if(this.canvas.id==='field')path.push([x,y]);return move.call(this,x,y);};
    proto.lineTo=function(x,y){if(this.canvas.id==='field')path.push([x,y]);return line.call(this,x,y);};
    proto.fill=function(...a){
     if(this.canvas.id==='field'&&w.active?.type==='foeHit'&&w.active.age<.1&&this.fillStyle==='#fff1cb'&&path.length===16){const x=(Math.min(...path.map(p=>p[0]))+Math.max(...path.map(p=>p[0])))/2,y=(Math.min(...path.map(p=>p[1]))+Math.max(...path.map(p=>p[1])))/2;sample(this,point(this,x,y));}
     return fill.apply(this,a);
    };
    proto.fillRect=function(x,y,a,b){
     if(this.canvas.id==='field'&&w.active?.type==='recoverContact'&&this.fillStyle==='#696672'){
      const tag=w.active.type+':'+w.active.t;if(grey[0]?.tag!==tag)grey=[];grey.push({tag,p:point(this,x+1,y+1)});if(grey.length===2)sample(this,{x:(grey[0].p.x+grey[1].p.x)/2,y:(grey[0].p.y+grey[1].p.y)/2});
     }return rect.call(this,x,y,a,b);
    };
   },{key,seed});
   await p.route('**/worldtree-journey.js*',async route=>{
    const response=await route.fetch();let source=await response.text();source=source.replace('export function tick(','function observed_tick(');
    source+='\nexport function tick(...a){const r=observed_tick(...a),s=a[0],w=window.droneTrace,e=s.foes.find(e=>e.id===\'inspection-drone\');w.live={clock:s.clock,scene:s.scene,p:{...s.p},moving:!!s.motion,hp:s.hp,foe:e&&{hp:e.hp,phase:e.phase,locked:e.locked,at:{...e.p}},contacts:s.trails.contacts};for(const e of s.events){const tag=e.type+\':\'+e.t+\':\'+(e.id??\'\');if(!w.seen[\'event\'+tag]){w.seen[\'event\'+tag]=true;w.events.push(structuredClone(e));}}return r;}\n';await route.fulfill({response,body:source});
   });
   await p.route('**/worldtree-impact-art.js*',async route=>{
    const response=await route.fetch();let source=await response.text();source=source.replace('export function foeImpact(','function observed_impact(');
    source+='\nexport function foeImpact(...a){const w=window.droneTrace,e=a[1],prior=w.active;w.active=e.id===\'inspection-drone\'?{...e,age:a[2]}:null;try{return observed_impact(...a);}finally{w.active=prior;}}\n';await route.fulfill({response,body:source});
   });
   await p.route('**/worldtree-journey-art.js*',async route=>{
    const response=await route.fetch();let source=await response.text();source=source.replace('export function renderer(','function observed_renderer(');
    source+=`\nexport function renderer(...a){const draw=observed_renderer(...a),canvas=a[0];return(...b)=>{const s=b[0],r=draw(...b),w=window.droneTrace;if(s.finisher){const stage=s.finisher.struck?'finishImpact':'finishWind';if(!w.captures[stage])w.captures[stage]=canvas.toDataURL().split(',')[1];}if(w.pending){w.captures[w.pending]=canvas.toDataURL().split(',')[1];w.pending=null;}return r;};}\n`;await route.fulfill({response,body:source});
   });
   const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),tap=async selector=>{if(touch)await p.locator(selector).tap();else await p.locator(selector).click();};
   const cdp=touch?await ctx.newCDPSession(p):null;
   async function step(face,x,y){if(touch)await tap('[data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForFunction(({key,x,y})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===x&&s.p.y===y;},{key,x,y},{timeout:4000});await p.waitForTimeout(190);}
   async function melee(){
    const sword=process.env.COMBAT_WEAPON==='sword',code=sword?'KeyX':'KeyZ';
    if(touch){const b=await p.locator(sword?'#thumbUse':'#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});}
    else await p.keyboard.down(code);
    try{await p.waitForFunction(()=>droneTrace.live.foe?.hp===1,null,{timeout:5500});}
    finally{if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up(code);}
    if(touch)await tap('#thumbDash');else await p.keyboard.press('KeyV');
    await p.waitForFunction(()=>droneTrace.events.some(e=>e.type==='foeDown'&&e.id==='inspection-drone'&&e.cause==='finisher'),null,{timeout:5000});
    await p.waitForTimeout(350);
   }
   async function pause(){if(!await p.locator('#book').evaluate(e=>e.open))await tap('#journal');await p.locator('#book').waitFor();}
   try{
    await p.goto(base+'worldtree.html?v='+(process.env.VERSION||(before?'impact181':'action182'))+'&book=notes');await ready();await p.locator('#book').waitFor();await tap('#closeBook');
    if(touch){await tap('#swap');await tap('#quickChoices button[data-relic=sword]');}else await p.keyboard.press('Digit3');
    assert.equal((await raw()).equipped,'sword');
    await p.waitForFunction(()=>droneTrace.live?.foe?.locked&&droneTrace.live.foe.phase==='wind',null,{timeout:7000});
    await step('right',13,7);
    if(approach==='above'){await step('down',13,8);}
    else{
     await step('right',14,7);for(let y=8;y<=10;y++)await step('down',14,y);
     await p.waitForFunction(()=>droneTrace.live.foe?.locked&&droneTrace.live.foe.phase==='wind',null,{timeout:7000});await step('left',13,10);
     const foeX=await p.evaluate(()=>droneTrace.live.foe.at.x),face=foeX===14?'right':'up';
     if(foeX===14)await step('up',13,9);
     if(touch)await tap('[data-face='+face+']');else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));await p.waitForTimeout(190);
    }
    await melee();assert.equal((await raw()).hp,seed.hp,'the normal route stays off the committed volley');
    const trace=await p.evaluate(()=>droneTrace),hits=trace.samples.filter(s=>s.type==='foeHit'),taps=trace.samples.filter(s=>s.type==='recoverContact');assert.ok(hits.length>0);assert.ok(trace.events.some(e=>e.type==='finishWind'));assert.ok(trace.events.some(e=>e.type==='finishImpact'&&e.down));assert.equal((await raw()).equipped,before?'bow':'sword');
    assert.ok(hits.every(s=>s.sourcePixel.alpha>=96),'the existing181 hull-aligned effect is retained');
    for(const [type,png]of Object.entries(trace.captures))await writeFile(out+'/'+id+'-'+type+'-field.png',Buffer.from(png,'base64'));
    const drop=(await raw()).purse.drops.find(([id])=>id==='inspection-drone')[1],pos=(await raw()).p;
    if(pos.x!==drop.x)await step(drop.x>pos.x?'right':'left',drop.x,pos.y);
    if(pos.y!==drop.y)await step(drop.y>pos.y?'down':'up',drop.x,drop.y);
    const paid=await raw();assert.ok(paid.purse.paid.includes('inspection-drone'));assert.equal(paid.purse.gold,seed.purse.gold+2);
    for(let x=drop.x-1;x>=11;x--)await step('left',x,9);await step('down',11,10);await step('down',11,11);await step('left',10,11);
    assert.match(await p.locator('#inspect').innerText(),/축전지 물리기/);if(touch)await tap('#inspect');else await p.keyboard.press('KeyE');await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).trails.contacts===3,key);
    await step('right',11,11);for(let y=10;y>=6;y--)await step('up',11,y);for(let x=12;x<=21;x++)await step('right',x,6);for(let y=5;y>=3;y--)await step('up',21,y);
    if(touch)await tap('[data-face=up]');else await p.keyboard.press('ArrowUp');await ready();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).scene==='freightCut',key);await pause();
    const final=await raw();assert.equal(final.hp,seed.hp);assert.equal(final.purse.gold,seed.purse.gold+2);assert.equal(final.trails.contacts,3);assert.deepEqual(final.owned,seed.owned);assert.deepEqual(final.relief,seed.relief);
    const clock=await p.evaluate(()=>droneTrace.live.clock);await p.waitForTimeout(300);assert.deepEqual(await raw(),final);assert.equal(await p.evaluate(()=>droneTrace.live.clock),clock);
    await p.reload();await ready();await pause();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
    for(const capture of Object.keys(trace.captures))delete trace.captures[capture];
    const result={id,before,weapon:process.env.COMBAT_WEAPON==='sword'?'sword':'staff',source:'one whole earned main425 save restored once; source-aware normal inputs with read-only observation, not blind human play',liveGameplayWrites:false,hits,taps,events:trace.events,final,wholeReload:true,errors};records.push(result);await writeFile(out+'/'+id+'.json',JSON.stringify(result,null,2));console.log(id+': '+hits.length+' actual body-aligned contacts, '+taps.length+' protected contacts, real two-handed slam/battery/bridge/pause/whole reload passed');
   }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),save:await raw(),trace:await p.evaluate(()=>droneTrace),errors},null,2));throw e;}
   finally{const file=video?await p.video().path():null;await ctx.close();if(file)await writeFile(out+'/video.json',JSON.stringify({file,source:'whole earned425 native replay'},null,2));}
  }
  await writeFile(out+'/summary.json',JSON.stringify({before,cases:records.length,wholeReloads:records.length,liveGameplayWrites:false,sourceAware:true,records:records.map(r=>({id:r.id,hits:r.hits.length,taps:r.taps.length,errors:r.errors}))},null,2));
}finally{await browser.close();}
