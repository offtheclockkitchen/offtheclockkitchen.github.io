// Keeps the app working offline. Nothing is sent anywhere: it only stores this app's own files.
const C='otck-0.20';
// The screenshot reader is big and never changes, so it's saved the first time it's used and kept.
const R='ocr-1',READER=/\/(ocr-(main|worker|core)\.js|eng\.traineddata\.gz)$/;
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==R).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(READER.test(new URL(e.request.url).pathname)){e.respondWith(caches.open(R).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))));return}
  // Try the network first so updates show up, fall back to the saved copy offline.
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
