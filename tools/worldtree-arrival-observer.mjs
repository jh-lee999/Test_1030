// Read-only observations of actual source cells and Canvas transforms, not game state.
export function observeArrivals(){
 const proto=CanvasRenderingContext2D.prototype,fill=proto.fillRect,draw=proto.drawImage,bounds=new WeakMap();
 const backgrounds=new Set(['#899497','#353745','#514b54','#9dc5c2','#7bb8b2','#9cac87','#9ba4a8']);
 let actors=[];window.arrivalPaint={frames:[],actors:[]};
 function alphaBounds(image,a){
  let cells=bounds.get(image);if(!cells){cells=new Map();bounds.set(image,cells);}const key=a.slice(0,4).join('/');if(cells.has(key))return cells.get(key);
  const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(image,...a.slice(0,4),0,0,cv.width,cv.height);
  const data=c.getImageData(0,0,cv.width,cv.height).data;let left=cv.width,top=cv.height,right=-1,bottom=-1;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>64){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
  const b=right<0?null:{left,top,right:right+1,bottom:bottom+1};cells.set(key,b);return b;
 }
 proto.fillRect=function(x,y,w,h){
  if(this.canvas.id==='field'&&x===0&&y===0&&w===this.canvas.width&&h===this.canvas.height&&backgrounds.has(this.fillStyle)){
   if(actors.some(a=>a.hero)){window.arrivalPaint.frames.push({at:performance.now(),actors});if(window.arrivalPaint.frames.length>120)window.arrivalPaint.frames.shift();}
   actors=[];window.arrivalPaint.actors=actors;
  }return fill.call(this,x,y,w,h);
 };
 proto.drawImage=function(source,...a){
  if(this.canvas.id==='field'&&source instanceof HTMLImageElement&&a.length===8&&/butter-plush-64|small-foes/.test(source.src)){
   const hero=source.src.includes('butter-plush-64'),m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth,b=alphaBounds(source,a);
   const point=(x,y)=>({x:(m.a*x+m.c*y+m.e)/d,y:(m.b*x+m.d*y+m.f)/d});
   let rect=null;if(b){const pts=[[b.left,b.top],[b.right,b.top],[b.left,b.bottom],[b.right,b.bottom]].map(([x,y])=>point(a[4]+x/a[2]*a[6],a[5]+y/a[3]*a[7]));rect={left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))};}
   actors.push({hero,row:a[1]/a[3],pose:a[0]/a[2],foot:hero?null:{x:(a[4]+a[6]/2)/32-.5,y:(a[5]+a[7]*67/80)/32-.85},rect,source:source.src,alpha:this.globalAlpha});
  }return draw.call(this,source,...a);
 };
}
