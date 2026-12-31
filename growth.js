"use strict";
/* צמיחה: מהלך אחד לשבוע. כל השאר מאחורי לחיצה. */
const ST={idea:"רעיון",building:"בבנייה",live:"חי"},KIND={email:"מייל",status:"סטטוס",message:"וואטסאפ",script:"תסריט",objection:"התנגדות",page:"דף"},OT={bump:"תוספת בדף התשלום",post:"הצעה אחרי הרכישה",low:"הצעה קטנה",sub:"מנוי"};
let G=null,page="",pf="all",ff="all";const root=$("app");
const gimg=async n=>(await encImg("gimg/"+n)).b;
const link=(x,href,c)=>{const a=el("a","btn "+(c||""),x);a.href=href;a.target="_blank";a.rel="noopener";return a};
const dd=s=>{const[y,m,d]=s.split("-");return +d+"."+ +m};
const days=s=>Math.round((new Date(s+"T00:00:00")-new Date(now().toDateString()))/864e5);
const money=n=>typeof n==="number"?n.toLocaleString("he-IL")+" ₪":(n||"—");
/* ---------- המהלך של השבוע ---------- */
const mk=(w,s)=>w+"_"+s;                       // אותם סימונים שכבר שמורים אצלו
/* בימי המחזור מוצג רק המהלך של המחזור. id קבוע, כדי שסימונים ישנים לא יידבקו למהלך חדש */
function moves(){const s=iso(now()),p=(G.moves||[]).filter(x=>x.from<=s&&s<=x.to);return p.length?p:G.week||[]}
function move(){const d=ls("gw",{}),W=moves(),sk=ls("gwskip",{}),wk=iso(now()).slice(0,7)+Math.floor(now().getDate()/7);
 const open=W.map((w,n)=>{const i=w.id||n;return{w,i,left:(w.steps||[]).filter((s,j)=>!d[mk(i,j)]).length}}).filter(x=>x.left);return open.find(x=>sk[x.i]!==wk)||open[0]||null}
function moveCard(){const W=moves(),m=move(),c=el("section","hero mv");
 if(!m){if(!W.length)return null;const f=el("section","blank fin");f.append(ico("today"),el("h1",null,"המהלך נסגר"),el("p",null,"כל הצעדים בוצעו. מהלך חדש יופיע כאן."));return f}
 const d=ls("gw",{}),S=m.w.steps||[],n=S.findIndex((s,j)=>!d[mk(m.i,j)]),b=el("div","hbody");
 b.append(el("p","kick","המהלך של השבוע"),el("h1",null,m.w.title));if(m.w.why)b.append(el("p","sub",m.w.why));
 const nx=el("div","nxt");nx.append(el("small",null,"הצעד הבא"+(S.length>1?" · "+(n+1)+" מתוך "+S.length:"")),el("b",null,S[n]));const hint=(m.w.hints||{})[n],lk=(m.w.links||{})[n]||[];if(hint)nx.append(el("small",null,hint));b.append(nx);
 // הכלל: אם צריך לפתוח משהו בשביל הצעד, הכפתור נמצא כאן
 if(lk.length){const g=el("div","go"+(lk.length>1?" g2":""));lk.forEach(x=>{if(x.u[0]==="#"){g.append(btn(x.t,"",()=>open_(x.u.slice(1))));return}const own=!/^https:/.test(x.u),a=el("a","",x.t);a.href=own?x.u+(location.hash||""):x.u;if(!own){a.target="_blank";a.rel="noopener"}g.append(a)});b.append(g)}
 b.append(ibtn("check","בוצע","gold big",()=>{const o=ls("gw",{});o[mk(m.i,n)]=1;put("gw",o);const go=()=>{redraw();toast(n+1<S.length?"יופי. הצעד הבא מחכה":"המהלך הזה נסגר",()=>{const x=ls("gw",{});delete x[mk(m.i,n)];put("gw",x);redraw()})};const h=root.querySelector(".mv"),w=el("div","won");w.append(ico("check"));h.append(w);setTimeout(go,520)}));
 const r=el("div","two");r.append(ibtn("copy","להעתיק את הצעדים","",()=>copy(m.w.title+"\n"+S.map((s,i)=>(i+1)+". "+s).join("\n"))));
 const others=W.some((w,n)=>{const i=w.id||n;return i!==m.i&&(w.steps||[]).some((s,j)=>!d[mk(i,j)])});if(others)r.append(ibtn("later","לא השבוע","",()=>{const o=ls("gwskip",{}),old={...o};o[m.i]=iso(now()).slice(0,7)+Math.floor(now().getDate()/7);put("gwskip",o);redraw();toast("יחזור בשבוע הבא",()=>{put("gwskip",old);redraw()})}));b.append(r);
 if(n>0){const x=el("p","sub","כבר עשית: "+S.filter((s,j)=>d[mk(m.i,j)]).join(" · "));b.append(x)}
 c.append(b);return c}
