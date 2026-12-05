'use strict';
// Сборка 311 «Уход за родителями; конец, горе, вина» (просьба владелицы 73 — отношения с родителями должны влиять; тексты
// приняты 02.12 — docs/plans/childhood2/texts-parents-0212.md, разделы 5–8; разделы 0–4 — сборка 303). Страны, числа и
// тексты — elder311-data.js, классы окон, записей и мыслей — строками в director277-data.js, окна открывает звено
// elder311-win.js (до шлюза).
//
// Своей экономики и своего ухода нет — сцены встают на то, что игра уже делает:
// • родитель стареет — потребность в помощи aging58 (p.aging58.need) и его просьба «нужна помощь в быту» (elder58): к
//   свежей просьбе родителю приходит окно по отношениям (303 tie303: тёплые — «Забывает», ровные и натянутые — «Раз в
//   неделю», в eg ma in id старшему или единственному — «Старший в семье»); решения — прежние: «Помогать самому» (часы
//   недели 276 — через «Неделя не сходится», setElderCare58 'self'), «Нанять помощника» (servicePlayer — строка «Уход за
//   родными»), «Договориться с родственником» (relative), «Пригласить к себе» (familyInviteHere270) и переезд близкого к
//   вам (familyMoveMenu61); «Найти место» — тот же помощник за ваш счёт с пометкой «место с уходом»;
// • падение или больница родителя — прежний parentHealth143 (events54): натянутые — звонок брата или сестры, порванные —
//   «В коридоре больницы»;
// • последний разговор — родитель слабый (aging58, mortalityAnnual54, больница), до смерти; смерть — прежняя (nextYear),
//   прощание — 275.23, наследство — estates58: окно «Нотариус» ведёт в прежние «принять долю» и «Оформление имущества»;
// • старость героя — ваш взрослый ребёнок (5.4): окно «Просьба» и записи.
// Решение 275.61 («Больше не спрашивать») держит своё: тем родителям окон о помощи нет. Вина и горе — мысли 277.1 и
// зарисовки, а не постоянные штрафы; память — remember у родителя. Деньги — только прежние функции (прогноз = факт).
// Случайные числа игры не тратятся: шансы и выбор — h2752; где игра зовёт случайность (rel, setElderCare58 'relative') —
// под calm311. Отрисовка ничего не пишет. Старое сохранение — первый месяц только снимок (событий задним числом нет);
// продолжение 274 начинает заново.

