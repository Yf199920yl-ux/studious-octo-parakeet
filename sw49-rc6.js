// Cache only the program. Never cache Supabase requests, credentials, or any ledger.
const root=new URL('./',self.location.href),app=new URL('index(1).html',root).href,cache='stats49-rc6-'+root.pathname;
async function load(){
 const r=await fetch(app,{cache:'no-cache',credentials:'omit',redirect:'error'});
 if(!r.ok)throw Error('Offline');
 if(!(await r.clone().text()).includes('stats49-device-rc6'))return r;
 await (await caches.open(cache)).put(app,r.clone());return r
}
self.addEventListener('install',e=>e.waitUntil(load().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.mode!=='navigate'||url.origin!==root.origin||decodeURI(url.pathname)!==decodeURI(new URL(app).pathname))return;
 const fresh=load();e.waitUntil(fresh.catch(()=>{}));
 e.respondWith((async()=>{const stored=await (await caches.open(cache)).match(app);
 if(!stored)return fresh;
 return Promise.race([fresh.catch(()=>stored),new Promise(ok=>setTimeout(()=>ok(stored),1200))])
 })())
})
