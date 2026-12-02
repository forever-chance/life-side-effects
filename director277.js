'use strict';
// Сборка 277a «Опись и записи» — первый шаг режиссёра событий (docs/plans/277/plan.md, решения владелицы 30.11).
// Подключается последним перед bootstrap61.js (после time276.js): самый внешний слой у log().
//
// Что делает (только с записями «Истории»; очередь окон и «Ожидают ответа» — 277b):
// 1. Класс каждой записи — по таблице director277-data.js (recordClass277). Рутина в «Историю» не пишется: приглашения
//    при получении (они и так в «Ожидают ответа»; запись — только об итоге: сходили или отказали близкому), «своя
//    жизнь» и новости близких, болтовня в своём деле, отказы на резюме, привычки, «Год в цифрах».
// 2. Записи событий: один заголовок не чаще раза в полгода и не больше 6 раз за 10 лет; не больше 12 за год жизни,
//    обязательные всегда, ответы и важные — первыми (обычным оставлено место по ходу года). Сводки — вне лимитов.
// 3. Зарисовки (быт, маленькие события, новости близких, питомцы) — свой лимит: не больше 8 за год, одна в месяц,
//    две за три месяца, один заголовок раз в полгода. Тексты освежены (director277-data.js).
// 4. «Итоги прожитого года» — короткий текст о годе: главное, что изменилось, с кем; «Год в цифрах» слит с ним.
// 5. Смерть фонового знакомого — без записи и без −12 настроения (game.js, deathQuiet277).
// Режиссёр не тратит случайные числа игры.

const director277Base={log,rollYear};
let ctx277=[];
let suppressed277=0; // для stories.js: «в этом месяце ничего не записано» считается как до 277
// Ход времени (месяц, год): запись вне его — прямой итог вашего действия или выбора в окне.
let time277=0;

function director277(){
 const d=s.director277??={v:1,y:null,prev:null,last:{},rep:{},sk:[],quiet:[],snap:null};
 d.last??={};d.rep??={};d.sk??=[];d.quiet??=[];
 return d;
}
function tick277(){return s?.clock?.ticks??0;}
function year277(){
 const d=director277();
 if(!d.y||d.y.age!==s.age){
  d.prev=d.y;
  d.y={age:s.age,start:tick277(),n:0,sk:0,list:[]};
  // Память заголовков: «раз в полгода» (до двух лет у просьб о помощи) и «6 за 10 лет».
  const t=tick277();
  for(const [k,v] of Object.entries(d.last))if(t-v>=24)delete d.last[k];
  for(const [k,v] of Object.entries(d.rep)){const a=v.filter(x=>t-x<120);if(a.length)d.rep[k]=a;else delete d.rep[k];}
 }
 return d.y;
}

// «Своя жизнь» и новости близких — рутина, кроме перемен у родни и близких (feed2722: расставание, новая пара, одна
// семья, переезд, питомец, потеря работы).
function kinChange277(title,text,tag){
 const own=tag==='Жизнь близких'&&/^(.+): своя жизнь$/.exec(title),kin=tag==='Семья'&&/^(.+): новости$/.exec(title);
 const m=own||kin;if(!m)return false;
 const p=s.people.find(x=>x.alive&&x.name===m[1]);
 if(!p||!((typeof kin27==='function'&&kin27(p))||(p.bond||0)>=50))return false;
 try{
  const c=own?(typeof lifeNote2722==='function'?lifeNote2722(text,p.name):null):(typeof kinNote2722==='function'?kinNote2722(text,p.name):null);
  return c?.keep?c.title:false;
 }catch(e){return false;}
}

// Можно ли сейчас зарисовку (без заголовка — общий лимит).
function sketchOpen277(){
 if(!s||s.dead)return false;
 const d=director277(),y=year277(),t=tick277();
 if(y.sk>=8)return false;
 const recent=d.sk.filter(x=>t-x<3);
 return !recent.includes(t)&&recent.length<2;
}
// Обязательное, которое пишется всегда, даже сверх «6 раз за 10 лет»: веха notice61 (life-milestones166 сразу
// забирает её запись), смерть, финал, имя при рождении.
function mustFree277(title,tag){return ctx277.includes('notice61')||/* 277b: семейные события */(typeof familyMust277!=='undefined'&&familyMust277.test(String(title)))||['Утрата','Конец'].includes(String(tag))||['Последняя запись','У этой истории появилось имя'].includes(String(title));}
function repFull277(k){const d=director277(),t=tick277();return (d.rep[k]||[]).filter(x=>t-x<120).length>=6;}

