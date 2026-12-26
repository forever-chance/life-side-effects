'use strict';
// 275.88 «Открытые отношения и многобрачие» (пункт 22 бэклога 05.12, просьба владелицы #96). Закон, числа и тексты —
// fixes27588-data.js, копия текстов для владелицы — docs/plans/polygamy/texts-polygamy.md. Окно «Пересмотреть
// договорённость · Имя» открывает fixes27588-win.js (до шлюза 277b).
// А. Открытые отношения — договорённость 275.85 (P.pact27585.k 'open', askOpen85) доведена:
//  1. Отношения вне пары, начатые при открытой договорённости, — не тайна: связь помечена l.open27588, «раскрыть через
//     три месяца» её не ловит (discoveries85), подозрение и раскрытие её не видят (secrets85); запись «Отношения вне
//     пары · Имя» вместо «Тайные отношения»; в окне предложения — строка, что партнёр будет знать.
//  2. Ревность по чертам: пока у вас отношения вне пары, напряжение партнёра растёт (Ревнивый — сильнее, Независимый —
//     почти нет, первые полгода — сильнее); у партнёра свои отношения — ваше настроение по вашим чертам.
//  3. Свои отношения партнёра: в годовщину договорённости шанс начать или закончить; второй человек («метамур») —
//     человек в «Людях» с подписью «Партнёрша вашего мужа», в карточке партнёра — кнопка на него.
//  4. Пересмотр: в годовщину партнёр может захотеть вернуться к верности — окно через шлюз: «Снова только вдвоём»,
//     «Уговорить оставить как есть» (уговор 275.86, число на кнопке = исход), «Расстаться». «Вернуться к верности»
//     в окне договорённости заканчивает отношения вне пары, начатые по ней.
//  5. Кто узнаёт: дети с 12 лет, живущие с вами, и родители в вашей стране — один раз за договорённость, запись и
//     напряжение (у родителей — по реакции).
// Б. Второй брак при живой жене — по закону страны и года (polygamy27588; многомужества нет нигде):
//  1. Кнопка «Второй брак · Имя» в карточке близкого человека (ваша связь вне пары, или тепло и влечение): где нельзя —
//     серая с причиной. Окно — карточка 273: закон, жёны, согласие жены, суд, её ответ, содержание. Числа на кнопках —
//     исходы (h2752).
//  2. Брак: вторая жена — тоже «Партнер» в браке (P.wife27588 {n, t, cc}), строка в s.people — последней, и
//     currentPartner() всегда отдаёт старшую по номеру жену: все системы «одного партнёра» видят первую жену как раньше.
//     С женой, которая не «главная», встречи и близость — как с партнёром (meetingWhy53, planMeeting53, finishTask
//     на время вызова видят её партнёром), близость с ней не «на стороне».
//  3. Первая жена узнаёт: без согласия — может уйти (endPair27579), иначе удар по доверию и напряжение.
//  4. Своя свадьба 275.80 — и для второй жены (wedOpen27580).
//  5. Содержание каждой жены, которая живёт отдельно, — строка «Содержание · Имя» в «Финансах» (lines27514 через
//     lifestyleBase282), monthlyBudget — at27514(1), списание — сразу после месяца ей в кошелёк: прогноз = факт.
//  6. Наследство: доля супруга (и обязательная доля 275.82) делится между жёнами поровну (heirs58, forcedRows27582).
//  7. Финал 309 — факты «две жены одновременно» и «открытые отношения»; древо и «Семья» уже показывают всех в браке.
// Отрисовка ничего не пишет; случайные числа игры не тратятся (h2752, новые люди и rel — под calm88).
const B27588={};
for(const k of ['currentPartner','autonomousMonth','personDetail','meetingWhy53','planMeeting53','finishTask',
 'acceptSideRelationship63','proposeSideRelationship63','log','secrets85','discoveries85','openMonth85','cheatMonth85',
 'pactMenu85','kinLabel2757','heirs58','forcedRows27582','wedOpen27580','facts309','transformLife274','monthlyBudget',
 'monthlyFinance','lines27514','together27581','breakup','meetingsMenu53','married27580','partner309'])
 B27588[k]=typeof window[k]==='function'?window[k]:null;
