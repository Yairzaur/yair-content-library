// פותח את האפליקציה מהמכשיר, גם בלי קליטה. מתעדכן לבד: כל שינוי בקבצים משנה את VER.
// נוגע רק בקבצי האפליקציה עצמה. עמודי הפריטים, הפורטל והקישורים הקצרים עוברים רגיל לרשת.
const VER="ad55bad274",SHELL="yair-shell-"+VER;
const FILES=["index.html","library.html","growth.html","app.html","core.js","today.js","library.js","growth.js","app.css","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png"];
const base=new URL("./",self.location).pathname;
self.addEventListener("install",e=>e.waitUntil(caches.open(SHELL).then(c=>Promise.all(FILES.map(f=>fetch(f+"?v="+VER,{cache:"reload"}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("yair-shell-")&&x!==SHELL).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!u.pathname.startsWith(base))return;
 const f=u.pathname.slice(base.length)||"index.html";if(!FILES.includes(f))return;
 e.respondWith(caches.open(SHELL).then(c=>c.match(f)).then(r=>r||fetch(e.request)))});
