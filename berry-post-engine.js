import {dock,homes,dirs,land,dist,route} from './berry-post-world.js';
const patrol=[{x:12,y:7},{x:20,y:7},{x:20,y:8},{x:12,y:8}];
const walker=p=>({x:p.x,y:p.y,fromX:p.x,fromY:p.y,travel:0,duration:.16,face:1});
export function create(){
 return {player:{...walker({x:6,y:11}),aim:'up'},birds:homes.map((h,i)=>({...walker(h),id:i,mood:'nest'})),
   hog:{...walker(patrol[0]),leg:1,alert:0},fruit:null,cool:0,whistle:0,flight:null,clock:0,
   notice:'막배가 왔어요. 빨랫마당과 창고의 우편새 두 마리를 선착장으로 데려가세요.',noticeTime:4,depart:0,done:false};
}
export function restore(raw){
 const g=create();if(!raw||raw.v!==1||!Array.isArray(raw.birds)||raw.birds.length!==2)return g;
 if(!raw.player||!land(raw.player.x,raw.player.y))return g;
 for(const b of raw.birds)if(!b||!land(b.x,b.y)||!['nest','follow','return','aboard'].includes(b.mood))return g;
 g.player={...walker(raw.player),aim:Object.hasOwn(dirs,raw.player.aim)?raw.player.aim:'up'};
 g.birds=raw.birds.map((b,i)=>({...walker(b),id:i,mood:b.mood}));
 if(raw.hog&&land(raw.hog.x,raw.hog.y)&&Number.isInteger(raw.hog.leg)&&patrol[raw.hog.leg]){
   g.hog={...walker(raw.hog),leg:raw.hog.leg,alert:Number.isFinite(raw.hog.alert)?Math.min(.8,Math.max(0,raw.hog.alert)):0};
 }
 if(raw.fruit&&land(raw.fruit.x,raw.fruit.y)&&Number.isFinite(raw.fruit.life)&&raw.fruit.life>0&&raw.fruit.life<=8
   &&Number.isFinite(raw.fruit.eating)&&raw.fruit.eating>=0&&raw.fruit.eating<2.8){
   g.fruit={x:raw.fruit.x,y:raw.fruit.y,noticed:raw.fruit.noticed===true,life:raw.fruit.life,eating:raw.fruit.eating};
 }
 if(raw.flight&&land(raw.flight.to?.x,raw.flight.to?.y)&&Number.isFinite(raw.flight.from?.x)&&Number.isFinite(raw.flight.from?.y)
   &&Number.isFinite(raw.flight.time)&&raw.flight.time>=0&&raw.flight.time<.30){
   g.flight={from:{...raw.flight.from},to:{...raw.flight.to},time:raw.flight.time};
 }
 g.cool=Number.isFinite(raw.cool)?Math.max(0,Math.min(2.2,raw.cool)):0;
 g.done=g.birds.every(b=>b.mood==='aboard');g.depart=g.done?3:0;return g;
}
export const snapshot=g=>({v:1,hog:{x:g.hog.x,y:g.hog.y,leg:g.hog.leg,alert:g.hog.alert},fruit:g.fruit?{...g.fruit}:null,cool:g.cool,flight:g.flight?structuredClone(g.flight):null,player:{x:g.player.x,y:g.player.y,aim:g.player.aim},birds:g.birds.map(({x,y,mood})=>({x,y,mood}))});
export function display(w){const k=w.travel/w.duration;return {x:w.x+(w.fromX-w.x)*k,y:w.y+(w.fromY-w.y)*k};}
function walk(w,x,y,duration){
 if(w.travel||!land(x,y))return false;
 w.fromX=w.x;w.fromY=w.y;if(x!==w.x)w.face=x>w.x?-1:1;
 w.x=x;w.y=y;w.duration=duration;w.travel=duration;return true;
}
function towards(w,to,duration,stop=0){
 if(w.travel||dist(w,to)<=stop)return;
 const step=route(w,to)?.[0];if(step)walk(w,step.x,step.y,duration);
}
function note(g,text){g.notice=text;g.noticeTime=3.6;}
export function move(g,dir){
 if(g.done||!dirs[dir]||g.player.travel)return false;
 const p=g.player,[dx,dy]=dirs[dir];p.aim=dir;if(dx)p.face=dx>0?-1:1;
 return walk(p,p.x+dx,p.y+dy,.13);
}
export function whistle(g){
 if(g.done||g.whistle>.03)return;
 g.whistle=.65;let found=false;
 for(const b of g.birds){
   if(b.mood!=='nest'||dist(g.player,b)>3)continue;
   const path=route(b,g.player);if(!path||path.length>3)continue;
   b.mood='follow';found=true;
 }
 note(g,found?'우편새가 대답했어요. 선착장까지 따라와요.':
   g.birds.some(b=>b.mood==='follow')?'동행 중인 새가 대답해요.':'가까운 곳에서 불러야 새가 알아들어요.');
}
export function sling(g,target){
 if(g.done||g.cool>0)return false;
 const p=g.player,[dx,dy]=dirs[p.aim],dest=target??{x:p.x+dx*6,y:p.y+dy*6};
 const vx=dest.x-p.x,vy=dest.y-p.y,len=Math.hypot(vx,vy);if(!len)return false;
 let end={x:p.x,y:p.y};
 for(let d=.1;d<=Math.min(len,6)+.01;d+=.1){
   const x=Math.round(p.x+vx/len*d),y=Math.round(p.y+vy/len*d);
   if(!land(x,y)||(x!==end.x&&y!==end.y&&(!land(x,end.y)||!land(end.x,y))))break;
   end={x,y};
 }
 if(!dist(end,p)){note(g,'바로 앞이 막혀 있어요.');return false;}
 if(vx)p.face=vx>0?-1:1;
 g.flight={from:display(p),to:end,time:0};g.cool=2.2;return true;
}
export function advance(g,dt){
 g.clock+=dt;g.whistle=Math.max(0,g.whistle-dt);g.cool=Math.max(0,g.cool-dt);g.noticeTime=Math.max(0,g.noticeTime-dt);
 for(const w of [g.player,g.hog,...g.birds])w.travel=Math.max(0,w.travel-dt);
 for(const b of g.birds)if(b.boardTime>0)b.boardTime=Math.max(0,b.boardTime-dt);
 if(g.done){if(g.birds.some(b=>b.boardTime>0))return;g.depart=Math.min(3,g.depart+dt);return;}
 if(g.flight){
   g.flight.time+=dt;
   if(g.flight.time>=.30){
     const p=g.flight.to,path=route(g.hog,p);
     g.fruit={...p,life:8,eating:0,noticed:!!path&&path.length<=9};g.flight=null;
   }
 }
 const h=g.hog;
 if(g.fruit){
   const f=g.fruit;f.life-=dt;
   if(f.noticed){if(dist(h,f))towards(h,f,.23);else f.eating+=dt;}
   if(f.eating>=2.8||f.life<=0)g.fruit=null;
 }
 const threatened=g.fruit?.noticed?[]:g.birds.filter(b=>b.mood==='follow'&&dist(b,h)<=3&&(route(b,h)?.length??Infinity)<=3);
 h.alert=threatened.length?Math.min(.8,h.alert+dt):0;
 if(h.alert>0&&h.alert===dt)note(g,'멧돼지가 코를 벌름거려요. 열매로 시선을 돌릴 수 있어요.');
 if(!g.fruit?.noticed&&!h.alert){
   if(!dist(h,patrol[h.leg])&&!h.travel)h.leg=(h.leg+1)%patrol.length;
   towards(h,patrol[h.leg],.34);
 }
 let leader=g.player;
 for(const b of g.birds){
   const home=homes[b.id];
   if(b.mood==='return'){
     towards(b,home,.10);if(!dist(b,home)&&!b.travel)b.mood='nest';
   }else if(b.mood==='follow'){
     if(h.alert>=.8&&threatened.includes(b)){
       b.mood='return';note(g,'놀란 우편새가 처음 만난 곳으로 돌아가요.');continue;
     }
     if(dist(g.player,dock)<=1&&dist(b,dock)<=3&&!b.travel){
       b.mood='aboard';b.boardTime=.55;note(g,'우편새가 배에 올라탔어요. 편지 한 통 인계!');continue;
     }
     towards(b,leader,.125,1);leader=b;
   }
 }
 if(g.birds.every(b=>b.mood==='aboard')){g.done=true;note(g,'두 통 모두 도착! 막배가 출항합니다.');}
}
