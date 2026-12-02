// The same stall receives things Butter actually sent back along these roads.
export function townKeepsakes(s){
 return {cart:s.returned,water:s.water.lake===3,lamps:s.archive.clasps===3,
  stitch:s.veil.latch,light:s.court.procession,bloom:s.root.defeated};
}
export function winterReply(s){
 if(s.root.home)return '겨우살이　“몰래 시험에 부칠 책은 이제 없어. 다음에 오면 그냥 같이 읽자, 버터.”';
 if(s.root.ending)return '겨우살이　“버터! 여기야. 이쪽으로 조금만 더 와.”';
 if(s.owned.includes('crown'))return '겨우살이　“왕궁에서 온 빛이 교단 창까지 닿았네. 이번엔 책장에 남겨진 애들까지 기억할게.”';
 if(s.veil.latch)return '겨우살이　“방금 늪에서 새 천이 왔어. 네가 이어 준 실이 여기까지 닿았나 봐.”';
 if(s.archive.clasps===3)return '겨우살이　“책을 열 때는 나 혼자였는데, 덮을 때는 네 손이 옆에 있었구나. 고마워, 버터.”';
 if(s.owned.includes('sword'))return '겨우살이　“저 무너진 계단 아래가 내가 뛰쳐나온 곳이야. 왕궁 쪽에서 아직 종이 타는 냄새가 나.”';
 if(s.returned)return '겨우살이　“모나티엄에서 빈 수레가 올라왔어. 서쪽 물길도 열리면 여길 떠난 아이들이 돌아올 수 있겠지.”';
 return '겨우살이　“난 여기서 마녀들을 살필게. 지팡이를 통해 이야기하자.”';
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
