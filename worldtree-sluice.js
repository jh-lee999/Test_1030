export const SLUICE_STONE='sluice-stone';
export const SLUICE_HP=8;
// Keep the western encounter below the cave approach and away from Naia.
export const SLUICE_ARENA={left:7,right:11,top:11,bottom:13};
export const sluicePack=e=>e.id===SLUICE_STONE||e.id==='sluice-bead';
export const outsideSluice=p=>p.x<SLUICE_ARENA.left||p.x>SLUICE_ARENA.right||p.y<SLUICE_ARENA.top||p.y>SLUICE_ARENA.bottom;
export const stoneArmoured=e=>e.guardian&&e.hp>0&&!['resting','stun'].includes(e.phase);
export function sluiceStone(s){
 if(s.scene!=='lake'||!s.p||s.p.x>15||s.p.y<10||!s.foes)return null;
 return s.foes.find(e=>e.guardian&&e.hp>0)??null;
}
