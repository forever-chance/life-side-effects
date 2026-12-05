'use strict';
// 317 «Труппа театра и программа кинотеатра» (просьбы владелицы 99 и 100). Числа и тексты — troupe317-data.js.
// Подключение: последними перед forks306.js (после biz312*.js): обёртки месяца дела, карточки дела, репертуара 286,
// рецензий 286.1, прогноза 272 и строки управляющего 277c — внешние.
//
// A. Труппа своего театра (theatre286 — профиль 272.1 theatre; кинотеатр и другие виды не тронуты).
//  1. Люди штата (b.staff155 — те же «места» 272.1: каждый закрывает смены, crew 1,4, не больше трёх) получают дело в
//     театре: актёр или актриса, режиссёр, техник сцены, администратор — b.troupe317 {v, m:{id:{r, f, k, t, via}}, kids,
//     due, cand, walk, mgr}. f — известность 0–2 (начинающий, опытный, известный в городе), k — доля ставки места
//     (enterpriseWage155): ставка профессии игры (professions16.salary, у режиссёра ×1,3) / norm × надбавка за
//     известность. Люди штата до 317 — задним числом (adopt317 в месяце; экран считает то же без записи): роль по порядку
//     troupe317Order, известность по зерну, k = 1 — денег сборка не меняет.
//  2. Набор: «Набрать в труппу» → кто нужен → «Дать объявление» (2 кандидата, чаще начинающие), «Провести прослушивание»
//     (только актёры; доля ставки места со счёта театра сразу, 3 кандидата, чаще опытные), «Из знакомых» (живут в городе
//     театра: выпускники театральных программ, кто уже работает в театре, друзья и знакомые; без работы в семье героя
//     bio27 и не партнёр), дети героя 13–17 — во вспомогательный состав (без зарплаты и места). После восторженных
//     рецензий актёр иногда просится сам (walk, 3 мес.). Наём — те же проверки, что hireEnterprise155 (дело в городе,
//     вы на месте, место есть, на счёте две зарплаты), запись «В труппе · Имя» (ответ). Наём прежними путями
//     (hireEnterprise155 — окно 272 «Кто будет работать», замена 266) — роль, которой не хватает, начинающий.
//  3. Зарплата сверх ставки места (k ≠ 1) — после месяца, как прибавка 266: h.costs, h.paid, h.troupe317; человек
//     получает её в privateCash. Прослушивание и звезда — разовые: b.troupe317.due → h.once317 (прогноз и статус 272
//     их не крутят — обёртка bzHealth272).
//  4. Составы: главная роль спектакля 286 — x.cast317 {lead} (id человека, 'player', 'star', 'guest'; нет — подбор
//     autoLead317: самый известный актёр штата того же пола, что роль, — roleSex2752 / roleSex2722). Остальные роли —
//     актёры штата по полу, в сказках — дети героя, остальное — «актёры по договору» (их работа в цене постановки).
//     Интерес спектакля (appeal286) × castMult317: главная роль (fame.lead, звезда, вы), режиссёр и администратор в штате.
//     Тон рецензий 286.1 (score2861) + castRev317; к записи о рецензиях — строка об исполнителе главной роли; восторг —
//     известность исполнителя +1. В записи о премьере — кто в главной роли.
//  5. Уход: известного актёра переманивают (poach — h2752, с конкурентом 266 ×2) — прежнее окно 266/272 «Сотрудник
//     уходит» с фразой о конкуренте. Управляющий 277c сам набирает замену ушедшему (по объявлению; строка карточки).
// Б. Программа кинотеатра (cinemaBusiness269; сеансы 269 не тронуты) — b.prog317 {cur, past, due, mgr}:
//  ретроспектива (режиссёр, жанр, десятилетие — настоящие фильмы filmCatalog269; права со счёта; спрос месяца не ниже
//  обычного × k: держит зал в тихий месяц, в хороший — чуть меньше; та же тема — не раньше again мес.), спецпоказ с
//  создателями (вымышленные премьеры 269 после 2028 и фестивальные фильмы по зерну — режиссёр вымышленный; гонорар;
//  полный зал), показ своего фильма (работы героя в кино 2752), марафон и ночной показ (дёшево, чуть больше зрителей).
//  Множитель — модификатор b.cases254.modifiers {case:'cinema317'} только на месяц события (как cinema269), деньги —
//  прежними функциями дела; цена — со счёта дела сразу (b.prog317.due → h.once317). Через месяц — рецензия местной
//  прессы (ретроспектива, спецпоказ, свой фильм): ±3% спроса на следующий месяц. Управляющий (и стенд CIN317=auto):
//  ретроспектива в тихий месяц, спецпоказ раз в полгода, если на счёте хватает и на месяц расходов.
// Случайные числа игры не тратятся (h2752; новые люди — под calm317). Отрисовка ничего не пишет.

const troupe317Base={month:enterpriseLocationMonth168,menu:enterpriseMenu152,hire:hireEnterprise155,
 appeal:typeof appeal286==='function'?appeal286:null,premiere:typeof premiereText286==='function'?premiereText286:null,
 score:typeof score2861==='function'?score2861:null,revText:typeof reviewText2861==='function'?reviewText2861:null,
 repMenu:typeof repertoireMenu286==='function'?repertoireMenu286:null,leave:typeof bzLeave272==='function'?bzLeave272:null,
 health:typeof bzHealth272==='function'?bzHealth272:null,lines:typeof bzStaffLines272==='function'?bzStaffLines272:null,
 line:typeof managerLine277c==='function'?managerLine277c:null};

