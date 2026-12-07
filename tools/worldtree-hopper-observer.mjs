// Read-only source alpha and real Canvas/DOM positions. Does not read or write
// live gameplay state; a fresh actual ore polygon identifies the loading beat.
export function observeOreHopper(){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,bounds=new WeakMap();
 window.hopperPaint={frames:[]};
 proto.drawImage=function(image,...a){
  const result=draw.call(this,image,...a);
  if(this.canvas.id!=='field'||!(image instanceof HTMLImageElement)||!image.src.includes('journey-foundry')||a.length!==8||a[0]!==192||a[1]!==0)return result;
  let box=bounds.get(image);
  if(!box){
   const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d',{willReadFrequently:true});
   draw.call(c,image,192,0,96,96,0,0,96,96);const pixels=c.getImageData(0,0,96,96).data;
   box={left:96,top:96,right:0,bottom:0};
   for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(pixels[(y*96+x)*4+3]>=64){box.left=Math.min(box.left,x);box.top=Math.min(box.top,y);box.right=Math.max(box.right,x+1);box.bottom=Math.max(box.bottom,y+1);}
   bounds.set(image,box);
  }
  const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
  const points=[[box.left,box.top],[box.right,box.top],[box.left,box.bottom],[box.right,box.bottom]].map(([x,y])=>{
   const px=a[4]+x/96*a[6],py=a[5]+y/96*a[7];return{x:(m.a*px+m.c*py+m.e)/d,y:(m.b*px+m.d*py+m.f)/d};
  });
  const rect={left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))};
  queueMicrotask(()=>{
   const controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#fieldNotice,#speech')].filter(e=>!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return{id:e.id||e.className,left:r.left,right:r.right,top:r.top,bottom:r.bottom};}).filter(r=>r.right>r.left&&r.bottom>r.top);
   const paint=window.freightPaint,at=performance.now();window.hopperPaint.frames.push({at,rect,sourceBounds:{...box},controls,
    width:innerWidth,height:innerHeight,loading:paint&&at-paint.hopperAt<100,dialog:!!document.querySelector('dialog[open]')});
   if(window.hopperPaint.frames.length>2400)window.hopperPaint.frames.shift();
  });return result;
 };
}
export function hopperReport(frames){
 const samples=frames.filter(f=>f.loading&&!f.dialog),issues=[];
 for(const f of samples){
  const r=f.rect,clipped=r.left<-.3||r.top<-.3||r.right>f.width+.3||r.bottom>f.height+.3;
  const covered=f.controls.filter(c=>r.left<c.right-.3&&r.right>c.left+.3&&r.top<c.bottom-.3&&r.bottom>c.top+.3).map(c=>c.id);
  if(clipped||covered.length)issues.push({at:f.at,rect:r,clipped,covered});
 }
 return {samples:samples.length,sourceBounds:samples[0]?.sourceBounds,top:Math.min(Infinity,...samples.map(f=>f.rect.top)),
  clipped:issues.filter(i=>i.clipped).length,covered:issues.filter(i=>i.covered.length).length,issues};
}
