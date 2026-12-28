import test from 'node:test'
import assert from 'node:assert/strict'
import {localExample} from './nano.js'
test('Local model is optional, skips downloads and uses only the target word',async()=>{
 const q={track:'words',answer:'table',word:'private'}
 let calls=0,closed=0,output='My book is on the table.',request
 const model={availability:async()=>'downloadable',create:async()=>{calls++;return {prompt:async p=>{request=p;return output},destroy(){closed++}}}}
 assert.equal(await localExample(q,model),'')
 assert.equal(calls,0)
 model.availability=async()=>'available'
 assert.ok((await localExample(q,model)).includes(output))
 assert.ok(!request.includes('private'))
 output='Visit https://example.com'
 assert.equal(await localExample(q,model),'')
 assert.equal(closed,2)
})