// ---------- общие помощники ----------
function h317(k){return typeof h2752==='function'?h2752('317|'+k):.5;}
function pick317(list,key){return list?.length?list[Math.floor(h317(key)*list.length)%list.length]:undefined;}
function calm317(fn,key=''){
 const keep=Math.random,t=s?.clock?.ticks||0;let a=((Math.floor(h317('rng|'+t+'|'+key)*4294967296)>>>0)^(t*2654435761)^0x317)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let x=a;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296;};
 try{return fn();}finally{if(Math.random!==keep)Math.random=keep;}
}
// {м|ж} — по полу (f — вторая форма), потом {X} — значения.
function fill317(t,o={},g=''){
 return String(t??'').replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>g==='f'?b:a).replace(/\{([A-Z]{1,2})\}/g,(m,k)=>o[k]??'');
}
function qt317(t){return '«'+String(t??'').replace(/«/g,'„').replace(/»/g,'“')+'»';}
function money317(b,n){return typeof bzMoney272==='function'?bzMoney272(b,n):money(n);}
function when317(t){return typeof bzWhen272==='function'?bzWhen272(t):'';}
function cap317(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function bench317(key){return typeof window!=='undefined'&&window[key]==='auto'&&typeof navigator!=='undefined'&&navigator.webdriver===true;}
function theatre317(b){return typeof theatre286==='function'&&theatre286(b);}
function cinema317(b){return !!b&&b.status==='active'&&typeof cinemaBusiness269==='function'&&cinemaBusiness269(b)&&!theatre317(b);}
function capacity317(b){return enterpriseSpaces157[b.space157??'standard']?.capacity??1;}
function mgr317(b){return b?.mode263==='manager';}
function playerHere317(b){return !!b&&b.country===s.country&&b.city===(typeof residenceCity==='function'?residenceCity():s.city);}
// Месяц расходов дела без разовых трат (постановки 286, прослушивания, звёзды, программа кинотеатра): худший из трёх
// последних; истории меньше трёх месяцев — null (управляющий ничего разового не затевает).
function monthCosts317(b){
 const h=(b.history||[]).slice(-3);
 if(h.length<3)return null;
 return Math.max(0,...h.map(x=>(x.costs||0)-(x.stage286||0)-(x.once317||0)));
}

// ---------- A. Труппа ----------
function word317(r,g){const R=troupe317Roles[r]||troupe317Roles.actor;return g==='f'?R.f:R.m;}
function Word317(r,g){const R=troupe317Roles[r]||troupe317Roles.actor;return g==='f'?R.F:R.M;}
function fameWord317(f,g){return (troupe317Fame[g==='f'?'f':'m']||[])[Math.max(0,Math.min(2,f|0))]||'';}
// Доля ставки места: ставка профессии игры × поправка роли / norm × надбавка за известность.
function payK317(r,f=0){
 const R=troupe317Roles[r]||troupe317Roles.actor,p=typeof profession16==='function'?profession16(R.prof):null;
 return +(((p?.salary??1)*(R.k||1))/troupe317Cfg.norm*(troupe317Cfg.fame.pay[Math.max(0,Math.min(2,f|0))]||1)).toFixed(3);
}
function wage317(b){return typeof enterpriseWage155==='function'?enterpriseWage155(b):0;}
function pay317(b,k){return Math.round(wage317(b)*(Number.isFinite(k)?k:1));}
// Роль человека штата из старого сохранения: по порядку, кого ещё нет; известность — по зерну.
function retro317(b,p,taken){
 const r=troupe317Order.find(x=>!taken.includes(x))||'actor';
 return {r,f:h317(b.id+'|'+p.id+'|old')<.6?0:1,k:1,t:null,via:'old',retro:true};
}
// Кто в штате сейчас — чистое чтение (у людей без записи — retro317).
function members317(b){
 if(!b||typeof enterpriseStaff155!=='function')return [];
 const st=b.troupe317,out=[],taken=[];
 const staff=enterpriseStaff155(b);
 for(const p of staff){const m=st?.m?.[p.id];if(m)taken.push(m.r);}
 for(const p of staff){
  let m=st?.m?.[p.id];
  if(!m){m=retro317(b,p,taken);taken.push(m.r);}
  out.push({p,...m});
 }
 return out;
}
function kids317(b){
 const ids=b?.troupe317?.kids||[],C=troupe317Cfg.kids;
 return ids.map(id=>s.people.find(p=>p.id===id)).filter(p=>p&&p.alive&&p.age>=C.min&&p.age<=C.max&&p.country===b.country&&(!p.city18||p.city18===b.city));
}
function teenKids317(b){
 if(typeof ownChildren55!=='function')return [];
 const C=troupe317Cfg.kids,have=new Set(b?.troupe317?.kids||[]);
 return ownChildren55().filter(p=>p.alive&&p.age>=C.min&&p.age<=C.max&&p.country===b.country&&(!p.city18||p.city18===b.city)&&!have.has(p.id));
}
function has317(b,r){return members317(b).some(m=>m.r===r);}
function st317(b){
 const st=b.troupe317??={v:1,m:{},kids:[],due:0};
 st.m??={};st.kids??=[];st.due??=0;
 return st;
}
// Записать людей штата задним числом (месяц и наём): роль, известность, k = 1, занятие.
function adopt317(b){
 const st=st317(b);
 for(const m of members317(b)){
  if(!m.retro)continue;
  st.m[m.p.id]={r:m.r,f:m.f,k:1,t:s.clock.ticks,via:'old'};
  occupation317(b,m.p,m.r);
 }
 const ids=new Set((b.staff155||[]));
 for(const id of Object.keys(st.m))if(!ids.has(id))delete st.m[id];
 const live=new Set(kids317(b).map(p=>p.id));
 st.kids=st.kids.filter(id=>live.has(id));
 return st;
}
// careerVariety — иначе enrichPerson (individual.js) при первом обращении заменит занятие случайным.
function occupation317(b,p,r){if(p&&b){p.occupation=Word317(r,p.gender)+' · '+b.title;p.careerVariety=true;}}

// ---------- составы ----------
function playOf317(x){return typeof playOf286==='function'?playOf286(x):{roles:[],kids:false};}
function roleSex317(x,role){
 const m=typeof roleSex2722!=='undefined'?roleSex2722[x?.id]:null;
 if(m&&m[role])return m[role];
 return typeof roleSex2752==='function'?roleSex2752(role):'n';
}
function fits317(sex,g){return !sex||sex==='n'||sex===g;}
function leadRole317(x){return playOf317(x).roles?.[0]||'';}
// Лучший актёр штата на главную роль: известность, потом стаж в труппе.
function autoLead317(b,x,ms=members317(b)){
 const role=leadRole317(x),sex=roleSex317(x,role);
 const a=ms.filter(m=>m.r==='actor'&&fits317(sex,m.p.gender)).sort((u,v)=>(v.f-u.f)||((u.t??-1e9)-(v.t??-1e9)));
 return a[0]?a[0].p.id:'guest';
}
// Кто играет главную роль сейчас: выбор владельца, если он ещё возможен, иначе подбор.
function lead317(b,x,ms=members317(b)){
 const c=x?.cast317?.lead,role=leadRole317(x),sex=roleSex317(x,role);
 if(c==='star'||c==='guest')return c;
 if(c==='player')return !mgr317(b)&&fits317(sex,s.gender)?'player':autoLead317(b,x,ms);
 if(c&&ms.some(m=>m.p.id===c&&m.r==='actor'))return c;
 return autoLead317(b,x,ms);
}
// Весь состав: [{role, who}] — who: id, 'player', 'star', 'guest'. Остальные роли — актёры штата по полу, в сказках —
// дети героя; не хватило — актёры по договору.
function cast317(b,x,ms=members317(b)){
 const roles=playOf317(x).roles||[],out=[],lead=lead317(b,x,ms),used=new Set([lead]);
 const actors=ms.filter(m=>m.r==='actor').sort((u,v)=>v.f-u.f);
 const kids=playOf317(x).kids?kids317(b):[];
 roles.forEach((role,i)=>{
  if(i===0){out.push({role,who:lead});return;}
  const sex=roleSex317(x,role);
  const a=actors.find(m=>!used.has(m.p.id)&&fits317(sex,m.p.gender))||kids.find(k=>!used.has(k.id)&&fits317(sex,k.gender));
  const who=a?(a.p?a.p.id:a.id):'guest';
  if(who!=='guest')used.add(who);
  out.push({role,who});
 });
 return out;
}
function whoName317(b,who){
 if(who==='player')return 'вы';
 if(who==='star')return 'приглашённая звезда';
 if(who==='guest'||!who)return 'актёр по договору';
 return s.people.find(p=>p.id===who)?.name||'актёр по договору';
}
function memberOf317(b,id,ms=members317(b)){return ms.find(m=>m.p.id===id)||null;}
function castMult317(b,x,ms=members317(b)){
 const C=troupe317Cfg,lead=lead317(b,x,ms);
 let k=1;
 if(lead==='star')k*=C.star.lead;
 else if(lead==='player')k*=C.player.lead;
 else{const m=memberOf317(b,lead,ms);if(m)k*=C.fame.lead[m.f]||1;}
 if(ms.some(m=>m.r==='director'))k*=C.director.app;
 if(ms.some(m=>m.r==='admin'))k*=C.admin.app;
 return k;
}
function castRev317(b,x,ms=members317(b)){
 const C=troupe317Cfg,lead=lead317(b,x,ms);
 let v=lead==='star'?C.star.rev:lead==='player'?C.player.rev:(C.fame.rev[memberOf317(b,lead,ms)?.f]||0);
 if(ms.some(m=>m.r==='director'))v+=C.director.rev;
 if(ms.some(m=>m.r==='tech'))v+=C.tech.rev;
 return v;
}
if(troupe317Base.appeal){
 appeal286=function(b,x,...a){
  const v=troupe317Base.appeal.call(this,b,x,...a);
  try{return theatre317(b)&&x?v*castMult317(b,x):v;}catch(e){console.error(e);return v;}
 };
}
if(troupe317Base.score){
 score2861=function(b,x,...a){
  const v=troupe317Base.score.call(this,b,x,...a);
  try{return theatre317(b)&&x?v+castRev317(b,x):v;}catch(e){console.error(e);return v;}
 };
}
// Строка о главной роли — к записи о премьере.
function castLine317(b,x){
 const T=troupe317T,role=leadRole317(x);if(!role)return '';
 const ms=members317(b),lead=lead317(b,x,ms),R=qt317(role),parts=[];
 if(lead==='player')parts.push(fill317(T.leadPlayer,{R}));
 else if(lead==='star')parts.push(fill317(T.leadStar,{R}));
 else if(lead!=='guest'){const p=s.people.find(q=>q.id===lead);if(p)parts.push(fill317(T.lead,{R,N:p.name}));}
 const kid=cast317(b,x,ms).find(c=>kids317(b).some(k=>k.id===c.who));
 if(kid){const p=s.people.find(q=>q.id===kid.who);if(p)parts.push(fill317(T.kidPart,{R:qt317(kid.role),N:p.name}));}
 return parts.join(' ');
}
if(troupe317Base.premiere){
 premiereText286=function(b,x,...a){
  const t=troupe317Base.premiere.call(this,b,x,...a);
  try{const l=theatre317(b)?castLine317(b,x):'';return l?t+' '+l:t;}catch(e){console.error(e);return t;}
 };
}
// Рецензии: исполнитель главной роли по тону; восторг поднимает известность (её ставит месяц — riseOf317).
function riseOf317(b,x,r){
 const lead=lead317(b,x);if(r?.tone!=='rave')return null;
 const m=memberOf317(b,lead);
 return m&&m.f<2?m:null;
}
if(troupe317Base.revText){
 reviewText2861=function(b,x,r,...a){
  const t=troupe317Base.revText.call(this,b,x,r,...a);
  try{
   if(!theatre317(b)||!x||!r)return t;
   const T=troupe317T,role=leadRole317(x),lead=lead317(b,x),R=qt317(role),key=b.id+'|'+x.id+'|'+x.prem+'|rev';
   let add='';
   if(lead==='player')add=fill317(T.revPlayer[r.tone]||'',{R});
   else if(lead!=='guest'&&lead!=='star'){
    const p=s.people.find(q=>q.id===lead);
    if(p){
     add=fill317(pick317(T.rev[r.tone],key),{R,N:p.name},p.gender);
     const m=riseOf317(b,x,r);
     if(m)add+=' '+(m.f===1?fill317(T.rise,{N:p.name},p.gender):fill317(T.riseMid,{N:p.name,W:word317('actor',p.gender)},p.gender));
    }
   }
   return add?t+' '+add:t;
  }catch(e){console.error(e);return t;}
 };
}

// ---------- кандидаты ----------
function fameRoll317(odds,v){return v<odds[0]?0:v<odds[1]?1:2;}
function bio317(r,f,p,key){return fill317(pick317((troupe317Bio[r]||troupe317Bio.actor)[f]||[],key),{},p?.gender);}
// Новый человек — под calm317 (person(), имя и черты не тратят случайные числа игры).
function newPerson317(b,r,f,key){
 const C=troupe317Cfg;
 return calm317(()=>{
  const age=C.age.min+Math.floor(h317(key+'|age')*(C.age.max-C.age.min+1))+(f===2?4:0);
  const g=h317(key+'|g')<.5?'f':'m';
  const p=person('Сотрудник своего дела',Math.min(C.age.max+4,age),g,b.country);
  p.city18=b.city;
  try{enrichPerson(p);}catch(e){console.error(e);}
  return p;
 },key);
}
function candidates317(b,r,via){
 const C=troupe317Cfg,n=via==='audition'?C.audition.n:C.ad.n,odds=C.odds[via]||C.odds.ad,out=[];
 for(let i=0;i<n;i++){
  const key=b.id+'|'+r+'|'+via+'|'+s.clock.ticks+'|'+i,f=fameRoll317(odds,h317(key+'|fame'));
  const p=newPerson317(b,r,f,key);
  out.push({p,f,bio:bio317(r,f,p,key)});
 }
 return out;
}
// Знакомые, которых можно позвать: живут в городе театра, взрослые, не в штате, не партнёр и не родня с работой bio27.
function theatreGrad317(p){
 const list=p?.bio27?.education||[];
 return list.some(d=>{const pr=typeof prog16==='function'?prog16(d.program):null;return pr&&/театр|актёр|актер|сцен|драм|режисс/i.test(String(pr.title||pr.name||'')+' '+(typeof programName26==='function'?programName26(pr):''));});
}
function stageJob317(p){return /актёр|актер|актрис|театр|режисс|сцен/i.test(String(p?.occupation||''));}
function knownPool317(b,r){
 const C=troupe317Cfg.known,busy=new Set();
 for(const x of (typeof bzOwned272==='function'?bzOwned272():[]))for(const id of x.staff155||[])busy.add(id);
 const out=[];
 for(const p of s.people||[]){
  if(!p||!p.alive||p.id==='player'||busy.has(p.id)||p.age<C.minAge||p.age>C.maxAge)continue;
  if(p.country!==b.country||(p.city18&&p.city18!==b.city)||!p.city18&&p.country!==s.country)continue;
  if(p.role==='Партнер'||p.bio27?.job)continue;
  if(typeof archived27527==='function'){try{if(archived27527(p))continue;}catch(e){}}
  const grad=theatreGrad317(p),stage=stageJob317(p);
  const known=['Друг','Знакомый','Знакомство','Коллега','Бывший сотрудник своего дела','Сотрудник своего дела'].includes(p.role)||!!p.contexts48;
  if(!grad&&!stage&&!known)continue;
  const tag=stage?'stage':grad?'grad':'friend';
  const f=stage?(h317(b.id+'|'+p.id+'|kf')<.5?1:2):grad?(h317(b.id+'|'+p.id+'|kf')<.6?0:1):0;
  const w=(stage?3:grad?2:1)+(p.bond||0)/100;
  out.push({p,f:r==='actor'||stage?f:Math.min(1,f),tag,w});
 }
 return out.sort((x,y)=>y.w-x.w||String(x.p.id).localeCompare(String(y.p.id))).slice(0,C.n);
}
// Почему сейчас нельзя нанять (пусто — можно): те же проверки, что hireEnterprise155.
function hireWhy317(b,k=1){
 if(!b||b.status!=='active')return 'Театр закрыт';
 if((typeof enterpriseStaff155==='function'?enterpriseStaff155(b):[]).length>=enterpriseStaffLimit155)return 'В штате уже трое — больше в одном деле не бывает';
 if(!playerHere317(b))return 'Нанимают на месте: вы не в городе театра';
 if(typeof travelActive52==='function'&&travelActive52())return 'Вы в поездке';
 if(typeof enterpriseBlock152==='function'&&enterpriseBlock152())return 'Сейчас вы не можете заниматься делом';
 const n=enterpriseStaff155(b).length,need=Math.round(wage317(b)*(n+k)*2);
 if(!(b.cash>=need))return 'На счёте театра должно быть две зарплаты: '+money317(b,need);
 return '';
}
function hirePerson317(b,p,r,f,via,isNew){
 const st=adopt317(b),k=payK317(r,f);
 if(isNew)s.people.push(p);
 p.city18=b.city;
 occupation317(b,p,r);
 b.staff155=[...(b.staff155||[]),p.id];
 st.m[p.id]={r,f,k,t:s.clock.ticks,via};
 st.n0=b.staff155.length;
 if(typeof bzStaffLog272==='function')bzStaffLog272(b,p,'hired',{pay:pay317(b,k)});
 if(typeof bzStaffSync272==='function')bzStaffSync272(b);
 return k;
}
function hireLog317(b,p,r,f,via,k){
 const T=troupe317T,B=[fill317(T.via[via]||'',{},p.gender),cap317(fameWord317(f,p.gender))+'.'].filter(Boolean).join(' ');
 log('В труппе · '+p.name,fill317(T.hired,{T:b.title,N:p.name,W:word317(r,p.gender),P:money317(b,pay317(b,k)),B}),'Своё дело',true);
}

// ---------- окна труппы ----------
function back317(b){if(typeof selectEnterprise168==='function'&&s.enterprise152?.id!==b.id)selectEnterprise168(b.id);enterpriseMenu152();}
function card317(spec,fn){
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273=spec;
 try{return fn();}finally{if(card)nextCard273=null;}
}
function memberLine317(b,m){
 const parts=[fameWord317(m.f,m.p.gender),money317(b,pay317(b,m.k))+'/мес.'];
 if(m.t!=null&&m.via!=='old')parts.push(typeof bzSince272==='function'?bzSince272(m.t):'');
 return parts.filter(Boolean).join(' · ');
}
function roles317Of(b,id){
 const out=[];
 for(const x of b.rep286?.shows||[]){const c=cast317(b,x).find(c=>c.who===id);if(c)out.push(qt317(c.role)+' в '+qt317(x.title));}
 return out;
}
function troupeMenu317(id){
 const b=typeof bzById272==='function'?bzById272(id):null;
 if(!b||!theatre317(b))return b?back317(b):undefined;
 const ms=members317(b),kids=kids317(b),why=hireWhy317(b),full=ms.length>=enterpriseStaffLimit155;
 const plan=typeof bzPlan272==='function'?bzPlan272(b):null;
 const sub=b.title+': в штате '+ms.length+' из '+enterpriseStaffLimit155+(plan?' · смены закрыты на '+bzPct272(plan.covMain)+'%':'')+'.';
 const opts=[
  {label:'Набрать в труппу',hint:full?'штат полный':'кто нужен и где искать',disabled:full,why:full?hireWhy317(b):'',fn:()=>hireMenu317(id)},
  ...ms.map(m=>({label:m.p.name+' · '+word317(m.r,m.p.gender),hint:memberLine317(b,m),fn:()=>personDetail(m.p.id)})),
  ...kids.map(p=>({label:p.name+' · вспомогательный состав',hint:'без зарплаты',fn:()=>personDetail(p.id)})),
  ...(b.rep286?.shows||[]).map(x=>({label:'Состав '+qt317(x.title),hint:'главная роль — '+whoName317(b,lead317(b,x,ms)),fn:()=>castMenu317(id,x.id)})),
  {label:'Назад',fn:()=>back317(b)}
 ];
 return card317({kind:'troupe317',area:'Своё дело',title:'Труппа',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:['Набрать в труппу'],settings:[/^Состав «/],settingsTitle:'Составы спектаклей',foot:['Назад'],text:false,sub};
  for(const m of ms){const r=roles317Of(b,m.p.id);c.rows.push({label:m.p.name,value:word317(m.r,m.p.gender)+(m.f?' · '+fameWord317(m.f,m.p.gender):''),note:[money317(b,pay317(b,m.k))+'/мес.',r.length?'играет: '+r.join(', '):''].filter(Boolean).join(' · ')});}
  for(const p of kids)c.rows.push({label:p.name,value:'вспомогательный состав',note:(typeof kinLabel2757==='function'?kinLabel2757(p):'')+' · играет в сказках'});
  if(!ms.length&&!kids.length)c.rows.push({label:'Штат',value:'пока никого'});
  if(full)c.mainWhy=why||'Штат полный';
  c.more.push({title:'Кто что делает',text:troupe317T.how+' '+troupe317T.kidsHow});
  c.moreHint='кто что делает';
  return c;
 }},()=>show('Труппа · '+b.title,sub,opts));
}
function hireMenu317(id){
 const b=typeof bzById272==='function'?bzById272(id):null;
 if(!b||!theatre317(b))return b?back317(b):undefined;
 const st=b.troupe317,walk=st?.walk&&st.walk.until>=s.clock.ticks&&st.walk.p&&!(b.staff155||[]).includes(st.walk.p.id)?st.walk:null;
 const why=hireWhy317(b),kids=teenKids317(b),ms=members317(b);
 const opts=[
  ...(walk?[{label:walk.p.name+' · просится в труппу',hint:word317('actor',walk.p.gender)+' · '+fameWord317(walk.f,walk.p.gender)+' · '+money317(b,pay317(b,payK317('actor',walk.f)))+'/мес.',
   disabled:!!hireWhy317(b,payK317('actor',walk.f)),why:hireWhy317(b,payK317('actor',walk.f)),fn:()=>hireWalk317(id)}]:[]),
  ...troupe317Order.map(r=>{const R=troupe317Roles[r],n=ms.filter(m=>m.r===r).length;
   return {label:R.pick,hint:(n?'в штате: '+n+' · ':'')+'от '+money317(b,pay317(b,payK317(r,0)))+'/мес.',disabled:!!why,why,fn:()=>wayMenu317(id,r)};}),
  ...(kids.length?[{label:'Дети во вспомогательный состав',hint:'без зарплаты, место в штате не занимают',fn:()=>kidMenu317(id)}]:[]),
  {label:'Назад',fn:()=>troupeMenu317(id)}
 ];
 const sub='Кого ищете? Каждый человек в штате закрывает смены; что он делает в театре — по профессии.';
 return card317({kind:'troupeHire317',area:'Своё дело',title:'Набрать в труппу',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[/ · просится в труппу$/,...troupe317Order.map(r=>troupe317Roles[r].pick)],mainSecondary:true,foot:['Назад'],text:false,sub};
  for(const r of troupe317Order)c.rows.push({label:troupe317Roles[r].pick,value:troupe317Roles[r].what});
  if(why)c.mainWhy=why;
  return c;
 }},()=>show('Набрать в труппу',sub,opts));
}
function auditionCost317(b){return Math.round(wage317(b)*troupe317Cfg.audition.share);}
function wayMenu317(id,r){
 const b=typeof bzById272==='function'?bzById272(id):null;
 if(!b||!theatre317(b))return b?back317(b):undefined;
 const R=troupe317Roles[r],why=hireWhy317(b,payK317(r,0)),fee=auditionCost317(b),pool=knownPool317(b,r);
 const opts=[
  {label:'Дать объявление',hint:'бесплатно · придут '+troupe317Cfg.ad.n+' человека, чаще начинающие',disabled:!!why,why,fn:()=>candMenu317(id,r,'ad')},
  ...(r==='actor'?[{label:'Провести прослушивание · '+money317(b,fee),hint:'со счёта театра · '+troupe317Cfg.audition.n+' кандидата, чаще опытные',
   disabled:!!why||!(b.cash>=fee),why:why||(!(b.cash>=fee)?'На счёте театра '+money317(b,Math.max(0,b.cash))+', прослушивание стоит '+money317(b,fee):''),fn:()=>candMenu317(id,r,'audition')}]:[]),
  {label:'Из знакомых',hint:pool.length?'в городе: '+pool.length:'в городе театра подходящих знакомых нет',disabled:!!why||!pool.length,
   why:why||(!pool.length?'В городе театра нет знакомых, которых можно позвать':''),fn:()=>knownMenu317(id,r)},
  {label:'Назад',fn:()=>hireMenu317(id)}
 ];
 const sub=cap317(R.pick)+': '+R.what+'.';
 return card317({kind:'troupeWay317',area:'Своё дело',title:R.pick,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:['Дать объявление',/^Провести прослушивание · /,'Из знакомых'],foot:['Назад'],text:false,sub};
  c.rows.push({label:'Зарплата',value:'от '+money317(b,pay317(b,payK317(r,0)))+'/мес.',note:'опытным и известным — больше'});
  if(why)c.mainWhy=why;
  return c;
 }},()=>show(R.pick,sub,opts));
}
function candMenu317(id,r,via){
 const b=typeof bzById272==='function'?bzById272(id):null;
 if(!b||!theatre317(b))return b?back317(b):undefined;
 const st=st317(b);
 let cand=st.cand;
 if(!cand||cand.r!==r||cand.via!==via||cand.tick!==s.clock.ticks){
  if(via==='audition'){
   const fee=auditionCost317(b);
   if(!(b.cash>=fee))return wayMenu317(id,r);
   b.cash-=fee;st.due=(st.due||0)+fee;
  }
  cand=st.cand={r,via,tick:s.clock.ticks,list:candidates317(b,r,via)};
  save();
 }
 const opts=[
  ...cand.list.map((c,i)=>{const k=payK317(r,c.f),why=hireWhy317(b,k);
   return {label:c.p.name+' · '+(typeof years==='function'?years(c.p.age):c.p.age+' лет')+' · '+fameWord317(c.f,c.p.gender),
    hint:money317(b,pay317(b,k))+'/мес. · '+c.bio,disabled:!!why,why,fn:()=>hireCand317(id,i)};}),
  {label:'Никого не брать',fn:()=>{delete st317(b).cand;save();troupeMenu317(id);}}
 ];
 const sub=(via==='audition'?'На прослушивание пришли':'По объявлению откликнулись')+' — кого берёте? '+cap317(troupe317Roles[r].what)+'.';
 return card317({kind:'troupeCand317',area:'Своё дело',title:troupe317Roles[r].pick,h2:'hide',build:()=>
  ({rows:[],need:[],more:[],main:[/ · (начинающ|опытн|известн)/],mainSecondary:true,foot:['Никого не брать'],text:false,sub})},()=>show(troupe317Roles[r].pick,sub,opts));
}
function hireCand317(id,i){
 const b=bzById272(id),st=b&&st317(b),c=st?.cand?.list?.[i];
 if(!c)return troupeMenu317(id);
 const r=st.cand.r,via=st.cand.via,k=payK317(r,c.f);
 if(hireWhy317(b,k)){toast(hireWhy317(b,k));return troupeMenu317(id);}
 hirePerson317(b,c.p,r,c.f,via,true);
 delete st.cand;
 hireLog317(b,c.p,r,c.f,via,k);
 save();render();troupeMenu317(id);
}
function hireWalk317(id){
 const b=bzById272(id),st=b&&st317(b),w=st?.walk;
 if(!w?.p)return troupeMenu317(id);
 const k=payK317('actor',w.f);
 if(hireWhy317(b,k)){toast(hireWhy317(b,k));return troupeMenu317(id);}
 hirePerson317(b,w.p,'actor',w.f,'walk',true);
 delete st.walk;
 hireLog317(b,w.p,'actor',w.f,'walk',k);
 save();render();troupeMenu317(id);
}
function knownMenu317(id,r){
 const b=typeof bzById272==='function'?bzById272(id):null;
 if(!b||!theatre317(b))return b?back317(b):undefined;
 const pool=knownPool317(b,r);
 const opts=[
  ...pool.map(c=>{const k=payK317(r,c.f),why=hireWhy317(b,k);
   const kin=typeof kinLabel2757==='function'?kinLabel2757(c.p):'';
   return {label:c.p.name+' · '+(c.tag==='friend'?(kin||fill317(troupe317Known.friend,{},c.p.gender)):fill317(troupe317Known[c.tag],{},c.p.gender)),
    hint:money317(b,pay317(b,k))+'/мес. · '+fameWord317(c.f,c.p.gender),disabled:!!why,why,fn:()=>hireKnown317(id,r,c.p.id)};}),
  {label:'Назад',fn:()=>wayMenu317(id,r)}
 ];
 const sub='Знакомые в городе театра, которых можно позвать: '+troupe317Roles[r].what+'.';
 return card317({kind:'troupeKnown317',area:'Своё дело',title:'Из знакомых',h2:'hide',build:()=>
  ({rows:[],need:[],more:[],main:[/ · /],mainSecondary:true,foot:['Назад'],text:false,sub})},()=>show('Из знакомых',sub,opts));
}
function hireKnown317(id,r,pid){
 const b=bzById272(id);if(!b)return;
 const c=knownPool317(b,r).find(x=>x.p.id===pid);
 if(!c)return troupeMenu317(id);
 const k=payK317(r,c.f);
 if(hireWhy317(b,k)){toast(hireWhy317(b,k));return troupeMenu317(id);}
 hirePerson317(b,c.p,r,c.f,c.tag==='grad'?'grad':'known',false);
 hireLog317(b,c.p,r,c.f,c.tag==='grad'?'grad':'known',k);
 save();render();troupeMenu317(id);
}
function kidMenu317(id){
 const b=bzById272(id);if(!b)return;
 const kids=teenKids317(b);
 const opts=[...kids.map(p=>({label:p.name+' · '+(typeof kinLabel2757==='function'?kinLabel2757(p):'')+', '+(typeof years==='function'?years(p.age):p.age+' лет'),
   hint:'играет в сказках, без зарплаты',fn:()=>addKid317(id,p.id)})),{label:'Назад',fn:()=>hireMenu317(id)}];
 const sub=troupe317T.kidsHow;
 return card317({kind:'troupeKid317',area:'Своё дело',title:'Вспомогательный состав',h2:'hide',build:()=>
  ({rows:[],need:[],more:[],main:[/ · /],mainSecondary:true,foot:['Назад'],text:false,sub})},()=>show('Вспомогательный состав',sub,opts));
}
function addKid317(id,pid){
 const b=bzById272(id),p=b&&teenKids317(b).find(x=>x.id===pid);
 if(!p)return troupeMenu317(id);
 const st=adopt317(b);
 st.kids.push(p.id);
 calm317(()=>rel(p,{trust:2}),'kid|'+p.id);
 log('В труппе · '+p.name,fill317(troupe317T.hiredKid,{T:b.title,N:p.name},p.gender),'Своё дело',true);
 save();render();troupeMenu317(id);
}
// Главная роль спектакля.
function starCost317(b,x){return Math.round((typeof cost286==='function'?cost286(b,playOf317(x)):0)*troupe317Cfg.star.share);}
function castMenu317(id,pid){
 const b=bzById272(id),x=b?.rep286?.shows?.find(y=>y.id===pid);
 if(!b||!x)return b?troupeMenu317(id):undefined;
 const ms=members317(b),role=leadRole317(x),sex=roleSex317(x,role),cur=lead317(b,x,ms),fee=starCost317(b,x),R=qt317(role);
 const C=troupe317Cfg,pct=k=>{const v=Math.round((k-1)*100);return v>0?'интерес спектакля +'+v+'%':'интерес без надбавки';};
 const actors=ms.filter(m=>m.r==='actor');
 const opts=[
  ...actors.map(m=>{const ok=fits317(sex,m.p.gender);
   return {label:m.p.name+' · '+fameWord317(m.f,m.p.gender),hint:(cur===m.p.id?'сейчас · ':'')+pct(C.fame.lead[m.f]||1),disabled:!ok,
    why:ok?'':'Роль '+R+' — для '+(sex==='f'?'актрисы':'актёра'),fn:()=>setLead317(id,pid,m.p.id)};}),
  {label:s.gender==='f'?'Сыграть самой':'Сыграть самому',hint:(cur==='player'?'сейчас · ':'')+pct(C.player.lead),
   disabled:mgr317(b)||!fits317(sex,s.gender),why:mgr317(b)?'Пока дело ведёт управляющий, вы не играете':!fits317(sex,s.gender)?'Роль '+R+' — для '+(sex==='f'?'актрисы':'актёра'):'',
   fn:()=>setLead317(id,pid,'player')},
  {label:'Пригласить известного актёра · '+money317(b,fee),hint:(cur==='star'?'сейчас · ':'')+pct(C.star.lead)+' · один раз со счёта театра',
   disabled:cur!=='star'&&!(b.cash>=fee),why:cur!=='star'&&!(b.cash>=fee)?'На счёте театра '+money317(b,Math.max(0,b.cash))+', приглашение стоит '+money317(b,fee):'',
   fn:()=>setLead317(id,pid,'star')},
  {label:'Актёр по договору',hint:(cur==='guest'?'сейчас · ':'')+'его работа уже в цене постановки',fn:()=>setLead317(id,pid,'guest')},
  {label:'Назад',fn:()=>troupeMenu317(id)}
 ];
 const sub=qt317(x.title)+': главная роль — '+R+'. Сейчас — '+whoName317(b,cur)+'.';
 return card317({kind:'cast317',area:'Своё дело',title:'Состав '+qt317(x.title),h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:[/ · (начинающ|опытн|известн)/,/^Сыграть сам/,/^Пригласить известного актёра · /],mainSecondary:true,foot:['Назад'],text:false,sub};
  for(const r of cast317(b,x,ms))c.rows.push({label:r.role,value:whoName317(b,r.who)});
  c.more.push({title:'Кто играет остальные роли',text:'Остальные роли достаются актёрам штата по полу, в сказках — детям во вспомогательном составе. Кому не хватило, играют актёры по договору: их работа уже в цене постановки.'});
  return c;
 }},()=>show('Состав · '+x.title,sub,opts));
}
function setLead317(id,pid,who){
 const b=bzById272(id),x=b?.rep286?.shows?.find(y=>y.id===pid);
 if(!b||!x)return;
 if(who==='star'&&lead317(b,x)!=='star'){
  const fee=starCost317(b,x);
  if(!(b.cash>=fee)){toast('На счёте театра не хватает денег.');return castMenu317(id,pid);}
  b.cash-=fee;const st=st317(b);st.due=(st.due||0)+fee;
 }
 x.cast317={lead:who,t:s.clock.ticks};
 save();render();castMenu317(id,pid);
}

