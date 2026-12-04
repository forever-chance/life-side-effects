'use strict';
// Сборка 298 «Детство, часть 2: бедность и большая семья» (просьба владелицы 69; тексты приняты 02.12 —
// docs/plans/childhood2/texts-childhood2-0212.md, разделы 1, 2, 7, 8). Таблицы и тексты — childhood298-data.js, классы
// окон, записей и мыслей, частота — строками в director277-data.js, окна открывает звено childhood298-win.js (до шлюза).
//
// 1. Бедность семьи героя-ребёнка (6–17, живёт с родителями) — ступень pov298(): «туго» / «тяжело» / «очень тяжело»
//    по тому, что игра уже хранит: зарплаты родителей рядом (wage × finance17.incomeRatio, family27 обновляет её по
//    работе и пенсии), пособие на детей (childAllowance150), нужды семьи по числу взрослых и детей дома (как
//    household27514), пол страны — социальная помощь 283 (assist), запас родителей (privateCash). Цены и зарплаты —
//    из countries[cc] (индекс 294 в геттерах). Своей экономики нет: родители платят, как раньше (spend231).
//    Сцены (pv-01…pv-21): подработки — свои деньги героя (подработка — регулярная строка «Подработка · …» в
//    lines27514 и monthlyBudget, зачисление — в monthlyFinance, срок и продолжение решаются при начале: прогноз =
//    факт), «в общий кошелёк» — в деньги родителя, взнос и поездка (секция через joinClub19, школа и фонд платят
//    взнос родителю, бабушка — своими деньгами), стыд перед одноклассниками, «раньше взрослеешь».
// 2. Сторона героя-родителя (pvp-01…pvp-08): ребёнок 6–17 в вашем городе, остаток месяца по строкам «Финансов»
//    (без образа жизни 282, с долгами по графику); кнопки ведут в существующие окна: «Деньги семьи» (familyFinance17),
//    порядок платежей (setStrategy40 'frugal'), дополнительный проект (assign('overtime')), рассрочка счёта
//    (billTermsMenu35), секция ребёнка (enrollChildClub61).
// 3. Большая семья (bg, bgp): детей дома от трёх, в za, in, eg, ma, mx, id, tr, th, br — от пяти; роль в очереди
//    рождения — вариант текста; зарисовки и тёплый вечер.
// 4. След: месяцы детства по ступеням → «привычка беречь» (доля образа жизни 282 ниже, обёртка
//    lifestyleAgeShare282), своё накопленное с подработок — в 18 на счёте.
// 5. Мысли 277.1 (с 14 лет, правило 277.1): candidateList2771 / still2771 / acts2771.
// Случайные числа игры не тратятся: шансы и выбор — h2752; где игра зовёт случайность (rel, запись в секцию) — под
// calm298. Старое сохранение: состояние заводится в первом месяце, событий задним числом нет.

const B298={autonomousMonth,monthlyFinance,monthlyBudget,
 lines27514:typeof lines27514==='function'?lines27514:null,
 joinClub19:typeof joinClub19==='function'?joinClub19:null,
 work:typeof work==='function'?work:null,
 candidateList2771:typeof candidateList2771==='function'?candidateList2771:null,
 acts2771:typeof acts2771==='function'?acts2771:null,
 still2771:typeof still2771==='function'?still2771:null,
 lifestyleAgeShare282:typeof lifestyleAgeShare282==='function'?lifestyleAgeShare282:null,
 note282:typeof note282==='function'?note282:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null};

// ---------- Общее ----------
function tick298(){return s?.clock?.ticks??0;}
function h298(key){return typeof h2752==='function'?h2752('298|'+key):.5;}
function pick298(list,key){return list?.length?list[Math.floor(h298(key)*list.length)%list.length]:undefined;}
function calm298(fn){
 const keep=Math.random;let a=((tick298()*2654435761)^0x2980298)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
function rel298(p,d){if(p&&p.alive!==false)calm298(()=>rel(p,d));}
function fin298(v){return Number.isFinite(v)?v:0;}
function she298(){return s?.gender==='f';}
function nm298(p){if(!p)return '';let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p.name||'').split(' ')[0]||'';}
const cases298={
 'Мать':{R:'Мама',r:'мама',G:'мамы',D:'маме',T:'мамой',A:'маму'},
 'Отец':{R:'Папа',r:'папа',G:'папы',D:'папе',T:'папой',A:'папу'},
 'Бабушка':{R:'Бабушка',r:'бабушка',G:'бабушки',D:'бабушке',T:'бабушкой',A:'бабушку'},
 'Дедушка':{R:'Дедушка',r:'дедушка',G:'дедушки',D:'дедушке',T:'дедушкой',A:'дедушку'}
};
function forms298(p){if(!p)return {};return cases298[p.role]||(()=>{const n=nm298(p);return {R:n,r:n,G:n,D:n,T:n,A:n};})();}
// [м|ж] — герой; <м|ж> — o.p; {м|ж} — главный взрослый o.par; {N}, {C}, {Y}, {X}, {W} и роль взрослого (o.F).
function fill298(text,o={}){
 const p=o.p||null,fem=o.fem!=null?!!o.fem:!!p&&p.gender==='f',pf=!!o.par&&o.par.gender==='f',F=o.F||forms298(o.par)||{};
 return String(text??'')
  .replace(/\[([^|\]]*)\|([^\]]*)\]/g,(_,m,f)=>she298()?f:m)
  .replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>fem?f:m)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(_,m,f)=>pf?f:m)
  .replace(/\{N\}/g,o.N??nm298(p)).replace(/\{C\}/g,o.C??(p?(p.gender==='f'?'дочь':'сын'):''))
  .replace(/\{Y\}/g,o.Y??'').replace(/\{X\}/g,o.X??'').replace(/\{W\}/g,o.W??'')
  .replace(/\{R\}/g,F.R??'').replace(/\{r\}/g,F.r??'').replace(/\{G\}/g,F.G??'').replace(/\{D\}/g,F.D??'')
  .replace(/\{T\}/g,F.T??'').replace(/\{A\}/g,F.A??'');
}
function rec298(id,o={},tag){
 const r=records298[id]||extra298[id];if(!Array.isArray(r))return false;
 const before=s.log?.[0];
 log(fill298(r[0],o),fill298(r[1],o),tag||'Детство',false);
 return !!s.log?.length&&s.log[0]!==before;
}
// Зарисовка: лимит режиссёра 277 закрыт — не пробуем (метку не ставим).
function sketchOk298(){try{return typeof sketchOpen277!=='function'||sketchOpen277();}catch(e){return true;}}
function mood298(d){if(s&&Number.isFinite(d)&&d)s.mood=clamp(s.mood+d);}
function grades298(d){if(s?.school&&Number.isFinite(s.school.grades)&&d)s.school.grades=clamp(s.school.grades+d);}
function health298(d){if(s&&Number.isFinite(s.health)&&d)s.health=clamp(s.health+d);}
function freq298(){try{return typeof freq277==='function'?freq277('child298'):1;}catch(e){return 1;}}
function traitIds298(p){try{if(typeof traitIds2772==='function')return traitIds2772(p);}catch(e){}return p?.character43?.ids||[];}
function cost298(){return fin298(c()?.cost);}
function local298(p){return !!p&&p.alive&&p.country===s.country&&(!p.city18||p.city18===residenceCity());}
// Окно 289/291/298 уже ждёт (в очереди или у шлюза) — новое не ставим.
function busy298(){
 const re=/(289|291|298)$/;
 return (s.pending||[]).some(q=>re.test(String(q?.type||'')))||(s.director277?.g?.held||[]).some(h=>re.test(String(h?.q?.type||'')));
}
function money298(v){return typeof money==='function'?money(v):String(Math.round(v));}

// ---------- Состояние ----------
function st298(){
 if(!s)return null;
 if(!s.child298||typeof s.child298!=='object')s.child298={v:1,since:tick298(),seen:{},tr:{1:0,2:0,3:0},pm:{1:0,2:0,3:0},gig:null,fund:{},refuse:0,hard:0,st:{win:0,pov:0,big:0,par:0,bigp:0,gig:0}};
 const st=s.child298;
 st.seen??={};st.tr??={1:0,2:0,3:0};st.pm??={1:0,2:0,3:0};st.fund??={};st.st??={};st.kidStop??={};
 return st;
}

// ---------- Семья героя-ребёнка ----------
function homeParents298(){
 if(!s||s.age>=18)return [];
 const h=s.housing||{};
 // 298 по проверке: как atHome289 — живёте у родителей (не общежитие, не у бабушки) и не в уходе из дома 289.
 if(h.mode!=='parents')return [];
 const run=s.child289?.run;if(run&&!run.done)return [];
 const ps=(typeof parents17==='function'?parents17():[]).filter(local298);
 return ps.sort((a,b)=>(b.id===h.occupant)-(a.id===h.occupant)||(b.role==='Мать')-(a.role==='Мать'));
}
function main298(){return homeParents298()[0]||null;}
function sibs298(){
 return (s.people||[]).filter(p=>p.alive&&['Брат','Сестра'].includes(p.role)&&Number.isFinite(p.age)&&p.age<18&&local298(p)&&!p.teen289?.away);
}
function friend298(){
 return (s.people||[]).filter(p=>p.alive&&['Друг','Знакомый'].includes(p.role)&&Math.abs((p.age||0)-s.age)<=2&&local298(p)&&(p.bond||0)>=20&&!(typeof kin27==='function'&&kin27(p)))
  .sort((a,b)=>(b.role==='Друг')-(a.role==='Друг')||(b.bond||0)-(a.bond||0))[0]||null;
}
function gran298(){
 return (s.people||[]).filter(p=>p.alive&&['Бабушка','Дедушка'].includes(p.role)&&local298(p)).sort((a,b)=>(b.bond||0)-(a.bond||0))[0]||null;
}
function bigN298(cc){return bigFive298.has(cc||s.country)?5:3;}

