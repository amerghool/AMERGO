import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {storybook} from './storybook.js'
import {community} from './community.js'

test('standalone privacy page loads the actual Arabic and English local fonts',async()=>{
 const page=await readFile('privacy.html','utf8')
 assert.match(page,/lang="ar" dir="rtl"/)
 assert.match(page,/font-family:"Amergo Arabic"/)
 for(const file of ['kufi-regular.woff2','kufi-bold.woff2','english-regular.woff']){
  assert.ok(page.includes('/fonts/'+file));assert.ok((await readFile('fonts/'+file)).length>500)
 }
})
test('story progress is isolated LTR and uses the high contrast brand surface',async()=>{
 const node={}
 storybook(node,{endings:['1-0-0']},()=>{},()=>'',9)
 assert.match(node.innerHTML,/<small class="story-count"><span dir="ltr">1 \/ 4<\/span>/)
 const css=await readFile('identity.css','utf8')
 assert.match(css,/\.story-count\s*\{[^}]*background:#f2f4f2;color:#0f1015/)
})
test('class placeholder does not repeat the page heading; actual class title is preserved',async()=>{
 for(const title of ['فصلي','English 3']){
  const el={isConnected:true,dataset:{}}
  community(el,'club',async()=>({title,tasks:[]}),{},()=>{})
  await new Promise(r=>setImmediate(r))
  assert.equal(el.innerHTML.includes('<h2>'+title+'</h2>'),title!=='فصلي')
 }
})
test('deprecated identity colors removed and mobile access to policy preserved',async()=>{
 const css=(await Promise.all(['styles.css','journey.css','identity.css'].map(f=>readFile(f,'utf8')))).join('\n')
 assert.doesNotMatch(css,/#(?:102e56|11264d|124eca|153360)\b/i)
 assert.match(css,/--app-ink:var\(--ink\)/)
 assert.match(css,/@media\(max-width:760px\)\{html body #app \.community-privacy\{display:block/)
})

test('interface colors follow the approved mark without the old violet accent',async()=>{
 const mark=await readFile('icons/mark.svg','utf8')
 const css=await readFile('identity.css','utf8')
 assert.match(mark,/fill="#c8f93a"/)
 assert.match(mark,/fill="#0f1015"/)
 assert.match(css,/--ink:#0f1015;[^\n]*--lime:#c8f93a/)
 assert.match(css,/\.waypoint\.highlight \.way-face\{background:var\(--lime\);border-color:var\(--lime\);color:var\(--ink\)/)
 for(const file of ['identity.css','journey.css','styles.css','friends.css','privacy.html','offline.html']){
  assert.doesNotMatch(await readFile(file,'utf8'),/#5639f5\b/i)
 }
})
