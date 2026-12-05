// The double throw keeps one contact closed after its neighbour loses power.
export const CONTACTS=[
 {bit:1,x:12,y:7,label:'세모 집전판'},
 {bit:2,x:10,y:11,label:'두 줄 집전판'}
];
export const unlitContact=(s,p)=>s.scene==='switchyard'&&CONTACTS.some(c=>!(s.trails.contacts&c.bit)&&c.x===p.x&&c.y===p.y);
export const INSPECTOR='inspection-drone';
const bridgeStart=16;
export const bridgeGap=p=>p.y===6&&p.x>=bridgeStart&&p.x<bridgeStart+3;
export const batteryInReach=(p,trails)=>p.x<bridgeStart||trails.contacts===3;
export const yardScene=id=>id==='works'||id==='switchyard';
export function yardField(scene,exit,prop){
 return scene('switchyard','모나티엄 · 화물 검수 선로','works',
  [[3,2,6,8],[4,6,15,9],[5,8,15,12],[4,10,10,13],[16,6,18,6],[19,4,22,8],[20,2,22,5]],
  [exit(4,2,'works',[6,12],'up','발굴장 남쪽 검수문'),exit(21,2,'freightCut',[4,8],'up','화물 수로 연락교',{yard:true})],
  [prop('yardCabinet',6,6,'검수반 회로도 살피기'),prop('insulator',9,8),prop('insulator',10,8),prop('insulator',8,10),prop('cableSpool',13,12)],
  {spawn:{x:4,y:3}});
}
export const contacts=value=>Number.isInteger(value)&&value>=0&&value<=3?value:0;
export function bridgeTravel(s){
 if(s.trails.contacts!==3)return 0;
 const change=s.events.findLast(e=>e.type==='relayContact'&&e.final);
 return change?Math.min(1,Math.max(0,(s.clock-change.t)/.8)):1;
}
export const yardSolid=(s,p)=>s.scene==='switchyard'&&bridgeGap(p)&&bridgeTravel(s)<1;
function closeContact(s,p,notify){
 if(s.trails.contacts&p.bit)return false;
 s.trails.contacts|=p.bit;s.revision++;
 const final=s.trails.contacts===3;
 s.events.push({type:'relayContact',at:{x:p.x,y:p.y},bit:p.bit,final,t:s.clock,life:1.5});
 notify(s,final?'두 불이 한꺼번에 켜졌다. 철컥, 동쪽 수로 위로 철판이 맞물린다.':p.label+'에 불이 남았다. 다른 선은 아직 차갑다.',3.1);
 return true;
}
export function conductPulses(s,before,notify){
 if(s.trails.contacts===3)return;
 for(const e of s.events){
  if(e.type!=='pulseLand'||e.cover||e.t<=before||e.owner!==INSPECTOR)continue;
  const pad=CONTACTS.find(p=>Math.hypot(e.at.x-p.x,e.at.y-p.y)<=.48);
  if(pad)closeContact(s,pad,notify);
 }
}
export function yardPrompt(s){
 if(s.scene!=='switchyard'||s.motion)return null;
 const p=CONTACTS.find(p=>p.x===s.p.x&&p.y===s.p.y);
 return p?{...p,kind:'yardContact',label:s.purse.paid.has(INSPECTOR)&&!(s.trails.contacts&p.bit)?'축전지 물리기':p.label+' 살피기'}:null;
}
export function inspectYard(s,o,notify){
 if(o.kind==='yardCabinet'){
  const count=Number(!!(s.trails.contacts&1))+Number(!!(s.trails.contacts&2));
  notify(s,count===2?'두 집전판에 불이 들어왔다. 동쪽 연락교의 철판이 맞물렸다.':count===1?'한쪽 회로에 불이 남았다. 꺼진 전선 끝에 집전판이 하나 더 있다.':'검수반의 회로도다. 드론과 축전지에서 두 집전판을 거쳐 동쪽 연락교로 선이 이어진다.');
  return true;
 }
 if(o.kind!=='yardContact')return false;
 if(s.trails.contacts&o.bit)notify(s,'금속판이 따뜻하다. 불이 켜진 쪽으로 전선이 이어진다.');
 else if(s.purse.paid.has(INSPECTOR))closeContact(s,CONTACTS.find(p=>p.bit===o.bit),notify);
 else if(s.cleared.has(INSPECTOR))notify(s,'양쪽 단자가 비었다. 쓰러진 드론 곁에서 작은 축전지가 반짝인다.');
 else notify(s,'판 가운데의 검은 자국이 드론 탄흔과 똑같다. 발밑에 조준점이 멎는 순간 비켜 보자.');
 return true;
}
export function yardLead(s){
 if(s.scene!=='switchyard')return null;
 if(s.trails.contacts===3)return ['연락교 건너 화물 수로로','검수반 위의 불 두 개가 다 켜졌어.','동쪽 철판을 건너 북쪽 계단으로 나가. 다음엔 수로 쪽에서도 들어올 수 있어.',21,2];
 const drop=s.purse.drops.get(INSPECTOR);
 if(drop)return ['드론이 떨어뜨린 축전지 줍기','바닥의 구리 단자가 반짝여.','축전지가 떨어진 자리로 걸어가 주운 뒤, 꺼진 집전판 위에서 단자에 물려.',drop.x,drop.y];
 const p=CONTACTS.find(p=>!(s.trails.contacts&p.bit)),battery=s.purse.paid.has(INSPECTOR);
 return [p.label+'에 전류 보내기','발판에서 뻗은 두 전선이 동쪽의 끊긴 철교로 모여.',battery?'주운 축전지를 가지고 꺼진 금속판 위에서 조사해.':'동판 위에 서서 드론의 조준점이 멈추면 옆으로 비켜. 드론을 잡은 뒤 떨어진 축전지를 물려도 돼.',p.x,p.y];
}
