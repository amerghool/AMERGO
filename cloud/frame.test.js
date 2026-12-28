import {pageBar} from './frame.js'
import {sample} from './voice-trial.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('shared header has a known title and a single accessible return action',()=>{
 for(const id of ['home','units','progress','review','profile','club','arena','play','den','chapter','learn','family','rank','edit','dictionary','arcade','chess','certificate','pronunciation','trial','admin','login','reset','signup','password','onboard']){
  const html=pageBar(id)
  assert.doesNotMatch(html,/undefined|<h1>أميرجو<\/h1>/)
  assert.equal(html.match(/data-page-back/g).length,1)
  assert.ok(!pageBar(id,false).includes('data-page-back'))
 }
})
test('trial contains only fixed adult teacher examples and no account data',()=>{
 const samples=Array.from({length:6},(_,i)=>sample(i))
 assert.equal(new Set(samples).size,6)
 for(const t of samples){assert.ok(t.includes('adult teacher'));assert.doesNotMatch(t,/@|https?:/)}
})
