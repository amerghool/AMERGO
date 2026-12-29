const CACHE='amergo-shell-__BUILD__', ASSETS=['/words/achieve.ogg','/words/identity.ogg','/index.html','/identity.css','/icons/mark.svg','/account.bundle.js','/journey.css','/fonts/kufi-regular.woff2','/fonts/kufi-bold.woff2','/fonts/english-regular.woff','/fonts/english-bold.woff','/offline.html','/styles.css','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png','/icons/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('amergo-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/')||e.request.headers.has('authorization'))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match(u.pathname==='/'||u.pathname==='/index.html'?'/index.html':'/offline.html')));return;}
 if(u.pathname.startsWith('/cast/')&&!e.request.headers.has('range')){e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.status===200)await c.put(e.request,r.clone());return r}));return}
 if(ASSETS.includes(u.pathname)&&!u.search)e.respondWith(fetch(e.request).catch(()=>caches.match(u.pathname)));
});
