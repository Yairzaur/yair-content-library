"use strict";
/* היום שלך: ערכה מוכנה, דבר אחד גדול במסך */
let K=null,FOCUS=null,XTRA=false,lastDate="";
const root=$("app");
const get=id=>BY.get(id);

/* ---------- בניית הערכה ---------- */
// שעות מוצעות. יום רגיל 4, שני ורביעי 5, ערב שבת 3 (הכול לפני הדלקת נרות), שבת רק מוצאי שבת.
function slots(s){
 const dow=new Date(s+"T12:00:00").getDay(),h=holy(s),h2=holy(plus(s,1));
 if(h){if(h2)return[];const e=Math.ceil((ends(s)+15)/10)*10;return[["motivation",e],["daily",e+90]]}
 if(h2){const b=[["motivation",510],["daily",620],["riddles",720]],l=ITEMS.filter(i=>i.c==="sale"&&i.d===s&&!i.w);if(l.length){b.splice(1,l.length,...l.map(i=>["sale",+i.at.slice(0,2)*60+ +i.at.slice(3),i.id]))}return b}
 const b=[["motivation",510],["daily",720],["riddles",900],["regular",1110]];
 if(dow===1||dow===3)b.push(["gilui",1260]);
 const sale=ITEMS.filter(i=>i.c==="sale"&&i.d===s&&!i.w);
 if(sale.length){while(b.length+sale.length>5)b.pop();
  sale.forEach(i=>b.push(["sale",+i.at.slice(0,2)*60+ +i.at.slice(3),i.id]));b.sort((x,y)=>x[1]-y[1])}
 return b}
const H=()=>ls("hist",{});
// מי דיבר לאחרונה: מה שהוצע ומה שעלה בפועל
function voices(s,n){const v=new Set(),from=plus(s,-n),h=H();
 Object.entries(h).forEach(([d,ids])=>{if(d>=from&&d<s)ids.forEach(x=>{const i=get(x);if(i&&i.k)v.add(i.k)})});
 const t=new Date(from+"T00:00:00").getTime();for(const[id,at]of Object.entries(PUB))if(at>=t){const i=get(id);if(i&&i.k)v.add(i.k)}return v}
function choose(c,s,not){
 const h=H(),recent=new Set(Object.entries(h).filter(([d])=>d>=plus(s,-4)&&d!==s).flatMap(x=>x[1])),v5=voices(s,5),v1=voices(s,1);
 const kitK=new Set([...not].map(x=>(get(x)||{}).k).filter(Boolean));
 const all=ITEMS.filter(i=>i.c===c&&i.p&&!i.x&&!PUB[i.id]&&!not.has(i.id)&&!kitK.has(i.k));
 const lvl=[i=>!recent.has(i.id)&&!v5.has(i.k),i=>!recent.has(i.id)&&!v1.has(i.k),i=>!v1.has(i.k)];
 for(const f of lvl){const l=all.filter(f);if(l.length)return l[Math.floor(Math.pow(Math.random(),2.2)*l.length)]}return null}
function build(s){const L=[],used=new Set();
 slots(s).forEach(([c,at,id])=>{let i=id?get(id):choose(c,s,used);
  if(!i&&!id)for(const o of["motivation","regular","riddles","daily"]){i=choose(o,s,used);if(i)break}
  if(i){used.add(i.id);L.push({id:i.id,c:i.c,at})}});
 return{date:s,list:L,seen:[]}}
function remember(){const h=H();h[K.date]=K.list.map(x=>x.id);const lim=plus(K.date,-21);Object.keys(h).forEach(d=>{if(d<lim)delete h[d]});put("hist",h);put("kit",K)}
function ensure(){const s=iso(now());
 if(!K)K=ls("kit",null);
 if(!K||K.date!==s){K=build(s);FOCUS=null;XTRA=false;remember()}
 const n=K.list.length;K.list=K.list.filter(x=>get(x.id));
 // סטטוס מכירה שנפתח באמצע היום (למשל אחרי שהסרטון צולם) נכנס לבד
 ITEMS.filter(i=>i.c==="sale"&&i.d===s&&!i.w&&!K.list.some(x=>x.id===i.id)&&!(K.no||[]).includes(i.id)).forEach(i=>K.list.push({id:i.id,c:"sale",at:+i.at.slice(0,2)*60+ +i.at.slice(3)}));
 if(K.list.length!==n){K.list.sort((a,b)=>a.at-b.at);remember()}}

