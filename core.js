"use strict";
/* הליבה המשותפת: נתונים מוצפנים, זיכרון "עלה", ענן, הכנת קבצים ושיתוף */
const CATS={motivation:"משפט מוטיבציה",daily:"סרטון מוטיבציה",regular:"אנשים רגילים",riddles:"חידה מצוירת",gilui:"גילוי הקסם",others:"קסמים של אחרים",shorts:"יוטיוב ורשתות",photos:"צילומי מוטיבציה",drafts:"סבבים ישנים"};
const CLOUD="https://yair-status.zaurov-os-app.workers.dev";
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,c,fn)=>{const b=el("button",c,x);b.type="button";if(fn)b.onclick=fn;return b};
const ls=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const SVG={up:'<path d="M12 19V5M5 12l7-7 7 7"/>',check:'<path d="M4 12.5l5 5L20 6.5"/>',swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',later:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',play:'<path d="M8 5.5v13l10-6.5z" fill="currentColor"/>',today:'<path d="M12 3.5l2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.5l-5.2 2.9L8 13.6l-4.4-4 5.9-.7z"/>',lib:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',grow:'<path d="M4 18l5.5-6 4 3.5L20 7M15 7h5v5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',hour:'<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>'};
const ico=n=>{const s=el("span","ico");s.setAttribute("aria-hidden","true");s.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+SVG[n]+'</svg>';return s};
const ibtn=(i,x,c,fn)=>{const b=btn("",c,fn);b.append(ico(i),el("span",null,x));return b};

/* ---------- זמן, שבת וחג ---------- */
const TEST=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?(location.hash.match(/now=([\dT:-]+)/)||[])[1]:null; // בדיקות מקומיות בלבד
const T0=Date.now();const now=()=>TEST?new Date(new Date(TEST).getTime()+Date.now()-T0):new Date();
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const plus=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)};
const mins=d=>d.getHours()*60+d.getMinutes();
const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const ZMAN=(()=>{// שעון ישראל, שבת וימים טובים: חישוב בקוד בלבד, בלי שום שירות חיצוני.
// אותו קובץ בשתי האפליקציות (zaurov-os-app/src, family-money/src). כל שינוי נעשה בשניהם.
//
// שקט: מ-40 דקות לפני השקיעה (מנהג ירושלים, המוקדם ביותר) ועד 75 דקות אחריה (רבנו תם 72 ועוד מרווח).
// כך זה נכון לכל מנהג ולכל מקום בארץ.
// ימים טובים בישראל: ר"ה (יומיים), יו"כ, סוכות, שמחת תורה, פסח (ראשון ושביעי), שבועות. בלי חול המועד, חנוכה ופורים.

const DAY = 864e5, MIN = 60e3;
const LAT = 31.9, LON = 34.9;          // מרכז הארץ
const CANDLES_MIN = 40;         // דקות לפני השקיעה
const HAVDALA_MIN = 75;         // דקות אחרי השקיעה

/* ---------- שעון ישראל (כולל שעון קיץ, לפי מסד אזורי הזמן המובנה) ---------- */
const FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
function parts(t) { const o = {}; for (const p of FMT.formatToParts(new Date(t))) o[p.type] = p.value; return o; }
function ilNow(t = Date.now()) {
  const p = parts(t), day = `${p.year}-${p.month}-${p.day}`;
  return { day, hm: `${p.hour}:${p.minute}`, min: +p.hour * 60 + +p.minute, wd: new Date(day + 'T00:00:00Z').getUTCDay() };
}
function ilOffset(t) { // בדקות
  const p = parts(t);
  return Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(t / 1000) * 1000) / MIN);
}
// "2026-11-24" + "20:30" בשעון ישראל → רגע אמיתי (ms)
function ilAt(day, hm) {
  const wall = Date.parse(`${day}T${hm}:00Z`);
  let t = wall - ilOffset(wall - 2 * 3600e3) * MIN;
  t = wall - ilOffset(t) * MIN;
  return t;
}
const addDay = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const dow = day => new Date(day + 'T00:00:00Z').getUTCDay();

