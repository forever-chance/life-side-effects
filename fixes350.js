'use strict';
// 350 «Фон жизни» (числа и тексты — fixes350-data.js). Замер одинаковости 12.12: половина «Истории» — одинаковый фон.
//  1. Городские зарисовки (generalNotes277, life-notes105 → director277): у жизни свой набор cfg350.notes.n из 28 — по
//     зерну жизни (h2752), каждая — один раз за жизнь (s.bg350.n). Местная заметка страны — как была (раз в 5 лет, 275.30).
//  2. Мелочи близких (moments59): тема — по увлечению, чертам 277.2 (topicTraits350), желанию (topicWants350), иначе по
//     зерну без «дома»; карточки «дома» — только домоседам. Одна карточка — не больше cfg350.moments.perLife за жизнь.
//  3. Переезды родни (autonomy55, план 'home'): с возрастом переезжают реже (moves.allow — доля планов, которые правда
//     переезжают; остальные — «Переезд отложен», рутина), около половины — назад, туда, где человек уже жил
//     (p.lastMove.from); запись «Переезд · Имя» — только о близких (close350) или с близостью от moves.bond.
//  4. «Животное на улице» (street79): не раньше 30–36 месяцев после прошлого окна, шанс месяца × street.mul.
//  5. События семьи 340: записи и новости (told340) — только о самых близких (close350: родители, дети, братья и
//     сёстры, бабушки и дедушки, внуки, партнёр и его родители, друзья от близости fam.friend).
//  6. Рождение внука — всегда обязательная запись (у сына и у дочери): «Родился внук · Имя» (familyMust277).
//  7. «Теперь пара» (347) и «Новая пара» (feed2722) у людей круга — только близкие и не больше pairs.year за 12 месяцев;
//     ссоры 275.86 в паре, где живёте вместе или в браке: при напряжении ниже «высокого» — не чаще quarrel.gap месяцев,
//     при высоком — не чаще quarrel.gapHi.
//  8. Вехи детства (8 из 11): первая фраза — по достатку семьи, числу детей и стране (T350.ms, выбор h2752).
// Состояние s.bg350 {v, n — показанные зарисовки, mc — счёт карточек 59, gk — записанные внуки, gt — последний
// внук {t, pid, r}, pr — тики записей о парах}; заводит месяц (и запись). Продолжение 274 его снимает.
// Под navigator.webdriver без window.__bg350On всё выключено. Отрисовка не пишет, случайные числа игры не тратятся.
const B350={};
for(const k of ['lifeNote105','momentCandidates59','finishAdultPlan55','kinChange277','petFamilyMonth79','told340',
 'birthKin27','pair347','quarrelMonth86','queueMilestone166','log','transformLife274'])
 B350[k]=typeof window[k]==='function'?window[k]:null;
const C350=cfg350;

