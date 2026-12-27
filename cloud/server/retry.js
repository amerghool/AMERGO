import {createHmac,timingSafeEqual} from 'node:crypto'
function sign(key,user,text,pal,expires){
 return createHmac('sha256',key).update(JSON.stringify(['amergo-replay',user,text,pal,expires])).digest('hex')
}
export function issue(key,user,text,pal){
 const expires=Date.now()+15*60000
 return {expires,mac:sign(key,user,text,pal,expires)}
}
export function valid(key,user,text,pal,ticket){
 if(!user||!Number.isSafeInteger(ticket?.expires)||ticket.expires<Date.now()||typeof ticket.mac!=='string'||!/^[a-f0-9]{64}$/.test(ticket.mac))return false
 return timingSafeEqual(Buffer.from(ticket.mac),Buffer.from(sign(key,user,text,pal,ticket.expires)))
}
