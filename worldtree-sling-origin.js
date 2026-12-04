import {DIRECTIONS} from './worldtree-world.js?v=relic23';

// Shared with the unchanged whole-character sling drawing. Offsets are pixels
// from its centre/feet, not a second guessed muzzle for collision effects.
export const SLING_GRIP={
 left:{mouth:[-21,-18],hand:[-12,-8],width:5},
 right:{mouth:[21,-18],hand:[12,-8],width:5},
 up:{mouth:[18,-34],hand:[13,-14],width:5},
 down:{mouth:[-7,-2],hand:[-11,-10],width:5}
};
export function slingOrigin(shot,height=.57){
 const {mouth}=SLING_GRIP[shot.face],[dx,dy]=DIRECTIONS[shot.face];
 const from={x:shot.from.x+mouth[0]/32,y:shot.from.y+.88+mouth[1]/32-height};
 if((shot.to.x-from.x)*dx+(shot.to.y-from.y)*dy<3/32){from.x=shot.to.x-dx*3/32;from.y=shot.to.y-dy*3/32;}
 return from;
}