const C88=cfg27588,T88=T27588;
function t88(){return s?.clock?.ticks??0;}
function h88(k){return typeof h2752==='function'?h2752('27588|'+k):.5;}
function cl88(x,a,b){return Math.max(a,Math.min(b,x));}
function fin88(v){v=Number(v);return Number.isFinite(v)?v:0;}
function r488(x){return Math.round(x*1e4)/1e4;}
function pct88(x){return String(Math.round(fin88(x)*100));}
function person88(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
function pick88(a,key){return Array.isArray(a)&&a.length?a[Math.floor(h88(key)*a.length)%a.length]:(a||'');}
function since88(t){try{if(typeof sinceMonth273==='function')return sinceMonth273(t);}catch(e){}return 'позже';}
function until88(t){try{if(typeof untilMonth273==='function')return untilMonth273(t-1);}catch(e){}return 'год';}
function money88(x){return typeof money==='function'?money(Math.round(fin88(x))):String(Math.round(fin88(x)));}
function st88(){return s.poly27588??={cons:{},bride:{},court:null,fam:{}};}
function rd88(){return s?.poly27588||{cons:{},bride:{},court:null,fam:{}};}
// Свой «тихий» генератор: новые люди и rel не трогают случайные числа игры.
function calm88(key,fn){
 const keep=Math.random;let a=(Math.floor(h88('calm|'+key)*4294967296))>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rel88(p,d,why){
 if(!p||p.alive===false)return;
 calm88('rel|'+p.id+'|'+t88()+'|'+JSON.stringify(d),()=>{
  try{if(why&&typeof withCause27547==='function')withCause27547(why,rel,null,[p,d]);else rel(p,d);}catch(e){console.error(e);}
 });
}
// Разметка: [м|ж] — герой, <м|ж> — N, {м|ж} — K; подстановки {N} {K} {P} {A} {X} {S} {Y} {W} {Z} {D} {M} {Q} {R}.
function tx88(str,v={}){
 const N=v.N&&typeof v.N==='object'?v.N:null,K=v.K&&typeof v.K==='object'?v.K:null;
 return String(str??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>N?.gender==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>K?.gender==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>{const x=v[k];if(x&&typeof x==='object')return x.name||'';return x??'';});
}
function rec88(pair,v,tag='Отношения'){
 if(!Array.isArray(pair))return null;
 const top=s.log?.[0];
 try{log(tx88(pair[0],v),tx88(pair[1],v),tag,true);}catch(e){console.error(e);}
 return s.log?.[0]!==top;
}
function trait88(p){try{return typeof traitsOn2772==='function'&&traitsOn2772()&&Array.isArray(p?.character43?.ids)?p.character43.ids:[];}catch(e){return [];}}
function hasT88(p,id){return trait88(p).includes(id);}
// Ревнивый (trait-15), Верный (trait-16), Независимый (trait-17).
function jealous88(p){return hasT88(p,'trait-15');}
function loyal88(p){return hasT88(p,'trait-16');}
function indep88(p){return hasT88(p,'trait-17');}
function withShow88(match,edit,fn){
 const old=show;let done=false;
 const tmp=function(title,text,opts,...r){
  if(!done&&match(String(title||''))){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 show=tmp;
 try{return fn();}finally{if(show===tmp)show=old;}
}
function where88(cc=s?.country){
 const w=typeof inCountry27536==='function'?inCountry27536(cc):'в стране';
 return w.charAt(0).toUpperCase()+w.slice(1);
}
function names88(list){return list.map(p=>p?.name).filter(Boolean).join(', ');}

// ================= Б. Закон и жёны =================
function poly27588(cc=s?.country,year=s?.year){
 const R=polygamy27588[cc];let need='no';
 for(const [y,x] of R?.s||[])if(year>=y)need=x;
 return {need,max:R?.max||1,who:R?.who||'all',c:R?.c||'C'};
}
window.poly27588=poly27588;
function muslim88(){
 /* 397: Филиппины — мусульманин по происхождению «моро» (Кодекс мусульманского личного права действует для мусульман), не по фамилии */
 if(s?.country==='ph')return (s.origins||[]).includes('моро');
 /* 569: Нигерия — исламское право брака на севере: мусульманин по происхождению «хауса» */ if(s?.country==='ng')return (s.origins||[]).includes('хауса');
 /* 580: Сингапур — закон о мусульманском праве (AMLA) действует для мусульман; в игре — малайская семья */
 if(s?.country==='sg')return (s.origins||[]).includes('малайско-сингапурское');
 try{
  const D=typeof names271Data==='object'?names271Data?.countries:null,m=D?.[s.country]?.surnameRegion||D?.in?.surnameRegion;
  return !!m&&String(s.surname||'').split(/[\s-]+/).some(x=>m[x]==='muslim');
 }catch(e){return false;}
}
// Живые жёны героя (в браке, роль «Партнер»).
function wives88(){return (s?.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Партнер'&&p.married);}
function lives88(p){return !!(p&&(p.cohabit||s.housing?.occupant===p.id));}
// Почему герою нельзя второй брак здесь и сейчас (закон, не человек).
function lawWhy88(){
 if(s.gender==='f')return T88.poly.law.female;
 const L=poly27588();
 if(L.need==='no')return tx88(T88.poly.law.no,{W:where88()});
 if(wives88().some(w=>w.gender!=='f'))return T88.poly.law.spouse;
 if(L.who==='muslim'&&!muslim88())return tx88(T88.poly.law.muslim,{W:where88()});
 return '';
}
function lawLine88(){
 const w=lawWhy88();if(w)return w;
 const L=poly27588(),P=T88.poly.law;
 return [tx88(P.ok[L.need]||P.ok.none,{W:where88(),X:String(L.max)}),L.who==='custom'?P.custom:L.who==='muslim'?P.muslimOk:''].filter(Boolean).join(' ');
}
function kin88(p){try{if(typeof relative2757==='function'&&relative2757(p))return true;}catch(e){}return ['Мать','Отец','Брат','Сестра','Ребенок','Сын','Дочь','Бабушка','Дедушка','Внук','Внучка'].includes(p?.role);}
// Кому вообще показывать кнопку: герой в браке, человек близок (ваша связь вне пары или тепло и влечение).
function cand88(p){
 if(!s||s.dead||s.age<18||!p||p.alive===false||p.id==='player')return false;
 if(p.role==='Партнер'||p.role==='Бывший партнер'&&p.married)return false;
 const W=wives88();if(!W.length||W.includes(p))return false;
 let link=false;try{link=!!(typeof sideRelationship63==='function'&&sideRelationship63(p.id));}catch(e){}
 if(link)return true;
 const aff=fin88(p.inner?.affection),want=typeof want87==='function'?fin88(want87(p)):fin88(p.inner?.desire);
 return aff>=C88.poly.cand.aff&&want>=C88.poly.cand.want&&!kin88(p);
}
// Почему именно этот человек — нет (после закона).
function personWhy88(p){
 const Y=T88.poly.why,L=poly27588();
 if(!(p.age>=18))return Y.adult;
 if(kin88(p))return Y.kin;
 if(p.gender===s.gender)return Y.same;
 if(p.married||p.npcMarried54)return tx88(Y.married,{N:p});
 if((p.country||s.country)!==s.country)return tx88(Y.country,{N:p});
 if(wives88().length>=L.max)return tx88(Y.max,{X:String(L.max)});
 return '';
}
function needs88(){const n=poly27588().need;return {consent:n==='consent'||n==='court+consent',court:n==='court'||n==='court+consent'};}
// Согласие каждой жены — для этой невесты.
function consOf88(w,p){const c=rd88().cons?.[w.id];return c&&c.for===p.id?c:null;}
function consentOdds88(w){
 const C=C88.poly.consent,I=w.inner||{};
 let x=C.base+(fin88(I.trust??50)-50)/C.trust-fin88(I.strain)/C.strain+(fin88(I.affection??50)-50)/C.aff;
 if(loyal88(w))x+=C.loyal;if(jealous88(w))x+=C.jealous;if(indep88(w))x+=C.indep;
 return r488(cl88(x,C.min,C.max));
}
function maintMonth88(cc=s?.country){return Math.round(fin88(countries?.[cc]?.cost)/12*C88.poly.maint);}
function courtFee88(){return Math.round(fin88(countries?.[s.country]?.cost)*C88.poly.court.fee);}
function courtOdds88(){
 const C=C88.poly.court;let x=C.base;
 if(!s.job)x+=C.noJob;
 if(fin88(s.cash)<maintMonth88()*C.cash)x+=C.poor;
 return r488(cl88(x,C.min,C.max));
}
function courtOk88(p){const c=rd88().court;return !!(c&&c.ok&&c.pid===p.id&&t88()<c.until);}
function brideOdds88(p){
 const C=C88.poly.bride,I=p.inner||{};
 const want=typeof want87==='function'?fin88(want87(p)):fin88(I.desire);
 let link=false;try{link=!!(typeof sideRelationship63==='function'&&sideRelationship63(p.id));}catch(e){}
 const x=C.base+(fin88(I.affection??50)-50)/C.aff+(fin88(I.trust??50)-50)/C.trust+want/C.want-fin88(I.strain)/C.strain+(link?C.link:0);
 return r488(cl88(x,C.min,C.max));
}
function att88(kind,id){return fin88(rd88().n?.[kind+':'+id]);}
function bump88(kind,id){const st=st88();(st.n??={})[kind+':'+id]=att88(kind,id)+1;}

// ---------- currentPartner: старшая по номеру жена ----------
let cp88=null;
// Жена в браке и не ушедшая: после развода с первой «главной» становится та, с кем брак продолжается.
function liveWife88(p){return !!(p&&p.alive&&p.role==='Партнер'&&p.married&&p.wife27588&&p.wife27588.end==null);}
if(B27588.currentPartner)currentPartner=function(...a){
 if(cp88&&cp88.alive!==false&&cp88.role==='Партнер')return cp88;
 const b=B27588.currentPartner.apply(this,a);
 if(!b||!b.wife27588)return b;
 let best=liveWife88(b)?b:null;
 for(const p of s.people||[])if(liveWife88(p)&&(!best||fin88(p.wife27588.n||1)<fin88(best.wife27588.n||1)))best=p;
 return best||b;
};
function main88(){const prev=cp88;cp88=null;try{return currentPartner();}catch(e){return null;}finally{cp88=prev;}}
// Жена, которая сейчас не «главная»: с ней встречи и близость — как с партнёром.
function coWife88(p){
 if(!p||p.role!=='Партнер'||!p.married||!p.wife27588||p.alive===false)return false;
 const prev=cp88;cp88=null;
 try{return currentPartner()?.id!==p.id;}finally{cp88=prev;}
}
function asPartner88(p,fn){const prev=cp88;cp88=p;try{return fn();}finally{cp88=prev;}}
if(B27588.meetingWhy53)meetingWhy53=function(p,...a){return coWife88(p)?asPartner88(p,()=>B27588.meetingWhy53.call(this,p,...a)):B27588.meetingWhy53.call(this,p,...a);};
if(B27588.planMeeting53)planMeeting53=function(id,...a){const p=person88(id);return coWife88(p)?asPartner88(p,()=>B27588.planMeeting53.call(this,id,...a)):B27588.planMeeting53.call(this,id,...a);};
// Окно, в котором кнопки сработают позже: и окно, и нажатия видят жену партнёром.
function asPartnerWin88(p,fn){
 return withShow88(()=>true,(t,text,opts)=>({text,opts:opts.map(o=>o&&typeof o.fn==='function'?{...o,fn:(...x)=>asPartner88(p,()=>o.fn(...x))}:o)}),()=>asPartner88(p,fn));
}
if(B27588.breakup)breakup=function(id,...a){const p=person88(id);return coWife88(p)?asPartnerWin88(p,()=>B27588.breakup.call(this,id,...a)):B27588.breakup.call(this,id,...a);};
if(B27588.meetingsMenu53)meetingsMenu53=function(id,...a){const p=person88(id);return coWife88(p)?asPartnerWin88(p,()=>B27588.meetingsMenu53.call(this,id,...a)):B27588.meetingsMenu53.call(this,id,...a);};
if(B27588.finishTask)finishTask=function(t,...a){
 const p=t&&t.kind==='meeting53'?person88(t.person53):null;
 return coWife88(p)?asPartner88(p,()=>B27588.finishTask.call(this,t,...a)):B27588.finishTask.call(this,t,...a);
};

// «Разговор · Имя» со второй женой: «Предложить жить вместе» и «Обсудить раздельное жилье» решают быт с первой
// (requestHousehold54 — по currentPartner): серые с причиной. Постоянная обёртка show по заголовку (как 273.10).
{
 const showBase88=show;
 show=function(title,text,opts,...rest){
  try{
   if(s&&!s.dead&&Array.isArray(opts)&&typeof title==='string'&&title.startsWith('Разговор · ')&&!cp88){
    const nm=title.slice('Разговор · '.length),p=(s.people||[]).find(x=>x&&x.name===nm&&coWife88(x));
    if(p)opts=opts.map(o=>o&&['Предложить жить вместе','Обсудить раздельное жилье'].includes(String(o.label||'').trim())?{...o,disabled:true,why:T88.poly.cohabitWhy,hint:T88.poly.cohabitWhy}:o);
   }
  }catch(e){console.error(e);}
  return showBase88.call(this,title,text,opts,...rest);
 };
}
// ---------- Окно «Второй брак · Имя» ----------
function polyMenu27588(id){
 const p=person88(id);if(!p||!cand88(p))return;
 const P=T88.poly,L=poly27588(),W=wives88(),t=t88(),N=needs88(),st=rd88();
 const lawW=lawWhy88(),pw=lawW||personWhy88(p);
 const reopen=()=>polyMenu27588(id);
 const opts=[];
 // Согласие каждой жены.
 const missing=N.consent?W.filter(w=>consOf88(w,p)?.ans!=='yes'):[];
 if(!pw&&N.consent)for(const w of missing){
  const c=consOf88(w,p),wait=c&&c.ans==='no'&&t<c.until?tx88(P.why.consentWait,{N:w,D:since88(c.until)}):'';
  const y=consentOdds88(w);
  opts.push({label:tx88(P.btnConsent,{N:w}),disabled:!!wait,why:wait||undefined,
   hint:wait||tx88(P.hintConsent,{Y:pct88(y),Z:String(100-Math.round(y*100))}),fn:()=>{askConsent88(w,p);reopen();}});
 }
 // Суд.
 const courtSt=st.court&&st.court.pid===p.id?st.court:null;
 if(!pw&&N.court&&!courtOk88(p)){
  const fee=courtFee88(),y=courtOdds88();
  const why=missing.length?P.why.consentFirst:courtSt&&!courtSt.ok&&t<courtSt.until?tx88(P.why.courtWait,{D:since88(courtSt.until)}):fin88(s.cash)<fee?tx88(P.why.money,{S:money88(fee)}):'';
  opts.push({label:tx88(P.btnCourt,{S:money88(fee)}),disabled:!!why,why:why||undefined,
   hint:why||tx88(P.hintCourt,{Y:pct88(y)}),fn:()=>{court88(p);reopen();}});
 }
 // Предложение.
 const b=st.bride?.[p.id],bw=b&&b.ans==='no'&&t<b.until?tx88(P.why.brideWait,{N:p,D:since88(b.until)}):'';
 const askWhy=pw||(missing.length?P.why.consentFirst:'')||(N.court&&!courtOk88(p)?P.why.courtFirst:'')||bw;
 const y=brideOdds88(p);
 opts.push({label:tx88(P.btnAsk,{N:p}),disabled:!!askWhy,why:askWhy||undefined,
  hint:askWhy||tx88(P.hintAsk,{Y:pct88(y),Z:String(100-Math.round(y*100))}),fn:()=>askBride88(p)});
 opts.push({label:P.btnLater,fn:()=>{}});
 const cName=N.consent?(W.length-missing.length?tx88(P.cHave,{A:names88(W.filter(w=>!missing.includes(w)))}):''):'';
 if(typeof nextCard273!=='undefined')nextCard273={kind:'poly27588',area:'Семья',build:()=>{
  const card={rows:[],need:[],more:[],main:opts.filter(o=>o.label!==P.btnLater).map(o=>o.label),foot:[P.btnLater]};
  card.rows.push({label:P.rows.law,value:lawLine88()});
  card.rows.push({label:P.rows.wives,value:tx88(P.wivesNow,{A:names88(W)})});
  if(!lawW){
   card.rows.push({label:P.rows.consent,value:!N.consent?P.cNone:missing.length?tx88(P.cNeed,{A:names88(missing)}):cName});
   card.rows.push({label:P.rows.court,value:!N.court?P.courtNo:courtOk88(p)?tx88(P.courtYes,{M:until88(st.court.until)}):P.courtWait});
   card.rows.push({label:P.rows.money,value:tx88(P.moneyRow,{S:money88(maintMonth88())})});
  }
  if(askWhy)card.need.push({text:askWhy});
  return card;
 }};
 try{return show(tx88(P.title,{N:p}),tx88(P.text,{N:p,A:names88(W)}),opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.polyMenu27588=polyMenu27588;
function askConsent88(w,p){
 const t=t88(),y=consentOdds88(w),n=att88('cons',w.id),r=h88('cons|'+w.id+'|'+p.id+'|'+n);
 bump88('cons',w.id);
 const st=st88();
 if(r<y){
  st.cons[w.id]={ans:'yes',t,until:t+24,for:p.id};
  const Q=tx88(pick88(T88.poly.consentYes,'cy|'+w.id+'|'+n),{N:w});
  rel88(w,{strain:2});
  rec88(T88.poly.recConsentYes,{N:w,Q},'Семья');
 }else{
  const until=t+C88.poly.consent.pause;
  st.cons[w.id]={ans:'no',t,until,for:p.id};
  const Q=tx88(pick88(T88.poly.consentNo,'cn|'+w.id+'|'+n),{N:w});
  rel88(w,{strain:6,trust:-3});
  rec88(T88.poly.recConsentNo,{N:w,Q,D:since88(until)},'Семья');
 }
 save();
 return st.cons[w.id].ans;
}
function court88(p){
 const fee=courtFee88();
 if(!(fin88(s.cash)>=fee))return false;
 // Шанс — тот, что на кнопке: до списания пошлины.
 const t=t88(),y=courtOdds88(),n=att88('court',p.id),r=h88('court|'+p.id+'|'+n);
 if(typeof spend231==='function'){if(!spend231(fee,'Суд'))return false;}else s.cash-=fee;
 bump88('court',p.id);
 const st=st88();
 if(r<y){st.court={ok:1,t,until:t+C88.poly.court.valid,pid:p.id};rec88(T88.poly.recCourtYes,{N:p,M:until88(st.court.until)},'Семья');}
 else{st.court={ok:0,t,until:t+C88.poly.court.pause,pid:p.id};rec88(T88.poly.recCourtNo,{N:p,D:since88(st.court.until)},'Семья');}
 save();
 return !!st.court.ok;
}
function askBride88(p){
 if(!cand88(p)||lawWhy88()||personWhy88(p))return false;
 const N=needs88();
 if(N.consent&&wives88().some(w=>consOf88(w,p)?.ans!=='yes'))return false;
 if(N.court&&!courtOk88(p))return false;
 const t=t88(),y=brideOdds88(p),n=att88('bride',p.id),r=h88('bride|'+p.id+'|'+n);
 bump88('bride',p.id);
 const st=st88();
 if(r<y){
  const Q=tx88(pick88(T88.poly.brideYes,'by|'+p.id+'|'+n),{N:p});
  marry88(p,Q);
  return true;
 }
 st.bride[p.id]={ans:'no',t,until:t+C88.poly.bride.pause};
 const Q=tx88(pick88(T88.poly.brideNo,'bn|'+p.id+'|'+n),{N:p});
 rel88(p,{strain:3});
 rec88(T88.poly.recBrideNo,{N:p,Q},'Отношения');
 save();
 try{if(typeof answer316==='function')answer316(p,Q);}catch(e){}
 return false;
}
function marry88(p,Q){
 const W=wives88(),t=t88(),L=poly27588(),N=needs88();
 try{
  if(typeof sideRelationship63==='function'&&sideRelationship63(p.id))saveSideRelationships63(activeSideRelationships63().filter(l=>l.otherId!==p.id));
  const f=s.familyLife;if(Array.isArray(f?.sideDiscoveries63))f.sideDiscoveries63=f.sideDiscoveries63.filter(x=>x?.otherId!==p.id);
 }catch(e){console.error(e);}
 // Номера жён: прежние — по старшинству брака.
 let n=0;
 for(const w of [...W].sort((a,b)=>fin88(a.wife27588?.n||0)-fin88(b.wife27588?.n||0)||fin88(a.partnerSince)-fin88(b.partnerSince))){
  n++;if(!w.wife27588)w.wife27588={n,t:t,cc:s.country,old:1};
  n=Math.max(n,fin88(w.wife27588.n));
 }
 p.role='Партнер';p.married=true;p.partnerSince=s.year;p.cohabit=false;
 delete p.rejected;p.divorced=false;delete p.pair27579;
 // Ваш ребёнок от неё: дело 275.81 о детях и алименты закрываются — теперь это ваша семья (содержание — ниже).
 try{
  const c=s.div27581?.c?.[p.id];if(c&&c.st!=='over'){c.st='over';c.over27588=t;}
  for(const k of s.people||[])if(k?.side27585?.mom===p.id&&k.side27585.own)delete k.side27585.own;
 }catch(e){console.error(e);}
 p.wife27588={n:n+1,t,cc:s.country,need:L.need,who:L.who};
 // Строка — последней: все «.find(роль Партнер)» видят первую жену.
 const i=s.people.indexOf(p);if(i>=0&&i<s.people.length-1){s.people.splice(i,1);s.people.push(p);}
 calm88('marry|'+p.id+'|'+t,()=>{
  try{rel(p,{affection:6,trust:4});remember(p,T88.poly.mem);}catch(e){}
  for(const w of W){try{remember(w,T88.poly.memWife);}catch(e){}}
 });
 const st=st88();
 const consented=N.consent;
 delete st.bride[p.id];if(st.court?.pid===p.id)st.court=null;
 for(const w of W)if(st.cons[w.id]?.for===p.id)delete st.cons[w.id];
 rec88(L.who==='custom'?T88.poly.recMarryCustom:T88.poly.recMarry,{N:p,A:names88(W)},'Семья');
 try{if(typeof married27580==='function')married27580(p);}catch(e){console.error(e);}
 for(const w of W)react88(w,p,consented);
 try{if(Q&&typeof answer316==='function')answer316(p,Q);}catch(e){}
 save();
 return true;
}
window.marry27588=marry88;
function react88(w,p,consented){
 const R=C88.poly.react,t=t88(),I=w.inner||{};
 let x=R.leave.base+(consented?0:R.leave.none)+fin88(I.strain)/R.leave.strain;
 if(loyal88(w))x+=R.leave.loyal;if(jealous88(w))x+=R.leave.jealous;
 x=cl88(x,0,R.leave.max);
 if(h88('leave|'+w.id+'|'+p.id+'|'+t)<x){
  const Q=tx88(pick88(T88.poly.wifeLeave,'wl|'+w.id+'|'+t),{N:w});
  let pl=null;try{pl=typeof endPair27579==='function'?endPair27579(w,'poly88'):null;}catch(e){console.error(e);}
  if(!pl){w.role='Бывший партнер';w.cohabit=false;if(w.married&&!(typeof annulKeep3971==='function'&&annulKeep3971(w))/* 397.1: брак без развода остаётся */){w.married=false;w.divorced=true;}}
  if(w.wife27588)w.wife27588.end=t;
  rec88(T88.poly.recWifeLeave,{N:w,Q},'Семья');
  return 'leave';
 }
 const H=consented?R.hit.consent:R.hit.none;
 rel88(w,{trust:-H.trust,strain:H.strain},'other');
 rec88(T88.poly.recWifeStay,{N:w,Q:tx88(pick88(T88.poly.wifeStay,'ws|'+w.id+'|'+t),{N:w})},'Семья');
 return 'stay';
}

// ---------- Содержание каждой жены, которая живёт отдельно ----------
function maint88(p){
 if(!s||s.dead||s.age<18||!p||!p.wife27588||lives88(p))return 0;
 if(wives88().length<2)return 0;
 return maintMonth88();
}
function maintAll88(){const out=[];for(const w of wives88()){const v=maint88(w);if(v>=.5)out.push({w,v});}return out;}
function lines88(L){
 try{
  if(L&&!L.minor&&Array.isArray(L.out))for(const z of maintAll88())L.out.push({id:'poly27588:'+z.w.id,label:tx88(T88.poly.line,{N:z.w}),v:z.v,note:T88.poly.lineNote});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return lines88(b.apply(this,a));};
}else if(B27588.lines27514)lines27514=function(...a){return lines88(B27588.lines27514.apply(this,a));};
if(B27588.monthlyBudget)monthlyBudget=function(...a){
 const b=B27588.monthlyBudget.apply(this,a);
 try{
  if(b&&wives88().length>1&&typeof at27514==='function'){
   const v=at27514(1,()=>maintAll88().reduce((m,z)=>m+z.v,0));
   if(v>=.5){b.cost=fin88(b.cost)+v;if(Number.isFinite(b.free))b.free-=v;}
  }
 }catch(e){console.error(e);}
 return b;
};
function charge88(){
 if(!s||s.dead||wives88().length<2)return;
 const t=t88(),st=st88();
 if(st.paid===t)return;
 const list=maintAll88();if(!list.length)return;
 st.paid=t;st.last=0;
 for(const z of list){
  const pay=Math.min(z.v,Math.max(0,fin88(s.cash)));
  if(pay<=0)continue;
  s.cash-=pay;s.clock.spent=fin88(s.clock.spent)+pay;
  if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=pay;
  const fx=fin88(typeof fxRate86==='function'?fxRate86(z.w.country||s.country):1)||1;
  z.w.privateCash=fin88(z.w.privateCash)+pay/fx;
  st.last=r488(st.last+pay);
 }
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.monthlyFinance==='function'){
 const b=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){const out=b.apply(this,a);try{charge88();}catch(e){console.error(e);}return out;};
}else if(B27588.monthlyFinance)monthlyFinance=function(...a){
 const out=B27588.monthlyFinance.apply(this,a);
 try{charge88();}catch(e){console.error(e);}
 return out;
};

// Жена в браке — «вместе»: алиментов 275.81 ей и от неё нет (её содержание — строка выше).
if(B27588.together27581)together27581=function(id,...a){
 if(B27588.together27581.call(this,id,...a))return true;
 try{return wives88().some(w=>w.id===id);}catch(e){return false;}
};

// ---------- Наследство: доля супруга — поровну между жёнами ----------
let noSplit88=false;
function spouseSplit88(rows,key){
 const W=wives88();if(W.length<2||!Array.isArray(rows))return rows;
 let sp=null;try{sp=spouse58('player');}catch(e){}
 const r=rows.find(x=>x&&x.person===sp);if(!r)return rows;
 return [...rows.filter(x=>x!==r),...W.map(w=>({...r,person:w.id,[key]:fin88(r[key])/W.length}))];
}
if(B27588.heirs58)heirs58=function(id,...a){
 const rows=B27588.heirs58.call(this,id,...a);
 if(id!=='player'||noSplit88)return rows;
 try{return spouseSplit88(rows,'share');}catch(e){console.error(e);return rows;}
};
if(B27588.forcedRows27582)forcedRows27582=function(...a){
 if(wives88().length<2)return B27588.forcedRows27582.apply(this,a);
 noSplit88=true;let rows;
 try{rows=B27588.forcedRows27582.apply(this,a);}finally{noSplit88=false;}
 try{return spouseSplit88(rows,'req');}catch(e){console.error(e);return rows;}
};
// Своя свадьба второй жены не затирает незавершённую свадьбу первой: ждёт в s.poly27588.wq и начинается, когда та
// закончится (проведена, отказались, срок вышел).
function wedBusy88(pid){
 const W=s?.wed27580;if(!W||W.pid===pid||!(W.st==='paid'||W.st==='open'&&t88()<W.until))return false;
 // Ждём только свадьбу жены, с которой брак продолжается; прежняя (развелись, умерла) не держит.
 const P=person88(W.pid);return !!(P&&P.alive!==false&&P.married&&P.role==='Партнер');
}
if(B27588.married27580)married27580=function(P,...a){
 if(P&&wedBusy88(P.id)){const q=(st88().wq??=[]);if(!q.includes(P.id))q.push(P.id);return;}
 return B27588.married27580.call(this,P,...a);
};
function wedQueue88(){
 const q=rd88().wq;if(!Array.isArray(q)||!q.length)return;
 const next=q.find(id=>liveWife88(person88(id)));
 if(!next){delete st88().wq;return;}
 if(wedBusy88(next))return;
 st88().wq=q.filter(id=>id!==next);
 try{married27580(person88(next));}catch(e){console.error(e);}
}
// Финал 309: партнёр «до конца» — старшая живая жена в браке.
if(B27588.partner309)partner309=function(list,...a){
 try{
  const W=(list||[]).filter(p=>p&&p.wife27588&&p.wife27588.end==null&&p.married&&p.alive!==false&&p.role==='Партнер');
  if(W.length)return W.sort((x,y)=>fin88(x.wife27588.n)-fin88(y.wife27588.n))[0];
 }catch(e){}
 return B27588.partner309.call(this,list,...a);
};
// Своя свадьба 275.80 — и для жены, которая не «главная».
if(B27588.wedOpen27580)wedOpen27580=function(...a){
 const r=B27588.wedOpen27580.apply(this,a);if(r)return r;
 try{
  const W=s?.wed27580;if(!W||W.st!=='open'||s.dead)return null;
  const P=living(W.pid);
  if(P&&P.married&&P.role==='Партнер'&&P.wife27588&&t88()<W.until)return P;
 }catch(e){}
 return null;
};

// ================= А. Открытые отношения =================
function open88(P){try{return typeof open85==='function'&&!!P&&open85(P);}catch(e){return false;}}
function openLinks88(P){
 try{return activeSideRelationships63().filter(l=>l&&P&&l.partnerId===P.id&&l.open27588!=null&&person88(l.otherId)?.alive!==false);}catch(e){return [];}
}
let accept88=null;
if(B27588.acceptSideRelationship63)acceptSideRelationship63=function(id,partnerId,...a){
 const P=person88(partnerId),wasOpen=open88(P);
 const prev=accept88;accept88=wasOpen?{P,id}:null;
 let out;
 try{out=B27588.acceptSideRelationship63.call(this,id,partnerId,...a);}finally{accept88=prev;}
 try{
  if(out&&wasOpen){
   const l=sideRelationship63(id);if(l){l.open27588=t88();l.told27585=true;}
   const f=s.familyLife;if(Array.isArray(f?.sideDiscoveries63))f.sideDiscoveries63=f.sideDiscoveries63.filter(x=>!(x&&x.otherId===id&&x.partnerId===partnerId));
  }
 }catch(e){console.error(e);}
 return out;
};
if(B27588.log)log=function(title,text,...r){
 try{
  if(accept88&&title==='Тайные отношения'){
   const p=person88(accept88.id);
   if(p){title=tx88(T88.open.recLink[0],{N:p});text=tx88(T88.open.recLink[1],{N:p,P:accept88.P});}
  }
 }catch(e){console.error(e);}
 return B27588.log.call(this,title,text,...r);
};
if(B27588.proposeSideRelationship63)proposeSideRelationship63=function(id,...a){
 const P=main88();
 if(!open88(P))return B27588.proposeSideRelationship63.call(this,id,...a);
 return withShow88(t=>/^Тайные отношения · /.test(t),(t,text,opts)=>({text:String(text||'')+'\n'+tx88(T88.open.proposeLine,{P}),opts}),
  ()=>B27588.proposeSideRelationship63.call(this,id,...a));
};
// Связь по открытой договорённости — не тайна.
if(B27588.secrets85)secrets85=function(P,...a){
 const out=B27588.secrets85.call(this,P,...a);
 try{if(open88(P)&&Array.isArray(out))return out.filter(x=>!(x&&x.k==='link'&&x.l?.open27588!=null));}catch(e){}
 return out;
};
if(B27588.discoveries85)discoveries85=function(...a){
 try{
  const f=s?.familyLife,L=f?.sideDiscoveries63;
  if(Array.isArray(L)&&L.length){
   const P=main88();
   if(open88(P)){const open=new Set(openLinks88(P).map(l=>l.otherId));f.sideDiscoveries63=L.filter(x=>!(x&&open.has(x.otherId)));}
  }
 }catch(e){console.error(e);}
 return B27588.discoveries85.apply(this,a);
};
// Свои отношения партнёра при открытой договорённости — не тайная измена 275.85, а «метамур» (ниже).
if(B27588.cheatMonth85)cheatMonth85=function(P,...a){
 if(open88(P)&&!P.aff27585)return;
 return B27588.cheatMonth85.call(this,P,...a);
};
// Закончить отношения вне пары, начатые по договорённости.
function closeLinks88(P,quiet){
 const L=openLinks88(P);
 if(L.length){
  try{if(typeof endLinks85==='function')endLinks85(L.map(l=>l.otherId));else saveSideRelationships63(activeSideRelationships63().filter(l=>!L.includes(l)));}catch(e){console.error(e);}
  if(!quiet)for(const l of L){const q=person88(l.otherId);if(q)rec88(T88.open.closeEnd,{N:q,P});}
 }
 metaEnd88(P,quiet);
}
if(B27588.pactMenu85)pactMenu85=function(id,...a){
 const P=person88(id);
 if(!P)return B27588.pactMenu85.call(this,id,...a);
 return withShow88(t=>/^Договорённость · /.test(t),(t,text,opts)=>{
  const K=metaOf88(P);
  const close=typeof TX85==='object'?TX85.pact?.btn?.close:'Вернуться к верности';
  const list=opts.map(o=>o&&o.label===close&&typeof o.fn==='function'?{...o,hint:T88.open.closeHint,fn:(...x)=>{const r=o.fn(...x);try{closeLinks88(P);save();}catch(e){console.error(e);}return r;}}:o);
  return {text:String(text||'')+(K?'\n'+tx88(T88.open.metaLine,{N:P,K}):''),opts:list};
 },()=>B27588.pactMenu85.call(this,id,...a));
};

// ---------- Свои отношения партнёра («метамур») ----------
function metaOf88(P){const m=P?.meta27588;if(!m||m.end!=null)return null;const K=person88(m.id);return K&&K.alive!==false?K:null;}
function metaGender88(P){
 const o=P.orientation,g=P.gender==='f'?'f':'m',other=g==='f'?'m':'f';
 if(o==='ace')return null;
 if(o==='gay')return g;
 if(o==='bi')return h88('mg|'+P.id+'|'+t88())<.5?'m':'f';
 return other;
}
function metaStart88(P){
 const g=metaGender88(P);if(!g)return null;
 const t=t88(),M=C88.open.meta;
 const age=Math.max(20,Math.round(fin88(P.age)+(h88('ma|'+P.id+'|'+t)-.5)*2*M.age));
 let K=null;
 try{
  K=calm88('meta|'+P.id+'|'+t,()=>{const x=person('Партнёр близкого',age,g,P.country||s.country);try{if(typeof enrichPerson==='function')enrichPerson(x);}catch(e){}return x;});
 }catch(e){console.error(e);return null;}
 if(!K)return null;
 K.role='Партнёр близкого';K.age=age;K.gender=g;K.alive=true;K.country=P.country||s.country;K.city18=P.city18||(typeof residenceCity==='function'?residenceCity():'');
 K.meta27588={of:P.id,t0:t};K.bond=15;K.lastBond=15;
 if(K.inner){K.inner.trust=40;K.inner.strain=0;K.inner.affection=20;}
 s.people.push(K);
 P.meta27588={id:K.id,t0:t};
 rec88(T88.open.metaStart,{N:P,K},'Отношения');
 return K;
}
function metaEnd88(P,quiet){
 const m=P?.meta27588;if(!m||m.end!=null)return;
 const K=person88(m.id),t=t88();
 m.end=t;
 if(K){if(K.meta27588)K.meta27588.end=t;if(K.role==='Партнёр близкого')K.role='Знакомый';}
 if(!quiet&&K)rec88(T88.open.metaEnd,{N:P,K},'Отношения');
}
function metaWord88(K){
 const P=person88(K?.meta27588?.of);if(!P||K.meta27588.end!=null||P.alive===false||P.role!=='Партнер')return '';
 const O=T88.open.metaOf;
 return T88.open.metaLabel[K.gender==='f'?'f':'m']+' '+(P.married?(P.gender==='f'?O.wife:O.husband):(P.gender==='f'?O.pf:O.pm));
}
window.meta27588={start:metaStart88,end:metaEnd88,of:metaOf88,word:metaWord88,review:reviewOdds88,maint:maint88,wives:wives88,law:lawWhy88,cand:cand88,bride:brideOdds88,consent:consentOdds88,court:courtOdds88};
if(B27588.kinLabel2757)kinLabel2757=function(p,...a){
 try{if(p?.meta27588){const w=metaWord88(p);if(w)return w;}}catch(e){}
 return B27588.kinLabel2757.call(this,p,...a);
};

// ---------- Месяц открытой договорённости (вместо openMonth85 275.85) ----------
function pactT88(P){return fin88(P?.pact27585?.t);}
function jealMonth88(P){
 const J=C88.open.jeal,t=t88(),L=openLinks88(P);
 // Близость вне пары в этом месяце (журнал 275.85, op) — тоже повод.
 let once=false;try{once=(s.secret27585?.fl||[]).some(f=>f&&f.pid===P.id&&f.op&&t-f.t<=1);}catch(e){}
 if(!L.length&&!once)return;
 let x=J.base;if(jealous88(P))x+=J.jealous;if(loyal88(P))x+=J.loyal;if(indep88(P))x+=J.indep;
 if(t-pactT88(P)<J.first)x*=J.firstMul;
 if(x<=0)return;
 rel88(P,{strain:r488(x)},'jealous');
 const st=st88();
 if(jealous88(P)&&t-fin88(st.jr?.[P.id]??-999)>=J.recGap){
  if(rec88(T88.open.jealRec,{N:P}))(st.jr??={})[P.id]=t;
 }
}
function heroJeal88(P){
 const K=metaOf88(P);if(!K)return;
 const H=C88.open.hero,t=t88();
 let m=H.mood;if(jealous88(s))m*=H.jealous;if(indep88(s))m*=H.indep;
 s.mood=cl88(fin88(s.mood)-m,0,100);
 const st=st88();
 if(jealous88(s)&&t-fin88(st.hj?.[P.id]??-999)>=H.recGap){if(rec88(T88.open.heroJealRec,{N:P}))(st.hj??={})[P.id]=t;}
}
function reviewOdds88(P){
 const R=C88.open.review,t=t88();
 let x=R.base+fin88(P.inner?.strain)/R.strain;
 if(jealous88(P))x+=R.jealous;if(loyal88(P))x+=R.loyal;if(indep88(P))x+=R.indep;
 try{if((s.people||[]).some(k=>k&&k.alive!==false&&(k.birth49?.parents||[]).includes('player')&&(k.birth49?.parents||[]).includes(P.id)&&Number.isFinite(k.age)&&k.age<1))x+=R.kid;}catch(e){}
 if(openLinks88(P).some(l=>t-fin88(l.open27588)>=12))x+=R.link;
 return r488(cl88(x,R.min,R.max));
}
function reviewWhy88(P){
 const t=t88(),W=T88.open.revWhy;
 if(jealous88(P))return tx88(W.jealous,{N:P});
 try{if((s.people||[]).some(k=>k&&k.alive!==false&&(k.birth49?.parents||[]).includes(P.id)&&(k.birth49?.parents||[]).includes('player')&&Number.isFinite(k.age)&&k.age<1))return tx88(W.kid,{N:P});}catch(e){}
 if(fin88(P.inner?.strain)>=50)return W.strain;
 if(openLinks88(P).some(l=>t-fin88(l.open27588)>=12))return W.link;
 return tx88(W.plain,{N:P});
}
function anniv88(P){
 const t=t88(),t0=pactT88(P);
 if(t-t0<C88.open.review.gap||(t-t0)%12!==0)return;
 const M=C88.open.meta;
 // Свои отношения партнёра: закончить или начать.
 const K=metaOf88(P);
 if(K){if(h88('me|'+P.id+'|'+t)<M.end)metaEnd88(P);}
 else{
  let x=M.start;if(indep88(P))x+=M.indep;if(jealous88(P))x+=M.jealous;
  if(h88('ms|'+P.id+'|'+t)<x*(typeof freq277==='function'?freq277('open88'):1))metaStart88(P);
 }
 // Пересмотр договорённости.
 if(!s.pending.some(q=>q&&q.type==='rev27588')&&h88('rv|'+P.id+'|'+t)<reviewOdds88(P)*(typeof freq277==='function'?freq277('open88'):1))
  s.pending.push({type:'rev27588',id:P.id,t,pt:pactT88(P)});
}
if(B27588.openMonth85)openMonth85=function(P,...a){
 if(!open88(P))return;
 try{jealMonth88(P);heroJeal88(P);anniv88(P);}catch(e){console.error(e);}
};

// Кто узнаёт: дети с 12 лет, живущие с вами, и родители в вашей стране — один раз за договорённость.
function famMonth88(P){
 if(!open88(P))return;
 if(!openLinks88(P).length&&!metaOf88(P))return;
 const st=st88(),key=P.id+'|'+pactT88(P),F=C88.open.family,t=t88();
 const done=(st.fam??={})[key]??={};
 if(!done.k){
  const kids=(s.people||[]).filter(k=>k&&k.alive!==false&&k.age>=F.teen&&k.age<18&&(typeof ownChild53==='function'?ownChild53(k):k.role==='Ребенок')&&(typeof childLocal55!=='function'||childLocal55(k)));
  done.k=1;
  if(kids.length){
   for(const k of kids)rel88(k,{strain:F.kid});
   if(kids.length===1)rec88(T88.open.kidsRec,{N:kids[0],P},'Семья');
   else rec88(T88.open.kidsRecMany,{A:names88(kids),P},'Семья');
  }
 }
 if(!done.p){
  done.p=1;
  const pars=(s.people||[]).filter(q=>q&&q.alive!==false&&['Мать','Отец'].includes(q.role)&&(q.country||s.country)===s.country);
  for(const q of pars){
   const W=F.parents,r=h88('par|'+q.id+'|'+key);
   const how=r<W.cold?'cold':r<W.cold+W.hurt?'hurt':'calm';
   rel88(q,{strain:F.parentStrain[how]});
   rec88(T88.open.parentsRec[how],{N:q},'Семья');
  }
 }
}

// ---------- Окно «Пересмотреть договорённость · Имя» ----------
function skip88(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
function wrapQ88(q,opts){return opts.map(o=>o&&typeof o.fn==='function'&&!o.disabled?{...o,fn:(...x)=>{if(q&&s.pending[0]===q)s.pending.shift();return o.fn(...x);}}:o);}
function keepRes88(P,q){
 if(typeof persuade27586==='function')return persuade27586(P,'open88',{key:String(q.t)});
 const y=.4,r=h88('keep|'+P.id+'|'+q.t);return {what:'open88',yes:y,comp:.2,no:.4,r,out:r<y?'yes':r<.6?'comp':'no'};
}
function revMenu88(q,P){
 const T=T88.open,t=t88(),key=P.id+'|'+q.t;
 const res=keepRes88(P,q);
 const Y=Math.round(res.yes*100),W=Math.round(res.comp*100);
 const lines=[tx88(pick88(T.revAsk,'ra|'+key),{N:P}),reviewWhy88(P)];
 const opts=[
  {label:T.revBtn.close,hint:T.revHint.close,fn:()=>{
   P.pact27585={k:'mono',t,by:'partner'};
   closeLinks88(P);
   rec88(T.recClose,{N:P});
   save();
  }},
  {label:T.revBtn.keep,hint:tx88(T.revHint.keep,{Y:String(Y),W:String(Math.max(0,W)),Z:String(Math.max(0,100-Y-W))}),fn:()=>{
   try{if(typeof commitPersuade27586==='function')commitPersuade27586(P,res);}catch(e){console.error(e);}
   if(res.out==='yes')rec88(T.recKeep,{N:P});
   else if(res.out==='comp'){closeLinks88(P,true);rec88(T.recBounds,{N:P});}
   else{
    P.pact27585={k:'mono',t,by:'partner'};
    // Отношения, которые вы не закончили, — теперь то, о чём партнёр знает (275.85: ультиматум).
    const L=openLinks88(P);
    for(const l of L){l.k27585=1;l.discovered=true;delete l.open27588;}
    if(L.length)P.know27585={t,how:'open88',ids:L.map(l=>l.otherId),n:fin88(P.know27585?.n)+1,react:'ult'};
    metaEnd88(P,true);
    rec88(T.recNo,{N:P});
   }
   save();
  }},
  {label:T.revBtn.split,hint:T.revHint.split,fn:()=>{try{if(typeof breakup==='function')breakup(P.id);}catch(e){console.error(e);}}}
 ];
 return show(tx88(T.revTitle,{N:P}),lines.filter(Boolean).join('\n'),wrapQ88(q,opts));
}
// Окно берёт человека в момент показа: отложенное шлюзом могло устареть.
function openWin27588(q){
 if(!s||s.dead)return skip88();
 try{
  const P=person88(q.id);
  if(q.type==='rev27588'&&P&&P.alive!==false&&main88()?.id===P.id&&open88(P)&&pactT88(P)===fin88(q.pt))return revMenu88(q,P);
 }catch(e){console.error(e);}
 return skip88();
}
window.openWin27588=openWin27588;
// Уговор «оставить как есть» — через «Уговорить» 275.86.
if(typeof cfg27586==='object'&&cfg27586.persuade){
 const X=cfg27586.persuade,D=C88.open.persuade;
 if(X.imp)X.imp.open88??=D.imp;if(X.comp)X.comp.open88??=D.comp;if(X.shift)X.shift.open88??=D.shift;
}

// ---------- Месяц ----------
function wivesMonth88(){
 const t=t88();
 for(const w of s.people||[]){
  const m=w?.wife27588;if(!m||m.end!=null)continue;
  if(w.alive===false||!w.married||w.role!=='Партнер'){
   if(w.alive!==false&&w.role==='Бывший партнер'&&w.married){try{if(typeof endPair27579==='function')endPair27579(w,'leave');}catch(e){console.error(e);}}
   m.end=t;
  }
 }
 // Жена осталась одна — номера больше не нужны (вторая стала единственной).
 const W=wives88();
 if(W.length===1&&W[0].wife27588&&fin88(W[0].wife27588.n)>1)W[0].wife27588.n=1;
}
function month88(){
 if(!s||s.dead)return;
 if(s.people?.some(p=>p?.wife27588))wivesMonth88();
 wedQueue88();
 // Отношения партнёра кончаются вместе с вашей парой.
 for(const p of s.people||[]){const m=p?.meta27588;if(m&&m.end==null&&m.id){const K=person88(m.id),P=p;if(P.alive===false||P.role!=='Партнер'||!K||K.alive===false)metaEnd88(P,true);}}
 if(s.age<18)return;
 const P=main88();
 if(P&&P.alive!==false&&P.role==='Партнер'){
  famMonth88(P);
  if(open88(P)){const st=st88();(st.om??={})[P.id]=fin88(st.om[P.id])+1;}
 }
}
if(B27588.autonomousMonth)autonomousMonth=function(...a){
 const out=B27588.autonomousMonth.apply(this,a);
 try{month88();}catch(e){console.error(e);}
 return out;
};

// ---------- Карточка человека ----------
function btn88(label,hint,call,k,dis){
 return '<button class="secret27585" data-k27588="'+k+'"'+(dis?' disabled':'')+(call&&!dis?' onclick="'+call+'"':'')+'><strong>'+esc(label)+'</strong>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</button>';
}
if(B27588.personDetail)personDetail=function(id,...a){
 const out=B27588.personDetail.call(this,id,...a);
 try{
  const p=person88(id),m=$('#modal');
  if(p&&m&&s.age>=18&&!s.dead&&p.alive!==false){
   if(cand88(p)&&!m.querySelector('[data-k27588="poly"]')){
    const w=lawWhy88();
    // Где закон не разрешает — серая кнопка только при вашей связи вне пары (не у каждой близкой подруги).
    let link=false;try{link=!!sideRelationship63(p.id);}catch(e){}
    if(!w||link)m.innerHTML+=btn88(tx88(T88.poly.btn,{N:p}),w||T88.poly.btnHint,w?'':"polyMenu27588('"+esc(id)+"')",'poly',!!w);
   }
   const K=metaOf88(p);
   if(K&&main88()?.id===p.id&&!m.querySelector('[data-k27588="meta"]'))m.innerHTML+=btn88(K.name,metaWord88(K),"personDetail('"+esc(K.id)+"')",'meta',false);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Финал 309 ----------
if(B27588.facts309)facts309=function(L,...rest){
 const out=B27588.facts309.call(this,L,...rest);
 try{
  const H=L?.H;
  if(H&&!L.child&&Array.isArray(out)){
   const mk=(k,text,score)=>({k,v:1,score,text:typeof f309cap==='function'?f309cap(text):text});
   // Женаты одновременно: следующая жена — до того, как прежняя ушла (у той, что ушла в тот же месяц, — не считается).
   const W=(H.people||[]).filter(p=>p?.wife27588).sort((a,b)=>fin88(a.wife27588.n)-fin88(b.wife27588.n));
   const both=W.filter((w,i)=>W.some((v,j)=>j!==i&&Math.max(fin88(w.wife27588.t),fin88(v.wife27588.t))<Math.min(w.wife27588.end??Infinity,v.wife27588.end??Infinity)));
   if(both.length>=2)out.push(mk('poly27588',tx88(T88.poly.fact,{A:names88(both)}),1.6));
   // Месяцы открытых отношений — накоплены в месяце (пока пара жива и договорённость открыта), по каждому партнёру.
   const m=Object.values(H.poly27588?.om||{}).reduce((n,v)=>Math.max(n,fin88(v)),0);
   if(m>=12){const y=Math.round(m/12);out.push(mk('open27588',tx88(T88.poly.factOpen,{X:typeof years==='function'?years(y):y+' лет'}),1+Math.min(1,y/10)));}
   out.sort((a,b)=>b.score-a.score||String(a.k).localeCompare(String(b.k)));
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- Продолжение 274: брачные дела и договорённости прежнего героя ----------
if(B27588.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27588.transformLife274.call(this,F,O,...rest);
 try{
  if(F&&F!==O){
   delete F.poly27588;
   for(const p of F.people||[])if(p){delete p.wife27588;delete p.meta27588;}
  }
 }catch(e){console.error(e);}
 return out;
};
