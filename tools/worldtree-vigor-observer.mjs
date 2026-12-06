export function observeVigor({targetId}){
 window.vigorWatch={targetId,phase:'hit',clock:0,currentFoe:null,labelId:null,pending:null,bodies:{},bars:[],rows:[],shots:[],hits:[],target:null};
 const proto=CanvasRenderingContext2D.prototype,fill=proto.fillRect,draw=proto.drawImage,clear=proto.clearRect;
 const colors=new Set(['85,75,76','136,121,120','255,231,177','225,161,144']);
 function rectangle(c,x,y,w,h){
  const m=c.getTransform(),pts=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([x,y])=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}));
  return {left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};
 }
 function pixels(c,r){const x=Math.max(0,Math.floor(r.left)),y=Math.max(0,Math.floor(r.top)),right=Math.min(c.canvas.width,Math.ceil(r.right)),bottom=Math.min(c.canvas.height,Math.ceil(r.bottom));return right>x&&bottom>y?{x,y,w:right-x,h:bottom-y}:null;}
 proto.clearRect=function(...args){if(this.canvas.id==='field'){vigorWatch.bodies={};vigorWatch.bars=[];vigorWatch.pending=null;}return clear.apply(this,args);};
 proto.fillRect=function(...args){
  const result=fill.apply(this,args);
  if(this.canvas.id==='field'&&vigorWatch.labelId&&this.fillStyle==='#554b4c'&&args[3]===5)vigorWatch.pending={id:vigorWatch.labelId,rect:rectangle(this,...args)};
  return result;
 };
 proto.drawImage=function(...args){
  const isField=this.canvas.id==='field',id=isField&&vigorWatch.currentFoe;
  if(id&&args.length===9)vigorWatch.bodies[id]=rectangle(this,args[5],args[6],args[7],args[8]);
  const butter=isField&&String(args[0]?.currentSrc||args[0]?.src||'').includes('butter-plush-64.png');
  const before=butter?vigorWatch.bars.filter(b=>b.box).map(b=>({bar:b,data:this.getImageData(b.box.x,b.box.y,b.box.w,b.box.h).data})):[];
  const result=draw.apply(this,args);
  for(const {bar,data} of before){
   const after=this.getImageData(bar.box.x,bar.box.y,bar.box.w,bar.box.h).data;let colored=0,covered=0;
   for(let i=0;i<data.length;i+=4)if(colors.has(data[i]+','+data[i+1]+','+data[i+2])){colored++;if(data[i]!==after[i]||data[i+1]!==after[i+1]||data[i+2]!==after[i+2]||data[i+3]!==after[i+3])covered++;}
   bar.playerColored=colored;bar.playerCovered=covered;
  }
  return result;
 };
 vigorWatch.finishBar=function(c){
  const b=vigorWatch.pending;if(!b)return;const box=pixels(c,b.rect);
  vigorWatch.bars.push({...b,box,body:vigorWatch.bodies[b.id]??null,before:box?Array.from(c.getImageData(box.x,box.y,box.w,box.h).data):[]});vigorWatch.pending=null;
 };
 vigorWatch.finishFrame=function(canvas){
  const c=canvas.getContext('2d'),area=canvas.getBoundingClientRect(),sx=area.width/canvas.width,sy=area.height/canvas.height,phase=vigorWatch.phase,clock=vigorWatch.clock;
  const converted=r=>({left:area.left+r.left*sx,right:area.left+r.right*sx,top:area.top+r.top*sy,bottom:area.top+r.bottom*sy});
  const rows=[];
  for(const b of vigorWatch.bars){
   const after=b.box?c.getImageData(b.box.x,b.box.y,b.box.w,b.box.h).data:[];let colored=0,covered=0;
   for(let i=0;i<b.before.length;i+=4)if(colors.has(b.before[i]+','+b.before[i+1]+','+b.before[i+2])){colored++;if(b.before[i]!==after[i]||b.before[i+1]!==after[i+1]||b.before[i+2]!==after[i+2]||b.before[i+3]!==after[i+3])covered++;}
   rows.push({id:b.id,phase,clock,rect:b.rect,css:converted(b.rect),body:b.body,colored,covered,playerColored:b.playerColored??0,playerCovered:b.playerCovered??0,clipped:b.rect.left<0||b.rect.top<0||b.rect.right>canvas.width||b.rect.bottom>canvas.height});
  }
  const active=!document.getElementById('book').open&&!document.querySelector('main').getAttribute('aria-busy').includes('true');
  const wanted=rows.find(r=>r.id===vigorWatch.targetId&&r.colored>5);
  if(active&&wanted&&!vigorWatch.shots.some(s=>s.phase===phase))vigorWatch.shots.push({...wanted,png:canvas.toDataURL()});
  queueMicrotask(()=>{
   const e=document.getElementById('fieldNotice'),r=e.getBoundingClientRect(),visible=!e.hidden&&getComputedStyle(e).visibility!=='hidden';
   const controls=[...document.querySelectorAll('.hud button,.hud #hp,.start,.pad button,.thumb button,#inspect,#bossStatus')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return {id:e.id||e.dataset.face,left:r.left,right:r.right,top:r.top,bottom:r.bottom};}).filter(r=>r.right>r.left&&r.bottom>r.top);
   for(const row of rows)vigorWatch.rows.push({...row,active,notice:visible?{text:e.innerText,left:r.left,right:r.right,top:r.top,bottom:r.bottom}:null,controls});
  });
 };
}

