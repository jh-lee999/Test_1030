// Each cell is a complete object with a shared baseline. The last four are
// edge-to-edge deck textures, with no transparent margins between tiles.
const names=[
 'brazier','litBrazier','chest','openChest','thorn','bud','blossom','leaf',
 'anchor','block','plate','crystal','litCrystal','barrier','lever','windmill',
 'sign','mailbox','bench','baskets','logs','stump','cart','wagon',
 'crate','wheel','hoist','hull','hay','reeds','stone','coil',
 'crown','bow','swordRelic','cloak','rope','staff','bell','urn',
 'ore','doorway','fence','scales','woodAcross','woodAlong','stoneAcross','stoneAlong'
];
const cells=new Map(names.map((name,i)=>[name,i]));
export function propPainter(atlas){
 const side=atlas.naturalWidth/4;
 return (c,name,x,base,size=16)=>{
  const index=cells.get(name);
  c.drawImage(atlas,(index%4)*side,Math.floor(index/4)*side,side,side,Math.round(x-size/2),Math.round(base-size),size,size);
 };
}
