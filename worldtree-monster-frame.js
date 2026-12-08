import {drawCharacterFrame} from './worldtree-sprites.js?v=ground205';

const cap=n=>Math.max(0,Math.min(1,n));

// A whole drawing moves over the SAME ground anchor. It never changes body
// collision, source attack release, phase, random state or saved progression.
export function monsterPose(phase,u,clock,face,pose){
 u=Number.isFinite(u)?cap(u):0;const side=face==='left'?-1:face==='right'?1:0;
 let x=1,y=1,roll=0;
 if(phase==='step'){
  const stride=Math.sin(u*Math.PI*2);roll=stride*.035;
  x=1+Math.cos(u*Math.PI*2)*.015;y=1-Math.cos(u*Math.PI*2)*.02;
 }else if(phase==='wind'||phase==='weave'){
  const load=Math.sin(u*Math.PI/2);x+=load*.045;y-=load*.055;roll=-side*load*.045;
 }else if(phase==='strike'){
  const contact=Math.sin(Math.min(1,u/.6)*Math.PI);roll=side*contact*.055;
 }else if(phase==='resting'){
  const settle=Math.sin(u*Math.PI)*(1-u);y-=settle*.025;
 }else if(phase==='gone'){
  x+=u*.10;y-=u*.22;
 }else if(pose<2)y+=Math.sin(clock*2.6)*.007;
 if(pose===10){x*=1.04;y*=.94;}
 return {x,y,roll};
}

function fanBlades(c,x,y,width,height,face,clock,pose){
 // Matching the new painted ring holes: the hull/camera stays on the old
 // centre hit point. Three blade orientations share the paused source clock.
 const side=face==='left'||face==='right',mirror=face==='right'?-1:1;
 const rings=side?[[-23,-4,6,2.2],[18,6,9,2.8]]:[[-33,0,7.5,2.7],[33,0,7.5,2.7]];
 const spin=Math.floor(clock*10)%3,turn=spin*Math.PI*2/9;
 const dx=pose===6?-1:pose===7||pose===8?1:0;
 c.save();c.translate(x+width/2,y+height/2);c.scale(width/96,height/96);
 for(const [rx,ry,w,h] of rings){
  c.save();c.translate(mirror*(rx+dx),ry);c.scale(w,h);
  c.lineWidth=.21;c.strokeStyle='#71877d';c.beginPath();
  for(let i=0;i<3;i++){const a=turn+i*Math.PI*2/3;c.moveTo(0,0);c.lineTo(Math.cos(a)*.75,Math.sin(a)*.75);}
  c.stroke();c.restore();
 }
 c.restore();
}

export function drawMonsterFrame(c,sheet,columns,pose,row,x,y,width,height,style){
 // Old diagnostic sheets retain their original whole-cell path. The current
 // Seven painted keys replace twelve repeated slots in four direction rows.
 // Padded128px cells keep a96px unit, so shields do not shrink the body.
 if(sheet.naturalWidth!==7*128){
  style.under?.();drawCharacterFrame(c,sheet,columns,pose,row,x,y,width,height,style);style.over?.();return;
 }
 const {phase,u,face,kind,clock,foot=67/80}=style,m=monsterPose(phase,u,clock,face,pose);
 const anchorX=x+width/2,anchorY=y+height*foot;
 c.save();
 try{
  c.translate(anchorX,anchorY);c.rotate(m.roll);c.scale(m.x,m.y);c.translate(-anchorX,-anchorY);
  style.under?.();
  const lateral=face==='left'||face==='right',neutral=face==='up'?2:lateral?1:0;
  const key=pose===7||pose===8?face==='up'?6:lateral?4:5:pose===6&&lateral?3:neutral;
  const species=kind==='drone'?0:Math.floor(row/4);
  c.save();
  try{
   if(face==='right'){c.translate(2*anchorX,0);c.scale(-1,1);}
   drawCharacterFrame(c,sheet,7,key,species,x-width/6,y-height/6,width*4/3,height*4/3,{clock,quiet:style.quiet,smooth:true});
  }finally{c.restore();}
  if(kind==='drone')fanBlades(c,x,y,width,height,face,clock,pose);
  style.over?.();
 }finally{c.restore();}
}
