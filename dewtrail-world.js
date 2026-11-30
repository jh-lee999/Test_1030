// Each character describes one 24-pixel tile. Landmarks use the same coordinates for art and play.
export const T=24, W=360, H=240;
export const areas={
  glade:{name:'해질녘 종뜰',map:[
    '###############','##....##.....##','#.............#','#..G....##....#',
    '#...........D.#','#........S....#','#.....##......#','#.............#','##...........##','###############']},
  hollow:{name:'풀뿌리 물길',map:[
    '###############','#........~...##','#..#.....~....#','#......P.~..O.#',
    '#........~....#','#........B....#','#.D......~..#.#','#........~....#','##.......~...##','###############']},
  spring:{name:'달이슬 샘',map:[
    '###############','##...........##','#.........~~~~#','#.........~~~~#',
    '#.........~~F~#','#.........~~~~#','#.O...........#','#.............#','##...........##','###############']}
};
export const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function tile(area,x,y){return areas[area].map[y]?.[x]??'#';}
export function passable(area,x,y,bridge){const t=tile(area,x,y);return !['#','~','F','S','G'].includes(t)&&(t!=='B'||bridge);}
