// Field punctuation belongs to the actor, never to an NPC speech bubble.
const glyphs={notice:['010','010','010','010','000','010'],search:['111','001','011','010','000','010']};
export function awarenessMark(c,s,e,p){
 const a=e.awareness;if(!e.hp||!a)return;
 const search=a.searchAt!=null,age=s.clock-(search?a.searchAt:a.noticedAt);
 if(age<0||age>(search ? .75 : .55)||['strike','tumble','gone'].includes(e.phase))return;
 const x=Math.round((p.x+.5)*32-3),y=Math.round((p.y+.85)*32-44),glyph=glyphs[search?'search':'notice'];
 c.save();c.fillStyle='#574d53';
 for(let row=0;row<glyph.length;row++)for(let col=0;col<3;col++)if(glyph[row][col]==='1')c.fillRect(x+col*2-1,y+row*2-1,4,4);
 c.fillStyle=search?'#e7dbc0':'#f3ce91';
 for(let row=0;row<glyph.length;row++)for(let col=0;col<3;col++)if(glyph[row][col]==='1')c.fillRect(x+col*2,y+row*2,2,2);
 c.restore();
}
