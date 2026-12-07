// Existing complete artwork, sampled before the old half-size packing stage.
// Units and anchors double with density; display size is set separately below.
export const NATIVE_BUTTER={columns:9,cell:168,height:256,unit:128,center:84,foot:200,staffFrames:[6,7,8],smooth:true};
export const NATIVE_SWORD={columns:3,cell:256,height:256,unit:128,center:128,foot:200,smooth:true};
export const BUTTER_WORLD_SIZE=52;
export const BUTTER_SCALE=BUTTER_WORLD_SIZE/46;
export const NATIVE_NPC={cell:128,unit:128,foot:118,scale:BUTTER_SCALE,smooth:true,inkSize:64};
// One visible-body reservation for every camera, still anchored at the feet.
export function butterBounds(p,id='hero'){
 return {id,left:p.x+.5-1.05*BUTTER_SCALE,right:p.x+.5+1.05*BUTTER_SCALE,top:p.y+.88-1.78*BUTTER_SCALE,bottom:p.y+.88+.32*BUTTER_SCALE};
}