/* ---------- לוח עברי: רק מה שצריך ---------- */
function elapsed(y) {
  const months = Math.floor((235 * y - 234) / 19), p = 12084 + 13753 * months;
  let d = months * 29 + Math.floor(p / 25920);
  if ((3 * (d + 1)) % 7 < 3) d++;
  return d;
}
function delay2(y) {
  const a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
  return c - b === 356 ? 2 : b - a === 382 ? 1 : 0;
}
// א' בתשרי של שנה עברית, כמספר ימים מ-1.1.1970
function rosh(y) { return 347995.5 + elapsed(y) + delay2(y) + 2 - 2440587.5; }
const cache = new Map();
function holidaysOf(gy) { // כל ימי החג שנופלים בשנה לועזית
  if (cache.has(gy)) return cache.get(gy);
  const m = new Map(), add = (n, name) => m.set(new Date(n * DAY).toISOString().slice(0, 10), name);
  for (const y of [gy + 3760, gy + 3761]) {
    const r = rosh(y), pesach = rosh(y + 1) - 163;
    add(r, 'ראש השנה'); add(r + 1, 'ראש השנה'); add(r + 9, 'יום כיפור'); add(r + 14, 'סוכות'); add(r + 21, 'שמחת תורה');
    add(pesach, 'פסח'); add(pesach + 6, 'שביעי של פסח'); add(pesach + 50, 'שבועות');
    const av9 = pesach + 112; add(av9 + (dow(new Date(av9 * DAY).toISOString().slice(0, 10)) === 6 ? 1 : 0), 'תשעה באב'); // בשבת: נדחה ליום ראשון
  }
  cache.set(gy, m); return m;
}
// null | 'שבת' | שם החג
function holy(day) { return holidaysOf(+day.slice(0, 4)).get(day) || (dow(day) === 6 ? 'שבת' : null); }

/* ---------- שקיעה (NOAA) ---------- */
function sunset(day) {
  const rad = Math.PI / 180, t0 = Date.parse(day + 'T12:00:00Z');
  const jc = ((t0 / DAY + 2440587.5) - 2451545 + 4 / 24) / 36525; // בערך שעת השקיעה
  const L = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360, M = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
  const C = Math.sin(M * rad) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) + Math.sin(2 * M * rad) * (0.019993 - 0.000101 * jc) + Math.sin(3 * M * rad) * 0.000289;
  const om = 125.04 - 1934.136 * jc, lam = L + C - 0.00569 - 0.00478 * Math.sin(om * rad);
  const ob = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om * rad);
  const dec = Math.asin(Math.sin(ob * rad) * Math.sin(lam * rad)), y = Math.tan(ob * rad / 2) ** 2;
  const eq = 4 / rad * (y * Math.sin(2 * L * rad) - 2 * e * Math.sin(M * rad) + 4 * e * y * Math.sin(M * rad) * Math.cos(2 * L * rad) - 0.5 * y * y * Math.sin(4 * L * rad) - 1.25 * e * e * Math.sin(2 * M * rad));
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(dec)) - Math.tan(LAT * rad) * Math.tan(dec)) / rad;
  return Date.parse(day + 'T00:00:00Z') + (720 - 4 * LON - eq + 4 * ha) * MIN;
}

