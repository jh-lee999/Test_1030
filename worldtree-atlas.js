import {drawExcavationMap} from './worldtree-neti-art.js?v=secrets194b';
import {FERRY,CLASPS,PRESS_DIE,ferryRow} from './worldtree-archive.js?v=secrets194b';
import {fieldProp} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {carriageX} from './worldtree-glass.js?v=finale193';
import {passPiece} from './worldtree-highpass-art.js?v=secrets194b';
import {pharmacyPiece} from './worldtree-apothecary-art.js?v=secrets194b';
import {aidPosition} from './worldtree-relief.js?v=secrets194b';
import {screenAlong} from './worldtree-drying.js?v=amberglass44';
import {mirePiece} from './worldtree-mire-art.js?v=secrets194b';
import {CONTACTS,yardScene} from './worldtree-yard.js?v=circuit142';
import {yardPiece} from './worldtree-yard-art.js?v=secrets194b';
import {CAVES,slabPosition} from './worldtree-cave.js?v=voices189';
import {DIRECTIONS,same} from './worldtree-world.js?v=relic23';
import {alongPassage} from './worldtree-passages.js?v=secrets194b';
import {interveningSluice,weightApproach} from './worldtree-river.js?v=secrets194b';
import {SCENES,YARD,SPAN,SLUICES} from './worldtree-journey-world.js?v=secrets194b';
import {activeProp,blocked,exitLocked,position,bowCrossing} from './worldtree-journey.js?v=discovery195';
import {streetFront} from './worldtree-village-art.js?v=secrets194b';
import {scenery} from './worldtree-journey-scenery.js?v=secrets194b';
import {foundryPiece} from './worldtree-foundry-art.js?v=secrets194b';
import {restPlaces,restSite} from './worldtree-rest.js?v=secrets194b';
import {restEmblem} from './worldtree-rest-art.js?v=secrets194b';

