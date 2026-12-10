import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldNotices} from '../worldtree-field-notices.js';

function fixture(){
 const title={},body={},key={},detail={},picture={},nodes={'[data-notice-title]':title,'[data-notice-body]':body,kbd:key,'[data-notice-detail]':detail,canvas:picture};
 const element={dataset:{},querySelector:selector=>nodes[selector]};
 const notice=fieldNotices(element,()=>assert.fail('a health result needs no treasure icon'));
 const s={events:[{type:'vigor',t:1}],clock:1.1,scene:'serviceHall',notice:2,equipped:'bow',owned:['staff','bow']};
 return {title,body,key,picture,element,notice,s};
}

test('a coin collected on the victory frame cannot hide the permanent heart reward; pause and scene changes still clear the notice',()=>{
 const {title,body,key,picture,element,notice,s}=fixture();
 notice.show(s,'골드 +2',false);assert.equal(element.hidden,false);assert.equal(title.textContent,'최대 체력 +1');assert.match(body.textContent,/체력.*모두 회복/);
 assert.match(body.textContent,/골드 \+2/);assert.match(body.textContent,/정비반 옆문/);
 assert.equal(key.hidden,true);assert.equal(picture.hidden,true);
 notice.show(s,'골드 +2',true);assert.equal(element.hidden,true);
 notice.show(s,'골드 +2',false);assert.equal(element.hidden,false);
 s.clock=4.1;s.events=[];notice.show(s,'',false);assert.equal(element.hidden,true);
 s.scene='entry';s.notice++;notice.show(s,'지하 유적 · 시간문 앞',false);assert.equal(title.hidden,true);assert.equal(body.textContent,'지하 유적 · 시간문 앞');
});

test('the real current coin receipt shares the heart result and follows message changes without writing any progress',()=>{
 const {title,body,notice,s}=fixture();
 for(const text of ['최대 체력 +1 · 체력이 모두 회복됐다. 정비반 옆문이 열린다.','골드 +2','골드 +3','정비실 전원이 멎었다.','']){
  s.notice++;const before=structuredClone(s);notice.show(s,text,false);assert.deepEqual(s,before);
  assert.equal(title.textContent,'최대 체력 +1');assert.match(body.textContent,/정비반 옆문/);
  if(/^골드/.test(text))assert.ok(body.textContent.includes(text));else assert.doesNotMatch(body.textContent,/골드/);
 }
 s.clock=4.01;s.notice++;const before=structuredClone(s);notice.show(s,'골드 +3',false);
 assert.equal(body.textContent,'골드 +3');assert.equal(title.hidden,true);assert.deepEqual(s,before);
});

test('only a formatted positive currency result joins the growth card, never spending,food or written directions',()=>{
 const {body,notice,s}=fixture();
 for(const [text,gold]of [['북쪽 동전함에서 동전을 챙겼다. 골드 +3','골드 +3'],['광석을 운반했다. 운반 수당 +3골드','골드 +3'],['나무 접시에 2골드를 놓고 따끈한 우유빵을 챙겼다.',null],['우유빵을 먹었다. 체력 +2',null],['골드 -2',null],['표지판 “골드 +99”',null]]){
  s.notice++;notice.show(s,text,false);if(gold)assert.ok(body.textContent.includes(gold));else assert.doesNotMatch(body.textContent,/골드/);
 }
});
