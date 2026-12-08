import {drawWorldObject} from './worldtree-object-ink.js?v=focus187';
import {CLOTH_LINE,screenAlong} from './worldtree-drying.js?v=amberglass44';
import {rect,stroke,polygon,sample} from './worldtree-fieldcraft-art.js?v=secrets194b';

const parts=['pollard','thorn','arch','eye','mill','madder','indigo','drum','rush','clamp','shears','pedal'];
export function mirePiece(c,art,name,x,feet,k=1){
 const i=parts.indexOf(name),size=Math.round(96*k);
 drawWorldObject(c,art.mire,i%4*96,(i>>2)*96,96,96,Math.round(x-48*k),Math.round(feet-84*k),size,size);
}
const groves={
 reedgate:[[34,5,1.2],[156,117,1.10],[323,122,.65],[389,116,.88],[453,110,.65],[610,108,1.12],[738,142,.75],[41,271,.83],[60,435,1.22],[167,475,.76],[240,447,.94],[371,389,1.05],[435,423,.70],[573,466,1.03],[686,467,.79]],
 watchmere:[[52,149,.84],[116,92,1.2],[294,125,.94],[360,158,1.26],[404,151,.71],[558,126,.81],[756,183,1.14],[275,190,.80],[36,373,1.03],[301,425,1.03],[372,442,.81],[449,471,1.03],[580,469,1.12],[703,421,.94]],
 dyeYard:[[66,112,1.14],[331,139,.93],[375,110,.71],[467,88,1.17],[526,97,.87],[691,70,1.05],[757,134,.79],[42,318,.72],[139,484,1.04],[252,481,.73],[374,476,1.12],[455,445,.85],[591,401,1.18],[720,377,.78]],
 hedgepath:[[35,114,1.04],[126,130,.72],[301,107,.82],[392,116,.87],[615,151,.76],[724,217,1.14],[42,358,.83],[156,350,.78],[265,383,1.08],[403,449,1.18],[508,441,.78],[718,480,1.02]]
};
function treeIsland(c,art,x,y,k,name){
 c.save();c.translate(x,y+2);c.scale(1,-.29);c.globalAlpha=.20;mirePiece(c,art,name,0,0,k);c.restore();
 const w=25*k;
 polygon(c,[[x-w,y-1],[x-w+4,y-5],[x-w*.35,y-7],[x+4,y-6],[x+w*.58,y-4],[x+w,y],[x+w-4,y+4],[x+5,y+5],[x-w*.62,y+5]],'#7e897a');
 stroke(c,[[x-w+5,y+5],[x-3,y+7],[x+5,y+6],[x+w-6,y+7]],'#adbaaa');
 mirePiece(c,art,name,x,y,k);
}
export function mireBackdrop(c,map,x=0,y=0,width=800,height=544){
 if(!Object.hasOwn(groves,map.id))return false;
 const light=map.id==='hedgepath';
 rect(c,x,y,width,height,light?'#99aaa1':'#899497');
 const gradient=c.createLinearGradient(0,0,0,544);
 gradient.addColorStop(0,'#596c713e');gradient.addColorStop(.4,'#bfd0bb18');gradient.addColorStop(1,'#50666c34');
 c.fillStyle=gradient;c.fillRect(x,y,width,height);return true;
}
export function mireWater(c,map,art){
 mireBackdrop(c,map);
 for(let j=0;j<14;j++)for(let i=-1;i<10;i++){
  const n=sample(i+map.id.length,j),x=i*92+n%30,y=j*44+(n>>>6)%16,w=24+(n>>>12)%34;
  polygon(c,[[x-w,y],[x-w*.6,y-4],[x-5,y-3],[x+8,y-6],[x+w*.73,y-5],[x+w,y-2],[x+w-7,y+1],[x+4,y+3],[x-w*.48,y+2]],n%4?'#929f9b':'#7d898b');
  if(n%4===0)stroke(c,[[x-21,y+5],[x-7,y+5],[x-2,y+4],[x+11,y+4]],'#acb9a8');
 }
 for(const [i,[x,y,k]] of groves[map.id].entries()){
  if(map.tiles[Math.floor(y/32)]?.[Math.floor(x/32)]==='.')continue;
  treeIsland(c,art,x,y,k,i%3?'pollard':'thorn');
  if(i%4===1){treeIsland(c,art,x+19,y+3,k*.64,'thorn');mirePiece(c,art,'rush',x-18,y+7,.52);}
 }
 // Damp, low hummocks leave long strips of open water where the distant trees reflect.
 for(let j=1;j<11;j++)for(let i=1;i<12;i++){
  const n=sample(i*19,j*23);if(n%6!==0)continue;
  const x=i*67+n%17,y=j*47+(n>>>8)%11;
  if(map.tiles[Math.floor(y/32)]?.[Math.floor(x/32)]==='.')continue;
  stroke(c,[[x-13,y],[x-6,y-2],[x+3,y-2],[x+10,y]],'#a7b4a2',2);
 }
}
export function passageArch(c,art,x,feet){
 mirePiece(c,art,'arch',x,feet-1,1.17);
}
export function millHouse(c,art,x,y){
 polygon(c,[[x-61,y-5],[x-51,y-19],[x-20,y-29],[x+26,y-33],[x+54,y-19],[x+66,y-5],[x+59,y+7],[x+22,y+16],[x-34,y+13]],'#8a947d');
 for(let j=0;j<7;j++){
  const k=sample(37,j),yy=y+6+j*5,off=k%3-1;
  polygon(c,[[x-13+off,yy],[x+14,yy-1],[x+14-off,yy+3],[x-14,yy+4]],j%3?'#a18b75':'#b39c80','#817970');
  if(j%2===0){rect(c,x-10,yy+1,2,1,'#cab292');rect(c,x+10,yy,1,2,'#7f7568');}
 }
 mirePiece(c,art,'mill',x,y+4,1.61);
}
export function clothRails(c){
 const left=(CLOTH_LINE.west+.5)*32,right=(CLOTH_LINE.east+.5)*32,y=(CLOTH_LINE.y+.8)*32;
 for(const dy of [-1,4])stroke(c,[[left-13,y+dy],[right+13,y+dy]],dy===4?'#9a9681':'#6f7b70',2);
 for(let x=left-10;x<right+15;x+=12)stroke(c,[[x,y],[x-1,y+4]],'#b6a78b',2);
 for(const col of [8,16]){
  const x=(col+.5)*32,stop=col===8?left:right;
  stroke(c,[[x,y-38],[x,y-17],[stop,y-2]],'#8a8d79',2);
  rect(c,stop-2,y-4,4,8,'#89776a');rect(c,stop-2,y-4,4,2,'#cbb796');
 }
}
export function movingFrame(c,s,art,quiet=false){
 const col=screenAlong(s),x=(col+.5)*32,y=(CLOTH_LINE.y+.86)*32;
 const bob=s.railMove?Math.sin((col-CLOTH_LINE.west)*Math.PI)*.9:0;
 const hit=s.events.findLast(e=>e.type==='foeCover'&&e.surface==='cloth'),age=hit?s.clock-hit.t:1;
 const struck=age<.32&&Math.abs(hit.at.x-col)<.8;
 const shake=struck&&!quiet?Math.sin(age/.32*Math.PI*4)*(1-age/.32)*2:0;
 mirePiece(c,art,'madder',x+shake,y+bob,.86);
 if(struck){
  const u=age/.32;
  for(const side of [-1,1])stroke(c,[[x+side*(7+u*5),y-12-u*3],[x+side*(9+u*7),y-10-u*2]],'#c4d1c3',1.5);
 }
 if(s.railMove){
  const step=s.clock-s.railMove.start,u=Math.min(1,step/CLOTH_LINE.step),left=x+(s.railMove.to>s.railMove.from?-6:7);
  rect(c,left,y-5+u*6,1,2,'#b1bfb1');
 }
}
export function handwheel(c,s,art,o,x,y){
 mirePiece(c,art,'drum',x,y,.65);
 const col=screenAlong(s),angle=col*1.75,a=x-8,b=y-18;
 stroke(c,[[a,b],[a+Math.cos(angle)*5,b+Math.sin(angle)*4]],'#574f56',3);
 rect(c,a+Math.cos(angle)*5-1,b+Math.sin(angle)*4-1,3,3,'#d2b68a');
}
export const pupilAt=(x,feet,angle,open)=>[x-2+Math.cos(angle)*3,feet-26+Math.sin(angle)*open];
export function openEye(c,s,lens,x,y){
 const open=lens?.open??1,angle=lens?.angle??0,cx=x-2,cy=y-26,w=8,h=Math.max(0,open)*4.7;
 stroke(c,[[cx-w-2,cy+1],[cx-w+2,cy-3],[cx,cy-5],[cx+w-1,cy-3],[cx+w+2,cy]],'#8f7669',2);
 if(open<=.2){stroke(c,[[cx-w,cy],[cx-2,cy+2],[cx+2,cy+2],[cx+w,cy-1]],'#544d52',2);return;}
 polygon(c,[[cx-w,cy],[cx-w+3,cy-h*.7],[cx-1,cy-h],[cx+4,cy-h*.78],[cx+w,cy],
  [cx+4,cy+h*.67],[cx,cy+h],[cx-4,cy+h*.70]],s.exposedBy===lens?.eye&&s.exposure>.4?'#f1bd87':'#dfbd8f','#645659');
 const [xx,yy]=pupilAt(x,y,angle,open);
 rect(c,xx-1,yy-h*.62,3,Math.max(1,Math.round(h*1.2)),'#675458');
 if(open>.58)rect(c,xx-1,yy-2,1,1,'#fff0c2');
}