const buried=new Set(['dig','belitien','witchpalace','cellar','root']);
export const knownRegion=(id,visited)=>!buried.has(id)||visited.has(id);
const directions={up:'북쪽',left:'서쪽',right:'동쪽',down:'남쪽'};
const key=p=>p.y*25+p.x;
function remote(s,id){
 return id===s.scene?s:{...s,scene:id,p:{x:-8,y:-8},doorUntil:-1,glide:null,leap:null,motion:null,tether:null,thread:null};
}
export function mapExits(s,id){
 if(!s.seen.has(id))return [];
 const state=remote(s,id);
 return SCENES[id].exits.map((door,i)=>({door,i})).filter(({door})=>!door.secret||s.secrets?.found.has(door.secret)).map(({door,i})=>{
  const sluice=interveningSluice(state,door),locked=!!sluice||exitLocked(state,door),known=s.seen.has(door.to);
  const nearby=id===s.scene&&Math.abs(s.p.x-door.x)+Math.abs(s.p.y-door.y)<=2;
  const name=known||nearby&&!locked?door.label:locked?'잠긴 통로':'가 보지 않은 길';
  return {door,id:i+1,name,locked,known,direction:directions[door.face],sluice};
 });
}
// Wall doors need their front approach; an open ground stair accepts the footstep.
export function pencilRoute(s,id,exit){
 if(!exit)return null;
 if(exit.sluice){
  const path=pencilTo(s,id,exit.sluice,true);
  if(path||s.scene!==id)return path;
  // At Ifrit's hearth the weight itself occupies the sole approach to the gate.
  return pencilTo(s,id,weightApproach(s)?.stand,false);
 }
 return pencilTo(s,id,exit.door,exit.locked);
}
export function pencilTo(s,id,destination,beside){
 if(s.scene!==id||s.glide||!destination)return null;
 const map=SCENES[id],start={...s.p},doors=new Set(map.exits.map(key));
 const gate=map.exits.find(e=>same(e,destination));
 if(gate&&same(start,gate)&&!exitLocked(s,gate))return [start];
 const cross=gate&&!exitLocked(s,gate);
 const onFloor=!!(cross&&gate.groundEntry);
 if(gate&&!onFloor){
  destination=alongPassage(gate,-1);
  beside=!cross&&blocked(s,destination);
 }
 const approach=beside??blocked(s,destination);
 const queue=[start],previous=new Map([[key(start),null]]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i],reached=approach?Math.abs(p.x-destination.x)+Math.abs(p.y-destination.y)===1:same(p,destination);
  if(reached){
   const path=[];for(let q=p;q;q=previous.get(key(q)))path.push(q);
   path.reverse();
   if(cross&&!onFloor)path.push({x:gate.x,y:gate.y});
   return path;
  }
  for(const [dx,dy] of Object.values(DIRECTIONS)){
   const q={x:p.x+dx,y:p.y+dy},k=key(q);
   if(previous.has(k)||map.tiles[q.y]?.[q.x]!=='.'||doors.has(k)&&!same(q,destination))continue;
   if(map.gate&&same(q,map.gate.p)&&!s.latches.has(map.gate.id)||blocked(s,q))continue;
   previous.set(k,p);queue.push(q);
  }
 }
 return null;
}
// A walk stays a walk. When a known Bow crossing is needed, point to its
// launch rim and keep the tool action separate from the walking pencil line.
export function pencilTrip(s,id,destination,beside){
 const direct=pencilTo(s,id,destination,beside);
 if(direct)return {path:direct};
 if(s.scene!==id||!s.owned.includes('bow')||s.glide||s.leap||s.motion?.dash||!destination)return null;
 const map=SCENES[id];let best=null;
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(map.tiles[y][x]!=='.')continue;
  for(const face of Object.keys(DIRECTIONS)){
   const crossing=bowCrossing(s,{x,y},face);if(!crossing)continue;
   const approach=pencilTo(s,id,crossing.from,false);if(!approach)continue;
   const landed={...s,p:crossing.to,motion:null,leap:null};
   const after=pencilTo(landed,id,destination,beside);if(!after)continue;
   const score=approach.length+Math.abs(crossing.to.x-x)+Math.abs(crossing.to.y-y)+after.length;
   if(!best||score<best.score)best={path:approach,crossing,score};
  }
 }
 return best?{path:best.path,crossing:best.crossing}:null;
}
const palettes={
 woodland:['#e1ddba','#b9b99a','#8f9f7b','#c8c6a3','#747d68'],
 stream:['#c8d7c3','#9ab5a9','#7d9f9a','#b2c7b5','#658685'],
 mine:['#d8c9ae','#aaa18b','#8c8c7c','#c4b89f','#776e65'],
 marsh:['#cbd3b8','#a4b49e','#819c8c','#b9c5ab','#657f72'],
 fire:['#d7c4b0','#b19c8b','#998781','#c4b09c','#84695f'],
 hall:['#e1d3bb','#bbb09a','#a29587','#d0c3aa','#887666']
};
function palette(map){
 if(yardScene(map.id)||CAVES[map.id]||map.region==='dig'||map.id==='freightCut')return palettes.mine;
 if(map.region==='marsh'||map.id==='fenroad')return palettes.marsh;
 if(['falls','lake','foot'].includes(map.region)||map.id==='millRace')return palettes.stream;
 if(['belitien','witchpalace','cellar','root'].includes(map.region))return palettes.fire;
 if(['palace','chapel'].includes(map.region)||map.id==='bakery')return palettes.hall;
 return palettes.woodland;
}
function floorLines(map){
 const floor=(x,y)=>map.tiles[y]?.[x]==='.',walkable=[],edges=new Map();
 let left=25,right=0,top=17,bottom=0;
 const encode=(x,y)=>y*27+x;
 function edge(x,y,xx,yy,dir){
  const start=encode(x,y),out=edges.get(start)||[];
  out.push({x,y,xx,yy,dir});edges.set(start,out);
 }
 for(let y=0;y<map.tiles.length;y++)for(let x=0;x<map.tiles[y].length;x++){
  if(!floor(x,y))continue;walkable.push({x,y});left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);
  if(!floor(x,y-1))edge(x,y,x+1,y,0);
  if(!floor(x+1,y))edge(x+1,y,x+1,y+1,1);
  if(!floor(x,y+1))edge(x+1,y+1,x,y+1,2);
  if(!floor(x-1,y))edge(x,y+1,x,y,3);
 }
 const loops=[];
 while(edges.size){
  const start=edges.keys().next().value,ring=[];
  let v=start,heading=null;
  do{
   const options=edges.get(v);
   const choice=heading===null?0:Math.max(0,options.findIndex(e=>e.dir===(heading+1)%4));
   const [e]=options.splice(choice,1);if(!options.length)edges.delete(v);
   ring.push([e.x,e.y]);heading=e.dir;v=encode(e.xx,e.yy);
  }while(v!==start);
  loops.push(ring);
 }
 return {walkable,loops,left,right,top,bottom};
}
const shapes=new WeakMap();
function geometry(map,canvas){
 let g=shapes.get(map);if(!g){g=floorLines(map);shapes.set(map,g);}
 const scale=Math.min((canvas.width-36)/(g.right-g.left),(canvas.height-47)/(g.bottom-g.top),25);
 const dx=(canvas.width-(g.right-g.left)*scale)/2-g.left*scale,dy=(canvas.height-(g.bottom-g.top)*scale)/2+8-g.top*scale;
 const screen=(x,y)=>[dx+x*scale,dy+y*scale],cell=p=>screen(p.x+.5,p.y+.5);
 const contour=new Path2D();
 for(const ring of g.loops){
  const pts=ring.map(([x,y])=>screen(x,y));
  const last=pts.at(-1),first=pts[0];
  contour.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length];
   contour.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);
  }
  contour.closePath();
 }
 return {...g,cell,screen,scale,contour};
}
function line(c,pts,col,width=1){
 c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);
 c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function dot(c,x,y,r,color,edge){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=1.4;c.stroke();}
}
function compass(c,w){
 const x=w-16,y=18;c.font='10px pop,system-ui';c.fillStyle='#6c6b58';c.textAlign='center';c.textBaseline='middle';c.fillText('북',x,y-7);
 line(c,[[x-3,y+8],[x,y],[x+3,y+8],[x,y+6],[x-3,y+8]],'#85816a',1.4);
}
function paper(c,w,h,colors){
 c.fillStyle=colors[0];c.fillRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
 for(let row=-1;row<h/26+1;row++)for(let col=-1;col<w/32+1;col++){
  const n=(col*23+row*11+743)%17,x=col*32+n,y=row*26+(col%2)*9+n%5;
  if(n%3)continue;
  line(c,[[x-6,y+3],[x-2,y+2],[x+2,y],[x+6,y]],colors[3]);
 }
 c.strokeStyle='#a89b7f';c.lineWidth=1;c.strokeRect(3.5,3.5,w-7,h-7);
}
function obstacle(c,x,y,scale,colors){
 const w=Math.max(2,scale*.2);
 line(c,[[x-w,y+w],[x-w,y],[x,y-w],[x+w,y],[x+w,y+w],[x-w,y+w]],colors[2],1);
}
function printTerrain(c,s,map,g,colors){
 c.save();c.translate(0,3);c.fillStyle=colors[1];c.strokeStyle=colors[1];c.lineWidth=4;c.fill(g.contour);c.stroke(g.contour);c.restore();
 c.fillStyle='#f4e6c5';c.strokeStyle=colors[4];c.lineWidth=2;c.fill(g.contour);c.stroke(g.contour);
 const props=new Map(map.props.filter(o=>activeProp(s,o)).map(o=>[key(o),o])),doors=new Set(map.exits.map(key));
 c.save();c.clip(g.contour);
 for(const p of g.walkable){
  const [x,y]=g.cell(p),k=key(p),o=props.get(k);
  if(o){
   if(!restSite(s,o)&&o.kind!=='grass')obstacle(c,x,y,g.scale,colors);
   continue;
  }
  if(!doors.has(k)&&blocked(s,p)){
   const d=g.scale/2;c.fillStyle=colors[1];c.fillRect(x-d,y-d,g.scale+.35,g.scale+.35);
   if((p.x+p.y)%2===0)line(c,[[x-d*.55,y+1],[x-1,y+.4],[x+2,y-1],[x+d*.55,y-1]],colors[4]);
  }else if((p.x*3+p.y*7)%15===0)line(c,[[x-2,y+1],[x+1,y],[x+3,y]],'#d6caa9');
 }
 c.restore();
}
function landmarks(c,map,g,s,art){
 if(!art)return;
 const at=(x,y)=>g.cell({x,y});
 c.save();c.imageSmoothingEnabled=true;c.globalAlpha=.86;
 drawExcavationMap(c,g,map);
 if(!CAVES[map.id]&&art.scenery&&['hub','witch','works','falls','lake','foot','marsh'].includes(map.region)&&!['bakery','hearth','highpass','freightCut','works','switchyard','watchmere','loomhouse','dyeYard','reedgate','hedgepath'].includes(map.id)){
  const keys=map.region==='witch'?['ashfir','splitSnag']:map.region==='marsh'?['alder','heath']:['orchardLow','oakLean','fir'];
  for(let y=g.top;y<g.bottom;y+=2)for(let x=g.left;x<g.right;x+=2){
   if((x+y*3)%7>2||map.tiles[y]?.[x]!== '#'||map.tiles[y-1]?.[x]!== '#'||map.tiles[y+1]?.[x]!== '#')continue;
   const [px,py]=at(x,y),n=(x*7+y)%keys.length;
   scenery(c,art,keys[n],px,py+5,.19);scenery(c,art,keys[(n+1)%keys.length],px+5,py+8,.14);
  }
 }
 if(['dyeYard','watchmere','reedgate','hedgepath'].includes(map.id)&&art.mire){
  const marks=map.id==='dyeYard'?[['mill',21,6,.35],['pollard',4,13,.23],['madder',screenAlong(s),7,.34]]:
   map.id==='watchmere'?[['arch',20,3,.3],...map.props.filter(o=>o.kind==='watchOak').map(o=>['eye',o.x,o.y,.26])]:
   [['thorn',5,5,.23],['pollard',16,12,.25]];
  for(const [name,x,y,scale] of marks){const [a,b]=at(x,y);mirePiece(c,art,name,a,b+2,scale);}
 }
 if(map.id==='highpass'&&art.cloudpass){
  const marks=[['juniper',7,6,.33],['crag',9,7,.25],['crag',12,10,.25],['mouth',22,5,.35],['cairn',5,3,.22]];
  if(!s.trails.breach)marks.push(['stone',15,8,.30]);else marks.push(['west',14.8,7.7,.20],['east',15.4,8.45,.20]);
  for(const [part,x,y,k] of marks){const [a,b]=at(x,y);passPiece(c,art,part,a,b+2,k);}
 }
 if(art.apothecary&&['ashmarket','dispensary','refuge'].includes(map.id)){
  const marks=map.id==='ashmarket'?[['shop',19,7,.32]]:map.id==='dispensary'?[['retort',15,6,.27],['cot',8,8,.25],['stair',7,5,.24]]:[['stair',5,8,.24]];
  const rig=aidPosition(s);if(rig)marks.push([rig.face,rig.x,rig.y,.27]);
  for(const [part,x,y,k] of marks){const [a,b]=at(x,y);pharmacyPiece(c,art,part,a,b+2,k);}
 }
 if(map.id==='palaceGarden'){
  const [x,y]=at(carriageX(s),10),[lx,ly]=at(20,8),[ex,ey]=at(22,10);
  line(c,[at(17,5),at(17,10),at(22,10)],'#b89f72',1);
  line(c,[at(20,10),at(20,8)],'#a6ab83',1);
  for(const [a,b,lit] of [[lx,ly,s.court.north],[ex,ey,s.court.east]])dot(c,a,b,2.5,lit?'#e6cd87':'#a3b39c','#8f9681');
  line(c,[[x-4,y-2],[x-5,y-7],[x-1,y-6],[x+1,y-2],[x+4,y-6],[x+5,y-4],[x+2,y]],'#818d80',1.3);
 }
 if(map.id==='hub'&&art.village){
  for(const [i,x,y] of [[0,12,2],[1,17,4],[2,8,5]]){
   const [px,py]=at(x,y);streetFront(c,art,i,px,py-4,.153,.145);
  }
 }
 if(map.id==='works'&&art.yard){for(const [key,col,row,w] of [['tower',6,4,.34],['lift',19,10,.30]]){const [x,y]=at(col,row);yardPiece(c,art,key,x,y,w);}}
 if(map.id==='switchyard'){
  for(const p of CONTACTS){
   const [x,y]=at(p.x,p.y),on=!!(s.trails.contacts&p.bit),pen=on?'#39766c':'#8b785e';
   if(p.bit===1)line(c,[[x-3,y+2],[x,y-3],[x+3,y+2],[x-3,y+2]],pen,1.5);
   else for(const d of [-2,2])line(c,[[x+d-1,y-2],[x+d+1,y+2]],pen,1.5);
  }
  if(s.trails.contacts===3)for(const dy of [-.25,.25])line(c,[at(15.7,6+dy),at(18.9,6+dy)],'#807968',1.4);
 }
 if(CAVES[map.id]){
  const [x,y]=g.cell(slabPosition(s));
  line(c,[[x-5,y],[x-3,y-3],[x+2,y-3],[x+5,y],[x+3,y+2],[x-3,y+2],[x-5,y]],'#8b7762',1.5);
 }
 if(map.id==='archiveHall'){
  const west=at(8,6),east=at(16,6),arch=at(12,3);
  line(c,[at(3,8),west,arch],s.archive.water?'#598f90':'#a49782',2);
  line(c,[at(21,8),east,arch],s.archive.print?'#ac747b':'#b3a089',2);
  dot(c,...west,3,s.archive.water?'#87b3ad':'#d0c6b2','#6d8885');
  const [x,y]=east;c.fillStyle=s.archive.print?'#bb8988':'#c6b496';c.fillRect(x-3,y-3,6,5);
 }
 if(map.id==='rainStacks'){
  for(const x of [FERRY.left-.4,FERRY.right+.4])line(c,[at(x,FERRY.low),at(x,FERRY.high)],'#5e8b91',1.4);
  line(c,[at(FERRY.left,ferryRow(s)),at(FERRY.right,ferryRow(s))],'#a48161',4.5);
  const [x,y]=at(FERRY.bell.x,FERRY.bell.y);dot(c,x,y,2.8,'#ddb87e','#856c58');
 }
 if(map.id==='letterpress'||map.id==='firstLeaf'){
  const press=map.id==='letterpress',marks=press?[PRESS_DIE]:CLASPS;
  for(const [i,p] of marks.entries()){const [x,y]=at(p.x,p.y),done=press?s.archive.print:!!(s.archive.clasps&(1<<i));
   line(c,[[x-3,y-2],[x-3,y+2],[x+3,y+2],[x+3,y-2]],done?'#729486':'#ab7b66',2);}
 }
 if(map.id==='cache'){
  const ink=track=>track.map(([x,y])=>at(x,y));
  for(const rail of [YARD.stem,YARD.siding,YARD.receiving]){
   line(c,ink(rail),'#807965',3.2);line(c,ink(rail),'#e6cca1',1.2);
  }
  const [x,y]=at(16,4);if(art.foundry)foundryPiece(c,art,'hopper',x,y-1,.29);
 }
 if(map.id==='gallery'){
  const west=g.cell({x:SPAN.left,y:SPAN.lane}),east=g.cell({x:SPAN.right,y:SPAN.lane});
  if(s.latches.has('practice')){line(c,[west,east],'#8b856c',4);line(c,[west,east],'#d4bd8f',2);}
  else{for(const [p,side] of [[west,1],[east,-1]])line(c,[[p[0],p[1]],[p[0]+g.scale*side*.45,p[1]]],'#ac8a60',3);}
 }
 if(art.craft)for(const o of map.props){
  if(!o.label)continue;
  const [x,y]=at(o.x,o.y);fieldProp(c,s,art,o.kind,x,y+4,.28);
 }
 const sluice=SLUICES[map.id];
 if(sluice){
  line(c,sluice.groove.map(g.cell),'#a79876',2.3);
  const [x,y]=g.cell(sluice.groove[s.water[map.id]]);
  c.fillStyle='#8c8c77';c.fillRect(x-3,y-3,6,6);
 }
 c.restore();
}
function butterMark(c,center,face){
 const [x,y]=center;c.save();c.translate(x,y);c.rotate({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[face]);
 dot(c,0,0,6.5,'#f9edca','#a96854');
 c.beginPath();c.moveTo(0,-8);c.lineTo(4.5,4);c.lineTo(0,2);c.lineTo(-4.5,4);c.closePath();
 c.fillStyle='#b86f59';c.fill();c.strokeStyle='#875444';c.lineWidth=.8;c.stroke();c.restore();
}
export function drawLocalMap(canvas,s,id,exits,selected,route,art,pinned=null,slide=false,crossing=null){
 if(!s.seen.has(id))return [];
 const c=canvas.getContext('2d'),map=SCENES[id],g=geometry(map,canvas),colors=palette(map),state=remote(s,id);
 c.clearRect(0,0,canvas.width,canvas.height);paper(c,canvas.width,canvas.height,colors);printTerrain(c,state,map,g,colors);landmarks(c,map,g,state,art);
 if(route&&route.length>1){
  const points=route.map(g.cell);
  if(slide){
   line(c,points,'#8e745c',4);line(c,points,'#ead298',1.7);
  }else{
   line(c,points,'#fcf0d1',4.4);c.setLineDash([1.3,4.1]);line(c,points,'#997248',2.4);c.setLineDash([]);
  }
 }
 if(crossing){
  const a=g.cell(crossing.from),b=g.cell(crossing.to),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2-12];
  c.save();c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...mid,...b);c.strokeStyle='#b2853f';c.lineWidth=2.2;c.setLineDash([4,2]);c.stroke();c.setLineDash([]);
  const angle=Math.atan2(b[1]-mid[1],b[0]-mid[0]);
  c.translate(...b);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.lineTo(-6,-3);c.lineTo(-6,3);c.closePath();c.fillStyle='#9a6c30';c.fill();c.restore();
 }
 const marks=[];
 for(const place of restPlaces(s,id)){
  const [x,y]=g.cell(place);restEmblem(c,x,y,.7,place.ready);marks.push({rest:place.key,x,y});
 }
 c.textAlign='center';c.textBaseline='middle';c.font='bold 10px pop,system-ui,sans-serif';
 for(const exit of exits){
  const [x,y]=g.cell(exit.door),active=exit.id===selected;
  if(active)dot(c,x,y,10,'#ead097','#b99465');
  const fill=exit.locked?'#856d68':exit.known?'#698771':'#a17e58';
  dot(c,x,y,6.7,fill,'#fbebc7');c.fillStyle='#fff5d9';c.fillText(String(exit.id),x,y+.7);
  if(exit.locked)line(c,[[x-3,y-6],[x-3,y-8],[x-1,y-10],[x+1,y-10],[x+3,y-8],[x+3,y-6]],'#856d68',1.5);
  marks.push({id:exit.id,x,y});
 }
 if(pinned?.rest){
  const [x,y]=g.cell(pinned);dot(c,x,y,9,'#e6d8ab','#9aa177');restEmblem(c,x,y,1,pinned.ready);
 }else if(pinned){
  const [x,y]=g.cell(pinned),col=pinned.side?'#7a715e':'#956d46',fill=pinned.side?'#c6ca9e':'#ebc785';
  line(c,[[x,y+1],[x,y-10]],col,2);
  const pts=[[x+.6,y-10],[x+7,y-9],[x+5.5,y-6.5],[x+7,y-4.8],[x+1,y-5.5]];
  c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=col;c.lineWidth=1;c.stroke();
  dot(c,x,y+1,2.2,'#fff0cb',col);
 }
 if(id===s.scene)butterMark(c,g.cell(position(s)),s.face);
 compass(c,canvas.width);return marks;
}
