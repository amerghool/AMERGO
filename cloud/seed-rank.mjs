import {scopeBank} from './practice.js';import {normalize} from './engine.js';
const quote=s=>"'"+String(s).replaceAll("'","''")+"'";
const rows=[];for(let g=1;g<=9;g++)for(const q of scopeBank(g,1,0))rows.push('('+quote(q.id)+','+quote(normalize(q.answer))+','+[10,12,15][q.level]+')');
console.log('insert into amergo_internal.practice_bank(qid,answer,points) values\n'+rows.join(',\n')+'\non conflict(qid) do update set answer=excluded.answer,points=excluded.points;');
