import {swordArc,actionEffects,bossGround,enemyMarks,monsterWindup,wardMark,footsteps,ambientSites,ambientArt} from './worldtree-effects.js?v=elias16';
import {residentMotion} from './worldtree-facing.js?v=turn11';
import {enemyMotion,bossMotion,foeShadow,drawFoe,FALL_TIME} from './worldtree-foe-art.js?v=corners19';
import {gateArt,chestArt,relicArt,roadsideObject} from './worldtree-motion-art.js?v=bloom13';
import {REGIONAL} from './worldtree-scenery.js?v=ways8';
import {WIDTH,HEIGHT,REGIONS,DIRECTIONS,shift} from './worldtree-world.js?v=props3';
import {ERPIN,TOWN} from './worldtree-roads.js?v=pack15';
import {roadSurface,roadDetail} from './worldtree-road-art.js?v=bloom13';
import {ward,actorPosition,WALK_SECONDS} from './worldtree-engine.js?v=elias16';
import {artSurface,fieldGround,palettes,DENSITY,pavement32,cliff32} from './worldtree-pixels.js?v=matte7';
import {drawButter,drawResident,drawLandmark} from './worldtree-sprites.js?v=corners19';
import {interiorSurface,drawRoomProp,ROOM_MATTE} from './worldtree-interior-art.js?v=matte7';
const smallSizes=[18,19,23,19,23,20];
const T=16,W=WIDTH*T,H=HEIGHT*T,BOSS_SIZE=39;
export {prepare} from './worldtree-sprites.js?v=corners19';
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
const rand=(x,y)=>((Math.imul(x+55,2654435761)^Math.imul(y+31,1597334677))>>>0)/4294967296;
function surface(s,{gardens,prop}){
 const cv=artSurface(WIDTH,HEIGHT),c=cv.getContext('2d');
 const theme=REGIONS[s.r],outdoor=s.place==='dungeon'&&!s.l,tiles=s.map.tiles;
 const colors=palettes[['grove','rail','mine','glass','coast','heights'][s.r]];
 if(outdoor){
  const terrain=tiles.map((row,y)=>row.map((v,x)=>{
   const soil=s.map.terrain[y][x];
   if(v==='#'&&soil==='water')return 'water';if(v==='#'&&soil==='chasm')return 'drop';
   return v===':'?'path':'grass';
  }));
  fieldGround(c,terrain,colors,s.r+19);
 }
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
  const v=tiles[y][x],px=x*T,py=y*T,n=rand(x,y);
  if(outdoor){
   if(v===':'&&s.r===1){rect(c,px,py+3,16,2,'#786c62');rect(c,px,py+12,16,2,'#786c62');rect(c,px+6,py+2,3,13,'#a37a55');}
  }else{
   if(v==='#'){
    const edge=tiles[y+1]?.[x]==='.';
    rect(c,px,py,16,16,edge?theme.stone:'#363745');
    if(edge){
     cliff32(c,px,py,true,true,true);rect(c,px,py+1,16,1,theme.color);rect(c,px,py+7,16,1,'#41404d');rect(c,px+(y%2?4:9),py+2,1,5,'#494652');rect(c,px+2,py+9,1,6,'#494652');rect(c,px,py+14,16,2,'#47444d');
    }else if(n>.65){rect(c,px+4,py+10,7,1,'#47454f');rect(c,px+8,py+7,2,3,'#41434e');}
   }else pavement32(c,px,py,n,theme,s.place==='arena');
  }
 }
 if(outdoor){
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
   const soil=s.map.terrain[y][x],px=x*T,py=y*T,n=rand(x,y);
   if(tiles[y][x]!=='#')continue;
   if(soil==='woods'||soil==='hedge'){
    if(s.r===2||s.r===5){prop(c,'stone',px+8,py+14,22+n*4);}
    else if(soil==='hedge'){drawLandmark(c,gardens,s.r===3?6:1,px+8,py+15,23);}
    else drawLandmark(c,gardens,s.r===3?6:0,px+8,py+15,(x+y)%2?20:28);
   }
  }
  for(const [x,y,type] of s.map.props){
   if(tiles[y][x]!=='#')continue;
   const px=x*T,py=y*T;
   if(type==='shed')drawLandmark(c,gardens,s.r===3?6:2,px+8,py+15,22);
   if(type==='beds'){for(let j=0;j<2;j++){rect(c,px-7,py+j*7,31,6,'#936b4f');for(let k=0;k<4;k++)prop(c,'leaf',px-3+k*8,py+j*7+4,9);}}
   if(type==='yards'||type==='crate')prop(c,'crate',px+8,py+15);
   if(type==='barrel')prop(c,'urn',px+8,py+15);
   if(type==='mine')drawLandmark(c,gardens,5,px+8,py+15,24);
   if(type==='ore'||type==='spire')prop(c,type==='ore'?'ore':'bell',px+8,py+15);
  }
 }else if(s.place==='arena'){
  // Six unlit recesses surround the arena after the relics have been destroyed.
  for(let i=0;i<6;i++){
   const x=(4+i*3.2)*T;for(const y of [27,14*T+9]){
    prop(c,'stone',x,y,23);prop(c,relicIcons[i],x,y-3,10);
   }
  }
  c.save();c.strokeStyle='#8f838c66';c.lineWidth=.5;
  for(const radius of [28,30]){c.beginPath();c.ellipse(W/2,H/2,radius,radius*.72,0,0,Math.PI*2);c.stroke();}
  c.restore();
 }else{
  const furnishings=[
   ['beeSkep','fruitLadder'],['railBuffer','parcelDolly'],['sampleShelf','assayAnvil'],
   ['seedFrame','herbSieve'],['corkFloats','netFrame'],['foldedWing','windsock']
  ][s.r];
  for(const [i,item] of s.map.decor.entries()){
   const name=i%3===0?item.kind:furnishings[i%2];
   prop(c,name,item.x*T+8,item.y*T+15,16);
  }
  for(const n of s.map.rooms){
   const x=(4+n%3*8)*T,y=(2+Math.floor(n/3)*6)*T;
   if(s.r===1){for(let i=-22;i<=22;i+=8)rect(c,x+i,y-9,2,18,'#a88a6670');for(const dy of [-8,8])rect(c,x-24,y+dy,48,1,'#8e7c68');}
   if(s.r===4)for(let j=0;j<5;j++)rect(c,x-27,y+9+j*4,54,1,'#998b7959');
  }
 }
 return cv;
}
const impactWeight={body:1.55,armor:1.1,boss:2.4,relic:2.1,thorn:.65};
const relicIcons=['crown','bow','swordRelic','cloak','rope','staff'];
function camera(s,px,py,w,h){
 // A tile stays large on a phone while a wide display shows more of the same field.
 let tile=Math.max(w/WIDTH,h/HEIGHT,Math.min(w/6.6,h/6.4,Math.max(w/13.2,h/9)));
 const court=s.place==='village'&&s.site===TOWN;
 let x=px*DENSITY,y=(py-(court?17:7))*DENSITY;
 if(s.place==='interior'){
  const b=s.map.bounds,cols=w<h?Math.min(6.4,b.cols):b.cols+.35;
  tile=Math.min(w/cols,h/(b.rows+.4));
  const half=Math.min(b.cols/2,w/(2*tile));
  const focus=Math.max(b.x+half,Math.min(b.x+b.cols-half,px/T));
  x=focus*T*DENSITY;y=(b.y+b.rows/2)*T*DENSITY;
 }
 if(s.boss){
  const boss=s.boss,points=[actorPosition(s,s.clock,WALK_SECONDS),boss.p];
  if(boss.phase==='warn'||boss.phase==='charge'){
   points.push(...boss.spikes);
   for(let end=shift(boss.p,boss.dx,boss.dy);s.map.tiles[end.y]?.[end.x]==='.';end=shift(end,boss.dx,boss.dy))points.push(end);
  }
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  const l=Math.min(...xs),r=Math.max(...xs),bottom=Math.max(...ys);
  // Frame the floating crown as well as the floor tiles. Reserve the HUD's
  // top strip so the boss name cannot cover her face on entry.
  const top=Math.min(...ys,boss.p.y-(BOSS_SIZE*59/64+3-6)/T);
  const hud=Math.min(h*.22,w<=510?90:48);
  tile=Math.min(tile,w/(r-l+4),(h-hud)/(bottom-top+2.6));
  x=(l+r+1)*T;y=(top+bottom+1-hud/tile)*T;
 }
 return {w:w/tile*T*DENSITY,h:h/tile*T*DENSITY,x,y};
}
function cameraOrigin(center,span,mapSize,scale){
 const value=span>mapSize?(mapSize-span)/2:Math.max(0,Math.min(mapSize-span,center-span/2));
 return Math.round(value*scale)/scale;
}
export function renderer(cv,art){
 const {prop}=art;
 const low=artSurface(WIDTH,HEIGHT);const c=low.getContext('2d'),out=cv.getContext('2d');
 let mapRef=null,bg,pan,sites=[];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 return s=>{
  if(mapRef!==s.map){
   pan=null;sites=ambientSites(s.map);
   const neighbor=mapRef?.site&&s.map.site&&Object.entries(mapRef.site.edges).find(([,e])=>e.to===s.site);
   if(neighbor&&!reduce.matches){
    const last=document.createElement('canvas');last.width=cv.width;last.height=cv.height;last.getContext('2d').drawImage(cv,0,0);
    pan={last,dir:DIRECTIONS[neighbor[0]],start:s.clock};
   }
   bg=s.place==='village'?roadSurface(s,art):s.place==='interior'?interiorSurface(s.map):surface(s,art);mapRef=s.map;
  }
  c.imageSmoothingEnabled=false;c.drawImage(bg,0,0,W,H);
  const t=s.clock,hub=s.place==='village',theme=REGIONS[s.r];
  if(!reduce.matches)ambientArt(c,art.effects,sites,t);
  if(hub){
   roadDetail(c,s,art);for(const g of s.map.gates)gateArt(c,s,g,REGIONS[g.kind],prop);
  }else if(s.place==='interior'){
   const {x,y}=s.map.keeper;
   c.fillStyle='#49384144';c.beginPath();c.ellipse(x*T+8,y*T+13,6.5,2,0,0,Math.PI*2);c.fill();
  }else if(s.place==='dungeon'){
   for(const g of s.map.gates)gateArt(c,s,g,theme,prop);
   const {start,end,chest}=s.map;
   for(const [p,back] of [[start,true],[end,false]]){
    if(!back&&s.l===2)continue;
    if(!back&&s.l===0){prop(c,'doorway',p.x*T+8,p.y*T+16,24);continue;}
    const x=p.x*T,y=p.y*T;rect(c,x,y,16,16,'#5d5352');for(let i=0;i<4;i++)rect(c,x+1,y+i*4,14,2,back?'#bba88c':'#edd29e');
    rect(c,x+5,y+(back?11:1),6,2,back?'#79acaa':'#fff4b6');
   }
   if(chest)chestArt(c,s,prop,chest);
   if(s.l===2){
    const aura=ward(s);
    if(aura){
     const elapsed=s.wardTime%3.2;
     const progress=aura.active?(elapsed-2.45)/.40:(elapsed-1.35)/1.10;
     for(const p of aura.cells)wardMark(c,art.effects,p,progress,aura.active);
    }
    const x=end.x*T+8,y=end.y*T+12;rect(c,x-10,y-3,20,6,'#665664');rect(c,x-9,y-5,18,4,'#d4b685');
    relicArt(c,s,prop,relicIcons[s.r],x,y-5);
   }
  }
  footsteps(c,s,art.effects,reduce.matches);
  const enemies=[...s.enemies,...s.fallen.filter(e=>t-e.fellAt<FALL_TIME)].map(e=>({e,pose:enemyMotion(s,e,reduce.matches)}));
  const boss=s.boss?bossMotion(s,reduce.matches):null;
  if(boss){foeShadow(c,boss,true);bossGround(c,s,art.effects,boss,reduce.matches);}
  for(const {e,pose} of enemies){
   foeShadow(c,pose,false);
   if(e.fellAt==null)enemyMarks(c,e);
  }
  for(const record of s.encounters){
   if(!record.drop)continue;
   const p=record.drop,x=p.x*T,y=p.y*T,fall=s.fallen.find(e=>e.record===record),age=fall?t-fall.fellAt:Infinity;
   const bob=reduce.matches?0:age<.36?-Math.round(6*Math.sin(Math.PI*age/.36)):Math.round(Math.sin(t*5));
   c.fillStyle='#5b624644';c.beginPath();c.ellipse(x+8,y+12,4,1.5,0,0,Math.PI*2);c.fill();
   c.drawImage(art.meadow,128,0,32,24,x+1,y+2+bob,16,12);
   if(record.reward>1)c.drawImage(art.meadow,128,0,32,24,x-2,y+bob,16,12);
  }
  const pos=actorPosition(s,t,WALK_SECONDS),px=pos.x*T+8,py=pos.y*T+14;
  c.fillStyle='#53574538';c.fillRect(px-5,py-2,10,2.5);c.fillRect(px-6,py-1.5,12,1.5);
  const strike=s.strike,age=strike?t-strike.t:Infinity;
  const face=s.swing&&strike?strike.face:s.face,[dx,dy]=DIRECTIONS[face];
  const thrust=s.swing>0?Math.sin(Math.PI*Math.min(1,age/.23))*2.4:0;
  if(face==='up')swordArc(c,art.effects,px+dx*thrust,py-7+dy*thrust,strike,age);
  const cssW=Math.max(1,cv.clientWidth),cssH=Math.max(1,cv.clientHeight);
  const density=Math.min(devicePixelRatio||1,2304/Math.max(cssW,cssH));
  const width=Math.round(cssW*density),height=Math.round(cssH*density);
  if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height;}
  const view=camera(s,px,py,cssW,cssH),scaleX=width/view.w,scaleY=height/view.h;
  const weight=impactWeight[strike?.kind]??0;
  const recoil=weight&&!reduce.matches&&age>=.09?Math.max(0,1-(age-.09)/.13)*Math.cos((age-.09)*74)*weight:0;
  const cx=cameraOrigin(view.x-dx*recoil,view.w,low.width,scaleX),cy=cameraOrigin(view.y-dy*recoil,view.h,low.height,scaleY);
  out.imageSmoothingEnabled=false;
  if(view.w>low.width||view.h>low.height){out.fillStyle=s.place==='interior'?ROOM_MATTE:'#363745';out.fillRect(0,0,width,height);}
  out.drawImage(low,cx,cy,view.w,view.h,0,0,width,height);
  const screenX=((px+dx*thrust)*DENSITY-cx)*scaleX,screenY=((py+dy*thrust)*DENSITY-cy)*scaleY;
  const local=hub&&s.site===TOWN?ERPIN:s.map.keeper;
  function worldLayer(){
   out.save();out.setTransform(DENSITY*scaleX,0,0,DENSITY*scaleY,-cx*scaleX,-cy*scaleY);
  }
  function resident(){
   const x=((local.x*T+8)*DENSITY-cx)*scaleX,feet=((local.y*T+14)*DENSITY-cy)*scaleY;
   const id=s.map.keeper?s.map.building.art+1:0,size=(s.map.keeper?25:20)*DENSITY*scaleX;
   drawResident(out,art.cast,id,x,feet,Math.round(size),residentMotion(s,local,id));
  }
  function monster(pose,e){
   const small=e?.kind>=6;
   const size=(!e?BOSS_SIZE:small?smallSizes[e.kind-6]:21)*DENSITY*scaleX;
   const x=((pose.x*T+8)*DENSITY-cx)*scaleX,feet=((pose.y*T+14-pose.lift)*DENSITY-cy)*scaleY;
   drawFoe(out,art,pose,e?e.kind%6:6,x,feet,size,small);
   if(e?.field&&e.fellAt==null&&(e.phase==='warn'||t-e.hitAt<1)){
    const unit=Math.max(1,Math.round(DENSITY*scaleX)),barY=Math.round(feet-(small?size*.85:21*DENSITY*scaleY));
    const width=small?8:12;
    out.fillStyle='#54413d';out.fillRect(x-width*unit/2,barY,width*unit,2*unit);
    out.fillStyle=e.phase==='warn'?'#f6bc72':'#a3cd92';out.fillRect(x-width*unit/2,barY,Math.ceil(width*unit*e.hp/e.maxHp),unit);
   }
  }
  function player(){
   drawButter(out,art.butter,screenX,screenY,face,t,{
    size:Math.round((s.place==='interior'?25:20)*DENSITY*scaleX),moving:t-s.moved<WALK_SECONDS,attack:s.swing,hurt:s.hurt>0
   });
   if(s.swing&&face!=='up'){
    worldLayer();swordArc(out,art.effects,px+dx*thrust,py-7+dy*thrust,strike,age);out.restore();
   }
  }
  function coverFeet(actor){
   if(!hub)return;
   const ax=actor.x*T+8,ay=actor.y*T+14;
   for(const o of s.map.landmarks){
    const foot=(o.y+o.h)*T,center=(o.x+o.w/2)*T,size=REGIONAL[o.type].size;
    if(ay>=foot||foot-ay>size||Math.abs(ax-center)>size/2+12)continue;
    out.save();out.setTransform(DENSITY*scaleX,0,0,DENSITY*scaleY,-cx*scaleX,-cy*scaleY);
    out.beginPath();out.rect(ax-13,ay-26,26,28);out.clip();
    roadsideObject(out,s,prop,o);out.restore();
   }
  }
  if(s.place==='interior'){
   const layers=s.map.props.map(prop=>({feet:(prop.y+1)*T-1,prop}));
   layers.push({feet:local.y*T+14,draw:resident},{feet:py,draw:player});
   layers.sort((a,b)=>a.feet-b.feet);
   for(const layer of layers){
    if(layer.draw){layer.draw();continue;}
    out.save();out.setTransform(DENSITY*scaleX,0,0,DENSITY*scaleY,-cx*scaleX,-cy*scaleY);
    drawRoomProp(out,art.roomProps,layer.prop,reduce.matches?null:t,s.map.building.art);out.restore();
   }
  }else{
   const actors=enemies.map(({e,pose})=>({at:pose,draw:()=>monster(pose,e)}));
   if(boss)actors.push({at:boss,draw:()=>monster(boss,null)});
   if(local)actors.push({at:local,draw:resident});
   actors.push({at:pos,draw:player});
   actors.sort((a,b)=>a.at.y-b.at.y);
   for(const {at,draw} of actors){draw();coverFeet(at);}
  }
  if(s.cues.length||enemies.length||s.fallen.length){
   worldLayer();
   for(const {e,pose} of enemies)if(e.fellAt==null)monsterWindup(out,art.effects,e,pose);
   actionEffects(out,s,art.effects,reduce.matches);out.restore();
  }
  if(s.pickup&&t-s.pickup.t<.65){
   const u=(t-s.pickup.t)/.65,p=s.pickup.at;
   const x=((p.x*T+8)*DENSITY-cx)*scaleX,y=((p.y*T-3-u*6)*DENSITY-cy)*scaleY;
   out.save();out.globalAlpha=Math.min(1,(1-u)*4);
   out.textAlign='center';out.font='bold '+Math.max(12,Math.round(6*DENSITY*scaleY))+'px sans-serif';
   out.lineWidth=3;out.strokeStyle='#644e38';out.strokeText('+'+s.pickup.amount,x,y);out.fillStyle='#ffe19a';out.fillText('+'+s.pickup.amount,x,y);out.restore();
  }
  if(pan){
   const t=Math.min(1,(s.clock-pan.start)/.18),u=t*t*(3-2*t),[dx,dy]=pan.dir;
   if(t<1){
    const x=Math.round((1-u)*dx*width),y=Math.round((1-u)*dy*height);
    out.drawImage(cv,x,y);out.drawImage(pan.last,x-dx*width,y-dy*height,width,height);
   }else pan=null;
  }
 };
}