function cycleCard(){const P=(G.funnel||{}).phases||[],x=P.find(p=>days(p.to)>=0);if(!x)return null;const a=days(x.from),c=el("section","note cyc");c.append(ico("grow"));const t=el("div");
 t.append(el("b",null,"מחזור ינואר: "+(a>0?x.name+" "+(a===1?"מחר":a===2?"בעוד יומיים":"בעוד "+a+" ימים")+" ("+dd(x.from)+")":x.name+" עכשיו, עד "+dd(x.to))),el("p",null,"הסטטוסים של המחזור נכנסים לבד ל״היום״, ביום הנכון."));c.append(t);return c}
function open_(k){page=k;history.pushState({p:k},"",location.href);redraw();scrollTo(0,0)}
function ans(b){b.append(el("p","sub","לוחצים על מה שהוא כתב, מעתיקים ושולחים. כל תשובה נגמרת בשאלה אחת, כדי שהשיחה תמשיך."));(G.answers||[]).forEach(a=>acc(b,a.t,"",b=>{const c=el("div","card");c.append(el("div","pre open",a.x),btn("להעתיק","copy wide",()=>copy(a.x)));b.append(c)}))}
const PAGES=[["ans","תשובות למי שכותב ״מחזור״","14 תשובות מוכנות, לשבוע הפתיחה",b=>ans(b)],["funnel","חומרים למחזור","מיילים, וואטסאפ, תמונות ולוח ימים",b=>funnel(b)],["prod","מוצרים והצעות","מה אפשר למכור, וצעד ראשון לכל אחד",b=>{prod(b);offers(b)}],["part","שותפים","הודעות לחברים, הסכם והחלטות",b=>part(b)],["mil","התוכנית למיליון","מחשבון ומסמכים. ההנחות שלנו, לא תוצאות",b=>mil(b)]];
function mil(b){if((G.million||{}).rich)milRich(b,G.million);else b.append(el("div","empty","התוכנית עוד לא כאן"))}
function redraw(){const y=scrollY;root.textContent="";
 if(page){const p=PAGES.find(x=>x[0]===page);root.append(ibtn("x","חזרה","back",()=>history.back()),el("h1","h1",p[1]));const b=el("div","leg");root.append(b);p[3](b);scrollTo(0,y);return}
 const m=moveCard();if(m)root.append(m);const c=cycleCard();if(c)root.append(c);
 const l=el("section","list");l.append(el("h2",null,"כשצריך"));PAGES.forEach(([k,t,s])=>{const r=btn("","rw big2",()=>open_(k)),x=el("span","rt");x.append(el("b",null,t),el("small",null,s));r.append(x);l.append(r)});root.append(l)}
addEventListener("popstate",e=>{page=(e.state||{}).p||"";redraw();scrollTo(0,0)});
async function boot(){try{history.replaceState({},"",location.href);await openKey();G=await loadEnc("growth.enc",d=>{G=d;if(!touched)redraw()});redraw()}catch(e){noKey(root,e)}}

/* כל קבוצה ארוכה נסגרת לשורה אחת. מה שנפתח נשאר פתוח גם אחרי רענון המסך */
const OPEN=new Set();
function acc(b,t,sub,fill){const d=el("details","acc"),h=el("summary"),x=el("span","rt");x.append(el("b",null,t));if(sub)x.append(el("small",null,sub));h.append(x,el("i","chv"));d.append(h);let done=false;const id=page+"|"+t,run=()=>{if(!done){done=true;const i=el("div","in2");fill(i);d.append(i)}};
 d.ontoggle=()=>{d.open?(OPEN.add(id),run()):OPEN.delete(id)};if(OPEN.has(id)){run();d.open=true}b.append(d);return d}
