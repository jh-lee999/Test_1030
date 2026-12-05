const T=32,cap=u=>Math.max(0,Math.min(1,u));
const pixel=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};

// Small contact marks sit on the struck body; defeat dust stays below the face.
// Both consume the real damage event and never advance an actor or its clock.
export function foeImpact(c,event,age,quiet=false){
 const down=event.type==='foeDown',hit=event.type==='foeHit'&&event.cause!=='sling';
 const duration=down?.34:.18;
 if((!down&&!hit)||age<0||age>=duration)return;
 const u=cap(age/duration),x=(event.at.x+.5)*T,y=(event.at.y+.6)*T;
 c.save();c.globalAlpha*=Math.min(1,(1-u)*2.3);
 if(down){
  const spread=quiet?7:3+u*11,lift=quiet?2:Math.sin(u*Math.PI)*4;
  for(const [dx,dy] of [[-1,0],[1,0],[-.55,1],[.55,1]]){
   const xx=x+dx*spread,yy=y+dy*3-lift;
   pixel(c,xx-3,yy-2,6,4,'#c3b399');pixel(c,xx-2,yy-3,4,5,'#e8d9b6');
   pixel(c,xx-1,yy-3,2,2,'#f8eccd');
  }
  if(u<.38){pixel(c,x-1,y-6,3,9,'#fff0c7');pixel(c,x-4,y-3,9,3,'#fff0c7');}
 }else{
  const r=quiet?5:4+Math.sin(u*Math.PI)*3;
  for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   pixel(c,x+dx*r-1,y-5+dy*r-1,3,3,'#b98761');
   pixel(c,x+dx*r,y-5+dy*r,2,2,'#ffe5ae');
  }
  pixel(c,x-1,y-10,3,11,'#fff3cd');pixel(c,x-5,y-6,11,3,'#fff3cd');
 }
 c.restore();
}