// ---------- Бедность семьи: ступень 0…3 ----------
// Чистая функция на текущем тике: ничего не пишет.
function pov298(){
 const ps=homeParents298();
 if(!ps.length)return {step:0,r:9,need:0,inc:0,buffer:0};
 const save=ps.reduce((n,p)=>n+(typeof parentAvailable17==='function'?parentAvailable17(p):0),0);
 const cc=s.country,C=countries[cc]||c(),cost=fin298(C.cost),wage=fin298(C.wage),kids=sibs298().length+1,adults=ps.length>1?2:1,K=pov298Cfg;
 const need=cost/12*((adults>1?K.adult2:1)+K.kid*kids);
 const allow=(typeof childAllowance150!=='undefined'&&childAllowance150[cc])||0;
 let inc=ps.reduce((n,p)=>n+wage*fin298(p.finance17?.incomeRatio)/12*(p.country===cc?1:fin298(fxRate86(p.country))),0)+cost/12*allow*kids;
 const assist=(typeof pensionTable283!=='undefined'&&pensionTable283[cc]?.assist)||0;
 const floor=cost/12*assist*(adults+K.kidAssist*kids)+cost/12*allow*kids;
 inc=Math.max(inc,floor);
 // Ступень — по доходу (тексты: «доход семьи ниже порога страны»); запас родители проедают: к доходу — запас / drawdown
 // в месяц. От buffer месяцев нужд «туго» не чувствуется, от rich — бедности нет.
 const buffer=need>0?save/need:0;
 inc+=save/K.drawdown;
 const r=need>0?inc/need:9;
 let step=r>=K.r[0]?0:r>=K.r[1]?1:r>=K.r[2]?2:3;
 if(step===1&&buffer>=K.buffer||buffer>=K.rich)step=0;
 return {step,r,need,inc,buffer,kids,adults};
}
// Сторона героя-родителя: остаток ближайшего месяца по строкам «Финансов» (без образа жизни) и долгам по графику.
function lines298(){
 if(typeof lifestyleBase282==='object'&&typeof lifestyleBase282?.lines27514==='function'&&typeof baseLines282==='function')return baseLines282();
 return typeof lines27514==='function'?lines27514():{inc:[],out:[]};
}
function povp298(){
 if(!s||s.age<18||typeof lines27514!=='function'||typeof at27514!=='function')return {step:0};
 try{
  return calm298(()=>at27514(1,()=>{
   const L=lines298(),sum=l=>(l||[]).filter(x=>x.id!=='lifestyle').reduce((n,x)=>n+fin298(x.v),0);
   const inc=sum(L.inc),out=sum(L.out);
   let debt=0;try{debt=typeof debts27514==='function'?debts27514(1).reduce((n,q)=>n+fin298(q.pays?.[0]),0):0;}catch(e){debt=0;}
   const must=out+debt,left=inc-must,K=povp298Cfg;
   let step=left>=K.tight*must?0:left>=0?1:2;
   if(step===2&&fin298(s.cash)<must)step=3;
   if(step>0&&fin298(s.cash)>=K.buffer*must)step--;
   return {step,left,must,inc};
  }));
 }catch(e){return {step:0};}
}
function kidsHome298(){
 if(!s||s.age<18||typeof ownChildren55!=='function')return [];
 return ownChildren55().filter(p=>(typeof childLocal55!=='function'||childLocal55(p))&&!(typeof awayLong289==='function'&&awayLong289(p))&&!(typeof campAway54==='function'&&campAway54(p.id)));
}

// ---------- Подработки героя-ребёнка ----------
// Деньги героя: c().cost/12 × k × доля (вдвоём — половина) в месяц, с месяца после начала, m месяцев; у «выгула собаки»
// продолжение «свои клиенты» решается при начале (ext). Одна функция для строки, прогноза и зачисления.
function gig298(){return s?.child298?.gig||null;}
function gigEnd298(g){return g.t0+g.m+(g.ext?child298Cfg.gig.dogs.m:0);}
function gigKind298(g,t){return g.ext&&t>g.t0+g.m?'dogs':g.kind;}
function gigAmt298(t=tick298()){
 const g=gig298();
 if(!g||!s||s.dead||s.age>=18||s.job||g.cc!==s.country||g.stop!=null&&t>g.stop)return 0;
 if(t<=g.t0||t>gigEnd298(g))return 0;
 const k=child298Cfg.gig[gigKind298(g,t)]?.k||0;
 return cost298()/12*k*(g.share||1);
}
function gigActive298(){const g=gig298(),t=tick298();return !!g&&g.cc===s.country&&s.age<18&&!s.job&&(g.stop==null||g.stop>t)&&t<gigEnd298(g);}
function startGig298(kind,share=1,with_=null){
 const st=st298(),t=tick298(),C=child298Cfg.gig[kind];if(!C)return false;
 st.gig={kind,t0:t,m:C.m,share,cc:s.country,ext:kind==='dog'&&h298('dogs|'+t)<child298Cfg.dogsChance,with:with_?.id||null,paid:null,months:0};
 st.st.gig=(st.st.gig||0)+1;
 return true;
}
function evening298(){return cost298()*child298Cfg.evening;}
function firstMoney298(){const st=st298();if(st.first)return;if(rec298('pv-06'))st.first=tick298();}
function earn298(amount){if(amount>0){s.cash+=amount;}firstMoney298();}
// Деньги героя-ребёнка — в деньги родителя (его валюта).
function giveParent298(P,amount){
 if(!P||!(amount>0))return 0;
 const a=Math.min(amount,Math.max(0,fin298(s.cash)));
 if(a<=0)return 0;
 s.cash-=a;P.privateCash=fin298(P.privateCash)+a/fin298(fxRate86(P.country)||1);
 return a;
}
function creditGig298(){
 const g=gig298(),t=tick298();
 if(!g||g.paid===t)return;
 const a=gigAmt298(t);
 if(!(a>0))return;
 g.paid=t;g.months=(g.months||0)+1;
 s.cash+=a;s.clock.income=fin298(s.clock.income)+a;s.clock.receiptFinance=fin298(s.clock.receiptFinance)+a;
 firstMoney298();
}
// Что за работа (pv-04): по сезону и стране.
function oddJob298(t=tick298()){
 const m=s.clock?.month??0,south=south298.has(s.country),cc=s.country;
 const winter=south?[5,6,7].includes(m):[11,0,1].includes(m),summer=south?[10,11,0,1,2].includes(m):[4,5,6,7].includes(m),autumn=south?[2,3,4].includes(m):[8,9,10].includes(m);
 const list=[];
 if(winter&&snow298.has(cc))list.push('snow');
 if(summer)list.push('lawn','carwash');
 if(autumn)list.push('leaves');
 list.push('leaflets','papers');
 return pick298(list,'job|'+t);
}
function gigOptions298(){
 const out=[],cc=s.country,age=s.age;
 if(s.job)return out; // 298 по проверке: с работой с 16 лет — одна «Подработка», своя
 if(age>=9&&deposit298Has(cc))out.push('bottles');
 if(age>=9&&scrap298.has(cc))out.push('paper');
 if(age>=12&&odd298.has(cc))out.push(oddJob298());
 if(age>=11&&walker298.has(cc))out.push('dog');
 return [...new Set(out)];
}
// Залог за тару: в us, ca, au — у части семей (штат, провинция), по зерну жизни.
function deposit298Has(cc){const p=deposit298[cc]||0;return p>=1||p>0&&h298('deposit|'+cc+'|'+(s.birthYear??0))<p;}
// Сколько месяцев — как решит startGig298 на этом тике (у пса соседки — с «своими клиентами» после него).
function gigMonths298(k){
 const C=child298Cfg.gig[k],t=tick298();
 if(k==='dog'&&h298('dogs|'+t)<child298Cfg.dogsChance)return C.m+' мес., потом ещё '+child298Cfg.gig.dogs.m+' мес. — свои клиенты';
 return C.m+' мес.';
}
function bestGig298(){const o=gigOptions298();return o.find(k=>k!=='dog')||o[0]||null;}
function gigWhy298(){
 if(!s||s.dead)return 'Недоступно';
 if(s.age<9)return 'С 9 лет';
 if(gigActive298())return '';
 if(!gigOptions298().length)return 'Подработки для вашего возраста рядом нет';
 return '';
}
// Окно «Подработка» (мысль «Записаться на подработку», «Найти подработку» до 16 лет).
function gigMenu298(){
 st298();
 const g=gig298();
 if(gigActive298()){
  const t=tick298(),k=gigKind298(g,t+1),X=extra298.gigLabel[k]||'';
  return show('Подработка',fill298(extra298.gigLine,{X})+': '+money298(cost298()/12*(child298Cfg.gig[k]?.k||0)*(g.share||1))+'/мес.',[
   {label:'Продолжать',fn:()=>{}},
   {label:'Бросить',hint:'свои деньги перестанут приходить',fn:()=>{g.stop=tick298();save();render();}}]);
 }
 const why=gigWhy298();
 if(why)return toast(why);
 const L={bottles:'Собирать бутылки и банки',paper:'Сдавать макулатуру',snow:'Убирать снег у соседей',lawn:'Стричь газоны у соседей',
  leaves:'Сгребать листья у соседей',leaflets:'Разносить листовки',carwash:'Мыть машины во дворе',papers:'Разносить газеты',dog:'Выгуливать соседскую собаку'};
 show('Подработка','Свои деньги — немного и по-своему. Учёбе достанется то, что останется.',gigOptions298().map(k=>({
  label:L[k]||k,hint:money298(cost298()/12*child298Cfg.gig[k].k)+'/мес. · '+gigMonths298(k),
  fn:()=>{startGig298(k);save();render();}})).concat([{label:'Не сейчас',fn:()=>{}}]));
}