// ---------- месяц театра ----------
function poachChance317(b){
 const C=troupe317Cfg.poach,comp=b.competitor266!=null&&s.clock.ticks-b.competitor266<24;
 return C.rate*(comp?C.competitor:1)*(typeof fate277b==='function'?fate277b():1);
}
function troupeBefore317(b){
 const st=adopt317(b);
 if(st.n0==null)st.n0=(b.staff155||[]).length; // сколько было в конце прошлого месяца: ушедший за месяц — на замену
 return st;
}
function troupeAfter317(b,h,tick){
 const st=st317(b),ms=members317(b);
 // Зарплата сверх ставки места (или ниже её) — как прибавка 266.
 if(b.status==='active'){
  const wage=wage317(b);let d=0;
  for(const m of ms){if(!(m.k>0)||m.k===1)continue;const x=Math.round(wage*(m.k-1));d+=x;if(x>0)m.p.privateCash=(m.p.privateCash||0)+x;}
  if(d){b.cash-=d;h.costs+=d;h.paid=(h.paid||0)+d;h.troupe317=d;}
 }
 if(st.due>0){h.costs+=st.due;h.paid=(h.paid||0)+st.due;h.once317=(h.once317||0)+st.due;st.due=0;}
 if(b.status!=='active')return;
 // Рецензии вышли: восторг поднимает известность исполнителя главной роли; премьера с ребёнком в составе.
 for(const x of b.rep286?.shows||[]){
  const r=x.rev2861;
  if(r?.done&&x.fame317==null){
   const m=riseOf317(b,x,r);
   x.fame317=tick;
   if(m&&st.m[m.p.id])st.m[m.p.id].f=Math.min(2,(st.m[m.p.id].f|0)+1);
   if(r.tone==='rave'&&ms.length<enterpriseStaffLimit155&&!st.walk&&h317(b.id+'|'+x.id+'|walk')<.5){
    const key=b.id+'|walk|'+tick,f=fameRoll317(troupe317Cfg.odds.walk,h317(key+'|fame'));
    st.walk={p:newPerson317(b,'actor',f,key),f,tick,until:tick+troupe317Cfg.walk.months};
   }
  }
  if(x.prem===tick&&!x.kid317&&['owner','manager'].includes(x.by)){
   x.kid317=true;
   for(const c of cast317(b,x,ms)){const k=kids317(b).find(p=>p.id===c.who);if(k)calm317(()=>rel(k,{trust:2,affection:2}),'kidprem|'+k.id);}
  }
 }
 if(st.walk&&st.walk.until<tick)delete st.walk;
 if(st.cand&&st.cand.tick<tick)delete st.cand;
 // Управляющий набирает замену ушедшему — по объявлению, роль, которой не хватает.
 const now=enterpriseStaff155(b);
 if(mgr317(b)&&now.length<(st.n0||0)&&now.length<enterpriseStaffLimit155){
  const r=troupe317Order.find(x=>!ms.some(m=>m.r===x))||'actor',k=payK317(r,0);
  const month=monthCosts317(b);
  if(month!=null&&b.cash>=Math.round(wage317(b)*(now.length+k)*2)){
   const key=b.id+'|mgr|'+tick,p=newPerson317(b,r,0,key);
   hirePerson317(b,p,r,0,'ad',true);
   st.mgr={tick,name:p.name,w:word317(r,p.gender)};
  }
 }
 // Известного актёра переманивают: прежнее окно «Сотрудник уходит».
 if(!b.leaving266&&!s.pending.some(q=>q?.businessId===b.id)){
  for(const m of ms){
   if(m.f<2||m.r!=='actor'||(m.t!=null&&tick-m.t<troupe317Cfg.poach.minTenure))continue;
   if(!(h317(b.id+'|'+m.p.id+'|poach|'+tick)<poachChance317(b)))continue;
   b.leaving266={id:m.p.id,at:tick+1};
   s.pending.push({type:'staffLeave266',businessId:b.id,personId:m.p.id,star317:true});
   break;
  }
 }
 st.n0=now.length;
}
// Окно «Сотрудник уходит» для звезды: фраза о конкуренте.
if(troupe317Base.leave){
 bzLeave272=function(q,...a){
  if(!q?.star317)return troupe317Base.leave.call(this,q,...a);
  const p=living(q.personId),showBase=show;
  show=function(title,text,...rest){show=showBase;return showBase.call(this,title,(p?fill317(troupe317T.star,{N:p.name},p.gender)+' ':'')+String(text??''),...rest);};
  try{return troupe317Base.leave.call(this,q,...a);}finally{show=showBase;}
 };
}
// Владелец сам отпустил человека — это не вакансия для управляющего.
{
 const dismissBase317=dismissEnterprise155;
 dismissEnterprise155=function(bid,wid,...a){
  const ok=dismissBase317.call(this,bid,wid,...a);
  try{const b=ok&&typeof bzOwned272==='function'?bzOwned272().find(x=>x.id===bid):null;if(b?.troupe317)b.troupe317.n0=(b.staff155||[]).length;}catch(e){console.error(e);}
  return ok;
 };
}
// Наём прежними путями (окно 272, замена 266): роль, которой не хватает, начинающий, ставка профессии.
hireEnterprise155=function(id,...a){
 const b=s?.enterprise152,before=[...(b?.staff155||[])];
 if(!b||!theatre317(b))return troupe317Base.hire.call(this,id,...a);
 const ms=members317(b);
 const ok=troupe317Base.hire.call(this,id,...a);
 if(ok){
  try{
   const st=st317(b);
   for(const m of ms)if(m.retro&&!st.m[m.p.id])st.m[m.p.id]={r:m.r,f:m.f,k:1,t:s.clock.ticks,via:'old'};
   for(const pid of b.staff155||[]){
    if(before.includes(pid))continue;
    const p=s.people.find(x=>x.id===pid),taken=Object.values(st.m).map(m=>m.r);
    const r=troupe317Order.find(x=>!taken.includes(x))||'actor';
    st.m[pid]={r,f:0,k:payK317(r,0),t:s.clock.ticks,via:'ad'};
    occupation317(b,p,r);
   }
   st.n0=(b.staff155||[]).length;
  }catch(e){console.error(e);}
 }
 return ok;
};