// Решение по записи: пишется ли, и как считать. Прямой итог вашего действия (direct) — ответ: пишется всегда.
function decide277(cls,title,direct=false,tag='',text='',own=false){
 const d=director277(),y=year277(),t=tick277(),k=titleKey277(title,text);
 if(cls==='summary')return true;
 if(cls==='routine')return false;
 if(cls==='must')return mustFree277(title,tag)||!repFull277(k);
 if(direct&&cls!=='sketch')return true;
 if(free277(title,tag))return true;
 if(own&&cls!=='sketch')return y.n<12;
 const recent=d.last[k]!=null&&t-d.last[k]<cooldownOf277(title);
 if(recent||repFull277(k))return false;
 if(cls==='sketch')return sketchOpen277();
 if(cls==='answer')return y.n<12;
 if(cls==='important')return y.n<11;
 return y.n<10;
}

log=function(title,text,tag='',major=false,...rest){
 if(!s||!Array.isArray(s.log)||window.__bypass277)return director277Base.log.call(this,title,text,tag,major,...rest);
 // Рутина 267 (routine267) — дальше как была: feed267 сам её считает и не пишет.
 if(typeof routine267!=='undefined'&&Object.hasOwn(routine267,String(title))){window.__cls277='routine';return director277Base.log.call(this,title,text,tag,major,...rest);}
 const ref=rest[0]&&typeof rest[0]==='object'?rest[0]:null;
 let cls=recordClass277(title,tag,major,ctx277,ref);
 let keyTitle=title,summary277=false;
 const kc=cls==='routine'&&kinChange277(String(title),String(text??''),String(tag??''));
 if(kc){cls='ordinary';keyTitle=kc+' · '+String(title).replace(/: (своя жизнь|новости)$/,'');
  /* 277b: расставание и раздельная жизнь родственника — обязательное (не режется лимитом) */
  if(typeof kinMust277!=='undefined'&&kinMust277.has(kc)){const p=s.people.find(x=>x.alive&&x.name===String(title).replace(/: (своя жизнь|новости)$/,''));if(p&&typeof kin27==='function'&&kin27(p))cls='must';}}
 // E0034 (feed2722): заметный прирост в занятии — запись; без прироста feed2722 сам уводит её в рутину.
 if(String(title)==='Неожиданный личный прогресс'&&window.__progress2722)cls='ordinary';
 if(String(title)==='Итоги прожитого года'&&String(tag)==='Годовая сводка'){
  try{text=yearSummary277(text);}catch(e){window.__err277=String(e&&e.stack||e);}
  summary277=true;
 }
 const direct=time277===0&&!!s.clock;
 if(direct&&['ordinary','important'].includes(cls))cls='answer';
 // Итог запланированного вами (дело, поездка) — как прямой итог: без «раз в полгода», но в пределах 12 за год.
 const own=direct||cls==='answer'&&!notOwn277.has(String(title))&&ownContext277.some(f=>ctx277.includes(f));
 window.__own277=own; // для стенда событий
 window.__cls277=cls; // для стенда событий
 const ok277=decide277(cls,keyTitle,direct,tag,text,own);
 if(window.__trace277)window.__trace277.push([String(title),cls,ok277,direct,s.age,tick277()]); // отладка: кто и почему не записан
 if(!ok277){
  suppressed277++;
  if(evidence277.includes(String(title))){
   const d=director277();d.quiet.unshift({title:String(title),text:String(text??'').slice(0,200),age:s.age});d.quiet.length=Math.min(d.quiet.length,40);
  }
  return;
 }
 const head=s.log[0];
 const out=director277Base.log.call(this,title,text,tag,major,...rest);
 // Остаток на конец года — в записи итогов полем (в тексте он словами): проверки и будущие экраны берут его отсюда.
 if(summary277&&s.log[0]&&s.log[0]!==head)s.log[0].cash277=Math.round(+s.cash||0);
 if(s.log[0]&&s.log[0]!==head&&cls!=='summary'){
  const d=director277(),y=year277(),t=tick277(),k=titleKey277(keyTitle,text);
  window.__key277=k; // для стенда событий
  d.last[k]=t;(d.rep[k]??=[]).push(t);if(d.rep[k].length>6)d.rep[k].splice(0,d.rep[k].length-6);
  if(cls==='sketch'){y.sk++;d.sk.push(t);if(d.sk.length>4)d.sk.splice(0,d.sk.length-4);}
  else{y.n++;if(y.list.length<24){const e={t:String(s.log[0].title),c:cls,g:String(tag??''),k:t};const w=titlePerson277(e.t);if(w){e.x=w.gender==='f'?'f':'m';e.w=w.id;}y.list.push(e);}} /* 277m: человек из заголовка — род и id (имя может смениться после свадьбы) */
 }
 return out;
};

