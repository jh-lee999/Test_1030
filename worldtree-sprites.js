import {facingColumn} from './worldtree-facing.js?v=turn11';
import {propPainter} from './worldtree-sanctuary-art.js?v=ways8';
const CELL = 64;
const FOOT_Y = 59;


export async function loadButter(fine = false) {
 const atlas = fine
  ? await loadCharacterSheet('butter.webp', 'butter-plush-64.png')
  : await loadSheet('./assets/worldtree-plush/butter-plush-64.png');
 const cell = atlas.naturalWidth / 9;
 const icon = document.createElement('canvas');
 icon.width = icon.height = CELL;
 icon.getContext('2d').drawImage(atlas, 0, 0, cell, cell, 0, 0, CELL, CELL);
 document.querySelector('link[rel="icon"]').href = icon.toDataURL();
 return atlas;
}

// Both resolutions share the same grid, world size and foot anchors. Limit
// interpolation to the finer actor sheet so the terrain keeps its pixel edges.
export function drawCharacterFrame(c, sheet, columns, col, row, x, y, width, height) {
 const cell = sheet.naturalWidth / columns;
 const previous = c.imageSmoothingEnabled;
 c.imageSmoothingEnabled = cell >= 96;
 c.drawImage(sheet, col * cell, row * cell, cell, cell, x, y, width, height);
 c.imageSmoothingEnabled = previous;
}

export function drawButter(c, atlas, x, feet, face, clock, {size = CELL, moving = false, attack = 0, hurt = false} = {}) {
 let pose = Number(clock % 3.8 > 3.65);
 if (moving) pose = 2 + Math.floor(clock * 10) % 4;
 if (attack > 0) pose = attack > .15 ? 6 : attack > .065 ? 7 : 8;

 const breathing = !moving && attack <= 0 && clock % 3.2 > 1 && clock % 3.2 < 2.15;
 const height = breathing ? size * (CELL + 1) / CELL : size;
 c.save();
 if (hurt && Math.floor(clock * 12) % 2) c.globalAlpha *= .6;
 drawCharacterFrame(c, atlas, 9, pose, facingColumn[face] ?? 0,
  Math.round(x - size / 2), Math.round(feet - height * FOOT_Y / CELL), size, height);
 c.restore();
}

async function loadSheet(path){
 const sheet=new Image();
 sheet.src=new URL(path,import.meta.url).href;
 await sheet.decode();
 return sheet;
}
function loadCharacterSheet(name, original) {
 const root = './assets/worldtree-plush/';
 return loadSheet(root + '96/' + name).catch(() => loadSheet(root + original));
}

export async function prepare(){
 const [butter,landmarks,cast,foes,small,gardens,roomProps,objects,wayside,meadow,effects]=await Promise.all([
  loadButter(true),loadSheet('./assets/worldtree-elias/landmarks.png?v=matte7'),
  loadCharacterSheet('cast-turns.webp','cast-turns.webp?v=uros12'),
  loadCharacterSheet('foe-turns.webp','foe-turns.webp?v=uros12').catch(()=>null),
  loadCharacterSheet('small-foes.webp','small-foes.webp?v=plush17').catch(()=>null),
  loadSheet('./assets/worldtree-elias/gardens.webp?v=matte7'),loadSheet('./assets/worldtree-elias/room-props.webp?v=matte7'),
  loadSheet('./assets/worldtree-elias/field-objects.webp?v=matte7'),loadSheet('./assets/worldtree-elias/wayside.webp'),loadSheet('./assets/worldtree-elias/meadow.png'),
  loadSheet('./assets/worldtree-plush/effects.webp?v=mobs14').catch(()=>null)
 ]);
 const smallRest=small?null:await loadCharacterSheet('field-monster-turns.webp','field-monster-turns.webp?v=plush17').catch(()=>null);
 return {butter,landmarks,cast,foes,small,smallRest,gardens,roomProps,meadow,effects,prop:propPainter(objects,wayside)};
}
export function drawResident(c,sheet,id,x,feet,size,{face,pose}){
 const row=pose===0?id:16+(pose-1)*8+id;
 drawCharacterFrame(c,sheet,4,facingColumn[face],row,Math.round(x-size/2),Math.round(feet-size*FOOT_Y/CELL),size,size);
}
export function drawLandmark(c,sheet,index,x,feet,size){
 const cell=sheet.naturalWidth/3;
 c.drawImage(sheet,(index%3)*cell,Math.floor(index/3)*cell,cell,cell,Math.round(x-size/2),Math.round(feet-size),size,size);
}