function wd350(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on350(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 return !wd350()||!!window.__bg350On;
}
function h350(k){return typeof h2752==='function'?h2752('350|'+k):.5;}
function t350(){return s?.clock?.ticks??0;}
function st350(){const z=s.bg350??={v:1};z.n??=[];z.mc??={};z.gk??={};z.pr??=[];return z;}
function fin350(x,d=0){return Number.isFinite(x)?x:d;}

// Самые близкие: кровная родня не дальше двух шагов (родители, дети, братья и сёстры, бабушки и дедушки, внуки),
// нынешний партнёр, его родители, друзья от близости fam.friend.
/* 375: dead — близость к умершему (прощание 340): без условия «жив»; умерший партнёр — по роли и древу (currentPartner его не вернёт) */
function close350(p,dead=false){
 if(!p||p.id==='player'||p.alive===false&&!dead)return false;
 try{const P=typeof currentPartner==='function'?currentPartner():null;if(P&&P.id===p.id)return true;}catch(e){}
 if(dead&&p.alive===false&&(p.role==='Партнер'||p.married&&p.role!=='Бывший партнер'))return true;
 let r=null;try{r=typeof kinRelation2757==='function'?kinRelation2757(p):null;}catch(e){r=null;}
 if(r){
  if(r.kind==='blood')return r.u+r.d<=2;
  if(r.kind==='partner')return r.status!=='former';
  if(/^(Свекровь|Свёкор|Свекор|Тёща|Теща|Тесть)$/.test(String(r.label||'')))return true;
 }else if(['Мать','Отец','Брат','Сестра','Ребенок','Сын','Дочь','Бабушка','Дедушка','Внук','Внучка','Партнер'].includes(p.role))return true;
 return p.role==='Друг'&&fin350(p.bond)>=C350.fam.friend;
}
function byName350(name){return (s.people||[]).find(p=>p.alive!==false&&p.name===name)||null;}

// ======================= 1. Городские зарисовки =======================
function noteSet350(){
 if(typeof generalNotes277==='undefined')return [];
 const all=generalNotes277.map(n=>n[0]);
 return all.map(t=>[h350('note|'+t),t]).sort((a,b)=>a[0]-b[0]).slice(0,C350.notes.n).map(r=>r[1]);
}
if(B350.lifeNote105&&typeof generalNotes277!=='undefined'){
 lifeNote105=function(...a){
  if(!on350())return B350.lifeNote105.apply(this,a);
  const z=st350(),set=noteSet350(),keep=generalNotes277.slice();
  const allowed=keep.filter(n=>set.includes(n[0])&&!z.n.includes(n[0]));
  const head=s.log?.[0];
  generalNotes277.length=0;generalNotes277.push(...allowed);
  try{return B350.lifeNote105.apply(this,a);}
  finally{
   generalNotes277.length=0;generalNotes277.push(...keep);
   const e=s.log?.[0];
   if(e&&e!==head&&set.includes(String(e.title))&&!z.n.includes(String(e.title)))z.n.push(String(e.title));
  }
 };
}

// ======================= 2. Мелочи близких =======================
function topic350(p){
 const interest=p.agency55?.interests?.[0];
 const byInt={cooking:'cooking',photo:'art',music:'art',reading:'books',writing:'books',sport:'outdoors',hiking:'outdoors',craft:'making'};
 if(byInt[interest])return byInt[interest];
 for(const id of (p.character43?.ids||[]))if(topicTraits350[id])return topicTraits350[id];
 if(topicWants350[p.want])return topicWants350[p.want];
 const list=['plants','cooking','making','books','art','outdoors'];
 return list[Math.floor(h350('topic|'+p.id)*list.length)%list.length];
}
if(B350.momentCandidates59&&typeof everydayNews59!=='undefined'){
 momentCandidates59=function(...a){
  const rows=B350.momentCandidates59.apply(this,a);
  if(!on350()||!Array.isArray(rows))return rows;
  const z=st350(),out=rows.filter(r=>r.kind!=='news');
  for(const p of (s.people||[]).filter(p=>typeof momentClose59==='function'&&momentClose59(p))){
   const topic=topic350(p);
   for(const card of everydayNews59){
    if(card[1]!==topic||fin350(z.mc[card[0]])>=C350.moments.perLife)continue;
    if(typeof momentAvailable59==='function'&&!momentAvailable59(card,p.id))continue;
    out.push({actor:p.id,card,kind:'news'});
   }
  }
  return out;
 };
}
// Счёт карточек: после записи «Новости близких» (smallMoment59 ставит moment59 на запись).
if(typeof smallMoment59==='function'){
 const base350=smallMoment59;
 smallMoment59=function(actor,card,kind,...rest){
  const q=base350.call(this,actor,card,kind,...rest);
  try{if(q&&kind==='news'&&on350()&&Array.isArray(card)){const z=st350();z.mc[card[0]]=fin350(z.mc[card[0]])+1;}}catch(e){}
  return q;
 };
}

// ======================= 3. Переезды родни =======================
function moveAllow350(age){
 for(const [to,p] of C350.moves.allow)if(fin350(age)<to)return p;
 return C350.moves.allow[C350.moves.allow.length-1][1];
}
if(B350.finishAdultPlan55){
 finishAdultPlan55=function(p,...rest){
  const plan=p?.agency55?.plan;
  if(!on350()||!plan||plan.kind!=='home'||plan.status!=='active'||p.npcMove)return B350.finishAdultPlan55.call(this,p,...rest);
  let P=null;try{P=currentPartner();}catch(e){}
  if(P&&P.id===p.id||s.housing?.occupant===p.id||p.cohabit)return B350.finishAdultPlan55.call(this,p,...rest);
  const cc=p.country,list=typeof cities!=='undefined'?cities[cc]:null,cur=p.city18||list?.[0];
  // С возрастом переезжают реже: остальные планы кончаются «Переезд отложен» (рутина).
  if(h350('mv|'+plan.id)>=moveAllow350(p.age)){
   const had=Object.hasOwn(p,'npcMove'),was=p.npcMove;
   p.npcMove=true;const h0=p.agency55.history?.length??0;
   try{return B350.finishAdultPlan55.call(this,p,...rest);}
   finally{
    if(had)p.npcMove=was;else delete p.npcMove;
    // В биографии — не «не хватает средств», а решение остаться.
    const H=p.agency55?.history||[];
    for(let i=h0;i<H.length;i++)if(/^Переезд отложен/.test(String(H[i]?.text)))H[i].text=T350.stay;
   }
  }
  // Назад, туда, где уже жил.
  const back=p.lastMove?.from;
  if(Array.isArray(list)&&back&&back!==cur&&list.includes(back)&&h350('back|'+plan.id)<C350.moves.back){
   cities[cc]=[cur,back];
   try{return B350.finishAdultPlan55.call(this,p,...rest);}
   finally{cities[cc]=list;}
  }
  return B350.finishAdultPlan55.call(this,p,...rest);
 };
}

// ======================= 3, 7. Записи о переменах у родни и людей круга =======================
let in347_350=0;
function pairOk350(){
 const z=st350(),T=t350();
 z.pr=z.pr.filter(t=>T-t<12);
 return z.pr.length<C350.pairs.year;
}
if(B350.kinChange277){
 kinChange277=function(title,text,tag,...rest){
  const r=B350.kinChange277.call(this,title,text,tag,...rest);
  if(!r||!on350())return r;
  try{
   const m=/^(.+): (своя жизнь|новости)$/.exec(String(title));
   const p=m?byName350(m[1]):null;
   if(r==='Переезд'){if(!p||!(close350(p)||fin350(p.bond)>=C350.moves.bond))return false;}
   if(r==='Новая пара'||r==='Одна семья'){
    // Пара из круга 347 — одна запись «Теперь пара» (pair347), без второй «Новая пара».
    if(!p||in347_350||!close350(p)||!pairOk350())return false;
    st350().pr.push(t350());
   }
  }catch(e){}
  return r;
 };
}
if(B350.pair347){
 pair347=function(p,q,...rest){
  if(!on350()||typeof st347!=='function')return B350.pair347.call(this,p,q,...rest);
  const z=st347(),was=z.pairT,T=typeof t347==='function'?t347():t350();
  const ok=(close350(p)||close350(q))&&pairOk350();
  if(!ok)z.pairT=T;
  in347_350++;
  try{return B350.pair347.call(this,p,q,...rest);}
  finally{
   in347_350--;
   if(!ok)z.pairT=was;
   else if(z.pairT===T&&was!==T)st350().pr.push(t350());
  }
 };
}
if(B350.quarrelMonth86){
 quarrelMonth86=function(...a){
  if(!on350())return B350.quarrelMonth86.apply(this,a);
  try{
   const P=typeof partner86==='function'?partner86():null;
   if(P&&(P.married||P.cohabit)&&typeof q86r==='function'){
    const x=q86r(P),hi=typeof C86!=='undefined'?C86.quarrel.hi:55;
    if(x&&x.qt!=null&&t350()-x.qt<(fin350(P.inner?.strain)<hi?C350.quarrel.gap:C350.quarrel.gapHi))return;
   }
  }catch(e){}
  return B350.quarrelMonth86.apply(this,a);
 };
}

// ======================= 4. Животное на улице =======================
if(B350.petFamilyMonth79&&typeof streetAnimals79!=='undefined'){
 petFamilyMonth79=function(...a){
  const cc=s?.country;
  if(!on350()||!cc||!Object.hasOwn(streetAnimals79,cc))return B350.petFamilyMonth79.apply(this,a);
  const rate=streetAnimals79[cc],z=s.petFamily79,last=fin350(z?.lastFind,-999);
  const gap=C350.street.gap[0]+Math.floor(h350('st|'+last)*(C350.street.gap[1]-C350.street.gap[0]+1));
  streetAnimals79[cc]=t350()-last<gap?0:rate*C350.street.mul;
  try{return B350.petFamilyMonth79.apply(this,a);}
  finally{streetAnimals79[cc]=rate;}
 };
}

// ======================= 5. События семьи 340 =======================
if(B350.told340){
 told340=function(z,e,...rest){
  if(on350()){
   const D=e&&typeof pers340==='function'?pers340(e.who):null;
   if(!D||!close350(D,true))return; /* 375: умерший — тоже (иначе «Как прошло прощание» не писалось вовсе) */
  }
  return B350.told340.call(this,z,e,...rest);
 };
}

// ======================= 6. Рождение внука =======================
function heroChild350(id){
 const p=(s.people||[]).find(x=>x.id===id);
 if(!p)return null;
 if((p.bio27?.parents||[]).includes('player'))return p;
 return ['Сын','Дочь','Ребенок'].includes(p.role)?p:null;
}
function grandCount350(){
 return (s.people||[]).filter(p=>p.alive!==false&&(p.bio27?.parents||[]).some(id=>heroChild350(id))).length;
}
function grandRec350(p,adopt){
 const z=st350(),T=t350();
 if(z.gk[p.id])return;
 const P=(p.bio27?.parents||p.birth49?.parents||[]).map(heroChild350).find(Boolean)||heroChild350(p.parentId);
 if(!P)return;
 z.gk[p.id]=T;
 const G=T350.gk,g=P.gender==='f'?'f':'m',X=grandCount350();
 // Двойня у того же ребёнка в тот же месяц — одна запись.
 /* 275.99: в сохранении — заголовок записи (z.gt.h), а не сама запись: объект в s жил второй копией в сохранении */
 const gr=z.gt&&z.gt.t===T&&z.gt.pid===P.id?(z.gt.h?(s.log||[]).slice(0,40).find(e=>e&&e.title===z.gt.h):(z.gt.r&&s.log.includes(z.gt.r)?z.gt.r:null)):null;
 if(gr){
  const r=gr,first=String(r.title).split(' · ').slice(1).join(' · ');
  r.title=G.title.two+first+G.and+p.name;
  if(!String(r.text).includes(G.twins))r.text=String(r.text)+' '+G.twins;
  z.gt={t:T,pid:P.id,h:r.title};
  return;
 }
 const title=(adopt?G.title['a'+(p.gender==='f'?'f':'m')]:G.title[p.gender==='f'?'f':'m'])+p.name;
 const tpl=adopt?G.adopt[g]:X<=1?G.first[g]:G.next[g];
 const text=tpl.replace('{P}',P.name).replace('{G}',G.grand[s.gender==='f'?'f':'m']).replace('{X}',String(X));
 const head=s.log?.[0];
 log(title,text,'Семья');
 const r=s.log?.[0];
 z.gt={t:T,pid:P.id,h:r&&r!==head?String(r.title):null};
}
if(B350.birthKin27){
 birthKin27=function(u,adopt=false,...rest){
  const p=B350.birthKin27.call(this,u,adopt,...rest);
  try{if(p&&on350()&&s.age>=18&&!s.dead)grandRec350(p,!!(adopt||p.adopted49));}catch(e){console.error(e);}
  return p;
 };
}

// ======================= 8. Вехи детства =======================
function msGroup350(title){
 const M=T350.ms[title];if(!M)return null;
 const sib=(s.people||[]).filter(p=>p.alive!==false&&['Брат','Сестра'].includes(p.role)),sibs=sib.length;
 const older=sib.some(p=>fin350(p.age)>fin350(s.age)); /* 275.99: тексты «большой семьи» — о старших: без старшего брата или сестры — обычная группа */
 const bg=s.background==='low'?'low':s.background==='high'?'high':'mid';
 const g=sibs>=2&&older&&M.big&&h350('msb|'+title)<.5?'big':bg;
 const list=M[g]||M.mid;
 let line=list[Math.floor(h350('ms|'+title)*list.length)%list.length];
 if(M.cc&&M.cc[s.country]&&h350('mscc|'+title)<.5)line+=' '+M.cc[s.country];
 return line;
}
if(B350.queueMilestone166){
 queueMilestone166=function(age,title,body,...rest){
  if(on350()&&T350.ms[title]&&!T350.ms[title].own){
   const line=msGroup350(title);
   if(line){
    let rest0=String(body||'');
    if(T350.ms[title].cut){const i=rest0.indexOf('. ');rest0=i>=0?rest0.slice(i+2):'';}
    body=line+(rest0?' '+rest0:'');
   }
  }
  return B350.queueMilestone166.call(this,age,title,body,...rest);
 };
}
// Две вехи game.js («Собственное «нет»», «Первый школьный год») пишутся прямо в nextYear — меняется только текст.
if(B350.log){
 log=function(title,text,...rest){
  if(typeof title==='string'&&T350.ms[title]?.own&&on350()&&!s.dead&&s.age<8){
   const line=msGroup350(title);
   if(line)text=line;
  }
  return B350.log.call(this,title,text,...rest);
 };
}

// ======================= Продолжение 274 =======================
if(B350.transformLife274){
 transformLife274=function(F,O,...rest){
  const out=B350.transformLife274.call(this,F,O,...rest);
  try{if(F&&F!==O&&typeof F==='object')delete F.bg350;}catch(e){}
  return out;
 };
}
