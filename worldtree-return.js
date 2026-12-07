// The same stall receives things Butter actually sent back along these roads.
export function townKeepsakes(s){
 return {cart:s.returned,water:s.water.lake===3,lamps:s.archive.clasps===3,
  stitch:s.veil.latch,light:s.court.procession,bloom:s.root.defeated};
}
export function winterReply(s){
 if(s.root.home)return '겨우살이　“그… 다음엔 누굴 시험하려고 책을 펴지는 않을게. 그냥 같이 읽자, 버터.”';
 if(s.root.ending)return '겨우살이　“버터… 여기야. 조금만 더 와 줄래?”';
 if(s.owned.includes('crown'))return '겨우살이　“왕궁의 빛이 교단 창까지 닿았어. 이제… 뿌리 아래로 갈 수 있겠네. 버터, 부탁할게.”';
 if(s.veil.latch)return '겨우살이　“늪에서 새 천이 왔어. 그… 유령들도 건너온 거지? 다행이야.”';
 if(s.archive.clasps===3)return '겨우살이　“내가 꺼낸 책을… 네가 닫아 줬네. 나도 같이 해결하고 싶었는데. 고마워, 버터.”';
 if(s.owned.includes('sword'))return '겨우살이　“저 무너진 계단이 내가 빠져나온 곳이야. 그 아래에… 마녀들이 아직 남아 있어.”';
 if(s.returned)return '겨우살이　“모나티엄 수레가 다시 움직이네. 서쪽 물길도 열 수 있을까? 그 길로 돌아올 아이들이 있을 거야.”';
 return '겨우살이　“난 여기서 마녀들을 살필게. 그… 지팡이로 부르면 들을 수 있어. 혼자 두지는 않을게.”';
}
export function chapterMemory(s){
 if(s.root.home)return '불탄 책을 닫은 손으로, 버터가 세계수에 돋은 새눈을 쓰다듬었다.';
 if(s.root.defeated)return '우로스가 사라진 자리에서 새눈이 벌어진다. 지팡이 너머로 겨우살이의 숨소리가 들린다.';
 if(s.court.procession)return '왕궁의 색유리를 거친 빛이 교단 문턱에 닿았다. 뿌리 아래에서 불씨가 움직인다.';
 if(s.owned.includes('crown'))return '에르핀이 이번엔 버터의 얼굴을 알아봤다. 왕궁 회랑에 걸린 창이 볕을 기다린다.';
 if(s.veil.latch)return '유령들이 꿰맨 수의가 마르고, 방죽 너머로 왕궁의 청록 지붕이 보인다.';
 if(s.archive.clasps===3)return '겨우살이가 펼친 소환서를 버터가 덮었다. 이미 빠져나온 우로스의 불은 세계수로 번지고 있다.';
 if(s.water.rubble)return '도망 나왔던 그 도서관으로 버터가 되돌아간다. 벽 너머에서 책장이 혼자 넘어간다.';
 if(s.owned.includes('sword'))return '정령호수의 검이라면, 겨우살이가 빠져나온 입구의 돌무더기도 밀어낼 수 있다.';
 if(s.returned)return '멈췄던 광차가 돌아간다. 모나티엄 서쪽 길 끝에서 폭포수가 보인다.';
 return '겨우살이가 풀어 버린 우로스를 막으려면, 버터가 여섯 보물을 함께 지니고 세계수 뿌리에 닿아야 한다.';
}
