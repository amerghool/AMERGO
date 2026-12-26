const CACHE='amergo-shell-__BUILD__', ASSETS=['/fonts/arabic-regular.woff','/fonts/arabic-bold.woff','/fonts/english-regular.woff','/fonts/english-bold.woff','/offline.html','/styles.css','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png','/icons/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('amergo-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/')||e.request.headers.has('authorization'))return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')));return;}
 if(ASSETS.includes(u.pathname)&&!u.search)e.respondWith(fetch(e.request).catch(()=>caches.match(u.pathname)));
});
