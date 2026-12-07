import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldNotice,noticeControlLabels} from '../worldtree-field-notices.js';
const touch={Z:'공격',X:'도구',V:'돌진',E:'조사'};
test('touch gift and stance instructions use the actual action buttons without mutating their original record',()=>{
 const gift={kind:'treasure',title:'눈 감은 계몽의 지팡이 획득',key:'Z',body:'휘두르기 · X로 등불 켜기/끄기',detail:'V 바로 질주'},before=structuredClone(gift);
 assert.deepEqual(noticeControlLabels(gift,touch),{...gift,key:'공격',body:'휘두르기 · 도구로 등불 켜기/끄기',detail:'돌진 바로 질주'});
 assert.deepEqual(gift,before);
 const stance=fieldNotice('버터가 왕관의 보석을 세웠다. 방향으로 빛을 겨누고 X로 내릴 수 있다.');assert.match(noticeControlLabels(stance,touch).body,/도구 해제/);
});
test('keyboard, gamepad and authored quotations keep their own meaning',()=>{
 const note={kind:'observation',body:'E로 조사 · X 사용 · Z 공격 · V 질주'};
 assert.equal(noticeControlLabels(note,null),note);
 assert.equal(noticeControlLabels(note,{Z:'A',X:'X',V:'LT',E:'B'}).body,'B로 조사 · X 사용 · A 공격 · LT 질주');
 const reading={kind:'reading',title:'기록',body:'X 표시와 E 문자를 남겼다.'};assert.equal(noticeControlLabels(reading,touch),reading);
 assert.equal(noticeControlLabels(null,touch),null);
});
