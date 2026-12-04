import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
// Exact published pre-cache renderer; fixtures compare pixels, not gameplay.
const original=process.env.BASELINE_FILE?await readFile(process.env.BASELINE_FILE,'utf8'):execFileSync('git',['show','5636d7e8e90d203bdc67e534623b3c9c082f6e00:worldtree-lantern-art.js'],{encoding:'utf8'});
const expected='14632ec99f038f3470f7de23eacbf7559e76f436ece0913fe40c151bf937853f';
assert.equal(createHash('sha256').update(original).digest('hex'),expected);
const out=process.env.OUTPUT_DIR||'/tmp/worldtree-budget118/pixels',base=process.env.BASE||'http://127.0.0.1:4178/';await mkdir(out,{recursive:true});
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox']});
try{
 const ctx=await browser.newContext(),page=await ctx.newPage();await page.route('**/__compare-lantern-original.js',route=>route.fulfill({contentType:'text/javascript',body:original.replace("'./worldtree-lantern.js?v=trailglow66'","'/worldtree-lantern.js?v=trailglow66'")}));
 await page.goto(base+'worldtree.html?v=shade118');await page.locator('main[aria-busy=false]').waitFor();
 const result=await page.evaluate(async()=>{
  const [{lanternLighting:old},{lanternLighting:now},{DARK_ROOMS},{SCENES}]=await Promise.all([import('/__compare-lantern-original.js'),import('/worldtree-lantern-art.js?v=shade118'),import('/worldtree-lantern.js?v=trailglow66'),import('/worldtree-journey-world.js?v=knock109')]);
  const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=800;a.height=b.height=544;const ac=a.getContext('2d',{willReadFrequently:true}),bc=b.getContext('2d',{willReadFrequently:true}),drawOld=old(),drawNow=now();let frames=0;
  let s={scene:'netiHut',owned:['staff'],lanternOn:true,litLamps:new Set(),clock:0,events:[]};
  function compare(p,quiet=false,map=SCENES[s.scene]){
   ac.clearRect(0,0,800,544);bc.clearRect(0,0,800,544);drawOld(ac,s,map,p,quiet);drawNow(bc,s,map,p,quiet);
   const aa=ac.getImageData(0,0,800,544).data,bb=bc.getImageData(0,0,800,544).data;for(let i=0;i<aa.length;i++)if(aa[i]!==bb[i])throw Error('pixel mismatch '+s.scene+' frame '+frames+' byte '+i+' '+aa[i]+'/'+bb[i]);frames++;
  }
  for(const scene of Object.keys(DARK_ROOMS)){
   s.scene=scene;s.litLamps.clear();const base=scene==='netiHut'?{x:13,y:8}:scene==='netiStore'?{x:10,y:11}:scene==='gabiaHall'?{x:4,y:13}:{x:3,y:10};
   for(let i=0;i<4;i++){s.clock+=1/60;compare(base);}
   for(let i=0;i<=8;i++){s.clock+=1/60;compare({x:base.x+i/8,y:base.y+(i>4?(i-4)/4:0)});}
   const p={x:base.x+1,y:base.y+1};s.lanternOn=false;
   for(let i=0;i<14;i++){s.clock+=1/60;compare(p);}
   s.lanternOn=true;for(let i=0;i<14;i++){s.clock+=1/60;compare(p);}
   for(const lamp of DARK_ROOMS[scene].lamps.filter(l=>!l.lit)){s.litLamps.add(lamp.id);s.clock+=1/60;compare(p);}
   for(let i=0;i<4;i++){s.clock+=1/60;compare(p);}
   s.lanternOn=false;s.clock+=1/60;compare(p,true);s.lanternOn=true;s.clock+=1/60;compare(p,true);
   s={...s,clock:0};compare(p);compare(p);
   compare(p,false,{...SCENES[scene]});
  }
  return {equalFrames:frames,rgbaBytesPerFrame:800*544*4,rooms:Object.keys(DARK_ROOMS),coverage:['stationary','exact fractional walking','fade off/on','permanent lamps','reduced motion','whole state replacement','unchanged geometry new map identity']};
 });await writeFile(out+'/light-pixel-equivalence.json',JSON.stringify(result,null,2));assert.ok(result.equalFrames>180);console.log(result);await ctx.close();
}finally{await browser.close();}