const fittings={selvageClamp:['clamp',0],shearsBench:['shears',1],loomPedal:['pedal',2]};
export function loomFitting(c,s,art,o,x,y){
 const part=fittings[o.kind];
 if(!part)return false;
 const [key,index]=part,event=s.events.findLast(e=>e.type==='stitch'&&e.index===index);
 const phase=event?Math.min(1,(s.clock-event.t)/.7):1,done=s.veil.stitches>index,k=.70;
 mirePiece(c,art,key,x,y+(key==='pedal'&&done?2:0),k);
 if(key==='clamp'){
  const end=done?x+18:x+13;
  stroke(c,[[x+4,y-19],[x+9,y-16+(done?0:4)],[end,y-15]],'#b58a93',2);
  rect(c,end-1,y-16,3,3,'#dfb6ad');
 }else if(key==='shears'&&phase<1){
  const a=x+6,b=y-12;stroke(c,[[a,b],[a+5,b-2-5*phase]],'#e4dbc3',2);
  stroke(c,[[a,b],[a+6,b-6+4*phase]],'#a5b6ae',2);
 }else if(key==='pedal'){
  const d=done?3:0;
  stroke(c,[[x-12,y-6+d],[x-13,y-17],[x-10,y-27]],'#8f887b',2);
  if(phase<1)rect(c,x-11,y-8+Math.sin(phase*Math.PI)*3,8,2,'#dbc29c');
 }return true;
}
