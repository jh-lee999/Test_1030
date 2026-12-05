// Extend the existing read-only original-cell observer with the scout and its
// actual ground reticle. Original drawing methods always execute unchanged.
export function observeSpan(){
 const proto=CanvasRenderingContext2D.prototype,fill=proto.fillRect,draw=proto.drawImage,ellipse=proto.ellipse,cache=new WeakMap();
 const backgrounds=new Set(['#899497','#353745','#514b54','#9dc5c2','#7bb8b2','#9cac87','#9ba4a8']);let targets=[];
 window.spanPaint={stage:'entry',frames:[]};
 function bounds(image,a){
  let cells=cache.get(image);if(!cells){cells=new Map();cache.set(image,cells);}const key=a.slice(0,4).join('/');if(cells.has(key))return cells.get(key);
  const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(image,...a.slice(0,4),0,0,cv.width,cv.height);
  const pixels=c.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,r=-1,b=-1;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(pixels[(y*cv.width+x)*4+3]>64){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
  const box=r<0?null:{l,t,r:r+1,b:b+1};cells.set(key,box);return box;
 }
 proto.fillRect=function(x,y,w,h){
  if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height&&backgrounds.has(this.fillStyle)){
   const actors=window.arrivalPaint?.actors;
   if(actors?.some(a=>a.hero)){window.spanPaint.frames.push({stage:window.spanPaint.stage,at:performance.now(),actors,targets,dialog:!!document.querySelector('dialog[open]')});if(window.spanPaint.frames.length>420)window.spanPaint.frames.shift();}
   targets=[];
  }
  return fill.call(this,x,y,w,h);
 };
 proto.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&source.src.includes('journey-patrols.webp')&&a.length===8){
   const b=bounds(source,a),m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});let rect=null;
   if(b){const points=[[b.l,b.t],[b.r,b.t],[b.l,b.b],[b.r,b.b]].map(([x,y])=>point(a[4]+x/a[2]*a[6],a[5]+y/a[3]*a[7]));rect={left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))};}
   window.arrivalPaint.actors.push({hero:false,kind:'drone',row:a[1]/a[3],pose:a[0]/a[2],rect,source:source.src,alpha:this.globalAlpha});
  }
  return draw.call(this,source,...a);
 };
 proto.ellipse=function(x,y,rx,ry,...a){
  if(this.canvas.id==='field'&&(rx===14||rx===17)&&Math.abs(ry-rx*.53)<.001){
   const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,px=(m.a*x+m.c*y+m.e)/d,py=(m.b*x+m.d*y+m.f)/d;
   targets.push({locked:rx===14,left:px-rx*m.a/d,right:px+rx*m.a/d,top:py-ry*m.d/d,bottom:py+ry*m.d/d});
  }
  return ellipse.call(this,x,y,rx,ry,...a);
 };
}
