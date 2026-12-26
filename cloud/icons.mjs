// Re-render the approved flat compass mark at build time; no image generation dependency.
import {deflateSync} from 'node:zlib';
const crc=b=>{let c=0xffffffff;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
function chunk(kind,bytes){const t=Buffer.from(kind),result=Buffer.alloc(12+bytes.length);result.writeUInt32BE(bytes.length);t.copy(result,4);bytes.copy(result,8);result.writeUInt32BE(crc(Buffer.concat([t,bytes])),8+bytes.length);return result}
const polygons=[[[128,48],[148,107],[208,128],[157,147],[108,99]],[[48,128],[99,109],[148,157],[128,208],[108,149]]];
function inside(x,y,p){let a=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)a=!a}return a}
export function iconPNG(n){
 const raw=Buffer.alloc(n*(1+n*3));for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=y*(1+3*n)+1+x*3,white=polygons.some(p=>inside((x+.5)*256/n,(y+.5)*256/n,p));raw[o]=white?255:109;raw[o+1]=white?255:40;raw[o+2]=white?255:217}
 const head=Buffer.alloc(13);head.writeUInt32BE(n,0);head.writeUInt32BE(n,4);head[8]=8;head[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])
}
