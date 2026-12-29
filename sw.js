// Opens instantly and works offline: the app's own files come from the saved copy, which changes only with this number.
// Raise it here and in index.html (VER) with every change.
const C='boost-18',FILES=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','fonts/figtree.woff2','fonts/gabarito.woff2'];
// the ?v= gets past copies that GitHub or the browser may still be holding on to
const fresh=async c=>{await Promise.all(FILES.map(async f=>{const r=await fetch(f+'?v='+C,{cache:'reload'});if(!r.ok)throw Error(f);await c.put(f,r)}))};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(fresh))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('boost-')&&k!==C)await caches.delete(k);
  await self.clients.claim();
})()));
const CORE=new Set(FILES.map(f=>new URL(f,self.registration.scope).pathname));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/sw.js')||u.searchParams.has('t'))return;
  e.respondWith(caches.open(C).then(async c=>{
    if(CORE.has(u.pathname))return await c.match(e.request,{ignoreSearch:true})||fetch(e.request);
    try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return await c.match(e.request,{ignoreSearch:true})||Response.error()}
  }));
});
