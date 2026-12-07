// One small transparent cel atlas for weighty contact, a clean blade trail and
// settling defeat dust. All clocks come from real resolved gameplay events.
const cap=u=>Math.max(0,Math.min(.999999,u));
const clips={bladeTrail:{row:0,time:.19,frames:[1,2,3,4,5,5]},staffHit:{row:1,time:.23,frames:[2,2,3,4,5,5]},bladeHit:{row:2,time:.22,frames:[1,2,2,3,4,5]},defeatDust:{row:3,time:.38,frames:[0,1,2,3,4,5]}};
export function combatCel(c,sheet,kind,age,x,y,size,{angle=0,quiet=false,alpha=1}={}){
 const clip=clips[kind];if(!sheet||!clip||age<0||age>=clip.time)return false;
 const col=clip.frames[Math.floor(cap(age/clip.time)*6)];
 c.save();c.translate(Math.round(x),Math.round(y));if(angle)c.rotate(angle);
 c.imageSmoothingEnabled=false;c.globalAlpha*=alpha*(quiet?.78:1);
 c.drawImage(sheet,col*64,clip.row*64,64,64,-size/2,-size/2,size,size);c.restore();return true;
}
export function bladeTrail(c,sheet,event,age,quiet){
 const [dx,dy]=({up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]})[event.face];
 return combatCel(c,sheet,'bladeTrail',age,(event.at.x+.5)*32-dx*5,(event.at.y+.52)*32-5-dy*3,quiet?27:34,{angle:Math.atan2(dy,dx)-Math.PI/4,quiet});
}
