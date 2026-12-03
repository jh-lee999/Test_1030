export const SENTRY='foundry-sentry';
export const SENTRY_HP=10;
export const sentryOf=s=>s.foes.find(e=>e.id===SENTRY&&e.hp>0);
export const sentryArmoured=e=>e.sentry&&e.hp>0&&e.phase!=='resting';
export function sentryGateOpen(s){
 if(!s.cleared.has(SENTRY))return false;
 const down=s.events.findLast(e=>e.type==='foeDown'&&e.id===SENTRY);
 return !down||s.clock-down.t>=.5;
}