// ---------- Секция, когда дома нет денег (pv-08), и фонд при школе ----------
// Детская секция по умолчанию — «Детская спортивная секция» (clubs19: kidsSport23); перехват записи — любой платный
// кружок по возрасту героя, кроме языковых.
const sport298='kidsSport23';
function paidClub298(type){const C=typeof clubsCatalog19!=='undefined'?clubsCatalog19[type]:null;return !!C&&fin298(C.fee)>0&&type!=='language'&&!C.language53;}
// Бесплатный кружок для ребёнка героя-родителя (pvp-02 «Найти бесплатный вариант»): первый, куда можно записать.
function freeKidClub298(K){return ['kidsBoard23','kidsBook23'].find(t=>typeof clubsCatalog19!=='undefined'&&clubsCatalog19[t]&&!(typeof clubWhy61==='function'&&clubWhy61(K,t)))||null;}
function clubMember298(type){return (s.clubs19?.memberships||[]).some(m=>m.type===type&&m.status==='active'&&(typeof clubLocal19!=='function'||clubLocal19(m)));}
function anyClub298(){return (s.clubs19?.memberships||[]).some(m=>m.status==='active');}
function clubM298(type){return (s.clubs19?.memberships||[]).find(m=>m.type===type&&m.status==='active'&&(typeof clubLocal19!=='function'||clubLocal19(m)))||null;}
// Запись прежним joinClub19. С фондом: фонд привязан к этой записи (id), в том числе к возвращению в прежний кружок;
// запись отложилась окном «Неделя не сходится» — фонд ждёт её месяц (mid ещё нет), потом не действует.
function join298(type,fund){
 const st=st298(),t=tick298();
 calm298(()=>B298.joinClub19?.call(window,type));
 const m=clubM298(type);
 if(fund)st.fund[type]={t,mid:m?.id||null};
 return !!m;
}
// Фонд действует: есть запись, к которой он привязан (или ждёт отложенную запись не дольше месяца).
function fundOf298(m){
 const f=s.child298?.fund?.[m?.type];if(!f||!m)return null;
 if(f.mid)return f.mid===m.id?f:null;
 return m.joined>=f.t&&m.joined<=f.t+1?f:null;
}
function fundValid298(type){const f=s.child298?.fund?.[type];if(!f)return false;const m=(s.clubs19?.memberships||[]).find(x=>x.type===type&&(f.mid?x.id===f.mid:x.joined>=f.t&&x.joined<=f.t+1));return !!m;}
// Исход окна «Взнос до пятницы» по кружку: yes — родители нашли, fund — фонд, no — отказ, shown — закрыли без ответа.
function clubOut298(type,out){const st=st298();st.clubAsk??={};st.clubAsk[type]={t:tick298(),out};}
// Фонд платит взнос: прямо перед списанием взносов (clubCharges19) — сумму взноса тому из родителей, с кого он спишется
// первым; взнос не списался (пауза, не участвуете) — деньги фонда не остаются у родителя.
function fundClubs298(){
 const st=s?.child298,out=[];if(!st?.fund||s.age>=18)return out;
 const P=(typeof minorExpenseAdults137==='function'?minorExpenseAdults137():parents17())[0];if(!P)return out;
 for(const m of s.clubs19?.memberships||[]){
  const f=fundOf298(m);
  if(!f||m.status!=='active'||m.lastPaid===tick298()||typeof clubLocal19==='function'&&!clubLocal19(m))continue;
  if(!f.mid)f.mid=m.id; // отложенная запись состоялась — фонд привязан к ней
  const fee=typeof clubFee19==='function'?fin298(clubFee19(m)):0,x=fee/fin298(fxRate86(P.country)||1);
  if(x>0){P.privateCash=fin298(P.privateCash)+x;out.push({m,P,x});}
 }
 return out;
}
if(typeof clubCharges19==='function'){
 const base=clubCharges19;
 clubCharges19=function(...args){
  let paid=[];
  try{paid=fundClubs298()||[];}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}
  const out=base.apply(this,args);
  for(const r of paid)if(r.m.lastPaid!==tick298())r.P.privateCash=Math.max(0,fin298(r.P.privateCash)-r.x);
  return out;
 };
}

