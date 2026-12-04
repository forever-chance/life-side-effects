'use strict';
// Сборка 277.1 «Мысли» (docs/plans/277/plan.md, раздел 3; просьбы владелицы 8, 67, 61 — docs/handoff/owner-requests-2511.md).
// Подключается после gate277b.js, последним перед bootstrap61.js: мысль — не окно и не запись, шлюзу её прятать
// не нужно, а пункт «Ожидают ответа» должен встать поверх всех прежних обёрток списка. Таблицы — director277-data.js
// (класс thought, noticeClass277.thought2771, freqTable277.thought2771, thought277), тексты — thoughts2771-data.js.
//
// 1. Мысль героя — шестой класс «мысль»: короткая фраза в «ёлочках» с 1–2 кнопками, ведущими в существующие окна игры,
//    и «Отмахнуться». Видна пунктом «Ожидают ответа» (и в верхней полосе, когда ждать больше нечего): третьей строкой,
//    чтобы не заслонять настоящие решения. Время не останавливает. Одна за раз, не чаще раза в 2 месяца («спокойно» — 3),
//    шанс месяца по темпу; живёт 1–2 месяца и тихо уходит. В «Историю» не пишется: запись — только у того, что
//    сделано по кнопке. «×» в списке — как «Отмахнуться», тема (вид мысли) молчит 3 месяца. До 14 лет мыслей нет.
// 2. «Тяжёлый месяц» (habits78, контекст stress) больше не окно, а мысль-соблазн «эх, вот бы закурить» с кнопкой
//    «Закурить»/«Выпить» (та же useHabit78) и «Не сейчас»: раз в 3–4 месяца, только в настоящий тяжёлый период.
//    Окна «Перекур с коллегами» и «Ещё по одной?» не тронуты.
// 3. Привычка сама (просьба 67): в тяжёлый период (настроение, усталость, утрата близкого, безработица) взрослый
//    герой иногда сам немного курит или выпивает — без окна, той же useHabit78 (деньги, сила привычки, здоровье —
//    habits261); чаще, если привычка уже была или рядом пьют и курят. Сила 3 («вошло в привычку») — мысль
//    «Мдаа… кажется, это уже привычка» с «Бросить» (пауза habits78 → ломка habits261 при зависимости) и «Не сейчас».
// 4. Желания людей: в карточке человека (people2731) при доверии от 50 — «Давно хочет …» (p.want, personalWants);
//    желание изредка меняется (раз в несколько лет, по зерну жизни).
// 5. Ценности — без шкалы и без штрафов (решение 30.11): ничего не вводится.
// Случайные числа игры модуль не тратит: выбор, шанс и вариант текста — h2752 (зерно жизни + месяц, источник, id).

const thoughtsBase2771={autonomousMonth,decisionItems24,decisionRecord24,decisionActive24,openDecision24,quickDismiss59,
 dismissLabel270:typeof dismissLabel270==='function'?dismissLabel270:null,topic270:typeof topic270==='function'?topic270:null};
const thoughtKind2771='thought2771';
const childRoles2771=['Ребенок','Сын','Дочь']; // хранимые роли — без ё (ниже closeRoles2771 — тоже)