// ---------- Б. Программа кинотеатра ----------
function prog317(b){const st=b.prog317??={v:1,cur:null,past:[],due:0};st.past??=[];st.due??=0;return st;}
function progCost317(b,kind){return Math.round((typeof businessW263==='function'?businessW263(b):countries[b.country].wage/12)*(prog317Cfg[kind]?.cost||0)*capacity317(b));}
function filmsHere317(b){
 const name=countries[b.country]?.name,y=s.year;
 return (typeof filmCatalog269!=='undefined'?filmCatalog269:[]).filter(f=>!f.announced&&f.year<y&&(f.country==='Любая'||f.country===name)&&f.genre!=='Анимация');
}
function recent317(b,key,months){return (b.prog317?.past||[]).some(x=>x.key===key&&s.clock.ticks-x.at<months)||b.prog317?.cur?.key===key;}
function titleList317(films){const t=films.map(f=>qt317(f.title));return t.length>1?t.slice(0,-1).join(', ')+' и '+t.at(-1):t.join('');}
// Темы ретроспектив года: режиссёры, жанры, десятилетия из настоящего каталога (по зерну дела и году).
function retroThemes317(b){
 const C=prog317Cfg.themes,films=filmsHere317(b),y=s.year,out=[];
 const group=(keyOf)=>{const m=new Map();for(const f of films){const k=keyOf(f);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(f);}return [...m.entries()].filter(([,l])=>l.length>=C.minFilms);};
 const add=(kind,list,n,title)=>{
  const order=list.map(([k,l])=>[h317(b.id+'|'+y+'|'+kind+'|'+k),k,l]).sort((a,c)=>a[0]-c[0]);
  let got=0;
  for(const [,k,l] of order){
   if(got>=n)break;
   const key='r:'+kind+':'+k;if(recent317(b,key,prog317Cfg.retro.again))continue;
   const pick=l.map(f=>[h317(key+'|'+f.id),f]).sort((a,c)=>a[0]-c[0]).slice(0,3).map(r=>r[1]).sort((a,c)=>a.year-c.year);
   out.push({kind:'retro',key,title:title(k),films:pick,theme:kind});got++;
  }
 };
 add('director',group(f=>f.director&&!/[,;]/.test(f.director)?f.director:null),C.director,k=>k);
 add('genre',group(f=>f.genre),C.genre,k=>cap317(typeof filmGenrePlural269!=='undefined'&&filmGenrePlural269[k]||k));
 add('decade',group(f=>f.year>=1950&&f.year<y-10?Math.floor(f.year/10)*10:null),C.decade,k=>'Кино '+k+'-х');
 return out;
}
// Фестивальный фильм по зерну: сюжет 271 (filmStories269), режиссёр вымышленный (как futureFilm269).
function indie317(b,i){
 const list=typeof filmStories269!=='undefined'?filmStories269:[];if(!list.length)return null;
 const y=s.year,key=b.id+'|indie|'+y+'|'+i,row=list[Math.floor(h317(key)*list.length)%list.length];
 const titles=typeof storyTitles269==='function'?storyTitles269(row):row[5];
 const title=titles[Math.floor(h317(key+'|t')*titles.length)%titles.length];
 const seed=Math.floor(h317(key+'|seed')*2**31);
 const dir=(typeof withSeed269==='function'?withSeed269:(z,fn)=>fn())(seed,()=>{
  const g=Math.random()<.5?'f':'m',cc=b.country,given=pick(countries[cc].names[g==='m'?1:0]);
  return typeof fullName256==='function'&&typeof defaultParts256==='function'?fullName256(given,defaultParts256(cc,g),cc):given;
 });
 return {id:'I'+y+'-'+i,title,director:dir,genre:(typeof filmGenreFromStory269!=='undefined'&&filmGenreFromStory269[row[2]])||'Драма',year:y,generated:true,indie:true};
}
// Спецпоказы: свои фильмы героя, вымышленные премьеры последних двух лет (у жизни уже есть зерно кино), фестивальные.
function ownFilms317(){
 // Как publicWorks2752 (заказы в кино и работы из программы отбора), но без creative27()/creative47(): они заводят
 // состояние, а отрисовка ничего не пишет.
 if(!Array.isArray(s.creative47?.works)||typeof info2752!=='function')return [];
 try{return s.creative47.works.filter(w=>w.track==='cinema'&&(w.kind==='paid'||['winner','selected'].includes(w.showcase198?.status)))
  .map(w=>({w,title:info2752(w)?.title||w.title})).filter(x=>x.title);}catch(e){return [];}
}
function specials317(b){
 const C=prog317Cfg,out=[];
 for(const o of ownFilms317().slice(-2).reverse()){
  const key='o:'+o.w.id;if(recent317(b,key,12))continue;
  out.push({kind:'own',key,title:o.title,film:o.title});
 }
 const now=typeof filmNow269==='function'?filmNow269():s.year*12;
 const gen=[];
 if(s.films269?.seed!=null&&typeof futureMonth269==='function')for(let ym=now-24;ym<=now;ym++)for(const f of futureMonth269(ym))gen.push(f);
 const pickGen=gen.map(f=>[h317(b.id+'|'+Math.floor(now/6)+'|'+f.id),f]).sort((a,c)=>a[0]-c[0]).slice(0,2).map(r=>r[1]);
 for(let i=0;pickGen.length<C.pick.special&&i<C.pick.special;i++){const f=indie317(b,i);if(f)pickGen.push(f);}
 for(const f of pickGen){
  const key='s:'+f.id;if(recent317(b,key,C.special.again*4))continue;
  out.push({kind:'special',key,title:f.title,film:f.title,dir:f.director,genre:f.genre});
  if(out.filter(x=>x.kind==='special').length>=C.pick.special)break;
 }
 return out;
}
function nights317(b){
 const C=prog317Cfg,films=filmsHere317(b),y=s.year,out=[];
 const genres=Object.keys(prog317T.marathonGenres).filter(g=>films.filter(f=>f.genre===g).length>=3);
 for(const g of genres.map(g=>[h317(b.id+'|'+y+'|m|'+g),g]).sort((a,c)=>a[0]-c[0]).map(r=>r[1])){
  if(out.length>=C.pick.marathon)break;
  const key='m:'+g;if(recent317(b,key,C.marathon.again))continue;
  const l=films.filter(f=>f.genre===g).map(f=>[h317(key+'|'+y+'|'+f.id),f]).sort((a,c)=>a[0]-c[0]).slice(0,3).map(r=>r[1]);
  out.push({kind:'marathon',key,title:prog317T.marathonGenres[g],films:l});
 }
 const top=films.filter(f=>f.top250).map(f=>[h317(b.id+'|'+y+'|n|'+f.id),f]).sort((a,c)=>a[0]-c[0]);
 for(const [,f] of top){
  if(out.filter(x=>x.kind==='night').length>=C.pick.night)break;
  const key='n:'+f.id;if(recent317(b,key,C.night.again*6))continue;
  out.push({kind:'night',key,title:f.title,film:f.title,films:[f]});
 }
 return out;
}
function progItem317(b,key){return [...retroThemes317(b),...specials317(b),...nights317(b)].find(x=>x.key===key)||null;}
function progLabel317(x){return x.kind==='retro'?'Ретроспектива · '+x.title:x.kind==='marathon'?'Марафон · '+x.title:(prog317Names[x.kind]||'Показ')+' · '+qt317(x.film||x.title);}
// Множитель спроса в месяц события: ретроспектива держит зал (не ниже обычного месяца × k), остальное — P вида.
function progP317(b,x){
 const C=prog317Cfg;
 if(x.kind==='retro'){
  let M=1,season=1;
  try{M=typeof cinemaPlan269==='function'?cinemaPlan269(b).mult:1;}catch(e){}
  try{season=typeof businessSeason263==='function'?businessSeason263(b):1;}catch(e){}
  const base=(Number.isFinite(M)?M:1)*(Number.isFinite(season)?season:1);
  // Итог месяца (обычный спрос × P) — не ниже hold и не выше обычного × k.
  return +Math.max(C.retro.k,C.retro.hold/Math.max(.05,base)).toFixed(3);
 }
 return C[x.kind]?.P??1;
}
function scheduleWhy317(b,x){
 if(!x)return 'Этого в программе уже нет';
 const st=b.prog317;
 if(st?.cur)return 'В программе уже стоит '+progLabel317(st.cur).replace(/^[^·]+ · /,'')+' — '+when317(st.cur.at);
 const cost=progCost317(b,x.kind);
 if(!(b.cash>=cost))return 'На счёте кинотеатра '+money317(b,Math.max(0,b.cash))+', это стоит '+money317(b,cost);
 return '';
}
function schedule317(b,x,at,by){
 const st=prog317(b),cost=progCost317(b,x.kind);
 b.cash-=cost;st.due=(st.due||0)+cost;
 st.cur={kind:x.kind,key:x.key,title:x.title,film:x.film||'',dir:x.dir||'',films:(x.films||[]).map(f=>f.title),at,cost,by};
 return cost;
}
// Управляющий (и стенд CIN317=auto): ретроспектива в тихий месяц, спецпоказ раз в полгода — если на счёте хватает и на
// месяц расходов. Событие — в этом же месяце.
function progAuto317(b,tick){
 const st=prog317(b),C=prog317Cfg;
 if(st.cur)return;
 const month=monthCosts317(b);if(month==null)return;
 const last=k=>Math.max(-1e9,...st.past.filter(x=>x.kind===k).map(x=>x.at));
 const retro=retroThemes317(b)[0];
 if(retro&&tick-last('retro')>=C.mgr.retroEvery&&b.cash-progCost317(b,'retro')>=month){
  const P=progP317(b,retro);
  if(P>=(C.mgr.retroMin||1)){schedule317(b,retro,tick,mgr317(b)?'manager':'auto');st.mgr={tick,on:progLabel317(retro)};return;}
 }
 const sp=specials317(b).find(x=>x.kind==='special');
 if(sp&&tick-Math.max(last('special'),last('own'))>=C.mgr.specialEvery&&b.cash-progCost317(b,'special')>=month){
  schedule317(b,sp,tick,mgr317(b)?'manager':'auto');st.mgr={tick,on:progLabel317(sp)};
 }
}
function progText317(b,x,P){
 const T=prog317T,key=b.id+'|'+x.key+'|'+x.at,who=x.by==='manager'?' Программу собрал управляющий.':'';
 const films=x.films?.length?'В программе: '+titleList317(x.films.map(t=>({title:t})))+'. ':'';
 if(x.kind==='retro')return b.title+'. '+films+(P>=1?T.retroLog.hold:T.retroLog.low)+who;
 if(x.kind==='special')return b.title+'. '+fill317(pick317(T.specialLog,key),{D:x.dir||'режиссёр'})+who;
 if(x.kind==='own')return b.title+'. '+pick317(T.ownLog,key);
 if(x.kind==='marathon')return b.title+'. '+films+pick317(T.marathonLog,key)+who;
 return b.title+'. '+pick317(T.nightLog,key)+who;
}
function progRevTone317(b,x){
 const v=h317(b.id+'|'+x.key+'|'+x.at+'|tone')+(Math.max(.9,Math.min(1.2,x.P||1))-1)*1.5+(x.kind==='special'?.05:x.kind==='own'?.08:0);
 return v>=.62?'rave':v<.22?'pan':'mixed';
}
function progBefore317(b,tick){
 const st=prog317(b);
 if(mgr317(b)||bench317('BENCH_CIN317'))try{progAuto317(b,tick);}catch(e){console.error(e);}
 const mods=[];
 const cs=typeof bzCases272==='function'?bzCases272(b):(b.cases254??={modifiers:[]});
 cs.modifiers=(cs.modifiers||[]).filter(m=>m?.case!=='cinema317');
 if(st.cur&&st.cur.at===tick){const P=progP317(b,st.cur);st.cur.P=P;mods.push({case:'cinema317',until:tick,demand:P});}
 // Рецензия прошлого месяца сдвигает спрос этого.
 for(const x of st.past){const r=x.rev;if(r?.done&&r.at+1===tick&&r.shift)mods.push({case:'cinema317',until:tick,demand:1+r.shift});}
 cs.modifiers.push(...mods);
 return mods;
}
function progAfter317(b,h,tick){
 const st=prog317(b),C=prog317Cfg;
 if(st.due>0){h.costs+=st.due;h.paid=(h.paid||0)+st.due;h.once317=(h.once317||0)+st.due;st.due=0;}
 if(b.status!=='active')return;
 const x=st.cur;
 if(x&&x.at<=tick){
  st.cur=null;
  const item={...x,P:x.P??1};
  if(['retro','special','own'].includes(x.kind))item.rev={at:tick+C.rev.delay};
  st.past.push(item);st.past=st.past.slice(-24);
  h.prog317=item.P;
  if(x.by==='owner'||x.by==='manager'){
   log(progLabel317(x),progText317(b,item,item.P),'Своё дело');
   if(x.kind==='own'&&x.by==='owner')s.mood=Math.min(100,(s.mood||0)+2);
  }
 }
 for(const y of st.past){
  const r=y.rev;if(!r||r.done||!(tick>=r.at))continue;
  const tone=progRevTone317(b,y),key=b.id+'|'+y.key+'|'+y.at+'|rev';
  const kind=h317(key+'|kind')<.5?'paper':'blog';
  const who=typeof outlet2861==='function'?outlet2861(b,kind,key):'Местная газета';
  Object.assign(r,{done:true,tone,who,q:pick317(prog317T.rev[tone],key),shift:tone==='rave'?C.rev.shift:tone==='pan'?-C.rev.shift:0});
  if(y.by==='owner'||y.by==='manager'){
   const what=y.kind==='retro'?'ретроспектива: '+y.title:qt317(y.film||y.title);
   log('Рецензия · '+what,b.title+'. '+r.who+': «'+r.q+'»'+(/[.!?…]$/.test(r.q)?'':'.'),'Своё дело');
  }
 }
}

