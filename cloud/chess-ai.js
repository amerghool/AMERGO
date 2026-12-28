const value={p:100,n:320,b:335,r:500,q:930,k:0}
function evaluate(g){
 let score=0
 for(const row of g.board())for(const p of row)if(p){
  const f=p.square.charCodeAt(0)-97,r=Number(p.square[1])
  const center=7-Math.abs(f-3.5)-Math.abs(r-4.5)
  const bonus=p.type==='p'?(p.color==='w'?r-2:7-r)*7+center*2:p.type==='k'?-center*3:center*5
  score+=(p.color===g.turn()?1:-1)*(value[p.type]+bonus)
 }
 return score
}
export function strategy(g,level,limit=1250){
 const moves=g.moves(),random=()=>moves[Math.floor(Math.random()*moves.length)]
 if(level==='easy'||!moves.length)return random()
 const end=performance.now()+limit,timeout={}
 let best=random()
 const order=m=>m.includes('#')?100:m.includes('=Q')?10:m.includes('x')?5:m.includes('+')?3:0
 function search(depth,a,b,root=false){
  if(performance.now()>end)throw timeout
  if(g.isCheckmate())return -50000-depth
  if(!depth)return evaluate(g)
  const list=(root?moves:g.moves()).sort((x,y)=>order(y)-order(x))
  if(!list.length||g.isInsufficientMaterial())return 0
  let move=list[0],top=-Infinity
  for(const m of list){
   g.move(m)
   let score
   try{score=-search(depth-1,-b,-a)}finally{g.undo()}
   if(score>top){top=score;move=m}
   a=Math.max(a,score)
   if(a>=b)break
  }
  if(root)best=move
  return top
 }
 try{for(let d=1;d<=(level==='medium'?1:4);d++)search(d,-Infinity,Infinity,true)}
 catch(e){if(e!==timeout)throw e}
 return best
}
