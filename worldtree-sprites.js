import {facingColumn} from './worldtree-facing.js?v=turn11';
import {propPainter} from './worldtree-sanctuary-art.js?v=ways8';
import {drawActorFrame} from './worldtree-actor-ink.js?v=ground205';
const CELL = 64;
const FOOT_Y = 59;


export async function loadButter(fine = false, read = loadSheet) {
 const atlas = fine
  ? await loadCharacterSheet('butter.webp', 'butter-plush-64.png')
  : await read('./assets/worldtree-plush/butter-plush-64.png');
 const cell = atlas.naturalWidth / 9;
 const icon = document.createElement('canvas');
 icon.width = icon.height = CELL;
 icon.getContext('2d').drawImage(atlas, 0, 0, cell, cell, 0, 0, CELL, CELL);
 document.querySelector('link[rel="icon"]').href = icon.toDataURL();
 return atlas;
}

// Both resolutions share the same grid, world size and foot anchors. Limit
// interpolation to the finer actor sheet so the terrain keeps its pixel edges.
export function drawCharacterFrame(c, sheet, columns, col, row, x, y, width, height,style=null) {
 const cell = sheet.naturalWidth / columns;
 if(style){const sourceHeight=style.sourceHeight??cell;drawActorFrame(c,sheet,col*cell,row*sourceHeight,cell,sourceHeight,x,y,width,height,{smooth:cell>=96,...style});return;}
 const previous = c.imageSmoothingEnabled;
 c.imageSmoothingEnabled = cell >= 96;
 c.drawImage(sheet, col * cell, row * cell, cell, cell, x, y, width, height);
 c.imageSmoothingEnabled = previous;
}

const swordFrames = [6, 7, 8];
const staffFrames = [3, 4, 2];
export function drawButter(c, atlas, x, feet, face, clock, {size = CELL, moving = false, walkPhase = clock * 10, attack = 0, hurt = false, attackFrames = swordFrames,sourceLayout=null,quiet=true} = {}) {
 let pose = Number(clock % 3.8 > 3.65);
 if (moving) pose = 2 + Math.floor(walkPhase) % 4;
 if (attack > 0) pose = attackFrames[attack > .15 ? 0 : attack > .065 ? 1 : 2];

 const breathing = !moving && attack <= 0 && clock % 3.2 > 1 && clock % 3.2 < 2.15;
 const layout=sourceLayout??{cell:CELL,unit:CELL,center:CELL/2,foot:FOOT_Y},scale=size/layout.unit;
 const stretch=breathing?(CELL+1)/CELL:1,width=layout.cell*scale,height=(layout.height??layout.cell)*scale*stretch;
 c.save();
 if (hurt && Math.floor(clock * 12) % 2) c.globalAlpha *= .6;
 drawCharacterFrame(c, atlas, layout.columns??9, pose, facingColumn[face] ?? 0,
  Math.round(x-layout.center*scale),Math.round(feet-layout.foot*scale*stretch),width,height,
  sourceLayout?{clock,quiet,smooth:layout.smooth??false,sourceHeight:layout.height??layout.cell}:null);
 c.restore();
}

