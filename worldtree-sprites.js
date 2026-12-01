import {facingColumn} from './worldtree-facing.js?v=turn11';
import {propPainter} from './worldtree-sanctuary-art.js?v=ways8';
const CELL = 64;
const FOOT_Y = 59;


export async function loadButter() {
 const atlas = new Image();
 atlas.src = new URL('./assets/worldtree-plush/butter-plush-64.png', import.meta.url).href;
 await atlas.decode();

 const icon = document.createElement('canvas');
 icon.width = icon.height = CELL;
 icon.getContext('2d').drawImage(atlas, 0, 0, CELL, CELL, 0, 0, CELL, CELL);
 document.querySelector('link[rel="icon"]').href = icon.toDataURL();
 return atlas;
}

export function drawButter(c, atlas, x, feet, face, clock, {size = CELL, moving = false, attack = 0, hurt = false} = {}) {
 let pose = Number(clock % 3.8 > 3.65);
 if (moving) pose = 2 + Math.floor(clock * 10) % 4;
 if (attack > 0) pose = attack > .15 ? 6 : attack > .065 ? 7 : 8;

 const breathing = !moving && attack <= 0 && clock % 3.2 > 1 && clock % 3.2 < 2.15;
 const height = breathing ? size * (CELL + 1) / CELL : size;
 c.save();
 c.imageSmoothingEnabled = false;
 if (hurt && Math.floor(clock * 12) % 2) c.globalAlpha *= .6;
 c.drawImage(atlas, pose * CELL, (facingColumn[face] ?? 0) * CELL, CELL, CELL,
  Math.round(x - size / 2), Math.round(feet - height * FOOT_Y / CELL), size, height);
 c.restore();
}

async function loadSheet(path){
 const sheet=new Image();
 sheet.src=new URL(path,import.meta.url).href;
 await sheet.decode();
 return sheet;
}
export async function prepare(){
 const [butter,landmarks,cast,foes,small,gardens,roomProps,objects,wayside,meadow,effects]=await Promise.all([
  loadButter(),loadSheet('./assets/worldtree-elias/landmarks.png?v=matte7'),loadSheet('./assets/worldtree-plush/cast-turns.webp?v=uros12'),
  loadSheet('./assets/worldtree-plush/foe-turns.webp?v=uros12').catch(()=>null),
  loadSheet('./assets/worldtree-plush/small-foes.webp?v=plush17').catch(()=>null),
  loadSheet('./assets/worldtree-elias/gardens.webp?v=matte7'),loadSheet('./assets/worldtree-elias/room-props.webp?v=matte7'),
  loadSheet('./assets/worldtree-elias/field-objects.webp?v=matte7'),loadSheet('./assets/worldtree-elias/wayside.webp'),loadSheet('./assets/worldtree-elias/meadow.png'),
  loadSheet('./assets/worldtree-plush/effects.webp?v=mobs14').catch(()=>null)
 ]);
 const smallRest=small?null:await loadSheet('./assets/worldtree-plush/field-monster-turns.webp?v=plush17').catch(()=>null);
 return {butter,landmarks,cast,foes,small,smallRest,gardens,roomProps,meadow,effects,prop:propPainter(objects,wayside)};
}
export function drawResident(c,sheet,id,x,feet,size,{face,pose}){
 const row=pose===0?id:16+(pose-1)*8+id;
 c.drawImage(sheet,facingColumn[face]*CELL,row*CELL,CELL,CELL,Math.round(x-size/2),Math.round(feet-size*FOOT_Y/CELL),size,size);
}
export function drawLandmark(c,sheet,index,x,feet,size){
 const cell=sheet.naturalWidth/3;
 c.drawImage(sheet,(index%3)*cell,Math.floor(index/3)*cell,cell,cell,Math.round(x-size/2),Math.round(feet-size),size,size);
}