// ---------- Сцены ----------
// Контекст героя-ребёнка: живёт с родителями, 6–17.
function kc298(){
 if(!s||s.dead||s.age<6||s.age>=18)return null;
 const par=main298();if(!par)return null;
 const pov=pov298(),sibs=sibs298();
 const kids=sibs.length+1;
 return {par,F:forms298(par),step:pov.step,pov,sibs,kids,big:kids>=bigN298(),younger:sibs.filter(p=>p.age<s.age).sort((a,b)=>b.age-a.age),
  older:sibs.filter(p=>p.age>s.age).sort((a,b)=>a.age-b.age),friend:friend298(),gran:gran298(),cc:s.country,age:s.age};
}
// Контекст героя-родителя: ребёнок 6–17 в вашем городе.
function pc298(){
 if(!s||s.dead||s.age<18)return null;
 const kids=kidsHome298();if(!kids.length)return null;
 const school=kids.filter(p=>p.age>=6&&p.age<18);
 if(!school.length)return null;
 const byAge=kids.slice().sort((a,b)=>b.age-a.age);
 return {kids,school,eldest:byAge[0],youngest:byAge[byAge.length-1],big:kids.length>=bigN298(),cc:s.country};
}
function stall298(par){
 if(!par||!market298.has(s.country))return false;
 if(/продав|торгов|рын|фермер|предпринимат|своё дело|свое дело/i.test(String(par.occupation||'')))return true;
 return h298('stall|'+par.id)<.3;
}
function sceneOk298(st,id,t,again){return t-(st.seen[id]??-999)>=again;}
// Кандидаты: [id, вес, человек?]
function kidScenes298(c,st,t){
 const out=[],a=c.age,cc=c.cc,step=c.step,P=child298Cfg.pov;
 const ok=id=>sceneOk298(st,id,t,P.again),gig=gigActive298();
 const pair=c.younger[0]||c.older[0]||c.friend;
 if(step>=1){
  if(ok('pv-01')&&a>=9&&a<=15&&!gig&&deposit298Has(cc))out.push(['pv-01',1.2]);
  if(ok('pv-02')&&a>=9&&a<=15&&!gig&&scrap298.has(cc))out.push(['pv-02',1.2,pair]);
  if(ok('pv-03')&&a>=7&&stall298(c.par))out.push(['pv-03',1]);
  if(ok('pv-04')&&a>=12&&!gig&&odd298.has(cc))out.push(['pv-04',1,pair]);
  if(ok('pv-04b')&&a>=11&&!gig&&walker298.has(cc))out.push(['pv-04b',1,pair]);
  if(ok('pv-05')&&a>=10&&c.younger.some(p=>p.age<=10)&&fin298(c.par.finance17?.incomeRatio)>0)out.push(['pv-05',1,c.younger[c.younger.length-1]]);
  if(ok('pv-08')&&a<=15&&!anyClub298()&&typeof clubAge23==='function'&&clubAge23(sport298))out.push(['pv-08',1]);
  if(ok('pv-09'))out.push(['pv-09',1]);
  if(ok('pv-11'))out.push(['pv-11',1]);
  if(ok('pv-12')&&a>=7&&a<=15&&c.friend)out.push(['pv-12',1,c.friend]);
  if(ok('pv-13')&&she298()&&a>=8&&a<=15)out.push(['pv-13',.7]);
  if(ok('pv-14')&&a>=8&&a<=15&&c.friend&&(c.kids>=2||step>=2))out.push(['pv-14',1,c.friend]);
 }
 if(step>=2){
  if(ok('pv-15')&&a<=15&&lunch298.has(cc))out.push(['pv-15',1]);
  if(ok('pv-18')&&a>=10)out.push(['pv-18',1.2]);
  if(st.seen['pv-20']==null&&a>=11)out.push(['pv-20',1.5]);
 }
 if(step>=3&&ok('pv-21'))out.push(['pv-21',1.5]);
 return out;
}
function bigScenes298(c,st,t){
 const out=[],a=c.age,B=child298Cfg.big,ok=id=>sceneOk298(st,id,t,B.again),press=bigFive298.has(c.cc)?B.norm:1;
 const near=c.sibs.slice().sort((x,y)=>Math.abs(x.age-a)-Math.abs(y.age-a))[0];
 if(ok('bg-01'))out.push(['bg-01',press,near]);
 if(ok('bg-02')&&a>=8&&near)out.push(['bg-02',press,near]);
 if(ok('bg-03')&&a>=7&&a<=13){const o=c.sibs.find(p=>p.age>=5&&p.age<=15);if(o)out.push(['bg-03',press,o]);}
 if(ok('bg-04')&&a>=8)out.push(['bg-04',press]);
 if(ok('bg-05')&&a>=7&&a<=15&&c.step>=1&&!anyClub298()&&typeof clubAge23==='function'&&clubAge23(sport298))out.push(['bg-05',press]);
 if(ok('bg-06')&&a<=15&&c.older.length)out.push(['bg-06',press]);
 if(ok('bg-07')&&a>=10&&c.younger.length)out.push(['bg-07',press,c.younger[c.younger.length-1]]);
 if(ok('bg-08')&&traitIds298(s).some(id=>['trait-11','trait-28','trait-43'].includes(id))){const o=c.sibs.find(p=>p.age>=6&&Math.abs(p.age-a)<=4);if(o)out.push(['bg-08',1,o]);}
 return out;
}
function parScenes298(c,st,t,step){
 const out=[],P=child298Cfg.par,ok=id=>sceneOk298(st,id,t,P.again);
 const k6=c.school.filter(p=>p.age<=15),noClub=k6.filter(p=>typeof childState55==='function'&&!childState55(p).clubs?.some(m=>m.status==='active'));
 if(step>=1){
  if(ok('pvp-01')&&s.job)out.push(['pvp-01',1.2,null,'money298']);
  if(ok('pvp-02')&&noClub.length)out.push(['pvp-02',1,pick298(noClub,'pvp02|'+t)]);
  {const k=c.school.filter(p=>p.age>=9&&p.age<=15);if(ok('pvp-03')&&k.length)out.push(['pvp-03',1,pick298(k,'pvp03|'+t)]);}
  {const k=c.school.filter(p=>p.age>=7);if(ok('pvp-04')&&k.length)out.push(['pvp-04',1,pick298(k,'pvp04|'+t)]);}
  if(ok('pvp-05')&&s.job&&c.eldest.age>=10&&c.eldest.age<=16&&c.kids.length>=2)out.push(['pvp-05',1,c.eldest]);
 }
 if(step>=2&&ok('pvp-06')&&overdueBill298())out.push(['pvp-06',1.2,null,'money298']);
 return out;
}
function bigParScenes298(c,st,t,step){
 const out=[],B=child298Cfg.bigp,ok=id=>sceneOk298(st,id,t,B.again),press=bigFive298.has(c.cc)?child298Cfg.big.norm:1;
 if(ok('bgp-01')&&c.school.length>=3)out.push(['bgp-01',press,pick298(c.school,'bgp01|'+t)]);
 if(ok('bgp-02')&&c.eldest.age>=13&&c.eldest.age<=17)out.push(['bgp-02',press,c.eldest]);
 if(ok('bgp-03')&&c.youngest.age>=4&&c.youngest.age<=10)out.push(['bgp-03',press,c.youngest]);
 if(ok('bgp-04')&&step>=1&&c.kids.length>=3)out.push(['bgp-04',press]);
 if(ok('bgp-05')&&c.eldest.age>=11&&c.eldest.age<=16)out.push(['bgp-05',1,c.eldest]);
 return out;
}
function partner298(){const P=typeof currentPartner==='function'?currentPartner():null;return P&&P.cohabit&&local298(P)?P:null;}
function kidClub298(K,type){try{return !!childState55(K).clubs?.some(m=>m.type===type&&m.status==='active');}catch(e){return false;}}
function overdueBill298(){
 return (s.debts||[]).find(d=>d.type==='bill32'&&d.balance>.01&&d.repayment35?.status!=='active')||null;
}
// Уже показанная сцена — вес ×again^n (n — сколько раз показана): одна сцена не повторяется каждый год.
function pickW298(list,key){
 if(!list.length)return null;
 const cnt=s.child298?.cnt||{},k=child298Cfg.repeat;
 list=list.filter(x=>(cnt[x[0]]||0)<child298Cfg.maxShow).map(x=>{const y=x.slice();y[1]=x[1]*Math.pow(k,cnt[x[0]]||0);return y;});
 if(!list.length)return null;
 const sum=list.reduce((n,x)=>n+x[1],0);let r=h298(key)*sum,x=list[list.length-1];
 for(const y of list){r-=y[1];if(r<0){x=y;break;}}
 return x;
}
function push298(type,x,t){
 const q={type,kind:x[0],t};
 if(x[2])q.personId=x[2].id;
 s.pending.push(q);
 return true;
}

// ---------- Ход месяца ----------
function month298(){
 if(!s||s.dead||!s.clock)return;
 const st=st298(),t=tick298();
 if(st.mt===t)return;
 st.mt=t;
 if(t<=st.since)return; // мягкий вход: в месяц первой загрузки ничего не приходит
 fundMark298(st,t);
 if(s.age<18)kidMonth298(st,t);
 else parentMonth298(st,t);
}
function fundMark298(st,t){
 for(const m of s.clubs19?.memberships||[]){const f=fundOf298(m);if(f){m.free298=true;if(!f.mid)f.mid=m.id;}}
 // Отложенная запись так и не состоялась — фонд больше не ждёт.
 for(const [type,f] of Object.entries(st.fund||{}))if(!f.mid&&t>f.t+1&&!fundValid298(type))delete st.fund[type];
}
function kidMonth298(st,t){
 const g=gig298();
 if(g&&gigAmt298(t)>0){grades298(child298Cfg.grades);if(g.ext&&t===g.t0+g.m+1&&sketchOk298())rec298('pv-04c');}
 const c=kc298();
 if(!c){st.hard=0;return;}
 if(c.step>=1){st.tr[c.step]=(st.tr[c.step]||0)+1;}
 st.hard=c.step>=2?(st.hard||0)+1:0;
 // Записи.
 if(st.refuse>=3&&(st.r19==null||t-st.r19>=36)&&rec298('pv-19',{par:c.par})){st.r19=t;st.refuse=0;}
 if(st.hard>=12&&c.age>=9&&c.age<14&&st.r22==null&&rec298('pv-22'))st.r22=t;
 if(c.big)bigRecords298(st,t,c);
 if(busy298())return;
 const f=freq298();
 if(c.step>=1&&t-(st.lastPov??-99)>=child298Cfg.pov.gap&&h298('pov|'+t)<child298Cfg.pov.chance[c.step]*f){
  const x=pickW298(kidScenes298(c,st,t),'povPick|'+t);
  if(x)return push298('pov298',x,t);
 }
 if(c.big&&t-(st.lastBig??-99)>=child298Cfg.big.gap&&h298('big|'+t)<child298Cfg.big.chance*f){
  const x=pickW298(bigScenes298(c,st,t),'bigPick|'+t);
  if(x)return push298('big298',x,t);
 }
}
function bigRecords298(st,t,c){
 const sk=child298Cfg.sketch*(bigFive298.has(c.cc)?1.5:1);
 // Вы — старший / средний / младший: один раз за детство, 8–13 лет.
 if(st.role==null&&c.age>=8&&c.age<=13&&h298('role|'+t)<.08&&rec298(!c.older.length?'bg-10':!c.younger.length?'bg-12':'bg-11'))st.role=t;
 // Один торт на нескольких: именинники месяца (месяц рождения людей — из рождения в игре или по зерну).
 if(t-(st.cake??-99)>=24){
  const m=s.clock.month,n=1*((s.birthMonth??0)===m)+c.sibs.filter(p=>bm298(p)===m).length;
  if(n>=2&&h298('cake|'+t)<sk*2&&sketchOk298()){const w=extra298.cake[Math.min(4,n)];if(rec298('bg-09',{X:w[0],W:w[1],Y:w[2]}))st.cake=t;}
 }
}
function bm298(p){
 const b=p?.bio27?.born;
 if(Number.isFinite(b))return (((s.clock.month-(tick298()-b))%12)+12)%12;
 return Math.floor(h298('bm|'+p.id)*12)%12;
}
function parentMonth298(st,t){
 const c=pc298();
 if(!c){st.lastStep298=0;return;}
 const pv=povp298(),step=pv.step||0;
 st.lastStep298=step;
 if(step>=1){st.pm[step]=(st.pm[step]||0)+1;st.pmk??={};for(const k of c.kids)if(k.age>=6){const x=st.pmk[k.id]??={1:0,2:0,3:0};x[step]=(x[step]||0)+1;}}
 // «Эта зима»: тяжело в двух зимних месяцах из трёх — запись в первый месяц весны.
 const south=south298.has(s.country),m=s.clock.month,winter=south?[5,6,7]:[11,0,1],spring=south?8:2;
 if(winter.includes(m)){const y=south?s.year:(m===11?s.year+1:s.year);if(st.win?.y!==y)st.win={y,n:0};if(step>=2)st.win.n++;}
 if(m===spring&&st.win&&st.win.n>=2&&st.win.done!==st.win.y){const k=pick298(c.school,'winter|'+t)||c.eldest;if(rec298('pvp-07',{p:k},'Семья'))st.win.done=st.win.y;}
 if(c.big){
  const sk=child298Cfg.sketch*(bigFive298.has(c.cc)?1.5:1)*.12;
  const n=c.kids.length+1+(partner298()?1:0);
  if(t-(st.quiet??-99)>=12&&h298('quiet|'+t)<sk&&sketchOk298()){if(rec298('bgp-07',{X:extra298.breath[Math.min(10,n)]},'Семья'))st.quiet=t;}
  else if(step<=1&&t-(st.tickets??-99)>=24&&h298('tickets|'+t)<sk&&sketchOk298()){if(rec298('bgp-06',{X:extra298.table[Math.min(8,n)]||String(n)},'Семья'))st.tickets=t;}
 }
 if(busy298())return;
 const f=freq298();
 if(step>=1&&t-(st.lastPar??-99)>=child298Cfg.par.gap&&h298('par|'+t)<child298Cfg.par.chance[step]*f){
  const x=pickW298(parScenes298(c,st,t,step),'parPick|'+t);
  if(x)return push298(x[3]||'povp298',x,t);
 }
 if(c.big&&t-(st.lastBigp??-99)>=child298Cfg.bigp.gap&&h298('bigp|'+t)<child298Cfg.bigp.chance*f){
  const x=pickW298(bigParScenes298(c,st,t,step),'bigpPick|'+t);
  if(x)return push298('bigp298',x,t);
 }
}

