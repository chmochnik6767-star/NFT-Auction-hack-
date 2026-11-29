const C='vbg-6', F=['./','index.html','style.css','js/data.js','js/logic.js','js/cover.js','js/splash.js','js/config.js','js/sound.js','js/nft.js','js/ending.js','img/splash.jpg','js/game.js','manifest.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).catch(()=>caches.match(e.request))));
