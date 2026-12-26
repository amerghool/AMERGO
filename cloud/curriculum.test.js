import test from 'node:test';import assert from 'node:assert/strict';import {curriculum,officialBook} from './curriculum.js';
test('18 grade-term records, nine official term-one source links, no speculative term-two links',()=>{
 assert.equal(curriculum.length,18);
 for(let g=1;g<=9;g++){let first=officialBook(g,1),second=officialBook(g,2);assert.equal(first.sourceStatus,'listed_by_ministry');assert.ok(first.officialBookUrl.startsWith('https://elearnningcontent.blob.core.windows.net/'));assert.equal(second.officialBookUrl,null);assert.equal(second.sourceStatus,'not_listed_at_review');assert.equal(first.contentStatus,'unit_index_reviewed')}
 assert.equal(officialBook(10,1),null);
});
