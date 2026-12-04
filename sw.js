const C='shabee-v16',TC='tiles-v1';
const SHELL=['./','./index.html','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==TC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const isTile=u=>u.hostname==='tile.openstreetmap.org'||u.hostname.endsWith('.tile.openstreetmap.org')||(u.hostname==='api.tomtom.com'&&u.pathname.includes('/map/'));
async function trim(c){const k=await c.keys();if(k.length>4000)for(const r of k.slice(0,k.length-3500))await c.delete(r)}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(isTile(u)){
    /* map tiles: show cached copy instantly (works offline), refresh in background */
    e.respondWith(caches.open(TC).then(async c=>{
      const m=await c.match(e.request);
      const net=fetch(e.request).then(r=>{c.put(e.request,r.clone());if(Math.random()<.02)trim(c);return r}).catch(()=>m);
      return m||net;
    }));
    return;
  }
  if(u.origin!==location.origin)return;
  /* app files: network first so updates arrive; cache when offline */
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))));
});