// ---------- окна программы ----------
function progMenu317(id){
 const b=typeof bzById272==='function'?bzById272(id):null;
 if(!b||!cinema317(b))return b?back317(b):undefined;
 const st=b.prog317,cur=st?.cur,busy=cur?'В программе уже стоит '+progLabel317(cur).replace(/^[^·]+ · /,'')+' — '+when317(cur.at):'';
 const opts=[
  {label:'Ретроспектива',hint:'режиссёр, жанр или десятилетие · от '+money317(b,progCost317(b,'retro')),disabled:!!busy,why:busy,fn:()=>pickProg317(id,'retro')},
  {label:'Спецпоказ с создателями',hint:'гонорар · полный зал · '+money317(b,progCost317(b,'special')),disabled:!!busy,why:busy,fn:()=>pickProg317(id,'special')},
  {label:'Марафон или ночной показ',hint:'проще и дешевле · от '+money317(b,progCost317(b,'night')),disabled:!!busy,why:busy,fn:()=>pickProg317(id,'night')},
  ...(cur&&cur.by==='owner'&&cur.at>s.clock.ticks?[{label:'Отменить '+(cur.kind==='retro'||cur.kind==='marathon'?qt317(cur.title):qt317(cur.film||cur.title)),hint:'деньги не вернутся',fn:()=>{st.cur=null;save();render();progMenu317(id);}}]:[]),
  {label:'Назад',fn:()=>back317(b)}
 ];
 const sub=cur?'В программе: '+progLabel317(cur)+' — '+when317(cur.at)+'.':'Сейчас идут только обычные сеансы.';
 return card317({kind:'prog317',area:'Своё дело',title:'Программа кинотеатра',h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:['Ретроспектива','Спецпоказ с создателями','Марафон или ночной показ'],settings:[/^Отменить «/],settingsTitle:'Что поменять',foot:['Назад'],text:false,sub};
  for(const x of (st?.past||[]).slice(-3).reverse())c.rows.push({label:progLabel317(x),value:when317(x.at).replace(/^в /,''),note:x.rev?.done?'рецензия: '+({rave:'восторженная',mixed:'сдержанная',pan:'разгромная'})[x.rev.tone]:''});
  if(busy)c.mainWhy=busy;
  if(mgr317(b))c.more.push({title:'Управляющий',text:'Пока кинотеатр ведёт управляющий, он сам ставит ретроспективу в тихий месяц и спецпоказ раз в полгода, если на счёте хватает и на расходы месяца.'});
  c.more.push({title:'Как это работает',text:prog317T.how});
  c.moreHint='как это работает';
  return c;
 }},()=>show('Программа · '+b.title,sub,opts));
}
function pickProg317(id,kind){
 const b=bzById272(id);if(!b)return;
 const list=kind==='retro'?retroThemes317(b):kind==='special'?specials317(b):nights317(b);
 const opts=[
  ...list.map(x=>({label:progLabel317(x),hint:(x.dir?'режиссёр '+x.dir+' · ':x.kind==='own'?'ваш фильм · ':x.films?.length?titleList317(x.films)+' · ':'')+money317(b,progCost317(b,x.kind)),
   fn:()=>progCard317(id,x.key)})),
  {label:'Назад',fn:()=>progMenu317(id)}
 ];
 const sub=list.length?'Что поставить в программу на '+when317(s.clock.ticks+1).replace(/^в /,'')+'?':'Сейчас подходящего нет — загляните позже.';
 return card317({kind:'progPick317',area:'Своё дело',title:kind==='retro'?'Ретроспектива':kind==='special'?'Спецпоказ':'Марафон или ночной показ',h2:'hide',build:()=>
  ({rows:[],need:[],more:[],main:[/^(Ретроспектива|Спецпоказ|Показ своего фильма|Марафон|Ночной показ) · /],mainSecondary:true,foot:['Назад'],text:false,sub})},()=>show(kind==='retro'?'Ретроспектива':kind==='special'?'Спецпоказ':'Марафон или ночной показ',sub,opts));
}
function progEffect317(x){
 const C=prog317Cfg;
 if(x.kind==='retro')return 'меньше, чем на новинки, но в тихий месяц зал не пустеет';
 const v=Math.round(((C[x.kind]?.P||1)-1)*100);
 return x.kind==='special'||x.kind==='own'?'полный зал · зрителей +'+v+'% за месяц':'зрителей +'+v+'% за месяц';
}
function progCard317(id,key){
 const b=bzById272(id);if(!b)return;
 const x=progItem317(b,key);
 if(!x)return progMenu317(id);
 const why=scheduleWhy317(b,x),cost=progCost317(b,x.kind),at=s.clock.ticks+1;
 const opts=[
  {label:'Поставить в программу',hint:money317(b,cost)+' · '+when317(at),disabled:!!why,why,fn:()=>{
   const y=progItem317(b,key);if(!y||scheduleWhy317(b,y)){toast('Сейчас не получится.');return progMenu317(id);}
   schedule317(b,y,at,'owner');save();render();progMenu317(id);}},
  {label:'Назад',fn:()=>pickProg317(id,x.kind==='own'?'special':x.kind==='marathon'?'night':x.kind)}
 ];
 const sub=progLabel317(x)+'.';
 return card317({kind:'progCard317',area:'Своё дело',title:progLabel317(x),h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:['Поставить в программу'],foot:['Назад'],text:false,sub:''};
  if(x.films?.length)c.rows.push({label:'Фильмы',value:titleList317(x.films)});
  if(x.dir)c.rows.push({label:'В зале',value:'режиссёр '+x.dir});
  if(x.kind==='own')c.rows.push({label:'В зале',value:'вы — после показа выходите к зрителям'});
  c.rows.push({label:'Когда',value:when317(at)});
  c.rows.push({label:x.kind==='retro'?'Права':x.kind==='special'?'Гонорар':'Стоит',value:money317(b,cost),note:'со счёта кинотеатра · на счёте '+money317(b,Math.max(0,b.cash))});
  c.rows.push({label:'Зрители',value:progEffect317(x)});
  if(!(b.cash>=cost)&&typeof bzDeposit272==='function'&&!b.prog317?.cur){
   const gap=Math.ceil(cost-Math.max(0,b.cash));
   c.need.push({text:'На счёте кинотеатра не хватает '+money317(b,gap),short:'не хватает денег на счёте кинотеатра',
    fix:{label:'Вложить деньги в дело',hint:money317(b,gap)+' из личных · у вас '+money(s.cash),fn:()=>{
     if(!(s.cash>=gap*fxRate86(b.country)))toast('Не хватает личных денег.');else bzDeposit272(id,gap);progCard317(id,key);}}});
  }else if(why)c.mainWhy=why;
  return c;
 }},()=>show(progLabel317(x),sub,opts));
}

