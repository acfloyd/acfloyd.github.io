/* Lets Bells of Brack open with no internet. The newest page always comes first; the kept copy is only for when the site can't be reached,
   or takes over 5 seconds. Saves aren't touched here. Test: node dev/app.js (in the repo's top folder) */
const C='brack-1',FILES=['./','font.css','manifest.webmanifest','icon-192.png','icon-512.png','atkinson-hyperlegible-400.woff2','atkinson-hyperlegible-700.woff2','grenze-gotisch.woff2'];
const OURS=new Set(FILES.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),key=(u.origin+u.pathname).replace(/index\.html$/,'');
  if(e.request.method!=='GET'||!OURS.has(key))return;
  const kept=()=>caches.open(C).then(c=>c.match(key));
  const fresh=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,k)).catch(()=>{}))}else if(r.status>=500)return await kept()||r;return r});
  const slow=new Promise(r=>setTimeout(r,5000)).then(kept).then(k=>k||fresh);
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(Promise.race([fresh,slow]).catch(()=>kept().then(k=>k||Response.error())))});
