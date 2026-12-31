import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {gameModes} from './arcade.js'
import {playground} from './playground.js'
test('three education games and optional chess are accessible; active grade and unit are used',async()=>{
 const app=await readFile('app.js','utf8')
 assert.match(app,/mobileOrder=\['home','units','review','play','profile'\]/)
 assert.match(app,/aria-label="الألعاب" data-nav="play"/)
 assert.deepEqual(gameModes.map(g=>g.title),['وصّلها','حروف مبعثرة','بطاقات الذاكرة'])
 const node={querySelector(){return null}}
 playground(node,7,1,4)
 assert.equal((node.innerHTML.match(/data-game-mode=/g)||[]).length,3)
 assert.match(node.innerHTML,/data-game-mode="0" data-unit="4"/)
 assert.match(node.innerHTML,/data-chess="yes"/)
 assert.doesNotMatch(node.innerHTML,/data-maze|سباق البوابات|برج القواعد|القلعة/)
 playground(node,1,2,0)
 assert.match(node.innerHTML,/data-unit="0"/)
 assert.doesNotMatch(node.innerHTML,/<select/)
})
