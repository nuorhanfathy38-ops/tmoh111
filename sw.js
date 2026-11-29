/* Tmoh V29 — scope-safe PWA offline shell. Do not clear storage or other repositories' caches. */
const scopePath=new URL(self.registration.scope).pathname.replace(/[^\w-]+/g,'-');
const PREFIX='tmoh-app-'+scopePath+'-',CACHE=PREFIX+'v30-brand-1';
const FILES=['./','index.html','manifest.json','app.js','style.css','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','tmoh-install.js','tmoh-install.css','tmoh-v13.css','tmoh-i18n.js','tmoh-v6.js','tmoh-v6.css','tmoh-study.js','tmoh-study.css','tmoh-study-content.js','cloud-auth.js','cloud-config.js','rewards-ai-config.js','tmoh-sky.js','tmoh-sky.css','tmoh-league.js','tmoh-league.css','tmoh-tools.js','tmoh-tools.css','tmoh-v8.css','tmoh-v8-library.js','tmoh-v8-helpbox.js','tmoh-v9.js','tmoh-v9.css','tmoh-flow.js','tmoh-flow.css','tmoh-adventure.js','tmoh-adventure.css','tmoh-arcade.js','tmoh-arcade.css','tmoh-games.html','tmoh-thumb-racer.jpg','tmoh-thumb-football.jpg','tmoh-thumb-space.jpg','tmoh-thumb-rhythm.jpg','tmoh-thumb-memory.jpg','tmoh-thumb-fusion.jpg','tmoh-thumb-painting.jpg','tmoh-v25.js','tmoh-v25.css','tmoh-v25-student.webp','tmoh-v25-mountains.svg','tmoh-v25-robot.svg','tmoh-v25-gift.svg','tmoh-v25-trophy.svg','tmoh-v25-restart.webp','tmoh-v25-steady.webp','tmoh-v25-focus.webp','tmoh-v26-core.js','tmoh-v26.js','tmoh-v26.css','tmoh-thumb-maze.jpg','tmoh-v28.css','v28-hero.webp','v28-books.webp','v28-laptop.webp','v28-atom.webp','v28-plant.webp','tmoh-v28.js','tmoh-v29-motion.css','tmoh-v29-motion.js','tmoh-v30.css','tmoh-share-v30.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(request.headers.has('range')||url.pathname.endsWith('.mp4'))return;
 event.respondWith(caches.open(CACHE).then(cache=>fetch(request).then(response=>{
   if(response.ok&&response.type==='basic')event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
   return response;
 }).catch(async()=>{
   const cached=await cache.match(request);if(cached)return cached;
   if(request.mode==='navigate')return (await cache.match('index.html'))||(await cache.match('./'))||new Response('غير متصل بالإنترنت',{status:503});
   return new Response('غير متصل بالإنترنت',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 })));
});