function tick2771(){return s?.clock?.ticks??0;}
function h2771(key){return typeof h2752==='function'?h2752('2771|'+key):.5;}
function pickH2771(list,key){return list?.length?list[Math.floor(h2771(key)*list.length)%list.length]:undefined;}
function thoughts2771(){
 if(!s)return null;
 if(!s.thoughts2771){
  const t=tick2771();
  // Старое сохранение: питомцы, которых уже нет, — давно (мысль о них не придёт); первая работа — только у тех,
  // у кого её ещё не было (не у продолжившего чужую жизнь и не после 25); переезд и «без пары» считаются с этого месяца.
  for(const p of s.pets||[])if(p&&!p.alive&&p.died2771==null)p.died2771=-9999;
  // Дети, которые уже живут отдельно, уехали «давно»: «на новом месте» о них не скажется.
  const away={};for(const p of s.people||[])if(p?.alive&&childRoles2771.includes(p.role)&&p.age>=17&&far2771(p))away[p.id]=-9999;
  s.thoughts2771={v:1,cur:null,last:-99,n:0,own:{},hard:0,tempt:-99,jobless:null,single:null,tired:null,away,
   arrived:{c:s.country,t},home:null,habit:{},first:(s.job||jobsBefore2771()||s.continuedFrom274||s.age>=25)?-1:null,since:t,mt:null,
   st:{shown:0,acted:0,gone:0,auto:0,waved:0}};
 }
 const st=s.thoughts2771;
 st.own??={};st.habit??={};st.st??={shown:0,acted:0,gone:0,auto:0,waved:0};
 return st;
}
// Работ раньше не было вовсе: ни нынешней, ни прежних (path16().experience.employment — закончившиеся места).
function jobsBefore2771(){try{return (path16()?.experience?.employment||[]).length>0;}catch(e){return false;}}
// Жильё сейчас (город, район, вид владения, объект): мысль о районе снимается сразу после переезда, не со следующим месяцем.
function homeKey2771(){const h=s?.housing;return h?[h.city,h.area,h.mode,h.propertyId||''].join('|'):'';}
// Связались с человеком после того, как пришла мысль (в тот же месяц — тоже): последний контакт позже того, что был
// при появлении мысли (cur.c0; у мысли без него — месяц до неё).
function contactAfter2771(p,cur){return contact2771(p)>(cur.c0??(cur.seen??cur.t)-1);}
function tempoKey2771(){const f=s?.catalog245?.frequency;return ['rare','normal','frequent'].includes(f)?f:'normal';}
function she2771(){return s?.gender==='f';}
function fill2771(text,o={}){
 const who=o.pet||o.p||null,fem=o.pet?o.pet.sex38==='f':o.p?o.p.gender==='f':false;
 return String(text)
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she2771()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fem?f:m)
  .replace(/\{N\}/g,who?.name||'').replace(/\{X\}/g,o.X??'').replace(/\{G\}/g,o.G??'').replace(/\{Y\}/g,o.Y??'');
}
function text2771(kind,key,o){return fill2771(pickH2771(thoughtTexts2771[kind]||[''],'text|'+key),o);}
function yearsWord2771(n){return thoughtYears2771[n]||(typeof years==='function'?years(n):n+' лет');}
function relative2771(p){try{return typeof relative2757==='function'?relative2757(p):typeof kin27==='function'&&kin27(p);}catch(e){return false;}}
function contact2771(p){
 try{if(typeof contactTick27527==='function')return contactTick27527(p);}catch(e){}
 return Number.isFinite(p?.contactTick05)?p.contactTick05:-Infinity;
}
function far2771(p){
 if(!p)return false;
 if(p.country!==s.country)return true;
 try{return typeof personCity62==='function'&&personCity62(p)!==residenceCity();}catch(e){return false;}
}
function home2771(p){return s.housing?.occupant===p?.id||!!p?.cohabit&&p.role==='Партнер'||(typeof childLocal55==='function'&&p&&childRoles2771.includes(p.role)&&p.age<18&&childLocal55(p));}
// Действие из «Найти действие» (navigation24): та же функция и та же причина недоступности.
let actions2771=null; // список «Найти действие» на время одного подбора мыслей (candidates2771)
function action2771(id){
 try{return (actions2771||new Map(actionCatalog24().map(a=>[a.id,a]))).get(id)||null;}catch(e){return null;}
}
function why2771(id){const a=action2771(id);return !a?'Сейчас недоступно':a.reason||'';}
function launch2771(id){if(typeof launchAction24==='function')launchAction24(id);}
// 296: когда вы в последний раз вернулись из поездки — конец закрытой поездки (не командировки и не «Отпуска дома»).
// travel52().lastEnd для этого не годится: travelEndMonth52 ставит его каждый месяц, и без поездки, — «давно не ездили»
// и «тянет в дорогу» (277.2) не наступали никогда.
// Поездка по обязанности — на прощание (funeral27523) и на повод родни (occasion54) — не «уехать куда угодно»: не в счёт.
function tripEnd2771(){
 let e=-1;const inv=new Map((s?.familyTravel53?.invitations||[]).map(q=>[q?.id,q]));
 for(const t of s?.travel52?.trips||[]){
  if(!t||!['completed','interrupted'].includes(t.status)||t.business54||t.stayHome86||!Number.isFinite(t.closed))continue;
  const q=t.invite53?inv.get(t.invite53):null;
  if(q&&(q.occasion54||q.funeral27523)||t.occasion54||t.funeral27523)continue;
  e=Math.max(e,t.closed);
 }
 return e;
}

// Утрата близкого — семья (родители, партнёр, дети, братья и сёстры, супруг), бабушка и дедушка — при близости от 50,
// остальные — от 70; дальняя родня из древа (двоюродные, тёти) без близости тяжёлым периодом не считается.
const closeRoles2771=['Мать','Отец','Партнер','Ребенок','Сын','Дочь','Брат','Сестра'];
function close2771(p){return closeRoles2771.includes(p?.role)||!!p?.married&&p.role!=='Друг'||['Бабушка','Дедушка'].includes(p?.role)&&(p.bond||0)>=50||(p?.bond||0)>=70;}
// ---------- Тяжёлый период ----------
// Тяжёлый период — то, что случилось, а не фон: настроение упало (за три месяца на 25 и ниже 40), утрата близкого
// за полгода, расставание за полгода, без работы от 3 до 18 месяцев, неоплаченные счета или минус — первый год,
// усталость от 85 — первые полгода подряд (у тех, кто годами перегружен, это уже фон). Постоянно низкое настроение само по себе причиной не считается: у многих жизней оно годами у нуля,
// и тогда тяжёлым был бы каждый месяц. Тяжёлый месяц для соблазна — две причины или одна второй месяц подряд (st.hard).
function hard2771(){
 const st=thoughts2771(),t=tick2771(),why=[];
 if(!s||s.dead)return why;
 const moods=st.moods||[];
 if(s.mood<40&&moods.length&&Math.max(...moods)-s.mood>=25)why.push('mood');
 if(st.tired!=null&&t-st.tired<6)why.push('tired');
 if((s.people||[]).some(p=>!p.alive&&p.died54&&t-p.died54.tick>=0&&t-p.died54.tick<6&&close2771(p)))why.push('loss');
 if(st.breakup!=null&&t-st.breakup<6)why.push('breakup');
 if(st.jobless!=null&&t-st.jobless>=3&&t-st.jobless<18)why.push('jobless');
 if(st.bills!=null&&t-st.bills<12)why.push('bills');
 return why;
}

