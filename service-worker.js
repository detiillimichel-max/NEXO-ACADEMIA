const CACHE_NAME="nexo-academia-v5";
const APP_FILES=["./","./index.html","./css/style.css","./js/app.js","./manifest.json","./content/python/parte-1.json","./content/python/trilha-1-videos.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(APP_FILES)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin)return;
 const refresh=["./","./index.html","./js/app.js","./css/style.css"].some(p=>u.pathname.endsWith(p.replace("./","/"))||u.pathname==="/NEXO-ACADEMIA/"&&p==="./");
 if(refresh){
  e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE_NAME).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request)));
  return;
 }
 e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{if(r.ok)caches.open(CACHE_NAME).then(cache=>cache.put(e.request,r.clone()));return r;}).catch(()=>caches.match("./index.html"))));
});
