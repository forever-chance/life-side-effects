'use strict';
// Сборка 300 «Детство, часть 2б: опека, приёмная семья, смерть родителя, тюрьма родителя» (просьба владелицы 69; тексты
// приняты 02.12 — docs/plans/childhood2/texts-childhood2-0212.md, разделы 3–6, мысли раздела 7 и строки раздела 8 о
// них; решения 02.12 и 04.12 — owner-requests-2511.md). Числа и тексты — childhood300-data.js, классы окон, записей и
// мыслей — строками в director277-data.js, окна открывает звено childhood300-win.js (до шлюза).
//
// Своих механик опеки, смерти и тюрьмы здесь нет — сцены и записи встают на то, что игра уже делает:
// • смерть родителя — nextYear (parentAnnualOutcome143) и mortalityMonth54 → transferCare137 → placeChild140
//   (другой родитель, бабушка или дедушка, приёмная семья, детский дом); запись «Умерла …» у ребёнка — текстом ls-11;
// • заключение родителя — custody145 (parentCourtMonth145; срок npcCustodyMonths146), временная опека temporaryCare144 и
//   возвращение (reviewHealthCare144); здесь — вид дела (с 10 лет его называют) и редкое «убийство» со сроком 8–15 лет;
// • опека бабушки — care136 kind 'relative' (как 289: жильё host, awayLong289 у героя-родителя); «Остаться у бабушки»
//   и «Попросить время» — тот же placeChild140 с причиной 'longTerm';
// • приёмная семья, детский дом и усыновление — care136 foster / residential / adopted (reviewFosterAdoption141);
// • родители берут ребёнка — младший брат или сестра по плану 274 (siblingBirth274) приходит приёмным, а не рождается;
// • приёмный ребёнок героя — усыновление 275.19 и годовой план game.js (adopted49), вдовство — смерть партнёра;
// • бывший партнёр с общим ребёнком в заключении — тот же custody145 (без денег, без своего суда).
// Деньги семьи не трогаются: доход родителя под стражей не идёт в ступень бедности 298 (обёртка homeParents298), смерть
// убирает доход сама. Случайные числа игры не тратятся (h2752, calm300). Старое сохранение — состояние в первом месяце,
// событий задним числом нет; продолжение 274 за ребёнка умершего героя начинает сцены утраты.

const B300={autonomousMonth,log,
 siblingBirth274:typeof siblingBirth274==='function'?siblingBirth274:null,
 npcCustodyMonths146:typeof npcCustodyMonths146==='function'?npcCustodyMonths146:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 busy298:typeof busy298==='function'?busy298:null,
 homeParents298:typeof homeParents298==='function'?homeParents298:null};