/* ---------- חלונות שקט ---------- */
const quietStart = day => sunset(addDay(day, -1)) - (holy(day) === 'תשעה באב' ? 0 : CANDLES_MIN * MIN);  // כניסת היום הקדוש. תשעה באב מתחיל בשקיעה עצמה
const quietEnd = day => sunset(day) + HAVDALA_MIN * MIN;                // צאתו
// האם עכשיו שבת או חג (כולל הכניסה והיציאה)
function isQuiet(t = Date.now()) {
  const d = ilNow(t).day;
  for (const x of [d, addDay(d, 1)]) if (holy(x) && t >= quietStart(x) && t < quietEnd(x)) return true;
  return false;
}
// כמה זמן עד כניסת השבת או החג הבאים (ms). 0 אם כבר בפנים.
// משמש כתוקף להתראה, כדי שלא תגיע בשבת לטלפון שהיה כבוי.
function untilQuiet(t = Date.now()) {
  if (isQuiet(t)) return 0;
  const d = ilNow(t).day;
  for (let i = 0; i < 9; i++) { const x = addDay(d, i); if (holy(x)) { const s = quietStart(x); if (s > t) return s - t; } }
  return 7 * DAY;
}
// סוג היום לתזכורות: 'in' כל היום קדוש (אין תזכורת) · 'eve' ערב שבת/חג · 'out' מוצאי שבת/חג · '' יום רגיל
function dayKind(day) {
  const h = holy(day), next = holy(addDay(day, 1));
  if (h) return next ? 'in' : 'out';
  return next ? 'eve' : '';
}

return{ilNow,holy,sunset,quietStart,quietEnd,addDay}})();
// אותו חישוב כמו ב-Z: כניסה 40 דקות לפני השקיעה, יציאה 75 דקות אחריה, שעון ישראל. כולל תשעה באב מהשקיעה.
const holy=s=>ZMAN.holy(s)||"";
const lights=s=>ZMAN.ilNow(ZMAN.quietStart(ZMAN.addDay(s,1))).min;
const ends=s=>ZMAN.ilNow(ZMAN.quietEnd(s)).min;
const HOLY=h=>({"שבת":["שבת שלום","מוצאי שבת","השבת תצא"],"יום כיפור":["גמר חתימה טובה","מוצאי יום כיפור","הצום ייצא"],"תשעה באב":["תשעה באב","מוצאי הצום","הצום ייצא"]}[h]||["חג שמח","מוצאי החג","החג ייצא"]);

/* ---------- פענוח ---------- */
let KEY=null,TOKEN="";
const b64=t=>Uint8Array.from(atob(t.trim()),c=>c.charCodeAt(0));
const dec=async raw=>crypto.subtle.decrypt({name:"AES-GCM",iv:raw.slice(0,12)},KEY,raw.slice(12));
async function openKey(){
 let k=(location.hash.match(/k=([\w-]+)/)||[])[1];               // המפתח נשאר בכתובת בכוונה, כדי ש"הוסף למסך הבית" יעבוד
 try{if(k)localStorage.setItem("lk",k);else k=localStorage.getItem("lk")}catch(e){}
 if(!k)throw new Error("key");
 KEY=await crypto.subtle.importKey("raw",b64(k.replace(/-/g,"+").replace(/_/g,"/")),"AES-GCM",false,["decrypt"]);
 const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("yair-status|"+k));
 TOKEN=[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,"0")).join("")}