// The mallet-shaped head and the vine-wrapped shaft are one sprite. Rotate it
// about the hand so the ferrule stays planted during a turn or a cast.
export function drawStaffButter(c, art, x, feet, face, clock, options) {
 const {size, moving, attack, hurt} = options;
 const elapsed = attack > 0 ? (.23 - attack) / .23 : 1;
 const reach = Math.max(0, Math.min(1, (elapsed - .19) / .24, (1 - elapsed) / .42));
 const windup = Math.sin(Math.PI * Math.min(1, elapsed / .24));
 const side = face === 'right' || face === 'up' ? 1 : -1;
 const stride = moving && !attack ? Math.sin((options.walkPhase ?? clock * 10) * Math.PI / 2) : 0;
 const vertical = face === 'up' || face === 'down';
 const handX = side * ((face === 'up' ? 18 : 14) + (vertical ? -7 : 3) * reach);
 const handY = -14 + stride + (face === 'down' ? 5 : face === 'up' ? -5 : -1) * reach;
 const tilt = face === 'down' ? 2.95 : face === 'up' ? -.56 : 1.05;
 const angle = side * (.29 + stride * .045 - windup * .23 + reach * tilt);

 function held() {
  const unit = size / CELL;
  c.save();
  c.translate(Math.round(x + handX * unit), Math.round(feet + handY * unit));
  c.scale(unit, unit);
  if (hurt && Math.floor(clock * 12) % 2) c.globalAlpha *= .6;
  c.rotate(angle);
  c.scale(-side * .96, .96);
  c.imageSmoothingEnabled = false;
  c.drawImage(art.staff, -(art.staffGripX ?? 14), -40);
  if (attack > 0 && elapsed < .46) {
   c.fillStyle = elapsed < .2 ? '#d68c9d' : '#ffddd0';
   c.fillRect(-9, -34, 3, 2);
  }
  if (face !== 'up') {
   c.fillStyle = '#895b4d'; c.fillRect(-2, -2, 5, 4);
   c.fillStyle = '#f4bb94'; c.fillRect(-2, -2, 4, 3);
  }
  c.restore();
 }
 if (face === 'up') held();
 drawButter(c, art.butter, x, feet, face, clock, {...options, attackFrames:staffFrames});
 if (face !== 'up') held();
}

export function drawStaffIcon(canvas, staff) {
 const c = canvas.getContext('2d');
 c.save();
 c.imageSmoothingEnabled = false;
 c.translate(canvas.width * .45, canvas.height / 2);
 c.rotate(-.27);
 const scale = canvas.height / (staff.naturalHeight + 2);
 c.scale(scale, scale);
 c.drawImage(staff, -staff.naturalWidth / 2, -staff.naturalHeight / 2);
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
  loadButter(),loadSheet('./assets/worldtree-elias/landmarks.png?v=matte7'),loadSheet('./assets/worldtree-plush/cast-turns.webp?v=uros12'),
  loadSheet('./assets/worldtree-plush/foe-turns.webp?v=uros12').catch(()=>null),
  loadSheet('./assets/worldtree-plush/small-foes.webp?v=corners19').catch(()=>null),
  loadSheet('./assets/worldtree-elias/gardens.webp?v=matte7'),loadSheet('./assets/worldtree-elias/room-props.webp?v=matte7'),
  loadSheet('./assets/worldtree-elias/field-objects.webp?v=matte7'),loadSheet('./assets/worldtree-elias/wayside.webp'),loadSheet('./assets/worldtree-elias/meadow.png'),
  loadSheet('./assets/worldtree-plush/effects.webp?v=mobs14').catch(()=>null)
 ]);
 const smallRest=small?null:await loadSheet('./assets/worldtree-plush/field-monster-turns.webp?v=corners19').catch(()=>null);
 return {butter,landmarks,cast,foes,small,smallRest,gardens,roomProps,meadow,effects,prop:propPainter(objects,wayside)};
}
// The light-weight cast sheet includes the same archer's front and profile.
export function frontierPose(c,art,x,feet,size,face,pose){
 const left=Math.round(x-size/2),top=Math.round(feet-size*.8);
 if(art.uros)c.drawImage(art.uros,pose*80,facingColumn[face]*80,80,80,left,top,size,size);
 else c.drawImage(art.cast,face==='left'?80:0,384,80,80,left,top,size,size);
}
export function drawResident(c,sheet,id,x,feet,size,{face,pose}){
 const row=pose===0?id:16+(pose-1)*8+id;
 drawCharacterFrame(c,sheet,4,facingColumn[face],row,Math.round(x-size/2),Math.round(feet-size*FOOT_Y/CELL),size,size);
}
export function drawLandmark(c,sheet,index,x,feet,size){
 const cell=sheet.naturalWidth/3;
 c.drawImage(sheet,(index%3)*cell,Math.floor(index/3)*cell,cell,cell,Math.round(x-size/2),Math.round(feet-size),size,size);
}
