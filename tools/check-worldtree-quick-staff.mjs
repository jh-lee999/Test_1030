import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,progress} from '../worldtree-journey.js';
// Native input + read-only Canvas observation. The empty-room seed is a whole
// earned save; the encounter is explicitly a starting-position rule fixture.
// Neither is blind human play, a reference-game timing measurement or device FPS.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-combat101/native',key='butter.elias-treasures.v1',before=!!process.env.BEFORE,video=process.env.RECORD_VIDEO==='1';
assert.ok(process.env.CHECKPOINT_FILE,'Pass the whole actually earned hub checkpoint');
const earned=JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8'));assert.equal(earned.scene,'hub');assert.equal(earned.equipped,'bow');
const encounter=progress(game({v:1,scene:'highpass',p:{x:11,y:8},face:'left',owned:['staff','bow'],equipped:'bow'}));
await mkdir(out,{recursive:true});
function observe({key,seed}){
 if(!/^https?:$/.test(location.protocol))return;localStorage.setItem(key,JSON.stringify(seed));
 const trace=window.strikePaint={armed:false,frames:[],current:null},raf=requestAnimationFrame,proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,rect=proto.fillRect;
 window.requestAnimationFrame=function(callback){return raf.call(window,function(stamp){
  const measured=trace.armed&&callback.name==='loop';if(measured)trace.current={at:performance.now(),staff:[],foes:[],gauges:[]};
  try{return callback.call(this,stamp);}finally{if(measured){trace.frames.push(trace.current);trace.current=null;}}
 });};
 proto.drawImage=function(source,...a){
  const f=trace.current;if(f&&this.canvas.id==='field'){
   if(source instanceof HTMLCanvasElement&&source.width===30&&source.height===54){const m=this.getTransform();f.staff.push({angle:Math.atan2(m.b,m.a)});}
   if(source instanceof HTMLImageElement&&/journey-mountain-foes/.test(source.src)&&a.length===8&&a[1]/a[3]>=4&&a[1]/a[3]<8)f.foes.push({alpha:this.globalAlpha,pose:a[0]/a[2],x:a[4],y:a[5]});
  }return draw.call(this,source,...a);
 };
 proto.fillRect=function(x,y,w,h){
  const f=trace.current;if(f&&this.canvas.id==='field'){
   if(this.fillStyle==='#554b4c'&&w===22&&h===5)f.gauges.push({x,y,hp:0});
   const g=f.gauges.at(-1);if(g&&w===3&&h===2&&y===g.y+1&&['#ffe7b1','#e1a190'].includes(this.fillStyle))g.hp++;
  }return rect.call(this,x,y,w,h);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(','))for(const fight of [false,true]){
 const phone=mode==='touch',seed=fight?encounter:earned,name=mode+'-'+(fight?'encounter':'earned-hub'),ctx=await browser.newContext({viewport:phone?{width:412,height:785}:{width:960,height:640},isMobile:phone,hasTouch:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference',ignoreHTTPSErrors:true,...(video?{recordVideo:{dir:out+'/video',size:phone?{width:412,height:785}:{width:960,height:640}}}:{})});
 await ctx.addInitScript(observe,{key,seed});const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000});let cdp;
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'quickstaff101'));await ready();assert.deepEqual(await raw(),seed);await p.locator('#field').focus();await p.waitForTimeout(200);
  await p.evaluate(()=>{strikePaint.frames=[];strikePaint.armed=true;});
  if(phone){cdp=await ctx.newCDPSession(p);const r=await p.locator('#thumbAttack').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});}else await p.keyboard.down('KeyZ');
  const start=await p.evaluate(()=>performance.now());
  if(fight&&!before){await p.waitForFunction(()=>strikePaint.frames.at(-1)?.foes.some(f=>f.alpha<.9),null,{timeout:1500});await p.screenshot({path:out+'/'+name+'-protected.png'});}
  await p.waitForFunction(start=>performance.now()-start>=1120,start);
  if(phone)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up('KeyZ');
  await p.waitForTimeout(330);await p.evaluate(()=>{strikePaint.armed=false;});const frames=await p.evaluate(()=>strikePaint.frames),state=await raw();
  const angle=f=>f.staff[0]?.angle,contacts=[];let prev;
  // Butter faces down in the earned hub and left in the encounter. Normalize
  // the real held-weapon matrix around that direction, rather than game state.
  const centre=fight?-Math.PI/2:Math.PI;
  for(const f of frames){let a=angle(f);if(a===undefined){prev=undefined;continue;}a=Math.atan2(Math.sin(a-centre),Math.cos(a-centre));if(prev<0&&a>=0)contacts.push(f.at);prev=a;}
  assert.ok(contacts.length>=(before?2:4)&&contacts.length<=(before?3:5),name+' visible contacts '+contacts.length);
  const intervals=contacts.slice(1).map((t,i)=>t-contacts[i]);
  // The first sampled contact can arrive late during cold-page/video startup.
  // Keep it in the report; assert the subsequent visible cycles. Exact game
  // contact/recovery times are checked separately with several tick intervals.
  assert.ok(intervals.slice(1).every(ms=>ms>=(before?470:235)&&ms<=(before?620:370)),'settled visible repeat period');
  const changes=[];for(const f of frames){const hp=f.gauges[0]?.hp;if(hp!==undefined&&hp!==changes.at(-1)?.hp)changes.push({at:f.at,hp});}
  if(fight){
   assert.ok(changes.some(g=>g.hp===3)&&changes.some(g=>g.hp===2),'real drawn health segments show separate accepted hits');
   if(!before){
    const accepted=changes.filter((g,i)=>!i||g.hp<changes[i-1].hp);assert.ok(accepted.slice(1).every((g,i)=>g.at-accepted[i].at>=380),'no second damage during protection');
    const dim=frames.flatMap(f=>f.foes).map(e=>e.alpha).filter(a=>a<.99);assert.ok(dim.length>3);if(mode==='reduced')assert.ok(dim.every(a=>Math.abs(a-.65)<.001));else assert.ok(dim.some(a=>Math.abs(a-.45)<.001));
   }
  }else assert.deepEqual(state,seed,'holding/releasing Z in the earned hub changes no persistent progress');
  await p.screenshot({path:out+'/'+name+'-released.png'});assert.deepEqual(errors,[]);
  await writeFile(out+'/'+name+'.json',JSON.stringify({before,seedKind:fight?'authored starting-position encounter fixture':'one whole actually earned hub save',contacts,intervals,changes,state,frames,errors},null,2));
  console.log(name+' '+contacts.length+' visible contacts; '+intervals.map(x=>x.toFixed(0)).join('/')+' ms; gauge '+changes.map(x=>x.hp).join('→'));
 }catch(e){await p.screenshot({path:out+'/'+name+'-failure.png'});await writeFile(out+'/'+name+'-failure.json',JSON.stringify({frames:await p.evaluate(()=>strikePaint.frames),state:await raw(),errors},null,2));throw e;}
 finally{if(cdp)await cdp.detach();await ctx.close();if(video)await p.video().saveAs(out+'/video/'+name+'.webm');}
}}finally{await browser.close();}