export async function hookVigor(context,targetId){
 await context.addInitScript(observeVigor,{targetId});
 await context.route('**/worldtree-journey-combat.js*',async route=>{
  const response=await route.fetch(),src=await response.text();
  await route.fulfill({response,body:src.replace('export function hurtFoe(','function observedVigorHurt162(')+`
export function hurtFoe(...args){
 const [s,e,power,face,cause]=args,before=e?.hp,result=observedVigorHurt162(...args);
 vigorWatch.hits.push({id:e?.id,before,after:e?.hp,clock:s.clock,power,face,cause});return result;
}
`});
 });
 await context.route('**/worldtree-river-art.js*',async route=>{
  const response=await route.fetch(),src=await response.text();
  await route.fulfill({response,body:src.replace('export function fieldFoe(','function observedVigorBody162(')+`
export function fieldFoe(...args){
 vigorWatch.currentFoe=args[3].id;try{return observedVigorBody162(...args);}finally{vigorWatch.currentFoe=null;}
}
`});
 });
 await context.route('**/worldtree-journey-art.js*',async route=>{
  const response=await route.fetch(),src=await response.text();
  await route.fulfill({response,body:src.replace('function foeVigor(','function observedVigorBar162(').replace('export function renderer(','function observedVigorRenderer162(')+`
function foeVigor(...args){
 vigorWatch.pending=null;vigorWatch.labelId=args[1].id;
 try{const result=observedVigorBar162(...args);vigorWatch.finishBar(args[0]);return result;}finally{vigorWatch.labelId=null;}
}
export function renderer(canvas,art){
 const render=observedVigorRenderer162(canvas,art);
 return function(...args){
  const s=args[0];vigorWatch.clock=s.clock;
  // The real renderer clears with an opaque fill, not clearRect. Compare only
  // this frame's bars; old screen rectangles move when the camera follows.
  vigorWatch.bodies={};vigorWatch.bars=[];vigorWatch.pending=null;
  const result=render.apply(this,args),e=s.foes.find(e=>e.id===vigorWatch.targetId);
  vigorWatch.hero={p:{...position(s)},face:s.face,scene:s.scene};
  vigorWatch.target=e?{p:{...foePosition(e,s.clock)},hp:e.hp}:null;vigorWatch.finishFrame(canvas);return result;
 };
}
`});
 });
}
