// Keeps the page working without the internet. Newest version first, saved copy second.
const C='side-effect-helper-2',F=["../side-effect-helper","style.css","app.js","logic.js","kit.js","dates.js","icons.js","about.js","art.webp","words.js","offline.js","icon.svg","icon-192.png","app.webmanifest","fonts/newsreader.woff2","fonts/host-grotesk.woff2","fonts/urdu.woff2"];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(n=>n.startsWith('side-effect-helper-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/'))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
