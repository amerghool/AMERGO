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
import {dockIcon} from './nav-art.js'
export const badge=n=>dockIcon(n,36,'go-custom-icon')
export function mazeView(l){
 const m=l.maze,key=l.checked&&l.ok
 return '<section class="lab"><strong>تحدي المتاهة · '+m.steps+' خطوة</strong><div class="tiles" dir="ltr">'+m.links.map((edges,i)=>{
  const here=i===m.pos,back=m.visited.has(i),open=m.links[m.pos].includes(i)&&(back||key)
  const walls=[-5,1,5,-1].map(d=>edges.includes(i+d)?0:3).join('px ')+'px'
  const arrow=({'-1':'←',1:'→',5:'↓','-5':'↑'})[i-m.pos]
  return '<button style="border-width:'+walls+'" class="'+(here?'here':back?'visited':'')+'" data-move="'+i+'" '+(open?'':'disabled')+' aria-label="'+(here?'مكانك':open?(back?'ارجع ':'تحرك ')+arrow:i===4?'الكنز':'ممر')+'">'+(here?'<img src="'+window.AMERGO_ASSETS?.amero+'" alt="">':i===4?badge('chest'):open?arrow:back?'•':'')+'</button>'
 }).join('')+'</div><p role="status">'+(key?'اختار السهم البرتقالي أو الكنز. الرجوع على الأزرق مجاني.':'جاوب صح عشان تفتح خطوة للكنز. تقدر ترجع على الأزرق.')+'</p></section>'
}