/* קודם מה שכבר שמור במכשיר, ואז הרשת. מחזיר את הנתונים וקורא ל-onNew רק אם משהו השתנה */
async function loadEnc(name,onNew){
 const C=self.caches?await caches.open("yair-data").catch(()=>null):null;let old=null;
 try{const r=C&&await C.match(name);if(r)old=await r.text()}catch(e){}
 const net=async()=>{const r=await fetch(name+"?v="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("net");return r.text()};
 const parse=async t=>JSON.parse(new TextDecoder().decode(await dec(b64(t))));
 if(old){try{const d=await parse(old);net().then(async t=>{if(t!==old){const n=await parse(t);if(C)await C.put(name,new Response(t));onNew(n)}}).catch(()=>{});return d}catch(e){}}
 const t=await net(),d=await parse(t);if(C)C.put(name,new Response(t)).catch(()=>{});return d}

/* ---------- פריטים ---------- */
let ITEMS=[],BY=new Map();
function setItems(l){ITEMS=l;BY=new Map(l.map(i=>[i.id,i]))}
const latin=s=>!/[\u0590-\u05ff]/.test(s);
function title(i){if(i.c==="riddles")return"מה מסתתר בתמונה?";if(i.h)return i.h;
 let n=i.n.replace(/\.[a-z0-9]{2,4}$/i,"").replace(/#\S+/g,"").replace(/[_]+/g," ").trim();
 const num=n.match(/^(?:עו?לה\s*)?(\d+)(?:[ _]\d+)?\s*(?:\(\d+\))?$/);
 if(num&&i.c==="gilui")return"איך הקסם הזה עובד?";
 if(num)return(i.v?"סרטון ":"משפט ")+num[1];
 if(/^(עו?לה|merge |20\d{6} )/.test(n)||!n)return CATS[i.c]||"סטטוס";return n}
const when=i=>i.d.split("-").reverse().map(Number).join(".");
const thumb=(i,w)=>"https://lh3.googleusercontent.com/d/"+i.id+"=w"+w+(i.r?"?r="+i.r:"");
const drive=i=>"https://drive.google.com/file/d/"+i.id+"/view";
const dlink=i=>"https://drive.usercontent.google.com/download?id="+i.id+"&export=download&confirm=t";
const urls=new Map();
async function encImg(path){if(!urls.has(path))urls.set(path,(async()=>{const r=await cached(path);const b=new Blob([await dec(new Uint8Array(await r.arrayBuffer()))],{type:"image/jpeg"});return{b,u:URL.createObjectURL(b)}})().catch(e=>{urls.delete(path);throw e}));return urls.get(path)}
async function cached(u,o){const C=self.caches?await caches.open("yair-media").catch(()=>null):null;const m=C&&await C.match(u);if(m)return m;const r=await fetch(u,o);if(!r.ok)throw new Error("media");if(C)C.put(u,r.clone()).catch(()=>{});return r}
const encPath=(i,small)=>i.g?"gimg/"+i.g:i.m?"media/"+i.m+(small?"t":"")+".enc":null;
/* תמונה של פריט. אם אין, כרטיס עם השם ולא ריבוע שבור */
function pic(i,w,eager){const box=el("span","pic");const no=()=>{box.textContent="";box.classList.add("no");box.append(i.v?ico("play"):ico("today"),el("span",null,title(i)))};
 const im=el("img");im.alt=title(i);im.decoding="async";const p=encPath(i,w<=420);
 if(p){box.append(im);encImg(p).then(x=>im.src=x.u).catch(no)}
 else if(i.t){im.crossOrigin="anonymous";im.referrerPolicy="no-referrer";if(!eager)im.loading="lazy";let n=0;im.onerror=()=>{if(n++<2)setTimeout(()=>im.src=thumb(i,w)+(i.r?"&":"?")+"x="+n,900*n);else no()};im.src=thumb(i,w);box.append(im)}
 else no();return box}

/* ---------- מה עלה: במכשיר מיד, ובענן כשיש רשת ---------- */
let PUB={};
const PUBLISHED=id=>!!PUB[id];
let syncing=null,cloudOk=ls("cloudok",0);
function loadPub(){PUB=ls("pub",{});const q=ls("q",null);
 if(!q)put("q",Object.entries(PUB).map(([id,t])=>[id,t,t])); // פעם ראשונה: מה שכבר סומן במכשיר עולה לגיבוי
}
function setUp(id,at){if(at)PUB[id]=at;else delete PUB[id];const ok=put("pub",PUB);const q=ls("q",[]).filter(x=>x[0]!==id);q.push([id,at||0,Date.now()]);put("q",q);clearTimeout(setUp.t);setUp.t=setTimeout(sync,1200);return ok}
async function sync(){
 if(syncing)return syncing;if(!TOKEN||TEST&&!self.SYNC_TEST)return false;
 syncing=(async()=>{const q=ls("q",[]);
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
   const r=await fetch((self.CLOUD_TEST||CLOUD)+"/s",{method:q.length?"POST":"GET",headers:{authorization:"Bearer "+TOKEN,...(q.length?{"content-type":"application/json"}:{})},body:q.length?JSON.stringify({ops:q}):undefined,signal:c.signal});clearTimeout(t);
   if(!r.ok)throw 0;const{marks}=await r.json();
   const sent=new Set(q.map(x=>x[0]+"|"+x[2])),left=ls("q",[]).filter(x=>!sent.has(x[0]+"|"+x[2]));put("q",left);
   const hold=new Set(left.map(x=>x[0]));let ch=false;
   marks.forEach(([id,at])=>{if(hold.has(id))return;if(at&&PUB[id]!==at){PUB[id]=at;ch=true}else if(!at&&PUB[id]){delete PUB[id];ch=true}});
   if(ch)put("pub",PUB);cloudOk=Date.now();put("cloudok",cloudOk);if(self.onSync)self.onSync(ch);return true
  }catch(e){if(self.onSync)self.onSync(false);return false}finally{syncing=null}})();return syncing}
addEventListener("online",()=>sync());

/* ---------- הודעה קטנה עם ביטול ---------- */
let tt;function toast(x,undo){let b=$("toast");if(!b){b=el("div");b.id="toast";b.setAttribute("role","status");document.body.append(b)}
 b.textContent="";b.append(el("span",null,x));if(undo)b.append(btn("ביטול","",()=>{b.className="";undo()}));
 requestAnimationFrame(()=>b.className="show");clearTimeout(tt);tt=setTimeout(()=>b.className="",undo?6000:2600)}
function copyNow(t){const a=el("textarea");a.value=t;a.readOnly=true;a.style.cssText="position:fixed;top:0;opacity:0;font-size:16px";document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand("copy")}catch(e){}a.remove();return ok}
async function copy(t){let ok=copyNow(t);if(!ok&&navigator.clipboard)ok=await navigator.clipboard.writeText(t).then(()=>true,()=>false);toast(ok?"הטקסט הועתק":"לא הצלחתי להעתיק. לחיצה ארוכה על הטקסט תעתיק")}
const cap=i=>i.cap||(i.c==="riddles"&&i.tip?"מה מסתתר בתמונה?\nרמז: "+i.tip:"");

