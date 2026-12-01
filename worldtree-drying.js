import {boxEntry,intercept} from './worldtree-occlusion.js?v=amberglass44';
// A drying frame rolls between two end stops. Both the shade and its body follow the axle.
export const CLOTH_LINE={west:9,east:15,y:7,step:.245};
const {west,east,y,step}=CLOTH_LINE;
export function dryingLine(raw){
 const x=Number.isInteger(raw?.x)&&raw.x>=west&&raw.x<=east?raw.x:west;
 const to=raw?.to===east?east:raw?.to===west?west:x;
 return {x,to};
}
export function screenAlong(s){
 const m=s.railMove;
 if(!m)return s.drying.x;
 const u=Math.max(0,Math.min(1,(s.clock-m.start)/step));
 return m.from+(m.to-m.from)*u;
}
export function screenSolid(s,p){
 return s.scene==='dyeYard'&&p.y===y&&(s.drying.x===p.x||s.railMove?.to===p.x);
}
export function turnLine(s,notify){
 const rig=s.drying;
 rig.to=rig.to===west?east:west;s.revision++;
 s.events.push({type:'turnLine',t:s.clock,at:{...s.p},east:rig.to===east});
 notify(s,rig.to===east?'손잡이를 감자 젖은 천이 동쪽으로 굴러간다. 나무눈의 볕이 천 앞에서 꺾인다.':'줄을 반대로 감았다. 젖은 천이 서쪽 가로대로 돌아온다.',3.2);
}
export function rollLine(s,before){
 if(s.scene!=='dyeYard')return;
 const rig=s.drying;
 let start=before;
 if(s.railMove){
  const m=s.railMove;start=m.start+step;
  if(s.clock+1e-8<start)return;
  rig.x=m.to;s.railMove=null;s.revision++;
  if(rig.x===rig.to){s.events.push({type:'clothStop',at:{x:rig.x,y},t:s.clock});return;}
 }
 if(rig.x===rig.to)return;
 const next=rig.x+Math.sign(rig.to-rig.x);
 // Let Butter finish crossing the track; once the wheel starts a step it reserves both cells.
 const inLane=p=>p?.y===y&&p.x===next;
 if(inLane(s.p)||inLane(s.motion?.from)||inLane(s.motion?.to))return;
 s.railMove={from:rig.x,to:next,start};
}
// First entry into the cloth rectangle on a segment. A ray that grazes the frame is stopped too.
export function curtainDistance(a,b,column){
 if(!Number.isFinite(column))return Infinity;
 const hit=boxEntry({x:a.x-column,y:a.y-y},{x:b.x-column,y:b.y-y},.47,.30);
 return Number.isFinite(hit)?hit*Math.hypot(b.x-a.x,b.y-a.y):Infinity;
}
export function eyelid(eye,time){
 const period=eye.period*.84,phase=(time/period+eye.phase*.83)%1;
 if(phase<.71||phase>.91)return 1;
 if(phase<.75)return (.75-phase)/.04;
 if(phase<=.85)return 0;
 return (phase-.85)/.06;
}

export function catchPellet(s,shot,before,column){
 if(!shot||!Number.isFinite(column))return;
 intercept(s,shot,before,{x:column,y},{x:screenAlong(s),y},.47,.30,'cloth');
}
