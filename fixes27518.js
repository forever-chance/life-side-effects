'use strict';
// Сборка 275.18 «Что за переезд». «Важное» (changes68.js) на любую смену жилья писало «Изменилось место жительства · Город · Страна»:
// четыре карточки подряд выглядели одинаково, и не было видно, что это — съехали от мамы, потеряли адрес, пожили у брата или купили
// квартиру. Теперь снимок жилья (`hs`) хранит вид жилья, район, кто живёт вместе или у кого вы живёте, и карточка говорит, что
// произошло и что стало: «Город, район · съёмная квартира → своя квартира».
// Откуда дубли: (1) честные, но одинаково названные смены — «потеряли адрес» → «пожили у брата» → «снова без адреса» за год давали
// три карточки с одной подписью; (2) пустая смена: объявление аренды, снятое ensureHome (housing41.js), когда район или город
// объявления разошёлся с адресом, меняло ключ жилья `home` (в нём id объявления) без переезда — и карточка появлялась. Теперь
// пропажа объявления при тех же городе, районе, виде жилья и жильцах переездом не считается, а подряд идущая карточка с тем же
// текстом в тот же год не добавляется (и не ставит игру на паузу).
// Старые записи без новых полей показываются как раньше; одинаковые старые (тот же текст и год) в окне сводятся в одну.
// Только текст и записи «Важного»: деньги, время, очередь окон и случайные числа игры не трогаются.
const changesBase27518={lifeSnapshot68,observeChanges68,changesMenu68};

function areaName27518(a){return a&&typeof districts!=='undefined'&&districts[a]?String(districts[a].name).toLowerCase():'';}
function countryName27518(c){return (typeof countries!=='undefined'&&countries[c]?.name)||c||'';}

// Кого называть: родительный падеж роли («у мамы — Имя»); имя не склоняется.
function genitive27518(p){
 if(!p)return '';
 try{
  if(['Мать','Отец'].includes(p.role))return roleGenitive268(p);
  const l=typeof kinLabel2757==='function'?kinLabel2757(p):'';
  const g=l&&typeof kinGenitive2757==='function'?kinGenitive2757(l):'';
  return g||roleGenitive268(p);
 }catch(e){try{return roleGenitive268(p);}catch(e2){return '';}}
}
function whoInfo27518(p){
 if(!p)return null;
 return {id:p.id,name:p.name,gen:genitive27518(p),f:p.gender==='f'?1:0,partner:p.role==='Партнер'||p.role==='Партнёр'?1:0};
}
const hostLike27518=t=>t==='parents'||t==='host'||t==='temp';

// Снимок жилья в момент проверки: вид владения, вид жилья, район, кто рядом.
function homeInfo27518(){
 const h=s.housing||{},lst=h.listing41||null,prop=h.mode==='own'?(s.properties||[]).find(p=>p.id===h.propertyId):null;
 const occ=h.occupant?(s.people||[]).find(p=>p.id===h.occupant):null;
 let t=h.mode==='own'?'own':h.mode==='rent'?(lst?.dorm68?'dorm':'rent'):h.mode==='parents'?'parents':h.mode==='host'?'host':h.mode==='unstable42'?'none':(h.mode||'rent');
 if(t==='host'){
  let temp=false;
  try{const q=typeof activeStay42==='function'?activeStay42():null;temp=!!q&&q.personId===h.occupant;}catch(e){}
  if(temp)t='temp';
 }
 return {t,country:s.country,city:residenceCity(),area:h.area||null,kind:prop?.kind||lst?.kind||h.display59?.listing?.kind||(h.room40?'room':null),
  prop:h.propertyId||null,lst:lst?.id||null,who:whoInfo27518(occ)};
}
lifeSnapshot68=function(){
 const z=changesBase27518.lifeSnapshot68.apply(this,arguments);
 try{z.hs=homeInfo27518();}catch(e){console.error(e);}
 return z;
};

// Старый снимок (до 275.18) без hs: то, что известно из ключа home «режим|жилец|объект|объявление».
function legacyInfo27518(o){
 const [mode='',occ='',prop='',lst='']=String(o.home||'').split('|');
 const p=occ?(s.people||[]).find(x=>x.id===occ):null;
 const t=mode==='own'?'own':mode==='parents'?'parents':mode==='host'?'host':mode==='unstable42'?'none':'rent';
 return {t,country:o.country,city:o.city,area:null,kind:null,prop:prop||null,lst:lst||null,who:whoInfo27518(p),legacy:true};
}