/* סרטון מוצפן מהאתר, עם התקדמות. נשמר במכשיר כדי שלא יירד פעמיים */
async function encVid(n,size,prog){const u="media/"+n+".enc",C=self.caches?await caches.open("yair-media").catch(()=>null):null,h=C&&await C.match(u);let raw;
 if(h)raw=new Uint8Array(await h.arrayBuffer());
 else{const res=await fetch(u);if(!res.ok)throw 0;const tot=+res.headers.get("content-length")||size||1;
  if(prog&&res.body&&res.body.getReader){const rd=res.body.getReader(),parts=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;prog(Math.min(.99,got/tot))}raw=new Uint8Array(got);let o=0;for(const x of parts){raw.set(x,o);o+=x.length}}
  else raw=new Uint8Array(await res.arrayBuffer());
  if(C)C.put(u,new Response(raw.slice(),{headers:{"content-type":"application/octet-stream"}})).catch(()=>{})}
 return new Blob([await dec(raw)],{type:"video/mp4"})}
/* נגן אחד לכל המסכים. אם הדפדפן לא מנגן קובץ מהזיכרון, מורידים ושומעים בגלריה */
function player(box,file,full){const v=el("video");v.controls=true;v.playsInline=true;v.setAttribute("playsinline","");
 v.onerror=()=>{box.textContent="";const c=el("div","pic no");c.append(ico("play"),el("span",null,"הנגן לא נפתח כאן. אפשר להוריד ולשמוע בגלריה."),btn("להוריד את הסרטון","",()=>saveFile(full()||file)));box.append(c)};
 v.src=URL.createObjectURL(file);box.textContent="";box.append(v);v.play().catch(()=>{})}
