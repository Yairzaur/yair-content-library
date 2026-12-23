"use strict";
/* הספרייה: קטגוריות עם "כמה עוד לא עלה", חיפוש, וטעינה הדרגתית */
let cat="",q="",view="new",shown=0,LIST=[],io=null,INDEX=new Map(),sheetFor=null,keepY=0;
const root=$("app"),STEP=24;
const norm=s=>s.toLowerCase().replace(/[-_.,:"'׳״?!()]/g," ").replace(/ך/g,"כ").replace(/ם/g,"מ").replace(/ן/g,"נ").replace(/ף/g,"פ").replace(/ץ/g,"צ").replace(/\s+/g," ").trim();
const index=()=>{INDEX=new Map(ITEMS.map(i=>[i.id,norm([title(i),i.k||"",i.c==="riddles"?"":i.n,CATS[i.c]||"",i.c==="riddles"&&PUB[i.id]?i.a||"":""].join(" "))]))};
const inCat=c=>ITEMS.filter(i=>i.c===c);
function results(){const w=norm(q).split(" ").filter(Boolean);
 const l=ITEMS.filter(i=>CATS[i.c]&&(!cat||i.c===cat)&&(q&&!cat?true:(view==="new")!==!!PUB[i.id])&&w.every(x=>INDEX.get(i.id).includes(x)));
 return view==="up"&&!q?l.sort((a,b)=>PUB[b.id]-PUB[a.id]):l.sort((a,b)=>(PUB[a.id]?1:0)-(PUB[b.id]?1:0)||(b.p||0)-(a.p||0)||(a.x?1:0)-(b.x?1:0)||b.d.localeCompare(a.d))}
function shell(){root.textContent="";const s=el("div","srch"),f=el("label","fld"),i=el("input");i.type="search";i.placeholder="חיפוש: מילה, דובר, נושא";i.setAttribute("aria-label","חיפוש בספרייה");i.autocomplete="off";i.enterKeyHint="search";i.value=q;let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{q=i.value.trim();body()},140)};i.onkeydown=e=>{if(e.key==="Enter")i.blur()};f.append(ico("search"),i);s.append(f);root.append(s,el("div","",null));root.lastChild.id="body"}
function body(){const b=$("body");b.textContent="";if(io)io.disconnect();shown=0;
 if(!q&&!cat){b.append(el("h1","h1","הספרייה"),el("p","sub","כשמחפשים משהו מסוים."));const g=el("div","cats");
  Object.keys(CATS).forEach(c=>{const all=inCat(c);if(!all.length)return;const free=all.filter(i=>!PUB[i.id]),good=free.filter(i=>i.p&&!i.x).length,hasGood=all.some(i=>i.p);
   const x=btn("","ct",()=>go(c));x.append(el("b",null,CATS[c]),el("span",null,free.length?free.length+" עוד לא עלו":"הכול כבר עלה"));if(free.length<=10||hasGood&&good<=10)x.append(el("em",null,"עומד להיגמר"));g.append(x)});
  b.append(g);const up=Object.keys(PUB).filter(id=>BY.has(id)).length;if(up)b.append(btn("מה כבר עלה ("+up+")","quiet",()=>{cat="";view="up";q="";upAll()}));return}
 if(cat){const k=ibtn("x",CATS[cat],"back",()=>history.back());k.setAttribute("aria-label","סגירת "+CATS[cat]+" וחזרה לכל הנושאים");b.append(k);const s=el("div","seg"),free=inCat(cat).filter(i=>!PUB[i.id]).length,all=inCat(cat).length;[["new","עוד לא עלו · "+free],["up","עלו · "+(all-free)]].forEach(([v,x])=>{const y=btn(x,v===view?"on":"",()=>{view=v;body()});y.setAttribute("aria-pressed",v===view);s.append(y)});b.append(s)}
 LIST=results();if(q)b.append(el("p","sub",LIST.length?LIST.length===1?"תוצאה אחת":LIST.length+" תוצאות":""));grid(b)}
function upAll(){const b=$("body");b.textContent="";b.append(ibtn("x","מה כבר עלה","back",()=>{view="new";body()}));LIST=ITEMS.filter(i=>PUB[i.id]&&CATS[i.c]).sort((a,c)=>PUB[c.id]-PUB[a.id]);shown=0;grid(b)}
function grid(b){const g=el("div");g.id="grid";b.append(g);
 if(!LIST.length){const c=el("div","blank");c.append(ico(q?"search":"check"),el("h2",null,q?"לא מצאתי":view==="up"?"עוד לא סומן כלום":"הכול כבר עלה"),el("p",null,q?"אפשר לנסות מילה אחת קצרה, למשל ״פחד״ או ״קובי״.":""));b.append(c);return}
 const m=el("div");m.id="more";b.append(m);more();io=new IntersectionObserver(e=>{if(e[0].isIntersecting)more()},{rootMargin:"900px"});io.observe(m)}
