import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {polygon,stroke,rect,sample} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {LAKE_CHANNEL,lakeFloodCell} from './worldtree-journey-world.js?v=secrets194b';

const T=32,TAU=Math.PI*2;
const tile=(x,y)=>[(x+.5)*T,(y+.5)*T];
const reeds=[[3.1,5.85],[9.1,8.35],[16.4,8.3],[18.2,7.55],[21.5,5.6],[9,13.55],[4.1,9.45]];
const swim=[[18.3,8.2],[16.6,8.02],[14.2,7.7],[11.65,7.42],[11.12,5.6],[11.14,3.3],[10.25,2.16],[7.4,2.26]].map(([x,y])=>tile(x,y));
const lengths=swim.slice(1).map(([x,y],i)=>Math.hypot(x-swim[i][0],y-swim[i][1]));
const swimLength=lengths.reduce((a,b)=>a+b);
export function lakePiece(c,art,i,x,y,size=1){
 const w=Math.round(96*size);
 drawWorldObject(c,art.lakeside,i%4*96,Math.floor(i/4)*96,96,96,Math.round(x-size*48),Math.round(y-size*82),w,w);
}
function ribbon(c,pts,col,width){c.save();c.lineCap='round';c.lineJoin='round';stroke(c,pts,col,width);c.restore();}
export function lakeDepth(c,id){
 const lake=id==='lake',shore=lake?'#7bb8b2':'#6da5ac',water=lake?'#72b1b3':'#6498a5',deep=lake?'#5996a4':'#497b91';
 rect(c,0,0,800,544,shore);
 const bands=lake?[
  [[-40,86],[74,124],[179,131],[238,113],[307,137],[396,157],[522,174],[599,192],[687,181],[842,150]],
  [[-52,333],[62,313],[144,300],[223,315],[292,340],[363,345],[468,321],[572,300],[679,340],[835,326]],
  [[-40,525],[59,488],[145,470],[231,496],[329,518],[439,498],[533,473],[636,482],[719,466],[840,447]]
 ]:[
  [[-40,53],[130,72],[224,65],[303,98],[374,101],[435,119],[498,149],[553,200],[636,203],[852,178]],
  [[-48,330],[94,297],[190,307],[306,291],[354,246],[420,259],[441,333],[514,370],[613,376],[840,347]],
  [[-43,493],[88,469],[193,480],[304,450],[361,403],[402,402],[479,451],[572,475],[694,458],[843,429]]
 ];
 for(const pts of bands){ribbon(c,pts,water,lake?96:91);ribbon(c,pts,deep,lake?36:31);}
 // On the open water the snowy ridge breaks into increasingly short, upside-down reflections.
 if(lake){
  const ridge=[[320,96],[344,100],[352,106],[367,102],[389,119],[413,111],[435,136],[457,145],[478,176],[494,151],[518,134],[534,139],[556,112],[573,105],[599,109],[614,96],[636,95]];
  polygon(c,ridge,'#80bdbb');
  polygon(c,[[420,112],[434,127],[447,132],[461,147],[478,171],[489,153],[503,144],[520,128],[505,137],[490,144],[478,159],[465,143],[455,134],[448,132],[437,120]],'#9ccfc6');
  for(const [x,y,w] of [[345,107,54],[406,118,73],[449,132,53],[476,146,34],[469,159,17],[526,119,64],[568,106,41]]){
   ribbon(c,[[x-w*.45,y],[x-4,y-1],[x+w*.4,y]],water,3);
  }
 }
 for(let y=4;y<544;y+=16)for(let x=-8;x<816;x+=38){
  const n=sample(x+4,y);if(n%4===0)continue;
  const a=x+n%21,b=y+(n>>>8)%8;
  stroke(c,[[a-5,b+1],[a,b],[a+5,b],[a+10,b-1]],n%5===0?'#c3ded1':n%2?'#96c8c0':water);
  if(n%7===0)rect(c,a+13,b-1,4,1,'#d5e1cf');
 }
}
export function lakeBeyond(c,left,top,width,height){
 const x=Math.floor(left*T)-2,y=Math.floor(top*T)-2,w=Math.ceil(width*T)+4,h=Math.ceil(height*T)+4;
 if(x>=0&&y>=0&&x+w<=800&&y+h<=544)return;
 c.save();c.beginPath();c.rect(x,y,w,h);c.rect(0,0,800,544);c.clip('evenodd');
 rect(c,x,y,w,h,'#7bb8b2');
 for(let yy=Math.floor(y/16)*16;yy<y+h;yy+=16)for(let xx=Math.floor(x/38)*38;xx<x+w;xx+=38){
  if(xx>=0&&xx<800&&yy>=0&&yy<544)continue;
  const n=sample(xx+4,yy);if(n%4===0)continue;
  const a=xx+n%21,b=yy+(n>>>8)%8;
  stroke(c,[[a-5,b+1],[a,b],[a+5,b],[a+10,b-1]],n%5===0?'#c3ded1':n%2?'#96c8c0':'#72b1b3');
 }
 c.restore();
}
export function lakeBotanics(c,map,art){
 const lake=map.id==='lake';
 if(lake){
  const [x,y]=tile(17.65,7.85);lakePiece(c,art,6,x,y,.76);
  stroke(c,[[x+21,y-14],[x+23,y-13],[x+25,y-15],[x+24,y-20]],'#817456',1.5);
  for(const [i,[cx,cy]] of reeds.entries()){const [a,b]=tile(cx,cy);lakePiece(c,art,i%2?7:3,a,b,.38+(i%3)*.07);}
 }else if(map.id==='foot'){
  for(const [cx,cy] of [[4.6,8.8],[13.6,7.6],[18.4,11.8]]){const [x,y]=tile(cx,cy);lakePiece(c,art,3,x,y,.37);}
 }
}
function fish(c,x,y,angle,t,near){
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);
 const tail=Math.sin(t*9)*1.3;
 polygon(c,[[-3,0],[-7,-2+tail],[-6,tail],[-7,2+tail]],near?'#578f89':'#699e98');
 polygon(c,[[-4,0],[-2.5,-1.7],[1,-2],[4,-1],[5,0],[2,1.7],[-1,1.9]],near?'#82b9a7':'#99c6b4');
 stroke(c,[[-2,-1],[1,-1.4],[3,-.7]],'#c9ddba');rect(c,3,-.8,1,1,'#537f7e');c.restore();
}
function waterPoint(t){
 let d=Math.max(0,Math.min(1,t))*swimLength;
 for(let i=0;i<lengths.length;i++){
  if(d<=lengths[i]||i===lengths.length-1){
   const [x,y]=swim[i],[xx,yy]=swim[i+1],u=d/lengths[i];return [x+(xx-x)*u,y+(yy-y)*u,Math.atan2(yy-y,xx-x)];
  }
  d-=lengths[i];
 }
}
function wake(c,x,y,r,col){
 c.save();c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.ellipse(x,y,r,Math.max(1,r*.27),0,.08*Math.PI,.90*Math.PI);c.stroke();c.restore();
}
export function school(c,s,quiet){
 const guide=s.events.findLast(e=>e.type==='spring');
 const unvisited=!s.seen.has('gabiaHall')&&s.owned.includes('bow');
 if(guide||unvisited){
  const elapsed=guide?s.clock-guide.t:(s.clock+1.35)%8.2;
  for(let i=0;i<3;i++){
   const t=(elapsed-.45-i*.64)/4.8;if(t<0||t>1)continue;
   const [x,y,angle]=waterPoint(t),sway=quiet?0:Math.sin(t*23+i)*2;
   fish(c,x,y+sway,angle,elapsed+i,i===0);wake(c,x-Math.cos(angle)*5,y+2,4+i,'#d0e4cf');
  }
 }
 // A ring of ripples breaks around the mooring when Naia gestures. It also marks the start for a second conversation.
 const idle=guide?s.clock-guide.t:(s.clock*.22)%1;
 if(idle<1.45){const [x,y]=swim[0];wake(c,x+3,y+2,4+idle*12,'#c5ded2');}
}
export function wetArch(c,s,art,door,locked,quiet){
 const [x,y]=tile(door.x,door.y),opened=s.events.findLast(e=>e.type==='spring'&&e.opened),age=opened?s.clock-opened.t:9;
 polygon(c,[[x-22,y+8],[x-23,y-10],[x-14,y-23],[x-5,y-28],[x+8,y-27],[x+19,y-18],[x+24,y-3],[x+22,y+8]],'#718780','#526b69');
 polygon(c,[[x-13,y+7],[x-13,y-5],[x-8,y-13],[x,y-16],[x+8,y-13],[x+12,y-6],[x+14,y+7]],'#465c5d');
 lakePiece(c,art,2,x-18,y+9,.37);lakePiece(c,art,2,x+18,y+7,.37);
 for(let j=0;j<3;j++)stroke(c,[[x-10+j,y+7-j*3],[x-2,y+6-j*3],[x+9-j,y+6-j*3]],['#c8c4a6','#a5b09b','#81958a'][j],2);
 const alpha=locked?.84:Math.max(0,1-age/.82)*.84;
 if(alpha){
  c.save();c.globalAlpha=alpha;
  for(let j=0;j<3;j++){
   const split=locked?0:age*16,d=quiet?0:Math.sin(s.clock*.8+j)*2;
   ribbon(c,[[x-17-split+d,y-j*5],[x-9-split*.6,y-2-j*5],[x-2-split*.5,y-j*5]],j%2?'#b7cfbf':'#d2ddc8',4-j*.4);
   ribbon(c,[[x+1+split*.5,y-j*5],[x+8+split*.7,y-2-j*5],[x+17+split-d,y-1-j*5]],'#a9c6bb',3-j*.4);
  }
  c.restore();
 }
}
export function lakeChannel(c,s,lift,quiet){
 const {west,east,top,bottom}=LAKE_CHANNEL,x=west*T,y=top*T,w=(east-west+1)*T,h=(bottom-top+1)*T;
 c.save();c.beginPath();
 for(let yy=top;yy<=bottom;yy++)for(let xx=west;xx<=east;xx++)if(lakeFloodCell({x:xx,y:yy}))c.rect(xx*T,yy*T,T,T);
 c.clip();
 // Damp stones stay under the receding water, so the opened ford reads as a
 // continuous three-tile shore rather than a door floating over grass.
 rect(c,x,y,w,h,'#b5b497');
 for(let yy=y+5;yy<y+h;yy+=13)for(let xx=x+6;xx<x+w;xx+=17){
  const n=sample(xx,yy),a=xx+n%7,b=yy+(n>>>5)%5;
  polygon(c,[[a-5,b],[a-3,b-3],[a+3,b-3],[a+5,b],[a+2,b+2],[a-4,b+2]],n%2?'#c9c4a3':'#a3ab91');
  stroke(c,[[a-3,b-2],[a+2,b-2]],'#ddd4ae');
 }
 const waterTop=y+h*lift;
 if(lift<1){
  rect(c,x,waterTop,w,y+h-waterTop,'#72b1ae');
  rect(c,x+T+3,waterTop,13,y+h-waterTop,'#619da5');
  for(let i=0;i<7;i++){
   const yy=y+8+i*14+(quiet?0:Math.sin(s.clock*2+i)*1.5);if(yy<waterTop)continue;
   const xx=x+9+(i%3)*14;
   ribbon(c,[[xx-5,yy],[xx,yy+1],[xx+9,yy]],i%2?'#b2d0bd':'#8fc1b6',1.5);
  }
  if(lift>0)ribbon(c,[[x,waterTop],[x+17,waterTop+1],[x+38,waterTop-1],[x+w,waterTop]],'#dae2c7',2);
 }
 c.restore();
}
export function lakeLock(c,s,art,rail,lift){
 const x=(rail.gate.x+.5)*T,top=LAKE_CHANNEL.top*T,bottom=(LAKE_CHANNEL.bottom+1)*T;
 // Foundations sit beyond the walkable ford. All leaves retract to the north
 // bank; an open channel never contains a painted, non-colliding gatepost.
 for(let i=0;i<6;i++){
  const yy=(top+8+i*16)*(1-lift)+(top-15)*lift;
  c.save();c.translate(x,yy);c.rotate(Math.PI/2);lakePiece(c,art,5,0,4,.23);c.restore();
 }
 lakePiece(c,art,4,x-1,top-3,.41);lakePiece(c,art,4,x+1,bottom+40,.41);
}