function label27518(x){
 const k=x.kind;
 if(x.t==='own')return {flat:'своя квартира',house:'свой дом',room:'своя комната'}[k]||'своё жильё';
 if(x.t==='rent')return {flat:'съёмная квартира',house:'съёмный дом',room:'съёмная комната'}[k]||'съёмное жильё';
 if(x.t==='dorm')return 'общежитие';
 if(x.t==='parents')return x.who?'у '+x.who.gen+' — '+x.who.name:'у родителей';
 if(x.t==='host')return x.who?'у '+x.who.gen+' — '+x.who.name:'у близких';
 if(x.t==='temp')return x.who?'временно у '+x.who.gen+' — '+x.who.name:'временное жильё';
 if(x.t==='none')return 'без адреса';
 return 'жильё';
}
const shownArea27518=x=>['own','rent','dorm'].includes(x.t)?areaName27518(x.area):'';

// Что произошло между двумя снимками. null — переезда не было (снимок изменился сам по себе).
function classify27518(o,n){
 const abroad=o.country!==n.country,city=!abroad&&o.city!==n.city,ot=o.t,nt=n.t;
 const lstNew=!!n.lst&&n.lst!==o.lst;
 const sameDwell=!abroad&&!city&&ot===nt&&(o.prop||null)===(n.prop||null)&&(!hostLike27518(nt)||(o.who?.id||null)===(n.who?.id||null))
  &&(!o.area||!n.area||o.area===n.area||!shownArea27518(n))&&!lstNew;
 const mateO=hostLike27518(ot)?null:o.who,mateN=hostLike27518(nt)?null:n.who;
 const gain=!!mateN&&(!mateO||mateO.id!==mateN.id),loss=!!mateO&&(!mateN||mateN.id!==mateO.id);
 if(sameDwell&&!gain&&!loss)return null;
 const alive=w=>!!w&&!!(s.people||[]).find(p=>p.id===w.id&&p.alive);
 const person=w=>w&&(s.people||[]).find(p=>p.id===w.id);
 let key,title;
 const withPartner=gain&&mateN.partner;
 if(abroad){key='abroad';title='Переезд в другую страну';}
 else if(city){key='city';title='Переезд в другой город';}
 else if(sameDwell){
  if(gain){key='together';title=mateN.partner?'Съехались с '+(mateN.f?'партнёршей':'партнёром'):'Теперь живёте вместе';}
  else{
   const p=person(mateO);
   if(p&&!p.alive){key='alone';title='Остались жить одни';}
   else if(p&&p.role==='Бывший партнер'){key='apart-breakup';title='Разъехались после расставания';}
   else{key='apart';title='Разъехались';}
  }
 }
 else if(nt==='none'){
  if(ot==='temp'){key='temp-end';title='Закончилось временное жильё';}
  else if(hostLike27518(ot)&&o.who&&!alive(o.who)){key='host-end';title='Закончилось жильё у '+o.who.gen;}
  else{key='lost';title='Остались без жилья';}
 }
 else if(nt==='temp'){key='temp';title='Временное жильё у '+(n.who?n.who.gen:'близких');}
 else if(nt==='parents'||nt==='host'){key='host';title='Теперь живёте у '+(n.who?n.who.gen:nt==='parents'?'родителей':'близких');}
 else if(hostLike27518(ot)){
  if(ot==='temp'){key='temp-end';title='Закончилось временное жильё';}
  else if(o.who&&!alive(o.who)){key='host-end';title='Закончилось жильё у '+o.who.gen;}
  else{key='leave';title='Съехали от '+(o.who?o.who.gen:ot==='parents'?'родителей':'близких');}
 }
 else if(nt==='dorm'){key='dorm';title='Переезд в общежитие';}
 else if(ot==='dorm'){key='dorm-end';title='Съехали из общежития';}
 else if(ot==='none'){key='found';title='Нашли жильё';}
 else if(nt==='own'&&ot!=='own'){key='own';title='Переезд в своё жильё';}
 else if(nt==='rent'&&ot==='own'){key='rent';title='Переезд в съёмное жильё';}
 else if(nt==='own'){key='own2';title='Переезд в другое своё жильё';}
 else{
  const areaDiff=o.area&&n.area&&o.area!==n.area;
  if(areaDiff){key='area';title='Переезд в другой район';}
  else{key='flat';title={room:'Переезд в другую комнату',flat:'Переезд в другую квартиру',house:'Переезд в другой дом'}[n.kind]||'Переезд в другое жильё';}
 }
 // Партнёр уехал с вами или вы съехались при переезде — одной строкой.
 if(withPartner&&['own','rent','found','flat','area','own2','dorm'].includes(key))title='Переехали вместе';
 let where;
 if(abroad)where=o.city+', '+countryName27518(o.country)+' → '+n.city+', '+countryName27518(n.country);
 else if(city)where=o.city+' → '+n.city+(shownArea27518(n)?', '+shownArea27518(n):'');
 else if(shownArea27518(o)&&shownArea27518(n)&&o.area!==n.area)where=n.city+': '+shownArea27518(o)+' → '+shownArea27518(n);
 else where=n.city+(shownArea27518(n)?', '+shownArea27518(n):'');
 const lo=label27518(o),ln=label27518(n);
 const what=sameDwell||lo===ln?ln:lo+' → '+ln;
 const extra=[];
 if(mateN)extra.push('Живёте вместе: '+mateN.name);
 if(loss){
  const p=person(mateO);
  extra.push(p&&!p.alive?mateO.name+(mateO.f?' умерла':' умер'):p&&p.role==='Бывший партнер'?mateO.name+' · после расставания':mateO.name+' больше не живёт с вами');
 }
 return {key,title,text:[where,what,...extra].filter(Boolean).join(' · '),place:where,from:lo,to:ln,mate:mateN?.name||null};
}