/* ---------- שעות שזזות עם היום. מה שלא הספקנו לא הופך לאדום, הוא פשוט הבא בתור ---------- */
function plan(){
 const t=mins(now()),s=K.date;const eve=!holy(s)&&holy(plus(s,1))?lights(s)-20:1410;
 const done=K.list.filter(x=>PUB[x.id]).sort((a,b)=>PUB[a.id]-PUB[b.id]);let prev=-1e4;const todo=[],rest=[];
 const due=x=>x.c==="sale"&&x.at<=t?0:1;
 K.list.filter(x=>!PUB[x.id]).sort((a,b)=>due(a)-due(b)||a.at-b.at).forEach(x=>{let a=x.at,nowish=false;if(a<=t){a=t;nowish=true}if(a<prev+50){a=Math.ceil((prev+60)/10)*10;nowish=false}
  if(a>eve&&todo.length){rest.push(x);return}prev=a;todo.push({...x,a,nowish})});
 return{t,done,todo,rest}}
const wait=m=>m<60?"בעוד "+m+" דקות":m<90?"בעוד שעה":m<150?"בעוד שעתיים":"בעוד "+Math.round(m/60)+" שעות";

/* ---------- פעולות ---------- */
function up(i,sure){
 const old=PUB[i.id];if(!setUp(i.id,Date.now()))toast("הדפדפן לא שומר את הסימון. כדאי לפתוח מהאייקון במסך הבית");
 FOCUS=null;const n=K.list.filter(x=>PUB[x.id]).length;
 celebrate(()=>{draw();toast(n>=K.list.length?"הכול באוויר":"עלה. נזכור את זה",()=>{setUp(i.id,old||0);FOCUS=i.id;draw()})})}
function celebrate(f){const h=root.querySelector(".hero");if(!h){f();return}const c=el("div","won");c.append(ico("check"));h.append(c);try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}setTimeout(f,matchMedia("(prefers-reduced-motion: reduce)").matches?380:620)}
function swap(i){const at=K.list.findIndex(x=>x.id===i.id),old=JSON.stringify(K);if(at<0)return;
 const not=new Set([...K.list.map(x=>x.id),...(K.seen||[])]);let n=choose(i.c,K.date,not);
 if(!n){K.seen=[];n=choose(i.c,K.date,new Set(K.list.map(x=>x.id)))}
 if(!n){toast("אין כרגע חלופה בקטגוריה הזו");return}
 K.seen=[...(K.seen||[]),i.id];K.list[at]={...K.list[at],id:n.id};FOCUS=n.id;remember();draw("in");toast("הוחלף",()=>{K=JSON.parse(old);FOCUS=i.id;remember();draw()})}
function later(i){const old=JSON.stringify(K),p=plan(),at=K.list.findIndex(x=>x.id===i.id),x=K.list[at];
 const last=p.todo.length<2,sale=x.c==="sale";K.list.splice(at,1);
 if(last&&sale){K.list.push(x);toast("זה האחרון להיום, והוא יחכה כאן");return}
 if(last){K.no=[...(K.no||[]),i.id]}
 else{const end=Math.max(...p.todo.map(y=>y.a));x.at=Math.max(end+30,p.t+60);
  if(sale){x.at=Math.min(x.at,1400);K.list.push(x);K.list.sort((a,b)=>a.at-b.at)}else if(x.at>1410||holy(plus(K.date,1))&&!holy(K.date)&&x.at>lights(K.date)-20)K.no=[...(K.no||[]),i.id];else{K.list.push(x);K.list.sort((a,b)=>a.at-b.at)}}
 const stays=K.list.some(y=>y.id===i.id);FOCUS=null;remember();draw("in");
 toast(stays?"עבר ל-"+hm(x.at):"ירד מהיום. יחזור לבד ביום אחר",()=>{K=JSON.parse(old);FOCUS=i.id;remember();draw()})}
function another(){const c=["motivation","regular","riddles"][Math.floor(Math.random()*3)],i=choose(c,K.date,new Set(K.list.map(x=>x.id)))||choose("motivation",K.date,new Set(K.list.map(x=>x.id)));if(!i){toast("אין עוד מאושרים כרגע");return}K.list.push({id:i.id,c:i.c,at:mins(now())});remember();draw("in")}

/* ---------- ציור ---------- */
function media(i){const m=el("div","shot"),bg=pic(i,800,true);m.append(bg);
 if(i.v){preview(i);const p=btn("","pl",()=>{const s=preview(i),r=s&&s.b?{file:s.b}:FILES.get(i.id);if(!r||!r.file){toast("עוד רגע הסרטון מוכן לצפייה");return}player(m,r.file,()=>(FILES.get(i.id)||{}).file)});p.setAttribute("aria-label","לנגן את הסרטון");p.append(ico("play"));m.append(p)}
 else{m.onclick=()=>zoom(i)}return m}
