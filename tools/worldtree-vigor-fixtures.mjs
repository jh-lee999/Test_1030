import {game} from '../worldtree-journey.js';
import {markFoeHurt} from '../worldtree-foe-hurt.js';
import {DIRECTIONS} from '../worldtree-world.js';

// Explicit rendering fixtures, separate from whole-earned native campaigns.
const roles=[['freightCut','rail-fork'],['southwall','orchard-run'],['freightCut','pier-stone'],
 ['millRace','bank-bear'],['millRace','mill-drop'],['fenroad','dock-wick'],
 ['freightCut','canal-drone'],['works','yard-guard'],['highpass','crag-axe'],['highpass','crag-bead']];
export function* vigorFixtures(){
 for(const [scene,id] of roles){
  const base=game({v:1,scene,owned:['staff','bow','sword','rope','shroud','crown'],intro:3});
  for(const face of Object.keys(DIRECTIONS))for(const phase of ['rest','step','wind','strike','resting','stun','righting','tumble'])for(const quiet of [false,true])for(const age of [.06,.3]){
   const s=structuredClone(base),e=s.foes.find(e=>e.id===id);if(!e)throw Error('Missing fixture actor '+id);
   const [dx,dy]=DIRECTIONS[face];s.clock=5;e.face=face;e.phase=phase;e.since=4.8;e.until=5.4;e.strikeAt=4.8;
   e.to={x:e.p.x+dx,y:e.p.y+dy};e.tip={x:e.p.x+dx*2,y:e.p.y+dy*2};e.targets=[{...e.tip},{x:e.p.x+dx*3,y:e.p.y+dy*3}];
   e.hp=1;e.hitAt=s.clock-age;markFoeHurt(e,e.hitAt);
   yield {name:[id,face,phase,quiet?'quiet':'normal',age].join('/'),s,e,quiet};
  }
 }
}
export const fixtureArt={small:{traceName:'small',naturalWidth:960,naturalHeight:1920},patrols:{traceName:'patrols',naturalWidth:768,naturalHeight:1024},companions:{traceName:'companions',naturalWidth:960,naturalHeight:640}};
export function recordingCanvas(){
 const calls=[],images=[],stack=[];let values={globalAlpha:1,imageSmoothingEnabled:false},m=[1,0,0,1,0,0];
 const normalized=v=>v&&typeof v==='object'?v.traceName??'object':v;
 function multiply(n){const [a,b,c,d,e,f]=m,[A,B,C,D,E,F]=n;m=[a*A+c*B,b*A+d*B,a*C+c*D,b*C+d*D,a*E+c*F+e,b*E+d*F+f];}
 const context=new Proxy({}, {
  get(_,name){
   if(name in values)return values[name];
   return (...args)=>{
    calls.push([name,...args.map(normalized)]);
    if(name==='save')stack.push({values:{...values},m:[...m]});
    else if(name==='restore'){const saved=stack.pop();values=saved.values;m=saved.m;}
    else if(name==='translate')multiply([1,0,0,1,...args]);
    else if(name==='scale')multiply([args[0],0,0,args[1],0,0]);
    else if(name==='rotate'){const c=Math.cos(args[0]),s=Math.sin(args[0]);multiply([c,s,-s,c,0,0]);}
    else if(name==='drawImage'){
     const [image,,,,,x,y,w,h]=args;
     if(args.length===9){const ys=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([x,y])=>m[1]*x+m[3]*y+m[5]);images.push({name:image.traceName,top:Math.min(...ys),args:args.map(normalized)});}
    }
    else if(name==='createLinearGradient'||name==='createRadialGradient')return {traceName:'gradient',addColorStop(...values){calls.push(['addColorStop',...values]);}};
   };
  },
  set(_,name,value){values[name]=value;calls.push(['set',name,normalized(value)]);return true;}
 });
 return {context,calls,images};
}
