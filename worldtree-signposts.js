// Each post stands on a verge. An arm points along the path as seen from that
// post; a winding road may turn again before it reaches the named doorway.
const places={
 witch:[
  [13,8,[['refuge','arch','up','벨리티엔 입구'],['hub','cart','right','에르피엔 광장 · 모나티엄 방면']]]
 ],
 hub:[
  [11,10,[['palaceGarden','palace','up','요정 왕궁'],['southwall','cart','down','모나티엄 · 남쪽 성벽길']]],
  [4,7,[['foot','falls','up','정령산 기슭'],['witch','arch','left','마녀 왕국 입구']]],
  [15,9,[['nave','root','up','세계수 교단'],['fenroad','lantern','right','유령 늪 · 등불 나루']]]
 ],
 southwall:[
  [14,4,[['hub','plaza','up','에르피엔 광장']]],
  [18,12,[['freightCut','cart','right','모나티엄 · 화물 수로']]]
 ],
 freightCut:[
  [4,10,[['southwall','plaza','left','에르피엔 남쪽 성벽길']]],
  [10,9,[['works','cart','down','모나티엄 발굴장']]]
 ],
 works:[
  [13,5,[['millRace','falls','left','정령산 대폭포'],['entry','cart','right','프로스트 노바 신사옥 발굴구',[19,12]]]],
  [14,3,[['freightCut','plaza','up','화물 수로 · 에르피엔 방면']]]
 ],
 cache:[
  [19,12,[['gallery','cart','up','끊어진 정비교'],['netiCave','thatched','right','발굴 동굴 · 묻힌 옛집']]]
 ],
 millRace:[
  [7,5,[['falls','falls','left','정령산 대폭포'],['works','cart','right','모나티엄 발굴장']]]
 ],
 falls:[
  [3,4,[['lake','falls','left','정령호수']]],
  [20,11,[['millRace','cart','right','물레 여울 · 모나티엄 방면']]]
 ],
 lake:[
  [5,5,[['gabiaHall','falls','up','가비아의 돌굴']]],
  [3,12,[['foot','plaza','left','정령산 기슭 · 에르피엔 방면']]]
 ],
 foot:[
  [17,8,[['lake','falls','up','정령호수'],['hub','plaza','right','에르피엔 광장'],['highpass','ridge','down','무너진 돌길']]]
 ],
 refuge:[
  [14,7,[['ashmarket','arch','right','벨리티엔 · 재의 골목'],['witch','plaza','down','지상 · 마녀 왕국 입구']]]
 ],
 ashmarket:[
  [5,7,[['stackroom','book','up','마녀 도서관'],['refuge','arch','left','벨리티엔 피난처']]]
 ],
 stackroom:[
  [18,6,[['archiveHall','book','left','도서관 · 빗물 회랑'],['witchCourt','spire','right','마녀 왕궁']]],
  [5,12,[['ashmarket','arch','left','재의 골목']]]
 ],
 witchCourt:[
  [12,9,[['belfry','bell','right','왕궁 종각'],['stackroom','book','left','무너진 서가']]]
 ],
 fenroad:[
  [15,7,[['reedgate','lantern','right','유령 늪의 나무길'],['hub','plaza','left','에르피엔 광장']]]
 ],
 watchmere:[
  [6,12,[['dyeYard','spool','down','유령 재봉소 · 염색 마당']]],
  [18,5,[['hedgepath','plaza','up','왕궁 뒤 둑길']]]
 ],
 dyeYard:[
  [4,4,[['watchmere','lantern','up','안개 방죽']]],
  [20,8,[['loomhouse','spool','up','세 유령의 재봉소']]]
 ],
 hedgepath:[
  [4,6,[['hub','plaza','left','에르피엔 광장']]],
  [18,10,[['watchmere','lantern','down','안개 방죽']]]
 ],
 palaceGarden:[
  [14,5,[['throneHall','palace','up','에르핀의 알현실']]],
  [16,8,[['nave','root','right','세계수 교단 옆문']]],
  [13,12,[['hub','plaza','down','에르피엔 광장']]]
 ],
 throneHall:[
  [16,8,[['sunPorch','glass','right','채광 회랑'],['palaceGarden','plaza','down','왕궁 안뜰']]]
 ],
 sunPorch:[
  [19,5,[['palaceGarden','glass','up','왕궁 안뜰']]]
 ],
 nave:[
  [13,5,[['rootCellar','root','up','교단 지하'],['hub','plaza','down','에르피엔 광장']]],
  [5,7,[['palaceGarden','palace','left','요정 왕궁 옆문']]]
 ]
};
// Extra boards extend the same stake upward; the ground pivot stays fixed.
// Existing one/two-board posts retain their original dimensions and pixels.
export function signpostLayout(post){
 const extra=Math.max(0,post.arms.length-2)*17;
 return {width:48,height:54+extra,center:23,foot:51+extra,extra};
}
export function roadsidePosts(id,exits){
 return (places[id]??[]).map(([x,y,rows])=>({
  kind:'roadSign',x,y,label:'이정표 읽기',
  arms:rows.map(([to,stamp,face,name,at])=>({
   door:exits.find(e=>e.to===to&&(!at||e.x===at[0]&&e.y===at[1])),stamp,face,name
  }))
 }));
}
const compass={up:'↑ 북쪽',down:'↓ 남쪽',left:'← 서쪽',right:'→ 동쪽'};
export function signText(post,locked){
 return post.arms.map(({face,name,door})=>compass[face]+'　'+name+(locked(door)?' (닫힘)':'')).join('\n');
}