/* עותק צפייה קטן: מוכן לניגון הרבה לפני הקובץ המלא */
const PV=new Map();
function preview(i){if(!i.pv)return null;if(!PV.has(i.id)){const o={b:null};PV.set(i.id,o);encVid(i.pv).then(b=>o.b=b).catch(()=>PV.delete(i.id))}return PV.get(i.id)}
/* ---------- הכנת הקובץ עצמו, כדי שלחיצה אחת תפתח את חלון השיתוף ---------- */
const FILES=new Map();
const canFile=f=>{try{return!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){return false}};
function prepare(i){
 let r=FILES.get(i.id);if(r&&!r.err)return r;
 r={file:null,err:false,p:0,subs:new Set()};FILES.set(i.id,r);const tell=()=>r.subs.forEach(f=>f());
 if(FILES.size>6){const k=[...FILES.keys()].find(k=>k!==i.id&&FILES.get(k).file);if(k)FILES.delete(k)}
 (async()=>{for(let n=0;n<3;n++)try{
   let b;const p=encPath(i);
   if(i.vm)b=await encVid(i.vm,i.s,x=>{if(x-r.p>.04){r.p=x;tell()}});
   else if(p&&!i.v)b=(await encImg(p)).b;
   else{const u=i.v?(self.CLOUD_TEST||CLOUD)+"/v/"+i.id:"https://lh3.googleusercontent.com/d/"+i.id+"=s0"+(i.r?"?r="+i.r:"");
    const C=self.caches?await caches.open("yair-media").catch(()=>null):null,ck=u+(i.r&&i.v?"?r="+i.r:"");const hit=C&&await C.match(ck);
    if(hit)b=await hit.blob();
    else{const res=await fetch(u,i.v?{headers:{authorization:"Bearer "+TOKEN}}:{referrerPolicy:"no-referrer"});if(!res.ok)throw 0;
     const ty=res.headers.get("content-type")||"",tot=+res.headers.get("content-length")||i.s;if(!/^(image|video)\//.test(ty))throw 0;
     if(res.body&&res.body.getReader){const rd=res.body.getReader(),parts=[];let got=0,last=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;r.p=Math.min(.99,got/tot);if(r.p-last>.04){last=r.p;tell()}}b=new Blob(parts,{type:ty})}else b=await res.blob();
     if(C&&b.size<25e6)C.put(ck,new Response(b,{headers:{"content-type":ty}})).catch(()=>{})}}
   const ty=b.type||(i.v?"video/mp4":"image/jpeg"),ext={"image/png":"png","video/quicktime":"mov"}[ty]||(i.v?"mp4":"jpg");
   r.file=new File([b],"yair-status."+ext,{type:ty});r.err=false;tell();return}catch(e){if(n<2)await new Promise(s=>setTimeout(s,1200*(n+1)))}
  r.err=true;tell()})();return r}
/* שומרים במכשיר רק את הקבצים של היום */
async function tidy(keep){try{const C=await caches.open("yair-media"),ok=new Set(keep),vk=new Set(ITEMS.filter(i=>i.vm&&!ok.has(i.id)).flatMap(i=>i.pv?[i.vm,i.pv]:[i.vm]));for(const q of await C.keys()){const m=q.url.match(/(?:\/v\/|\/d\/)([\w-]{20,})/),n=q.url.match(/media\/(\w+)\.enc/);if(m&&!ok.has(m[1])||n&&vk.has(n[1]))await C.delete(q)}}catch(e){}}
function saveFile(f){const a=el("a");a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}

