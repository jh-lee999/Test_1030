import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
// Two separate whole earned checkpoints; native controls and read-only paint.
// This knows the route and pauses to inspect it, not a novice/performance test.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-onward139/native',key='butter.elias-treasures.v1',before=process.env.BEFORE==='1';
assert.ok(process.env.GRASS_CHECKPOINT&&process.env.GARDEN_CHECKPOINT,'Pass both whole actually earned checkpoints');
const seeds={grass:JSON.parse(await readFile(process.env.GRASS_CHECKPOINT,'utf8')),garden:JSON.parse(await readFile(process.env.GARDEN_CHECKPOINT,'utf8'))};
assert.equal(seeds.grass.scene,'hub');assert.deepEqual(seeds.grass.p,{x:17,y:5});assert.equal(seeds.grass.equipped,'shroud');assert.equal(seeds.grass.purse.cut.length,0);
assert.equal(seeds.garden.scene,'palaceGarden');assert.deepEqual(seeds.garden.p,{x:14,y:9});assert.equal(seeds.garden.owned.length,5);
await mkdir(out,{recursive:true});
const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
function observe(){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,bounds=new Map();window.footPaint={frame:{plants:{}},samples:[]};
 const box=(ctx,x,y,w,h)=>{
  const m=ctx.getTransform(),r=ctx.canvas.getBoundingClientRect(),d=ctx.canvas.width/r.width,pts=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([x,y])=>({x:(m.a*x+m.c*y+m.e)/d+r.left,y:(m.b*x+m.d*y+m.f)/d+r.top}));
  return {left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};
 };
 proto.drawImage=function(src,...a){
  if(this.canvas.id==='field'){
   const state=window.footPaint;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){const m=this.getTransform();state.frame={plants:{},base:{a:m.a,d:m.d,e:m.e,f:m.f}};}
   const image=src instanceof HTMLImageElement,hero=image&&src.src.includes('butter-plush-64'),plant=image&&src.src.includes('journey-fieldcraft')&&a.length===8&&a[1]===0&&[0,64,128].includes(a[0]);
   if((hero||plant)&&a.length===8){
    const tag=src.src+'/'+a.slice(0,4).join(',');let b=bounds.get(tag);
    if(!b){
     const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);const data=c.getImageData(0,0,cv.width,cv.height).data;b={left:cv.width,right:0,top:cv.height,bottom:0};
     for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){b.left=Math.min(b.left,x);b.top=Math.min(b.top,y);b.right=Math.max(b.right,x+1);b.bottom=Math.max(b.bottom,y+1);}bounds.set(tag,b);
    }
    const record={source:a.slice(0,4),box:box(this,a[4]+b.left/a[2]*a[6],a[5]+b.top/a[3]*a[7],(b.right-b.left)/a[2]*a[6],(b.bottom-b.top)/a[3]*a[7])};
    if(hero)state.frame.hero=record;
    else if(state.frame.base){
     const m=this.getTransform(),base=state.frame.base,x=a[4]+a[6]/2,y=a[5]+a[7]*58/64;
     const p={x:Math.round(((m.a*x+m.c*y+m.e-base.e)/base.a)/32-.5),y:Math.round(((m.b*x+m.d*y+m.f-base.f)/base.d)/32-27/32)};
     record.p=p;record.ratio=m.d/m.a;state.frame.plants[p.x+','+p.y]=record;
     if(p.x===16&&p.y===5){state.samples.push({at:performance.now(),...record});if(state.samples.length>2000)state.samples.shift();}
    }
   }
  }return draw.call(this,src,...a);
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),results=[];
try{for(const mode of (process.env.MODES||'keys,touch,reduced').split(','))for(const route of ['grass','garden']){
 const phone=mode!=='keys',ctx=await browser.newContext({viewport:mode==='reduced'?{width:568,height:320}:phone?{width:412,height:785}:{width:960,height:640},hasTouch:phone,isMobile:phone,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),initial=seeds[route];
 await ctx.addInitScript(observe);await ctx.addInitScript(({key,initial})=>{if(!sessionStorage.getItem('foot-earned')){localStorage.setItem(key,JSON.stringify(initial));sessionStorage.setItem('foot-earned','yes');}},{key,initial});
 const p=await ctx.newPage(),errors=[],views=[];p.on('pageerror',e=>errors.push(e.message));
 const ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),paint=()=>p.evaluate(()=>window.footPaint.frame);
 const click=async selector=>phone?p.locator(selector).tap():p.locator(selector).click();
 async function direction(face,to=null){
  if(phone)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  if(to)await p.waitForFunction(({key,to})=>{const s=JSON.parse(localStorage.getItem(key));return s.p.x===to.x&&s.p.y===to.y;},{key,to},{timeout:3000});await p.waitForTimeout(180);await ready();
 }
 async function view(name){
  const v=await p.evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};return {frame:window.footPaint.frame,w:innerWidth,h:innerHeight,controls:[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice[data-fit="true"]')].filter(e=>e.getBoundingClientRect().width).map(rect)};});
  const b=v.frame.hero?.box;assert.ok(b,'original hero actually painted');assert.ok(b.left>=0&&b.right<=v.w&&b.top>=0&&b.bottom<=v.h,name+' hero in view');assert.ok(!v.controls.some(c=>overlap(c,b)),name+' hero clear of controls');
  views.push({name,...v});await p.screenshot({path:out+'/'+mode+'-'+route+'-'+name+'.png'});await writeFile(out+'/'+mode+'-'+route+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));
 }
 try{
  await p.goto(base+'worldtree.html?v='+(process.env.VERSION||'underfoot139'));await ready();await p.waitForTimeout(100);assert.deepEqual(await raw(),initial);await view('arrival');
  if(before){
   await direction(route==='grass'?'left':'up');assert.deepEqual((await raw()).p,initial.p);await view('blocked');assert.deepEqual(errors,[]);results.push({mode,route,before,views,errors});console.log(mode+' '+route+': baseline walking blocked at the same earned stance');continue;
  }
  if(route==='grass'){
   await p.evaluate(()=>window.footPaint.samples=[]);await direction('left',{x:16,y:5});let s=await raw();assert.equal(s.equipped,initial.equipped);assert.equal(s.purse.gold,initial.purse.gold);assert.deepEqual(s.purse.cut,[]);assert.deepEqual(s.purse.gathered,[]);await view('standing-uncut');
   assert.ok(Math.abs((await paint()).plants['16,5'].ratio-.76)<.001,'the actual whole patch compresses under the grounded feet');
   const snapshots=await p.evaluate(()=>window.footPaint.samples);assert.ok(snapshots.some(s=>s.ratio>.77&&s.ratio<.99),'actual walking gives intermediate contact poses');assert.ok(snapshots.every(s=>s.source[2]===64&&s.source[3]===64),'each source pose remains whole');
   await click('.start');const paused=await raw(),ratio=(await paint()).plants['16,5'].ratio;await p.waitForTimeout(550);assert.deepEqual(await raw(),paused);assert.equal((await paint()).plants['16,5'].ratio,ratio);await click('#closeBook');
   await p.reload();await ready();assert.deepEqual(await raw(),paused);assert.ok(Math.abs((await paint()).plants['16,5'].ratio-.76)<.001,'loaded stance parts the same grass without replaying a harvest');await view('uncut-reload');
   await direction('left',{x:15,y:5});assert.ok(Math.abs((await paint()).plants['16,5'].ratio-1)<.001,'unoccupied patch returns to its original full height');await view('clear-of-grass');
   await direction('right',{x:16,y:5});assert.match(await p.locator('#inspect').innerText(),/발밑/);await click('#inspect');await p.waitForTimeout(380);s=await raw();assert.equal(s.purse.gold,initial.purse.gold+2);assert.deepEqual(s.purse.cut,['hub/16,5']);assert.deepEqual(s.purse.gathered,['hub/16,5']);assert.equal(s.equipped,'sword');assert.equal(s.previous,initial.equipped);assert.deepEqual(s.owned,initial.owned);assert.equal(s.hp,initial.hp);await view('intentional-harvest');
   await p.reload();await ready();assert.deepEqual(await raw(),s);await direction('left',{x:15,y:5});await direction('right',{x:16,y:5});if(phone)await p.locator('#thumbUse').tap();else await p.keyboard.press('KeyX');await p.waitForTimeout(400);assert.deepEqual((await raw()).purse,s.purse);await view('harvest-reload');
  }else{
   await direction('up',{x:14,y:8});await view('curb-bypass');await direction('left',{x:13,y:8});const stance=await raw();await p.reload();await ready();assert.deepEqual(await raw(),stance);await view('curb-reload');
   await direction('left');assert.deepEqual((await raw()).p,{x:13,y:8});await direction('up');assert.deepEqual((await raw()).p,{x:13,y:8});await view('raised-planter-still-solid');
   await direction('right',{x:14,y:8});await direction('up',{x:14,y:7});await direction('up',{x:14,y:6});await direction('up');assert.deepEqual((await raw()).p,{x:14,y:6});await view('physical-sign-still-solid');
   const s=await raw();assert.deepEqual(s.owned,initial.owned);assert.deepEqual(s.purse,initial.purse);assert.deepEqual(s.court,initial.court);assert.equal(s.hp,initial.hp);
  }
  assert.deepEqual(errors,[]);const result={mode,route,views,errors,final:await raw()};results.push(result);await writeFile(out+'/'+mode+'-'+route+'.json',JSON.stringify(result,null,2));console.log(mode+' '+route+': native traversal, whole original art, deliberate reward, reload and real solids passed');
 }catch(e){await p.screenshot({path:out+'/'+mode+'-'+route+'-failure.png'});await writeFile(out+'/'+mode+'-'+route+'-failure.json',JSON.stringify({save:await raw(),paint:await paint(),views,errors},null,2));throw e;}finally{await ctx.close();}
}}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