// ---------- Окна ----------
// Показ: ставит лимиты (окно, которое шлюз не пропустил, не считается).
function shown298(q,field){
 const st=st298(),t=tick298();
 if(q.shown298!=null)return;
 q.shown298=t;st.seen[q.kind]=t;st[field]=t;st.st.win=(st.st.win||0)+1;st.cnt??={};st.cnt[q.kind]=(st.cnt[q.kind]||0)+1;
}
function opt298(row,o,fn,extra={}){
 const [l,h,why]=row;
 const dis=!!extra.disabled;
 return {label:fill298(extra.label??l,o),hint:dis?fill298(extra.why??why??'',o)||undefined:(fill298(extra.hint??h,o)||undefined),disabled:dis,fn};
}
// Минимальная ступень сцены (бедность) — проверяется и при показе: окно, отложенное шлюзом, могло устареть.
const minStep298={'pv-15':2,'pv-18':2,'pv-20':2,'pv-21':3};
function kidValid298(q,c){
 if(q.type==='big298')return c.big&&(q.kind!=='bg-05'||c.step>=1);
 return c.step>=(minStep298[q.kind]||1);
}
function parValid298(q,c,step){
 switch(q.kind){
  case 'pvp-01':return step>=1&&!!s.job;
  case 'pvp-06':return step>=2&&!!overdueBill298();
  case 'bgp-04':return step>=1&&c.big;
 }
 return q.type==='bigp298'?c.big:step>=1;
}
function winKid298(q){
 const c=kc298();if(!c)return null;
 const T=texts298[q.kind];if(!T)return null;
 if(!kidValid298(q,c))return null;
 const N=q.personId!=null?living(q.personId):null;
 if(['pv-05','pv-12','pv-14','bg-02','bg-03','bg-07','bg-08'].includes(q.kind)&&!N)return null;
 const o={par:c.par,F:c.F,p:N,Y:years(s.age)},t=tick298(),P=c.par;
 const R=(row,fn,ex)=>opt298(row,o,fn,ex);
 const done=()=>{};
 const st=st298();
 let title=T.title,text=T.text,opts=[];
 switch(q.kind){
  case 'pv-01':{
   o.X=coins298[c.cc]||extra298.coins;
   opts=[R(T.opts[0],()=>{startGig298('bottles');earn298(evening298());}),
    R(T.opts[1],()=>{s.cash+=evening298();giveParent298(P,evening298());rel298(P,{trust:2,affection:1});rec298('pv-07',{par:P});}),
    R(T.opts[2],()=>{earn298(evening298());})];
   break;}
  case 'pv-02':{
   o.W=N?fill298(extra298.pv02pair,{p:N}):extra298.pv02solo;
   opts=[R(T.opts[0],()=>{startGig298('paper',N?.5:1,N);earn298(evening298()*(N?.5:1));if(N)rel298(N,{affection:1});}),
    R(T.opts[1],()=>{s.cash+=evening298();giveParent298(P,evening298());rel298(P,{strain:2,affection:1});}),
    R(T.opts[2],()=>mood298(1))];
   break;}
  case 'pv-03':
   opts=[R(T.opts[0],()=>{rel298(P,{affection:3});grades298(-1);}),R(T.opts[1],()=>rel298(P,{affection:1})),R(T.opts[2],()=>{mood298(2);rel298(P,{strain:1});})];
   break;
  case 'pv-04':{
   const job=q.job298||(q.job298=oddJob298()),J=extra298.jobs[job];
   title=fill298(T.title,{X:J[0]});o.W=J[1];
   opts=[R(T.opts[0],()=>{startGig298(job);},{hint:J[2]}),
    R(T.opts[1],()=>{startGig298(job,.5,N);rel298(N,{affection:2});},{disabled:!N,why:'Позвать некого'}),
    R(T.opts[2],done)];
   if(!N)opts.splice(1,1);
   break;}
  case 'pv-05':{
   const F=c.friend;
   opts=[R(T.opts[0],()=>{rel298(N,{affection:2});rel298(P,{trust:2});grades298(-1);}),
    opt298(T.opts[1],{...o,p:F},()=>{rel298(F,{affection:1});mood298(1);}),
    R(T.opts[2],()=>{grades298(1);rel298(P,{strain:1});})];
   if(!F)opts.splice(1,1);
   break;}
  case 'pv-04b':
   title=fill298(T.title,o);
   opts=[R(T.opts[0],()=>{startGig298('dog');}),
    R(T.opts[1],()=>{startGig298('dog',.5,N);rel298(N,{affection:2});}),
    R(T.opts[2],done)];
   if(!N)opts.splice(1,1);
   break;
  case 'pv-08':return clubWin298(q,c,sport298);
  case 'pv-09':{
   const price=cost298()*child298Cfg.trip,G=c.gran,gCash=G&&typeof parentAvailable17==='function'?parentAvailable17(G):0,help=help298.has(c.cc);
   const go=key=>{rec298('tripGo',{X:extra298.tripWhy[key]});mood298(3);};
   opts=[R(T.opts[0],()=>{rec298('pv-10');mood298(-2);st.refuse=(st.refuse||0)+1;}),
    R(T.opts[1],()=>{if(h298('tripSchool|'+t)<child298Cfg.schoolHelp)go('school');else{rec298('tripNo');mood298(-2);}},{disabled:!help}),
    R(T.opts[2],()=>{const paid=gCash>=price?calm298(()=>payFrom298(G,price,'Поездка класса')):false;if(paid){go(G.role==='Дедушка'?'granM':'gran');rel298(G,{affection:2});}},
     {label:G?.role==='Дедушка'?extra298.granAsk:undefined,disabled:!G||gCash<price,why:!G?undefined:extra298.noMoney}),
    R(T.opts[3],()=>{if(fin298(s.cash)>=price){s.cash-=price;go('own');}else{const k=bestGig298();if(k&&!gigActive298()&&!s.job){startGig298(k);}rec298('tripNo');mood298(-1);}},{disabled:s.age<12})];
   break;}
  case 'pv-11':{
   const v=tutor298.has(c.cc)&&(!uniform298.has(c.cc)||h298('school|'+c.cc+'|'+t)<.5)?'tutor':uniform298.has(c.cc)?'uniform':'fees';
   text=fill298(T.text,{X:T.lead[v]});
   const amount=cost298()*(v==='tutor'?.015:.01),key='school298:'+t;
   opts=[R(T.opts[0],()=>{calm298(()=>typeof spend231==='function'&&spend231(amount,'Школьные деньги',key));rel298(P,{strain:1});}),
    R(T.opts[1],()=>{mood298(-1);st.refuse=(st.refuse||0)+1;}),
    R(T.opts[2],()=>{const half=amount/2;if(fin298(s.cash)>=half)s.cash-=half;else calm298(()=>typeof spend231==='function'&&spend231(half,'Школьные деньги',key));mood298(-1);},{label:v==='tutor'?T.tutorOpt:undefined})];
   break;}
  case 'pv-12':
   opts=[R(T.opts[0],()=>{mood298(1);rel298(N,{affection:2});}),
    R(T.opts[1],()=>{calm298(()=>typeof spend231==='function'&&spend231(cost298()*.003,'Подарок другу','gift298:'+t));mood298(-1);rel298(N,{affection:1});}),
    R(T.opts[2],()=>{rel298(N,{affection:-3});mood298(-1);rec298('pv-16');st.bday=tick298();})];
   break;
  case 'pv-13':
   opts=[R(T.opts[0],done),R(T.opts[1],()=>mood298(h298('joke|'+t)<.6?1:-2)),R(T.opts[2],()=>mood298(-2))];
   break;
  case 'pv-14':
   opts=[R(T.opts[0],()=>{rec298('pv-17',{p:N});rel298(N,{affection:3});mood298(2);}),R(T.opts[1],()=>{rec298('pv-16');rel298(N,{affection:-1});}),R(T.opts[2],()=>rel298(N,{affection:1}))];
   break;
  case 'pv-15':{
   const F=c.friend;
   opts=[R(T.opts[0],()=>mood298(-1)),R(T.opts[1],()=>{mood298(-2);if(F)rel298(F,{affection:-1});}),R(T.opts[2],()=>{health298(-1);mood298(-1);grades298(-1);})];
   break;}
  case 'pv-18':{
   const mine=fin298(s.cash),need=cost298()*.01;
   opts=[R(T.opts[0],()=>rel298(P,{trust:3,strain:1})),R(T.opts[1],()=>{rel298(P,{affection:2});grades298(-1);}),
    R(T.opts[2],()=>{giveParent298(P,Math.min(mine,need));rel298(P,{trust:2});},{disabled:mine<cost298()*.001})];
   break;}
  case 'pv-20':
   opts=[R(T.opts[0],()=>{rel298(P,{trust:5,affection:2});mood298(-1);}),R(T.opts[1],()=>rel298(P,{trust:-2})),R(T.opts[2],()=>{rel298(P,{affection:4});mood298(1);})];
   break;
  case 'pv-21':{
   const box=help298.has(c.cc),X=extra298.parcel,help=()=>{P.privateCash=fin298(P.privateCash)+cost298()*.01/fin298(fxRate86(P.country)||1);};
   if(!box){title=X.title;text=X.text;}
   opts=[R(T.opts[0],()=>{help();rel298(P,{affection:2});}),
    R(box?T.opts[1]:X.ask,()=>{help();rel298(P,{trust:2});mood298(-1);}),
    R(T.opts[2],()=>{help();mood298(-1);})];
   break;}
  // Большая семья
  case 'bg-01':{
   const n=Math.min(8,Math.max(3,c.kids)),S=N||c.sibs[0];o.X=extra298.queue[n];o.p=S;
   opts=[R(T.opts[0],()=>{mood298(-1);grades298(1);}),R(T.opts[1],()=>{mood298(1);if(S)rel298(S,{affection:-2});}),R(T.opts[2],done)];
   break;}
  case 'bg-02':{
   const f=c.sibs.every(p=>p.gender==='f'),m=c.sibs.every(p=>p.gender!=='f');
   o.X=extra298.roommates[m?'m':f?'f':'mix'];
   opts=[R(T.opts[0],()=>rel298(N,h298('room|'+t)<.5?{affection:3}:{strain:3})),R(T.opts[1],()=>{rel298(P,{affection:1});mood298(h298('border|'+t)<.5?2:-1);}),R(T.opts[2],()=>mood298(-1))];
   break;}
  case 'bg-03':
   opts=[R(T.opts[0],()=>rel298(P,{affection:2,strain:1})),R(T.opts[1],()=>mood298(-1)),R(T.opts[2],()=>{rel298(P,{affection:3});mood298(2);})];
   break;
  case 'bg-04':
   o.X=extra298.table[Math.min(8,Math.max(3,c.kids))];
   opts=[R(T.opts[0],done),R(T.opts[1],()=>grades298(1)),R(T.opts[2],()=>{grades298(1);health298(-1);})];
   break;
  case 'bg-05':{
   const Y=c.younger[c.younger.length-1],O=c.older[0],to=Y||O,w=Y?extra298.yieldTo.young:extra298.yieldTo.old,fee=typeof clubsCatalog19!=='undefined'?cost298()*clubsCatalog19[sport298].fee:0;
   const mine=fin298(s.cash),need=fee*child298Cfg.club;
   o.X=to?.gender==='f'?w[1]:w[0];
   const sib=()=>c.sibs.length?pick298(c.sibs,'bg05|'+t):null;
   opts=[R(T.opts[0],()=>{rel298(P,{affection:2});mood298(-2);}),
    R(T.opts[1],()=>{if(h298('insist|'+t)<.5){join298(sport298);const x=sib();if(x)rel298(x,{affection:-3});}else mood298(-2);}),
    R(T.opts[2],()=>{if(h298('lot|'+t)<1/c.kids)join298(sport298);else mood298(-1);}),
    R(T.opts[3],()=>{giveParent298(P,need);join298(sport298);},{disabled:mine<need||!(need>0)})];
   break;}
  case 'bg-06':{
   const O=c.older[0],S=extra298.sweater;
   o.X=(O?.gender==='f'?S.sis:S.bro)+(c.older.length>=3?S.more2:c.older.length===2?S.more1:'');
   const x=c.sibs.length?pick298(c.sibs,'bg06|'+t):null;
   opts=[R(T.opts[0],()=>mood298(-1)),R(T.opts[1],()=>{calm298(()=>typeof spend231==='function'&&spend231(cost298()*.005,'Новый свитер','sweater298:'+t));if(x)rel298(x,{affection:-1});}),R(T.opts[2],()=>mood298(1))];
   break;}
  case 'bg-07':
   opts=[R(T.opts[0],()=>rel298(N,{affection:3})),R(T.opts[1],()=>rel298(P,{trust:1})),R(T.opts[2],done)];
   break;
  case 'bg-08':
   opts=[R(T.opts[0],()=>{rel298(N,{affection:3});mood298(2);}),R(T.opts[1],()=>{rel298(N,{affection:1});mood298(1);})];
   break;
  default:return null;
 }
 shown298(q,q.type==='big298'?'lastBig':'lastPov');
 return {title:fill298(title,o),text:fill298(text,o),opts};
}
// Взнос до пятницы: спонтанная сцена (секция — футбол) и запись в секцию, когда дома «тяжело» (joinClub19).
function clubWin298(q,c,type){
 const T=texts298['pv-08'],t=tick298(),st=st298(),P=c.par,help=help298.has(c.cc);
 const o={par:P,F:c.F,X:extra298.clubs[type]||extra298.clubs.other};
 const opts=[opt298(T.opts[0],o,()=>{if(h298('ask|'+type+'|'+t)<(child298Cfg.ask[c.step]??.5)){clubOut298(type,'yes');join298(type);}else{clubOut298(type,'no');rec298('clubNo');mood298(-1);st.refuse=(st.refuse||0)+1;}}),
  opt298(T.opts[1],o,()=>{clubOut298(type,'no');mood298(-2);st.refuse=(st.refuse||0)+1;st.noClub=tick298();}),
  opt298(T.opts[2],o,()=>{if(h298('help|'+type+'|'+t)<child298Cfg.schoolHelp){clubOut298(type,'fund');if(join298(type,true))rec298('clubHelp');}else{clubOut298(type,'no');mood298(-1);}},{disabled:!help})];
 if(q)shown298(q,'lastPov');
 clubOut298(type,'shown');
 return {title:fill298(T.title,o),text:fill298(T.text,o),opts};
}
function payFrom298(G,price,purpose){
 if(!G||typeof transaction17!=='function')return false;
 return !!transaction17({key:'gran298:'+tick298()+':'+G.id,purpose,initiator:G.id,participants:[G.id,'player'],parts:[{payer:G.id,amount:price}]});
}
function winPar298(q){
 const c=pc298();if(!c)return null;
 const T=texts298[q.kind];if(!T)return null;
 const K=q.personId!=null?living(q.personId):null;
 if(['pvp-02','pvp-03','pvp-04','pvp-05','bgp-02','bgp-03','bgp-05'].includes(q.kind)&&(!K||!c.kids.includes(K)))return null;
 const o={p:K,Y:K?years(K.age):''},t=tick298(),st=st298(),step=povp298().step||0;
 if(!parValid298(q,c,step))return null;
 const R=(row,fn,ex)=>opt298(row,o,fn,ex),done=()=>{};
 let title=T.title,text=T.text,opts=[];
 const kin=(typeof parents17==='function'?parents17():[]).filter(p=>p.alive);
 const money=()=>fin298(s.cash);
 switch(q.kind){
  case 'pvp-01':{
   const help=help298.has(c.cc),used=t-(st.helpT??-99)<12;
   opts=[R(T.opts[0],()=>familyFinance17(),{disabled:!kin.length||typeof familyFinance17!=='function'}),
    R(T.opts[1],()=>{if(typeof setStrategy40==='function'&&finance40().strategy!=='frugal')setStrategy40('frugal');mood298(-1);}),
    R(T.opts[2],()=>calm298(()=>assign('overtime')),{disabled:!s.job||typeof assign!=='function'}),
    R(T.opts[3],()=>{st.helpT=tick298();s.cash+=cost298()/12*(.18+.12*c.kids.length)*.5;rec298('helpFamily',{},'Семья');mood298(-1);},{disabled:!help||used,why:used?'Уже обращались в этом году':undefined})];
   break;}
  case 'pvp-02':{
   const why=typeof clubWhy61==='function'?clubWhy61(K,sport298):'',free=freeKidClub298(K),other=why&&!/^Не хватает/.test(why)?why:'';
   const fee=typeof clubsCatalog19!=='undefined'?cost298()*clubsCatalog19[sport298].fee:0,help=help298.has(c.cc);
   opts=[R(T.opts[0],()=>{calm298(()=>enrollChildClub61(K.id,sport298));mood298(-1);},{disabled:!!why||typeof enrollChildClub61!=='function',why}),
    R(T.opts[1],()=>{rel298(K,{affection:-1});st.kidStop[K.id]=tick298();}),
    R(T.opts[2],()=>{calm298(()=>enrollChildClub61(K.id,free));mood298(1);},{disabled:!free}),
    // Школа платит полгода взносов: деньги — на счёт перед записью (запись проверяет, хватает ли на взнос), запись не
    // состоялась (окно «Неделя не сходится», отказ) — деньги не остаются.
    R(T.opts[3],()=>{if(h298('school|'+K.id+'|'+t)<.5&&!other){s.cash+=fee*6;calm298(()=>enrollChildClub61(K.id,sport298));if(kidClub298(K,sport298))rel298(K,{affection:1});else s.cash-=fee*6;}else mood298(-1);},{disabled:!help||!!other,why:other||undefined})];
   break;}
  case 'pvp-03':{
   const X=deposit298Has(c.cc)?extra298.pvp03.bottles:scrap298.has(c.cc)?extra298.pvp03.paper:extra298.pvp03.other;o.X=X;
   opts=[R(T.opts[0],()=>{s.cash+=evening298();rel298(K,{affection:2});rec298('pvp-08',{p:K,X},'Семья');}),
    R(T.opts[1],()=>rel298(K,{affection:1,trust:1})),
    R(T.opts[2],()=>{rel298(K,{affection:1});mood298(1);},{disabled:step>=2})];
   break;}
  case 'pvp-04':{
   const price=cost298()*child298Cfg.trip;
   opts=[R(T.opts[0],()=>{s.cash-=price;rel298(K,{affection:3});},{disabled:money()<price}),
    R(T.opts[1],()=>{st.kidStop[K.id]=tick298();}),
    R(T.opts[2],()=>rel298(K,h298('ask|'+K.id+'|'+t)<.5?{trust:1,affection:1}:{trust:1}))];
   break;}
  case 'pvp-05':
   opts=[R(T.opts[0],()=>rel298(K,{affection:1})),R(T.opts[1],()=>rel298(K,{affection:2})),R(T.opts[2],()=>{rel298(K,{affection:1,trust:1});mood298(-1);})];
   break;
  case 'pvp-06':{
   const d=overdueBill298();
   opts=[R(T.opts[0],()=>{if(d&&typeof billTermsMenu35==='function')billTermsMenu35(d.id);},{disabled:!d||typeof billTermsMenu35!=='function'}),
    R(T.opts[1],()=>familyFinance17(),{disabled:!kin.length||typeof familyFinance17!=='function'}),
    R(T.opts[2],()=>mood298(-1))];
   break;}
  case 'bgp-01':{
   const P=partner298(),part=!!P,G=kin.filter(local298)[0];
   opts=[R(T.opts[0],()=>rel298(P,{affection:1}),{disabled:!part}),R(T.opts[1],()=>rel298(G,{affection:1}),{disabled:!G}),R(T.opts[2],()=>rel298(K,{affection:-1}))];
   break;}
  case 'bgp-02':{
   const price=cost298()*.01,Y=c.youngest!==K?c.youngest:null;
   opts=[R(T.opts[0],()=>{s.cash-=price;rel298(K,{affection:3});},{disabled:money()<price}),
    R(T.opts[1],()=>{rel298(K,{affection:3});if(Y)rel298(Y,{affection:-2});}),R(T.opts[2],()=>rel298(K,{affection:-2}))];
   break;}
  case 'bgp-03':{
   const other=c.kids.filter(p=>p!==K).sort((a,b)=>Math.abs(a.age-K.age)-Math.abs(b.age-K.age))[0];
   o.W=extra298.jealousW[other?.gender==='f'?'f':'m'];title=fill298(T.title,o);
   opts=[R(T.opts[0],()=>rel298(K,{affection:4})),R(T.opts[1],()=>rel298(K,{affection:1})),R(T.opts[2],()=>rel298(K,{affection:-1}))];
   break;}
  case 'bgp-04':{
   const by=c.kids.slice().sort((a,b)=>b.age-a.age),E=by[0],M=by[Math.floor(by.length/2)],Y=by[by.length-1],X=extra298.choose,g=p=>p?.gender==='f'?1:0;
   const price=cost298()*.008,dis=money()<price;
   o.X=[X.eld[g(E)],X.mid[g(M)],X.yng[g(Y)]].join(', ').replace(/, ([^,]*)$/,' или $1');
   const give=K2=>()=>{s.cash-=price;rel298(K2,{affection:2});for(const p of c.kids)if(p!==K2)rel298(p,{affection:-1});};
   opts=[opt298([X.eldB[g(E)],'','На счёте нет этих денег'],o,give(E),{disabled:dis}),opt298([X.midB[g(M)],'','На счёте нет этих денег'],o,give(M),{disabled:dis}),
    opt298([X.yngB[g(Y)],'','На счёте нет этих денег'],o,give(Y),{disabled:dis}),R(T.opts[3],()=>{for(const p of c.kids)rel298(p,{affection:-1});})];
   break;}
  case 'bgp-05':{
   const n=c.kids.length;o.X=extra298.all[Math.min(8,Math.max(3,n))];
   const G=kin.filter(local298)[0],price=cost298()*.005;
   opts=[R(T.opts[0],()=>{if(G)rel298(G,{affection:1});else s.cash-=price;rel298(K,{affection:2});},{disabled:!G&&money()<price}),
    R(T.opts[1],()=>rel298(K,{affection:2})),R(T.opts[2],()=>rel298(K,{affection:-2}))];
   break;}
  default:return null;
 }
 shown298(q,q.type==='bigp298'?'lastBigp':'lastPar');
 return {title:fill298(title,o),text:fill298(text,o),opts};
}
const win298={pov298:winKid298,big298:winKid298,povp298:winPar298,bigp298:winPar298,money298:winPar298};
// Карточка 273: текст — подписью сверху, все варианты — главными кнопками (серые — с причиной).
function show298(title,text,opts){
 const vis=(opts||[]).filter(o=>o&&!o.hidden).map(o=>o.label);
 if(typeof nextCard273!=='undefined'&&vis.length){
  nextCard273={kind:'child298',area:'Семья',build:()=>({rows:[],need:[],more:[],main:vis.slice(),foot:[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function openWin298(q){
 const skip=()=>{
  s.pending.shift();save();
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead)return skip();
 let v=null;
 try{st298();v=win298[q.type]?.(q)||null;}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);v=null;}
 if(!v)return skip();
 const opts=v.opts.map(o=>({...o,fn:()=>{if(s.pending[0]!==q)return;s.pending.shift();try{o.fn?.();}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}}}));
 return show298(v.title,v.text,opts);
}

// ---------- Запись в секцию, когда дома «тяжело» (6–15) ----------
if(B298.joinClub19){
 joinClub19=function(type,...rest){
  try{
   const c=s&&!s.dead&&s.age>=6&&s.age<=15?kc298():null;
   if(c&&c.step>=2&&paidClub298(type)&&!clubMember298(type)&&!fundValid298(type)&&typeof clubAge23==='function'&&clubAge23(type)){
    const st=st298(),t=tick298(),a=st.clubAsk?.[type];
    // 298 по проверке: в этом году уже спрашивали — родители нашли взнос (yes) или платит фонд (fund) — запись как
    // обычно; отказ или окно закрыли без ответа — без нового броска: дома нет денег на взнос.
    if(a&&t-a.t<12){
     if(a.out!=='yes'&&a.out!=='fund')return toast(extra298.clubNoMoney);
    }else{
     const v=clubWin298(null,c,type);
     if(v)return show298(v.title,v.text,v.opts.map(o=>({...o,fn:()=>{try{o.fn?.();}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}save();render();}})));
    }
   }
  }catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}
  return B298.joinClub19.call(this,type,...rest);
 };
}
// «Найти подработку» до 16 лет: вместо «станет доступна с 16 лет» — подработки детства (с 9 лет).
if(B298.work){
 work=function(...args){
  try{if(s&&!s.dead&&s.age>=9&&s.age<16&&(gigActive298()||gigOptions298().length))return gigMenu298();}catch(e){console.error(e);}
  return B298.work.apply(this,args);
 };
}

// ---------- Деньги: зачисление, строка, monthlyBudget ----------
monthlyFinance=function(...args){
 const out=B298.monthlyFinance.apply(this,args);
 try{creditGig298();}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}
 return out;
};
if(B298.lines27514){
 lines27514=function(...args){
  const L=B298.lines27514.apply(this,args);
  try{
   if(L&&L.minor&&s&&s.age<18){
    const v=gigAmt298(tick298());
    if(v>=.5)L.inc.push({id:'gig298',label:fill298(extra298.gigLine,{X:extra298.gigLabel[gigKind298(gig298(),tick298())]||''}),v,note:''});
   }
  }catch(e){console.error(e);}
  return L;
 };
}
monthlyBudget=function(...args){
 const b=B298.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&s.age<18&&gig298()&&typeof at27514==='function'){
   const v=at27514(1,()=>gigAmt298(tick298()));
   if(v>0){b.income=fin298(b.income)+v;b.free=fin298(b.free)+v;}
  }
 }catch(e){console.error(e);}
 return b;
};

