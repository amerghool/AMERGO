export function phrases(text){
 const out=[]
 while(text.length>200){
  const sample=text.slice(0,200)
  const end=Math.max(...['. ','! ','؟ ','? ','\n','، '].map(x=>sample.lastIndexOf(x)))
  let cut=end>=90?end+1:sample.lastIndexOf(' ')
  if(cut<1)cut=200
  if(/[\uD800-\uDBFF]/.test(text[cut-1]))cut--
  out.push(text.slice(0,cut).trim())
  text=text.slice(cut).trim()
 }
 if(text)out.push(text)
 return out
}
