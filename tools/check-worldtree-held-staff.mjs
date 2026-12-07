import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {game,progress} from '../worldtree-journey.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-grip177/native';
const key='butter.elias-treasures.v1',faces=['down','left','right','up'];
const fixture=(face,moving)=>progress(game({v:1,scene:'hub',p:{x:12,y:moving?7:8},face,owned:['staff','bow','sword','rope','shroud','crown'],equipped:'bow',intro:3}));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),records=[];
try{
 for(const mode of (process.env.MODES||'keys,touch,reduced,moving,blocked,wrong-size').split(','))for(const face of (mode==='blocked'||mode==='wrong-size'?['down']:faces)){
  const failure=mode==='blocked'||mode==='wrong-size',touch=mode==='touch',seed=fixture(face,mode==='moving'),id=mode+'-'+face;
  const video=process.env.RECORD_VIDEO==='1'&&mode==='moving'&&face==='right';
  const ctx=await browser.newContext({viewport:touch?{width:412,height:785}:{width:960,height:640},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference',...(video?{recordVideo:{dir:out+'/video',size:{width:960,height:640}}}:{})});
  await ctx.addInitScript(({key,seed})=>{
   if(!sessionStorage.getItem('held-grip-fixture')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('held-grip-fixture','once');}
   window.gripTrace={samples:[],frames:{},legacy:0};
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
    const t=window.gripTrace;
    if(this.canvas.id==='field'){
     if(image instanceof HTMLImageElement&&image.src.includes('/held-staff177/atlas.png')){
      const item={frame:a[0]/128,row:a[1]/160,source:a.slice(0,4),destination:a.slice(4),alpha:this.globalAlpha};
      t.last=item;if(t.samples.length<6000)t.samples.push(item);
     }else if(image instanceof HTMLImageElement&&image.src.includes('butter-plush-64'))t.legacy++;
    }
    return draw.call(this,image,...a);
   };
  },{key,seed});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));let imageRequests=0;
  if(failure)await p.route('**/held-staff177/atlas.png',async route=>{
   imageRequests++;
   if(mode==='blocked')await route.abort();
   else await route.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aXioAAAAASUVORK5CYII=','base64')});
  });
  await p.route('**/worldtree-journey-art.js*',async route=>{
   const response=await route.fetch();let source=await response.text();source=source.replace('export function renderer(','function observedRenderer(');
   source+=`\nexport function renderer(canvas,art){const draw=observedRenderer(canvas,art);return(...args)=>{
    window.gripTrace.last=null;const view=draw(...args),s=args[0],t=window.gripTrace;t.clock=s.clock;
    const last=t.last;if(s.melee&&s.motion)t.movingAttackFrames=(t.movingAttackFrames||0)+1;
    if(last&&!t.frames[last.frame])t.frames[last.frame]={png:canvas.toDataURL(),clock:s.clock};return view;};}\n`;
   await route.fulfill({response,body:source});
  });
  const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});
  try{
   await p.goto(base+'worldtree.html?v=grip177');await ready();
   if(!failure)await p.waitForFunction(()=>gripTrace.samples.length>0);else await p.waitForTimeout(150);
   const hold=async(name,ms)=>{
    if(touch){
     const locator=name==='attack'?p.locator('#thumbAttack'):p.locator('.pad [data-face="'+name+'"]'),r=await locator.boundingBox(),cdp=await ctx.newCDPSession(p);
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});
     await p.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    }else{
     const code=name==='attack'?'KeyZ':'Arrow'+name[0].toUpperCase()+name.slice(1);await p.keyboard.down(code);
     if(mode==='moving'&&name!=='attack'){
      await p.waitForTimeout(100);await p.keyboard.down('KeyZ');await p.waitForTimeout(ms-100);await p.keyboard.up('KeyZ');
     }else await p.waitForTimeout(ms);
     await p.keyboard.up(code);
    }
   };
   await hold(face,380);await p.waitForTimeout(220);
   const walked=await raw();assert.notDeepEqual(walked.p,seed.p);assert.equal(walked.scene,'hub');
   await hold('attack',970);await p.waitForTimeout(350);
   const afterAttack=await raw();assert.deepEqual(afterAttack,walked,'cosmetic staff attacks never change the whole empty-room save or selected bow');
   if(touch)await p.locator('#journal').tap();else await p.keyboard.press('Enter');await p.locator('#book').waitFor();
   const beforePause=await p.evaluate(()=>({clock:gripTrace.clock,png:document.getElementById('field').toDataURL()}));
   await p.waitForTimeout(350);assert.deepEqual(await p.evaluate(()=>({clock:gripTrace.clock,png:document.getElementById('field').toDataURL()})),beforePause,'START freezes actual source animation and clocks');
   const observed=await p.evaluate(()=>gripTrace),frames=[...new Set(observed.samples.map(s=>s.frame))].sort(),rows=[...new Set(observed.samples.map(s=>s.row))];
   if(failure){assert.equal(observed.samples.length,0);assert.ok(observed.legacy>0);assert.equal(imageRequests,1,'optional art failure has one bounded attempt; gameplay remains live');}
   else{
    if(mode==='moving'){
     assert.ok([5,6,7].every(frame=>frames.includes(frame)));assert.ok(observed.movingAttackFrames>=3,'whole-body attack really rendered during actual travel');
    }else assert.deepEqual(frames,[0,1,2,3,4,5,6,7],id+' actual idle/walk/wind/contact/follow frames');
    assert.deepEqual(rows,[faces.indexOf(face)]);
    const expectedScale=46/74;
    for(const s of observed.samples){assert.equal(s.source[2],128);assert.equal(s.source[3],160);assert.ok(Math.abs(s.destination[2]/128-expectedScale)<1e-9);assert.ok(Math.abs(s.destination[3]/160-expectedScale)<1e-9);}
    for(const [frame,image] of Object.entries(observed.frames)){await writeFile(out+'/'+id+'-'+frame+'-field.png',Buffer.from(image.png.split(',')[1],'base64'));delete image.png;}
   }
   await p.screenshot({path:out+'/'+id+'.png'});
   await p.reload();await ready();await p.locator('#journal').click();await p.locator('#book').waitFor();assert.deepEqual(await raw(),afterAttack,'whole save survives normal reload');assert.deepEqual(errors,[]);
   const result={id,kind:'authored empty-room native-input fixture; not earned campaign or blind human play',onceSeeded:true,liveGameplayWrites:false,frames,rows,movingAttackFrames:observed.movingAttackFrames??0,walked,afterAttack,pause:true,wholeReload:true,optionalImageRequests:imageRequests,legacyDraws:observed.legacy,errors};
   records.push(result);await writeFile(out+'/'+id+'.json',JSON.stringify(result,null,2));console.log(id+': '+(failure?'optional failure/legacy fallback':frames.join('/'))+'; actual walk, attack, START and whole reload passed');
  }catch(error){await p.screenshot({path:out+'/'+id+'-failure.png'}).catch(()=>{});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(error),trace:await p.evaluate(()=>gripTrace),errors},null,2));throw error;}
  finally{const file=video?await p.video().path():null;await ctx.close();if(file)await writeFile(out+'/movement-video.json',JSON.stringify({file,kind:'native moving-attack authored empty-room fixture'},null,2));}
 }
}finally{await browser.close();}
await writeFile(out+'/summary.json',JSON.stringify({cases:records.length,source:'authored fixtures; one initial whole save each; no live state writes',records},null,2));
