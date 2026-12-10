import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {COMPANION_SIZE,MONSTER_SCALE} from './worldtree-monster-style.js?v=actors183';
import {banks,bankRim,rect,polygon,stroke,sample,sideDoor} from './worldtree-fieldcraft-art.js?v=secrets194b';
import {SCREE,charmAnchor} from './worldtree-highpass.js?v=volley252';
import {groundPixel} from './worldtree-patrol.js?v=volley252';
import {facingColumn} from './worldtree-facing.js?v=turn11';
import {foePosition} from './worldtree-journey-combat.js?v=release291';
import {drawMonsterFrame} from './worldtree-monster-frame.js?v=ground205';
import {CRAG_ROLLER,cragPosition} from './worldtree-crag.js?v=crag76';
import {foeHitAlpha,foeHitRecoil} from './worldtree-foe-hurt.js?v=combat201';

const parts=['stone','west','east','juniper','crag','vein','cairn','mouth'];
const cap=n=>Math.min(1,Math.max(0,n)),TAU=Math.PI*2;
const xy=(x,y)=>[(x+.5)*32,(y+.78)*32];
const land=(m,x,y)=>m.tiles[y]?.[x]==='.';
export function passPiece(c,art,id,x,y,k=1){
 const i=parts.indexOf(id),sz=Math.round(96*k);
 drawWorldObject(c,art.cloudpass,(i%4)*96,(i>>2)*96,96,96,Math.round(x-sz/2),Math.round(y-80*k),sz,sz);
}
function oval(c,x,y,rx,ry,color,line=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
 if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke();}else{c.fillStyle=color;c.fill();}
}
function horizon(c){
 rect(c,0,0,800,544,'#9dc5c2');rect(c,0,0,800,62,'#95c1c8');
 polygon(c,[[-20,76],[42,55],[75,57],[118,30],[141,36],[151,46],[190,52],[238,23],[265,19],[300,44],[338,47],[382,34],[405,37],[457,64],[492,46],[526,41],[554,27],[582,31],[633,53],[671,36],[707,49],[744,33],[799,54],[810,90],[-20,90]],'#acd0c8');
 polygon(c,[[-20,82],[65,68],[123,56],[143,55],[174,68],[238,42],[263,31],[296,54],[354,61],[399,52],[435,62],[464,70],[492,62],[553,37],[582,38],[616,62],[671,52],[719,60],[751,44],[814,63],[814,88],[-20,88]],'#d3dfce');
 for(const [x,y,rx] of [[56,151,115],[422,102,134],[706,169,101],[104,304,140],[637,324,126],[390,468,188],[756,482,104],[33,500,85]]){
  polygon(c,[[x-rx,y+7],[x-rx*.77,y+1],[x-rx*.52,y+1],[x-rx*.31,y-6],[x+rx*.08,y-9],[x+rx*.29,y-6],[x+rx*.6,y-6],[x+rx*.81,y],[x+rx,y+2],[x+rx*.45,y+6],[x+rx*.15,y+5],[x-rx*.19,y+10]],'#bed6c8');
  stroke(c,[[x-rx*.75,y+3],[x-rx*.43,y+2],[x-rx*.23,y-3],[x+rx*.1,y-5]],'#d7dfc8',2);
 }
 // A single distant crown leads the eye across the snow line on Spirit Mountain.
 rect(c,433,49,4,20,'#7ba296');oval(c,435,48,16,8,'#91b394');oval(c,432,45,11,6,'#a2bc94');
}
function shoulder(c,x,y,w,drop){
 polygon(c,[[x-w,y],[x-w*.77,y-6],[x-w*.38,y-10],[x+w*.33,y-11],[x+w*.77,y-5],[x+w,y+1],
  [x+w*.90,y+7],[x+w*.50,y+drop*.71],[x+w*.17,y+drop],[x-w*.28,y+drop*.72],[x-w*.74,y+11]],'#8da8a5');
 polygon(c,[[x-w,y],[x-w*.77,y-6],[x-w*.40,y-11],[x+w*.29,y-13],[x+w*.75,y-6],[x+w,y+1],
  [x+w*.52,y+4],[x+w*.18,y+3],[x-w*.18,y+5],[x-w*.66,y+3]],'#b9c9b3');
 stroke(c,[[x-w*.84,y+2],[x-w*.57,y+4],[x-w*.30,y+4]],'#d9ddc2',2);
 for(const d of [-.53,.17,.55])stroke(c,[[x+w*d,y+6],[x+w*d-2,y+drop*.43],[x+w*d-5,y+drop*.58]],'#7f9d9c');
}
const backRocks=[['crag',2.3,4.7,1],['juniper',6.9,4.3,1.05],['vein',10.5,5.4,1],
 ['crag',14.4,4.0,.9],['juniper',17.7,4.2,.84],['crag',22.7,9.3,1.25],['vein',19.3,11.2,.8],
 ['crag',13.8,12.0,.85],['juniper',5.9,13.2,1.05],['crag',2.1,11.9,.88]];
