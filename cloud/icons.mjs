// Approved GO icon assets, rendered from the original vector design.
import {readFileSync} from 'node:fs';
export function iconPNG(n){
 if(![180,192,512].includes(n))throw new RangeError('Unsupported icon size');
 return readFileSync(new URL('./icons/icon-'+n+'.png',import.meta.url));
}
