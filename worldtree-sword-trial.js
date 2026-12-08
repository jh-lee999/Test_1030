import {SWORD_START,SWORD_SOCKETS} from './worldtree-secret-fields.js?v=utility204';
const same=(a,b)=>a.x===b.x&&a.y===b.y;
export const weightSocket=p=>SWORD_SOCKETS.findIndex(q=>same(p,q));
export const seatedWeights=s=>s.secrets.blocks.filter(p=>weightSocket(p)>=0).length;
export const pinnedWeightText=s=>s.upgrades.has('sword')||seatedWeights(s)===2?'두 돌추의 고정쇠가 잠겼다. 북쪽 문이 열려 있다.':'홈의 고정쇠가 돌추를 붙들고 있다. 남은 돌추를 빈 홈에 맞추자.';
export function looseWeightReturns(s){
 return s.secrets.blocks.flatMap((p,index)=>weightSocket(p)<0&&!same(p,SWORD_START[index])?[{index,from:p,to:SWORD_START[index]}]:[]);
}
export function trialWeightPosition(s,index){
 const p=s.secrets.blocks[index],m=s.secretMove;
 if(m?.index!==index)return p;
 const u=Math.max(0,Math.min(1,(s.clock-m.t)/.2));return {x:m.from.x+(m.to.x-m.from.x)*u,y:m.from.y+(m.to.y-m.from.y)*u};
}
export function swordNoticeZones(s){
 if(s.scene!=='secretSword')return [];
 const blocks=s.secrets.blocks.map((_,i)=>trialWeightPosition(s,i));
 return [...blocks.map(p=>({x:p.x-.25,y:p.y-.9,w:1.5,h:2,gap:5})),...SWORD_SOCKETS.map(p=>({x:p.x-.2,y:p.y+.35,w:1.4,h:1,gap:5})),{x:8.75,y:7.1,w:1.5,h:2,gap:5},{x:11.6,y:4.85,w:1.8,h:1.15,gap:5},{x:11.8,y:1.7,w:1.4,h:2.4,gap:6}];
}
export function swordTrialStep(s){
 if(s.scene!=='secretSword')return null;
 if(s.upgrades.has('sword'))return {id:'exit',target:{x:12,y:14},points:[],text:['강화한 검으로 모험 계속하기','두 홈의 고정쇠가 닫혔다. 남쪽 계단으로 돌아갈 수 있다.','내려찍기가 전방의 여러 적과 풀에 닿는다.']};
 const blocks=s.secrets.blocks;
 if(seatedWeights(s)===2)return {id:'reward',target:{x:12,y:3},points:[{x:12,y:5},{x:12,y:3}],text:['열린 북쪽 문 너머 검 강화하기','두 홈에서 이어진 황동 이음새가 북쪽 문까지 밝아졌다.','문 너머 받침대 곁에서 조사해.']};
 const loose=blocks.map((p,index)=>({...p,index})).filter(p=>weightSocket(p)<0).sort((a,b)=>Math.hypot(a.x-s.p.x,a.y-s.p.y)-Math.hypot(b.x-s.p.x,b.y-s.p.y));
 const block=loose[0],socket=SWORD_SOCKETS.filter(p=>!blocks.some(b=>same(p,b))).sort((a,b)=>Math.hypot(a.x-block.x,a.y-block.y)-Math.hypot(b.x-block.x,b.y-block.y))[0];
 const pillar=block.x===9&&block.y===9,placed=seatedWeights(s);
 return {id:'weight-'+block.index,target:{x:block.x,y:block.y},socket,points:[block,socket],text:[placed?'남은 돌추를 빈 홈에 밀어 넣기':'돌추 두 개로 북쪽 문의 고정쇠 열기',pillar?'돌추의 북쪽 면을 기둥이 막는다. 옆면에는 설 자리가 남아 있다.':placed?'한쪽 홈의 고정쇠가 잠겼다. 다른 홈의 황동 이음새는 아직 어둡다.':'바닥의 두 홈에서 황동 이음새가 북쪽 문으로 이어진다.','검으로 돌추의 면을 민다. 아래 손잡이는 홈에 끼우지 않은 돌추만 돌려놓는다.']};
}
