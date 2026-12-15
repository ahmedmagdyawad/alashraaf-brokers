/* Al Ashraaf showroom: pages, scripts and hero images network-first (fresh prices and edits), other images stale-while-revalidate (fast on mobile, refreshed in the background). */
const V='ashraaf-v2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  const nf=r.mode==='navigate'||/\.(html|js)$/.test(u.pathname)||/(hero|noa-lake)/.test(u.pathname);
  if(nf){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c));}return res;}).catch(()=>caches.match(r)));
    return;
  }
  if(/\.(jpg|jpeg|png|webp|woff2?)$/.test(u.pathname)||u.host.includes('fonts.g')){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}).catch(()=>hit);return hit||net;})));
  }
});
