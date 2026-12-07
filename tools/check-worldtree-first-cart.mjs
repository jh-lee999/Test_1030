import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
// Whole genuinely earned fresh40 save, restored once in each isolated context.
// All model/Canvas hooks below observe only; actions use real keyboard/touch UI.
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-chapter188/native',base=process.env.BASE||'http://127.0.0.1:4178/',seed=JSON.parse(await readFile(new URL('../docs/worldtree-chapter188-earned.json',import.meta.url),'utf8')),key='butter.elias-treasures.v1',before=process.env.BEFORE==='1';
await mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{for(const [id,width,height,touch,quiet]of [['keys',960,640,false,false],['portrait',360,640,true,false],['short',568,320,true,false],['quiet',568,320,true,true]]){
 if(process.env.MODES&&!process.env.MODES.split(',').includes(id))continue;
 const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:quiet?'reduce':'no-preference',...(id==='keys'&&process.env.RECORD_VIDEO==='1'?{recordVideo:{dir:out+'/video',size:{width,height}}}:{})});
 await c.addInitScript(({seed,key})=>{if(!sessionStorage.getItem('cart-whole-once')){localStorage.setItem(key,JSON.stringify(seed));sessionStorage.setItem('cart-whole-once','1');}window.firstCart={frames:[],capture:{},stage:'wrong'};},{seed,key});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/worldtree-object-ink.js*',async route=>{
  const r=await route.fetch();let s=await r.text();s=s.replace('export function drawWorldObject(','function observedObject(');
  s+=`\nexport function drawWorldObject(c,im,sx,sy,sw,sh,x,y,w,h){const out=observedObject(c,im,sx,sy,sw,sh,x,y,w,h),f=window.firstCart?.frame;if(c.canvas.id==='field'&&f&&/journey-foundry/.test(im.src)&&sx===0&&sy===96){const m=c.getTransform(),d=c.canvas.width/c.canvas.clientWidth,pts=[[9,39],[87,39],[9,91],[87,91]].map(([a,b])=>({x:(m.a*(x+a/sw*w)+m.c*(y+b/sh*h)+m.e)/d,y:(m.b*(x+a/sw*w)+m.d*(y+b/sh*h)+m.f)/d}));f.cartRect={left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};}return out;}\n`;
  await route.fulfill({response:r,body:s});
 });
 await p.route('**/worldtree-journey-art.js*',async route=>{
  const r=await route.fetch();let s=await r.text();s=s.replace('export function renderer(','function observedRenderer(');
  s+=`\nexport function renderer(...a){const draw=observedRenderer(...a);return(s,...rest)=>{const w=window.firstCart,f=w.frame={clock:s.clock,p:{...s.p},stage:w.stage,cart:s.cart&&{...s.cart},at:cartPosition(s)};const result=draw(s,...rest);f.view=result;f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return{id:e.id||e.className,left:r.left,right:r.right,top:r.top,bottom:r.bottom};}).filter(r=>r.right>r.left&&r.bottom>r.top);f.dialog=!!document.querySelector('dialog[open]');w.frames.push(f);const tag=w.stage+'-'+(f.at.x>15&&f.at.y<6?'upper':f.at.x>16&&f.at.y>8?'dock':'travel');if(s.cart&&!w.capture[tag])w.capture[tag]=a[0].toDataURL().split(',')[1];return result;};}\n`;
  await route.fulfill({response:r,body:s});
 });
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),tap=async sel=>touch?p.locator(sel).tap():p.locator(sel).click();
 const step=async d=>{if(touch)await tap('[data-face='+d+']');else await p.keyboard.press('Arrow'+d[0].toUpperCase()+d.slice(1));await p.waitForTimeout(200);};
 try{
 await p.goto(base+'worldtree.html?book=notes');await ready();assert.deepEqual(await raw(),seed);await tap('#closeBook');await tap('#inspect');await p.waitForTimeout(6200);assert.equal((await raw()).rig.docked,false);
 for(let i=0;i<3;i++)await step('right');assert.deepEqual((await raw()).p,{x:11,y:10});await tap('#inspect');assert.equal((await raw()).rig.track,'receiving');
 for(let i=0;i<3;i++)await step('left');await step('up');await p.evaluate(()=>firstCart.stage='right');await tap('#inspect');await p.waitForTimeout(3600);assert.equal((await raw()).rig.docked,true);
 await p.screenshot({path:out+'/'+id+'-dock.png'});await tap('#journal');const final=await raw(),watch=await p.evaluate(()=>firstCart);
 for(const [name,png]of Object.entries(watch.capture))await writeFile(out+'/'+id+'-'+name+'.png',Buffer.from(png,'base64'));delete watch.capture;
 const frames=watch.frames.filter(f=>f.cart&&f.cartRect&&!f.dialog),issues=[];
 for(const f of frames){const r=f.cartRect,clipped=r.left<0||r.top<0||r.right>width||r.bottom>height,covered=f.controls.filter(b=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top);if(clipped||covered.length)issues.push({stage:f.stage,t:f.clock-f.cart.start,at:f.at,rect:r,clipped,covered:covered.map(c=>c.id)});}
 if(!before)assert.deepEqual(issues,[],'the first cart stays within the viewport and outside controls');
 await p.reload();await ready();assert.deepEqual(await raw(),final);assert.deepEqual(errors,[]);
 await writeFile(out+'/'+id+'.json',JSON.stringify({id,before,seed,final,issues,frames:watch.frames,errors,source:'one whole actually earned fresh40 checkpoint restored once, normal native inputs; source-aware read-only observation'},null,2));console.log(id,'samples',frames.length,'issues',issues.length,'clipped',issues.filter(i=>i.clipped).length,'covers',[...new Set(issues.flatMap(i=>i.covered))]);
 }catch(e){await p.screenshot({path:out+'/'+id+'-failure.png'});await writeFile(out+'/'+id+'-failure.json',JSON.stringify({error:String(e),save:await raw(),watch:await p.evaluate(()=>firstCart),errors},null,2));throw e;}finally{await c.close();}
}}finally{await browser.close();}
