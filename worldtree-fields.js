// Wooded banks, orchard rows and rock shelves divide the open ground into
// streets and clearings. Each ellipse is in map tiles [centre x, y, radii].
const banks={
 village:[[20,3,3,1.8],[19,14,4,2.4]],stonebridge:[[18,5,4.6,2.4],[12,13,2.5,1.7]],
 orchard:[[14,7,2.4,1.3],[5,10,3.6,1.6],[18,12,2,1.4]],apple:[[7,7,3,1.6],[14,10,2.4,1.5]],
 hedgewalk:[[16,9,3,2],[5,12,3,2]],brook:[[17,11,4,2],[3,6,3,1.4]],
 mill:[[15,9,2.6,1.7],[18,4,3,1.6]],oldcanal:[[17,6,3,1.6],[10,12,2.8,1.7]],
 spillway:[[12,7,2.2,1.6],[17,12,3,1.6]],heath:[[11,7,3.4,2.1],[19,13,3,1.3]],
 ridge:[[12,10,2.7,1.8],[4,4,2.3,1.4]],spring:[[18,5,2.7,1.6],[9,12,2.4,1.4]],
 rootstairs:[[18,10,3,1.8]],pasture:[[14,8,3,1.8],[5,11,2.6,1.8]],southford:[[15,5,3.1,1.6]],
 freight:[[6,5,3,1.4]],wagons:[[14,7,3.5,1.7]],sleepers:[[7,9,3,2]],viaduct:[[16,4,3,1.6]],
 weighhouse:[[9,5,3,1.8]],signal:[[7,8,3,1.6]],sideline:[[16,6,3,1.6]],
 slate:[[14,7,4,1.8]],quarry:[[6,10,3,1.6]],winch:[[16,10,3,1.7]],scree:[[10,10,4,1.8]],
 orewash:[[17,6,3,2]],moraine:[[8,11,3.6,1.6]],shaft:[[14,8,2.5,1.6]],
 ashturn:[[17,10,3.1,1.7]],terrace:[[8,4,3,1.4]],flue:[[11,7,2.6,2]],
 fern:[[16,6,3.8,1.5]],seedstore:[[7,10,2.8,1.6]],glasshouse:[[11,5,2.3,1.4]],
 willows:[[15,8,3.1,1.7]],ropewalk:[[11,4,4,1.5]],saltsteps:[[14,10,3,1.6]],
 mudflat:[[16,5,3,1.6]],slipway:[[14,5,2.6,1.5]],boathouse:[[11,6,2,1.3]],reedcut:[[16,5,3,1.8]],
 bellpath:[[13,7,3,1.7]],windgap:[[7,9,3,1.6]],talus:[[15,8,3.6,1.5]],
 bellcourt:[[9,6,2.6,1.5]],soundwell:[[13,5,2,1.3]],pebble:[[16,11,3.6,1.6]],coldkiln:[[15,9,3,1.6]],
 rootlip:[[16,9,3,1.8]],hollow:[[9,8,2.6,2]],marrow:[[15,7,3,1.7]],
 lastbranch:[[12,6,3.7,1.6]],heartwood:[[11,6,2,1.3]]
};
export function woodedBank(id,x,y){
 return banks[id]?.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1);
}

// Walk from the junction, past these turns, then meet the shared exit.
// An omitted arm takes the direct road. Exits always keep the same coordinate
// in their neighbouring field, even when the path inside the field bends.
export const lanes={
 village:{left:[[12,9]],up:[[13,10],[13,2],[14,2]],right:[[18,10],[18,6]],down:[[10,10]]},
 stonebridge:{left:[[12,9],[12,6],[4,6],[4,7]],right:[[18,9]]},
 orchard:{right:[[10,5],[18,5],[18,7]],down:[[10,10],[11,10]]},
 apple:{down:[[18,6],[18,12],[10,12]],left:[[12,6],[12,9]]},
 hedgewalk:{left:[[8,11],[8,7]],right:[[12,11],[12,6],[21,6],[21,9]]},
 mill:{left:[[9,8],[4,8],[4,9]],down:[[10,10]]},oldcanal:{up:[[10,8],[10,5],[12,5]]},
 spillway:{down:[[10,12],[12,12]]},pasture:{down:[[9,6],[9,10],[12,10],[12,13],[11,13]]},
 heath:{left:[[15,10],[15,9],[8,9]]},spring:{right:[[15,8],[15,11],[19,11]]},
 freight:{right:[[18,9],[18,6]]},wagons:{up:[[8,7],[10,7]]},slate:{left:[[8,9],[8,7]]},
 ashturn:{right:[[17,7],[17,6]]},flue:{down:[[17,9],[17,12]]},
 willows:{left:[[10,6],[5,6]]},ropewalk:{left:[[15,11],[8,11]]},
 bellcourt:{left:[[13,10],[7,10]]},hollow:{up:[[16,6],[13,6]]}
};

// The road meets the same bank on both sides of a boundary. Positions are
// measured along the shared edge from the north or west end.
export const passes={
 'orchard:apple':8,'orchard:willows':15,'hedgewalk:brook':7,'mill:oldcanal':5,
 'oldcanal:spillway':12,'heath:ridge':11,'spring:rootstairs':17,'rootstairs:slate':7,
 'pasture:southford':13,'ridge:freight':17,'freight:wagons':10,'wagons:sleepers':8,
 'weighhouse:signal':17,'slate:quarry':8,'scree:orewash':6,'moraine:shaft':10,
 'flue:fern':17,'fern:seedstore':7,'seedstore:glasshouse':8,'ropewalk:saltsteps':11,
 'slipway:boathouse':16,'talus:bellcourt':6,'bellcourt:soundwell':16,
 'rootlip:hollow':6,'hollow:marrow':16,'lastbranch:heartwood':5
};

// Grass grows in small drifts in fertile clearings, at the edges of the path.
export const grassBeds={
 village:[[8,11],[17,7]],stonebridge:[[13,7],[16,11]],orchard:[[15,9],[19,9],[7,5]],
 apple:[[9,8],[15,12]],hedgewalk:[[9,9]],brook:[[16,8]],mill:[[11,10]],oldcanal:[[13,7]],
 spillway:[[9,11]],pasture:[[6,5],[16,11],[9,12]],heath:[[4,6],[13,11]],ridge:[[7,7]],
 spring:[[13,9]],rootstairs:[[8,11]],southford:[[13,9]],wagons:[[10,8]],ashturn:[[14,8]],
 fern:[[11,10]],willows:[[9,8]],ropewalk:[[16,11]],saltsteps:[[10,10]],bellpath:[[9,10]],pebble:[[13,8]]
};
