export function makeMaze(random=Math.random){
 const links=Array.from({length:25},()=>[]),stack=[20],seen=new Set(stack)
 while(stack.length){
  const i=stack.at(-1)
  const neighbors=[i-5,i+5,i%5?i-1:-1,i%5<4?i+1:-1].filter(k=>k>=0&&k<25&&!seen.has(k))
  if(!neighbors.length){stack.pop();continue}
  const j=neighbors[Math.floor(random()*neighbors.length)]
  links[i].push(j);links[j].push(i);stack.push(j);seen.add(j)
 }
 return {links,pos:20,visited:new Set([20]),steps:0}
}
export function move(m,to,key){
 if(!m.links[m.pos].includes(to)||m.pos===4)return false
 if(!m.visited.has(to)){if(!key)return false;m.steps++;m.visited.add(to)}
 m.pos=to
 return true
}
const glyphs={
 home:'M4 21 24 4l20 17-4 4v17H29V29H19v13H8V25Z',
 map:'M4 10 17 5v33L4 43ZM20 5l10 5v33l-10-5ZM33 10l11-5v33l-11 5Z',
 mic:'M6 7h36v27H25L13 44V34H6Z M12 17v6h5v-6Zm10 0v6h5v-6Zm10 0v6h5v-6Z',
 star:'M24 3 31 16 46 19 35 30 37 45 24 38 11 45 13 30 2 19 17 16Z',
 user:'M24 4a10 10 0 1 0 .1 0ZM5 43a19 16 0 0 1 38 0Z',
 repeat:'M7 12V3l14 13L7 26v-7a16 16 0 1 0 21-11l2-6A22 22 0 1 1 7 12Z',
 words:'M3 7Q15 4 22 10v32Q13 36 3 39ZM45 7Q33 4 26 10v32Q35 36 45 39Z',
 verbs:'M28 2 6 28h14l-2 18 24-28H28Z',
 grammar:'M6 6h36v9H6Zm0 14h22v9H6Zm0 14h36v9H6Z',
 chest:'M4 19Q4 6 15 6h18q11 0 11 13ZM4 23h15v7h10v-7h15v18H4Z'
}
export function badge(n){
 const d=glyphs[n]||glyphs.star
 return '<svg class="go-custom-icon" viewBox="0 0 48 51" width="36" height="38" aria-hidden="true"><g stroke-linejoin="round" fill-rule="evenodd"><path transform="translate(0 4)" fill="#123e97" d="'+d+'"/><path fill="'+(['star','verbs','chest'].includes(n)?'#ffb132':'#448aff')+'" d="'+d+'"/></g></svg>'
}
export function mazeView(l){
 const m=l.maze,key=l.checked&&l.ok
 return '<section class="lab"><strong>تحدي المتاهة · '+m.steps+' خطوة</strong><div class="tiles" dir="ltr">'+m.links.map((edges,i)=>{
  const here=i===m.pos,back=m.visited.has(i),open=m.links[m.pos].includes(i)&&(back||key)
  const walls=[-5,1,5,-1].map(d=>edges.includes(i+d)?0:3).join('px ')+'px'
  const arrow=({'-1':'←',1:'→',5:'↓','-5':'↑'})[i-m.pos]
  return '<button style="border-width:'+walls+'" class="'+(here?'here':back?'visited':'')+'" data-move="'+i+'" '+(open?'':'disabled')+' aria-label="'+(here?'مكانك':open?(back?'ارجع ':'تحرك ')+arrow:i===4?'الكنز':'ممر')+'">'+(here?'<img src="'+window.AMERGO_ASSETS?.amero+'" alt="">':i===4?badge('chest'):open?arrow:back?'•':'')+'</button>'
 }).join('')+'</div><p role="status">'+(key?'اختار السهم البرتقالي أو الكنز. الرجوع على الأزرق مجاني.':'جاوب صح عشان تفتح خطوة للكنز. تقدر ترجع على الأزرق.')+'</p></section>'
}