/* ---------- העמודים הפנימיים ---------- */
function docView(d,open){const c=el("div","card"+(open?" wait":"")),h=el("h3",null,d.title);c.append(h);
 if(d.alert){const w=el("div","pre open",d.alert);w.style.cssText="border:2px solid var(--gold);background:rgba(212,175,55,.12);font-weight:700;padding:10px;margin:8px 0";c.append(w)}
 const body=el("div","doc");body.style.display=open?"block":"none";
 d.blocks.forEach(x=>{if(x.t==="h")body.append(el("div","sub",x.x));else if(x.t==="q"){const q=el("div","pre open",x.x);q.style.cssText="border-right:3px solid var(--gold);padding:8px 10px;margin:6px 0";body.append(q)}
  else if(x.t==="row"){const r=el("div","row");r.append(el("span",null,x.k),el("b",null,x.v));body.append(r)}
  else if(x.t==="li"){const p=el("p",null,"• "+x.x);if(x.d)p.style.marginInlineStart="16px";body.append(p)}else body.append(el("p",null,x.x))});
 c.append(body);const a=el("div","acts");
 if(!open)a.append(btn("פתח","ghost",e=>{const o=body.style.display==="none";body.style.display=o?"block":"none";e.target.textContent=o?"סגור":"פתח"}));
 a.append(btn("להעתיק","copy",()=>copy(d.text)));c.append(a);return c}

function prod(b){
 const ov=ls("gp",{}),list=(G.products||[]).map(p=>({...p,status:ov[p.id]||p.status||"idea"}));
 if((G.ladder||[]).length)acc(b,"סולם המוצרים","מהקטן לגדול, עם מחיר",b=>{const c=el("div","card");
  G.ladder.forEach((l,i)=>{const r=el("div","row");r.style.marginTop=i?"8px":"0";r.append(el("span",null,(i+1)+". "+l.name),el("b",null,money(l.price)));c.append(r)});b.append(c)});
 [["live","כבר קיים"],["building","בבנייה"],["idea","רעיונות"]].forEach(([k,v])=>{const l=list.filter(p=>p.status===k);if(!l.length)return;acc(b,v,l.length===1?"מוצר אחד":l.length+" מוצרים",b=>l.forEach(p=>acc(b,p.name,typeof p.price==="number"?money(p.price):"",b=>{const c=el("div","card"),r=el("div","row");r.style.marginTop="0";r.append(el("span",null,"מצב"));
  const pill=el("button","pill "+p.status,ST[p.status]);pill.title="לחיצה מחליפה סטטוס";pill.onclick=()=>{const o=ls("gp",{}),n={idea:"building",building:"live",live:"idea"}[p.status];o[p.id]=n;put("gp",o);redraw()};r.append(pill);c.append(r);
  const kv=el("div","kv");[["מחיר",p.price],["כמה עבודה",p.effort]].forEach(([k,v])=>{const d=el("div",null,k);d.append(el("b",null,typeof v==="number"?money(v):(v||"—")));kv.append(d)});
  const f=el("div","w","צעד ראשון");f.append(el("b",null,p.first_step||"—"));kv.append(f);c.append(kv);
  if(p.first_step)c.append(btn("להעתיק צעד ראשון","ghost",()=>copy(p.first_step)));b.append(c)})))})}

function offers(b){b.append(el("div","sub","הצעות שמגדילות כל מכירה"));
 const g={};(G.offers||[]).forEach(o=>(g[o.type]=g[o.type]||[]).push(o));
 Object.keys(OT).concat(Object.keys(g).filter(k=>!OT[k])).forEach(k=>{if(!g[k])return;acc(b,OT[k]||k,g[k].length===1?"הצעה אחת":g[k].length+" הצעות",b=>g[k].forEach(o=>{const c=el("div","card"),r=el("div","row");r.style.marginTop="0";r.append(el("h3",null,o.title),el("b",null,o.price!=null?money(o.price):""));c.append(r);
   if(o.desc)c.append(el("p",null,o.desc));
   if(o.copy){c.append(el("div","pre open",o.copy));c.append(btn("להעתיק נוסח","copy wide",()=>copy(o.copy)))}
   b.append(c)}))});
 if(!(G.offers||[]).length)b.append(el("div","empty","אין עדיין הצעות"))}

