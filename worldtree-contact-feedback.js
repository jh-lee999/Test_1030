import {foeInvulnerable} from './worldtree-foe-hurt.js?v=quickstaff101';

// A contact against hurt protection is audible/visible, but grants no damage,
// flinch, pause, extra immunity or new attack window. Only the real weapon
// contact paths call this; an empty swing or a wall cannot invent a target.
export function recoveringContact(s,e,at,face=s.face){
 if(!foeInvulnerable(e,s.clock))return false;
 const last=s.events.findLast(a=>a.type==='recoverContact'&&a.id===e.id);
 if(last&&s.clock-last.t<.16)return false;
 s.events.push({type:'recoverContact',id:e.id,at:{...at},face,t:s.clock,boss:e===s.uros});
 return true;
}

const postures={rise:'가시 지팡이를 드는 중',aim:'금빛 탄환 조준',loose:'금빛 탄환 발사',rain:'붉은 꽃비',rootWind:'뿌리에 불을 모으는 중',rootWave:'뿌리의 파동',forkWind:'가시 지팡이 투척 준비',forkAir:'가시 지팡이 투척',forkGround:'바닥에 박힌 가시',forkBack:'지팡이를 거두는 중',forkPull:'그루터기 매듭',open:'시위를 내린 순간',stun:'시위가 풀린 순간',float:'자리를 옮기는 중',watch:'갈래 끝을 고쳐 쥐는 중',fall:'격파'};
export function bossContactPosture(u,clock){
 if(u.phase==='forkGround'&&u.pin?.hooked)return '그루터기에 밧줄 묶기';
 if(['open','stun'].includes(u.phase)){
  if(u.openHits>=2)return '붉은 고리를 여미는 중';
  if(foeInvulnerable(u,clock))return '피격 반응 중';
 }
 return postures[u.phase];
}