// ---------- Общее ----------
function tick300(){return s?.clock?.ticks??0;}
function h300(key){return typeof h2752==='function'?h2752('300|'+key):.5;}
// Зерно — тик и зерно жизни (как calm289 с 275.53): у разных жизней в один и тот же тик — разные приёмные опекуны.
function calm300(fn){
 const t=tick300(),life=Math.floor(h300('rng|'+t)*4294967296)>>>0;
 const keep=Math.random;let a=(((t*2654435761)^0x3000300)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel300(p,d){if(p&&p.alive!==false&&d)calm300(()=>rel(p,d));}
function fin300(v){return Number.isFinite(v)?v:0;}
function she300(){return s?.gender==='f';}
function cap300(x){x=String(x??'');return x.charAt(0).toUpperCase()+x.slice(1);}
function nm300(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
function mood300(d){if(s&&Number.isFinite(d)&&d)s.mood=clamp(s.mood+d);}
function grades300(d){if(s?.school&&Number.isFinite(s.school.grades)&&d)s.school.grades=clamp(s.school.grades+d);}
function local300(p){return !!p&&p.alive&&p.country===s.country&&(!p.city18||p.city18===residenceCity());}
function custody300(p){try{return !!p&&typeof custodyActive145==='function'&&custodyActive145(p);}catch(e){return false;}}
const cases300={
 'Мать':{R:'Мама',r:'мама',G:'мамы',D:'маме',T:'мамой',A:'маму'},
 'Отец':{R:'Папа',r:'папа',G:'папы',D:'папе',T:'папой',A:'папу'},
 'Бабушка':{R:'Бабушка',r:'бабушка',G:'бабушки',D:'бабушке',T:'бабушкой',A:'бабушку'},
 'Дедушка':{R:'Дедушка',r:'дедушка',G:'дедушки',D:'дедушке',T:'дедушкой',A:'дедушку'},
 'Брат':{R:'Брат',r:'брат',G:'брата',D:'брату',T:'братом',A:'брата'},
 'Сестра':{R:'Сестра',r:'сестра',G:'сестры',D:'сестре',T:'сестрой',A:'сестру'}
};
// Роль, которая склоняется (иначе окно, где роль стоит в падеже, не приходит).
function forms300(p){return p?cases300[p.role]||null:null;}
// Родитель глазами ребёнка героя-родителя: «папа» / «мама».
// Опекун без роли в падеже (приёмный опекун, воспитатель): только именительный — по имени; окна, где роль стоит в
// другом падеже, с ним не приходят (проверка forms300).
function nameF300(p){if(!p)return null;const n=nm300(p);return {R:n,r:n};}
function parentForms300(p){return cases300[p?.gender==='f'?'Мать':'Отец'];}
function kidForms300(p){return p?.gender==='f'?{C:'дочь',CA:'дочь',CD:'дочери',CT:'дочерью'}:{C:'сын',CA:'сына',CD:'сыну',CT:'сыном'};}
// [м|ж] — герой; <м|ж> — o.p; {м|ж} — o.q; роль o.RF (R…), o.LF (L…); {N} — имя o.p, {W} — имя o.q.
function fill300(text,o={}){
 const p=o.p||null,q=o.q||null,R=o.RF||{},L=o.LF||{},K=kidForms300(p);
 const fp=o.fem!=null?!!o.fem:p?.gender==='f',fq=o.qfem!=null?!!o.qfem:q?.gender==='f';
 const tok={N:o.N??nm300(p),W:o.W??nm300(q),C:K.C,CA:K.CA,CD:K.CD,CT:K.CT,Y:o.Y??'',X:o.X??'',Z:o.Z??'',
  R:R.R,r:R.r,G:R.G,D:R.D,T:R.T,A:R.A,L:L.R,l:L.r,LG:L.G,LD:L.D,LT:L.T,LA:L.A};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she300()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fp?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>fq?f:m)
  .replace(/\{(N|W|CA|CD|CT|C|Y|X|Z|R|r|G|D|T|A|LG|LD|LT|LA|L|l)\}/g,(_,k)=>tok[k]??'');
}
function rec300(id,o={},tag){
 const r=records300[id]||(Array.isArray(extra300[id])?extra300[id]:null);if(!Array.isArray(r))return false;
 const before=s.log?.[0];
 log(cap300(fill300(r[0],o)),cap300(fill300(r[1],o)),tag||'Детство',false);
 return !!s.log?.length&&s.log[0]!==before;
}
function money300(v){return typeof money==='function'?money(v):String(Math.round(v));}
function plural300(n,a,b,c){const m=n%10,h=n%100;return n+' '+(m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c);}
// Срок — числом, как в документах: целые годы — годами, иначе месяцами (рядом запись «Срок по решению суда — N мес.»).
function term300(months){
 if(months==null)return extra300.life;
 if(months<12||months%12)return plural300(months,'месяц','месяца','месяцев');
 const y=months/12;return typeof years==='function'?years(y):plural300(y,'год','года','лет');
}
// Окно 289/291/298/300 уже ждёт (в очереди или у шлюза) — новое не ставим.
function busy300(){
 const re=/(289|291|298|300)$/;
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
// 298 тоже не ставит своё окно, пока ждёт окно 300 (одно окно детства за раз).
if(B300.busy298)busy298=function(...a){return B300.busy298.apply(this,a)||(()=>{try{return (s.pending||[]).some(q=>/300$/.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>/300$/.test(String(h?.q?.type||'')));}catch(e){return false;}})();};
// Доход родителя под стражей в ступень бедности семьи 298 не идёт.
if(B300.homeParents298)homeParents298=function(...a){const out=B300.homeParents298.apply(this,a);try{return out.filter(p=>!custody300(p));}catch(e){return out;}};

// Ребёнок жил с родителем (или бабушкой), который умер: ensureHome (housing.js) раньше, чем mortalityMonth54 дойдёт до
// transferCare137, снимал «жилищную договорённость» — герою 8 лет «нужно снимать отдельное жильё», а живой второй родитель
// и бабушка так и не забирали его. Теперь сначала — та же передача опеки transferCare137 (другой родитель, родня,
// приёмная семья), потом прежняя проверка. Случайные числа передачи (детский дом или приёмная семья) — по зерну месяца.
// transferCare137 сама зовёт residenceCity → ensureHome: пока передача идёт, «договорённость» не снимается (жильё поставит
// placeChild140), и передача не начинается второй раз (иначе две записи «Смена опекуна»).
let ensuring300=false;
if(typeof transferCare137==='function'){
 const tb=transferCare137;
 transferCare137=function(...a){const was=ensuring300;ensuring300=true;try{return tb.apply(this,a);}finally{ensuring300=was;}};
}
if(typeof ensureHome==='function'){
 const base=ensureHome;
 ensureHome=function(...a){
  try{
   const h=s?.housing;
   if(s&&!s.dead&&s.age<18&&h?.occupant&&['host','parents'].includes(h.mode)&&typeof transferCare137==='function'){
    const p=(s.people||[]).find(x=>x.id===h.occupant);
    if(p&&p.alive===false){
     if(ensuring300)return;
     calm300(()=>transferCare137(p));
    }
   }
  }catch(e){window.__err300=String(e&&e.stack||e);console.error(e);}
  return base.apply(this,a);
 };
}

// ---------- Состояние ----------
function st300(){
 if(!s)return null;
 if(!s.child300||typeof s.child300!=='object')s.child300={v:1,init:false};
 const st=s.child300;
 st.seen??={};st.cnt??={};st.last??={};st.lost??={};st.jail??={};st.wid??={};st.ak??={};st.away??={};st.ex??={};st.mq??=[];
 return st;
}
function heroParents300(){return (s.people||[]).filter(p=>['Мать','Отец'].includes(p.role));}
function adopted300(p){return !!p&&(p.adopted49||p.bio27?.adopted||p.birth49?.method==='adoption');}
function kidsHome300(){
 if(!s||s.age<18)return [];
 if(typeof kidsHome298==='function')return kidsHome298();
 if(typeof ownChildren55!=='function')return [];
 return ownChildren55().filter(p=>typeof childLocal55!=='function'||childLocal55(p));
}
function coParent300(K,X){return !!K&&!!X&&(K.parentId===X.id||!!K.birth49?.parents?.includes(X.id)||!!K.bio27?.parents?.includes(X.id));}
// Первый месяц (новая жизнь, старое сохранение, продолжение): всё, что уже было, — без сцен задним числом.
function init300(st){
 const t=tick300(),carry=st.carry;
 for(const p of heroParents300())if(p.alive===false&&p.id!==carry)st.lost[p.id]={old:1};
 for(const p of heroParents300())if(custody300(p))st.jail[p.id]={old:1,key:jailKey300(p.custody145)};
 const c=s.family17?.care136;if(c)st.care={key:careKey300(c),arc:null,old:1};
 for(const p of s.people||[]){
  if(p.role==='Партнер'&&p.alive===false&&p.id!==carry)st.wid[p.id]={old:1};
  if(['Ребенок','Сын','Дочь'].includes(p.role)&&adopted300(p))st.ak[p.id]={old:1};
  if(typeof awayLong289==='function'&&awayLong289(p))st.away[p.id]={old:1};
 }
 for(const q of s.siblings274?.plan||[])if(q.status==='planned'&&q.tick-t<=child300Cfg.adopt.ahead)q.d300=1;
 st.init=true;st.since=t;delete st.carry;
}
function jailKey300(term){return String(term?.ends??'life')+':'+String(term?.hearing??'');}
function careKey300(c){return c.tick+':'+c.caregiverId+':'+c.kind;}
// Взрослый, с которым вы живёте: тот, у кого вы живёте, иначе родитель в вашем городе.
function adult300(){
 const h=s.housing||{},o=h.occupant?living(h.occupant):null;
 if(o&&!custody300(o)&&['parents','host'].includes(h.mode))return o;
 return (typeof parents17==='function'?parents17():[]).filter(p=>local300(p)&&!custody300(p))[0]||null;
}

// ---------- Вид дела и срок (тюрьма родителя) ----------
// Убийство — среди тяжёлых дел, со сроком 8–15 лет: решается при назначении срока (тот же бросок npcCustodyMonths146,
// h2752 сверху), чтобы запись «Срок по решению суда — N мес.» и дело совпали.
if(B300.npcCustodyMonths146){
 npcCustodyMonths146=function(serious,...rest){
  const m=B300.npcCustodyMonths146.call(this,serious,...rest);
  try{
   if(serious&&s){
    const st=st300(),t=tick300(),n=(st.mqn=(st.mqt===t?(st.mqn||0)+1:1));st.mqt=t;
    if(h300('murder|'+t+'|'+n)<child300Cfg.jail.murderShare){
     const [a,b]=child300Cfg.jail.murder,x=a+Math.floor(h300('murderM|'+t+'|'+n)*(b-a+1));
     st.mq.push({t,m:x});if(st.mq.length>20)st.mq.shift();
     return x;
    }
   }
  }catch(e){console.error(e);}
  return m;
 };
}
// Вид дела — по сроку (решение ведущего по проверке): до полугода — мелкое (кража, хулиганство, мошенничество), до двух
// лет — среднее, дольше — тяжёлое; убийство — только срок 8–15 лет из обёртки npcCustodyMonths146 или пожизненное.
function crime300(p,term,t){
 if(term?.life)return 'murder';
 const st=st300(),m=Number.isFinite(term?.ends)?term.ends-t:0;
 if(term?.serious&&st.mq.some(x=>x.t===t&&x.m===m))return 'murder';
 const list=m<=crimes300.short?crimes300.light:m<=crimes300.mid?crimes300.middle:crimes300.heavy;
 return list[Math.floor(h300('crime|'+p.id+'|'+t)*list.length)%list.length];
}
function crimeZa300(a,p){const w=crimes300.words[a?.why]||crimes300.words.theft;return p?.gender==='f'&&w.zaF?w.zaF:w.za;}
// Срок бывшего партнёра — та же раскладка, что npcCustodyMonths146, по зерну жизни.
function exMonths300(serious,key){
 const r=h300(key+'|r'),x=h300(key+'|x'),span=(a,b)=>a+Math.floor(x*(b-a+1));
 if(!serious)return r<.9?span(2,6):span(7,12);
 if(r<.65)return span(2,6);if(r<.9)return span(7,24);if(r<.98)return span(25,120);return span(121,240);
}

// Жили ли вы с этим родителем: вы у него живёте, опеку передали от него, или вы живёте с родителями и он не «второй
// родитель» после развода (separation132, childhood131).
function homeWith300(p){
 if(!p)return false;
 const f=s.family17||{},c=f.care136,h=s.housing||{};
 if(h.occupant===p.id||c?.previousId===p.id&&c.tick>=tick300()-2)return true;
 if([f.separation132?.otherParentId,f.childhood131?.otherParentId].includes(p.id))return false;
 return h.mode==='parents'&&p.country===s.country&&(!p.city18||p.city18===residenceCity());
}
// Ребёнок живёт с семьёй (родитель, бабушка), а не в детском доме или приёмной семье: там — «Куртка мамы в прихожей»
// и «Кухня ночью» неуместны.
function family300(){const c=s.family17?.care136;return !c||['parent','relative'].includes(c.kind)||s.housing?.mode==='parents'&&!['foster','residential'].includes(c.kind);}

// Старое сохранение с прежним багом (ensureHome раньше transferCare137): ребёнок после смерти родителя «снимает жильё»
// сам — без хозяина, объявления, комнаты и учёбы. Один раз в ходе месяца: та же передача опеки, что теперь делает
// обёртка ensureHome; сцен задним числом нет.
function migrate300(st){
 st.mig300=1;
 const h=s.housing;
 if(!h||s.dead||s.age>=18||h.mode!=='rent'||h.occupant||h.listing41||h.room40||s.study||typeof transferCare137!=='function')return;
 const dead=heroParents300().filter(p=>p.alive===false).sort((a,b)=>(b.died54?.tick??b.died54?.year??-1)-(a.died54?.tick??a.died54?.year??-1))[0];
 if(!dead)return;
 h.mode='parents';h.occupant=dead.id;
 calm300(()=>transferCare137(dead));
 if(h.occupant===dead.id){h.occupant=null;h.mode='rent';} // передать некому — как было
 st.lost[dead.id]={old:1};
 const c=s.family17?.care136;if(c)st.care={key:careKey300(c),arc:null,old:1};
}

// ---------- Что произошло: следим за тем, что уже хранит игра ----------
function detect300(st,t){
 if(s.age<18){
  // Смерть родителя.
  for(const p of heroParents300())if(p.alive===false&&!st.lost[p.id]){
   st.lost[p.id]={t0:t,age:s.age,home:homeWith300(p)};
  }
  // Заключение родителя: начало срока и освобождение.
  for(const p of heroParents300().filter(p=>p.alive)){
   const a=st.jail[p.id];
   if(custody300(p)){
    const key=jailKey300(p.custody145);
    if(a?.key!==key)st.jail[p.id]={t0:t,key,age:s.age,home:homeWith300(p),why:crime300(p,p.custody145,t),total:p.custody145.life?null:Math.max(1,p.custody145.ends-t)};
   }else if(a&&!a.old&&a.rel==null)a.rel=t;
  }
  // Опека: бабушка или дедушка, приёмная семья, детский дом, усыновление; возвращение к родителю.
  const c=s.family17?.care136;
  if(c){
   const key=careKey300(c),prev=st.care;
   if(prev?.key!==key){
    const G=living(c.caregiverId),hist=s.family17?.careHistory139||[],before=hist[hist.length-2];
    if(['custodyReturn','healthReturn'].includes(c.reason)&&prev?.arc==='gp'&&c.previousId===prev.gid){
     st.ret={t0:t,pid:c.caregiverId,gid:prev.gid,reason:c.reason};st.care={key,arc:null,t0:t};
     for(const k of ['gp-01','gp-02','gp-03'])st.seen[k]??=t; // «Вас перевозят» и первые недели — уже не после возвращения
    }else if(c.kind==='relative'&&['Бабушка','Дедушка'].includes(G?.role)&&c.reason!=='runaway289'){
     if(prev?.arc==='gp'&&prev.gid===c.caregiverId)prev.key=key;
     else st.care={key,arc:'gp',gid:c.caregiverId,t0:t,age:s.age,reason:c.reason,moved:!!before&&before.city!==c.city};
    }else if(['foster','residential'].includes(c.kind)){
     if(prev?.arc==='fs'&&prev.gid===c.caregiverId)prev.key=key;
     else st.care={key,arc:'fs',gid:c.caregiverId,t0:t,age:s.age,kind:c.kind};
    }else if(c.kind==='adopted'&&c.reason==='adoption'){
     st.care={...(prev?.arc==='fs'?prev:{}),key,arc:'fs',gid:c.caregiverId,t0:prev?.arc==='fs'?prev.t0:t,adopt:t,kind:'adopted'};
    }else st.care={key,arc:null,t0:t};
   }
  }
  // «Попросили время» у бабушки — домой через несколько месяцев.
  const b=st.back;
  if(b&&t>=b.t){
   const P=living(b.pid),G=living(b.gid);delete st.back;
   if(P&&G&&s.housing?.occupant===G.id&&typeof availableCareAdult144==='function'&&availableCareAdult144(P)&&typeof placeChild140==='function'){
    placeChild140(P,G.id,'parent',b.reason||'custodyReturn');
    const cc=s.family17?.care136;if(cc)st.care={key:careKey300(cc),arc:null,t0:t};
    rec300('gp-13',{p:G,RF:forms300(G)},'Семья');
   }
  }
  // Родители берут ребёнка: решение — за несколько месяцев до рождения по плану братьев и сестёр 274.
  const z=s.siblings274;
  for(const q of z?.plan||[]){
   if(q.status!=='planned'||q.d300||q.tick<=t||q.tick-t>child300Cfg.adopt.ahead)continue;
   q.d300=1;
   const both=heroParents300().filter(p=>p.alive).length===2;
   const rate=adoptLand300.has(s.country)||kafala300.has(s.country)?child300Cfg.adopt.rate:child300Cfg.adopt.rateOther;
   if(!both||s.age<3||h300('adopt|'+q.tick)>=rate)continue;
   const [a0,a1]=child300Cfg.adopt.age,hi=Math.max(1,Math.min(a1,s.age-1)),lo=Math.min(a0,hi);
   q.adopt300={t,age:lo+Math.floor(h300('adoptAge|'+q.tick)*(hi-lo+1)),kaf:kafala300.has(s.country)};
   q.twins=false;
   st.sib={t0:t,plan:q.tick,pid:null,arr:null};
  }
 }else{
  const kids=kidsHome300();
  // Вдовство с детьми дома.
  for(const p of (s.people||[]).filter(p=>p.role==='Партнер'&&p.alive===false&&!st.wid[p.id])){
   const ks=kids.filter(k=>coParent300(k,p)&&k.age>=4&&k.age<18);
   st.wid[p.id]=ks.length?{t0:t}:{old:1};
  }
  // Приёмный ребёнок дома.
  for(const k of kids)if(adopted300(k)&&!st.ak[k.id])st.ak[k.id]={t0:t,a0:k.age};
  // Ребёнок у бабушки (289).
  for(const k of (s.people||[]).filter(p=>p.alive&&['Ребенок','Сын','Дочь'].includes(p.role)))
   if(typeof awayLong289==='function'&&awayLong289(k)&&!st.away[k.id])st.away[k.id]={t0:t};
  // Бывший партнёр с общим ребёнком: заключение (раз в год, тот же шанс, что у родителей героя-ребёнка) и освобождение.
  for(const X of (s.people||[]).filter(p=>p.role==='Бывший партнер')){
   const a=st.ex[X.id],term=X.custody145;
   if(a&&a.rel==null&&(!X.alive||term?.v300&&term.status==='serving'&&Number.isFinite(term.ends)&&term.ends<=t)){
    a.rel=t;
    if(X.alive&&term){term.status='released';if(typeof parentHealthNews143==='function')parentHealthNews143(X,'Освобождение близкого','Срок заключения завершился.');}
    continue;
   }
   if(!X.alive||term?.status==='serving'||term?.status==='pending'||t%12!==0)continue;
   if(!kids.some(k=>coParent300(k,X)))continue;
   if(h300('ex|'+X.id+'|'+t)>=child300Cfg.ex.rate)continue;
   const serious=h300('exS|'+X.id+'|'+t)<child300Cfg.ex.serious,m=exMonths300(serious,'exM|'+X.id+'|'+t);
   X.custody145={status:'serving',serious,life:false,hearing:t,ends:t+m,v300:1};
   st.ex[X.id]={t0:t,total:m,why:crime300(X,X.custody145,t)};
  }
 }
}

// ---------- Сцены: что пора показать ----------
// Сцена в своём окне месяцев (a…b от события); запас до конца окна — для порядка, когда сцен сразу несколько.
let slack300=99;
function due300(st,id,d,a,b){const ok=st.seen[id]==null&&d>=a&&d<=b;if(ok)slack300=b-d;return ok;}
function gap300(st,arc,m){return tick300()-(st.last[arc]??-99)>=m;}
function friend300(){
 return (s.people||[]).filter(p=>p.alive&&['Друг','Знакомый'].includes(p.role)&&Math.abs((p.age||0)-s.age)<=3&&local300(p)&&(p.bond||0)>=25)
  .sort((a,b)=>(b.role==='Друг')-(a.role==='Друг')||(b.bond||0)-(a.bond||0))[0]||null;
}
function winterNow300(){const m=s.clock?.month??0;return ['au','za','br'].includes(s.country)?[5,6,7].includes(m):[11,0,1].includes(m);}
// Новый партнёр родителя после смерти другого: союз family27 с тем, кто не ваш родитель, начатый после утраты.
function newPartner300(R,since){
 if(!R||!['Мать','Отец'].includes(R.role))return null;
 const u=(s.family27?.unions||[]).find(u=>u.status==='together'&&[u.a,u.b].includes(R.id)&&(u.since??0)>=since);
 const o=u?living(u.a===R.id?u.b:u.a):null;
 return o&&!['Мать','Отец'].includes(o.role)?o:null;
}
// Ребёнок героя-ребёнка: окно ставится с 6 лет, записи — с любого возраста (ls-12 — с 4).
function kidScene300(st,t){
 const age=s.age,win=age>=6,out=[];
 const R=adult300(),RF=forms300(R),RN=RF||nameF300(R);
 // 5.1 Смерть родителя.
 for(const [id,a] of Object.entries(st.lost)){
  if(a.old||a.done)continue;
  const d=t-a.t0,L=s.people.find(p=>p.id===id);
  if(!L||d>40){a.done=1;continue;}
  const o={p:R,q:L,RF:RN,LF:cases300[L.role],Y:years(age)},fam=!!RF&&family300();
  if(!a.r12&&d>=1&&d<=12&&age>=4&&fam&&winterNow300()){if(rec300('ls-12',o,'Семья'))a.r12=1;}
  if(!a.r13&&d>=4&&d<=8&&age>=9&&fam&&(a.chores||h300('chores|'+id)<.3)){if(rec300('ls-13',o,'Семья'))a.r13=1;}
  if(!a.r14&&d>=12&&R&&RF){a.r14=1;const b=R.bond||0;if(b>=60)rec300('ls-14',o,'Семья');else if(b<=35)rec300('ls-15',o,'Семья');}
  if(!win)continue;
  const push=(kind,pid)=>out.push({type:'ls300',kind,ref300:id,personId:pid??R?.id,sl:slack300});
  if(age<=12&&due300(st,'ls-01',d,0,2)&&fam)push('ls-01');
  else if(age>=13&&due300(st,'ls-02',d,0,2))push('ls-02');
  else if(due300(st,'ls-03',d,1,3))push('ls-03');
  else if(due300(st,'ls-04',d,1,4)&&s.school)push('ls-04');
  else if(due300(st,'ls-05',d,2,5)&&a.home&&fam)push('ls-05');
  else if(due300(st,'ls-06',d,1,12)&&R&&typeof pov298==='function'&&pov298().step>=1)push('ls-06');
  else if(due300(st,'ls-07',d,3,6)&&a.home&&fam)push('ls-07');
  else if(due300(st,'ls-08',d,6,9)&&RF)push('ls-08');
  else if(due300(st,'ls-09',d,1,13)&&fam&&(s.clock?.month??-1)===(s.birthMonth??0))push('ls-09');
  else if(due300(st,'ls-10',d,6,40)&&RF){const W=newPartner300(R,a.t0);if(W)out.push({type:'ls300',kind:'ls-10',ref300:id,personId:R.id,q300:W.id,sl:slack300});}
 }
 // 6.1 Тюрьма родителя.
 for(const [id,a] of Object.entries(st.jail)){
  if(a.old||a.done)continue;
  const L=living(id);if(!L){a.done=1;continue;}
  const d=t-a.t0,o={p:L,q:R,RF,LF:cases300[L.role],X:a.age>=10?fill300(extra300.whyRecord,{X:crimeZa300(a,L)}):''};
  // Родитель жил не с вами (после развода, в другом городе) — запись без «тапочек у двери», ареста при вас нет.
  if(!a.r11){if(rec300(a.home===false?'jl11far':'jl-11',o,'Семья'))a.r11=1;}
  if(a.rel!=null){
   const dr=t-a.rel;
   if(win&&a.home!==false&&due300(st,'jl-10',dr,0,2)&&t-a.t0>=3){out.push({type:'jl300',kind:'jl-10',ref300:id,personId:id,sl:slack300});}
   if(!a.r12&&dr>=6&&dr<=8&&s.housing?.occupant===id){if(rec300('jl-12',{q:L,LF:cases300[L.role]},'Семья'))a.r12=1;}
   if(dr>9)a.done=1;
   continue;
  }
  if(!a.r14&&d>=12&&d<=14){if(rec300('jl-14',o,'Семья'))a.r14=1;}
  if(!win)continue;
  const push=kind=>out.push({type:'jl300',kind,ref300:id,personId:id,sl:slack300});
  const late=gap300(st,'jl',child300Cfg.jail.later);
  // Арест, разговор и суд — раньше остальных сцен (и раньше сцен переезда к бабушке): окно месяцев «0» в порядке.
  if(age<=12&&a.home&&due300(st,'jl-01',d,0,1)){push('jl-01');out[out.length-1].sl=0;}
  else if(age>=13&&a.home&&due300(st,'jl-02',d,0,1)){push('jl-02');out[out.length-1].sl=0;}
  else if(due300(st,'jl-03',d,1,3)&&R){push('jl-03');out[out.length-1].sl=0;}
  else if(due300(st,'jl-04',d,2,4)&&R&&(a.total==null||a.total>=6)){push('jl-04');out[out.length-1].sl=0;}
  else if(!late)continue;
  else if(due300(st,'jl-05',d,3,10))push('jl-05');
  else if(due300(st,'jl-07',d,2,14)&&s.school&&age>=7)push('jl-07');
  else if(due300(st,'jl-09',d,2,24)&&R&&typeof pov298==='function'&&pov298().step>=1)push('jl-09');
  else if(due300(st,'jl-06',d,4,14))push('jl-06');
  else if(due300(st,'jl-08',d,6,36)&&age>=12&&s.school&&RF&&gap300(st,'jl',child300Cfg.jail.serious))push('jl-08');
 }
 // 3.1 Опека бабушки или дедушки.
 const ret=st.ret;
 if(ret&&!ret.done){
  const d=t-ret.t0;
  if(d>3)ret.done=1;
  else if(win&&living(ret.pid)&&living(ret.gid)&&s.housing?.occupant===ret.pid)out.push({type:'gp300',kind:'gp-09',ref300:ret.gid,personId:ret.gid,q300:ret.pid,sl:0});
 }
 const cr=st.care;
 if(cr?.arc==='gp'&&!cr.old){
  const G=living(cr.gid),d=t-cr.t0;
  if(G&&s.housing?.occupant===G.id){
   const GF=forms300(G),o={p:G,RF:GF,X:s.school&&age>=6?' '+(cr.moved?extra300.newSchool:extra300.sameSchool):''};
   if(!cr.r10&&(!win||!['loss','custody','illness'].includes(cr.reason))){if(rec300('gp-10',o,'Семья'))cr.r10=1;}
   if(!cr.r11&&d>=6&&d<=8){if(rec300('gp-11',o,'Семья'))cr.r11=1;}
   const absent=absent300(),early=d<=child300Cfg.gp.early,ok=early||gap300(st,'gp',child300Cfg.gp.later);
   const push=(kind,extra={})=>out.push({type:'gp300',kind,ref300:G.id,personId:G.id,sl:slack300,...extra});
   const sick=G.parentHealth143?.status==='active'?String(G.parentHealth143.due):null;
   if(win){
    if(due300(st,'gp-01',d,0,3)&&['loss','custody','illness'].includes(cr.reason))push('gp-01');
    else if(due300(st,'gp-02',d,1,5))push('gp-02');
    else if(due300(st,'gp-03',d,2,7)&&s.school)push('gp-03');
    else if(sick&&age>=10&&cr.sick!==sick&&(st.cnt['gp-06']||0)<child300Cfg.maxRepeat)push('gp-06',{sick300:sick,sl:1});
    else if(!ok){}
    else if(due300(st,'gp-08',d,2,8)&&formal300.has(s.country))push('gp-08');
    else if(rep300(st,'gp-04',12,d>=3)&&(G.age||0)>=60&&fin300(G.finance17?.incomeRatio??.3)<=.5)push('gp-04');
    else if(rep300(st,'gp-05',6,d>=2)&&absent)push('gp-05',{q300:absent.id});
    else if(rep300(st,'gp-07',12,d>=4))push('gp-07');
   }
  }
 }
 // 4.2 Приёмная семья, детский дом, усыновление.
 if(cr?.arc==='fs'&&!cr.old){
  const G=living(cr.gid),d=t-cr.t0;
  if(G&&s.housing?.occupant===G.id){
   if(!cr.r15&&!win&&age>=4&&cr.kind!=='residential'){if(rec300('fs-15',{p:G},'Семья'))cr.r15=1;}
   if(win){
    if(due300(st,'fs-10',d,0,3)&&cr.kind!=='adopted')out.push({type:'fs300',kind:'fs-10',ref300:G.id,personId:G.id,sl:slack300});
    else if(cr.adopt!=null&&age>=8&&(due300(st,'fs-11',t-cr.adopt,0,4)||cr.again!=null&&t>=cr.again&&t-cr.again<=2&&!cr.again2))out.push({type:'fs300',kind:'fs-11',ref300:G.id,personId:G.id,sl:2});
    else if(due300(st,'fs-12',d,3,24)&&age>=8&&age<=15&&s.school&&cr.kind!=='residential')out.push({type:'fs300',kind:'fs-12',ref300:G.id,personId:G.id,sl:slack300});
   }
  }
 }
 // 4.1 Родители берут ребёнка.
 const sb=st.sib;
 if(sb&&!sb.done){
  const P=(typeof parents17==='function'?parents17():[]).filter(local300)[0];
  if(sb.pid==null){
   if(t>sb.plan+1)sb.done=1;
   else if(win&&age<=17&&P&&due300(st,'fs-01',t-sb.t0,0,3))out.push({type:'sib300',kind:'fs-01',ref300:P.id,personId:P.id,sl:slack300});
  }else{
   const N=living(sb.pid),d=t-sb.arr;
   if(!N||d>14)sb.done=1;
   else{
    if(!sb.r08&&d>=12){if(rec300('fs-08',{p:N},'Семья'))sb.r08=1;}
    if(win&&local300(N)){
     const push=kind=>out.push({type:'sib300',kind,ref300:N.id,personId:N.id,sl:slack300});
     if(due300(st,'fs-02',d,0,2))push('fs-02');
     else if(due300(st,'fs-03',d,1,2))push('fs-03');
     else if(due300(st,'fs-05',d,1,4)&&N.age>=3&&P)push('fs-05');
     else if(due300(st,'fs-04',d,2,5)&&N.age>=4&&age<=15)push('fs-04');
     else if(due300(st,'fs-06',d,3,12)&&N.age>=6&&age>=7&&age<=15&&s.school)push('fs-06');
    }
   }
  }
 }
 return out;
}
// Повторяющаяся сцена: раз в every мес., не больше maxRepeat раз.
function rep300(st,id,every,cond){slack300=99;return !!cond&&(st.cnt[id]||0)<child300Cfg.maxRepeat&&tick300()-(st.seen[id]??-999)>=every;}
// Родитель, которого нет рядом, пока вы у бабушки: под стражей или живёт в другом городе (жив).
function absent300(){
 return heroParents300().filter(p=>p.alive&&(custody300(p)||!local300(p))).sort((a,b)=>custody300(b)-custody300(a))[0]||null;
}
function reachable300(p){return !!p&&p.alive&&!custody300(p)&&!p.parentHealth143?.careUnavailableUntil;}

// Герой-родитель.
function kin300(){return (s.people||[]).filter(p=>p.alive&&['Мать','Отец','Брат','Сестра','Бабушка','Дедушка'].includes(p.role)&&local300(p)&&(p.bond||0)>=35);}
function parScene300(st,t){
 const out=[],kids=kidsHome300();
 if(!kids.length)return out;
 const g=gap300(st,'par',child300Cfg.par.gap);
 // 5.2 Вдовство.
 for(const [id,a] of Object.entries(st.wid)){
  if(a.old||a.done)continue;
  const d=t-a.t0,X=s.people.find(p=>p.id===id);
  const ks=kids.filter(k=>coParent300(k,X)).sort((x,y)=>x.age-y.age);
  if(!X||!ks.length||d>14){a.done=1;continue;}
  if(!a.r07&&d>=1&&d<=6&&ks.length===1&&kids.length===1){if(rec300('lsp-07',{p:ks[0],Y:years(s.age)},'Семья'))a.r07=1;}
  if(!a.r08&&d>=2&&d<=4){const H=kin300()[0];if(H&&forms300(H)){if(rec300('lsp-08',{p:H,RF:forms300(H)},'Семья'))a.r08=1;}}
  const pick=(lo,hi)=>ks.find(k=>k.age>=lo&&k.age<=hi);
  const push=(kind,K)=>out.push({type:'lsp300',kind,ref300:id,personId:K.id});
  let K;
  if(due300(st,'lsp-01',d,0,1)&&(K=pick(6,12)))push('lsp-01',K);
  else if(!g){}
  else if(due300(st,'lsp-02',d,1,4)&&(K=pick(4,10)))push('lsp-02',K);
  else if(due300(st,'lsp-03',d,1,4))push('lsp-03',ks[0]);
  else if(due300(st,'lsp-04',d,3,12)&&(K=pick(9,17)))push('lsp-04',K);
  else if(due300(st,'lsp-05',d,11,13)&&(K=pick(5,17)))push('lsp-05',K);
 }
 // 6.2 Бывший партнёр в заключении.
 for(const [id,a] of Object.entries(st.ex)){
  if(a.done)continue;
  const X=living(id),d=t-a.t0;
  if(!X||a.rel!=null||d>48){a.done=1;continue;}
  const ks=kids.filter(k=>coParent300(k,X)).sort((x,y)=>x.age-y.age);if(!ks.length)continue;
  const LF=parentForms300(X);
  if(!a.r07){if(rec300('jlp-07',{p:ks[0],q:X,LF},'Семья'))a.r07=1;}
  if(!a.r08&&d>=36&&d<=42){if(rec300('jlp-08',{p:ks[0]},'Семья'))a.r08=1;}
  const pick=(lo,hi)=>ks.find(k=>k.age>=lo&&k.age<=hi);
  const push=(kind,K)=>out.push({type:'jlp300',kind,ref300:id,personId:K.id});
  let K;
  if(due300(st,'jlp-01',d,0,1)&&(K=pick(5,12)))push('jlp-01',K);
  else if(!g){}
  else if(due300(st,'jlp-04',d,1,12)&&typeof povp298==='function'&&povp298().step>=1)push('jlp-04',ks[0]);
  else if(due300(st,'jlp-02',d,2,8)&&(K=pick(6,17)))push('jlp-02',K);
  else if(due300(st,'jlp-03',d,3,12)&&(K=pick(7,15)))push('jlp-03',K);
 }
 // 4.3 Приёмный ребёнок.
 for(const [id,a] of Object.entries(st.ak)){
  if(a.old||a.done)continue;
  const K=living(id),d=t-a.t0;
  if(!K||!kids.includes(K)||K.age>=16){a.done=1;continue;}
  if(!a.r07&&d>=12&&d<=24){if(rec300('fsp-07',{p:K},'Семья'))a.r07=1;}
  const push=(kind,extra={})=>out.push({type:'fsp300',kind,ref300:id,personId:K.id,...extra});
  if(K.age>=3&&due300(st,'fsp-01',d,1,2))push('fsp-01');
  else if(!g){}
  else if(K.age>=3&&due300(st,'fsp-02',d,1,3))push('fsp-02');
  else if(K.age>=3&&due300(st,'fsp-03',d,2,5))push('fsp-03');
  else if(kids.some(x=>x!==K&&!adopted300(x)&&x.age>=6)&&due300(st,'fsp-04',d,2,24)){const B=kids.find(x=>x!==K&&!adopted300(x)&&x.age>=6);push('fsp-04',{personId:B.id,q300:K.id});}
  else if((a.a0??9)<=4&&K.age>=5&&K.age<=10&&st.seen['fsp-05']==null&&!a.f05&&h300('fsp05|'+id+'|'+t)<child300Cfg.fsp05)push('fsp-05');
  else if(d>=24&&K.age>=5&&K.age<=15&&st.seen['fsp-06']==null&&t%12===(a.t0%12)&&h300('fsp06|'+id+'|'+t)<child300Cfg.fsp06)push('fsp-06');
 }
 // 3.2 Ребёнок у бабушки (289).
 for(const [id,a] of Object.entries(st.away)){
  if(a.old||a.done)continue;
  const K=living(id),d=t-a.t0;
  if(!K||!(typeof awayLong289==='function'&&awayLong289(K))){a.done=1;continue;}
  const G=living(K.teen289?.away?.gid)||(s.people||[]).find(p=>p.alive&&['Мать','Отец'].includes(p.role));
  const GF=G?cases300[G.gender==='m'?'Дедушка':'Бабушка']:cases300['Бабушка'];
  if(!a.r05&&d>=1&&d<=6){if(rec300('gpp-05',{p:K,RF:GF},'Семья'))a.r05=1;}
  if(g&&rep300(st,'gpp-02',4,d>=2))out.push({type:'gpp300',kind:'gpp-02',ref300:id,personId:K.id,g300:G?.gender||'f'});
 }
 return out;
}

// ---------- Ход месяца ----------
function month300(){
 if(!s||s.dead||!s.clock)return;
 const st=st300(),t=tick300();
 if(st.mt===t)return;
 st.mt=t;
 if(!st.init){init300(st);if(!st.mig300)migrate300(st);return;} // мягкий вход: месяц первой загрузки
 if(!st.mig300)migrate300(st);
 detect300(st,t);
 const list=s.age<18?kidScene300(st,t):parScene300(st,t);
 if(!list.length||busy300())return;
 // Несколько сцен сразу (утрата и переезд к бабушке в один месяц) — первой та, чьё окно месяцев кончается раньше.
 const x=list.map((y,i)=>({y,i})).sort((a,b)=>(a.y.sl??99)-(b.y.sl??99)||a.i-b.i)[0].y;
 delete x.sl;
 s.pending.push({...x,t});
}
autonomousMonth=function(...args){
 const out=B300.autonomousMonth.apply(this,args);
 try{month300();}catch(e){window.__err300=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Окна ----------
function shown300(q){
 const st=st300(),t=tick300();
 if(q.shown300!=null)return;
 q.shown300=t;st.seen[q.kind]=t;st.cnt[q.kind]=(st.cnt[q.kind]||0)+1;
 const arc={ls300:'ls',jl300:'jl',gp300:'gp',fs300:'fs',sib300:'sib'}[q.type]||'par';st.last[arc]=t;
}
function opt300(row,o,fn,ex={}){
 const [l,h,why]=row,dis=!!ex.disabled;
 return {label:fill300(ex.label??l,o),hint:dis?(fill300(ex.why??why??'',o)||undefined):(fill300(ex.hint??h,o)||undefined),disabled:dis,hidden:!!ex.hidden,fn};
}
function gigOk300(){try{return typeof gigMenu298==='function'&&typeof gigWhy298==='function'&&!gigWhy298()&&!(typeof gigActive298==='function'&&gigActive298());}catch(e){return false;}}
function petWord300(){
 const mine=(s.pets||[]).filter(p=>p.alive&&(typeof petAtHome183!=='function'||petAtHome183(p)));
 if(mine.some(p=>p.kind==='cat'))return extra300.talk.cat;
 if(mine.some(p=>p.kind==='dog'))return extra300.talk.dog;
 return extra300.talk.other;
}
// Окно героя-ребёнка.
function winKid300(q){
 if(!s||s.age<6||s.age>=18)return null;
 const st=st300(),t=tick300(),T=texts300[q.kind];if(!T)return null;
 const R=adult300(),RF=forms300(R),done=()=>{};
 let o={p:R,RF:RF||nameF300(R),Y:years(s.age)},opts=[];
 const O=(i,fn,ex)=>opt300(T.opts[i],o,fn,ex);
 switch(q.type){
  case 'ls300':{
   const a=st.lost[q.ref300],L=s.people.find(p=>p.id===q.ref300);
   if(!a||!L||L.alive!==false)return null;
   o={...o,q:L,LF:cases300[L.role]};
   const F=friend300();
   switch(q.kind){
    case 'ls-01':if(!RF||!family300())return null;o.X=extra300.lostQuote[L.gender==='f'?'f':'m'];
     opts=[O(0,()=>mood300(1)),O(1,()=>rel300(R,{trust:2})),O(2,()=>mood300(-1)),O(3,()=>rel300(R,{affection:1}))];break;
    case 'ls-02':opts=[O(0,()=>rel300(R,{affection:1})),O(1,()=>mood300(-1)),O(2,()=>rel300(R,{affection:2,trust:1}),{hidden:!RF})];break;
    case 'ls-03':o.X=extra300.mourning[white300.has(s.country)?'white':'black'];
     opts=[O(0,()=>mood300(-1)),O(1,done),O(2,()=>rel300(R,{affection:2}),{hidden:!RF})];break;
    case 'ls-04':opts=[O(0,()=>mood300(1)),O(1,done),O(2,()=>rel300(F,{affection:2}),{disabled:!F})];break;
    case 'ls-05':if(!RF||!a.home||!family300())return null;
     opts=[O(0,done),O(1,()=>{rel300(R,{affection:1});try{remember(R,'отдали вам на память вещь '+L.name);}catch(e){}}),O(2,()=>mood300(1))];break;
    case 'ls-06':if(!R)return null;o.X=(s.clubs19?.memberships||[]).some(m=>m.status==='active')?'секции':'лишнего';
     opts=[O(0,()=>{rel300(R,{trust:1});mood300(-1);}),O(1,()=>{a.chores=1;rel300(R,{trust:3});grades300(-1);}),O(2,done)];break;
    case 'ls-07':if(!RF||!a.home||!family300())return null;
     opts=[O(0,()=>rel300(R,{affection:4})),O(1,done),O(2,()=>rel300(R,{affection:3,trust:2}))];break;
    case 'ls-08':if(!RF)return null;
     opts=[O(0,()=>rel300(R,{trust:2})),O(1,()=>rel300(F,{trust:2}),{disabled:!F}),O(2,()=>mood300(3),{disabled:!psych300.has(s.country)})];break;
    case 'ls-09':if(!RF||!family300())return null;
     opts=[O(0,()=>mood300(1)),O(1,()=>rel300(R,{affection:2})),O(2,()=>mood300(-1))];break;
    case 'ls-10':{if(!RF)return null;const W=living(q.q300);if(!W)return null;o.q=W;
     opts=[O(0,()=>rel300(W,{affection:1})),O(1,()=>rel300(R,{strain:3})),O(2,()=>rel300(R,{strain:5,affection:-2}))];break;}
    default:return null;
   }
   break;
  }
  case 'jl300':{
   const a=st.jail[q.ref300],L=living(q.ref300);
   if(!a||!L)return null;
   o={...o,p:L,q:L,LF:cases300[L.role]};
   const inside=custody300(L);
   if(q.kind!=='jl-10'&&!inside)return null;
   if(q.kind==='jl-10'&&inside)return null;
   switch(q.kind){
    case 'jl-01':if(a.home===false)return null;opts=[O(0,()=>mood300(-2)),O(1,()=>{rel300(L,{affection:1});mood300(-2);}),O(2,()=>rel300(R,{trust:1}),{disabled:!RF})];break;
    case 'jl-02':if(a.home===false)return null;opts=[O(0,()=>rel300(L,{affection:2})),O(1,()=>{try{remember(L,'вы оставили себе свитер');}catch(e){}}),O(2,()=>rel300(L,{affection:1}))];break;
    case 'jl-03':if(!R)return null;o.X=s.age>=10?fill300(extra300.why,{X:crimeZa300(a,L)}):'';
     opts=[O(0,()=>rel300(R,{trust:1})),O(1,done),O(2,()=>mood300(-1))];break;
    case 'jl-04':if(!R)return null;o.X=term300(a.total);
     opts=[O(0,()=>rel300(R,{trust:1})),O(1,done),O(2,()=>mood300(1))];break;
    case 'jl-05':opts=[O(0,()=>rel300(L,{affection:2})),O(1,()=>rel300(L,{trust:1})),O(2,()=>rel300(L,{affection:3}),{disabled:glass300.has(s.country)})];break;
    case 'jl-06':if(!RF)return null;opts=[O(0,()=>rel300(L,{affection:2})),O(1,done),O(2,()=>rel300(R,{trust:1}))];break;
    case 'jl-07':opts=[O(0,()=>{mood300(-1);a.told='truth';a.cls=t;}),O(1,()=>{mood300(1);a.told='trip';a.cls=t;}),O(2,()=>{mood300(-1);a.cls=t;})];break;
    case 'jl-08':{if(!RF)return null;const w=crimes300.words[a.why]||crimes300.words.theft,f=L.gender==='f';o.X=fill300(extra300.kidSays[f?'f':'m'],{Z:w.who[f?1:0]});
     opts=[O(0,()=>grades300(-1)),O(1,()=>grades300(-2)),O(2,()=>mood300(-1))];break;}
    case 'jl-09':if(!R)return null;
     opts=[O(0,()=>{rel300(R,{affection:2});grades300(-1);}),O(1,()=>{if(gigOk300())gigMenu298();},{disabled:s.age<12||!gigOk300(),why:s.age<12?undefined:'Подработки рядом нет'}),O(2,()=>mood300(-1))];break;
    case 'jl-10':{o.X=s.age>=13&&(a.total==null||a.total>=24)?fill300(extra300.tall,{LF:cases300[L.role]}):'';
     opts=[O(0,()=>rel300(L,{affection:4})),O(1,()=>rel300(L,{affection:1})),O(2,()=>rel300(L,{affection:1,trust:1}))];break;}
    default:return null;
   }
   break;
  }
  case 'gp300':{
   const G=living(q.ref300);if(!G)return null;
   const GF=forms300(G);if(!GF)return null;
   o={...o,p:G,RF:GF};
   if(q.kind==='gp-09'){
    // Устарело (вернули давно, «Остаться» уже выбрали) — не приходит.
    const P=living(q.q300),R0=st300().ret;if(!P||s.housing?.occupant!==P.id||!R0||R0.done||R0.pid!==P.id||tick300()-R0.t0>3)return null;
    o.q=P;o.LF=cases300[P.role];
    const can=typeof availableCareAdult144==='function'&&availableCareAdult144(G)&&typeof placeChild140==='function';
    const stay=(back)=>{
     const r=s.family17?.care136?.reason||'custodyReturn';
     // «Остаться» — долгосрочная опека; «Попросить время» — своя причина 'wait300' («Ещё немного у бабушки» в «Досье»).
     placeChild140(G,P.id,'relative',back?'wait300':'longTerm');
     const c=s.family17?.care136;if(c){if(!back)c.longTerm149=true;st.care={key:careKey300(c),arc:'gp',gid:G.id,t0:st.care?.t0??t,old:0,r10:1,r11:1,reason:back?'wait300':'longTerm'};}
     st.ret.done=1;
     if(back){st.back={pid:P.id,gid:G.id,t:t+3,reason:r};rec300('askTime',{p:G,q:P,RF:GF,LF:o.LF},'Семья');}
     else rec300('gp-12',{p:G,q:P,RF:GF,LF:o.LF},'Семья');
    };
    opts=[O(0,()=>{st.ret.done=1;rec300('gp-13',{p:G,RF:GF},'Семья');rel300(P,{affection:2});}),
     O(1,()=>{stay(false);rel300(P,{affection:-2});rel300(G,{affection:2});},{disabled:!can}),
     O(2,()=>{stay(true);rel300(G,{affection:1});},{disabled:!can})];
    break;
   }
   if(s.housing?.occupant!==G.id)return null;
   const L=absent300(),LF=L?cases300[L.role]:cases300['Мать'];
   o.LF=LF;o.q=L;
   switch(q.kind){
    case 'gp-01':{
     const r10=()=>{const cr=st.care;if(cr&&!cr.r10){if(rec300('gp-10',{p:G,RF:GF,X:cr.moved?extra300.newSchool:extra300.sameSchool},'Семья'))cr.r10=1;}};
     opts=[O(0,()=>{mood300(1);rel300(G,{affection:2});r10();}),O(1,()=>{mood300(-1);r10();}),O(2,()=>{rel300(G,{trust:2});r10();})];break;}
    case 'gp-02':opts=[O(0,()=>rel300(G,{affection:2})),O(1,()=>{rel300(G,{strain:2});mood300(1);}),O(2,()=>{mood300(-2);rel300(G,{strain:1});})];break;
    case 'gp-03':opts=[O(0,()=>rel300(G,{affection:2})),O(1,()=>mood300(-1)),O(2,done)];break;
    case 'gp-04':{
     const P=heroParents300().find(p=>p.alive&&reachable300(p))||null,amt=fin300(c()?.cost)*.01,pc=P&&typeof parentAvailable17==='function'?parentAvailable17(P):0;
     o.LF=P?cases300[P.role]:LF;o.q=P||L;
     opts=[O(0,()=>{mood300(-1);rel300(G,{trust:1});}),
      O(1,()=>{if(gigOk300())gigMenu298();},{disabled:s.age<12||!gigOk300(),why:s.age<12?undefined:'Подработки рядом нет'}),
      O(2,()=>{const x=Math.min(amt,pc);if(x>0){P.privateCash=Math.max(0,fin300(P.privateCash)-x/fin300(fxRate86(P.country)||1));G.privateCash=fin300(G.privateCash)+x/fin300(fxRate86(G.country)||1);rec300('sentMoney',{p:G,q:P,RF:GF,LF:o.LF},'Семья');}rel300(P,{affection:1});},
       {disabled:!P||pc<amt*.5,why:P?'Сейчас у {LG} нет свободных денег':undefined,hidden:!P&&!L})];
     break;}
    case 'gp-05':{const A=living(q.q300);if(!A)return null;o.q=A;o.LF=cases300[A.role];
     opts=[O(0,()=>{mood300(2);rel300(A,{trust:2});}),O(1,done),O(2,()=>{rel300(A,{affection:-3});mood300(-1);})];break;}
    case 'gp-06':{if(!(G.parentHealth143?.status==='active'))return null;const P=heroParents300().find(p=>p.alive&&reachable300(p))||null;o.q=P||L;o.LF=P?cases300[P.role]:LF;
     if(st.care)st.care.sick=q.sick300;
     opts=[O(0,()=>rel300(G,{affection:2,trust:1})),O(1,()=>{rel300(P,{affection:1});rel300(G,{affection:1});},{disabled:!P,hidden:!P&&!L}),O(2,()=>rel300(G,{affection:1}))];break;}
    case 'gp-07':opts=[O(0,()=>rel300(G,{affection:2})),O(1,()=>rel300(G,{affection:2,trust:1})),O(2,()=>{rel300(G,{affection:3});try{remember(G,'вы записали рецепт');}catch(e){}})];break;
    case 'gp-08':opts=[O(0,()=>{rel300(G,{affection:2});rec300('gp-14',o,'Семья');}),O(1,()=>rec300('gp-14',o,'Семья'))];break;
    default:return null;
   }
   break;
  }
  case 'fs300':{
   const G=living(q.ref300);if(!G||s.housing?.occupant!==G.id)return null;
   o={...o,p:G};
   const care=st.care;
   switch(q.kind){
    case 'fs-10':{const r=()=>{if(st.care?.kind!=='residential')rec300('fs-15',o,'Семья');};opts=[O(0,()=>{rel300(G,{affection:2});r();}),O(1,r),O(2,()=>{rel300(G,{strain:1});r();})];break;}
    case 'fs-11':{
     if(s.family17?.care136?.kind!=='adopted')return null;
     const sur=String(G.surname||String(G.name||'').split(' ').slice(1).join(' ')).trim();
     const mine=sur&&typeof genderSurname256==='function'?(()=>{try{return genderSurname256(sur,s.gender,G.country)||sur;}catch(e){return sur;}})():sur;
     o.X=mine||'';
     const after=()=>{if(care){care.again2=care.again!=null?1:care.again2;}rec300('fs-16',o,'Семья');};
     opts=[O(0,()=>{if(mine){if(typeof setName271==='function')setName271(s,s.name,[mine]);else s.surname=mine;}after();},{disabled:!mine,why:'Фамилия не записана'}),O(1,after),
      O(2,()=>{if(care){if(care.again==null)care.again=t+12;else care.again2=1;}},{hidden:care?.again!=null})];
     break;}
    case 'fs-12':opts=[O(0,()=>mood300(1)),O(1,()=>mood300(h300('joke|'+t)<.6?1:-2)),O(2,done)];break;
    default:return null;
   }
   break;
  }
  case 'sib300':{
   const sb=st.sib;if(!sb)return null;
   if(q.kind==='fs-01'){
    const P=living(q.ref300);if(!P||sb.pid!=null)return null;
    const both=(typeof parents17==='function'?parents17():[]).filter(local300);
    if(both.length<2)return null;
    o={...o,p:P};
    opts=[O(0,()=>{for(const x of both)rel300(x,{affection:1});}),O(1,()=>mood300(-1)),O(2,done)];
    break;
   }
   const N=living(q.ref300);if(!N||N.id!==sb.pid||!local300(N))return null;
   o={...o,p:N,N:nm300(N)};
   const P=adult300(),PF=forms300(P);
   switch(q.kind){
    case 'fs-02':opts=[O(0,()=>rel300(N,{affection:3})),O(1,()=>{rel300(N,{affection:2});mood300(1);}),O(2,()=>rel300(N,{trust:2}))];break;
    case 'fs-03':{const w=petWord300();o.X=w[0];o.Z=w[1];opts=[O(0,()=>rel300(N,{affection:2,trust:2})),O(1,()=>rel300(N,{affection:3})),O(2,()=>rel300(P,{trust:1}))];break;}
    case 'fs-04':opts=[O(0,()=>rel300(N,{strain:1,trust:1})),O(1,()=>rel300(N,{affection:-2})),O(2,()=>rel300(N,{affection:4}))];break;
    case 'fs-05':if(!PF)return null;o.RF=PF;opts=[O(0,()=>rel300(N,{affection:3,trust:2})),O(1,()=>rel300(N,{trust:1})),O(2,done)];break;
    case 'fs-06':opts=[O(0,()=>rel300(N,{affection:2})),O(1,()=>rel300(N,{affection:3})),O(2,()=>mood300(1))];break;
    default:return null;
   }
   break;
  }
  default:return null;
 }
 shown300(q);
 let text=fill300(T.text,o);
 if(q.kind==='fs-11'&&!o.X)text=text.replace(/ — \./,'.');
 return {title:cap300(fill300(T.title,o)),text:cap300(text),opts};
}
// Окно героя-родителя.
function winPar300(q){
 if(!s||s.age<18)return null;
 const st=st300(),t=tick300(),T=texts300[q.kind];if(!T)return null;
 const K=living(q.personId),kids=kidsHome300();
 // Ребёнок у бабушки (289) не «дома» — у звонка своя проверка.
 if(!K||q.type!=='gpp300'&&!kids.includes(K))return null;
 let o={p:K,Y:years(K.age)},opts=[];
 const O=(i,fn,ex)=>opt300(T.opts[i],o,fn,ex),done=()=>{},kin=kin300();
 switch(q.type){
  case 'lsp300':{
   const X=s.people.find(p=>p.id===q.ref300);if(!X||X.alive!==false)return null;
   o.LF=parentForms300(X);o.q=X;
   switch(q.kind){
    case 'lsp-01':opts=[O(0,()=>rel300(K,{trust:4})),O(1,()=>{rel300(K,{trust:2});for(const x of kin)rel300(x,{affection:1});},{disabled:!kin.length}),O(2,()=>rel300(K,{trust:-2}))];break;
    case 'lsp-02':opts=[O(0,()=>rel300(K,{trust:2})),O(1,()=>rel300(K,{affection:2})),O(2,()=>{rel300(K,{affection:3});mood300(1);})];break;
    case 'lsp-03':opts=[O(0,()=>{mood300(2);for(const x of kin)rel300(x,{affection:1});},{disabled:!kin.length}),O(1,()=>mood300(3)),O(2,()=>mood300(-2))];break;
    case 'lsp-04':opts=[O(0,()=>rel300(K,{affection:1})),O(1,()=>rel300(K,{trust:3})),O(2,()=>rel300(K,{affection:2}))];break;
    case 'lsp-05':opts=[O(0,()=>rel300(K,{affection:3})),O(1,()=>{rel300(K,{affection:2});for(const x of kin)rel300(x,{affection:1});},{disabled:!kin.length}),O(2,()=>rel300(K,{affection:-1}))];break;
    default:return null;
   }
   break;
  }
  case 'jlp300':{
   const X=living(q.ref300);if(!X||!custody300(X))return null;
   o.LF=parentForms300(X);o.q=X;
   switch(q.kind){
    case 'jlp-01':opts=[O(0,()=>rel300(K,{trust:3})),O(1,()=>rel300(K,{trust:-1})),O(2,()=>rel300(K,{trust:1}))];break;
    case 'jlp-02':opts=[O(0,()=>{rel300(K,{affection:2});rel300(X,{affection:2});}),O(1,()=>rel300(K,{affection:-1})),O(2,()=>rel300(K,{trust:2}))];break;
    case 'jlp-03':opts=[O(0,()=>rel300(K,{trust:1})),O(1,done),O(2,()=>rel300(K,{affection:-1}))];break;
    case 'jlp-04':{const fam=(typeof parents17==='function'?parents17():[]).filter(p=>p.alive);
     opts=[O(0,()=>{rel300(X,{affection:-2});mood300(-1);}),O(1,()=>{try{if(typeof setStrategy40==='function'&&finance40().strategy!=='frugal')setStrategy40('frugal');}catch(e){}mood300(-1);}),
      O(2,()=>{if(typeof familyFinance17==='function')familyFinance17();},{disabled:!fam.length||typeof familyFinance17!=='function'})];break;}
    default:return null;
   }
   break;
  }
  case 'fsp300':{
   switch(q.kind){
    case 'fsp-01':opts=[O(0,()=>rel300(K,{trust:2})),O(1,()=>rel300(K,{trust:1})),O(2,()=>rel300(K,{affection:2}))];break;
    case 'fsp-02':opts=[O(0,()=>rel300(K,{trust:1})),O(1,()=>rel300(K,{trust:3})),O(2,done)];break;
    case 'fsp-03':opts=[O(0,()=>rel300(K,{trust:2})),O(1,()=>rel300(K,{affection:2})),O(2,()=>rel300(K,{affection:2}))];break;
    case 'fsp-04':{const A=living(q.q300);if(!A||!kids.includes(A))return null;o.q=A;
     opts=[O(0,()=>rel300(K,{trust:2})),O(1,()=>rel300(K,{affection:-1})),O(2,()=>rel300(K,{affection:3}))];break;}
    case 'fsp-05':{const a=st.ak[q.ref300];
     opts=[O(0,()=>{rel300(K,{trust:4});rec300('fsp-08',o,'Семья');}),O(1,()=>rel300(K,{trust:1})),O(2,()=>{if(a)a.f05=1;})];break;}
    case 'fsp-06':opts=[O(0,done),O(1,()=>rel300(K,{trust:2})),O(2,done)];break;
    default:return null;
   }
   break;
  }
  case 'gpp300':{
   if(!(typeof awayLong289==='function'&&awayLong289(K)))return null;
   o.RF=cases300[q.g300==='m'?'Дедушка':'Бабушка'];
   opts=[O(0,()=>rel300(K,{affection:2})),O(1,()=>rel300(K,{affection:1})),O(2,()=>rel300(K,{trust:1}))];
   break;
  }
  default:return null;
 }
 shown300(q);
 return {title:cap300(fill300(T.title,o)),text:cap300(fill300(T.text,o)),opts};
}
const win300={ls300:winKid300,jl300:winKid300,gp300:winKid300,fs300:winKid300,sib300:winKid300,
 lsp300:winPar300,jlp300:winPar300,fsp300:winPar300,gpp300:winPar300};
// Карточка 273: текст — подписью сверху, варианты — главными кнопками (серые — с причиной).
function show300(title,text,opts){
 const vis=(opts||[]).filter(o=>o&&!o.hidden).map(o=>o.label);
 if(typeof nextCard273!=='undefined'&&vis.length){
  nextCard273={kind:'child300',area:'Семья',build:()=>({rows:[],need:[],more:[],main:vis.slice(),foot:[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function openWin300(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{st300();v=win300[q.type]?.(q)||null;}catch(e){window.__err300=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.filter(o=>!o.hidden).map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err300=String(e&&e.stack||e);console.error(e);}}}));
 return show300(v.title,v.text,opts);
}

// ---------- Запись о смерти родителя у ребёнка (ls-11) ----------
// nextYear пишет «Умерла Имя Фамилия — Мать, 38 лет. Причина смерти: …». Ребёнку до 18 — текстом ls-11 (без причины и
// пересказа): та же запись, заголовок прежний (по нему её находят «Важное», 277 и fixes2757).
log=function(title,text,tag,...rest){
 try{
  if(s&&!s.dead&&s.age<18&&tag==='Утрата'&&typeof title==='string'&&/^Умерл?а? /.test(title)){
   const name=title.replace(/^Умерл?а? /,''),p=(s.people||[]).find(x=>x.alive===false&&x.name===name&&['Мать','Отец'].includes(x.role));
   if(p)text=cap300(fill300(records300['ls-11'][1],{q:p,LF:cases300[p.role]}));
  }
 }catch(e){console.error(e);}
 return B300.log.call(this,title,text,tag,...rest);
};

// ---------- Родители берут ребёнка: младший брат или сестра по плану 274 приходит приёмным ----------
if(B300.siblingBirth274){
 siblingBirth274=function(q,quiet,...rest){
  const A=q?.adopt300;
  if(!A||!s||s.dead)return B300.siblingBirth274.call(this,q,quiet,...rest);
  const kids=B300.siblingBirth274.call(this,q,true,...rest)||[];
  try{
   const t=tick300(),st=st300();
   for(const p of kids){
    const age=Math.max(1,Math.min(A.age,Math.max(1,s.age-1)));
    p.age=age;p.birthYear=s.year-age;p.adopted49=true;p.kafala300=!!A.kaf||undefined;
    p.birth49={...(p.birth49||{}),method:'adoption'};
    if(p.bio27){p.bio27.born=t-age*12;p.bio27.adopted=true;}
   }
   const N=kids[0];
   // Запись «Новый человек дома» — и без сцен (состояние 300 потеряно, продолжение): приёмный ребёнок не появляется молча.
   if(N){if(st.sib&&st.sib.pid==null){st.sib.pid=N.id;st.sib.arr=t;}rec300('fs-07',{p:N,Y:years(N.age)},'Семья');}
  }catch(e){window.__err300=String(e&&e.stack||e);console.error(e);}
  return kids;
 };
}

// ---------- Мысли (277.1) ----------
const srcs300=['gp300','sib300','care300','ls300','jl300','gpp300','fsp300','lsp300','jlp300'];
function th300(id,o){return fill300(thoughts300[id],o);}
function thoughtCands300(){
 const st=s.child300,t=tick300(),out=[];if(!st?.init)return out;
 const add=(src,sub,w,make,key=sub)=>out.push({src,key:src+':'+key,w,make:()=>({...make(),sub})});
 if(s.age<18){
  const R=adult300(),RF=forms300(R);
  const cr=st.care;
  if(cr?.arc==='gp'&&!cr.old){
   const G=living(cr.gid);
   if(G&&s.housing?.occupant===G.id){
    const GF=forms300(G);
    if(GF&&t-cr.t0>=6)add('gp300','mt-06',1,()=>({text:th300('mt-06',{q:G,RF:GF}),pid:G.id}));
    const L=heroParents300().find(p=>p.alive&&!custody300(p)&&!local300(p));
    if(L&&t-cr.t0>=2)add('gp300','mt-07',1,()=>({text:th300('mt-07',{q:L,LF:cases300[L.role]}),pid:L.id}));
   }
  }
  if(cr?.arc==='fs'&&cr.kind==='adopted'){
   const G=living(cr.gid),M=heroParents300().find(p=>p.alive===false);
   if(G&&M)add('care300','mt-09',.7,()=>({text:th300('mt-09',{q:M}),pid:G.id}));
  }
  const sb=st.sib;
  if(sb?.pid&&!sb.done&&t-sb.arr>=1&&t-sb.arr<=6){const N=living(sb.pid);if(N)add('sib300','mt-08',1,()=>({text:th300('mt-08',{p:N}),pid:N.id}));}
  for(const [id,a] of Object.entries(st.lost)){
   if(a.old||a.done||!R)continue;
   const d=t-a.t0,L=s.people.find(p=>p.id===id);if(!L)continue;
   if(d>=2&&d<=24&&d!==11)add('ls300','mt-10',1,()=>({text:th300('mt-10',{LF:cases300[L.role]}),pid:R.id}),'mt-10:'+id);
   if(d===11&&RF)add('ls300','mt-11',1.5,()=>({text:th300('mt-11',{RF}),pid:R.id}),'mt-11:'+id);
  }
  for(const [id,a] of Object.entries(st.jail)){
   if(a.old||a.done||a.rel!=null||!RF)continue;
   const d=t-a.t0;
   if(d>=2)add('jl300','mt-12',1,()=>({text:th300('mt-12',{RF}),pid:R.id}),'mt-12:'+id);
   if(a.cls!=null&&t-a.cls>=1&&t-a.cls<=6)add('jl300','mt-13',1,()=>({text:th300('mt-13'),pid:R.id}),'mt-13:'+id);
  }
  return out;
 }
 const kids=kidsHome300();
 for(const [id,a] of Object.entries(st.away)){
  if(a.old||a.done)continue;const K=living(id);
  if(K&&t-a.t0>=2)add('gpp300','mtp-04',1,()=>({text:th300('mtp-04',{p:K}),pid:K.id}),'mtp-04:'+id);
 }
 for(const [id,a] of Object.entries(st.ak)){
  if(a.old||a.done)continue;const K=living(id),d=t-a.t0;
  if(K&&kids.includes(K)&&K.age>=3&&d>=2&&d<=4)add('fsp300','mtp-05',1,()=>({text:th300('mtp-05',{p:K}),pid:K.id}),'mtp-05:'+id);
 }
 for(const [id,a] of Object.entries(st.wid)){
  if(a.old||a.done)continue;const X=s.people.find(p=>p.id===id),d=t-a.t0;
  const K=X&&kids.filter(k=>coParent300(k,X))[0];
  if(K&&d>=6&&d<=36)add('lsp300','mtp-06',1,()=>({text:th300('mtp-06',{LF:parentForms300(X)}),pid:K.id}),'mtp-06:'+id);
 }
 for(const [id,a] of Object.entries(st.ex)){
  if(a.done||a.rel!=null)continue;const X=living(id);
  const K=X&&kids.filter(k=>coParent300(k,X)&&k.age>=5&&k.age<=12)[0];
  if(K&&custody300(X)&&t-a.t0>=1)add('jlp300','mtp-07',1,()=>({text:th300('mtp-07',{p:K,LF:parentForms300(X)}),pid:K.id}),'mtp-07:'+id);
 }
 return out;
}
function acts300(cur){
 const B=extra300.btn,p=cur.pid!=null?living(cur.pid):null,out=[];
 if(!p||typeof meetingsMenu53!=='function')return out;
 try{
  const go=label=>out.push({label,fn:()=>meetingsMenu53(p.id)});
  const RF=forms300(p);
  switch(cur.sub){
   case 'mt-06':go(B.help);break;
   case 'mt-07':go(fill300(B.call,{LF:cases300[p.role]}));break;
   case 'mt-08':go(B.play);break;
   case 'mt-09':go(B.talk);break;
   case 'mt-10':case 'mt-13':go(RF?fill300(B.talkR,{RF}):B.talk);break;
   case 'mt-11':go(RF?fill300(B.withR,{RF}):B.talk);break;
   case 'mt-12':go(RF?fill300(B.askR,{RF}):B.talk);break;
   case 'mtp-04':go(fill300(B.callKid,{p}));break;
   case 'mtp-05':go(B.table);break;
   case 'mtp-06':go(fill300(B.callN,{p}));break;
   case 'mtp-07':go(fill300(B.talkKid,{p}));break;
  }
 }catch(e){console.error(e);}
 return out;
}
function still300(cur){
 const st=s?.child300,t=tick300();if(!st)return false;
 const kidSide=['gp300','sib300','care300','ls300','jl300'].includes(cur.src);
 if(kidSide!==(s.age<18))return false;
 const p=cur.pid!=null?living(cur.pid):null;if(!p)return false;
 switch(cur.sub){
  case 'mt-06':case 'mt-07':return st.care?.arc==='gp'&&!!living(st.care.gid)&&s.housing?.occupant===st.care.gid;
  case 'mt-08':return !!st.sib?.pid&&local300(p);
  case 'mt-12':case 'mt-13':return Object.values(st.jail).some(a=>!a.old&&!a.done&&a.rel==null);
  case 'mtp-04':return typeof awayLong289==='function'&&awayLong289(p);
  case 'mtp-05':case 'mtp-06':return kidsHome300().includes(p);
  case 'mtp-07':return Object.entries(st.ex).some(([id,a])=>a.rel==null&&custody300(living(id)));
 }
 return true;
}
if(B300.candidateList2771){
 candidateList2771=function(...args){
  const out=B300.candidateList2771.apply(this,args);
  try{if(Array.isArray(out)&&s&&!s.dead&&s.child300)out.push(...thoughtCands300().filter(c=>{try{return acts300({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){window.__err300=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
if(B300.still2771){
 still2771=function(cur,...a){
  if(!srcs300.includes(cur?.src))return B300.still2771.call(this,cur,...a);
  try{return still300(cur);}catch(e){return true;}
 };
}
if(B300.acts2771){
 acts2771=function(cur,...a){
  if(!srcs300.includes(cur?.src))return B300.acts2771.call(this,cur,...a);
  return acts300(cur);
 };
}

// ---------- Продолжение жизни (274) ----------
// Новый герой — своё состояние; умерший прежний герой — свежая утрата: у несовершеннолетнего ребёнка — сцены 5.1, у
// партнёра с детьми дома — 5.2 (остальное, что уже было, — без сцен задним числом).
if(B300.transformLife274){
 transformLife274=function(F,O,R,deceasedId,...rest){
  const out=B300.transformLife274.call(this,F,O,R,deceasedId,...rest);
  try{if(F)F.child300={v:1,init:false,carry:deceasedId??null};}catch(e){window.__err300=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
