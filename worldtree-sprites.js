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
 const [butter,landmarks,residents,gardens]=await Promise.all([
  loadButter(),loadSheet('./assets/worldtree-elias/landmarks.png'),loadSheet('./assets/worldtree-elias/inhabitants.webp'),
  loadSheet('./assets/worldtree-elias/gardens.webp')
 ]);
 return {butter,landmarks,residents,gardens};
}
const idleSeconds=[5,1.333,1.067,6.667,6,1.333,1.333];
export function drawResident(c,sheet,row,x,feet,clock,size=24){
 const frame=Math.floor((clock%idleSeconds[row])/idleSeconds[row]*8);
 c.drawImage(sheet,frame*64,row*64,64,64,Math.round(x-size/2),Math.round(feet-size*60/64),size,size);
}
export function drawLandmark(c,sheet,index,x,feet,size){
 c.drawImage(sheet,(index%3)*128,Math.floor(index/3)*128,128,128,Math.round(x-size/2),Math.round(feet-size),size,size);
}