observeChanges68=function(){
 if(!s||s.dead)return;
 const z=changes68(),old=z.baseline,serial0=z.serial,running0=s.clock?.running;
 changesBase27518.observeChanges68.apply(this,arguments);
 const now=z.baseline;
 if(z.serial===serial0||!old||!now?.hs)return;
 const o=old.hs||legacyInfo27518(old),n=now.hs;
 const fresh=z.items.filter(q=>q.type==='home'&&+String(q.id).split('-').pop()>serial0);
 for(const q of fresh){
  let r=null;
  try{r=classify27518(o,n);}catch(e){console.error(e);r=undefined;}
  if(r===undefined)continue; // сбой разбора — остаётся прежняя карточка
  const prev=z.items.filter(x=>x!==q&&x.type==='home').pop();
  if(r===null||(prev&&prev.title===r.title&&prev.text===r.text&&prev.year===s.year)){
   z.items=z.items.filter(x=>x!==q);
   if(q.id===('change68-'+z.serial))z.serial--;
   continue;
  }
  q.title=r.title;q.text=r.text;q.moveKind=r.key;q.month=s.clock.month;q.place=r.place;q.from=r.from;q.to=r.to;q.mate=r.mate;
 }
 if(!z.items.some(q=>+String(q.id).split('-').pop()>serial0)&&s.clock&&s.clock.running!==running0){/* 275.32: возврат хода помечен, как у шлюза 277b, — стенд event_bench не считает его остановкой */window.__gateRestore277=1;try{s.clock.running=running0;}finally{window.__gateRestore277=0;}}
};

function changeDate27518(q){
 const m=typeof months!=='undefined'&&q.month!=null?months[q.month]:null;
 return m?m.toLowerCase()+' '+q.year:q.year+' год';
}
changesMenu68=function(){
 const z=changes68();
 for(const q of z.items)q.read=true;
 const seen=new Set(),list=[];
 for(const q of z.items.slice().reverse()){
  const k=[q.type,q.title,q.text,q.year,q.month??''].join('|');
  if(seen.has(k))continue;
  seen.add(k);list.push(q);
 }
 show('Важные изменения','Переезды, смена работы и дети остаются здесь независимо от открытой вкладки.',list.map(q=>({label:q.title,hint:q.text+' · '+changeDate27518(q),fn:()=>q.type==='home'?housingMenu():q.type==='job'?openPath16('jobs'):familyHub65()})));
 save();render();
};
