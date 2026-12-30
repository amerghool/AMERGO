import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// The games must stay reachable: bottom tab on phones, the home
// "المزيد" dock, and every original game listed in the play field.
test('games are reachable and complete',async()=>{
 const app=await readFile(new URL('./app.js',import.meta.url),'utf8');
 const playground=await readFile(new URL('./playground.js',import.meta.url),'utf8');
 const arcade=await readFile(new URL('./arcade.js',import.meta.url),'utf8');
 assert.match(app,/mobileOrder=\['home','units','amergo-ai','play','profile'\]/);
 assert.match(app,/aria-label="الألعاب" data-nav="play"/);
 for(const game of ['سباق البوابات','دافع عن القلعة','سهم الكلمات','ابحث عن الكلمة','بطاقات الذاكرة'])
  assert.ok(playground.includes(game),game);
 assert.match(playground,/data-chess="yes"/);
 assert.match(playground,/data-games="1"/);
 assert.match(playground,/data-maze="1"/);
 for(const game of ['وصّلها','حروف مبعثرة','برج القواعد'])
  assert.ok(arcade.includes(game),game);
});
