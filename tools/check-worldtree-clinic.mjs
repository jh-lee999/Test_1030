import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {game,blocked} from '../worldtree-journey.js';
import {SCENES} from '../worldtree-journey-world.js';
import {pencilTo} from '../worldtree-atlas.js';
// Whole earned clinic saves, known source-map routes, native controls and
// read-only Canvas/DOM observations. This is not a blind playtest.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.ok(process.env.CHECKPOINT_FILE&&process.env.EMPTY_CHECKPOINT_FILE,'Pass whole earned unclaimed and empty-bottle clinic saves');
const inputs={gift:JSON.parse(await readFile(process.env.CHECKPOINT_FILE,'utf8')),refill:JSON.parse(await readFile(process.env.EMPTY_CHECKPOINT_FILE,'utf8'))};
for(const [kind,s]of Object.entries(inputs)){assert.equal(s.scene,'dispensary');assert.equal(s.relief.at,22);assert.equal(s.relief.flask,kind==='gift'?undefined:'empty');}
const key='butter.elias-treasures.v1',base=process.env.BASE||'http://127.0.0.1:4178/',out=process.env.OUTPUT_DIR||'/tmp/worldtree-clinic115/native',before=!!process.env.BEFORE;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']}),dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
try{for(const mode of(process.env.MODES||'keys,touch,lowkeys,small,reduced').split(','))for(const [kind,earned]of Object.entries(inputs)){
 const touch=!['keys','lowkeys'].includes(mode),ctx=await browser.newContext({viewport:mode==='keys'?{width:960,height:640}:mode==='touch'?{width:412,height:785}:{width:568,height:320},isMobile:touch,hasTouch:touch,reducedMotion:mode==='reduced'?'reduce':'no-preference'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await ctx.addInitScript(({key,earned})=>{
  if(!sessionStorage.getItem('clinic-seeded')){localStorage.setItem(key,JSON.stringify(earned));sessionStorage.setItem('clinic-seeded','yes');}
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,dash=proto.setLineDash;
  window.clinicPaint={hero:null,gift:null,giftDraws:0,routes:0};
  proto.setLineDash=function(a){if(this.canvas.id==='localChart'&&a.length===2&&a[0]===1.3&&a[1]===4.1)window.clinicPaint.routes++;return dash.call(this,a);};
  proto.drawImage=function(src,...a){const result=draw.call(this,src,...a);if(this.canvas.id!=='field'||!(src instanceof HTMLImageElement))return result;
   if(src.src.includes('butter-plush-64')&&a.length===8)window.clinicPaint.hero={x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*59/64)/32-27/32};
   if(src.src.includes('journey-apothecary')&&a.length===8&&a[0]===288&&a[1]===192&&a[2]===96&&a[3]===96&&a[4]===406&&a[5]===134&&a[6]===53&&a[7]===53){
    window.clinicPaint.giftDraws++;window.clinicPaint.gift={src,a,m:Array.from(this.getTransform().toFloat64Array()),canvas:this.canvas};
   }return result;
  };
 },{key,earned});
 const raw=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),ready=()=>p.locator('main[aria-busy=false]').waitFor({timeout:60000}),activate=l=>touch?l.tap():l.click(),stem=out+'/'+mode+'-'+kind;
 async function snap(name){await writeFile(stem+'-'+name+'-save.json',JSON.stringify(await raw(),null,2));await p.screenshot({path:stem+'-'+name+'.png'});}
 async function step(face,solid=false){const old=await raw(),[dx,dy]=dirs[face];if(touch)await p.locator('[data-face='+face+']').tap();else await p.keyboard.press('Arrow'+face[0].toUpperCase()+face.slice(1));
  await p.waitForFunction(({key,x,y,face})=>{const s=JSON.parse(localStorage.getItem(key)),h=window.clinicPaint.hero;return s.p.x===x&&s.p.y===y&&s.face===face&&h&&Math.hypot(h.x-x,h.y-y)<.13;},{key,x:old.p.x+(solid?0:dx),y:old.p.y+(solid?0:dy),face},{timeout:4000});await p.waitForTimeout(solid?100:50);
 }
 async function approach(target){const s=game(await raw()),route=pencilTo(s,s.scene,target);assert.ok(route?.length);let at=s.p;
  for(const next of route){if(next.x===at.x&&next.y===at.y)continue;const face=Object.keys(dirs).find(f=>at.x+dirs[f][0]===next.x&&at.y+dirs[f][1]===next.y);assert.ok(face&&!blocked(s,next));await step(face);at=next;}
  const face=Object.keys(dirs).find(f=>at.x+dirs[f][0]===target.x&&at.y+dirs[f][1]===target.y);assert.ok(face);await step(face,true);
 }
 try{
  await p.goto(base+'worldtree.html?v='+(before?'pressread114':'clinic115'));await ready();await p.evaluate(()=>document.fonts.ready);assert.deepEqual(await raw(),earned);
  await activate(p.locator('#journal'));const objective=await p.locator('#objective').innerText();assert.match(objective,/출입구/);
  if(before)assert.ok(await p.locator('#localSide').isHidden(),'reproduce the omitted optional reward/refill');
  else{
   assert.ok(await p.locator('#localSide').isVisible());assert.match(await p.locator('#sideMap').innerText(),kind==='gift'?/비상약 받기/:/빈 비상약병 채우기/);
   await snap('book');await activate(p.locator('#sideMap'));assert.equal(await p.getByRole('tab',{name:'지도',exact:true}).getAttribute('aria-selected'),'true');
   assert.match(await p.locator('#routeInk').innerText(),kind==='gift'?/비상약 받기/:/빈 비상약병 채우기/);assert.doesNotMatch(await p.locator('#routeInk').innerText(),/끊겨/);
   assert.match(await p.locator('#localLegend').innerText(),/곁에서 할 일/);assert.ok((await p.evaluate(()=>window.clinicPaint.routes))>0,'the actual map painted a dotted route');
   const chart=await p.locator('#localChart').boundingBox(),viewport=await p.locator('#atlas').boundingBox();
   assert.ok(chart.y>=viewport.y-1&&chart.y+chart.height<=viewport.y+viewport.height+1,'opening the pin brings the whole local chart into the visible scrolling panel');
   assert.ok(await p.locator('#closeBook').isVisible());assert.ok(await p.getByRole('tab',{name:'지도',exact:true}).isVisible());
  }
  await snap(before?'missing-book':'map');assert.deepEqual(await raw(),earned,'reading or pinning must not award or move');await activate(p.locator('#closeBook'));
  const target=SCENES.dispensary.props.find(o=>o.kind===(kind==='gift'?'wardPosher':'still'));await approach(target);
  assert.match(await p.locator('#inspect').innerText(),kind==='gift'?/비상약 받기/:/비상약 채우기/);await snap('near');
  const paint=await p.evaluate(()=>{
   const n=window.clinicPaint.gift;if(!n)return {draws:window.clinicPaint.giftDraws,opaque:0,covered:0,outside:0};
   const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.drawImage(n.src,...n.a.slice(0,4),0,0,96,96);const a=g.getImageData(0,0,96,96).data,r=n.canvas.getBoundingClientRect(),d=n.canvas.width/r.width;
   const controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').map(e=>e.getBoundingClientRect());let opaque=0,covered=0,outside=0;
   for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(a[(y*96+x)*4+3]>=180){opaque++;const u=n.a[4]+(x+.5)/96*n.a[6],v=n.a[5]+(y+.5)/96*n.a[7],sx=r.left+(n.m[0]*u+n.m[4]*v+n.m[12])/d,sy=r.top+(n.m[1]*u+n.m[5]*v+n.m[13])/d;
    if(controls.some(q=>sx>q.left&&sx<q.right&&sy>q.top&&sy<q.bottom))covered++;if(sx<0||sy<0||sx>innerWidth||sy>innerHeight)outside++;
   }return {draws:window.clinicPaint.giftDraws,opaque,covered,outside};
  });
  if(!before&&kind==='gift'){assert.ok(paint.draws>0&&paint.opaque>100);assert.equal(paint.covered,0);assert.equal(paint.outside,0);}else assert.equal(paint.draws,0);
  const approached=await raw();if(touch)await activate(p.locator('#inspect'));else await p.keyboard.press('KeyE');await p.waitForTimeout(180);const completed=await raw();
  assert.equal(completed.relief.flask,'full');assert.deepEqual({...completed,relief:approached.relief},approached,'the existing interaction changes only the carried dose');
  assert.equal(await p.locator('#speech').isVisible(),false,'the supply result is not spoken dialogue');
  await snap('received');const draws=await p.evaluate(()=>window.clinicPaint.giftDraws);await p.waitForTimeout(180);assert.equal(await p.evaluate(()=>window.clinicPaint.giftDraws),draws,'the ready bottle disappears after pickup');
  await activate(p.locator('#journal'));assert.equal(await p.locator('#objective').innerText(),objective);assert.ok(await p.locator('#localSide').isHidden());assert.match(await p.locator('#wallet').innerText(),/비상약 1회분/);
  const frame=await p.locator('#field').evaluate(c=>c.toDataURL());await p.waitForTimeout(200);assert.equal(await p.locator('#field').evaluate(c=>c.toDataURL()),frame,'START freezes the field');await p.reload();await ready();assert.deepEqual(await raw(),completed);
  await activate(p.locator('#journal'));assert.ok(await p.locator('#localSide').isHidden());await snap('full-book');assert.deepEqual(errors,[]);
  await writeFile(stem+'-audit.json',JSON.stringify({mode,kind,before,objective,paint,earned,approached,completed,errors},null,2));console.log(mode+' '+kind+': '+(before?'omission reproduced':'optional pin/real dotted path and ready bottle')+' → native interaction/full state → unchanged main road/pause/whole reload');
 }catch(e){await snap('failure');await writeFile(stem+'-errors.json',JSON.stringify(errors));throw e;}finally{await ctx.close();}
}}finally{await browser.close();}