export function passFloor(c,map,art){
 horizon(c);
 // These stone shoulders are below the playable shelf. Their faces recede into the gorge.
 for(const [x,y,w,h] of [[52,122,93,27],[348,137,106,24],[642,107,122,31],[118,408,108,36],[573,420,138,34],[777,357,100,29]]){
  shoulder(c,x,y,w,h);
  for(let i=0;i<3;i++){
   const a=x-w*.47+i*w*.39,b=y-3-i%2*3;
   polygon(c,[[a-5,b],[a-1,b-4],[a-3,b-4],[a+1,b-12-i],[a+4,b-5],[a+2,b-5],[a+7,b]],
    i%2?'#89a79a':'#91ae9f');
  }
 }
 for(const [part,x,y,k] of backRocks){
  const [a,b]=xy(x,y);shoulder(c,a,b-1,40*k,17*k);passPiece(c,art,part,a,b,k);
 }
 const shore=banks(c,map,(x,y)=>land(map,x,y),{dark:'#687e82',rock:'#8c9c98',lip:'#a9b6aa'},17,map.exits.filter(e=>e.road));
 c.save();c.clip(shore.clip);rect(c,0,0,800,544,'#c4c7ac');
 for(let j=0;j<24;j++)for(let i=0;i<27;i++){
  const n=sample(i,j),x=i*33+(n%9),y=j*25+((n>>>5)%8);
  if(n%4===0)stroke(c,[[x-4,y+2],[x,y],[x+5,y],[x+8,y-2]],'#adb69e');
  else if(n%5===0)rect(c,x,y,3,1,'#e1dbc0');
 }
 const route=pts=>pts.map(q=>xy(...q));
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const [points,size] of [[[[5,-1],[5,6],[7,8],[10,9],[12,8],[15,8],[18,8],[21,6],[22,5]],33],[[[5,9],[6,11],[9,11],[12,9]],23]]){
  const line=route(points);stroke(c,line,'#abb59e',size+6);stroke(c,line,'#d3c4a5',size);
 }
 c.restore();
 for(const [x,y,n] of [[238,303,1],[268,328,-1],[356,279,1],[414,277,-1],[534,279,1],[578,266,-1]]){
  for(let i=0;i<3;i++)stroke(c,[[x+i*5,y+i*n],[x+i*5+2,y+i*n-2]],'#ac9d86',1.5);
 }
 c.restore();bankRim(c,shore,'#e1ddbd');
 // The shallow drag mark leads from the slab toward the cracked eastern rock.
 for(const offset of [-.18,.18]){
  const a=xy(CRAG_ROLLER.x-.6,CRAG_ROLLER.y+offset),b=xy(14.1,CRAG_ROLLER.y+offset);
  stroke(c,[a,b],'#b3ac91',2);stroke(c,[[a[0],a[1]+2],[b[0],b[1]+2]],'#e2d1aa',1);
 }
 for(const x of [8.7,11.2,13.6]){
  const [a,b]=xy(x,8);stroke(c,[[a-3,b-2],[a+1,b],[a-3,b+2]],'#a9a48f',1.2);
 }
 for(const {side,pts,k} of shore.edges){
  if(side!==2||k%3!==0)continue;const [x,y]=pts[2];
  stroke(c,[[x-4,y+4],[x-1,y+7],[x-2,y+12]],'#82968f',1.6);
  if(k%4===0)stroke(c,[[x+2,y+3],[x+4,y+6],[x+7,y+5]],'#abc1a0',1.5);
 }
}
export function passDoor(c,s,art,e,locked){
 if(e.to!=='highpass'&&s.scene!=='highpass')return false;
 const [x,y]=xy(e.x,e.y);
 if(s.scene==='basaltRun'||s.scene==='highpass'&&e.to==='basaltRun'){
  const pal=s.scene==='basaltRun'
   ?{floor:'#b19780',stone:'#92786c',edge:'#685858',light:'#c4a184',shade:'#433b46'}
   :{floor:'#c4c7ac',stone:'#8e9388',edge:'#687675',light:'#dfd7b5',shade:'#4d5b5a'};
  // The recess faces the actual horizontal exit. Its sill shares the floor
  // cell used by movement; the existing cracked rock depicts the locked path.
  const floorY=(e.y+.5)*32;
  c.save();c.translate(x,floorY);c.scale(e.face==='left'?-1:1,1);
  polygon(c,[[-2,9],[-4,-8],[0,-24],[7,-34],[16,-38],[22,-32],[24,-16],[24,4],[20,15],[8,18],[3,15]],pal.stone,pal.edge);
  polygon(c,[[16,-36],[21,-30],[23,-16],[23,3],[19,15],[18,-3]],pal.edge);
  stroke(c,[[-2,-8],[2,-23],[8,-32],[15,-35]],pal.light,2);
  stroke(c,[[18,-30],[19,-25],[22,-22]],pal.light);
  c.restore();sideDoor(c,x,floorY,e.face,false,pal);
  if(locked){
   polygon(c,[[x-19,y+4],[x-16,y-6],[x-8,y-11],[x+1,y-9],[x+7,y-15],[x+16,y-10],[x+20,y+3],[x+14,y+6],[x-12,y+7]],pal.stone,pal.edge);
   stroke(c,[[x-16,y-5],[x-9,y-9],[x-3,y-8]],pal.light,2);
   stroke(c,[[x+2,y-7],[x+6,y-3],[x+4,y+4]],pal.shade,2);
   stroke(c,[[x+8,y-13],[x+12,y-10],[x+15,y-10]],'#e0b47d',2);
  }
 }else{
  passPiece(c,art,'cairn',x-16,y,.60);
  for(let i=0;i<3;i++){rect(c,x-7-i,y-2+i*4,15+i*2,3,'#9b9e8e');rect(c,x-6-i,y-2+i*4,12+i*2,1,'#dfd7b5');}
 }
 return true;
}
const localProps={passStone:['stone',.79],passPine:['juniper',.87],passCrag:['crag',.69],passVein:['vein',.77],passSpur:['cairn',.63]};
export function passProp(c,art,o,x,y){
 if(o.kind==='passRoller'){slab(c,art,x,y,0);return true;}
 const pair=localProps[o.kind];if(!pair)return false;passPiece(c,art,pair[0],x,y,pair[1]);return true;
}
function slab(c,art,x,y,turn){
 oval(c,x,y-1,11,4,'#687b6b55');
 c.save();c.translate(x,y-14);c.rotate(turn);
 passPiece(c,art,'crag',0,14,.46);
 stroke(c,[[-11,6],[-7,5],[-4,8],[-3,12]],'#6c7770',2.8);
 stroke(c,[[-11,4],[-6,3],[-2,7]],'#e0d7b5',1.3);c.restore();
}
export function cragActor(c,s,art,quiet){
 const at=cragPosition(s);if(!at)return null;
 const e=s.events.findLast(e=>e.type==='cragRoll'),age=s.clock-e.t,u=cap((age-e.prep)/e.travel),[x,y]=xy(at.x,at.y);
 return {y:at.y+.01,paint:()=>{
  const lift=age<e.prep?Math.sin(age/e.prep*Math.PI)*5:0;
  slab(c,art,x,y-lift,quiet?0:u*4*Math.PI);
  if(!quiet&&age>e.prep)for(let i=0;i<3;i++){
   const dx=7+i*4+((u*20+i/3)%1)*4;rect(c,x-dx,y-1-i%2*3,3,2,'#d6c7a5');
  }
 }};
}
export function passUnder(c,s,art,quiet){
 if(s.scene!=='highpass'||!s.trails.breach)return;
 const [x,y]=xy(SCREE.x,SCREE.y),e=s.events.findLast(v=>v.type==='splitScree'),age=e?s.clock-e.t:2,u=cap(age/.47);
 const bounce=quiet?0:Math.sin(u*Math.PI)*4;
 passPiece(c,art,'west',x-5-u*8,y-7-u*13-bounce,.63);
 passPiece(c,art,'east',x+5+u*8,y+3+u*12-bounce,.58);
 if(age<.65){c.save();c.globalAlpha=1-age/.65;for(let i=0;i<5;i++){
  const t=cap(age/.64),dx=(i-2)*t*7;rect(c,x+dx,y-6-Math.sin(t*Math.PI)*(6+i%3*4)+t*4,3,2,'#f3dfae');
 }c.restore();}
}
function axe(c,x,y,dir,phase,progress,compact=false){
 const rear=dir==='up',left=dir==='left'||dir==='down';
 const side=left?-1:1;
 const angle=phase==='wind'?-.73*progress:phase==='strike'?-1.0+cap(progress/.48)*1.8:phase==='resting'?.24*(1-progress):.05;
 c.save();c.translate(x+side*(compact?11:rear?8:9),y-(compact?12:rear?19:17));c.scale(side,1);c.rotate(angle);
 // The pale blade on the hooked axe projects beyond the original purple sleeve.
 stroke(c,[[-2,2],[4,0],[12,-5],[19,-7]],'#6c575a',3.5);
 stroke(c,[[1,1],[12,-4],[18,-6]],'#b78d76',1.5);
 polygon(c,[[12,-6],[16,-8],[18,-10],[21,-8],[23,-4],[22,0],[19,3],[16,4],[15,0],[12,-2]],'#bfc4b7','#6e656b');
 stroke(c,[[16,1],[18,3],[21,0],[22,-3]],'#e8e1c6',1.6);
 if(!rear)oval(c,1,1,2,2,'#e9c2ad');
 c.restore();
}
export function packBody(c,s,art,e,quiet){
 const age=s.clock-e.hitAt;if(!e.hp&&age>.32)return;
 const p=groundPixel(foePosition(e,s.clock)),u=cap((s.clock-e.since)/(e.until-e.since)),caster=e.kind==='wizard';
 const phases={step:2+Math.min(2,Math.floor(3*u)),wind:u<.4?5:6,weave:u<.3?5:6,strike:u<.35?7:8,resting:u<.44?9:1,stun:10,tumble:10,righting:3,gone:11};
 const frame=!e.hp?11:age<.13?10:phases[e.phase]??(s.clock%3.8>3.55?1:0),size=COMPANION_SIZE[e.kind];
 const lift=quiet?0:e.phase==='step'?Math.sin(Math.PI*u)*1.6:e.phase==='strike'&&!caster?Math.sin(Math.PI*u)*2:0;
 const recoil=foeHitRecoil(e,s.clock,quiet);
 c.save();c.translate(recoil.x,recoil.y);c.globalAlpha*=e.hp?foeHitAlpha(e,s.clock,quiet):1-cap(age/.32);
 oval(c,p.x,p.y-1,(caster?7:9)*MONSTER_SCALE,3,'#59645e55');
 const x=Math.round(p.x-size/2),y=Math.round(p.y-size*67/80-lift);
 const heldAxe=()=>{c.save();c.translate(p.x,p.y-lift);c.scale(MONSTER_SCALE,MONSTER_SCALE);axe(c,0,0,e.face,e.phase,u,art.companions.naturalWidth===896);c.restore();};
 drawMonsterFrame(c,art.companions,12,frame,e.spec.row*4+facingColumn[e.face],x,y,size,size,{clock:s.clock,quiet,phase:e.hp?e.phase:'gone',u,face:e.face,kind:e.kind,under:!caster&&e.face==='up'?heldAxe:null,over:!caster&&e.face!=='up'?heldAxe:null});
 if(caster){
  c.save();c.translate(p.x,p.y-lift);c.scale(MONSTER_SCALE,MONSTER_SCALE);
  const dx=(charmAnchor(e).x-e.p.x)*32,dy=e.phase==='weave'?-22:-21;
  // Feather-band colours and its single recoverable bead come from the two different pieces of the outfit.
  if(e.face!=='up'){stroke(c,[[-6,-28],[0,-27],[5,-28]],'#74958a',1.4);rect(c,2,-29,2,1,'#c87674');}
  if(!e.spent){oval(c,dx,dy,2.6,2.6,'#6d8186');oval(c,dx-.4,dy-.5,1.6,1.6,'#c4dbc0');}
  c.restore();
 }
 c.restore();return y+recoil.y;
}
export function packTell(c,s,e,quiet){
 if(e.kind!=='raider')return false;
 if(!e.hp||!e.tip||!['wind','strike'].includes(e.phase))return true;
 const start=groundPixel(e.p),end=groundPixel(e.tip),u=cap((s.clock-e.since)/(e.until-e.since));
 const dx=Math.sign(end.x-start.x),dy=Math.sign(end.y-start.y),normal=[-dy,dx];
 c.save();c.globalAlpha=e.phase==='wind'?.62:.8;
 for(const sign of [-1,1])stroke(c,[[start.x+normal[0]*sign*5,start.y+normal[1]*sign*4],[end.x+normal[0]*sign*5,end.y+normal[1]*sign*4]],'#997361',1.4);
 for(let z=0;z<e.targets.length;z++){
  const p=groundPixel(e.targets[z]),on=e.phase==='strike'||z/e.targets.length<u;
  stroke(c,[[p.x-dx*3+normal[0]*3,p.y-dy*3+normal[1]*3],[p.x+dx*3,p.y+dy*3],[p.x-dx*3-normal[0]*3,p.y-dy*3-normal[1]*3]],on?'#f6d8a3':'#b49d87',1.6);
 }
 if(e.phase==='strike'&&!quiet){
  const at=groundPixel(foePosition(e,s.clock));
  for(let i=0;i<3;i++){const f=(u*2.6+i/3)%1,q=3+f*12;
   const x=at.x-dx*q+normal[0]*(i-1)*3,y=at.y-dy*q+normal[1]*(i-1)*2;
   stroke(c,[[x-dx*3,y-dy*3],[x,y-2]],'#e2d1a9',1.8);
  }
 }
 c.restore();return true;
}
function healingCross(c,x,y,r,width){
 rect(c,x-r,y-width/2,r*2,width,'#fff0bd');
 rect(c,x-width/2,y-r,width,r*2,'#fff0bd');
}
function healingBead(c,x,y,r){
 oval(c,x,y,r+.9,r+.9,'#4e6b63');
 oval(c,x,y-.3,r,r,'#afcfb1');
 healingCross(c,x,y,Math.min(2.4,r*.5),1.5);
}
export function packEffects(c,s,quiet){
 const foot=p=>groundPixel(p),above=(p,h)=>[p.x,p.y-h];
 for(const e of s.events){
  if(e.type!=='cragCrash')continue;
  const age=s.clock-e.t;if(age>.65)continue;
  const [x,y]=xy(e.at.x,e.at.y),u=age/.65;
  c.save();c.globalAlpha=1-u;
  for(let i=0;i<6;i++){
   const dx=(i-2.5)*(quiet?2:3+u*6),dy=(quiet?0:Math.sin(u*Math.PI)*(3+i%3*3));
   polygon(c,[[x+dx-3,y-dy-3],[x+dx,y-dy-5],[x+dx+3,y-dy-1],[x+dx+1,y-dy+1]],i%2?'#8fa192':'#c3c8aa');
  }
  c.restore();
 }
 for(const e of s.foes){
  if(!e.hp||e.phase!=='weave')continue;
  const other=s.foes.find(a=>a.id===e.healing&&a.hp>0);if(!other)continue;
  const a=foot(charmAnchor(e)),b=foot(foePosition(other,s.clock)),u=cap((s.clock-e.since)/(e.until-e.since));
  const pts=[above(a,22),[(a.x+b.x)/2,(a.y+b.y)/2-18],above(b,13)];
  c.save();c.setLineDash([3,4]);stroke(c,pts,'#779e91',1.6);c.setLineDash([]);c.restore();
  healingBead(c,a.x,a.y-22,3+u*2);
 }
 for(const bead of s.beads??[]){
  const p=foot(bead.p),a=foot(bead.from),h=quiet?14:14+Math.sin((s.clock-bead.start)*8)*1.3;
  const age=s.clock-bead.start,launch=Math.max(0,1-age/.20)*8;
  const trail=[[a.x,a.y-h-launch],[p.x,p.y-h-launch]];
  oval(c,p.x,p.y,5.4,2.1,'#71877c66');stroke(c,trail,'#6b8776',4);stroke(c,trail,'#bfd8af',2);
  healingBead(c,p.x,p.y-h-launch,4.4);
 }
 for(const e of s.events){
  if(!['bindBead','stealBead','cutBead','axeWall'].includes(e.type))continue;
  const age=s.clock-e.t;if(age>.58)continue;
  const p=foot(e.at),u=age/.58,h=e.type==='axeWall'?5:14;c.save();c.globalAlpha=1-u;
  for(let i=0;i<5;i++){const a=i*TAU/5,r=3+u*(quiet?4:12),x=p.x+Math.cos(a)*r,y=p.y-h+Math.sin(a)*r*.6;
   rect(c,x,y,2.4,2.4,e.type==='axeWall'?'#e8c79b':'#b5dbb4');
  }
  if(e.type==='bindBead'||e.type==='stealBead'&&e.healed)healingCross(c,p.x,p.y-h-u*8,3,2);
  c.restore();
 }
}