// «Финансы» ребёнка: money2734 подписывает доход ребёнка «пособие», а 27514 детей до 18 не трогает — строка «Приходит»
// по строкам lines27514 (подработка с работой с 16 лет и «Подработка · …»), и своя строка подработки со сроком.
if(typeof financeBuild2734==='function'){
 const base=financeBuild2734;
 financeBuild2734=function(ctx,...rest){
  const card=base.call(this,ctx,...rest);
  try{
   if(card&&s&&s.age<18&&typeof at27514==='function'&&Array.isArray(card.rows)){
    const L=at27514(1,lines27514),inc=(L.inc||[]).filter(l=>l.v>=.5),r1=card.rows.find(r=>r.label==='Приходит');
    if(r1&&inc.length){const sum=inc.reduce((n,l)=>n+l.v,0);r1.value=money298(sum)+'/мес.';r1.note=inc.map(l=>l.label.toLowerCase()).join(' · ');}
    const gl=inc.find(l=>l.id==='gig298'),g=gig298();
    if(gl&&g){
     const end=gigEnd298(g),last=g.stop!=null?Math.min(end,g.stop):end,when=typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(last,monthOf273):'';
     const i=card.rows.indexOf(r1);
     card.rows.splice(i+1,0,{label:'Подработка',value:money298(gl.v)+'/мес.',note:extra298.gigLabel[gigKind298(g,tick298()+1)]+(when?' · до '+when:'')});
    }
   }
  }catch(e){console.error(e);}
  return card;
 };
}