// ---------- 3. Привычка сама ----------
function autoHabit2771(why){
 if(s.age<18||s.dead||!why.length||typeof useHabit78!=='function')return null;
 const A=thought277.auto,hs=habits78(),t=tick2771();
 const kinds=['smoke','drink'].filter(k=>{const h=hs[k];return h&&!h.mode&&h.strength<3&&h.used!==t;});
 if(!kinds.length)return null;
 // Тянет к тому, что уже было; если не было ничего — по зерну жизни.
 const past=k=>(hs[k].strength||0)+(hs[k].years261||0)+(hs[k].used!=null?.5:0);
 kinds.sort((a,b)=>past(b)-past(a));
 const kind=past(kinds[0])>(kinds[1]?past(kinds[1]):-1)?kinds[0]:pickH2771(kinds,'autoKind|'+t);
 const h=hs[kind];
 let p=A.base*why.length;
 if((h.strength||0)>0||(h.years261||0)>=.5||h.used!=null&&t-h.used<=24)p*=A.had;
 const company=kind==='drink'?hs.social!=null&&t-hs.social<=2:!!(s.job&&!s.job.suspended28);
 if(company)p*=A.company;
 p=Math.min(A.cap,p);
 if(h2771('auto|'+t+'|'+kind)>=p)return null;
 if(!(s.cash>=habitCost78(kind)))return null; // без окна и без «в бюджете нет …»
 if(!useHabit78(kind))return null;
 thoughts2771().st.auto++;
 return kind;
}

