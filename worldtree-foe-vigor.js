import {groundPixel} from './worldtree-patrol.js?v=foundry68';

export function vigorVisible(e,clock){
 return !e.sentry&&!e.finishAt&&e.hp>0&&e.hp!==e.spec.hp&&clock-e.hitAt<2.2&&e.phase!=='tumble';
}
export function raisedVigor(e,clock){
 return !e.guardian&&!e.warden&&vigorVisible(e,clock);
}
// The body renderer supplies its actual cell top, including lift and recoil.
// Leave the existing notice/counter marks a clear lane above the head.
export function vigorLayout(e,where,clock,bodyTop){
 if(!vigorVisible(e,clock))return null;
 const raised=raisedVigor(e,clock);if(raised&&!Number.isFinite(bodyTop))return null;
 const at=groundPixel(where),w=e.spec.hp*5+2,age=clock-e.hitAt;
 return {x:Math.round(at.x-w/2),y:Math.round(raised?Math.min(bodyTop-8,at.y-53):at.y+3),w,h:5,
  alpha:Math.min(1,(2.2-age)/.35),flash:age<.15,raised};
}