function zoom(i){const z=el("div","zoom");z.setAttribute("role","dialog");z.append(pic(i,1200,true));const c=btn("","xx",()=>z.remove());c.setAttribute("aria-label","סגירה");c.append(ico("x"));z.append(c);z.onclick=()=>z.remove();document.body.append(z)}
function capBox(i){const t=cap(i);if(!t)return null;const c=el("div","cap"),h=el("div","caph");h.append(el("b",null,"הטקסט לסטטוס"),ibtn("copy","להעתיק","mini",()=>copy(t)));c.append(h,el("p",null,t));return c}
function hero(x,anim){const i=get(x.id),c=el("section","hero"+(i.c==="sale"?" sale":"")+(anim?" in":""));
 const top=el("div","htop");const w=x.nowish?"עכשיו":hm(x.a);top.append(el("b","clock",w),el("span","kind",i.c==="sale"?(i.gift?"תוכן במתנה":"מכירה · "+(i.lab||"מחזור ינואר")):CATS[i.c]));
 if(!x.nowish)top.append(el("small",null,wait(x.a-mins(now()))+", אפשר גם עכשיו"));
 const b=el("div","hbody"),hh=el("h1",i.c==="motivation"||i.c==="sale"?"vh":"",title(i));b.append(hh);if(i.k)b.append(el("p","who",i.k));
 if(i.nt)b.append(el("p","nt",i.nt));b.append(upBtn(i,s=>up(i,s)));
 const r=el("div","two tri");r.append(ibtn("check","כבר עלה","",()=>up(i,true)));if(i.c!=="sale")r.append(ibtn("swap","תחליף לי","",()=>swap(i)));r.append(ibtn("later","לא עכשיו","",()=>later(i)));b.append(r);
 const more=el("div","below"),cb=capBox(i);if(cb)more.append(cb);
 if(i.a){const a=btn("מה התשובה?","quiet",()=>{a.textContent="התשובה: "+i.a});more.append(a)}
 const f=el("div","fold");f.append(top,media(i),b);c.append(f);if(more.firstChild)c.append(more);return c}
function row(x,st){const i=get(x.id),b=btn("","rw "+(st||""),()=>{if(st==="ok"){const o=PUB[i.id];setUp(i.id,0);FOCUS=i.id;draw();toast("הוחזר לרשימה",()=>{setUp(i.id,o);FOCUS=null;draw()})}else if(!st){FOCUS=i.id;draw("in");scrollTo({top:0,behavior:"smooth"})}});
 const t=el("span","rt");t.append(el("b",null,title(i)),el("small",null,(i.c==="sale"&&!i.gift?"מכירה · ":"")+(st==="ok"?"עלה ב-"+hm(mins(new Date(PUB[i.id]))):i.lab||CATS[i.c]||"מחזור ינואר")));
 const time=st==="ok"?ico("check"):el("span","tm",x.nowish?"עכשיו":hm(x.a!=null?x.a:x.at));b.append(time,pic(i,160),t);if(st==="ok")b.setAttribute("aria-label",title(i)+", עלה. לחיצה מחזירה לרשימה");return b}
function head(p,quiet){const h=el("header","top"),d=now(),t=el("div");t.append(el("p","day",d.toLocaleDateString("he-IL",{weekday:"long",day:"numeric",month:"long"}).replace("יום ","")));
 const n=p.done.length,all=n+p.todo.length;if(all&&!quiet){const dots=el("div","dots");dots.setAttribute("aria-hidden","true");for(let j=0;j<all;j++)dots.append(el("i",j<n?"f":""));const q=el("div","cnt");q.append(el("span",null,n+" מתוך "+all+" עלו"),dots);h.append(t,q)}else h.append(t);return h}
function saleWait(){const s=K.date,l=ITEMS.filter(i=>i.c==="sale"&&i.w&&i.d>=s&&i.d<=plus(s,2)).sort((a,b)=>a.d.localeCompare(b.d))[0];if(!l)return null;
 const c=el("section","note");c.append(ico("hour"));const t=el("div");t.append(el("b",null,(l.d===s?"היום":l.d===plus(s,1)?"מחר":"ביום "+new Date(l.d+"T12:00:00").toLocaleDateString("he-IL",{weekday:"long"}).replace("יום ",""))+": ״"+l.h+"״"),el("p",null,l.w+" כשזה מוכן, הסטטוס נכנס לכאן לבד."));t.prepend(el("span","soon","בהכנה"));
 if(l.cap){const d=el("details");d.append(el("summary",null,"לראות את הטקסט"),el("p","pre",l.cap));t.append(d)}c.append(t);return c}