/* כפתור ההעלאה. done(sure): sure=true כשחלון השיתוף הושלם */
function upBtn(i,done){
 const wrap=el("div","upw"),b=ibtn("up","","gold big"),t=b.lastChild,why=el("p","why");wrap.append(b,why);const r=prepare(i),big=i.s>25e6;
 const text=cap(i);
 const st=()=>{b.classList.remove("load");b.disabled=false;b.style.removeProperty("--p");
  if(r.file&&canFile(r.file)){t.textContent="להעלות לסטטוס";why.textContent=(text?"הטקסט יועתק לבד. ":"")+"ייפתח חלון שיתוף: וואטסאפ, ואז ״הסטטוס שלי״.";
   b.onclick=()=>{if(text)copyNow(text);b.disabled=true;self.sharing=true;navigator.share({files:[r.file]}).then(()=>done(true)).catch(e=>{if(e.name!=="AbortError"){saveFile(r.file);fall()}}).finally(()=>{b.disabled=false;setTimeout(()=>self.sharing=false,1500)})}}
  else if(r.file){t.textContent=i.v?"לשמור את הסרטון":"לשמור את התמונה";why.textContent="הדפדפן הזה לא משתף קבצים. שומרים, ומעלים מהגלריה בוואטסאפ.";b.onclick=()=>{if(text)copyNow(text);saveFile(r.file);fall()}}
  else if(r.err&&!navigator.onLine){t.textContent="אין קליטה כרגע";why.textContent="ברגע שתחזור הקליטה הכפתור ייפתח לבד.";b.disabled=true;addEventListener("online",()=>{b.isConnected&&wrap.replaceWith(upBtn(i,done))},{once:true})}
  else if(r.err){if(i.fx){t.textContent="לנסות שוב";why.textContent="הקובץ לא נטען. בודקים קליטה ומנסים שוב.";b.onclick=()=>{FILES.delete(i.id);wrap.replaceWith(upBtn(i,done))};return}
   const shared=i.t||i.g||i.m;t.textContent=shared?"להוריד את הקובץ":"לפתוח בדרייב";why.textContent=shared?"השיתוף הישיר לא הצליח הפעם. מורידים, ומעלים מהגלריה.":"הקובץ הזה פתוח רק דרך הדרייב שלך. שם: שיתוף, ואז וואטסאפ.";b.onclick=()=>{window.open(shared&&!i.g&&!i.m?dlink(i):drive(i),"_blank","noopener");fall()}}
  else{t.textContent=(i.v?"מכין את הסרטון":"מכין את התמונה")+(i.v&&r.p?" "+Math.round(r.p*100)+"%":"");b.classList.add("load");b.style.setProperty("--p",(r.p*100)+"%");b.disabled=true;why.textContent=big?"קובץ גדול, זה ייקח קצת זמן.":"עוד רגע אפשר ללחוץ."}};
 const fall=()=>{if(wrap.querySelector(".did"))return;const d=ibtn("check","העליתי","did",()=>done(true));wrap.append(d)};
 r.subs.add(st);st();return wrap}

/* ---------- ניווט תחתון, עדכון עצמי ---------- */
function nav(on){const n=el("nav","dock");n.setAttribute("aria-label","ניווט");[["index.html","today","היום"],["library.html","lib","הספרייה"],["growth.html","grow","צמיחה"]].forEach(([h,i,x])=>{const a=el("a",h===on?"on":"");a.href=h+(location.hash||"");a.append(ico(i),el("span",null,x));if(h===on)a.setAttribute("aria-current","page");n.append(a)});document.body.append(n)}
let touched=false;addEventListener("pointerdown",()=>touched=true,{once:true,capture:true});
if("serviceWorker"in navigator&&!/nosw/.test(location.hash)){const had=!!navigator.serviceWorker.controller;let need=false;
 navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||need)return;need=true;if(!touched)location.reload()});
 addEventListener("visibilitychange",()=>{if(document.hidden&&need&&!self.sharing)location.reload();if(!document.hidden)navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})})}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
function noKey(box,e){box.textContent="";const c=el("div","blank"),k=e&&e.message==="key"||e&&e.name==="OperationError";c.append(ico(k?"x":"hour"),el("h2",null,k?"צריך את הקישור המלא":"אין קליטה כרגע"),el("p",null,k?"פותחים את האפליקציה מהקישור שקיבלת, זה שמסתיים באותיות ארוכות. פעם אחת מספיקה.":"בפעם הראשונה צריך אינטרנט. אחרי זה האפליקציה נפתחת גם בלי."),k?el("span"):btn("לנסות שוב","gold",()=>location.reload()));box.append(c)}