function more(){const g=$("grid");if(!g||shown>=LIST.length)return;const f=document.createDocumentFragment();LIST.slice(shown,shown+STEP).forEach(i=>f.append(tile(i)));g.append(f);shown+=STEP;if(shown>=LIST.length&&io)io.disconnect()}
function tile(i){const up=PUB[i.id],b=btn("","gi"+(up?" up":""),()=>open_(i));b.dataset.id=i.id;b.setAttribute("aria-label",title(i)+(up?", כבר עלה":""));b.append(pic(i,300));if(up||i.v){const s=ico(up?"check":"play");s.classList.add("ic");b.append(s)}return b}
function go(c){cat=c;view="new";q="";const i=root.querySelector("input");i.value="";history.pushState({c},"",location.href);body();scrollTo(0,0)}
function open_(i){keepY=scrollY;history.pushState({c:cat,s:i.id},"",location.href);sheet(i)}
function sheet(i){sheetFor=i.id;let o=document.querySelector(".sheet");if(o)o.remove();
 const s=el("div","sheet"),w=el("div");s.setAttribute("role","dialog");s.setAttribute("aria-label",title(i));const up=PUB[i.id];
 w.append(ibtn("x","חזרה לספרייה","back",()=>history.back()));const c=el("section","hero"),b=el("div","hbody"),shot=el("div","shot");shot.append(pic(i,800,true));
 if(i.v&&(i.t||i.c==="regular")){const p=btn("","pl",()=>{const r=FILES.get(i.id);if(!r||!r.file){toast(r&&r.err?"אי אפשר לנגן כאן. אפשר לפתוח בדרייב":"עוד רגע הסרטון מוכן לצפייה");return}const v=el("video");v.controls=true;v.playsInline=true;v.setAttribute("playsinline","");v.src=URL.createObjectURL(r.file);shot.textContent="";shot.append(v);v.play().catch(()=>{})});p.setAttribute("aria-label","לנגן את הסרטון");p.append(ico("play"));shot.append(p)}
 b.append(el("h1",null,title(i)));if(i.k)b.append(el("p","who",i.k));if(i.x){const w=el("p","warn");for(const s of i.x.split(/(\d[\d-]{8,}\d)/)){const n=el(/^\d/.test(s)?"bdi":"span",null,s);if(/^\d/.test(s))n.style.whiteSpace="nowrap";w.append(n)}b.append(w)}
 const mark=()=>{const old=PUB[i.id];setUp(i.id,Date.now());toast("עלה. נזכור את זה",()=>{setUp(i.id,old||0);refresh(i.id)});refresh(i.id);history.back()};
 if(up){const d=new Date(up);b.append(el("p","sub","עלה ב-"+d.getDate()+"."+(d.getMonth()+1)))}
 // קובץ שלא פתוח בקישור (בלי תמונה ממוזערת ובלי עותק מוצפן) נפתח רק בדרייב. קובץ ענק מכינים רק כשלוחצים.
 if(!i.t&&!i.m)b.append(plain(i,"לפתוח בדרייב",drive(i),"הקובץ פתוח רק דרך הדרייב שלך. שם: שיתוף, ואז וואטסאפ.",mark));
 else if(i.s>25e6)b.append(plain(i,"להוריד את הסרטון",dlink(i),"הקובץ גדול ("+Math.round(i.s/1e6)+" מגה), אז מורידים ומעלים מהגלריה.",mark));
 else b.append(upBtn(i,mark));
 const t=cap(i);if(t){const x=el("div","cap"),h=el("div","caph");h.append(el("b",null,"הטקסט לסטטוס"),ibtn("copy","להעתיק","mini",()=>copy(t)));x.append(h,el("p",null,t));b.append(x)}
 const r=el("div","two");r.append(up?ibtn("later","עוד לא עלה","",()=>{setUp(i.id,0);toast("הוחזר לרשימה",()=>{setUp(i.id,up);refresh(i.id)});refresh(i.id);history.back()}):ibtn("check","כבר עלה","",mark));b.append(r);
 if(i.a){const a=btn("מה התשובה?","quiet",()=>a.textContent="התשובה: "+i.a);b.append(a)}
 if((i.t||i.m)&&!i.fx){const l=el("a","lnk","לפתוח בדרייב");l.href=drive(i);l.target="_blank";l.rel="noopener";b.append(l)}
 c.append(shot,b);w.append(c);s.append(w);document.body.append(s);document.body.style.overflow="hidden"}
function plain(i,x,h,why,mark){const w=el("div","upw"),b=ibtn(i.v?"play":"up",x,"gold big",()=>window.open(h,"_blank","noopener"));w.append(b,el("p","why",why));return w}
function close_(){const o=document.querySelector(".sheet");if(o)o.remove();sheetFor=null;document.body.style.overflow="";scrollTo(0,keepY)}
function refresh(id){document.querySelectorAll('.gi[data-id="'+id+'"]').forEach(t=>t.replaceWith(tile(BY.get(id))));const s=root.querySelectorAll(".seg button");if(s.length){const free=inCat(cat).filter(i=>!PUB[i.id]).length;s[0].textContent="עוד לא עלו · "+free;s[1].textContent="עלו · "+(inCat(cat).length-free)}}
addEventListener("popstate",e=>{const s=e.state||{};if(sheetFor&&!s.s){close_();if((s.c||"")===cat)return}if((s.c||"")!==cat){cat=s.c||"";view="new";q="";const i=root.querySelector("input");if(i)i.value="";body();scrollTo(0,0)}else if(s.s&&BY.has(s.s))sheet(BY.get(s.s))});
self.onSync=ch=>{if(ch&&!sheetFor&&scrollY<200&&!q)body()};
async function boot(){try{history.replaceState({},"",location.href);await openKey();loadPub();setItems(await loadEnc("data.enc",d=>{setItems(d);index();if(!touched)body()}));index();shell();body();sync()}catch(e){noKey(root,e)}}
nav("library.html");boot();
