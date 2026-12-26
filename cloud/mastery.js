// Each batch queues missed items and repeats them at its end until individually answered correctly.
export const createMastery=qs=>({initial:qs.length,queue:[...qs],passed:new Set(),missed:new Map(),retry:false,attempts:0});
export function recordMastery(m,q,ok){m.attempts++;if(ok){m.passed.add(q.id);m.missed.delete(q.id)}else{m.passed.delete(q.id);m.missed.set(q.id,q)}}
export function nextMastery(m,index){
 if(index+1<m.queue.length)return {index:index+1,queue:m.queue,retry:m.retry,done:false};
 if(m.missed.size){m.queue=[...m.missed.values()];m.missed.clear();m.retry=true;return {index:0,queue:m.queue,retry:true,done:false}}
 return {index:m.queue.length,queue:m.queue,retry:m.retry,done:true};
}