// ---------- Зарисовки: лимит на источнике (не тратить карточки и не плодить пачки) ----------
if(typeof momentsMonth59==='function'){
 const base=momentsMonth59;
 momentsMonth59=function(...args){if(!sketchOpen277())return;return base.apply(this,args);};
}
// «Новости близких»: у разных людей одна и та же новость — разными словами (вариант по человеку и карточке).
if(typeof smallMoment59==='function'){
 const base=smallMoment59;
 smallMoment59=function(actor,card,kind,...rest){
  if(kind==='news'&&Array.isArray(card)&&newsVariants277[card[0]]&&typeof visualHash49==='function'&&visualHash49(actor+':'+card[0]+':277')>=.5){
   card=[...card];card[3]=newsVariants277[card[0]];
  }
  return base.call(this,actor,card,kind,...rest);
 };
}
// Быт и город: больше заметок, по возрасту; правила выбора — как в life-notes105.
if(typeof generalNotes105!=='undefined'&&typeof lifeNote105==='function'){
 lifeNote105=function(){
  if(s.dead||s.age<6||travelActive52()||courtCustody94())return;
  if(!sketchOpen277())return;
  const tick=s.clock.ticks,previous=s.lifeNote105;
  if(tick-(previous?.tick??-10)<3||!chance(.24))return;
  const local=streetNotes105[s.country];
  const eligible=local&&(!local[2]||local[2].includes(s.clock.month+1));
  const general=generalNotes277.filter(n=>s.age>=n[2]);
  const recent=previous?.recent||[];
  const options=(eligible?[local,...general]:general).filter(([title])=>!recent.includes(title));
  if(!options.length)return;
  const [title,text]=eligible&&options.includes(local)&&chance(.42)?local:pick(options);
  s.lifeNote105={tick,recent:[title,...recent].slice(0,12)};
  log(title,text,'Быт');
 };
}
// Истории питомцев: больше сцен, по виду животного; «коробка» — только у нового питомца; одна сцена — раз в 2 года.
if(typeof petHomeEpisodes81==='function'&&typeof petEpisode81==='function'){
 petHomeEpisodes81=function(){
  const pets=(s.pets||[]).filter(p=>ownedPet79(p.id));
  if(!pets.length||!sketchOpen277()||!chance(.22))return;
  const p=pick(pets),t=s.clock.ticks,v=(m,f)=>p.sex38==='f'?f:m;
  const child=children54().find(q=>q.age>=4&&(!q.city18||q.city18===residenceCity()));
  const kind=['cat','dog'].includes(p.kind)?p.kind:'other';
  const scenes=petScenes277.filter(x=>(!x.kind||x.kind===kind)&&(!x.once||(p.months||0)<=6&&!(p.episode81?.[x.id]>=0)))
   .map(x=>[x.id,x.title,x.text(p,v)]);
  if(child&&['cat','dog'].includes(p.kind))scenes.push(['bed','Новое место для сна',p.name+' теперь засыпает на краю кровати, где спит '+child.name+'.']);
  let choices=scenes.filter(([id])=>t-(p.episode81?.[id]??-30)>=24);
  /* 275.30: сначала сцены, которых у этого питомца ещё не было, потом давние (4 года и больше) — не «Комок шерсти» по кругу */
  const fresh=choices.filter(([id])=>!(p.episode81?.[id]>=0)),old=choices.filter(([id])=>t-(p.episode81?.[id]??-1000)>=48);
  if(fresh.length)choices=fresh;else if(old.length)choices=old;
  if(choices.length)petEpisode81(p,...pick(choices));
 };
}