function funnel(b){
 const F=G.funnel||{};
 if((F.waiting||[]).length)acc(b,"מה חסר כדי שהכול יהיה מוכן",F.waiting.length+" דברים",b=>{const c=el("div","card");const u=el("ol","wl");F.waiting.forEach(w=>u.append(el("li",null,w)));c.append(u);b.append(c)});

 (G.funnel_images||[]).forEach(gr=>{acc(b,"תמונות: "+gr.title,gr.sub+" · שולחים ״"+gr.cta+"״",b=>{const g=el("div","gal");
  gr.items.forEach(im=>{if(im.wait){const c=el("div","gi");c.append(el("p",null,im.title+" · ⏳ מתעדכן"));g.append(c);return}const c=el("div","gi"),i=el("img");i.alt=im.title;i.loading="lazy";c.append(i,el("p",null,im.title));let bl=null;
   gimg(im.file).then(x=>{bl=x;i.src=URL.createObjectURL(x)}).catch(()=>{});
   const a=el("div","acts");a.append(btn("לשמור","",()=>{if(!bl)return;const l=el("a");l.href=URL.createObjectURL(bl);l.download="yair-"+(im.fn||im.code)+".jpg";document.body.append(l);l.click();l.remove()}),
    btn("לשתף","copy",()=>{if(!bl)return;const f=new File([bl],"yair-"+im.code+".jpg",{type:"image/jpeg"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else toast("השיתוף לא נתמך כאן, אפשר להוריד")}));c.append(a);g.append(c)});b.append(g)})});
 if((F.phases||[]).length)b.append(el("div","sub","מתי זה קורה"));
 (F.phases||[]).forEach(p=>{const a=days(p.from),z=days(p.to),now=a<=0&&z>=0,r=el("div","ph"+(now?" now":""));
  const t=el("div","t",p.name);t.append(el("small",null,now?"קורה עכשיו":a>0?"בעוד "+a+" ימים":"עבר"));if(p.note)t.append(el("small",null,p.note));
  r.append(el("div","d",dd(p.from)+(p.to!==p.from?" – "+dd(p.to):"")),t);b.append(r)});
 if((F.schedule||[]).length)acc(b,"לוח הימים","מה יוצא בכל יום",b=>{const c=el("div","card");F.schedule.forEach(d=>{const x=el("div","day"),h=el("div","dh");h.append(el("b",null,d.date+" · "+d.day),el("span","pill",d.stage));x.append(h);
  [["מייל",d.email],["סטטוס",d.status],["וואטסאפ",d.wa]].forEach(([i,v])=>{if(v)x.append(el("p",null,i+": "+v))});if(!d.email&&!d.status&&!d.wa)x.append(el("p",null,"אין פעילות"));c.append(x)});b.append(c)});
 b.append(el("div","sub","הטקסטים"));
 const items=F.items||[],kinds=Object.keys(KIND).filter(k=>items.some(i=>i.kind===k)),NM={email:"מיילים",status:"סטטוסים",message:"וואטסאפ",script:"תסריטים",objection:"תשובות להתנגדויות",page:"עמודים"};
 kinds.forEach(k=>{const L=items.filter(i=>i.kind===k),ok=L.filter(i=>i.ready!==false).length;acc(b,NM[k],ok===L.length?L.length+" מוכנים":ok+" מוכנים מתוך "+L.length,b=>L.forEach(i=>acc(b,i.title,[i.when,i.ready===false?"חסר משהו":"מוכן"].filter(Boolean).join(" · "),b=>{const c=el("div","card"+(i.ready===false?" waitc":"")),r=el("div","row");r.style.marginTop="0";
  r.append(el("h3",null,i.title),el("span","pill "+(i.ready===false?"building":"live"),i.ready===false?"חסר משהו":"מוכן"));c.append(r);
  const meta=[KIND[i.kind]||"",i.group||"",i.when||""].filter(Boolean).join(" · ");if(meta)c.append(el("p",null,meta));
  if((i.missing||[]).length)c.append(el("div","miss","חסר: "+i.missing.join(" · ")));
  if(i.subject)c.append(el("p",null,"נושא: "+i.subject));
  const pre=el("div","pre",i.kind==="page"?"עמוד מוכן. מעתיקים ומדביקים באתר.":(i.text||""));c.append(pre);
  const a=el("div","acts");
  if(i.kind!=="page")a.append(btn("להציג הכול","ghost",e=>{pre.classList.toggle("open");e.target.textContent=pre.classList.contains("open")?"להסתיר":"להציג הכול"}));
  a.append(btn(i.subject?"להעתיק גוף":i.kind==="page"?"להעתיק את העמוד":"להעתיק","copy"+(i.kind==="page"?" wide":""),()=>copy(i.text||"")));
  if(i.subject)a.append(btn("להעתיק נושא","wide ghost",()=>copy(i.subject)));
  c.append(a);b.append(c)})))});
 if(!items.length)b.append(el("div","empty","אין עדיין חומרים למשפך"))}
function evalE(e,vals){const env={};e.inputs.forEach(i=>env[i.id]=+(vals[i.id]!=null?vals[i.id]:i.value)||0);
 e.formulas.forEach(f=>{let r=0;try{if(/^[\w\s+\-*\/().]+$/.test(f.expr))r=Function(...Object.keys(env),"return ("+f.expr+")")(...Object.values(env));if(!isFinite(r))r=0}catch(x){r=0}env[f.id]=r});return env}
function milRich(b,M){
 const nf=n=>Math.round(n).toLocaleString("he-IL");
 let si=(+ls("gms",1))-1;if(!M.stages[si])si=0;const st=M.stages[si],ov=ls("gm2",{});
 const key=(eid,iid)=>si+"|"+eid+"|"+iid;
 const valsOf=e=>{const o={};e.inputs.forEach(i=>{const k=key(e.id,i.id);o[i.id]=ov[k]!=null?ov[k]:((st.preset[e.id]||{})[i.id]!=null?st.preset[e.id][i.id]:i.value)});return o};
 const w=el("div","card wait");w.append(el("p",null,M.meta.definition||""));if(M.meta.warning)w.append(el("p","dw",M.meta.warning));b.append(w);
 const ch=el("div","chips");M.stages.forEach((x,i)=>ch.append(btn(x.title,i===si?"on":"",()=>{put("gs2",1);put("gms",i+1);redraw()})));b.append(ch);
 const top=el("div","card wait");top.append(el("p",null,"מחזור חודשי כולל מע״מ"));const big=el("div","bigsum");top.append(big);const sub=el("p"),sub2=el("p");top.append(sub,sub2);
 const bar=el("div","bar"),fill=el("i");bar.append(fill);top.append(bar);b.append(top);
 const sums=[];
 const upd=()=>{let rv=0,pf=0;M.engines.forEach(e=>{const r=evalE(e,valsOf(e));rv+=Math.round(r.revenue||0);pf+=Math.round(r.profit||0)});
  rv=Math.round(rv);big.textContent=money(rv);const gap=M.target-rv;sub.textContent=(gap>0?"חסר למיליון: "+money(gap):"עברנו את המיליון ב-"+money(-gap));sub2.textContent="רווח אחרי הוצאות קבועות ("+money(st.fixed||0)+"): "+money(Math.round(pf-(st.fixed||0)))+" · רווח תרומה: "+money(Math.round(pf));fill.style.width=Math.min(100,rv/M.target*100)+"%";
  sums.forEach(f=>f())};
 const c0=el("div","card");c0.append(el("h3",null,"תוכנית "+st.title));if(st.why)c0.append(el("p",null,st.why));
 [["מחזור לפי התוכנית",money(st.revenue)],["רווח אחרי הוצאות קבועות "+money(st.fixed),money(st.profit)],["תקציב שיווק",money(st.marketing)],["הופעות בחודש",st.shows],["צוות",st.team]].forEach(([k,v])=>{if(v==null||v==="")return;const r=el("div","row");r.append(el("span",null,k),el("b",null,String(v)));c0.append(r)});
 (st.steps||[]).forEach(x=>c0.append(el("p","dw","מעבר לשלב הבא: "+x)));b.append(c0);
 acc(b,"לשנות מספרים","מזיזים כמות או מחיר ורואים מה קורה למעלה",b=>{
 M.engines.forEach(e=>{const c=el("div","card"),res=el("div","row"),rb=el("b");const rest=el("div","dw");
  c.append(el("h3",null,e.name));
  const refresh=()=>{const r=evalE(e,valsOf(e)),on=(r.revenue||0)>0;rb.textContent=money(r.revenue||0);
   rest.textContent=on?e.formulas.filter(f=>f.id!=="revenue").map(f=>f.label+": "+(f.unit==="%"?Math.round(r[f.id]*10)/10+"%":f.unit==="₪"?money(Math.round(r[f.id])):nf(r[f.id])+" "+(f.unit||""))).join(" · "):"לא נספר בשלב הזה";};
  sums.push(refresh);
  const shown=e.inputs.filter(i=>["price","units","rate","ticket","seats","group","groups_per_year"].includes(i.id)),more=e.inputs.filter(i=>!shown.includes(i));
  const mk=(i,host)=>{const wv=el("div","stp"),inp=el("input");inp.type="number";inp.inputMode="decimal";inp.value=valsOf(e)[i.id];
   const step=Math.max(i.unit==="%"?1:1,Math.round((i.max-i.min)/50)||1);
   const set=v=>{v=Math.max(0,v);inp.value=v;ov[key(e.id,i.id)]=v;put("gm2",ov);refresh();upd()};
   inp.oninput=()=>set(+inp.value||0);wv.append(el("span",null,i.label+(i.source==="הערכה"?" *":"")),btn("−","",()=>set((+inp.value||0)-step)),inp,btn("+","",()=>set((+inp.value||0)+step)));host.append(wv)};
  shown.forEach(i=>mk(i,c));
  if(more.length){const d=el("div","pre");d.style.display="none";more.forEach(i=>mk(i,d));c.append(btn("עוד הנחות ("+more.length+")","ghost",ev=>{const o=d.style.display==="none";d.style.display=o?"block":"none";ev.target.textContent=o?"הסתר הנחות":"עוד הנחות ("+more.length+")"}),d)}
  res.append(el("span",null,"מחזור לחודש"),rb);c.append(res,rest);refresh();b.append(c)});
 b.append(el("div","dw","* הערכה שלנו, לא נתון מאומת"));
 b.append(btn("לחזור למספרים המקוריים","ghost",()=>{put("gm2",{});redraw()}))});
 upd();
 if(M.sens.length){b.append(el("div","sub","מה אם משהו לא הולך כמתוכנן"));const c=el("div","card");M.sens.forEach((x,i)=>{const r=el("div","row");r.style.marginTop=i?"8px":"0";r.append(el("span",null,x.case),el("b",null,money(x.revenue)));c.append(r)});b.append(c)}
 if((G.move_docs||[]).length){acc(b,"המסמכים של המהלך הראשון",G.move_docs.length+" מסמכים",b=>G.move_docs.forEach(d=>b.append(docView(d,false))))}
 const D=M.decision;if(D&&D.first){b.append(el("div","sub","מה עושים קודם"));const c=el("div","card");
  [["קודם",D.first],["במקביל",D.parallel],["אחר כך",D.second],["ממשיכים כמו היום",(D.keep||[]).join(" · ")],["אחר כך, לא עכשיו",(D.later||[]).join(" · ")]].forEach(([k,v])=>{if(!v)return;const r=el("div","row");r.append(el("span",null,k),el("b",null,v));c.append(r)});
  if(D.weakest)c.append(el("p","dw","ההנחה הכי חלשה: "+D.weakest));b.append(c)}
}
function part(b){
 if(iso(now())<"2027-01-10"){const n=el("section","note");n.style.margin="0 0 12px";n.append(ico("hour"));const t=el("div");t.append(el("b",null,"עוד לא שולחים"),el("p",null,"השותפים מתחילים רק אחרי מחזור ינואר, מ-10.1."));n.append(t);b.append(n)}

 const X=G.partner_extra||{};
 if((X.decisions||[]).length)acc(b,"החלטות שמחכות לך",X.decisions.length+" החלטות, עם המלצה לכל אחת",b=>{const c=el("div","card");
  X.decisions.forEach(d=>{const r=el("div","dec");const h=el("b",null,d.n+". "+d.title);r.append(h,el("p",null,"המלצה: "+d.rec),el("p","dw","מתי: "+d.when));c.append(r)});
  if((X.tomorrow||[]).length){c.append(el("div","sub","מה עושים מחר"));const u=el("ol","wl");X.tomorrow.forEach(w=>u.append(el("li",null,w)));c.append(u)}b.append(c)});
 if((X.outreach||[]).length){b.append(el("div","sub","הודעות פנייה לחברים"));
  X.outreach.forEach(i=>acc(b,i.title,i.ready===false?"צריך להשלים שם או פרט":"מוכן",b=>{const c=el("div","card"+(i.ready===false?" waitc":"")),r=el("div","row");r.style.marginTop="0";r.append(el("h3",null,i.title),el("span","pill "+(i.ready===false?"building":"live"),i.ready===false?"למלא":"מוכן"));c.append(r);
   if((i.missing||[]).length)c.append(el("div","miss","למלא: "+i.missing.join(" · ")));
   const pre=el("div","pre",i.text);c.append(pre);const a=el("div","acts");
   a.append(btn("להציג הכול","ghost",e=>{pre.classList.toggle("open");e.target.textContent=pre.classList.contains("open")?"להסתיר":"להציג הכול"}),btn("להעתיק","copy",()=>copy(i.text)));c.append(a);b.append(c)}))}
 if((X.docs||[]).length){b.append(el("div","sub","ההסכם לשליחה לחבר שמסכים"));X.docs.forEach(d=>b.append(docView(d,false)))}
 b.append(el("div","sub","השותפים")); const P=G.partners||[],sales=P.reduce((s,p)=>s+(+p.sales||0),0),due=P.reduce((s,p)=>s+(+p.commission||0),0);
 const s=el("div","sum");[[P.length,"שותפים"],[sales,"מכירות"],[money(due),"עמלות"]].forEach(([n,l])=>{const d=el("div",null,l);d.prepend(el("b",null,n));s.append(d)});if(P.length)b.append(s);
 P.forEach(p=>{const c=el("div","card"),r=el("div","row");r.style.marginTop="0";r.append(el("h3",null,p.name),el("span","pill "+(p.status==="active"||p.status==="פעיל"?"live":"idea"),p.status_label||p.status||"—"));c.append(r);
  const kv=el("div","kv");[["קוד",p.code],["מכירות",p.sales],["עמלה",money(p.commission)],["אחוז עמלה",p.rate!=null?p.rate+"%":"—"]].forEach(([k,v])=>{const d=el("div",null,k);d.append(el("b",null,v==null?"—":String(v)));kv.append(d)});c.append(kv);
  const a=el("div","acts");
  if(p.portal){a.append(link("פתח פורטל",p.portal,"copy"),btn("להעתיק קישור פורטל","ghost",()=>copy(p.portal)))}else a.append(el("div","wide empty","אין עדיין פורטל לשותף הזה"));
  if(p.code)a.append(btn("להעתיק קוד","wide ghost",()=>copy(p.code)));
  c.append(a);b.append(c)});
 if(G.partners_economics&&G.partners_economics.length)acc(b,"מה נשאר אחרי עמלה","החישוב",b=>{const c=el("div","card");G.partners_economics.forEach((e,i)=>{const r=el("div","row");r.style.marginTop=i?"8px":"0";r.append(el("span",null,e.k),el("b",null,e.v));c.append(r)});b.append(c)});
 if(!P.length)b.append(el("p","empty","עוד אין שותפים. אחרי שחבר מסכים, העמוד שלו יופיע כאן."));if(G.partner_demo)b.append(link("לראות איך ייראה העמוד של שותף (דוגמה)",G.partner_demo))}

nav("growth.html");boot();
