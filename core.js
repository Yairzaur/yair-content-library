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

/* ---------- זמן, שבת וחג (ירושלים) ---------- */
const TEST=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?(location.hash.match(/now=([\dT:-]+)/)||[])[1]:null; // בדיקות מקומיות בלבד
const T0=Date.now();const now=()=>TEST?new Date(new Date(TEST).getTime()+Date.now()-T0):new Date();
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const plus=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return iso(d)};
const mins=d=>d.getHours()*60+d.getMinutes();
const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
function sunset(s){ // דקות מחצות, שעון המכשיר
 const d=new Date(s+"T12:00:00"),n=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5),r=Math.PI/180,g=2*Math.PI/365*(n-1+.5);
 const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
 const dc=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const ha=Math.acos(Math.cos(90.833*r)/(Math.cos(31.78*r)*Math.cos(dc))-Math.tan(31.78*r)*Math.tan(dc))/r;
 return Math.round(720-4*(35.22-ha)-eq-d.getTimezoneOffset())}
function holy(s){const d=new Date(s+"T12:00:00");if(d.getDay()===6)return"שבת";
 try{const p=new Intl.DateTimeFormat("en-u-ca-hebrew",{day:"numeric",month:"long"}).formatToParts(d),day=+p.find(x=>x.type==="day").value,m=p.find(x=>x.type==="month").value;
  if({Tishri:[1,2,10,15,22],Nisan:[15,21],Sivan:[6]}[m]?.includes(day))return"חג"}catch(e){}return""}
const lights=s=>sunset(s)-40,ends=s=>sunset(s)+45;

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

/* ---------- הכנת הקובץ עצמו, כדי שלחיצה אחת תפתח את חלון השיתוף ---------- */
const FILES=new Map();
const canFile=f=>{try{return!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){return false}};
function prepare(i){
 let r=FILES.get(i.id);if(r&&!r.err)return r;
 r={file:null,err:false,p:0,subs:new Set()};FILES.set(i.id,r);const tell=()=>r.subs.forEach(f=>f());
 if(FILES.size>6){const k=[...FILES.keys()].find(k=>k!==i.id&&FILES.get(k).file);if(k)FILES.delete(k)}
 (async()=>{for(let n=0;n<3;n++)try{
   let b;const p=encPath(i);
   if(p)b=(await encImg(p)).b;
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
async function tidy(keep){try{const C=await caches.open("yair-media"),ok=new Set(keep);for(const q of await C.keys()){const m=q.url.match(/(?:\/v\/|\/d\/)([\w-]{20,})/);if(m&&!ok.has(m[1]))await C.delete(q)}}catch(e){}}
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
  else if(r.err){const shared=i.t||i.g||i.m;t.textContent=shared?"להוריד את הקובץ":"לפתוח בדרייב";why.textContent=shared?"השיתוף הישיר לא הצליח הפעם. מורידים, ומעלים מהגלריה.":"הקובץ הזה פתוח רק דרך הדרייב שלך. שם: שיתוף, ואז וואטסאפ.";b.onclick=()=>{window.open(shared&&!i.g&&!i.m?dlink(i):drive(i),"_blank","noopener");fall()}}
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