// ---------- 1. Источники мыслей ----------
// Каждый кандидат: src (вид, он же тема для «×»), key (тот же человек или питомец молчит own[src] месяцев), w — вес,
// make() — текст и данные для кнопок. Условие — только по тому, что игра хранит; без доступного действия мысли нет.
function candidates2771(){
 try{actions2771=new Map(actionCatalog24().map(a=>[a.id,a]));}catch(e){actions2771=null;}
 try{return candidateList2771();}finally{actions2771=null;}
}
function candidateList2771(){
 const st=thoughts2771(),t=tick2771(),out=[],adult=s.age>=18;
 const add=(src,key,w,make)=>out.push({src,key:src+':'+key,w,make});
 const people=s.people||[];
 for(const p of people){
  if(!p||p.id==='player')continue;
  if(p.alive){
   const since=t-contact2771(p);
   if(adult&&s.age>=45&&['Внук','Внучка'].includes(p.role)&&!home2771(p)&&since>=4&&(far2771(p)||since>=12))
    add('grandchild',p.id,1,()=>({text:text2771(p.age<18?'grandchildYoung':'grandchild',p.id+'|'+t,{p}),pid:p.id,seen:t,c0:contact2771(p)}));
   if(adult&&childRoles2771.includes(p.role)&&p.age>=17&&!home2771(p)&&far2771(p)&&since>=4){
    // «На новом месте» — первые два года после отъезда; учёба — пока учится.
    const studying=!!p.bio27?.study,fresh=t-(st.away?.[p.id]??-9999)<24;
    add('child',p.id,1,()=>({text:text2771(studying?'childStudy':fresh?'child':'childAway',p.id+'|'+t,{p}),pid:p.id,seen:t,c0:contact2771(p)}));
   }
   if(adult&&['Мать','Отец'].includes(p.role)&&p.age>=70&&!home2771(p)&&!['parents','host'].includes(s.housing?.mode)&&since>=(far2771(p)?4:6))
    add('parent',p.id,1,()=>({text:text2771(p.role==='Мать'?'mother':'father',p.id+'|'+t,{p,X:far2771(p)?'съездить':'зайти'}),pid:p.id,seen:t,c0:contact2771(p)}));
   if(s.age>=14&&p.role==='Друг'&&(p.bond||0)>=50&&since>=12&&!(typeof archived27527==='function'&&archived27527(p)))
    add('friend',p.id,1,()=>({text:text2771('friend',p.id+'|'+t,{p}),pid:p.id,seen:t,c0:contact2771(p)}));
  }else if(s.age>=14&&p.died54&&Number.isFinite(p.died54.tick)){
   const m=t-p.died54.tick,n=m/12;
   if(m>0&&m%12===0&&n<=30&&(close2771(p)||relative2771(p)&&(p.bond||0)>=50)){
    const G=anniversaryWho2771(p);
    if(G)add('anniversary',p.id,4,()=>({text:text2771('anniversary',p.id+'|'+t,{p,X:yearsWord2771(n),G}),pid:p.id}));
   }
  }
 }
 if(adult){
  // Долги: неоплаченные счета или минус — только первый год (дальше это уже фон, а не мысль).
  if(st.bills!=null&&t-st.bills<12&&(!why2771('creditors35')||!why2771('finance32')))
   add('debt','',1,()=>({text:text2771('debt',t),act:!why2771('creditors35')?'creditors35':'finance32'}));
  // Первая зарплата.
  if(st.first===null&&s.job&&(s.job.salary||0)>0&&t-(st.jobSeen??t)<=3&&!jobsBefore2771()&&!why2771('allocation40'))
   add('firstPay','',4,()=>({text:text2771('firstPay',t)}));
  // Давно без пары.
  if(s.age>=22&&s.age<=65&&s.orientation!=='ace'&&!currentPartner()&&s.mood<60&&st.single!=null&&t-st.single>=24&&!why2771('romance'))
   add('lonely','',.5,()=>({text:text2771('lonely',t)}));
  // Давно не ездили.
  if(s.age>=20&&typeof travel52==='function'){
   const last=Math.max(tripEnd2771(),st.since??t); // 296: конец настоящей поездки, не travel52().lastEnd (он ставится каждый месяц)
   if(t-last>=36&&s.cash>=(c().wage||0)/6&&!(typeof travelActive52==='function'&&travelActive52())&&!why2771('travel52'))add('travel','',1,()=>({text:text2771('travel',t)}));
  }
  // Район.
  const h=s.housing;
  if(h?.active&&['rent','own'].includes(h.mode)&&h.city===residenceCity()&&typeof housingSearch41==='function'&&!why2771('housing')){
   let road=0;try{road=s.job&&s.job.workplace?.city===h.city?commuteMinutes():0;}catch(e){road=0;}
   const kids=people.filter(p=>p.alive&&childRoles2771.includes(p.role)&&p.age<12&&home2771(p)).length;
   const stay=st.home?.t!=null?t-st.home.t:0;
   // 288: чем не нравится район — по его шуму, кражам, зелени и дороге (districtThought288); без районов — как раньше.
   const d288=typeof districtThought288==='function'?districtThought288(road,kids,stay):undefined;
   const kind=d288!==undefined?d288&&d288.kind:road>=55?'districtRoad':h.area==='center'&&kids?'districtKids':stay>=24&&s.mood<50?'district':null;
   if(kind)add('district','',1,()=>({hk:homeKey2771(),text:text2771(kind,t,{X:typeof roadWords288==='function'?roadWords288(road)/* 288: словами, без «62 минут» */:road>=55&&road<60?'почти час':road>=180?'три часа':road>=120?'два часа':road+' минут'}),op:h.mode==='own'?'buy':'rent',area:d288?d288.area:h.area==='center'?'suburb':'center'}));
  }
  // Давно на одной работе и устали.
  const job=s.job;
  if(job&&!job.suspended28&&(job.tenure||0)>=3&&s.age>=22&&s.age<=50&&((s.clock.fatigue??0)>=55||s.mood<50)&&typeof professions16!=='undefined'){
   const ids=Object.keys(thoughtCareers2771).filter(id=>id!==job.professionId&&professions16.some(p=>p.id===id));
   if(ids.length)add('career','',1,()=>{
    const id=pickH2771(ids,'career|'+t),prof=professions16.find(p=>p.id===id),forms=thoughtCareers2771[id].split('|');
    const X=forms.length>1&&she2771()?forms[1]:forms[0],n=Math.min(job.tenure,40);
    return {text:text2771('career',t,{X,Y:yearsWord2771(n)}),prof:id,req:prof?.required||null,job:job.professionId};
   });
  }
  // Своё дело из каталога страны (253): мечта, если есть деньги или давно надоела работа.
  if(s.age>=28&&s.age<=60&&typeof businessCatalog253!=='undefined'&&typeof enterpriseSpecialtyMenu153==='function'&&!why2771('enterprise152')
   &&!(typeof ownedEnterprises168==='function'&&ownedEnterprises168().length)){
   const name=countries[s.country]?.name,list=businessCatalog253.filter(e=>e.country===name&&enterpriseTypes152[e.type]);
   if(list.length){
    const wine=list.filter(e=>/винодельн/i.test(e.name)),e=wine.length&&h2771('wine|'+t)<.5?wine[0]:pickH2771(list,'biz|'+t);
    let q=null;try{q=enterpriseQuote152(e.type,e.id);}catch(err){q=null;}
    const tired=job&&(job.tenure||0)>=5&&(s.clock.fatigue??0)>=50;
    if(q&&(s.cash>=.3*(q.fee+q.reserve)||tired))
     add('business','',1,()=>({text:/винодельн/i.test(e.name)?text2771('wine',t):text2771('business',t,{X:e.name}),type:e.type,bz:e.id}));
   }
  }
  // Партнёр в другом городе или стране.
  const partner=currentPartner();
  if(partner&&!partner.cohabit&&far2771(partner))
   add('distance',partner.id,1,()=>({text:text2771('distance',t,{X:partner.country!==s.country?'в аэропорту':'на вокзале'}),pid:partner.id}));
 }
 // Нечем заняться вечерами.
 if(s.age>=14&&s.age<=45&&s.mood<65&&!why2771('clubs')){
  const on=(s.clubs19?.memberships||[]).some(m=>m.status==='active');
  let free=0;try{free=capacity()-totalHours();}catch(e){free=0;}
  if(!on&&free>=6)add('hobby','',1,()=>({text:text2771(s.age<18?'hobbyTeen':'hobby',t)}));
 }
 // Язык страны.
 if(s.age>=14&&typeof level16==='function'&&typeof country16!=='undefined'){
  const local=country16[s.country]?.[0],x=typeof path16==='function'?path16():null;
  if(local&&x&&!(x.native||[]).includes(local)&&level16(local)<3&&t-(st.arrived?.t??t)>=6&&lang16[local]
   &&!(s.clock.tasks||[]).some(q=>q.kind==='pathLanguage'&&q.language===local&&q.state!=='cancelled')&&!why2771('languages'))
   add('language',local,1,()=>({text:text2771('language',t,{X:lang16[local].toLowerCase()})}));
 }
 // Умерший питомец: не раньше двух месяцев и не позже трёх лет; о новом — не раньше полугода.
 for(const pet of s.pets||[]){
  if(!pet||pet.alive||!Number.isFinite(pet.died2771)||pet.died2771<0)continue;
  const m=t-pet.died2771;
  const kind=pet.kind==='cat'&&pet.sex38!=='f'?'catM':pet.kind;
  if(m>=2&&m<=36&&thoughtTexts2771[kind])add('pet',pet.id,1,()=>({text:text2771(kind,pet.id+'|'+t,{pet}),petId:pet.id}));
 }
 return out;
}