// ---------- месяц ----------
enterpriseLocationMonth168=function(b,...args){
 const go=!!s&&!s.dead&&!!b&&b.status==='active'&&b.last<s.clock.ticks;
 if(!go)return troupe317Base.month.call(this,b,...args);
 const tick=s.clock.ticks,th=theatre317(b),cin=!th&&cinema317(b),before=b.last;
 let mods=[];
 if(th)try{troupeBefore317(b);}catch(e){console.error(e);}
 if(cin)try{mods=progBefore317(b,tick);}catch(e){console.error(e);}
 let out;
 try{out=troupe317Base.month.call(this,b,...args);}
 finally{if(mods.length&&Array.isArray(b.cases254?.modifiers))b.cases254.modifiers=b.cases254.modifiers.filter(m=>!mods.includes(m));}
 const h=b.history?.at(-1);
 if(b.last!==before&&h&&h.tick===tick){
  if(th)try{troupeAfter317(b,h,tick);}catch(e){console.error(e);}
  if(cin)try{progAfter317(b,h,tick);}catch(e){console.error(e);}
 }
 return out;
};

// ---------- карточка дела ----------
enterpriseMenu152=function(...args){
 const b=s?.enterprise152;
 const th=theatre317(b),cin=!th&&cinema317(b);
 if(!th&&!cin)return troupe317Base.menu.apply(this,args);
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  let list=Array.isArray(opts)?opts.slice():[];
  try{
   if(th){
    const ms=members317(b);
    list=list.map(o=>{
     if(!o)return o;
     if(o.label==='Нанять сотрудника')return {...o,fn:()=>hireMenu317(b.id)};
     const m=/^Сотрудник · /.test(o.label)&&ms.find(x=>o.label==='Сотрудник · '+x.p.name);
     if(m)return {...o,hint:word317(m.r,m.p.gender)+(o.hint?' · '+o.hint:'')};
     return o;
    });
    const btn={label:'Труппа',hint:ms.length?ms.map(m=>word317(m.r,m.p.gender)).join(', '):'в штате пока никого',fn:()=>troupeMenu317(b.id)};
    const i=list.findIndex(o=>o?.label==='Репертуар');
    list.splice(i>=0?i+1:Math.max(0,list.findIndex(o=>o?.label==='Как вы ведёте дело')+1),0,btn);
   }
   if(cin){
    const cur=b.prog317?.cur;
    const btn={label:'Программа кинотеатра',hint:cur?progLabel317(cur).replace(/ · .*/,'').toLowerCase()+' '+when317(cur.at):'ретроспективы, спецпоказы, марафоны',fn:()=>progMenu317(b.id)};
    const i=list.findIndex(o=>o?.label==='Репертуар и сеансы');
    list.splice(i>=0?i:list.length,0,btn);
   }
  }catch(e){console.error(e);}
  return showBase.call(this,title,text,list,...rest);
 };
 try{return troupe317Base.menu.apply(this,args);}finally{show=showBase;}
};
// «Команда: …» в тексте карточки театра — с делом каждого.
if(troupe317Base.lines){
 bzStaffLines272=function(b,...a){
  const out=troupe317Base.lines.call(this,b,...a);
  try{
   if(!theatre317(b)||!Array.isArray(out))return out;
   const ms=members317(b),i=out.findIndex(l=>/^Команда: /.test(l));
   if(i<0)return out;
   const kids=kids317(b);
   const team=ms.map(m=>m.p.name+' — '+word317(m.r,m.p.gender)+', '+money317(b,pay317(b,m.k)+(b.bonus266?.[m.p.id]||0))+'/мес.');
   for(const p of kids)team.push(p.name+' — вспомогательный состав');
   out[i]=(typeof bzDot272==='function'?bzDot272:(x=>x+'.'))('Труппа: '+team.join('; '));
   return out;
  }catch(e){console.error(e);return out;}
 };
}
// «Репертуар»: у строки спектакля — кто в главной роли; кнопки «Состав «…»».
if(troupe317Base.repMenu){
 repertoireMenu286=function(id,...a){
  const b=typeof bzById272==='function'?bzById272(id):null;
  if(!theatre317(b)||!b?.rep286)return troupe317Base.repMenu.call(this,id,...a);
  const showBase=show,ms=members317(b);
  show=function(title,text,opts=[],...rest){
   show=showBase;
   const list=Array.isArray(opts)?opts.slice():[];
   const i=list.findIndex(o=>o?.label==='Назад');
   list.splice(i<0?list.length:i,0,{label:'Труппа',hint:'кто в штате, составы',fn:()=>troupeMenu317(id)});
   if(typeof nextCard273!=='undefined'&&nextCard273?.kind==='rep286'&&typeof nextCard273.build==='function'){
    const build=nextCard273.build;
    nextCard273.build=(...z)=>{const c=build(...z);try{
     for(const x of b.rep286.shows){const row=(c.rows||[]).find(w=>w?.label===qt317(x.title));if(row){const w=lead317(b,x,ms);if(w!=='guest')row.note=(row.note?row.note+' · ':'')+'главная роль — '+whoName317(b,w);}}
     c.foot=[...(c.foot||[]),'Труппа'];
    }catch(e){console.error(e);}return c;};
   }
   return showBase.call(this,title,text,list,...rest);
  };
  try{return troupe317Base.repMenu.call(this,id,...a);}finally{show=showBase;}
 };
}
// Прогноз и статус 272: разовые траты 317 (прослушивание, звезда, программа кинотеатра) каждый месяц не повторяются.
if(troupe317Base.health){
 bzHealth272=function(hist,...a){
  if(Array.isArray(hist)&&hist.some(h=>h?.once317>0))hist=hist.map(h=>h?.once317>0?{...h,costs:(h.costs||0)-h.once317}:h);
  return troupe317Base.health.call(this,hist,...a);
 };
}
// Управляющий: что он сделал за 3 месяца — в его строке карточки дела.
if(troupe317Base.line){
 managerLine277c=function(b,...a){
  const out=troupe317Base.line.call(this,b,...a);
  try{
   if(!mgr317(b))return out;
   const parts=[],t=s.clock.ticks;
   const m=b.troupe317?.mgr;if(m&&t-m.tick<=3)parts.push('набрал в труппу: '+m.name+' ('+m.w+')');
   const p=b.prog317?.mgr;if(p&&t-p.tick<=3)parts.push('в программе — '+p.on.replace(/ · /,' ').replace(/^./,ch=>ch.toLowerCase()));
   if(!parts.length)return out;
   return out?out.replace(/\.$/,'; '+parts.join('; ')+'.'):' Управляющий решил: '+parts.join('; ')+'.';
  }catch(e){console.error(e);return out;}
 };
}
