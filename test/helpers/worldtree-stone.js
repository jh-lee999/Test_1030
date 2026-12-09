import assert from 'node:assert/strict';
import {game} from '../../worldtree-journey.js';

// Explicit collision/launch geometry, independent of the live Hearth roster.
// The real placement is covered by Ifrit-corner and normal native-input checks.
export function stoneContactFixture(p={x:10,y:6},options={}){
 const s=game({v:1,scene:'hearth',p,owned:['staff','bow'],equipped:'bow',water:{spring:true},...options});
 const stone=s.foes.find(e=>e.id==='basalt');assert.equal(stone?.kind,'stone');
 stone.p={x:11,y:6};stone.ends=[{x:11,y:6},{x:14,y:6}];
 return s;
}