function tomorrow(){const s=plus(K.date,1);if(holy(s)&&holy(plus(s,1)))return"";const sl=slots(s);if(!sl.length)return"";return(holy(s)?"ב"+HOLY(holy(s))[1]:"מחר")+" הראשון ב-"+hm(sl[0][1])}
function draw(anim){ensure();const p=plan();root.textContent="";const s=K.date,h=holy(s);
 const resting=h&&(p.t<ends(s)||holy(plus(s,1))),eveIn=!h&&holy(plus(s,1))&&p.t>=lights(s);root.append(head(p,resting||eveIn));
 if(resting||eveIn){const c=el("section","blank rest"),w=h||holy(plus(s,1)),last=eveIn?plus(s,1):s;c.append(ico("today"),el("h1",null,HOLY(w)[0]),el("p",null,"לא מעלים כלום."+(resting&&p.todo.length?" הכול כבר מוכן ל"+HOLY(w)[1]+", הראשון ב-"+hm(p.todo[0].at)+".":" נתראה אחרי ש"+HOLY(w)[2]+"."))) ;root.append(c);
  if(resting&&p.todo.length){const l=el("section","list");l.append(el("h2",null,"מוכן ל"+HOLY(w)[1]));p.todo.forEach(x=>{const r=row({...x,a:x.at,nowish:false},"idle");l.append(r)});root.append(l)}
  return}
 let cur=p.todo.find(x=>x.id===FOCUS)||p.todo[0];
 if(cur){root.append(hero(cur,anim));const nx=p.todo.find(x=>x!==cur);if(nx)setTimeout(()=>prepare(get(nx.id)),2500);
  const others=p.todo.filter(x=>x!==cur);
  const sw=saleWait();if(others.length||p.done.length){const l=el("section","list");if(others.length)l.append(el("h2",null,"אחר כך"));others.forEach(x=>l.append(row(x)));if(p.done.length)l.append(el("h2",null,"כבר באוויר"));p.done.forEach(x=>l.append(row(x,"ok")));root.append(l)}if(sw)root.append(sw)}
 else{const c=el("section","blank fin"),n=p.done.length;c.append(ico("today"),el("h1",null,n?"זהו להיום":"היום פנוי"),el("p",null,(n===1?"סטטוס אחד באוויר. ":n?n+" סטטוסים באוויר. ":"")+tomorrow()));c.append(btn("עוד אחד בכל זאת","",another));root.append(c);
  if(p.done.length){const l=el("section","list");l.append(el("h2",null,"כבר באוויר"));p.done.forEach(x=>l.append(row(x,"ok")));root.append(l)}const sw=saleWait();if(sw)root.append(sw)}
 low();backup();lastDate=K.date}
function low(){const l=[["motivation","משפטים"],["daily","סרטוני מוטיבציה"],["regular","אנשים רגילים"],["riddles","חידות"]].map(([c,x])=>[x,ITEMS.filter(i=>i.c===c&&i.p&&!i.x&&!PUB[i.id]).length]).filter(x=>x[1]<=10);
 if(!l.length)return;const c=el("section","note");c.append(ico("hour"));const t=el("div");t.append(el("b",null,"עומד להיגמר"),el("p",null,l.map(([x,n])=>n?x+": נשארו "+n:x+": נגמרו").join(" · ")));c.append(t);root.append(c)}
function backup(){const f=el("footer","ft"),q=ls("q",[]).length,x=cloudOk&&!q?"מה שעלה שמור גם בגיבוי":cloudOk?"יש סימון שמחכה לקליטה. הוא יישמר לבד":"הסימונים שמורים בטלפון";f.append(el("span",null,x));f.id="ft";const o=$("ft");o?o.replaceWith(f):root.append(f)}
self.onSync=ch=>{if(ch&&!document.querySelector("video,.zoom,.won"))draw();else if($("ft"))backup()};

async function boot(){
 try{await openKey();loadPub();
  setItems(await loadEnc("data.enc",d=>{setItems(d);if(!touched)draw()}));
  // סימונים מהגיבוי לפני בניית יום חדש, כדי שמה שכבר עלה לא יחזור
  const fresh=ls("kit",null);if(!fresh||fresh.date!==iso(now()))await Promise.race([sync(),new Promise(r=>setTimeout(r,1500))]);else sync();
  draw();tidy([...K.list.map(x=>x.id)]);
  addEventListener("visibilitychange",()=>{if(!document.hidden&&K){sync();if(iso(now())!==lastDate)draw();else if(!document.querySelector("video,.zoom,.load,.did"))draw()}});
  setInterval(()=>{if(!document.hidden&&K&&!document.querySelector("video,.zoom,.load,.did,.won,#toast.show")&&(iso(now())!==lastDate||mins(now())%15===0))draw()},6e4);
 }catch(e){noKey(root,e)}}
nav("index.html");boot();
