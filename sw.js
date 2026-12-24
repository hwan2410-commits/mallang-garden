// 그림·소리·글꼴은 한 번 받으면 다시 받지 않고, 게임 코드는 항상 최신을 먼저 확인 (끊기면 저장해 둔 것으로)
const A='mg-a-ed095d0b',C='mg-c';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mg-')&&x!==A&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(/\/[asf]\/[^/]+$/.test(u.pathname)){e.respondWith(caches.open(A).then(c=>c.match(e.request,{ignoreSearch:true}).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
 if(u.pathname.startsWith(new URL('./',location).pathname))e.respondWith(caches.open(C).then(c=>fetch(u.href,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(u.pathname,r.clone());return r}).catch(()=>c.match(u.pathname).then(m=>m||Response.error()))));
});
