import {drawWorldObject,OBJECT_EDGE} from './worldtree-object-ink.js?v=focus187';
import {alongPassage,distanceToEdge} from './worldtree-passages.js?v=secrets194b';
// All field objects share Butter's top-left light and a pivot on the collision cell.
const T=32, CELL=64, PIVOT=58;
const pieces='grass0 grass1 grass2 stubble daisy ashBloom bulrush lilies campCot nightdesk stove bookbay witchBanner sconce gearbox winchSpool oreCrate mineLamp sluiceWeight mooring breadCart bun coinFace coinSide witchGate fallenLintel singedBooks royalFinger orchardTag fordGauge ridgeCairn workDocket appleTrug freightCase turnoutBody trackInlay letterOpen breadServed ferryShade ferryGlow letterFold docketPaid gateMass'.split(' ');
const index=new Map(pieces.map((key,i)=>[key,i]));
export function craft(c,art,key,x,feet,scale=1){
 const i=index.get(key),size=Math.round(CELL*scale);
 // Light pools and track markings remain part of the ground/effects treatment.
 const paint=key==='ferryGlow'||key==='ferryShade'||key==='trackInlay'?(...args)=>c.drawImage(...args):(...args)=>drawWorldObject(c,...args);
 paint(art.craft,i%8*CELL,Math.floor(i/8)*CELL,CELL,CELL,Math.round(x-size/2),Math.round(feet-PIVOT*scale),size,size);
}
const fieldGoods={
 sign:['royalFinger',.91],orchardPost:['orchardTag',.91],fordSign:['fordGauge',.89],falls:['fordGauge',.93],
 foot:['ridgeCairn',.92],trailCairn:['ridgeCairn',.92],fruitCrate:['appleTrug',.79],railCrate:['freightCase',.84],
 ferryRing:['mooring',.9],cot:['campCot',1],workTicket:['workDocket',.93],breadCart:['breadCart',.95]
};
export function fieldProp(c,s,art,kind,x,feet,scale){
 const prop=fieldGoods[kind];if(!prop)return false;
 let [key,size]=prop;
 if(kind==='workTicket'&&s.rig.freight)key='docketPaid';
 if(kind==='breadCart'&&s.purse.bun)key='breadServed';
 craft(c,art,key,x,feet,scale??size);return true;
}
export function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);}
// A side opening shows the floor between its jambs. The visible tread ends
// at the lip of the wall in the same direction as the step that crosses it.
export function sideDoor(c,x,y,face,locked,pal){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face==='left'?-1:1,1);
 polygon(c,[[-20,7],[1,-2],[15,-8],[19,5],[3,15],[-17,17]],pal.floor,pal.edge);
 polygon(c,[[0,-4],[1,-22],[6,-29],[15,-33],[23,-30],[24,0],[16,8],[16,-23],[12,-24],[8,-20],[7,-7]],pal.stone,pal.edge);
 polygon(c,[[6,-7],[7,-19],[12,-26],[17,-27],[17,3],[9,7],[-1,9]],pal.shade);
 for(const a of [-13,-6,1])stroke(c,[[a,4],[a+1,13]],pal.light,1.5);
 stroke(c,[[0,-6],[2,-22],[7,-28],[15,-32],[21,-30]],pal.light,2);
 polygon(c,[[15,5],[23,0],[24,11],[17,16],[13,15]],pal.stone,pal.edge);
 stroke(c,[[14,7],[22,2]],pal.light,2);
 if(locked){
  for(const a of [2,8,14])stroke(c,[[a,-14-(a>>2)],[a,8-(a>>1)]],pal.stone,3);
  stroke(c,[[0,1],[15,-7]],pal.edge,4);rect(c,6,-5,4,5,'#dec189');
 }
 c.restore();
}
export function polygon(c,points,fill,edge){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();
 if(edge){c.lineWidth=OBJECT_EDGE;c.lineJoin='round';c.strokeStyle=edge;c.stroke();}
}
export function stroke(c,points,color,width=1){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
export function sample(x,y){const n=Math.imul(x+57,374761393)+Math.imul(y+89,668265263);return Math.imul(n^(n>>>13),1274126177)>>>0;}
const sides=[[0,-1],[1,0],[0,1],[-1,0]];
function edgePoint(x,y,side,along,inset){
 if(side===0)return [x+along,y+inset];
 if(side===1)return [x+T-inset,y+along];
 if(side===2)return [x+T-along,y+T-inset];
 return [x+inset,y+T-along];
}
// Corners bevel only on the exposed pair of edges. Neighbouring walkable tiles
// still share the complete edge. The player always stands inside this silhouette.
export function banks(c,map,solidGround,col,depth,passages=[]){
 const extensions=new Set();
 for(const e of passages){
  const length=e.road?distanceToEdge(map,e):4;
  for(let i=1;i<=length;i++){
   const p=alongPassage(e,i);extensions.add(p.x+','+p.y);
  }
 }
 const land=(x,y)=>solidGround(x,y)||extensions.has(x+','+y);
 const clip=new Path2D(),edges=[];
 for(let ty=-1;ty<=map.tiles.length;ty++)for(let tx=-1;tx<=map.tiles[0].length;tx++){
  if(!land(tx,ty))continue;const x=tx*T,y=ty*T;
  const exposed=sides.map(([a,b])=>!land(tx+a,ty+b));
  if(!exposed.some(Boolean)){clip.rect(x,y,T,T);continue;}
  const loop=[];
  for(let side=0;side<4;side++){
   const k=sample(tx+side*19,ty),start=exposed[side]&&exposed[(side+3)%4]?6+k%3:0,end=exposed[side]&&exposed[(side+1)%4]?25-k%3:32;
   const pts=[edgePoint(x,y,side,start,0)];
   if(exposed[side]){
    const left=start+3+(k>>>2)%3,right=end-3-(k>>>4)%3,mid=Math.floor((left+right)/2);
    pts.push(edgePoint(x,y,side,left,1),edgePoint(x,y,side,mid,1+(k>>>7)%3),edgePoint(x,y,side,right,(k>>>9)%2));
   }
   pts.push(edgePoint(x,y,side,end,0));loop.push(...pts);
   if(exposed[side])edges.push({pts,side,k});
  }
  clip.moveTo(...loop[0]);for(const p of loop.slice(1))clip.lineTo(...p);clip.closePath();
 }
 c.save();c.translate(0,depth+2);c.fillStyle=col.dark;c.fill(clip);c.translate(0,-2);c.fillStyle=col.rock;c.fill(clip);
 c.translate(0,-depth+2);c.fillStyle=col.lip;c.fill(clip);c.restore();
 for(const {pts,side,k} of edges){
  if(side!==2)continue;
  const [x,y]=pts[2];
  stroke(c,[[x+3,y+3],[x+1,y+Math.max(4,depth-2)],[x-3,y+depth]],col.dark);
  if(k%3===1)stroke(c,[[x+5,y+3],[x+9,y+2],[x+13,y+3]],col.lip);
  if(col.foam&&k%4!==0)stroke(c,[[x-9,y+depth+4],[x-4,y+depth+5],[x+2+(k>>>3)%8,y+depth+5]],col.foam);
 }
 return {clip,edges};
}
export function bankRim(c,{edges},color){
 for(const {pts,side,k} of edges){
  if(k%3===0)continue;
  const [x,y]=pts[2],[a,b]=sides[side];
  const sx=x-a*2,sy=y-b*2;
  if(side%2===0)stroke(c,[[sx-5,sy],[sx-1,sy-1],[sx+3,sy-1]],color);
  else stroke(c,[[sx,sy-3],[sx,sy],[sx+1,sy+2]],color);
 }
}
const wildflowers={
 witch:[['ashBloom',[[8.1,4.8],[14.8,5],[7.5,9.7],[14.1,11.4],[18.2,8.55]]],['singedBooks',[[10.5,5.25],[12.45,4.65]]]],
 hub:[['daisy',[[4.3,6.8],[8.2,8.9],[10.2,4.4],[14.2,5.25],[16.3,7.15],[13.25,12.6],[20.5,6.5]]],['bulrush',[[21.9,2],[22.6,2.5]]]],
 works:[['gearbox',[[17.1,4.15],[8.45,4.2]]],['oreCrate',[[20.6,13.8],[7.85,13.8]]],['winchSpool',[[17.5,13.8],[9.2,9.45]]]],
 falls:[['bulrush',[[14.4,7.45],[14.2,9.25],[11.7,8.55],[11.65,10.9],[15.05,12.5],[6.5,11.25]]],['lilies',[[12.05,12.75],[11.9,9.1],[13,4.75]]],['daisy',[[16.2,5.5],[9.5,5.1],[8,10.5]]]],
 lake:[['bulrush',[[11.8,8.6],[5.55,7.4],[20.3,13.8]]],['lilies',[[9.5,7.5],[12.6,7.65],[18.1,7.9],[17.75,13.8],[4.85,8.4]]],['daisy',[[13,12.7],[8.1,10.6]]],['mooring',[[18.3,7.8]]]],
 foot:[['daisy',[[7.1,7.5],[8.2,5.4],[13.6,4.6],[15.3,7.8],[20.2,10.6]]]],
 hearth:[['sconce',[[7.45,3.25],[14.65,3.25],[18.7,5.1],[19.3,10.75]]]]
};
export function localDetails(c,map,art){
 for(const [piece,places] of wildflowers[map.id]||[])for(const [x,y] of places){
  craft(c,art,piece,(x+.5)*T,(y+.79)*T,piece==='oreCrate'||piece==='winchSpool'?.83:1);
 }
}
export function shaft(c,map,door,locked){
 const x=(door.x+.5)*T,y=(door.y+.5)*T;c.save();c.translate(x,y);
 const open=map.id==='works',across=door.face==='left'||door.face==='right',side=door.face==='left'?-1:1;
 if(across)c.scale(side,1);
 if(open){
  polygon(c,[[-20,-6],[-14,-14],[11,-16],[20,-11],[20,10],[13,15],[-16,15],[-20,10]],'#847866','#585951');
  polygon(c,[[-15,-6],[-10,-11],[11,-12],[16,-8],[16,9],[10,12],[-14,11]],'#42494a','#716c60');
  for(const dx of [-17,16]){
   rect(c,dx-2,-14,4,26,'#665a51');rect(c,dx-1,-14,2,23,'#c8ab7e');
   rect(c,dx-3,-15,6,4,'#7e7b69');rect(c,dx-2,-15,4,2,'#e1c396');
  }
 }else{
  // A recessed gallery cut into a wall; the feet of its jambs flank the traversable cell.
  polygon(c,[[-21,9],[-21,-10],[-17,-20],[-9,-25],[8,-25],[17,-21],[21,-12],[21,9],[15,13],[-14,13]],'#827b70','#424c4c');
  polygon(c,[[-14,9],[-14,-9],[-11,-16],[-6,-20],[7,-20],[12,-16],[15,-9],[15,9]],'#394447');
  for(const [dx,dy] of [[-19,-9],[-16,-18],[-7,-23],[5,-23],[14,-18],[17,-9]]){
   rect(c,dx,dy,5,3,'#a59a85');rect(c,dx+1,dy,3,1,'#c5b898');
  }
  for(const dx of [-18,16]){rect(c,dx,-8,4,18,'#756f63');rect(c,dx,-8,2,16,'#a0947d');}
 }
 if(locked){
  for(let i=0;i<4;i++){
   const py=-11+i*6;rect(c,-13,py,27,5,'#738384');rect(c,-12,py,25,1,'#a8af99');rect(c,-11,py+2,2,1,'#b5b69e');
  }
  stroke(c,[[-12,9],[12,-7]],'#675e55',4);stroke(c,[[-12,8],[12,-8]],'#b4926d',2);
  rect(c,-3,-3,7,7,'#795e54');rect(c,-2,-3,5,3,'#dbb779');
 }else if(across){
  polygon(c,[[-14,10],[-4,1],[11,1],[17,5],[6,12]],'#998d76');
  for(let i=0;i<3;i++)stroke(c,[[-8+i*6,10],[-3+i*6,4]],'#c3b395',2);
 }else{
  for(let i=0;i<5;i++){const py=-8+i*4,w=8+i;rect(c,-w,py,w*2+1,4,['#505959','#686f66','#878877','#a6a18a','#b5ab8f'][i]);
   rect(c,-w,py,w*2+1,1,['#767d72','#8d9483','#a7aa91','#bcbaa0','#d6c8a6'][i]);}
 }
 c.restore();
}
function timber(c,clip){
 c.save();c.clip(clip);rect(c,0,0,800,544,'#a88874');
 for(let row=0;row<46;row++){
  const y=row*12;rect(c,0,y,800,1,'#8a7066');rect(c,0,y+1,800,1,'#b9987e');
  for(let x=(row%3)*19-57;x<800;x+=57){const k=sample(x,row);rect(c,x,y+1,1,11,'#927569');
   if(k%3===0)stroke(c,[[x+7,y+6],[x+14,y+5],[x+22,y+5],[x+27,y+6]],'#b7977f');
   if(k%5===0)stroke(c,[[x+34,y+7],[x+39,y+6],[x+45,y+6]],'#987d6f');}
 }
 c.restore();
}
function runner(c,x,y,w,h,color,trim){
 rect(c,x+1,y+2,w,h,'#80635e');rect(c,x,y,w,h,'#745f66');rect(c,x+2,y+2,w-4,h-4,color);
 for(const dx of [4,w-6])rect(c,x+dx,y+3,2,h-6,trim);
 for(const dy of [4,h-5])rect(c,x+3,y+dy,w-6,1,trim);
 for(let m=8;m<w-5;m+=5){rect(c,x+m,y-1,2,3,trim);rect(c,x+m,y+h-1,2,3,trim);}
}
export function refugeHouse(c,map,art){
 const floor=(x,y)=>map.tiles[y]?.[x]==='.',clip=new Path2D();
 rect(c,0,0,800,544,'#514750');
 for(let row=0;row<16;row++)for(let col=0;col<19;col++){
  const k=sample(col,row);if(k%4)continue;const x=col*45+(k>>>5)%21,y=row*37+(k>>>9)%21;
  stroke(c,[[x-8,y+1],[x-3,y-2],[x+7,y-4],[x+12,y-3]],'#665862',2);
 }
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[0].length;x++)if(floor(x,y)){
  const a=x*T,b=y*T;clip.rect(a,b,T,T);
  if(!floor(x,y-1)){
   rect(c,a,b-29,T,31,'#745e68');rect(c,a,b-31,T,4,'#514653');
   rect(c,a,b-27,T,3,'#b09080');rect(c,a,b-23,T,16,'#937782');
   for(let i=0;i<2;i++){
    const xx=a+i*16;rect(c,xx,b-22,1,13,'#806672');
    if((x+i)%4===0)stroke(c,[[xx+4,b-11],[xx+8,b-16],[xx+11,b-12]],'#a88a90');
   }
   rect(c,a,b-8,T,8,'#86695f');rect(c,a,b-8,T,2,'#bd9b7d');rect(c,a,b-2,T,3,'#5c5158');
   if(x%3===1){rect(c,a+3,b-29,5,28,'#6d5759');rect(c,a+4,b-27,2,25,'#b19178');}
  }
  if(!floor(x-1,y)){rect(c,a-5,b-2,5,34,'#705d63');rect(c,a-3,b,2,32,'#bd9b7d');}
  if(!floor(x+1,y)){rect(c,a+32,b-2,5,34,'#65535c');rect(c,a+32,b,2,32,'#a98b77');}
  if(!floor(x,y+1)){rect(c,a,b+32,T,10,'#5f5158');rect(c,a,b+32,T,2,'#bc9b80');rect(c,a,b+36,T,2,'#82685f');}
 }
 timber(c,clip);
 runner(c,206,176,89,55,'#a58190','#c6a38f');runner(c,470,165,91,58,'#98808b','#c3a18b');
 runner(c,12*T-5,288,42,125,'#9a7988','#c5a18c');
 for(let y=305;y<405;y+=21)polygon(c,[[400,y-5],[405,y],[400,y+5],[395,y]],'#ad9094');
 for(const [piece,x,feet,scale] of [['bookbay',219,126,.86],['bookbay',266,126,.86],['witchBanner',316,121,1.05],['sconce',351,189,.9],['sconce',435,189,.9],['bookbay',493,125,.88],['witchBanner',553,119,1.05],['stove',176,179,.9]]){
  craft(c,art,piece,x,feet,scale);
 }
}