const B311={autonomousMonth,
 setElderCare58:typeof setElderCare58==='function'?setElderCare58:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

// ---------- Общее ----------
function tick311(){return s?.clock?.ticks??0;}
function h311(key){return typeof h2752==='function'?h2752('311|'+key):.5;}
function calm311(fn){
 const t=tick311(),life=Math.floor(h311('rng|'+t)*4294967296)>>>0;
 const keep=Math.random;let a=(((t*2654435761)^0x3110311)^life)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel311(p,d){if(p&&p.alive!==false&&d)calm311(()=>rel(p,d));}
function fin311(v){return Number.isFinite(v)?v:0;}
function she311(){return s?.gender==='f';}
function mood311(d){if(s&&Number.isFinite(d)&&d)s.mood=clamp(s.mood+d);}
function nm311(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
function freq311(){try{return typeof freq277==='function'?freq277('elder311'):1;}catch(e){return 1;}}
function sketchOk311(){try{return typeof sketchOpen277!=='function'||sketchOpen277();}catch(e){return true;}}
function jailed311(p){try{return !!p&&typeof custodyActive145==='function'&&!!custodyActive145(p);}catch(e){return false;}}
function cc311(cc){return elder311Country[cc||s?.country]||elder311Country.nl;}
// 311 по проверке: обычай семьи — по стране родителя (и культуре его происхождения), а не только по стране героя.
function custom311(P,key){
 if(cc311(P?.country)[key]||cc311(s.country)[key])return true;
 return key==='elder'||key==='multi'?(P?.origins||[]).some(o=>elderOrigins311.includes(o)):false;
}
const cases311={
 'Мать':{R:'Мама',r:'мама',G:'мамы',D:'маме',T:'мамой',A:'маму'},
 'Отец':{R:'Папа',r:'папа',G:'папы',D:'папе',T:'папой',A:'папу'}
};
function forms311(p){return p?cases311[p.role]||cases311[p.gender==='f'?'Мать':'Отец']:{};}
// [м|ж] — герой; <м|ж> — o.p (брат, сестра, ваш ребёнок); {м|ж} — o.par (родитель героя); {N} {X}; роль родителя — o.par.
function fill311(text,o={}){
 const p=o.p||null,par=o.par||null,F=forms311(par);
 const fp=p?.gender==='f',fq=par?.gender==='f';
 const tok={N:o.N??nm311(p),X:o.X??'',R:F.R,r:F.r,G:F.G,D:F.D,T:F.T,A:F.A};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she311()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fp?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>fq?f:m)
  .replace(/\{(N|X|R|r|G|D|T|A)\}/g,(_,k)=>tok[k]??'');
}
// Запись «Истории» (тег «Родители»): true — запись попала в «Историю» (метки ставим только тогда).
// Записи о решении ухода (el-06…el-09) — одна на родителя за жизнь: повторная договорённость (стало хуже, новый помощник)
// новой записи не даёт.
function rec311(id,o={}){
 const r=records311[id];if(!Array.isArray(r))return false;
 const m=/^(el-0[6-9])/.exec(id),key=m&&o.par?m[1]+':'+o.par.id:null,st=s.elder311;
 if(key&&st?.once?.[key]!=null)return false;
 const before=s.log?.[0];
 log(fill311(r[0],o),fill311(r[1],o),'Родители',false);
 const ok=!!s.log?.length&&s.log[0]!==before;
 if(ok&&key&&st){st.once??={};st.once[key]=tick311();}
 return ok;
}
function mem311(P,key){try{if(P&&memory311[key])remember(P,fill311(memory311[key],{par:P}));}catch(e){console.error(e);}}
// Окно 289/291/298/300/303/307/311 уже ждёт (в очереди или у шлюза) — новое не ставим.
const busyRe311=/(289|291|298|300|303|307|311)$/;
function busy311(){
 return (s.pending||[]).some(q=>busyRe311.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>busyRe311.test(String(h?.q?.type||'')));
}
function waits311(){return (s.pending||[]).some(q=>/311$/.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>/311$/.test(String(h?.q?.type||'')));}
// 303 и соседние сборки тоже не ставят своё окно, пока ждёт окно 311 (одно окно таких сцен в месяц).
for(const k of ['busy298','busy300','busy303']){
 try{
  const f=globalThis[k];if(typeof f!=='function')continue;
  const w=function(...a){return f.apply(this,a)||(!!s&&waits311());};
  if(k==='busy298')busy298=w;else if(k==='busy300')busy300=w;else busy303=w;
 }catch(e){console.error(e);}
}

// ---------- Люди ----------
function parents311(){return (s.people||[]).filter(p=>['Мать','Отец'].includes(p.role));}
function sibs311(){return (s.people||[]).filter(p=>p.alive&&['Брат','Сестра'].includes(p.role)&&fin311(p.age)>=18&&!jailed311(p));}
// Все живые братья и сёстры героя — и младшие, и под стражей, и сводные/единокровные (общий родитель по bio27).
function allSibs311(){
 const par=new Set(parents311().map(p=>p.id));
 return (s.people||[]).filter(p=>p.alive&&p.id!=='player'&&!par.has(p.id)&&(/^(Брат|Сестра|Сводн)/.test(String(p.role||''))||!(p.bio27?.parents||[]).includes('player')&&(p.bio27?.parents||[]).some(id=>par.has(id))));
}
function local311(p){return !!p&&p.alive&&!jailed311(p)&&(typeof elderLocal58==='function'?elderLocal58(p):p.country===s.country);}
// Отношения с родителем — уровни 303 (tie303): warm / even / tense / broken.
function tie311(P){
 if(!P)return 'even';
 if(typeof tie303==='function'){try{return tie303(P);}catch(e){}}
 const K=elder311Cfg.tie4,str=fin311(P.inner?.strain),b=fin311(P.bond);
 if(str>=K.brokenStrain||b<K.brokenBond)return 'broken';
 if(str>=K.tenseStrain||b<K.tenseBond||fin311(P.tension289)>=K.tension)return 'tense';
 if(b>=K.warmBond&&str<K.warmStrain)return 'warm';
 return 'even';
}
// Потребность в помощи — только чтение (отрисовка не заводит aging58).
function need311(P){return fin311(P?.aging58?.need);}
function fee311(P,h){return typeof localAmount16==='function'?localAmount16(countries[P.country].cost*.004*h,P.country):countries[P.country].cost*.004*h;}
function away311(){try{return typeof travelActive52==='function'&&travelActive52()?.status==='away'||typeof languageStayActive53==='function'&&!!languageStayActive53();}catch(e){return false;}}
// Вы живёте у этого родителя (жильё «у родителей»).
// 311 по проверке: как homeWith303/homeWith300 — хозяин жилья или любой родитель в вашем городе, пока вы «у родителей».
function atHome311(P){
 const h=s.housing||{};if(!P?.alive||h.mode!=='parents'||h.active===false)return false;
 if(h.occupant===P.id)return true;
 if(typeof homeWith303==='function'){try{return homeWith303(P);}catch(e){}}
 return local311(P);
}
// Родитель живёт с вами: вы у него, он у вас (жилец) или переехал к вам по «Взять к себе».
function livesWith311(P){return !!P&&(atHome311(P)||s.housing?.occupant===P.id&&s.housing.active!==false||!!P.elder311?.home&&local311(P));}
// Взять к себе: что выйдет и почему нельзя.
function take311(P){
 const h=s.housing||{},trust=fin311(P.inner?.trust);
 if(atHome311(P))return {mode:'athome'};
 if(!local311(P)){
  if(['parents','host'].includes(h.mode))return {mode:'far',why:why311.noHome};
  let why='';try{why=typeof followWhy61==='function'?followWhy61(P,familyDestination61()):'';}catch(e){why='';}
  return {mode:'far',why};
 }
 if(['parents','host'].includes(h.mode)||h.mode==='unstable42'||h.active===false)return {mode:'invite',why:why311.noHome};
 if(trust<45)return {mode:'invite',why:why311.noTrust};
 if(away311())return {mode:'invite',why:why311.away};
 return {mode:h.occupant?'marker':'invite'};
}
// Брат или сестра, кто может взять часть ухода (elderHelpers58 — родня рядом с родителем, с доверием и силами).
function sibHelper311(P){
 let list=[];try{list=typeof elderHelpers58==='function'?elderHelpers58(P):[];}catch(e){list=[];}
 return list.filter(q=>['Брат','Сестра'].includes(q.role)).sort((a,b)=>fin311(b.bond)-fin311(a.bond))[0]||null;
}
function sibWhy311(P){
 if(!sibs311().length)return why311.noSibs;
 const q=sibHelper311(P);if(!q)return why311.sibsBusy;
 const z=typeof generations58==='function'?generations58():null;
 if((z?.retry?.[P.id+':relative:'+q.id]||0)>tick311())return why311.sibsLater;
 return '';
}
// Вы старший (или единственный) из живых детей родителя.
function eldest311(){const sb=allSibs311();return {only:!sb.length,eldest:sb.every(p=>fin311(p.age)<fin311(s.age))};}
// Кому рассказать: партнёр, иначе брат или сестра, иначе близкий друг.
function talker311(){
 const m=typeof currentPartner==='function'?currentPartner():null;
 if(m?.alive&&!jailed311(m))return m;
 const pool=(s.people||[]).filter(p=>p.alive&&!jailed311(p)&&(['Брат','Сестра'].includes(p.role)&&fin311(p.bond)>=45||p.role==='Друг'&&fin311(p.bond)>=55));
 return pool.sort((a,b)=>fin311(b.bond)-fin311(a.bond))[0]||null;
}
// Слабый родитель — к «последнему разговору» (раздел 6.1).
function frail311(P){
 const K=elder311Cfg.last,t=tick311();
 if(!P?.alive||fin311(P.age)<K.age)return false;
 const H=P.parentHealth143,hosp=H?.status==='active'&&H.kind==='illness'&&fin311(H.careUnavailableUntil)>t;
 const risk=typeof mortalityAnnual54==='function'?mortalityAnnual54(P):0;
 return hosp||fin311(P.bio27?.health??90)<K.health||need311(P)>=K.need&&risk>=K.risk;
}
// Эпизод болезни или травмы — по виду и названию (срок due events54 сдвигает при затяжной болезни — это тот же эпизод).
function hospKey311(P){const H=P?.parentHealth143;return H?.status==='active'?[H.kind,H.name].join('|'):'';}
// Что сказать в «Не говорить»: упал(а) — только «Серьёзное падение», «в больнице» — только когда в больнице; иначе окна нет.
function hospVar311(P,t){const H=P?.parentHealth143;if(!H||H.status!=='active')return null;if(fin311(H.careUnavailableUntil)>t)return 'ill';if(H.name==='Серьёзное падение')return 'fall';return null;}

// ---------- Состояние сборки ----------
function st311(){
 if(!s)return null;
 const t=tick311();
 if(!s.elder311||typeof s.elder311!=='object')s.elder311={v:1,since:t,mt:null,init:null,req:{},lvl:{},hosp:{},talk:{},dead:{},notary:{},take:{},wait:[],old:{last:-999,cnt:0},quiet:{},cnt:{}};
 const st=s.elder311;
 st.req??={};st.lvl??={};st.hosp??={};st.talk??={};st.dead??={};st.notary??={};st.take??={};st.wait??=[];st.old??={last:-999,cnt:0};st.quiet??={};st.cnt??={};
 return st;
}
function queue311(type,kind,t,extra={}){s.pending.push({type,kind,t,...extra});return true;}
function parentEstates311(){
 let z=null;try{z=typeof estates58==='function'?estates58():null;}catch(e){z=null;}
 return (z?.cases||[]).filter(q=>{const p=(s.people||[]).find(x=>x.id===q.person);return !!p&&['Мать','Отец'].includes(p.role);});
}
function notaryDue311(q){return q.status==='ready'&&(q.heirs||[]).some(h=>h.person==='player'&&h.status==='pending')&&!(tick311()>q.expires);}

// ---------- Ход месяца ----------
function month311(){
 if(!s||s.dead||!s.clock)return;
 const st=st311(),t=tick311();
 if(st.mt===t)return;
 st.mt=t;
 // Мягкий вход: первый месяц (новая жизнь, старое сохранение, продолжение 274) — только снимок, событий задним числом нет.
 if(st.init==null||s.age<18){
  for(const q of (typeof generations58==='function'?generations58().requests:[])||[])st.req[q.id]??=-1;
  for(const P of parents311()){
   if(P.alive){const k=hospKey311(P);if(k)st.hosp[P.id+'|'+k]??=-1;}
   else st.dead[P.id]??={t:-999,old:true};
  }
  for(const q of parentEstates311())st.notary[q.id]??=-1;
  if(s.age>=18)st.init=t;
  return;
 }
 let queued=busy311();
 waitMonth311(st,t);
 for(const P of parents311()){
  if(!P.alive){if(!st.dead[P.id])death311(st,P,t);continue;}
  if(jailed311(P))continue;
  // Падение или больница (parentHealth143): натянутые — звонок брата или сестры, порванные — коридор больницы.
  // Одно окно на болезнь (вид и название): затяжная болезнь (сдвиг срока) окна не повторяет; живёте вместе — не нужно.
  const hk=hospKey311(P),hkey=hk&&P.id+'|'+hk;
  if(hk&&st.hosp[hkey]==null){
   const tie=tie311(P),H=P.parentHealth143,hosp=fin311(H.careUnavailableUntil)>t,v=hospVar311(P,t);
   const sib=sibs311().sort((a,b)=>fin311(b.bond)-fin311(a.bond))[0];
   if(livesWith311(P))st.hosp[hkey]=t;
   else if(tie==='broken'&&hosp&&local311(P)){if(!queued)queued=queue311('el311','el-04',t,{pid:P.id,hk:hkey});}
   else if(tie==='tense'&&sib&&v){if(!queued)queued=queue311('el311','el-03',t,{pid:P.id,hk:hkey,personId:sib.id,v});}
   else st.hosp[hkey]=t;
  }
  // Свежая просьба aging58 «нужна помощь в быту» родителю — окно по отношениям: на каждую новую ступень потребности
  // (2 → 5 → 8 ч/нед.), а на той же — не чаще раза в again месяцев (просьбы aging58 приходят раз в год).
  const L=st.lvl[P.id],fresh=!L||need311(P)>L.need||t-L.t>=elder311Cfg.again;
  if(!queued&&fresh&&!P.elder27561&&need311(P)>0){
   const z=generations58(),q=z.requests.find(r=>r.person===P.id&&r.status==='offered'&&!r.teen270&&st.req[r.id]==null&&t-fin311(r.created)<=elder311Cfg.req);
   if(q){
    const tie=tie311(P),E=eldest311();
    const kind=tie==='broken'?null:custom311(P,'elder')&&(E.only||E.eldest)&&!livesWith311(P)?'el-05':tie==='warm'?'el-01':'el-02';
    if(kind)queued=queue311('el311',kind,t,{pid:P.id,req:q.id});
    else st.req[q.id]=t;
   }
  }
  // Последний разговор (6.1): слабый родитель, один раз; порванные — нет (у них «Вы не успели»).
  if(!queued&&!st.talk[P.id]&&frail311(P)){
   const tie=tie311(P);
   if(tie!=='broken')queued=queue311('end311',tie==='tense'?'end-02':'end-01',t,{pid:P.id});
  }
  // Переехал(а) к вам по «Взять к себе» из другого города.
  const tk=st.take[P.id];
  if(tk!=null){
   if(local311(P)&&s.housing?.occupant===P.id&&s.housing.active!==false){delete st.take[P.id];mem311(P,'take');rec311('el-06',{par:P});}
   else if(local311(P)||t-tk>12)delete st.take[P.id];
  }
 }
 griefMonth311(st,t);
 // Нотариус: наследство родителя готово, ваша доля ждёт решения.
 if(!queued)for(const q of parentEstates311()){
  if(st.notary[q.id]!=null)continue;
  if(notaryDue311(q)){queued=queue311('end311','end-06',t,{estate:q.id,pid:q.person});break;}
 }
 oldMonth311(st,t,queued);
}
// Договорённость о помощи, которая пошла после «Неделя не сходится», — запись в месяце, когда она действует.
function waitMonth311(st,t){
 st.wait=(st.wait||[]).filter(w=>{
  const P=living(w.pid);if(!P||t-w.t>3)return false;
  const c=P.aging58?.care;
  if(c&&c.status==='active'&&c.mode===w.mode){if(w.rec)rec311(w.rec,{par:P});return false;}
  return true;
 });
}
// Смерть родителя: запись «Вы не успели» (порваны и не поговорили), поддержка партнёра, вина — мысль, а не штраф.
function death311(st,P,t){
 const died=fin311(P.died54?.tick??t);
 if(t-died>2){st.dead[P.id]={t:died,old:true};return;}
 const tie=tie311(P),talk=st.talk[P.id]||null,ch=talk?.choice||null;
 const guilt=ch==='silent'||st.cnt['leave:'+P.id]>0||(tie==='broken'||tie==='tense')&&ch!=='forgive'&&ch!=='love';
 const d=st.dead[P.id]={t,tie,talk:ch,guilt:!!guilt,num:elder311Cfg.grief.num[0]+Math.floor(h311('num|'+P.id)*(elder311Cfg.grief.num[1]-elder311Cfg.grief.num[0]+1)),sk:null};
 if(tie==='broken'&&!talk)rec311('end-03',{par:P});
 const m=typeof currentPartner==='function'?currentPartner():null;
 if(m?.alive&&(m.cohabit||m.married)&&fin311(m.bond)>=50){mood311(2);try{remember(m,fill311((m.gender==='f'?'была':'был')+' рядом, когда не стало {G}',{par:P}));}catch(e){}}
 if(d.guilt)mood311(-2);
}
function griefMonth311(st,t){
 for(const [id,d] of Object.entries(st.dead)){
  if(d.old||d.sk||!d.tie)continue;
  const P=(s.people||[]).find(p=>p.id===id);if(!P){d.sk=t;continue;}
  const warm=d.tie==='warm'||d.tie==='even',due=d.t+(warm?d.num:elder311Cfg.grief.talk);
  if(t<due)continue;
  if(t>due+3){d.sk=t;continue;}
  if(sketchOk311()&&rec311(warm?'end-04':'end-05',{par:P}))d.sk=t;
 }
}
// Сторона героя в старости (5.4): «Просьба» (окно) и «Не звонит» (запись).
function adultKids311(){return (s.people||[]).filter(p=>p.alive&&typeof ownChild53==='function'&&ownChild53(p)&&fin311(p.age)>=18&&!jailed311(p));}
function kidHome311(p){const r=s.parents303?.kids?.[p.id],h=s.housing||{};return h.occupant===p.id&&h.active!==false||!!r&&r.out==null&&local311(p);}
function oldMonth311(st,t,queued){
 const K=elder311Cfg.old;
 if(s.age<K.quiet)return;
 const kids=adultKids311();if(!kids.length)return;
 for(const p of kids){
  const tense=fin311(p.inner?.strain)>=45||fin311(p.bond)<35;
  if(tense&&!local311(p)&&t-(st.quiet[p.id]??-999)>=K.quietGap&&h311('quiet|'+p.id+'|'+t)<K.quietChance*freq311()){
   st.quiet[p.id]=t;rec311('el-11',{p});
  }
 }
 if(queued||s.age<K.age||!(s.age>=K.old||fin311(s.health)<K.health))return;
 if(['parents','host'].includes(s.housing?.mode)||kids.some(kidHome311))return;
 if(st.old.cnt>=K.max||t-st.old.last<K.gap)return;
 const pool=kids.filter(p=>p.country===s.country&&fin311(p.bond)>=K.bond&&fin311(p.inner?.strain)<75).sort((a,b)=>fin311(b.bond)-fin311(a.bond));
 if(pool.length&&h311('old|'+t)<K.chance*freq311())queue311('old311','el-10',t,{personId:pool[0].id});
}

// ---------- Окна ----------
// Показ ставит лимиты (окно, которое шлюз не пропустил, не считается).
function shown311(q){
 const st=st311(),t=tick311();
 if(q.shown311!=null)return;
 q.shown311=t;st.cnt[q.kind]=(st.cnt[q.kind]||0)+1;
 if(q.req){st.req[q.req]=t;const P=living(q.pid);if(P)st.lvl[q.pid]={need:need311(P),t};}
 if(q.hk)st.hosp[q.hk]=t;
 if(q.kind==='end-01'||q.kind==='end-02')st.talk[q.pid]={t,kind:q.kind,choice:null};
 if(q.kind==='end-06')st.notary[q.estate]=t;
 if(q.kind==='el-10'){st.old.last=t;st.old.cnt=(st.old.cnt||0)+1;}
}
function opt311(row,o,fn,extra={}){
 const [l,h]=row||[];
 const dis=!!extra.disabled;
 return {label:fill311(extra.label??l,o),hint:dis?(fill311(extra.why??'',o)||undefined):(fill311(extra.hint??h,o)||undefined),disabled:dis,fn};
}
// Решения ухода — прежние функции aging58. Запись — когда договорённость пошла (сразу или после «Неделя не сходится»).
// Деньги родителю — прежним расходом payExpense23 (как другие траты на родных: «Финансы», журнал семьи), затем на его счёт.
function sendMoney311(P,amt,key){
 if(!(amt>0)||typeof payExpense23!=='function')return false;
 if(!payExpense23(amt,'Деньги родителю','money311:'+P.id+':'+key))return false;
 P.privateCash=fin311(P.privateCash)+amt/fin311((typeof fxRate86==='function'?fxRate86(P.country):1)||1);
 return true;
}
function care311(P,mode,rec,helperId){
 const st=st311(),t=tick311();
 st.wait=(st.wait||[]).filter(w=>w.pid!==P.id);
 if(rec&&mode==='self')st.wait.push({pid:P.id,mode,rec,t});
 let ok=false;
 try{ok=mode==='relative'?calm311(()=>setElderCare58(P.id,mode,helperId)):setElderCare58(P.id,mode);}catch(e){console.error(e);}
 return ok;
}
function takeDo311(P,tk,rec){
 const st=st311();
 if(tk.mode==='far'){st.take[P.id]=tick311();if(typeof familyMoveMenu61==='function')familyMoveMenu61(P.id);return;}
 mem311(P,'take');
 if(tk.mode==='athome'){care311(P,'self','el-06h');return;}
 if(tk.mode==='invite'&&typeof familyInviteHere270==='function'&&familyInviteHere270(P.id)){rec311('el-06',{par:P});care311(P,'self',null);return;}
 // В доме уже живёт кто-то ещё (партнёр): {R} живёт с вами — пометка для текстов, деньги прежние.
 P.elder311=Object.assign(P.elder311||{},{home:tick311()});
 rec311('el-06',{par:P});care311(P,'self',null);
}
function takeOpt311(P,row,o,R,recNo){
 const tk=take311(P);
 const hint=tk.mode==='athome'?'вы и так живёте вместе; уход — на вас, {X} ч/нед.':tk.mode==='far'?'переезд {G} к вам: сначала согласие и сборы':null;
 return R(row,()=>takeDo311(P,tk),{disabled:!!tk.why,why:tk.why,hint:hint?fill311(hint,{par:P,X:need311(P)}):undefined});
}
function helperOpt311(P,row,o,R,place){
 const fee=fee311(P,need311(P)),short=typeof expenseAvailable231==='function'&&expenseAvailable231()<fee;
 const notHere=place&&(!cc311(P.country).place||custom311(P,'multi')&&!cc311(s.country).place),together=place&&livesWith311(P);
 return R(row,()=>{
  if(care311(P,'servicePlayer')){
   if(place){P.elder311=Object.assign(P.elder311||{},{place:tick311()});mem311(P,'place');rec311('el-07p',{par:P});}
   else{mem311(P,'helper');rec311('el-07',{par:P});}
  }
 },{disabled:notHere||together||short,why:notHere?why311.place:together?why311.together:why311.money,hint:fill311(row[1],{par:P,X:money(fee)})});
}
function weekendOpt311(P,row,o,R,recFail){
 const far=!local311(P),aw=away311();
 return R(row,()=>{mem311(P,'weekend');care311(P,'self',recFail?(far?'el-08f':'el-08'):null);},{disabled:far||aw,why:far?why311.far:why311.away,hint:fill311(row[1],{par:P,X:need311(P)})});
}
// Живёте вместе: «Взять к себе» и «Приезжать по выходным» не нужны — одна кнопка «Взять уход на себя».
function selfOpt311(P,o,R){
 return R(careSelf311,()=>{mem311(P,'self');care311(P,'self','el-06h');},{disabled:away311(),why:why311.away,hint:fill311(careSelf311[1],{par:P,X:need311(P)})});
}
function sibsOpt311(P,row,o,R){
 const why=sibWhy311(P),q=sibHelper311(P);
 return R(row,()=>{
  if(care311(P,'relative',null,q.id)){
   mem311(P,'sibs');
   const n=sibs311().length;
   if(n>1)rec311('el-09',{par:P});else rec311('el-09one',{par:P,p:q});
  }
 },{disabled:!!why,why});
}
function winEl311(q){
 const P=q.pid!=null?living(q.pid):null;if(!P||jailed311(P)||s.age<18)return null;
 const T=texts311[q.kind];if(!T)return null;
 const o={par:P},R=(row,fn,ex)=>opt311(row,o,fn,ex),st=st311(),t=tick311(),C=cc311();
 let text=T.text,opts=[];
 const reqLive=()=>{const r=generations58().requests.find(x=>x.id===q.req);return !!r&&r.status==='offered'&&need311(P)>0&&!P.elder27561;};
 switch(q.kind){
  case 'el-01':{
   if(!reqLive())return null;
   const tk=take311(P),home=livesWith311(P);
   opts=home?[selfOpt311(P,o,R),helperOpt311(P,T.opts.helper,o,R,false),helperOpt311(P,T.opts.place,o,R,true),sibsOpt311(P,T.opts.sibs,o,R)]
    :[takeOpt311(P,T.opts.take,o,R),helperOpt311(P,T.opts.helper,o,R,false),helperOpt311(P,T.opts.place,o,R,true),
    weekendOpt311(P,T.opts.weekend,o,R,!!tk.why),sibsOpt311(P,T.opts.sibs,o,R)];
   break;}
  case 'el-02':{
   if(!reqLive())return null;
   const near=local311(P),home=livesWith311(P);
   opts=[home?selfOpt311(P,o,R):near?weekendOpt311(P,T.opts.weekend,o,R,false)
     :R(T.opts.visit,()=>{mem311(P,'weekend');if(typeof visitPersonMenu62==='function')visitPersonMenu62(P.id);},{disabled:typeof visitPersonMenu62!=='function',why:why311.noTrip}),
    helperOpt311(P,T.opts.helper,o,R,false),
    R(T.opts.often,()=>{rel311(P,{affection:2,trust:1});mem311(P,'often');})];
   if(custom311(P,'multi')&&!home)opts.unshift(takeOpt311(P,T.opts.take,o,R));
   break;}
  case 'el-03':{
   const sib=living(q.personId),v=hospVar311(P,t-1);if(!sib||!v||livesWith311(P))return null;
   o.p=sib;text=T.text[v];
   const amt=fee311(P,Math.max(elder311Cfg.money.min,need311(P))),short=typeof expenseAvailable231==='function'&&expenseAvailable231()<amt;
   const near=local311(P);
   opts=[near?R(T.opts.go,()=>{rel311(P,{strain:-3,affection:2});rel311(sib,{trust:2});mood311(-1);mem311(P,'go');})
     :R(T.opts.visit,()=>{rel311(P,{strain:-2});rel311(sib,{trust:2});mem311(P,'go');if(typeof visitPersonMenu62==='function')visitPersonMenu62(P.id);}),
    R(T.opts.money,()=>{if(sendMoney311(P,amt,q.hk||t)){rel311(P,{trust:1});rel311(sib,{trust:1});rec311('el-03m',{par:P,X:money(amt)});}},{disabled:short,why:why311.moneyNow,hint:money(amt)}),
    R(T.opts.cant,()=>{rel311(sib,{strain:3});mood311(-1);st.cnt['cant:'+P.id]=(st.cnt['cant:'+P.id]||0)+1;})];
   break;}
  case 'el-04':{
   if(!(fin311(P.parentHealth143?.careUnavailableUntil)>=t-1))return null;
   opts=[R(T.opts.enter,()=>{rel311(P,{strain:-12,affection:4});P.bond=clamp(fin311(P.bond)+6);mood311(-2);mem311(P,'enter');}),
    R(T.opts.stay,()=>{mood311(-2);mem311(P,'stay');}),
    R(T.opts.leave,()=>{mood311(-3);st.cnt['leave:'+P.id]=(st.cnt['leave:'+P.id]||0)+1;mem311(P,'leave');})];
   break;}
  case 'el-05':{
   if(!reqLive()||livesWith311(P))return null;
   const E=eldest311();text=E.only?T.text.only:T.text.elder;
   const sw=E.only?why311.noSibs:sibWhy311(P),sq=sibHelper311(P);
   opts=[takeOpt311(P,T.opts.take,o,R),
    R(T.opts.turns,()=>{if(care311(P,'relative',null,sq.id)){mem311(P,'sibs');if(sibs311().length>1)rec311('el-09',{par:P});else rec311('el-09one',{par:P,p:sq});}},{disabled:!!sw,why:sw}),
    R(T.opts.cant,()=>{for(const b of sibs311())rel311(b,{strain:2});rel311(P,{strain:2});mood311(-2);rec311(local311(P)?'el-08':'el-08f',{par:P});})];
   break;}
  default:return null;
 }
 /* 311.1: окно без единой доступной кнопки нельзя закрыть ответом — время вставало (el-01: все варианты серые) */
 if(!opts.some(x=>x&&!x.disabled))opts.push({label:'Пока не знаю, что делать',hint:'решите позже — просьба останется',fn:()=>{mem311(P,'later');}});
 shown311(q);
 return {title:fill311(T.title,o),text:fill311(text,o),opts};
}
function winEnd311(q){
 const st=st311(),t=tick311();
 const T=texts311[q.kind];if(!T||s.age<18)return null;
 if(q.kind==='end-06'){
  const E=parentEstates311().find(x=>x.id===q.estate);if(!E||!notaryDue311(E))return null;
  const P=(s.people||[]).find(p=>p.id===E.person),o={par:P},R=(row,fn,ex)=>opt311(row,o,fn,ex);
  const h=E.heirs.find(x=>x.person==='player');
  const cash=typeof localAmount16==='function'?localAmount16(fin311(E.distributable)*fin311(h?.share),E.country):0;
  const known=new Set(['player','community',...parents311().map(p=>p.id),...(s.people||[]).filter(p=>['Брат','Сестра'].includes(p.role)).map(p=>p.id)]);
  const other=E.heirs.some(x=>!known.has(x.person));
  const sib=sibs311().sort((a,b)=>fin311(b.bond)-fin311(a.bond))[0];
  // Жильё в деле ещё есть (не продано в счёт долгов) — после принятия доли запись «Дом».
  const house=(E.claims||[]).some(c=>{try{const a=estateAsset58(c.asset);return a?.type==='property'&&fin311(a.owners?.['estate:'+E.id])>0;}catch(e){return false;}});
  const opts=[R(T.opts.accept,()=>{if(respondEstate58(E.id,true)&&house)rec311('end-07',{par:P});},{hint:fill311(T.opts.accept[1],{par:P,X:money(cash)})}),
   R(T.opts.ask,()=>{if(typeof estateCaseMenu58==='function')estateCaseMenu58(E.id);}),
   R(T.opts.sibs,()=>{if(sib&&typeof meetingsMenu53==='function')meetingsMenu53(sib.id);},{disabled:!sib,why:why311.noSibs})];
  shown311(q);
  return {title:fill311(T.title,o),text:fill311(T.text[other?'other':'plain'],o),opts};
 }
 const P=q.pid!=null?living(q.pid):null;if(!P||jailed311(P))return null;
 const o={par:P},R=(row,fn,ex)=>opt311(row,o,fn,ex);
 const set=(choice)=>{st.talk[P.id]={...(st.talk[P.id]||{t,kind:q.kind}),choice};};
 let opts=[];
 if(q.kind==='end-01'){
  // 311 по проверке: держать за руку и молчать рядом — только в одном городе; далеко разговор идёт по телефону.
  const far=!local311(P)&&!livesWith311(P);
  opts=[R(T.opts.love,()=>{set('love');rel311(P,{affection:3,strain:-3});mood311(2);mem311(P,'love');},far?{hint:T.opts.phone[1]}:{}),
   R(T.opts.hand,()=>{set('hand');rel311(P,{affection:2});mood311(1);mem311(P,'hand');},{disabled:far,why:why311.far}),
   R(T.opts.quiet,()=>{set('quiet');rel311(P,{affection:1});mem311(P,'quiet');},{disabled:far,why:why311.far})];
  if(far&&typeof visitPersonMenu62==='function')opts.push(R(T.opts.come,()=>{set('come');rel311(P,{affection:2});mem311(P,'come');visitPersonMenu62(P.id);}));
 }else if(q.kind==='end-02'){
  opts=[R(T.opts.yes,()=>{set('forgive');rel311(P,{strain:-20,affection:3});mood311(2);mem311(P,'forgive');}),
   R(T.opts.time,()=>{set('time');rel311(P,{strain:-5});mem311(P,'time');}),
   R(T.opts.quiet,()=>{set('silent');mood311(-1);mem311(P,'silent');})];
 }else return null;
 shown311(q);
 return {title:fill311(T.title,o),text:fill311(T.text,o),opts};
}
function winOld311(q){
 const p=living(q.personId);if(!p||s.age<18||p.country!==s.country)return null;
 const T=texts311[q.kind];if(!T)return null;
 const o={p},R=(row,fn,ex)=>opt311(row,o,fn,ex);
 const opts=[R(T.opts.ask,()=>{rel311(p,{affection:3,trust:1});mood311(3);rec311('el-12',{p});}),
  R(T.opts.fine,()=>{mood311(-1);}),
  R(T.opts.hang,()=>{mood311(-2);rel311(p,{strain:1});})];
 shown311(q);
 return {title:fill311(T.title,o),text:fill311(T.text,o),opts};
}
const win311={el311:winEl311,end311:winEnd311,old311:winOld311};
// Карточка 273: текст — подписью сверху, все варианты — главными кнопками (серые — с причиной).
function show311(title,text,opts){
 const vis=(opts||[]).filter(o=>o&&!o.hidden).map(o=>o.label);
 if(typeof nextCard273!=='undefined'&&vis.length){
  nextCard273={kind:'elder311',area:'Семья',build:()=>({rows:[],need:[],more:[],main:vis.slice(),foot:[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function openWin311(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{st311();v=win311[q.type]?.(q)||null;}catch(e){window.__err311=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err311=String(e&&e.stack||e);console.error(e);}}}));
 return show311(v.title,v.text,opts);
}

// ---------- Договорённость пошла — запись (и после «Неделя не сходится») ----------
if(B311.setElderCare58){
 setElderCare58=function(id,mode,...rest){
  const ok=B311.setElderCare58.call(this,id,mode,...rest);
  try{
   if(ok&&s?.elder311){
    const st=s.elder311,P=living(id),w=(st.wait||[]).find(x=>x.pid===id&&x.mode===mode);
    if(w&&P){st.wait=st.wait.filter(x=>x!==w);if(w.rec)rec311(w.rec,{par:P});}
   }
  }catch(e){console.error(e);}
  return ok;
 };
}

// ---------- Мысли (277.1) ----------
const srcs311=['elder311','end311'];
function thoughtCands311(){
 const st=s.elder311,t=tick311(),out=[];if(!st||s.age<18)return out;
 const add=(src,sub,w,make,key=sub)=>out.push({src,key:src+':'+key,w,make:()=>({...make(),sub})});
 const th=(id,o)=>fill311(thoughts311[id],o);
 for(const P of parents311()){
  if(P.alive){
   if(jailed311(P)||!(need311(P)>0||fin311(P.age)>=75))continue;
   const tie=tie311(P),need=need311(P)>0,o={par:P};
   if(tie==='warm'&&!livesWith311(P))add('elder311','th-13',1,()=>({text:th('th-13',o),pid:P.id,tie}),'th-13:'+P.id);
   if(need&&!local311(P))add('elder311','th-17',1,()=>({text:th('th-17',o),pid:P.id}),'th-17:'+P.id);
   if(need&&tie==='even'&&sibHelper311(P))add('elder311','th-14',1,()=>({text:th('th-14',o),pid:P.id,tie}),'th-14:'+P.id);
   if(need&&tie==='tense'&&talker311())add('elder311','th-15',1,()=>({text:th('th-15',o),pid:P.id,tie}),'th-15:'+P.id);
   if(tie==='broken')add('elder311','th-16',1,()=>({text:th('th-16',o),pid:P.id,tie}),'th-16:'+P.id);
  }else{
   const d=st.dead[P.id];if(!d||d.old||!d.tie)continue;
   const age=t-d.t,G=elder311Cfg.grief,o={par:P};
   if(d.guilt&&age>=1&&age<=G.guilt)add('end311','th-16',1,()=>({text:th('th-16',o),pid:P.id,dead:1}),'th-16:'+P.id);
   if((d.tie==='warm'||d.tie==='even')&&age>=G.call[0]&&age<=G.call[1]&&talker311())add('end311','th-18',1,()=>({text:th('th-18',o),pid:P.id,dead:1}),'th-18:'+P.id);
  }
 }
 return out;
}
function acts311(cur){
 const B=thoughts311.btn,out=[];
 try{
  const P=cur.pid!=null?(s.people||[]).find(p=>p.id===cur.pid):null,F={par:P};
  switch(cur.sub){
   case 'th-13':if(P?.alive&&typeof meetingsMenu53==='function')out.push({label:fill311(B.call,F),fn:()=>meetingsMenu53(P.id)});break;
   case 'th-14':if(P?.alive&&typeof elderMenu58==='function')out.push({label:B.sibs,fn:()=>elderMenu58(P.id)});break;
   case 'th-15':{const m=talker311();if(m&&typeof meetingsMenu53==='function')out.push({label:B.talk,fn:()=>meetingsMenu53(m.id)});break;}
   case 'th-16':if(typeof healthMenu==='function')out.push({label:B.doc,fn:()=>healthMenu()});break;
   case 'th-17':if(P?.alive&&typeof visitPersonMenu62==='function')out.push({label:B.go,fn:()=>visitPersonMenu62(P.id)});break;
   case 'th-18':{const m=talker311();if(m&&typeof meetingsMenu53==='function')out.push({label:fill311(B.talkN,{p:m}),fn:()=>meetingsMenu53(m.id)});break;}
  }
 }catch(e){console.error(e);}
 return out;
}
function still311(cur){
 const st=s?.elder311,t=tick311();if(!st||s.age<18)return false;
 const P=cur.pid!=null?(s.people||[]).find(p=>p.id===cur.pid):null;if(!P)return false;
 if(cur.src==='end311'){
  const d=st.dead[P.id];if(!d||P.alive)return false;
  const age=t-d.t,G=elder311Cfg.grief;
  return cur.sub==='th-16'?age<=G.guilt:age<=G.call[1];
 }
 if(!P.alive||jailed311(P))return false;
 const tie=tie311(P),need=need311(P)>0;
 switch(cur.sub){
  case 'th-13':return tie==='warm'&&!livesWith311(P);
  case 'th-14':return need&&tie==='even';
  case 'th-15':return need&&tie==='tense';
  case 'th-16':return tie==='broken';
  case 'th-17':return need&&!local311(P);
 }
 return true;
}
if(B311.candidateList2771){
 candidateList2771=function(...args){
  const out=B311.candidateList2771.apply(this,args);
  try{if(Array.isArray(out)&&s&&!s.dead&&s.elder311)out.push(...thoughtCands311().filter(c=>{try{return acts311({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){window.__err311=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
if(B311.still2771){
 still2771=function(cur,...a){
  if(!srcs311.includes(cur?.src))return B311.still2771.call(this,cur,...a);
  try{return still311(cur);}catch(e){return true;}
 };
}
if(B311.acts2771){
 acts2771=function(cur,...a){
  if(!srcs311.includes(cur?.src))return B311.acts2771.call(this,cur,...a);
  return acts311(cur);
 };
}

// ---------- Месяц ----------
autonomousMonth=function(...args){
 const out=B311.autonomousMonth.apply(this,args);
 try{month311();}catch(e){window.__err311=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение жизни (274) ----------
// Новый герой — с чистого листа: первый месяц только снимок (без сцен задним числом).
if(B311.transformLife274){
 transformLife274=function(F,...rest){
  const out=B311.transformLife274.call(this,F,...rest);
  try{if(F)delete F.elder311;}catch(e){console.error(e);}
  return out;
 };
}