// ---------- Отказ близкому — запись об итоге ----------
function close277(p){return !!p&&p.alive&&((typeof kin27==='function'&&kin27(p))||(p.bond||0)>=60||['Партнер','Друг'].includes(p.role)&&(p.bond||0)>=50);}
let declining277=0;
function declineWrap277(name,find,source){
 const base=window[name];if(typeof base!=='function')return;
 window[name]=function(id,accept,...rest){
  const q=accept===false&&!declining277?find(id):null,status=q?.status;
  declining277++;
  let ok;
  try{ok=base.call(this,id,accept,...rest);}finally{declining277--;}
  if(q&&ok&&status==='offered'&&q.status==='declined'){
   const p=s.people.find(x=>x.id===q.host);
   if(close277(p)){const r=declineTexts277[source](q,p);if(r)log(r[1],r[0],'Общение');} /* 275.21: null — записи не нужно (ребёнок остался дома: свой итог) */
  }
  return ok;
 };
}
declineWrap277('socialRespond49',id=>typeof social49==='function'?social49().invitations.find(q=>q.id===id):null,'social49');
declineWrap277('respondOccasion54',id=>typeof events54==='function'?events54().invitations.find(q=>q.id===id):null,'occasion54');
declineWrap277('respondTravel53',id=>typeof invite53==='function'?invite53(id):null,'travel53');

// ---------- Смерть фонового знакомого ----------
// Не родня, не партнёр и не близкий друг, близость ниже 45: без записи в «Истории» и без −12 настроения (game.js).
function deathQuiet277(p){
 if(!p)return false;
 if(typeof kin27==='function'&&kin27(p))return false;
 if(['Партнер','Бывший партнер','Супруг','Супруга'].includes(p.role)||p.married)return false;
 return (p.bond||0)<45;
}

// ---------- «Итоги прожитого года» ----------
const kidRoles277=['Ребенок','Сын','Дочь'];
function snap277(){
 const safe=f=>{try{return f();}catch(e){return null;}};
 const P=safe(()=>typeof currentPartner==='function'?currentPartner():null);
 const people=(s.people||[]).filter(p=>p.alive);
 const bonds={};
 for(const p of [...people].filter(p=>(p.bond||0)>=15).sort((a,b)=>(b.bond||0)-(a.bond||0)).slice(0,40))bonds[p.id]=Math.round(p.bond||0);
 const x=safe(()=>typeof path16==='function'?path16():null);
 return {age:s.age,tick:tick277(),
  job:s.job?{t:String(s.job.title||''),e:String(s.job.employer||''),w:+s.job.salary||0}:null,
  country:s.country,city:safe(()=>residenceCity())||'',home:(s.housing?.mode||'')+'|'+(s.housing?.propertyId||''),
  cash:+s.cash||0,health:+s.health||0,study:!!x?.study,diplomas:x?.diplomas?.length||0,
  biz:safe(()=>typeof ownedEnterprises168==='function'?ownedEnterprises168().length:0)||0,
  partner:P?{id:P.id,name:P.name,married:!!P.married}:null,
  kids:people.filter(p=>kidRoles277.includes(p.role)).map(p=>p.id),
  close:people.filter(p=>(typeof kin27==='function'&&kin27(p))||(p.bond||0)>=50||p.role==='Партнер').map(p=>p.id),
  bonds,pets:(s.pets||[]).filter(p=>p.alive).map(p=>p.id)};
}
// Заголовки, которые итоги уже пересказывают своими словами.
const coveredTitles277=new Set(['Переезд состоялся','Первый рабочий день','Оффер принят','Предложение принято','Новый адрес',
 'Недвижимость куплена','Открыто своё дело','Своё дело закрыто','Своё дело продано','Диплом получен','Учёба началась',
 'Другой ритм','Вы теперь встречаетесь','Семья переехала','Дома появился новый жилец']);
