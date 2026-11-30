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
function mustFree277(title,tag){return ctx277.includes('notice61')||['Утрата','Конец'].includes(String(tag))||['Последняя запись','У этой истории появилось имя'].includes(String(title));}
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
 let keyTitle=title;
 const kc=cls==='routine'&&kinChange277(String(title),String(text??''),String(tag??''));
 if(kc){cls='ordinary';keyTitle=kc+' · '+String(title).replace(/: (своя жизнь|новости)$/,'');}
 // E0034 (feed2722): заметный прирост в занятии — запись; без прироста feed2722 сам уводит её в рутину.
 if(String(title)==='Неожиданный личный прогресс'&&window.__progress2722)cls='ordinary';
 if(String(title)==='Итоги прожитого года'&&String(tag)==='Годовая сводка'){
  try{text=yearSummary277(text);}catch(e){window.__err277=String(e&&e.stack||e);}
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
 if(s.log[0]&&s.log[0]!==head&&cls!=='summary'){
  const d=director277(),y=year277(),t=tick277(),k=titleKey277(keyTitle,text);
  window.__key277=k; // для стенда событий
  d.last[k]=t;(d.rep[k]??=[]).push(t);if(d.rep[k].length>6)d.rep[k].splice(0,d.rep[k].length-6);
  if(cls==='sketch'){y.sk++;d.sk.push(t);if(d.sk.length>4)d.sk.splice(0,d.sk.length-4);}
  else{y.n++;if(y.list.length<24)y.list.push({t:String(s.log[0].title),c:cls,g:String(tag??''),k:t});}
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
  const choices=scenes.filter(([id])=>t-(p.episode81?.[id]??-30)>=24);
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
   if(close277(p)){const [text,title]=declineTexts277[source](q,p);log(title,text,'Общение');}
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
function phrase277(r){
 for(const [re,f] of yearPhrases277){
  const m=re.exec(r.t);if(!m)continue;
  const p=m[1]?s.people.find(x=>x.name===m[1]):null;
  return {text:f(m,(a,b)=>p?.gender==='f'?b:a),who:p?.id||null};
 }
 return null;
}
function yearSummary277(oldText){
 const d=director277();year277();
 const recs=d.prev&&d.prev.age===s.age-1?d.prev.list:[];
 const a=d.snap,b=snap277(),g=(p,m,f)=>p?.gender==='f'?f:m,who=id=>s.people.find(p=>p.id===id);
 const money0=window.__money277||null;window.__money277=null;
 const lead=[],main=[],out=[];
 // Главное: записи года по приоритету — своими словами, остальное заголовком.
 const top=recs.filter(r=>!coveredTitles277.has(r.t)&&r.g!=='Утрата').map((r,i)=>({...r,i,rank:classRank277[r.c]||0}))
  .sort((x,y)=>y.rank-x.rank||x.i-y.i);
 const said=new Set(),quoted=[];
 for(const r of top){
  if(main.length+(quoted.length?1:0)>=3)break;
  const ph=phrase277(r);
  if(ph){if(ph.text&&!said.has(ph.text)&&!(ph.who&&said.has(ph.who))){said.add(ph.text);if(ph.who)said.add(ph.who);main.push(ph.text);}}
  else if(r.rank>=classRank277.important&&quoted.length<2)quoted.push('«'+r.t+'»');
 }
 if(quoted.length)main.push((main.length?'Ещё из этого года — ':'Из этого года запомнится ')+listRu277(quoted)+'.');
 if(a){
  const kid=s.age<18;
  // Работа, учёба, своё дело.
  if(!a.job&&b.job){out.push('Новая работа — '+b.job.t+(b.job.e?', '+b.job.e:'')+'.');if(s.age<27)lead.push('Год первой работы.');}
  else if(a.job&&!b.job)out.push(s.age>=60?'Вы вышли на пенсию.':'Работа закончилась — сейчас вы без неё.');
  else if(a.job&&b.job&&(a.job.t!==b.job.t||a.job.e!==b.job.e))out.push('Сменили работу: теперь — '+b.job.t+(b.job.e?', '+b.job.e:'')+'.');
  else if(a.job&&b.job&&a.job.w>0&&b.job.w>a.job.w*1.08)out.push('На работе прибавили зарплату.');
  else if(a.job&&b.job&&a.job.w>0&&b.job.w<a.job.w*.92)out.push('Зарплата стала меньше.');
  if(b.diplomas>a.diplomas)out.push('Получили диплом.');
  else if(!a.study&&b.study&&s.age>=16)out.push('Начали учиться.');
  if(b.biz>a.biz)out.push('Открыли своё дело.');else if(b.biz<a.biz)out.push('Своё дело закрылось.');
  // Дом.
  if(a.country!==b.country){out.push((kid?'Вы с семьёй переехали в другую страну: ':'Переехали в другую страну: ')+(countries[b.country]?.name||b.country)+', '+b.city+'.');lead.push('Год переезда.');}
  else if(a.city&&b.city&&a.city!==b.city)out.push((kid?'Вы с семьёй переехали: ':'Переехали: ')+a.city+' → '+b.city+'.');
  else if(!kid&&a.home!==b.home)out.push('Сменили жильё.');
  // Люди: партнёр, дети, утраты.
  if(!a.partner&&b.partner){const p=who(b.partner.id);out.push('В вашей жизни '+g(p,'появился','появилась')+' '+b.partner.name+'.');}
  else if(a.partner&&b.partner&&a.partner.id===b.partner.id&&!a.partner.married&&b.partner.married){out.push('Вы и '+b.partner.name+' поженились.');lead.push('Год свадьбы.');}
  if(a.partner&&(!b.partner||b.partner.id!==a.partner.id)&&who(a.partner.id)?.alive)out.push('Вы и '+a.partner.name+' расстались.');
  for(const id of b.kids)if(!a.kids.includes(id)){const p=who(id);if(p&&p.age<=1){out.push((p.gender==='f'?'Родилась дочь — ':'Родился сын — ')+p.name+'.');lead.push('Год, когда семья стала больше.');}}
  const lost=a.close.map(who).filter(p=>p&&!p.alive);
  for(const p of lost.slice(0,3)){
   let label='';try{label=typeof kinLabel2757==='function'?String(kinLabel2757(p)||''):'';}catch(e){}
   if(label)label=label.charAt(0).toLowerCase()+label.slice(1);
   out.push(g(p,'Умер ','Умерла ')+(label?label+' — ':'')+p.name+'.');
  }
  if(lost.some(p=>(p.bond||0)>=50||['Мать','Отец','Партнер','Ребенок','Сын','Дочь','Брат','Сестра'].includes(p.role)))lead.unshift('Тяжёлый год.');
  const newPets=b.pets.filter(id=>!a.pets.includes(id)).map(id=>(s.pets||[]).find(p=>p.id===id)).filter(Boolean);
  if(newPets.length)out.push('Дома '+(newPets.length>1?'появились ':newPets[0].sex38==='f'?'появилась ':'появился ')+listRu277(newPets.map(p=>p.name))+'.');
  // С кем: кто стал ближе и кто отдалился.
  const partnerId=b.partner?.id;
  const closer=Object.keys(b.bonds).filter(id=>a.bonds[id]!=null&&id!==partnerId).map(id=>({p:who(id),d:b.bonds[id]-a.bonds[id]}))
   .filter(x=>x.p&&x.p.alive&&x.p.age>=16&&x.d>=10).sort((x,y)=>y.d-x.d).slice(0,2).map(x=>x.p);
  if(closer.length)out.push((closer.length>1?'Ближе стали ':g(closer[0],'Ближе стал ','Ближе стала '))+listRu277(closer.map(p=>p.name))+'.');
  const far=Object.keys(a.bonds).map(id=>({p:who(id),d:(b.bonds[id]??0)-a.bonds[id]})).filter(x=>x.p&&x.p.alive&&x.p.age>=16&&a.bonds[x.p.id]>=40&&x.d<=-12).sort((x,y)=>x.d-y.d)[0];
  if(far)out.push(far.p.name+' '+g(far.p,'отдалился','отдалилась')+'.');
  // Здоровье.
  if(b.health-a.health<=-10)out.push('Здоровье заметно сдало.');
  else if(b.health-a.health>=10&&a.health<80)out.push('Здоровье окрепло.');
 }
 if(!main.length&&!out.length)lead.push(s.age<7?'Спокойный год: дом и близкие рядом.':s.age<18?'Спокойный год: дом, школа, знакомые лица.':'Спокойный год без больших перемен.');
 // Деньги — одной фразой; число — только остаток (или долг).
 const inc=money0?.income||0,sp=money0?.spent||0,parts=[];
 if(s.age>=16||inc>0){
  const flow=inc>0||sp>0?(inc>sp*1.1?'Заработали больше, чем потратили':sp>inc*1.1?'Потратили больше, чем заработали':'Доходы и расходы примерно сошлись'):'';
  if(s.cash<0)parts.push((flow?flow+'; год закончился в долгах — ':'Год закончился в долгах — ')+money(-s.cash)+'.');
  else if(s.cash<1)parts.push(flow?flow+'; денег к концу года не осталось.':'Своих денег к концу года нет.');
  else parts.push((flow?flow+'; на счёте к концу года — ':'На счёте к концу года — ')+money(s.cash)+'.');
 }
 d.snap=b;
 return [...new Set(lead)].slice(0,1).concat(main,out,parts).join(' ');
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
