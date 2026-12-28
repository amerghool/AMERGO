import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {playSystemVoice,stopSystemVoice,systemVoicePlaying} from './system-voice.js';
import {recordedPhrases} from './coach.js';
test('recorded speech has a detectable active playback window, allowing a new phrase to wait until it ends',async()=>{
 const old=globalThis.Audio;let instance;try{
 globalThis.Audio=class{constructor(){instance=this;this.paused=true;this.ended=false}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}};
 await playSystemVoice(recordedPhrases.correct[0],'ar');
 assert.equal(systemVoicePlaying(),true);
 instance.ended=true;assert.equal(systemVoicePlaying(),false);
 await playSystemVoice(recordedPhrases.wrong[0],'ar');
 assert.equal(systemVoicePlaying(),true);
 stopSystemVoice();assert.equal(systemVoicePlaying(),false);
 }finally{globalThis.Audio=old}
});
test('GO universe keeps age-specific layout and accessibility motion settings',()=>{
 const css=readFileSync(new URL('./styles.css',import.meta.url),'utf8');
 assert.match(css,/go-dashboard/);assert.match(css,/go-confetti/);
 assert.match(css,/little \.go-dashboard \.go-hero/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/@media\(max-width:365px\)/);
 const app=readFileSync(new URL('./app.js',import.meta.url),'utf8');
 assert.match(app,/systemVoicePlaying\(\)/);assert.match(app,/l\.coachEvent='next'/);
 assert.doesNotMatch(app,/data-nav="tutor"/);assert.match(app,/data-ask-guide/);assert.match(app,/data-dictionary=""/);
});