function listRu277(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' и '+a.at(-1);}
// Запись года своими словами: фрагмент без точки, со строчной буквы (кроме имени в начале); без готовой фразы — ничего.
/* 277m: человек, названный в заголовке записи (самое длинное имя), — чтобы род не терялся, когда имя потом сменилось */
function titlePerson277(title){
 let best=null;
 for(const p of s.people||[])if(p?.name&&String(title).includes(p.name)&&(!best||p.name.length>best.name.length))best=p;
 return best;
}
/* 277m: род по личному имени, если человека не нашли (старая запись года без поля x): по спискам имён стран */
function nameGender277(name){
 const g=String(name||'').split(' ')[0];if(!g)return null;
 for(const c of Object.values(typeof countries==='object'?countries:{})){if(c?.names?.[0]?.includes(g))return 'f';if(c?.names?.[1]?.includes(g))return 'm';}
 return null;
}
function phrase277(r){
 for(const [re,f] of yearPhrases277){
  const m=re.exec(r.t);if(!m)continue;
  const p=m[1]?s.people.find(x=>x.name===m[1])||(r.w?s.people.find(x=>x.id===r.w):null):null;
  const gen=p?.gender||r.x||(m[1]?nameGender277(m[1]):null);
  let t=String(f(m,(a,b)=>gen==='f'?b:a)||'').replace(/\.$/,'');
  if(!t)return null;
  if(!(m[1]&&t.startsWith(m[1])))t=t.charAt(0).toLowerCase()+t.slice(1);
  return {text:t,who:p?.id||null,re:String(re)};
 }
 return null;
}
function cap277(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function hash277(x){let h=2166136261;for(const ch of String(x)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h;}
// Тихий год — честная короткая строка; разные варианты по положению и не тот же, что в прошлом году.
const quietLines277={
 baby:['Год, когда вы росли: дом и близкие рядом.','Тихий год у дома: близкие, игрушки, первые слова и шаги.'],
 /* 275.30: 3–6 лет — уже не «первые слова и шаги» */
 little:['Год прошёл между домом, садиком и площадкой.','Тихий год: садик, двор и первые друзья.','Год игр во дворе, сказок перед сном и новых слов.','Год, когда появились первые друзья — в садике и на площадке.'],
 school:['Школьный год без громких событий.','Год прошёл между школой, домом и друзьями.','Обычный школьный год: уроки, перемены, свои люди рядом.'],
 work:['Тихий год: работа, дом, редкие встречи.','Год прошёл ровно — без больших перемен.','Обычный год: будни, работа и свои люди рядом.'],
 search:['Год ушёл на поиски работы — пока без удачи.','Год без работы: дни уходили на поиски и мелкие дела.','Ещё один год без постоянной работы: перебивались как могли.'],
 study:['Год ушёл на учёбу.','Учебный год без громких событий.'],
 old:['Спокойный год на пенсии.','Неторопливый год: дом, прогулки, близкие.','Тихий год: свой ритм, свои люди.']
};
// Деньги словами — по масштабу к расходам; число только когда оно говорит само (здесь — нигде: долг и запас словами).
function money277(a,b,inc,sp){
 if(s.age<16)return '';
 const a0=a?a.cash:null,c1=b.cash,monthly=sp>0?sp/12:0;
 if(c1<0&&(a0==null||a0>=0))return 'Год закончили в минусе — пришлось занять.';
 if(c1<0)return c1<a0*1.2?'Долг растёт.':c1>a0*.8?'Долг понемногу тает.':'';
 if(a0!=null&&a0<0)return 'Долг закрыт.';
 if(a0==null||!(monthly>0))return '';
 const r=(c1-a0)/monthly,reserve=c1/monthly,was=a0/monthly,tier=x=>x>=24?3:x>=12?2:x>=6?1:0;
 // Запас назван, когда перешёл новую ступень (полгода, год, пара лет); дальше — просто «растут».
 if(r>=3&&tier(reserve)>tier(was))return 'Денег стало заметно больше'+['.',' — запаса хватит на полгода жизни.',' — запаса хватит на год жизни.',' — запаса хватит на пару лет жизни.'][tier(reserve)];
 if(r>=3)return 'Накопления растут.';
 if(r>=.5)return 'Удалось немного отложить.';
 if(r<=-3)return 'Год вышел дорогим: накопления заметно убыли.';
 if(r<=-.5)return 'Потратили чуть больше, чем заработали.';
 return '';
}
/* 277m: год переезда — кто переезжал вместе (только именительный: «вы и Нина»), где теперь живёте, что ещё
   сменилось (школа у ребёнка, работа, язык). Работа того же года уходит в эту строку (absorbJob277). */
let absorbJob277=false;
function lcFirst277(x){x=String(x||'');return /^[А-ЯЁ][а-яё]/.test(x)?x.charAt(0).toLowerCase()+x.slice(1):x;}
function moveExtra277(a,b,kid,abroad){
 const who=id=>s.people.find(p=>p.id===id),parts=[];
 let city='';try{city=residenceCity();}catch(e){}
 if(kid){
  if(s.age>=7)parts.push(abroad&&b.country!==s.birthCountry?'Пришлось привыкать к новой школе и новому языку.':'Пришлось привыкать к новой школе.');
  return parts.join(' ');
 }
 const P=b.partner&&a.partner&&a.partner.id===b.partner.id?who(b.partner.id):null;
 const together=P&&P.alive&&(P.cohabit||P.city18===city||!P.city18);
 const kids=b.kids.map(who).filter(p=>p&&p.alive&&p.age<18&&(!p.city18||p.city18===city));
 if(together&&kids.length)parts.push('Переезжали всей семьёй: вы, '+P.name+' и '+(kids.length>1?'дети':kids[0].name)+'.');
 else if(together)parts.push('Переезжали вдвоём: вы и '+P.name+'.');
 else if(kids.length)parts.push('Переезжали вы и '+(kids.length>1?'дети':kids[0].name)+'.');
 const tail=[];
 const H=s.housing||{};
 if(H.propertyId)tail.push('своё жильё');else if(H.mode==='rent')tail.push('съёмное жильё');else if(H.mode==='parents')tail.push('жизнь у родителей');
 if(b.job&&(!a.job||a.job.t!==b.job.t||a.job.e!==b.job.e)){tail.push('новая работа — '+lcFirst277(b.job.t)+(b.job.e?', '+b.job.e:''));absorbJob277=true;}
 if(tail.length)parts.push('На новом месте — '+tail.join(', ')+'.');
 else if(abroad)parts.push(b.country===s.birthCountry?'Вернулись в родную страну — многое пришлось налаживать заново.':'Всё пришлось начинать заново: документы, язык, знакомые.');
 return parts.join(' ');
}
function yearSummary277(oldText){
 const d=director277();year277();
 const recs=d.prev&&d.prev.age===s.age-1?d.prev.list:[];
 const a=d.snap,b=snap277(),g=(p,m,f)=>p?.gender==='f'?f:m,who=id=>s.people.find(p=>p.id===id);
 const money0=window.__money277||null;window.__money277=null;
 const F=[],add=(w,text,kind='',more={})=>{if(text)F.push({w,text,kind,...more});};
 const kid=s.age<18;
 let lost=[],closer=[],far=null;
 if(a){
  // Работа, учёба, своё дело.
  const job=x=>x.t+(x.e?', '+x.e:'');
  if(!a.job&&b.job)add(60,(s.age<27?'вы впервые вышли на работу — ':'вы вышли на новую работу — ')+job(b.job),'job');
  else if(a.job&&!b.job)add(60,s.age>=60?'вы вышли на пенсию':'работа закончилась','job');
  else if(a.job&&b.job&&(a.job.t!==b.job.t||a.job.e!==b.job.e))add(55,'вы сменили работу: теперь — '+job(b.job),'job');
  else if(a.job&&b.job&&a.job.w>0&&b.job.w>a.job.w*1.08)add(22,'на работе прибавили зарплату','job');
  else if(a.job&&b.job&&a.job.w>0&&b.job.w<a.job.w*.92)add(22,'зарплата стала меньше','job');
  if(b.diplomas>a.diplomas)add(50,'получили диплом');else if(!a.study&&b.study&&s.age>=16)add(40,'начали учиться');
  if(b.biz>a.biz)add(60,'открыли своё дело');else if(b.biz<a.biz)add(60,'своё дело закрылось');
  // Дом.
  /* 277m: год переезда — не одна строка: куда, с кем, что изменилось (moveExtra277) */
  if(a.country!==b.country)add(80,(kid?'семья переехала в другую страну — ':'переехали в другую страну — ')+(countries[b.country]?.name||b.country)+', '+b.city,'move',{extra:moveExtra277(a,b,kid,true)});
  else if(a.city&&b.city&&a.city!==b.city)add(65,(kid?'семья переехала в другой город — ':'переехали в другой город — ')+b.city,'move',{extra:moveExtra277(a,b,kid,false)});
  else if(!kid&&a.home!==b.home)add(28,'сменили жильё','move');
  // Люди.
  if(!a.partner&&b.partner)add(70,'в вашей жизни '+g(who(b.partner.id),'появился ','появилась ')+b.partner.name,'love');
  else if(a.partner&&b.partner&&a.partner.id===b.partner.id&&!a.partner.married&&b.partner.married)add(85,'вы и '+b.partner.name+' поженились','love');
  if(a.partner&&(!b.partner||b.partner.id!==a.partner.id)&&who(a.partner.id)?.alive)add(70,'вы и '+a.partner.name+' расстались','love');
  /* 287: двойня, тройня (p.multi287) — одним пунктом: «родилась двойня — Анна и Пётр», без «, а потом» */
  const born287=new Set();
  for(const id of b.kids)if(!a.kids.includes(id)&&!born287.has(id)){const p=who(id);if(!p||p.age>1)continue;
   const set=Array.isArray(p.multi287)?p.multi287.map(who).filter(q=>q&&q.age<=1&&b.kids.includes(q.id)&&!a.kids.includes(q.id)):[];
   if(set.length>1){set.forEach(q=>born287.add(q.id));add(90,(set.length>2?'родилась тройня — ':'родилась двойня — ')+listRu277(set.map(q=>q.name)),'birth');continue;}
   add(90,(p.gender==='f'?'родилась дочь — ':'родился сын — ')+p.name,'birth');}
  lost=a.close.map(who).filter(p=>p&&!p.alive);
  for(const p of lost.slice(0,2)){
   let label='';try{label=typeof kinLabel2757==='function'?String(kinLabel2757(p)||''):'';}catch(e){}
   label=label.charAt(0).toLowerCase()+label.slice(1);
   const heavy=(p.bond||0)>=70||['Мать','Отец','Партнер','Ребенок','Сын','Дочь','Брат','Сестра'].includes(p.role);
   add(heavy?100:45,g(p,'умер ','умерла ')+(label?label+' — ':'')+p.name,heavy?'death':'loss');
  }
  const newPets=b.pets.filter(id=>!a.pets.includes(id)).map(id=>(s.pets||[]).find(p=>p.id===id)).filter(Boolean);
  if(newPets.length)add(30,'дома '+(newPets.length>1?'появились ':newPets[0].sex38==='f'?'появилась ':'появился ')+listRu277(newPets.map(p=>p.name)));
  const partnerId=b.partner?.id;
  closer=Object.keys(b.bonds).filter(id=>a.bonds[id]!=null&&id!==partnerId).map(id=>({p:who(id),d:b.bonds[id]-a.bonds[id]}))
   .filter(x=>x.p&&x.p.alive&&x.p.age>=16&&x.d>=10).sort((x,y)=>y.d-x.d).slice(0,2).map(x=>x.p);
  far=Object.keys(a.bonds).map(id=>({p:who(id),d:(b.bonds[id]??0)-a.bonds[id]})).filter(x=>x.p&&x.p.alive&&x.p.age>=16&&a.bonds[x.p.id]>=40&&x.d<=-12).sort((x,y)=>x.d-y.d)[0];
  /* 277m: «ближе стал» и «отдалился» — после записей года: если человек уже назван, одно упоминание */
  if(b.health-a.health<=-10)add(35,'здоровье заметно сдало');else if(b.health-a.health>=10&&a.health<80)add(18,'здоровье окрепло');
 }
 // Записи года — только те, что можно сказать своими словами; по одной фразе на шаблон и человека.
 const used=new Set(),rw={must:45,answer:32,important:40,ordinary:20};
 for(const r of recs){
  if(coveredTitles277.has(r.t)||r.g==='Утрата')continue;
  if(lost.length&&/^(Имущество после утраты|Наследство)/.test(r.t))continue; // утрата уже названа
  const ph=phrase277(r);
  if(!ph||used.has(ph.re)||ph.who&&used.has(ph.who)||F.some(f=>f.text===ph.text)||ph.who&&lost.some(p=>p.id===ph.who))continue;
  used.add(ph.re);if(ph.who)used.add(ph.who);
  // Позвал погулять, новое знакомство, собеседование — фон, а не главное года.
  add(/зовёт|Новое знакомство|собеседование/.test(ph.re)?16:rw[r.c]??20,ph.text,'rec',{who:ph.who});
 }
 /* 277m: человек из записи года, который стал ближе, — одним упоминанием: «Арая звала погулять — и стала ближе». */
 for(const p of closer.slice()){
  const f=F.find(x=>x.who===p.id&&x.kind==='rec');
  if(f){f.text+=' — и '+g(p,'стал','стала')+' ближе';f.w=Math.max(f.w,15);closer.splice(closer.indexOf(p),1);}
 }
 if(closer.length)add(15,(closer.length>1?'ближе стали ':g(closer[0],'ближе стал ','ближе стала '))+listRu277(closer.map(p=>p.name)),'',{who:closer[0].id});
 if(far&&!F.some(x=>x.who===far.p.id))add(14,far.p.name+' '+g(far.p,'отдалился','отдалилась'),'',{who:far.p.id});
 /* 277m: тёплая деталь встреч года (meet277.js) — одна, с человеком, которого ещё не назвали */
 try{
  if(typeof meetWarm277m==='function'){const ids=new Set(F.map(x=>x.who).filter(Boolean));const w=meetWarm277m(s.age-1,ids);if(w&&!lost.some(p=>p.id===w.who))add(17,w.text,'warm',{who:w.who});}
 }catch(e){}
 if(absorbJob277){const i=F.findIndex(f=>f.kind==='job');if(i>=0)F.splice(i,1);}
 absorbJob277=false;
 F.sort((x,y)=>y.w-x.w);
 const anyF=F.length>0; /* 277.1: F ниже разбирается shift() — год из одной записи («Подвернули ногу.») повторялся слово в слово */
 const out=[],h=hash277(s.name+'|'+s.age);
 const quiet=()=>{
  const kind=s.age<=3?'baby':s.age<7?'little'/* 275.30: прожитый год в 3–6 лет */:kid?'school':s.age>=65&&!s.job?'old':s.job?'work':(typeof path16==='function'&&path16()?.study)?'study':'search';
  const list=quietLines277[kind];let i=h%list.length;
  if(d.quiet277===kind+':'+i)i=(i+1)%list.length;
  d.quiet277=kind+':'+i;
  return list[i];
 };
 if(F.length&&F[0].w<30){
  // Ничего крупного: честная строка о годе и одна-две мелочи.
  out.push(quiet());
  out.push(cap277(listRu277(F.slice(0,2).map(f=>f.text)))+'.');
 }else if(F.length){
  const f1=F.shift();
  /* 277m: события разного веса не через запятую — утрата отдельным предложением, обычное к ней не пристёгивается */
  const heavy=f=>f.kind==='death'||f.kind==='loss';
  let lead=f1.kind==='death'?'Тяжёлый год: '+f1.text:cap277(f1.text);
  if(F[0]&&F[0].w>=50&&!f1.extra&&(heavy(f1)?F[0].kind==='death':!heavy(F[0])&&!F[0].extra)){
   const f2=F.shift(),join=[', а потом ',' — и в тот же год ',', а ещё '][h%3];
   lead+=(f1.kind==='death'&&f2.kind==='death'?', а следом '+f2.text:join+f2.text);
  }
  out.push(lead+'.');
  if(f1.extra)out.push(f1.extra);
  const mid=F.filter(f=>f.w>=25).slice(0,3);
  for(const f of mid.filter(f=>heavy(f)||f.extra)){out.push(cap277(f.text)+'.');if(f.extra)out.push(f.extra);}
  const rest=mid.filter(f=>!heavy(f)&&!f.extra);
  // Пункт с тире («умерла бабушка — Гульназ») в перечне через запятую читается плохо — тогда через точку с запятой.
  /* 277m: фраза из записи года — со своим подлежащим («Работодатель предложил…»): отдельным предложением, не через «и» */
  if(rest.some(f=>f.kind==='rec'))for(const f of rest)out.push(cap277(f.text)+'.');
  else if(rest.length)out.push(cap277(rest.some(f=>f.text.includes(' — '))?rest.map(f=>f.text).join('; '):listRu277(rest.map(f=>f.text)))+'.');
  const low=F.filter(f=>f.w<25).slice(0,2);
  if(low.length)out.push(cap277(low.map(f=>f.text).join('; '))+'.');
 }else out.push(quiet());
 const m=money277(a,b,money0?.income||0,money0?.spent||0);
 if(m&&m!==d.money277)out.push(m);
 d.money277=m;
 d.snap=b;
 let text=out.join(' ');
 // Слово в слово как в прошлом году — так не пишем: начинаем с честной строки о годе.
 if(text===d.text277&&anyF)text=quiet()+' '+text;
 d.text277=text;
 return text;
}
rollYear=function(...args){
 if(s?.clock)window.__money277={income:+s.clock.income||0,spent:+s.clock.spent||0};
 time277++;
 try{return director277Base.rollYear.apply(this,args);}finally{time277--;window.__money277=null;}
};
{
 const base=advanceMonth;
 advanceMonth=function(...args){time277++;try{return base.apply(this,args);}finally{time277--;}};
}
// Первый снимок года — с первого месяца (и в старой жизни после обновления).
{
 const base=autonomousMonth;
 autonomousMonth=function(...args){
  if(s&&!s.dead){const d=director277();if(!d.snap)d.snap=snap277();}
  return base.apply(this,args);
 };
}

// ---------- Контекст источника: запись внутри этих функций получает их класс ----------
// В конце файла: оборачиваются и заменённые выше lifeNote105 и petHomeEpisodes81.
for(const name of recordContext277){
 const fn=window[name];
 if(typeof fn!=='function')continue;
 window[name]=function(...args){ctx277.push(name);try{return fn.apply(this,args);}finally{ctx277.pop();}};
}