// ---------- След детства: «привычка беречь» ----------
// y = (месяцы «туго» + 2 × «тяжело» + 3 × «очень тяжело») / 12 за детство; доля образа жизни ×(1 − per·y), не ниже 1 − max.
function thrift298(){
 if(!s||s.age<18)return 1;
 const tr=s.child298?.tr;if(!tr)return 1;
 const y=(fin298(tr[1])+2*fin298(tr[2])+3*fin298(tr[3]))/12,T=child298Cfg.thrift;
 return 1-Math.min(T.max,T.per*y);
}
if(B298.lifestyleAgeShare282){
 lifestyleAgeShare282=function(...args){return B298.lifestyleAgeShare282.apply(this,args)*thrift298();};
}
if(B298.note282){
 note282=function(r,...rest){
  const n=B298.note282.call(this,r,...rest);
  try{if(thrift298()<.995)return n+' · '+extra298.thriftNote;}catch(e){}
  return n;
 };
}

// ---------- Мысли (277.1) ----------
const srcs298=['pov298','big298','povp298','bigp298'];
function th298(id,o){return fill298(thoughts298[id],o);}
function thoughtCands298(){
 const st=s.child298,t=tick298(),out=[];if(!st)return out;
 const add=(src,sub,w,make,key=sub)=>out.push({src,key:src+':'+key,w,make:()=>({...make(),sub})});
 if(s.age<18){
  const c=kc298();if(!c)return out;
  const P=c.par;
  if(c.step>=1&&(st.noClub!=null&&t-st.noClub>=1&&t-st.noClub<=6||!anyClub298()&&t-(st.lastPov??-99)<=6))add('pov298','mt-01',1,()=>({text:th298('mt-01'),pid:P.id}));
  const g=gig298();if(g&&(gigActive298()||t-gigEnd298(g)<=3)&&t>g.t0)add('pov298','mt-02',1,()=>({text:th298('mt-02')}));
  if(st.bday!=null&&t-st.bday>=1&&t-st.bday<=4)add('pov298','mt-03',1,()=>({text:th298('mt-03'),pid:P.id}));
  if(c.big){
   add('big298','mt-04',1,()=>({text:th298('mt-04'),pid:P.id}));
   if(!c.older.length&&c.younger.length>=2)add('big298','mt-05',1,()=>({text:th298('mt-05'),pid:P.id}));
  }
  return out;
 }
 const c=pc298();if(!c)return out;
 if((st.lastStep298??0)>=1&&s.job)add('povp298','mtp-01',1,()=>({text:th298('mtp-01')}));
 for(const K of c.kids){
  const x=st.kidStop?.[K.id];
  if(x!=null&&t-x>=1&&t-x<=6)add('povp298','mtp-02',1,()=>({text:th298('mtp-02',{p:K}),pid:K.id}),'mtp-02:'+K.id);
 }
 if(c.big)add('bigp298','mtp-03',.7,()=>({text:th298('mtp-03')}));
 return out;
}
function acts298(cur){
 const B=thoughts298.btn,p=cur.pid!=null?living(cur.pid):null,out=[];
 try{
  const meet=(q,label)=>{if(q&&typeof meetingsMenu53==='function')out.push({label,fn:()=>meetingsMenu53(q.id)});};
  switch(cur.sub){
   case 'mt-01':case 'mt-04':meet(p,B.talk);break;
   case 'mt-02':{if(!gigActive298()&&!gigWhy298())out.push({label:B.gig,fn:()=>gigMenu298()});break;}
   case 'mt-03':meet(p,fill298(B.talkT,{F:forms298(p)}));break;
   case 'mt-05':meet(p,B.self);break;
   case 'mtp-01':if(typeof financeMenu==='function')out.push({label:B.budget,fn:()=>financeMenu()});break;
   case 'mtp-02':meet(p,p?.gender==='f'?B.kidDaughter:B.kidSon);break;
   case 'mtp-03':{const c=pc298(),k=c?c.kids.slice().sort((a,b)=>(a.bond||0)-(b.bond||0))[0]:null;meet(k,B.evening);break;}
  }
 }catch(e){console.error(e);}
 return out;
}
function still298(cur){
 const st=s?.child298,t=tick298();if(!st)return false;
 if(cur.src==='pov298'||cur.src==='big298'){
  if(s.age>=18)return false;
  const c=kc298();if(!c)return false;
  if(cur.sub==='mt-01')return c.step>=1&&!anyClub298();
  if(cur.sub==='mt-02'){const g=gig298();return !!g&&t-gigEnd298(g)<=3;}
  if(cur.sub==='mt-04'||cur.sub==='mt-05')return c.big;
  return true;
 }
 if(s.age<18)return false;
 const c=pc298();if(!c)return false;
 if(cur.sub==='mtp-02'){const p=living(cur.pid);return !!p&&c.kids.includes(p);}
 if(cur.sub==='mtp-03')return c.big;
 if(cur.sub==='mtp-01')return (st.lastStep298??0)>=1;
 return true;
}
if(B298.candidateList2771){
 candidateList2771=function(...args){
  const out=B298.candidateList2771.apply(this,args);
  try{if(Array.isArray(out)&&s&&!s.dead&&s.child298)out.push(...thoughtCands298().filter(c=>{try{return acts298({...c.make(),src:c.src,key:c.key}).length>0;}catch(e){return false;}}));}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
if(B298.still2771){
 still2771=function(cur,...a){
  if(!srcs298.includes(cur?.src))return B298.still2771.call(this,cur,...a);
  try{return still298(cur);}catch(e){return true;}
 };
}
if(B298.acts2771){
 acts2771=function(cur,...a){
  if(!srcs298.includes(cur?.src))return B298.acts2771.call(this,cur,...a);
  return acts298(cur);
 };
}

// ---------- Месяц ----------
autonomousMonth=function(...args){
 const out=B298.autonomousMonth.apply(this,args);
 try{month298();}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение жизни (274) ----------
// Новый герой — свой след детства: ребёнок прежнего героя, который рос в его доме, получает месяцы бедности стороны
// родителя (не больше, чем прожил с 6 лет); подработки и лимиты сцен — заново.
if(B298.transformLife274){
 transformLife274=function(F,O,R,deceasedId,...rest){
  const out=B298.transformLife274.call(this,F,O,R,deceasedId,...rest);
  try{carry298(F,O,R);}catch(e){window.__err298=String(e&&e.stack||e);console.error(e);}
  return out;
 };
}
function carry298(F,O,R){
 if(!F)return;
 const t=F.clock?.ticks??0;
 F.child298={v:1,since:t,seen:{},tr:{1:0,2:0,3:0},pm:{1:0,2:0,3:0},gig:null,fund:{},refuse:0,hard:0,kidStop:{},st:{win:0,gig:0}};
 // 298 по проверке: месяцы, когда этот ребёнок жил дома (6–17), — не общий счётчик семьи.
 const pm=R?.id!=null?O?.child298?.pmk?.[R.id]:null,kid=R&&(R.bio27?.parents?.includes('player')||['Ребенок','Сын','Дочь'].includes(R.role));
 if(pm&&kid&&Number.isFinite(R.age)){
  let cap=Math.max(0,(Math.min(18,R.age)-6)*12);
  for(const k of [3,2,1]){const n=Math.min(cap,fin298(pm[k]));F.child298.tr[k]=n;cap-=n;}
 }
}
