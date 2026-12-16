const nameSpace='owl-hours-v',cacheId='owl-hours-v4.0.2',paths=["./","./index.html","./styles.css","./app.js","./owl.js","./evidence.js","./research.js","./studio.js","./assets/owl.glb","./config.js","./owl-cloud.js","./privacy.html","./icon-192.png","./icon-512.png","./app.webmanifest","./assets/blue-hour.png","./assets/Manrope.ttf","./assets/Newsreader.ttf","./assets/Manrope-OFL.txt","./assets/Newsreader-OFL.txt"];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheId).then(c=>c.addAll(paths)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(nameSpace)&&k!==cacheId).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 let req=new URL(e.request.url);
 if(req.origin!==self.location.origin||!req.href.startsWith(self.registration.scope))return;
 const path='./'+req.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(!paths.includes(path))return;
 e.respondWith(caches.open(cacheId).then(c=>c.match(path)).then(v=>v||fetch(e.request)));
});