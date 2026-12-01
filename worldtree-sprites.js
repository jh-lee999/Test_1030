import {propPainter} from './worldtree-sanctuary-art.js?v=ways8';
const CELL = 64;
const FOOT_Y = 59;
const faceRow = {down: 0, left: 1, right: 2, up: 3};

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

 c.save();
 c.imageSmoothingEnabled = false;
 if (hurt && Math.floor(clock * 12) % 2) c.globalAlpha *= .6;
 c.drawImage(atlas, pose * CELL, (faceRow[face] ?? 0) * CELL, CELL, CELL,
  Math.round(x - size / 2), Math.round(feet - size * FOOT_Y / CELL), size, size);
 c.restore();
}

async function loadSheet(path){
 const sheet=new Image();
 sheet.src=new URL(path,import.meta.url).href;
 await sheet.decode();
 return sheet;
}
export async function prepare(){
 const [butter,landmarks,residents,foes,gardens,roomProps,keepers,objects,wayside,meadow]=await Promise.all([
  loadButter(),loadSheet('./assets/worldtree-elias/landmarks.png?v=matte7'),loadSheet('./assets/worldtree-plush/elias-cast-64.png'),
  loadSheet('./assets/worldtree-plush/foe-poses.webp').catch(()=>null),
  loadSheet('./assets/worldtree-elias/gardens.webp?v=matte7'),loadSheet('./assets/worldtree-elias/room-props.webp?v=matte7'),
  loadSheet('./assets/worldtree-elias/apostles.png'),
  loadSheet('./assets/worldtree-elias/field-objects.webp?v=matte7'),loadSheet('./assets/worldtree-elias/wayside.webp'),loadSheet('./assets/worldtree-elias/meadow.png')
 ]);
 return {butter,landmarks,residents,foes,gardens,roomProps,keepers,meadow,prop:propPainter(objects,wayside)};
}
export function drawResident(c,sheet,row,x,feet,size,pose=0,mirror=false){
 c.save();c.imageSmoothingEnabled=false;
 c.translate(Math.round(x),Math.round(feet));if(mirror)c.scale(-1,1);
 c.drawImage(sheet,pose*CELL,row*CELL,CELL,CELL,-Math.round(size/2),-Math.round(size*FOOT_Y/CELL),size,size);
 c.restore();
}
export function drawLandmark(c,sheet,index,x,feet,size){
 const cell=sheet.naturalWidth/3;
 c.drawImage(sheet,(index%3)*cell,Math.floor(index/3)*cell,cell,cell,Math.round(x-size/2),Math.round(feet-size),size,size);
}
