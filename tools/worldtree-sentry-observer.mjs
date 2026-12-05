// Installed in a browser before the game loads. Only observe original source
// alpha and the actual Canvas transforms; do not import or change game state.
export function observeSentry({droneOnly=false,frameTime=false}={}){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,ellipse=proto.ellipse,boxes=new Map();
 window.sentryPaint={frame:null,trace:[],inputs:[],phase:'entry'};
 if(frameTime){
  const request=window.requestAnimationFrame;
  window.requestAnimationFrame=callback=>request.call(window,stamp=>{
   window.sentryPaint.frameTime=stamp;return callback.call(window,stamp);
  });
 }
 for(const kind of ['pointerdown','pointerup','keydown','keyup','close'])document.addEventListener(kind,e=>{
  window.sentryPaint.inputs.push({at:performance.now(),kind,code:e.code,id:e.target?.id,face:e.target?.dataset?.face});
 },true);
 const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};};
 function finish(){
  const s=window.sentryPaint,f=s.frame;if(!f)return;
  f.controls=[...document.querySelectorAll('.hud,.start,.pad,.thumb,#inspect,#bossStatus')].filter(e=>e.getBoundingClientRect().width).map(rect);
  const note=document.getElementById('fieldNotice');f.notice=note&&!note.hidden&&note.dataset.fit==='true'?rect(note):null;
  f.book=!!document.getElementById('book')?.open;f.bossText=document.getElementById('bossStatus')?.getAttribute('aria-valuetext');
  s.trace.push(f);if(s.trace.length>24000)s.trace.shift();
 }
 proto.ellipse=function(x,y,rx,ry,...a){
  const f=window.sentryPaint.frame;
  if(this.canvas.id==='field'&&f&&(rx===14||rx===17)&&Math.abs(ry-rx*.53)<.001){
   const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
   const xx=(m.a*x+m.c*y+m.e)/d,yy=(m.b*x+m.d*y+m.f)/d;
   f.targets.push({locked:rx===14,x:xx,y:yy,left:xx-rx*Math.abs(m.a)/d,right:xx+rx*Math.abs(m.a)/d,top:yy-ry*Math.abs(m.d)/d,bottom:yy+ry*Math.abs(m.d)/d});
  }
  return ellipse.call(this,x,y,rx,ry,...a);
 };
 proto.drawImage=function(src,...a){
  if(this.canvas.id==='field'){
   const s=window.sentryPaint;
   if(src instanceof HTMLCanvasElement&&src.width===800&&src.height===544&&a.length===2){
    finish();const m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
    s.frame={at:performance.now(),raf:s.frameTime,width:innerWidth,height:innerHeight,phase:s.phase,hero:[],boss:[],fork:[],targets:[],camera:{x:(m.a*12.5*32+m.e)/d,y:(m.d*9*32+m.f)/d,tile:m.a/d*32}};
   }
   if(s.frame&&src instanceof HTMLImageElement&&a.length===8){
    const row=a[1]/a[3],isDrone=row<4||row>=8;
    const role=src.src.includes('butter-plush-64')?'hero':src.src.includes('journey-patrols')&&(!droneOnly||isDrone)?'boss':null;
    if(role){
     const key=src.src+'|'+a.slice(0,4),m=this.getTransform(),d=this.canvas.width/this.canvas.clientWidth;
     let b=boxes.get(key);
     if(!b){
      const cv=document.createElement('canvas');cv.width=a[2];cv.height=a[3];const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(src,...a.slice(0,4),0,0,a[2],a[3]);
      const data=c.getImageData(0,0,cv.width,cv.height).data;b={left:cv.width,top:cv.height,right:0,bottom:0};
      for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(data[(y*cv.width+x)*4+3]>=64){b.left=Math.min(b.left,x);b.right=Math.max(b.right,x+1);b.top=Math.min(b.top,y);b.bottom=Math.max(b.bottom,y+1);}
      boxes.set(key,b);
     }
     if(b.right>b.left){
      const corners=[[b.left,b.top],[b.left,b.bottom],[b.right,b.top],[b.right,b.bottom]].map(([x,y])=>{
       const px=a[4]+x/a[2]*a[6],py=a[5]+y/a[3]*a[7];return {x:(m.a*px+m.c*py+m.e)/d,y:(m.b*px+m.d*py+m.f)/d};
      });
      s.frame[role].push({left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.min(...corners.map(p=>p.y)),bottom:Math.max(...corners.map(p=>p.y)),source:a.slice(0,4),pose:Math.floor(a[0]/(src.naturalWidth/12)),alpha:this.globalAlpha});
     }
    }
   }
  }
  return draw.call(this,src,...a);
 };
}

export function sentryReport(frames){
 const active=frames.filter(f=>f.hero.length&&f.boss.length&&!f.book),issues=[],poses={hero:new Set(),boss:new Set()},counts={hero:0,boss:0,fork:0};
 const overlap=(a,b)=>a.left<b.right-.3&&a.right>b.left+.3&&a.top<b.bottom-.3&&a.bottom>b.top+.3;
 for(const f of active)for(const role of ['hero','boss','fork'])for(const r of f[role]){
  counts[role]++;poses[role]?.add(r.source.join(','));
  const clipped=r.left<-.3||r.top<-.3||r.right>f.width+.3||r.bottom>f.height+.3,control=f.controls.some(c=>overlap(r,c)),notice=f.notice&&overlap(r,f.notice);
  if(clipped||control||notice)issues.push({at:f.at,segment:f.segment,phase:f.phase,role,clipped,control,notice:!!notice,rect:r,width:f.width,height:f.height});
 }
 const moves=[];let lastBoss=-Infinity,lastSegment=-1;
 for(let i=0;i<frames.length;i++){
  const b=frames[i],a=frames[i-1];if(b.segment!==lastSegment){lastBoss=-Infinity;lastSegment=b.segment;}if(b.boss.length)lastBoss=b.at;
  if(!a||a.segment!==b.segment||a.width!==b.width||a.height!==b.height||a.book||b.book||!a.camera||!b.camera||!b.hero.length||b.at-lastBoss>1800||b.at-a.at<=0||b.at-a.at>=60)continue;
  moves.push({distance:Math.hypot(a.camera.x-b.camera.x,a.camera.y-b.camera.y),dt:b.at-a.at,segment:b.segment,at:b.at,phase:b.phase});
 }
 return {frames:active.length,counts,poses:{hero:poses.hero.size,boss:poses.boss.size},issues,camera:{samples:moves.length,maxStep:Math.max(0,...moves.map(m=>m.distance)),largeSteps:moves.filter(m=>m.distance>50)}};
}