// Годовщина: кого не стало — в родительном, как пишет карточка (kinLabel2757 → kinGenitive2757); мама и папа —
// «мамы», «папы». Общие подписи («родственника», «партнёра близкого») мысли не дают.
function anniversaryWho2771(p){
 if(p.role==='Мать')return 'мамы';
 if(p.role==='Отец')return 'папы';
 let G='';try{G=typeof kinGenitive2757==='function'?kinGenitive2757(kinLabel2757(p)):'';}catch(e){G='';}
 return /родствен|близкого|знаком/i.test(G)?'':G;
}

// Соблазн и «это уже привычка».
function temptKind2771(){
 const hs=habits78(),score=k=>(hs[k].strength||0)+(hs[k].years261||0);
 const ok=['smoke','drink'].filter(k=>{const h=hs[k];return h&&!(h.strength>=3&&!h.mode)&&!(h.mode&&h.strength>=4);});
 if(!ok.length)return null;
 if(ok.length===2&&score('smoke')!==score('drink'))return score('smoke')>score('drink')?'smoke':'drink';
 return pickH2771(ok,'tempt|'+tick2771());
}
function habitDue2771(){
 if(s.age<18||typeof habits78!=='function')return null;
 const st=thoughts2771(),t=tick2771(),hs=habits78();
 for(const k of ['smoke','drink']){
  const h=hs[k];
  if(h&&h.strength>=3&&!h.mode&&(st.habit[k]==null||t-st.habit[k]>=thought277.own.habit))return k;
 }
 return null;
}

// ---------- Ход месяца ----------
// Условие мысли ещё в силе (иначе она снимается при показе и в месяце): счета оплачены, дело открыто, партнёр
// переехал, с человеком связались — мысль уходит. Только чтение: зовут и экраны.
function still2771(cur){
 const p=cur.pid!=null?s.people.find(x=>x.id===cur.pid):null,t=tick2771();
 try{
  switch(cur.src){
   case 'grandchild':case 'child':case 'parent':case 'friend':return !!p&&!home2771(p)&&!contactAfter2771(p,cur);
   case 'distance':return !!p&&p.alive&&currentPartner()?.id===p.id&&!p.cohabit&&far2771(p);
   case 'debt':{let b=s.cash<0;try{b=b||activeDebts().some(d=>d.type==='bill32');}catch(e){}return b;}
   case 'business':return !(typeof ownedEnterprises168==='function'&&ownedEnterprises168().length);
   case 'district':return homeKey2771()===cur.hk;
   case 'career':return !!s.job&&s.job.professionId===cur.job&&!s.job.suspended28;
   case 'firstPay':return !!s.job;
   case 'lonely':return !currentPartner();
   case 'travel':return !(typeof travel52==='function'&&(tripEnd2771()>=cur.t||travelActive52())); // 296: см. tripEnd2771
   case 'hobby':return !(s.clubs19?.memberships||[]).some(m=>m.status==='active');
   case 'language':{const l=String(cur.key||'').split(':')[1]||'';return !!l&&country16[s.country]?.[0]===l&&level16(l)<3;}
   case 'tempt':{const h=habits78()[cur.kind];return s.age>=18&&!!h&&!(h.strength>=3&&!h.mode);}
  }
 }catch(e){return true;}
 return true;
}
// ---------- 4. Желания людей: смена и настройка ----------
function wantsOn2771(){return !!wantChange2771.on&&!s?.thoughts2771?.wantsOff;}
function wantBusy2771(p){
 try{
  if(p.agency55?.plan)return true; // свой план (переезд, учёба, проект) — желание под ним не меняется
  if((typeof autonomy55==='function'?autonomy55().decisions||[]:[]).some(q=>q.person===p.id&&q.status==='offered'))return true;
  if((s.pending||[]).some(q=>q&&(q.id===p.id||q.personId===p.id)))return true;
  const trip=typeof travelActive52==='function'?travelActive52():null;
  if(trip&&JSON.stringify(trip).includes(p.id))return true;
  if(p.npcMove||(p.projectDue||0)>=s.year)return true; // идёт переезд или свой проект (chapter.js)
  // Окно о нём ждёт в шлюзе (отложенные 277b) или в расписании есть дело с ним («Переезд: Имя»).
  if((s.director277?.g?.held||[]).some(h=>h?.q&&(h.q.id===p.id||h.q.personId===p.id)))return true;
  if((s.clock?.tasks||[]).some(x=>x&&x.personId===p.id&&!['completed','cancelled'].includes(x.state)))return true;
  if(p.role==='Партнер'&&!p.cohabit)return true; // партнёр, с которым не живёте вместе: напряжение разлуки зависит от желания
 }catch(e){return true;}
 return false;
}
function wantsMenu2771(){
 const on=wantsOn2771();
 show('Желания людей','Раз в несколько лет близкие могут захотеть другого: пожить в другой стране, остаться рядом со своими, вырасти в профессии, сделать свой проект. От этого зависит, поедет ли человек с вами.',[
  {label:(on?'✓ ':'')+'Меняются со временем',hint:'Как в жизни',fn:()=>{thoughts2771().wantsOff=false;save();setTimeout(settings277,0);}},
  {label:(on?'':'✓ ')+'Больше не меняются',hint:'Новых перемен не будет; уже сменившиеся желания остаются',fn:()=>{thoughts2771().wantsOff=true;save();setTimeout(settings277,0);}}
 ]);
}
if(typeof settings277==='function'){
 const base=settings277;
 settings277=function(...a){
  const sh=show;
  show=function(title,text,opts,...rest){
   if(title==='Настройки'&&Array.isArray(opts)&&s&&wantChange2771.on){
    const i=opts.findIndex(o=>o?.label==='Закрыть'),o={label:'Желания людей · '+(wantsOn2771()?'меняются':'больше не меняются'),fn:()=>setTimeout(wantsMenu2771,0)};
    opts=i>=0?[...opts.slice(0,i),o,...opts.slice(i)]:[...opts,o];
   }
   return sh.call(this,title,text,opts,...rest);
  };
  try{return base.apply(this,a);}finally{show=sh;}
 };
}
// Продолжение жизни: настройка игрока переходит в новую жизнь, как темп и «удары судьбы» (fixes27530).
if(typeof transformLife274==='function'){
 const base=transformLife274;
 transformLife274=function(F,O,...rest){
  const out=base.call(this,F,O,...rest);
  try{if(F&&F===s&&O?.thoughts2771?.wantsOff){thoughts2771().wantsOff=true;}}catch(e){console.error(e);}
  return out;
 };
}

