import {drawWorldObject,OBJECT_EDGE} from './worldtree-object-ink.js?v=focus187';
import {rect,polygon,stroke,sample,banks,bankRim,craft,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {erpin,twinkle} from './worldtree-journey-scenery.js?v=weapon241';
import {GLASS_RAIL,carriageX} from './worldtree-glass.js?v=reflect247';
import {DIRECTIONS} from './worldtree-world.js?v=relic23';
import {WINDOWS,windowLive} from './worldtree-crown.js?v=reflect247';
import {crownReturnReady} from './worldtree-crown-return.js?v=volley252';

const T=32,TAU=2*Math.PI,px=p=>[(p.x+.5)*T,(p.y+.5)*T];
const names='tree throne font socket fountain pane column table altar seat rose lyre glassCart leafWindow seedWindow crest'.split(' ');
const rooms=new Set(['palaceGarden','throneHall','sunPorch','nave']);
export const courtScene=id=>rooms.has(id);
export function courtPiece(c,art,key,x,y,scale=1){
 const i=names.indexOf(key),size=Math.round(128*scale);
 drawWorldObject(c,art.court,i%4*128,Math.floor(i/4)*128,128,128,Math.round(x-size/2),Math.round(y-110*scale),size,size);
}
function columnOpacity(p,x,y,scale){
 if(!p||p.y>=(y-27)/T)return 1;
 // The unchanged 128px source cell has visible bounds (47,33)-(83,114).
 // Compare its painted shaft with Butter's interpolated head/body, not an
 // entire transparent atlas cell or just the tile occupied by her feet.
 const size=Math.round(128*scale),left=Math.round(x-size/2),top=Math.round(y-110*scale);
 const hx=(p.x+.5)*T,hy=(p.y+.88)*T;
 const w=Math.max(0,Math.min(hx+15,left+83/128*size)-Math.max(hx-15,left+47/128*size));
 const h=Math.max(0,Math.min(hy-10,top+114/128*size)-Math.max(hy-44,top+33/128*size));
 return 1-.78*Math.min(1,w*h/(30*34*.5));
}
const treeBands=[[43,99],[31,111],[23,117],[14,128],[5,128],[3,127],[2,127],[5,124],[19,115],[49,89],[50,74],[48,79],[34,95],[28,102]];
function treeOpacity(p,o,x,y,scale){
 if(!p||p.y>=o.y)return 1;
 // Eight-source-pixel bands follow the original tree's alpha>=64 outline,
 // including its narrow upper corners. The canopy reaches the outer paving.
 // Follow the interpolated head/body instead of a fixed tile-distance switch.
 const size=Math.round(128*scale),left=Math.round(x-size/2),top=Math.round(y-110*scale);
 const hx=(p.x+.5)*T,hy=(p.y+.88)*T,k=size/128;let overlap=0;
 for(let i=0;i<treeBands.length;i++){
  const [a,b]=treeBands[i];
  const w=Math.max(0,Math.min(hx+15,left+b*k)-Math.max(hx-15,left+a*k));
  const h=Math.max(0,Math.min(hy-10,top+(i+1)*8*k)-Math.max(hy-44,top+i*8*k));
  overlap+=w*h;
 }
 return 1-.78*Math.min(1,overlap/(30*34*.5));
}
function ellipse(c,x,y,rx,ry,fill,edge){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=OBJECT_EDGE;c.lineJoin='round';c.stroke();}
}
function diamond(c,x,y,w,h,fill,edge){polygon(c,[[x,y-h],[x+w,y],[x,y+h],[x-w,y]],fill,edge);}
function leaf(c,x,y,dx,dy,fill){
 polygon(c,[[x,y],[x+dx*.44-dy*.21,y+dy*.44+dx*.21],[x+dx,y+dy],[x+dx*.62+dy*.18,y+dy*.62-dx*.18]],fill);
}
const marble={dark:'#757983',rock:'#a5a8a7',lip:'#d9d6c7'};
function flagstones(c,clip,light=false){
 c.save();c.clip(clip);rect(c,0,0,800,544,light?'#d3d2c9':'#d0cdbc');
 const rows=[0,18,39,55,78];for(let base=-4;base<544;base+=78)for(let r=0;r<4;r++){
  const y=base+rows[r],h=rows[r+1]-rows[r],offset=(Math.floor((base+4)/78)*11+r*17)%43;
  for(let x=-48+offset;x<803;x+=45){
   const k=sample(x,y);polygon(c,[[x+2,y+1],[x+42,y],[x+44,y+2],[x+43,y+h-2],[x+6,y+h-1],[x+1,y+h-3]],light?['#dbd8cd','#d4d4ca','#d5d5cb','#d2d2c9'][k%4]:['#d6d0bd','#d1ccb8','#d9d4c4','#ceccb9'][k%4]);
   if(k%4===1)stroke(c,[[x+8,y+2],[x+17,y+1],[x+25,y+2]],'#e2decc');
   if(k%7===0)stroke(c,[[x+27,y+h-1],[x+31,y+h-4],[x+34,y+h-4],[x+36,y+h-6]],light?'#c0c3bb':'#c2bdab');
  }
 }
 c.restore();
}
function arch(c,x,base,width,height){
 const L=x-width/2,R=x+width/2,top=base-height;
 polygon(c,[[L-5,base],[L-5,top+19],[L+1,top+11],[x-8,top+5],[x,top-3],[x+9,top+5],[R,top+13],[R+5,top+23],[R+5,base]],'#adb1b1','#828b93');
 polygon(c,[[L,base],[L,top+22],[L+5,top+14],[x,top+3],[R-6,top+13],[R,top+23],[R,base]],'#7c8790');
 stroke(c,[[L-4,top+24],[L+1,top+15],[x,top],[R-1,top+15],[R+4,top+23]],'#e0dcca',2);
 for(const side of [-1,1]){
  const xx=x+side*(width/2+2);rect(c,xx-4,base-5,8,4,'#c4c5b8');rect(c,xx-4,top+23,8,3,'#d3d2bf');
 }
}
function galleryWall(c,art,x,y,w,h,spacing=74){
 rect(c,x,y,w,h,'#a7aeb1');rect(c,x,y+3,w,3,'#d0d1c7');
 for(let yy=y+13;yy<y+h-4;yy+=13){
  stroke(c,[[x,yy],[x+w,yy]],yy%2?'#acb4b6':'#99a1a7');
  for(let xx=x+((yy-y)%3)*13+6;xx<x+w;xx+=44)rect(c,xx,yy-8,1,8,'#a0a8ad');
 }
 rect(c,x,y+h-9,w,9,'#9ba4a8');rect(c,x,y+h-10,w,2,'#d3d1c5');
 for(let xx=x+spacing/2;xx<x+w-6;xx+=spacing)courtPiece(c,art,'pane',xx,y+h-7,Math.min(1.04,(h-6)/105));
}
function grass(c){
 rect(c,0,0,800,544,'#9cac87');
 for(let y=3;y<544;y+=16)for(let x=3;x<800;x+=23){
  const k=sample(x,y),xx=x+k%11,yy=y+(k>>>6)%8;if(k%4===0)continue;
  if(k%3===0)polygon(c,[[xx-6,yy],[xx-4,yy-3],[xx,yy-3],[xx+3,yy-5],[xx+8,yy-4],[xx+11,yy-1],[xx+6,yy+1],[xx+2,yy+1],[xx-1,yy+3]],'#a5b48e');
  else stroke(c,[[xx,yy],[xx+2,yy-1],[xx+5,yy-1]],'#8c9f7f');
 }
}
function lanternRail(c,x,y,w){
 for(let a=x;a<x+w;a+=26){
  stroke(c,[[a,y-4],[a+9,y-1],[a+18,y-1],[a+26,y-5]],'#c8baa1',1);
  rect(c,a-2,y-8,4,11,'#899691');ellipse(c,a,y-8,3,2,'#cfbd91');
 }
}
function eastCloister(c){
 // The northern wall stands just beyond the walkable lip. The return wall
 // contains the chapel door; the two pieces of glass belong to this gallery.
 const left=639,right=742,base=259;
 polygon(c,[[left-3,base],[left-2,218],[left+9,203],[right-11,201],[right+4,210],[right+5,base]],'#acb5ad','#87958d');
 for(let y=218;y<base;y+=9){
  stroke(c,[[left,y],[right,y-2]],'#a1aca5');
  for(let x=left+5+(y%3)*7;x<right-3;x+=25)rect(c,x,y-5,1,5,'#98a59c');
 }
 polygon(c,[[left-11,216],[left+3,203],[left+23,194],[right-10,192],[right+12,204],[right+8,211],[left+7,212]],'#8e9e96','#7c8e87');
 for(const [x,high] of [[647,9],[670,13],[694,16],[721,12]])stroke(c,[[x,207],[x+7,207-high]],'#a8b8aa');
 stroke(c,[[left-6,217],[left+7,212],[right+7,211]],'#d0d3bd',3);
 stroke(c,[[left,255],[right+3,254]],'#d8dac6',3);
 // The north and south stretches end on opposite sides of the chapel threshold.
 for(const [top,bottom] of [[254,287],[325,371]]){
  polygon(c,[[732,top],[745,top-9],[748,bottom-9],[737,bottom+2],[732,bottom]],'#9daaa0','#88988f');
  for(let y=top+5;y<bottom;y+=12)stroke(c,[[736,y],[746,y-6]],'#b9c3b0');
  stroke(c,[[733,bottom],[734,top+1],[745,top-7]],'#d3d6bf',3);
 }
 // Shallow rebates below each opening support the stained-glass sills.
 for(const [x,y] of [[656,269],[725,354]]){
  polygon(c,[[x-21,y+3],[x-18,y-18],[x-13,y-25],[x,y-32],[x+14,y-25],[x+21,y-16],[x+23,y+3]],'#aab4a7','#92a292');
  stroke(c,[[x-21,y+3],[x+23,y+3]],'#d5d4ba',3);
 }
 for(const [x,y] of [[649,212],[654,215],[705,209],[730,221],[743,269]]){
  stroke(c,[[x-1,y-3],[x+3,y+4],[x+2,y+9]],'#899a84');
  leaf(c,x+1,y+3,-4,3,'#9daf8e');leaf(c,x+3,y+5,5,1,'#929f81');
 }
}
function royalGarden(c,map,art){
 grass(c);
 galleryWall(c,art,33,19,727,91);
 for(const [a,b,sc] of [[92,143,.72],[245,107,.72],[565,113,.54],[713,150,.75],[102,454,.72],[701,461,.75]]){
  // Trees outside the colonnade share the canopy; their smaller shadows stay behind its stone curb.
  courtPiece(c,art,'tree',a,b,sc);
 }
 const land=(x,y)=>map.tiles[y]?.[x]==='.';
 const frame=banks(c,map,land,marble,4,map.exits.filter(e=>e.to==='hub'));
 flagstones(c,frame.clip);bankRim(c,frame,'#e2dcc6');eastCloister(c);
 // The old tree sits in a raised oval of turf, as in the original inner court.
 const x=368,y=254;ellipse(c,x,y+6,83,35,'#9a9d8e');ellipse(c,x,y+1,84,34,'#e1d9bb','#a5a894');
 ellipse(c,x,y-1,77,29,'#91a581','#b4bd97');ellipse(c,x-4,y-6,64,21,'#a0b784');
 for(let i=0;i<29;i++){const a=i*TAU/29;rect(c,x+Math.cos(a)*80,y+Math.sin(a)*31,2,2,'#b5b59b');}
 for(const [a,b] of [[299,256],[426,254],[402,238],[337,272]])craft(c,art,'daisy',a,b,.55);
 lanternRail(c,311,229,108);
 for(const a of [224,511])courtPiece(c,art,'column',a,109,.64);
 for(let i=0;i<3;i++)rect(c,605+i,307+i*3,104-i*2,2,'#aeb5a7');
}
function carpet(c,pts,width){
 c.lineJoin='round';c.lineCap='butt';stroke(c,pts,'#9a8d86',width+6);stroke(c,pts,'#d1b484',width+3);
 stroke(c,pts,'#9f5c61',width);stroke(c,pts,'#b46b69',width-5);
 c.save();c.setLineDash([3,11]);stroke(c,pts,'#bd7770',2);c.restore();
}
function flag(c,x,y,high){
 stroke(c,[[x-16,y],[x+16,y]],'#a09077',3);
 polygon(c,[[x-12,y+2],[x+12,y+2],[x+11,y+high-5],[x+6,y+high-6],[x,y+high],[x-6,y+high-6],[x-11,y+high-5]],'#99b0a2','#7d938a');
 stroke(c,[[x-8,y+5],[x-8,y+high-8],[x,y+high-4],[x+8,y+high-8],[x+8,y+5]],'#d5c49b');
 diamond(c,x,y+15,3,5,'#e7d2a3');
}
function cloisterShell(c,map,art){
 const church=map.id==='nave',hall=map.id==='throneHall',ground=(x,y)=>map.tiles[y]?.[x]==='.';
 // The playable floor meets masonry on each north edge. Windows rest on
 // those sills, including the high altar, alcoves and recessed side doors.
 rect(c,0,0,800,544,church?'#7e8991':'#888d90');
 for(let y=1;y<544;y+=16){
  const offset=y%3*17;
  for(let x=-52+offset;x<800;x+=49){
   const k=sample(x,y);polygon(c,[[x+1,y+1],[x+46,y],[x+48,y+3],[x+47,y+14],[x+3,y+15],[x,y+12]],k%4===0?'#8e9698':k%4===1?'#899397':'#848f94');
  }
 }
 for(let ty=0;ty<17;ty++)for(let tx=0;tx<25;tx++){
  if(!ground(tx,ty)||ground(tx,ty-1))continue;
  let end=tx+1;while(ground(end,ty)&&!ground(end,ty-1))end++;
  const x=tx*T,y=ty*T,w=(end-tx)*T,h=ty<=5?92:ty<=8?65:39;
  rect(c,x-3,y-h-2,w+6,h+4,'#8b969c');rect(c,x,y-h,w,h,'#a7afb2');
  for(let yy=y-h+6;yy<y-4;yy+=13){
   const offset=Math.abs(yy)%3*11;
   rect(c,x,yy,w,1,'#a0a9aa');
   for(let xx=x+offset;xx<x+w;xx+=34)rect(c,xx,yy-7,1,7,'#96a1a5');
  }
  rect(c,x,y-h,w,3,'#cbd0c5');
  rect(c,x,y-12,w,12,'#9ca5a6');rect(c,x,y-12,w,2,'#d3d5c7');rect(c,x,y-3,w,3,'#858e91');
  const width=end-tx;
  if(ty<=8&&width>=2){
   const count=Math.max(1,Math.floor(w/(church?76:64))),spacing=w/count;
   for(let i=0;i<count;i++){
    const a=x+spacing*(i+.5),sz=Math.min((h-9)/104,(spacing-11)/70);
    courtPiece(c,art,'pane',a,y-6,sz);
    if(church||hall){
     const yy=y-h+12;
     c.beginPath();c.moveTo(a-spacing/2,yy+18);c.quadraticCurveTo(a-spacing*.35,yy+4,a,yy-6);
     c.quadraticCurveTo(a+spacing*.38,yy+4,a+spacing/2,yy+18);c.strokeStyle='#959fa5';c.lineWidth=3;c.stroke();
    }
   }
  }else if(width>=2){
   for(let a=x+10;a<x+w-8;a+=24){
    rect(c,a,y-23,13,9,'#97a1a2');stroke(c,[[a,y-15],[a,y-23],[a+11,y-23]],'#bbbfba');
   }
  }
  for(const side of [x,x+w-3]){rect(c,side,y-h+3,3,h-4,'#a0aaad');rect(c,side+1,y-h+5,1,h-11,'#cad0c5');}
  tx=end-1;
 }
 // Darker buttress faces give the two side aisles solid, vertical edges.
 for(let y=1;y<16;y++)for(let x=1;x<24;x++)if(ground(x,y)){
  for(const dir of [-1,1])if(!ground(x+dir,y)){
   const edge=(x+(dir>0?1:0))*T,side=edge+dir*7;
   polygon(c,[[edge,y*T-4],[side,y*T+2],[side,(y+1)*T+6],[edge,(y+1)*T]],dir<0?'#929b9e':'#9fa6a4');
   stroke(c,[[side,y*T+3],[side,(y+1)*T+5]],'#76838a');
  }
 }
}
function interior(c,map,art){
 const church=map.id==='nave',hall=map.id==='throneHall',porch=map.id==='sunPorch';
 cloisterShell(c,map,art);
 const field=(x,y)=>map.tiles[y]?.[x]==='.',frame=banks(c,map,field,marble,3);
 flagstones(c,frame.clip,true);bankRim(c,frame,'#e4dfc8');
 c.save();c.clip(frame.clip);
 if(hall){
  carpet(c,[[400,478],[400,157]],52);
  for(let i=0;i<6;i++){
   const y=191-i*6,w=94-i*7;rect(c,400-w/2,y,w,6,i%2?'#a9a9a0':'#d8d3be');
   rect(c,380+i/2,y,40-i,6,i%2?'#9c595e':'#ba756f');rect(c,379+i/2,y,2,6,'#d4b080');
  }
 }else if(church){
  for(let yy=140;yy<460;yy+=51){
   diamond(c,400,yy,15,8,'#b7beb2');diamond(c,400,yy,11,5,'#d8d8c5');
   leaf(c,394,yy,8,-4,'#a6b5a2');
  }
 }else{
  for(const [x,y] of [[228,310],[306,245],[471,249],[557,264]])diamond(c,x,y,9,5,'#bec5b6');
 }
 // Tall windows throw light diagonally across the floor.
 for(let i=0;i<3;i++){
  const x=186+i*137,y=107+i%2*3;
  polygon(c,[[x,y],[x+18,y+1],[x+110,y+171],[x+72,y+166]],church?'#f7f5dd51':'#fff4d83b');
  polygon(c,[[x+23,y],[x+29,y],[x+123,y+169],[x+113,y+170]],'#f8f3dc30');
 }
 c.restore();
 if(hall){
  courtPiece(c,art,'throne',400,171,1.02);flag(c,325,48,42);flag(c,475,48,42);
 }else if(church){
  for(const a of [335,463])courtPiece(c,art,'lyre',a,119,.75);
 }else if(porch){
  for(const x of [335,532])flag(c,x,104,31);
 }
}
export function courtFloor(c,map,art){if(map.id==='palaceGarden')royalGarden(c,map,art);else interior(c,map,art);}
function smallDoor(c,x,y,locked){
 c.save();c.translate(x,y);
 arch(c,0,6,23,27);
 if(locked){
  for(let i=-8;i<=8;i+=5){rect(c,i,-9,2,15,'#a99976');}
  rect(c,-11,-6,22,3,'#ab9772');diamond(c,0,-5,3,4,'#d3be8d');
 }else{for(let i=0;i<3;i++)rect(c,-13-i,5+i*2,26+i*2,2,i%2?'#a3a8a1':'#dedac2');}
 c.restore();
}
export function courtDoor(c,s,art,e,locked){
 const [x,y]=px(e);
 if(!courtScene(s.scene))return false;
 if(s.scene==='palaceGarden'&&e.to==='throneHall'){
  arch(c,x,y+5,37,49);courtPiece(c,art,'crest',x,y-21,.68);
  for(let i=0;i<3;i++)rect(c,x-18-i,y+4+i*3,36+2*i,3,i===1?'#aaafa4':'#e0dcc6');
 }else if(e.face==='down'){
  for(let i=0;i<4;i++)rect(c,x-16-i,y+i*3,32+i*2,3,i%2?'#b7b9ac':'#e4deca');
 }else{
  if(e.face==='left'||e.face==='right'){
   sideDoor(c,x,y,e.face,locked,{floor:'#c9c8b5',stone:'#abb4a9',edge:'#818d8a',light:'#e4dfc8',shade:'#636e70'});
  }else smallDoor(c,x,y,locked);
  if(s.scene==='palaceGarden'&&e.to==='nave'){
   rect(c,x-9,y-18,18,4,'#a59c81');rect(c,x-8,y-18,16,1,'#d2c5a0');
   diamond(c,x-4,y-16,2.4,2.7,s.court.north?'#cfe2b5':'#93a291');
   diamond(c,x+4,y-16,2.2,2.7,s.court.east?'#efc0a6':'#ab9890');
   const sparkle=s.events.findLast(hit=>hit.type==='litWindow'),age=sparkle?s.clock-sparkle.t:2;
   if(locked||age<.55){
    const u=locked?0:Math.min(1,age/.55),length=14*(1-u);
    stroke(c,[[x-8,y-3-u*3],[x-8+length,y-3-u*3]],'#887a65',3.1);
    stroke(c,[[x-8,y-4-u*3],[x-8+length,y-4-u*3]],'#cfba88',1.2);
   }
  }
 }
 return true;
}
function brassChannel(c,start,end){
 const a=px(start),b=px(end);stroke(c,[a,b],'#aba995',4);stroke(c,[a,b],'#cfbf96',2);
 const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(let n=17;n<len-9;n+=33){const x=a[0]+dx*n,y=a[1]+dy*n;stroke(c,[[x-dy*2,y+dx*2],[x+dx*3,y+dy*3],[x+dy*2,y-dx*2]],'#b2aa90');}
}
function mirrorFloor(c,s){
 const w=WINDOWS[s.scene];if(!w)return;
 brassChannel(c,w.source,w.inlay);brassChannel(c,w.inlay,w.socket);const [x,y]=px(w.inlay);
 const active=windowLive(s,w),complete=s.court[w.flag];
 diamond(c,x,y,12,6,'#a5aa9d','#929b93');diamond(c,x,y,9,4,active?'#d8c497':complete?'#b9ca9f':'#bcbca6');
 leaf(c,x-4,y+2,8,-5,active?'#f3dca3':'#9fae97');
 if(s.scene==='palaceGarden'){
  const {left,right,leaf:window,y:ry}=GLASS_RAIL,[a,b]=px({x:left,y:ry}),[z]=px({x:right,y:ry});
  brassChannel(c,{x:right,y:ry},window);
  for(const h of [6,13]){
   stroke(c,[[a-10,b+h],[z+10,b+h]],'#9c967e',2.8);stroke(c,[[a-10,b+h-1],[z+10,b+h-1]],'#d0c4a2');
  }
  for(const xx of [a-9,a+9,a+31,z-9,z+9])stroke(c,[[xx,b+5],[xx+1,b+13]],'#a59478',1.6);
  for(const end of [a-13,z+13])polygon(c,[[end-2,b+4],[end,b+2],[end+3,b+4],[end+3,b+14],[end-2,b+14]],'#b4a085','#91856e');
  diamond(c,z,b+1,5,3,'#9cac94','#87977f');
  for(const [lit,at,col,edge,sign] of [[s.court.north,window,'#adcaa46b','#a3ba9988',-1],[s.court.east,w.socket,'#e0b6a369','#ceac9d88',1]]){
   if(!lit)continue;const [sx,sy]=px(at),base=sy+10;
   polygon(c,[[sx-7,base],[sx+6,base-2],[sx+sign*3-1,base+8],[sx-13+sign*2,base+12],[sx-21,base+12]],col);
   stroke(c,[[sx+1,base+1],[sx-6,base+5],[sx-15,base+10]],edge,1.2);
   stroke(c,[[sx-7,base+6],[sx-8,base+9]],edge);
  }
 }
 if(active&&s.nextRay-s.clock<.55&&!s.ray){
  const [a,b]=px(w.source),r=2+Math.sin(Math.max(0,.55-(s.nextRay-s.clock))*5)*2;twinkle(c,a,b-18,r,'#fce4a6');
 }
}
export function prismActor(c,s,art,quiet){
 if(s.scene!=='palaceGarden')return null;
 return glassCartActor(c,art,{x:carriageX(s),row:GLASS_RAIL.y,clock:s.clock,move:s.prismMove,locked:s.court.procession},quiet);
}
export function glassCartActor(c,art,{x,row,clock,move:m,locked},quiet){
 const ground=(row+.88)*32;
 return {y:row+.02,paint:()=>{
  const cx=(x+.5)*32;courtPiece(c,art,'glassCart',cx,ground,.77);
  if(m){
   const u=Math.max(0,Math.min(1,(clock-m.start)/m.duration)),angle=(quiet?0:u)*Math.PI*2;
   for(const dx of [-11,12]){
    const ax=cx+dx,ay=ground-.8;stroke(c,[[ax-Math.cos(angle)*2,ay-Math.sin(angle)*1.8],[ax+Math.cos(angle)*2,ay+Math.sin(angle)*1.8]],'#eee0bc');
   }
  }
  if(locked){rect(c,cx-2,ground,4,2,'#8b7c68');rect(c,cx-1,ground+1,2,2,'#b6a67f');}
 }};
}
export function courtRayInAir(c,r){
 if(!r)return;const [a,b]=px(r),[dx,dy]=DIRECTIONS[r.face],h=b-18;
 const tint=r.face==='up'&&r.turned?'#c4dac0':r.split?'#e9b8a9':'#eed19a';
 ellipse(c,a,b+10,5,1.8,'#9c936e39');
 for(let i=1;i<=5;i++){
  const radius=3-i*.38;ellipse(c,a-dx*i*2.9,h-dy*i*2.9,radius,radius*.73,i<3?(r.split?'#d9a69dab':'#d9c29ca8'):'#c1c59e55');
 }
 if(r.face==='up'&&r.turned){
  polygon(c,[[a-3.2,h+3],[a-3,h-1],[a,h-4],[a+4.2,h-5],[a+3.3,h],[a+.5,h+3.5]],tint,'#799786');
  stroke(c,[[a-2,h+2],[a+2,h-3]],'#f5f1cb');
 }else{
  diamond(c,a,h,r.split?4:4.9,r.split?6:5.3,tint,r.turned?'#a18179':'#a18768');diamond(c,a-1,h-1,2.1,2.6,'#fff0cf');
 }
}
export function courtLight(c,s){
 if(!WINDOWS[s.scene])return;courtRayInAir(c,s.ray);courtRayInAir(c,s.leafRay);
}
function cake(c,x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);ellipse(c,0,0,10,3,'#e8e1c8','#a89a88');
 polygon(c,[[-6,-2],[-6,-8],[2,-12],[8,-8],[7,-2],[0,0]],'#d4ac87','#9e8174');
 stroke(c,[[-5,-5],[0,-3],[6,-5]],'#f4d5b0',2);polygon(c,[[-6,-8],[1,-12],[8,-8],[1,-5]],'#f8e5c6','#c9ab91');
 ellipse(c,2,-11,2,3,'#b97973');c.restore();
}
export function courtUnder(c,s){
 if(!courtScene(s.scene))return;mirrorFloor(c,s);
 if(s.scene==='throneHall'&&!s.owned.includes('crown')){
  const calm=s.calm;
  for(let i=0;i<3;i++){
   const a=s.clock*.36+i*TAU/3,x=400+Math.cos(a)*(23+calm*7),y=179+Math.sin(a)*8-calm*5;
   c.save();c.globalAlpha=(.59+.1*Math.sin(s.clock*2+i))*(1-calm);
   cake(c,x,y,.66+i%2*.07);c.restore();
  }
 }
}
export function courtProp(c,s,art,o,x,y,face,p=s.p){
 if(o.kind==='choirBench'){
  ellipse(c,x,y,20,3,'#7e777554');
  polygon(c,[[x-19,y-9],[x-16,y-16],[x+15,y-16],[x+19,y-12],[x+17,y-7],[x+15,y-7],[x+16,y-3],[x+12,y-1],[x+10,y-6],[x-12,y-6],[x-14,y-1],[x-17,y-2]],'#a48a73','#7d7069');
  stroke(c,[[x-16,y-13],[x+14,y-13]],'#d3b696',2);stroke(c,[[x-17,y-8],[x+16,y-8]],'#826e62');return true;
 }
 if(o.kind==='royalErpin'){
  const crowned=s.owned.includes('crown'),giving=!crowned&&s.calm>.28;
  erpin(c,art,x,y,47,face,s.clock,crowned?'home':giving?'offer':'worn',s.calm);
  return true;
 }
 if(o.kind==='leafSocket'||o.kind==='lightSocket'&&s.scene==='palaceGarden'){
  const isLeaf=o.kind==='leafSocket',lit=s.court[isLeaf?'north':'east'],scale=isLeaf?.86:.64;
  if(!isLeaf){x+=6;y+=9;}
  courtPiece(c,art,isLeaf?'leafWindow':'seedWindow',x,y,scale);
  if(lit){
   const mid=y-32*scale;diamond(c,x,mid,4,6,isLeaf?'#cadfba':'#edc5a5','#a9ad91');twinkle(c,x-1,mid-2,2,'#fff3cf');
   for(let i=0;i<4;i++)rect(c,x+(i-1.5)*3,mid+9+i%2,2,1,isLeaf?'#b9c8a5':'#d3b29c');
  }
  return true;
 }
 const piece={courtyardTree:'tree',fountain:'fountain',lightFont:'font',lightSocket:'socket',teaTable:'table',altar:'altar',kneeler:'seat',courtColumn:'column',courtRose:'rose'}[o.kind];
 if(!piece)return false;
 const scale=piece==='tree'?1.12:piece==='table'?.88:piece==='font'||piece==='socket'?.83:piece==='altar'?1:piece==='column'?.95:.85;
 c.save();
 if(piece==='tree')c.globalAlpha*=treeOpacity(p,o,x,y,scale);
 if(piece==='column')c.globalAlpha*=columnOpacity(p,x,y,scale);
 courtPiece(c,art,piece,x,y,scale);c.restore();
 if(piece==='table'&&s.owned.includes('crown'))cake(c,x-3,y-22,.53);
 if(piece==='socket'&&s.court[WINDOWS[s.scene].flag]){
  const cy=y-26;diamond(c,x,cy,4,7,'#d0dfb1','#abb78d');twinkle(c,x-1,cy-2,2,'#fcf1be');
 }
 if(piece==='altar'){
  for(let i=0;i<6;i++)diamond(c,x-16+i*6,y-6,2,2,i<s.owned.length?'#ebcc96':'#929589');
 }
 return true;
}
export function browCrown(c,s,x,y){
 const side=s.face==='left'?-1:s.face==='right'?1:0;
 const dy=s.motion?Math.round(Math.sin(s.clock*17))*.6:0,base=y-29+dy,w=side?11:15;
 c.save();c.translate(Math.round(x+side*2),Math.round(base));
 polygon(c,[[-w,1],[-w+1,-2],[-w*.5,-2],[0,-5],[w*.46,-2],[w-1,-2],[w,0],[w-3,2],[w*.37,0],[0,-1],[-w*.5,0],[-w+3,2]],'#e2bb76','#906c54');
 stroke(c,[[-w+2,-1],[-w*.55,-1],[0,-4],[w*.45,-1]],'#f9dda0',1);diamond(c,0,-2,2,2,s.focus?'#fff2c0':'#d6d8be');
 c.restore();
}
export function facetLight(c,s,p){
 if(s.focus){
  const [x,y]=px(p),[dx,dy]=DIRECTIONS[s.face];const mx=x+dx*8,my=y-18+dy*5;
  ellipse(c,mx,my,dx?2:8,dx?7:3,'#f6db9ba3');twinkle(c,mx,my,3,'#ffebae');
  if(crownReturnReady(s))for(const side of [-1,1])twinkle(c,mx-dy*side*7,my+dx*side*7,2.5,'#f3ffe1');
  stroke(c,[[mx+dx*5-dy*3,my+dy*5+dx*3],[mx+dx*11,my+dy*11],[mx+dx*5+dy*3,my+dy*5-dx*3]],'#dab777',1.5);
 }
 for(const e of s.events){
  if(!['returnLight','crownGuard','litWindow','sunDust','quietCrown','recognized','leafGlow','splitGlass','glassSeat'].includes(e.type))continue;
  const age=s.clock-e.t,life=e.type==='crownGuard'?.22:.67;if(age>life)continue;const [x,y]=px(e.at),r=(e.type==='litWindow'?9:3)+age*24;
  c.save();c.globalAlpha=1-age/life;
  for(let i=0;i<6;i++){
   const a=i*TAU/6+age*.4,xx=x+Math.cos(a)*r,base=e.type==='glassSeat'?y+6:y-18,yy=base+Math.sin(a)*r*.65-age*6;
   twinkle(c,xx,yy,i%2?1.3:2.2,e.type==='sunDust'?'#d9cc9c':e.type==='crownGuard'?'#e6f4cb':'#ffe6a0');
  }
  c.restore();
 }
}
