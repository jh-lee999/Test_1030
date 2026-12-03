import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldNotices} from '../worldtree-field-notices.js';

test('a coin collected on the victory frame cannot hide the permanent heart reward; pause and scene changes still clear the notice',()=>{
 const title={},body={},key={},detail={},picture={},nodes={'[data-notice-title]':title,'[data-notice-body]':body,kbd:key,'[data-notice-detail]':detail,canvas:picture};
 const element={dataset:{},querySelector:selector=>nodes[selector]};
 const notice=fieldNotices(element,()=>assert.fail('a health result needs no treasure icon'));
 const s={events:[{type:'vigor',t:1}],clock:1.1,scene:'serviceHall',notice:2,equipped:'bow',owned:['staff','bow']};
 notice.show(s,'골드 +2',false);assert.equal(element.hidden,false);assert.equal(title.textContent,'최대 체력 +1');assert.match(body.textContent,/체력이 모두 회복/);
 assert.equal(key.hidden,true);assert.equal(picture.hidden,true);
 notice.show(s,'골드 +2',true);assert.equal(element.hidden,true);
 notice.show(s,'골드 +2',false);assert.equal(element.hidden,false);
 s.clock=4.1;s.events=[];notice.show(s,'',false);assert.equal(element.hidden,true);
 s.scene='entry';s.notice++;notice.show(s,'지하 유적 · 시간문 앞',false);assert.equal(title.hidden,true);assert.equal(body.textContent,'지하 유적 · 시간문 앞');
});