function valid2771(cur){
 if(!cur||!s||s.dead)return false;
 if(tick2771()>=cur.exp)return false;
 if(cur.pid!=null){const p=s.people.find(x=>x.id===cur.pid);if(!p)return false;if(cur.src!=='anniversary'&&!p.alive)return false;}
 if(cur.petId!=null&&!(s.pets||[]).some(x=>x.id===cur.petId))return false;
 if(cur.src==='habit'){const h=habits78()[cur.kind];if(!h||h.mode||h.strength<3)return false;}
 return still2771(cur);
}
function track2771(st,t){
 // Безработица, «без пары», переезд в другую страну, смена жилья, смерть питомца — от месяца, когда это замечено.
 const studying=typeof path16==='function'&&!!path16().study;
 if(s.age>=20&&s.age<65&&!s.job&&!studying)st.jobless??=t;else st.jobless=null;
 const partner=currentPartner();
 if(partner)st.single=null;else st.single??=t;
 // Расставание: в прошлом месяце пара была, теперь её нет или другая, а прежний человек жив.
 if(st.pair&&st.pair!==partner?.id&&s.people.some(p=>p.id===st.pair&&p.alive))st.breakup=t;
 st.pair=partner?.id||null;
 let owe=s.cash<0;try{owe=owe||typeof activeDebts==='function'&&activeDebts().some(d=>d.type==='bill32');}catch(e){}
 if(owe)st.bills??=t;else st.bills=null;
 if((s.clock?.fatigue??0)>=85)st.tired??=t;else st.tired=null;
 st.away??={};
 for(const p of s.people||[])if(p?.alive&&childRoles2771.includes(p.role)&&p.age>=17){if(far2771(p))st.away[p.id]??=t;else delete st.away[p.id];}
 if(st.arrived?.c!==s.country)st.arrived={c:s.country,t};
 const hk=homeKey2771();
 if(st.home?.k!==hk)st.home={k:hk,t};
 for(const p of s.pets||[])if(p&&!p.alive&&p.died2771==null)p.died2771=t;
 // Первая зарплата — в первые три месяца первой в жизни работы; закончилась или прошло больше — уже не первая.
 if(st.first===null){if(s.job){st.jobSeen??=t;if(t-st.jobSeen>3||jobsBefore2771())st.first=-1;}else if(jobsBefore2771())st.first=-1;}
 // 4. Желание человека изредка меняется: раз в год (в свой месяц) шанс 1/5, не раньше чем через 3 года после смены
 // (решение владелицы 01.12: можно, но отключаемо — «Помощь» → «Настройки» → «Желания людей»). Не меняется, пока
 // человек в плане переезда, в решении о переезде или в поездке с вами (wantBusy2771), и у партнёра, с которым вы
 // не живёте вместе: от p.want зависит его напряжение в разлуке (chapter.js) — разом оно прыгать не должно.
 if(wantsOn2771()&&typeof personalWants==='object'){
  const keys=Object.keys(personalWants);
  for(const p of s.people||[]){
   if(!p?.alive||p.age<18||!personalWants[p.want])continue;
   if(t%12!==Math.floor(h2771('wantm|'+p.id)*12)%12)continue;
   if(Number.isFinite(p.wantSince2771)&&t-p.wantSince2771<wantChange2771.gap)continue;
   if(h2771('want|'+p.id+'|'+t)>=wantChange2771.chance)continue;
   if(wantBusy2771(p))continue;
   const rest=keys.filter(k=>k!==p.want);
   p.want=pickH2771(rest,'wantk|'+p.id+'|'+t);p.wantSince2771=t;
  }
 }
}
function thoughtMonth2771(){
 if(!s||s.dead)return;
 const st=thoughts2771(),t=tick2771();
 if(st.mt===t)return;
 st.mt=t;
 track2771(st,t);
 const why=s.age>=18?hard2771():[];
 st.hard=why.length?(st.hard||0)+1:0;
 if(why.length){st.st.hardM=(st.st.hardM||0)+1;st.st.why??={};for(const w of why)st.st.why[w]=(st.st.why[w]||0)+1;}
 st.moods=[...(st.moods||[]),Math.round(s.mood)].slice(-3);
 autoHabit2771(why);
 if(st.cur&&!valid2771(st.cur)){st.cur=null;st.st.gone++;}
 if(s.age<14||st.cur)return;
 const T=thought277,gap=T.gap[tempoKey2771()]||2,z=typeof notices59==='function'?notices59().snoozed||{}:{};
 const muted=src=>(z[thoughtKind2771+':'+src]??-1)>t;
 if(t-st.last<gap)return;
 // «Это уже привычка» — как только место свободно, без шанса и темпа.
 const due=habitDue2771();
 if(due&&!muted('habit')){
  st.habit[due]=t;
  return open2771(st,{src:'habit',key:'habit:'+due,kind:due,text:fill2771(pickH2771(thoughtTexts2771[due==='smoke'?'habitSmoke':'habitDrink'],'habit|'+t))},t);
 }
 // Соблазн: только в настоящий тяжёлый период, раз в 3–4 месяца; шанс и темп его не учащают.
 if(s.age>=18&&(why.length>=2||why.length&&st.hard>=2)&&t>=st.tempt&&!muted('tempt')){
  const kind=temptKind2771();
  if(kind&&s.cash>=habitCost78(kind)){
   st.tempt=t+pickH2771(T.tempt,'temptGap|'+t);
   return open2771(st,{src:'tempt',key:'tempt',kind,text:fill2771(pickH2771(thoughtTexts2771[kind],'tempt|'+t))},t);
  }
 }
 const f=typeof freq277==='function'?freq277('thought2771'):1;
 if(h2771('roll|'+t)>=Math.min(T.cap,T.chance*f))return;
 const pool=candidates2771().filter(c=>!muted(c.src)&&(st.own[c.key]==null||t-st.own[c.key]>=(T.own[c.src]??12)));
 if(!pool.length)return;
 const sum=pool.reduce((n,c)=>n+c.w,0);let r=h2771('pick|'+t)*sum,c=pool[pool.length-1];
 for(const x of pool){r-=x.w;if(r<0){c=x;break;}}
 const made=c.make();
 if(!made?.text)return;
 st.own[c.key]=t;
 if(c.src==='firstPay')st.first=t;
 open2771(st,{...made,src:c.src,key:c.key},t);
}
function open2771(st,th,t){
 const life=thought277.life[h2771('life|'+t)<.5?0:1]||1;
 st.n=(st.n||0)+1;
 st.cur={...th,id:'th'+st.n,t,exp:t+life};
 st.last=t;st.st.shown++;
 return st.cur;
}
autonomousMonth=function(...args){
 const out=thoughtsBase2771.autonomousMonth.apply(this,args);
 try{thoughtMonth2771();}catch(e){window.__err2771=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Кнопки: существующие окна ----------
function acts2771(cur){
 const L=thoughtLabels2771,p=cur.pid!=null?s.people.find(x=>x.id===cur.pid):null,adult=s.age>=18;
 const go=(id,label)=>{const why=why2771(id);return {label,hint:why||undefined,disabled:!!why,fn:()=>launch2771(id)};};
 switch(cur.src){
  case 'tempt':return [{label:L[cur.kind],hint:money(habitCost78(cur.kind)),fn:()=>useHabit78(cur.kind)}];
  case 'habit':{const h=habits78()[cur.kind];return [{label:L.quit,hint:h?.strength>=4?'Пауза — первые месяцы будут тяжёлыми':'Пауза',fn:()=>{h.mode='pause';habitDetail78(cur.kind);}}];}
  case 'grandchild':case 'child':case 'parent':case 'friend':
   return p?.alive?[{label:L.contact,hint:'Общение и встречи',fn:()=>meetingsMenu53(p.id)}]:[];
  case 'anniversary':return p?[{label:L.remember,fn:()=>personDetail(p.id)}]:[];
  case 'pet':{
   const pet=(s.pets||[]).find(x=>x.id===cur.petId);if(!pet)return [];
   const list=[{label:L.remember,fn:()=>petDetails(pet.id)}];
   if(adult&&tick2771()-pet.died2771>=6)list.push({label:L.newPet,fn:()=>petMenu()});
   return list;
  }
  case 'business':return [{label:L.business+' · '+(enterpriseTypes152[cur.type]?.name||''),hint:why2771('enterprise152')||undefined,disabled:!!why2771('enterprise152'),fn:()=>enterpriseSpecialtyMenu153(cur.type)}];
  case 'distance':return p?.alive?[{label:L.distanceMove,fn:()=>householdMenu54()},{label:L.distanceTalk,fn:()=>meetingsMenu53(p.id)}]:[];
  // «Где учиться · профессия»: программы именно этой профессии (trainingMenu68 без профессии открыл бы парикмахера).
  case 'career':return [{label:L.study,hint:why2771('training68')||undefined,disabled:!!why2771('training68'),fn:()=>trainingMenu68(cur.prof)},go('vacancies58',L.vacancies)];
  case 'district':return [{label:L.district,hint:why2771('housing')||undefined,disabled:!!why2771('housing'),fn:()=>{
   housingSearch41(cur.op);
   if(typeof housingFilter27525==='function')housingFilter27525('area',cur.area);
  }}];
  case 'debt':return [go(cur.act||'finance32',L.debt)];
  case 'firstPay':return [go('allocation40',L.firstPay)];
  case 'lonely':return [go('romance',L.lonely)];
  case 'travel':return [go('travel52',L.travel)];
  case 'hobby':return [go('clubs',L.hobby)];
  case 'language':return [go('languages',L.language)];
 }
 return [];
}
function waveLabel2771(cur){return ['tempt','habit'].includes(cur?.src)?thoughtLabels2771.later:thoughtLabels2771.dismiss;}
function current2771(id){const st=s?.thoughts2771,cur=st?.cur;return cur&&(id==null||cur.id===id)&&valid2771(cur)?cur:null;}
// Отмахнуться (кнопка или «×»): мысль уходит; «×» ещё и заставляет тему молчать 3 месяца.
function wave2771(id,mute=false){
 const st=thoughts2771(),cur=current2771(id);
 if(!cur)return false;
 st.cur=null;st.st.waved++;
 if(mute&&typeof notices59==='function')notices59().snoozed[thoughtKind2771+':'+cur.src]=tick2771()+3;
 return true;
}
function openThought2771(id){
 const cur=current2771(id);
 if(!cur)return toast('Эта мысль уже прошла.');
 const st=thoughts2771();
 const acts=acts2771(cur).map(o=>({...o,fn:()=>{if(st.cur!==cur)return;st.cur=null;st.st.acted++;o.fn();}}));
 show('Мысль','«'+cur.text+'»',[...acts,{label:waveLabel2771(cur),fn:()=>{if(st.cur===cur)wave2771(cur.id);}}]);
}

// ---------- «Ожидают ответа» ----------
function item2771(){
 const cur=current2771();
 if(!cur)return null;
 return {ref:{kind:thoughtKind2771,id:cur.id},q:cur,title:'«'+cur.text+'»',note:'Мысль',expires:cur.exp};
}
let noThought2771=0; // карточка человека спрашивает «чего он ждёт» — мысли там нет
// После всех настоящих решений: в трёх видимых местах «Ожидают ответа» мысль не стоит, пока ждут они.
decisionItems24=function(...args){
 const list=thoughtsBase2771.decisionItems24.apply(this,args);
 if(!Array.isArray(list)||!s||s.dead)return list;
 const i=noThought2771?null:item2771();
 return i?[...list,i]:list;
};
// Верхняя полоса: мысль — только когда больше ничего не ждёт (strip270 ставит состояния здоровья в конец).
if(typeof waitingItems270==='function'){
 const base=waitingItems270;
 waitingItems270=function(...a){
  const items=base.apply(this,a);
  if(!Array.isArray(items))return items;
  const th=items.filter(i=>i?.ref?.kind===thoughtKind2771);
  return th.length?[...items.filter(i=>i?.ref?.kind!==thoughtKind2771),...th]:items;
 };
}
// Карточка человека: мысль о нём — не просьба («Ждёт вашего ответа»).
if(typeof asks2731==='function'){
 const base=asks2731;
 asks2731=function(...a){
  noThought2771++;
  try{return base.apply(this,a);}finally{noThought2771--;}
 };
}
decisionRecord24=function(ref,...a){return ref?.kind===thoughtKind2771?current2771(ref.id):thoughtsBase2771.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind===thoughtKind2771?!!current2771(ref.id):thoughtsBase2771.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){return kind===thoughtKind2771?openThought2771(id):thoughtsBase2771.openDecision24.call(this,kind,id,...a);};
quickDismiss59=function(kind,id,...a){
 if(kind!==thoughtKind2771)return thoughtsBase2771.quickDismiss59.call(this,kind,id,...a);
 const ok=wave2771(id,true);
 if(ok){save();render();}
 return ok;
};
if(thoughtsBase2771.dismissLabel270)dismissLabel270=function(ref,...a){return ref?.kind===thoughtKind2771?waveLabel2771(current2771(ref.id)):thoughtsBase2771.dismissLabel270.call(this,ref,...a);};
if(thoughtsBase2771.topic270)topic270=function(ref,q,...a){return ref?.kind===thoughtKind2771?thoughtKind2771+':'+(q?.src||''):thoughtsBase2771.topic270.call(this,ref,q,...a);};

// ---------- 4. Желание человека в карточке ----------
function wantRow2771(p){
 if(!p?.alive||p.age<18||typeof personalWants!=='object'||!personalWants[p.want]||(p.inner?.trust??0)<50)return null;
 const fresh=wantsOn2771()&&Number.isFinite(p.wantSince2771)&&tick2771()-p.wantSince2771<wantChange2771.gap;
 return {label:'Желание',value:(fresh?'С недавних пор':'Давно')+' хочет '+personalWants[p.want]};
}
if(typeof personBuild2731==='function'){
 const base=personBuild2731;
 personBuild2731=function(p,ctx,...a){
  const card=base.call(this,p,ctx,...a);
  try{
   // Есть строка «Сейчас» — желание её примечанием (верх карточки на маленьком телефоне не растёт), иначе своей строкой.
   const row=wantRow2771(p),now=card?.rows?.find?.(r=>r.label==='Сейчас');
   if(row&&now)now.note=[now.note,row.value.charAt(0).toLowerCase()+row.value.slice(1)].filter(Boolean).join(' · ');
   else if(row&&Array.isArray(card?.rows)){const i=card.rows.findIndex(r=>r.label==='Последняя встреча');if(i>=0)card.rows.splice(i,0,row);else card.rows.push(row);}
  }catch(e){console.error(e);}
  return card;
 };
}
