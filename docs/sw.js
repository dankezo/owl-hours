const nameSpace='owl-hours-v',cacheId='owl-hours-v4.0.3',paths=["./","./index.html","./styles.css","./app.js","./owl.js","./evidence.js","./research.js","./studio.js","./assets/owl.glb","./config.js","./owl-cloud.js","./privacy.html","./icon-192.png","./icon-512.png","./app.webmanifest","./assets/blue-hour.png","./assets/Manrope.ttf","./assets/Newsreader.ttf","./assets/Manrope-OFL.txt","./assets/Newsreader-OFL.txt"];
// The static host and the browser can both retain an earlier asset.
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheId);
 await Promise.all(paths.map(async path=>{
   const file=new URL(path==='./'?'./index.html':path,self.registration.scope);
   file.searchParams.set('release',cacheId);
   const response=await fetch(file,{cache:'reload',credentials:'omit'});
   if(!response.ok)throw Error('Offline asset unavailable '+path);
   await cache.put(path,response);
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(nameSpace)&&k!==cacheId).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const req=new URL(e.request.url);
 if(req.origin!==self.location.origin||!req.href.startsWith(self.registration.scope))return;
 const path='./'+req.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(!paths.includes(path))return;
 e.respondWith(caches.open(cacheId).then(c=>c.match(path,{ignoreVary:true})).then(v=>v||fetch(e.request)));
});