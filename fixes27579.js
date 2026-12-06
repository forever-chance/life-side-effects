// 275.79 «Расставание: один выход» (пункт 13 бэклога 05.12).
// Пять путей конца пары (кнопка «Расстаться» game.js breakup, «… уходит» chapter.js annualLife, ревность
// social255.js jealousyMonth255, расстояние chapter.js npcMove, принятая инициатива social68.js respondInitiative68;
// попутно — подростковые fixes2755.js, «Расставание перед переездом» fixes27578.js split27578) ставили роль
// «Бывший партнер» каждый по-своему: брак оставался (married — в древе «в браке» рядом с «бывший», новый брак
// закрыт), бывший оставался жильцом (s.housing.occupant), договорённость о быте — в family54().agreements.
// Теперь конец пары — одна функция endPair27579: брак расторгнут, совместное жильё разделено (жили у бывшего —
// съезжаете на съёмное, жил у вас — съезжает он), договорённость о быте снята. Старые пути её не зовут сами —
// её зовёт наблюдатель после хода месяца, года, окна и ответа на инициативу (watch27579), если партнёр из них
// вышел «Бывшим». Ревность посреди месяца больше не открывает окно «Закончить отношения?» — партнёр уходит сам.
// Декрет бывшего не закрывает уход за детьми дома (careLoad54, leaveParents54). «Остаться друзьями» — в окне
// расставания и в «Личной жизни» (один раз за расставание). Общие дети — строкой в карточке бывшего.
// Старые сохранения: полуразорванные пары чинятся при открытии (open27569) без новых полей у людей.
// Отрисовка не пишет, случайные числа игры не тратятся (h2752).
const B27579={
 breakup:typeof breakup==='function'?breakup:null,
 choose:typeof choose==='function'?choose:null,
 annualLife:typeof annualLife==='function'?annualLife:null,
 autonomousMonth:typeof autonomousMonth==='function'?autonomousMonth:null,
 advanceMonth:typeof advanceMonth==='function'?advanceMonth:null,
 rollYear:typeof rollYear==='function'?rollYear:null,
 respondInitiative68:typeof respondInitiative68==='function'?respondInitiative68:null,
 jealousyMonth255:typeof jealousyMonth255==='function'?jealousyMonth255:null,
 careLoad54:typeof careLoad54==='function'?careLoad54:null,
 leaveParents54:typeof leaveParents54==='function'?leaveParents54:null,
 personBuild2731:typeof personBuild2731==='function'?personBuild2731:null,
 familyRelationGroups166:typeof familyRelationGroups166==='function'?familyRelationGroups166:null,
 romanceMenu:typeof romanceMenu==='function'?romanceMenu:null
};
let month27579=0,jeal27579=0;
const RE27579=/уходит$|^Отдельные планы$|^Маршруты разошлись$|^У другого человека тоже есть выбор$|^Вы расстались$|^Брак завершён$|^Отношения сошли на нет$|^Расставание · |^Расставание перед переездом · /;
function t27579(){return s?.clock?.ticks??0;}
function fill27579(str,P,pct){
 return String(str||'').replace(/\{N\}/g,P?.name||'').replace(/\{P\}/g,pct==null?'':String(pct))
  .replace(/<([^|<>]*)\|([^|<>]*)>/g,(m,a,b)=>P?.gender==='f'?b:a);
}
function h27579(key){return typeof h2752==='function'?h2752('27579|'+key):.5;}
function clamp27579(x){return Math.max(0,Math.min(100,Number(x)||0));}
// Бывший: не нынешний партнёр, пара закончилась (роль или развод без роли партнёра).
function ex27579(p){
 if(!p||p.id==='player'||!s)return false;
 let cur=null;try{cur=currentPartner();}catch(e){}
 if(cur&&cur.id===p.id)return false;
 return p.role==='Бывший партнер'||(!!p.divorced&&p.role!=='Партнер');
}
function kids27579(P){
 try{return typeof kidsOf27547==='function'?kidsOf27547(P):[];}catch(e){return [];}
}
// Что сделает конец пары — только чтение (окно и запись говорят ровно это).
// occ0 — жилец до вызова: respondInitiative68 сам снимает occupant раньше наблюдателя (вы жили у партнёра — mode 'host').
function plan27579(P,occ0){
 const h=s.housing||{},mine=h.occupant===P.id||(!h.occupant&&occ0===P.id&&h.mode==='host'),host=mine&&h.mode==='host';
 let share=false;try{const cur=currentPartner();share=!!(cur&&cur.id===P.id&&typeof householdDeal54==='function'&&householdDeal54());}catch(e){}
 const city=typeof residenceCity==='function'?residenceCity():null;
 const kids=kids27579(P).filter(c=>(c.age??0)<18&&c.country===s.country&&(!c.city18||c.city18===city));
 let leave=false;try{leave=kids.length>0&&typeof parentalLeave54==='function'&&!!parentalLeave54(P.id);}catch(e){}
 return {wed:!!P.married,host,out:mine&&!host,share,kids,leave};
}
// Единый конец пары. Возвращает то, что изменилось (для записи), или null, если менять было нечего.
function endPair27579(P,how,occ0){
 if(!P||!s)return null;
 const pl=plan27579(P,occ0),h=s.housing,ag=s.family54?.agreements;
 const clean=P.role==='Бывший партнер'&&!P.married&&!P.cohabit&&h?.occupant!==P.id&&!pl.host&&!(ag&&ag[P.id]);
 if(clean&&P.pair27579&&P.pair27579.t===t27579())return null;
 P.role='Бывший партнер';
 if(P.married){
  P.married=false;P.divorced=true;
  try{if(typeof reviewFamilyPermit174==='function')reviewFamilyPermit174(P);}catch(e){console.error(e);}
 }
 if(P.cohabit)P.cohabit=false;
 if(h&&(h.occupant===P.id||pl.host)){h.occupant=null;if(h.mode==='host')h.mode='rent';}
 if(ag&&ag[P.id])delete ag[P.id];
 const prev=P.pair27579;
 P.pair27579={t:t27579(),how:how||'life',wed:pl.wed?1:0,home:pl.host?'host':pl.out?'out':''};
 if(prev&&prev.t===P.pair27579.t&&prev.fr)P.pair27579.fr=prev.fr;
 return pl;
}
function tail27579(P,pl){
 if(!pl)return '';
 const out=[];
 if(pl.wed)out.push(T27579.wedDone);
 if(pl.host)out.push(T27579.hostDone);else if(pl.out)out.push(fill27579(T27579.outDone,P));
 return out.join(' ');
}
// Наблюдатель: партнёр до вызова, «Бывший» после — довести конец пары до конца и дописать к записи итог.
function after27579(id,how,top,occ0,wed0){
 if(!id||!s||!Array.isArray(s.people))return;
 const P=s.people.find(p=>p&&p.id===id);
 if(!P||P.alive===false||P.role!=='Бывший партнер')return;
 let cur=null;try{cur=currentPartner();}catch(e){}
 if(cur&&cur.id===id)return;
 const pl=endPair27579(P,how,occ0);
 // Брак кончился самим путём (развод по инициативе): разрешение на жительство по браку — как у «Развестись».
 if(wed0&&!P.married&&!pl?.wed)try{if(typeof reviewFamilyPermit174==='function')reviewFamilyPermit174(P);}catch(e){console.error(e);}
 if(!pl)return;
 // Брак расторгнут без окна (ушёл сам, «Маршруты разошлись») — «Фамилия после развода» в очередь, как у инициативы (names271).
 if(pl.wed&&how!=='player'&&typeof queueOnce==='function'&&typeof pendingLabels24==='object'&&pendingLabels24.divorceName271)try{queueOnce({type:'divorceName271',id:P.id});}catch(e){console.error(e);}
 const tail=tail27579(P,pl);
 for(const e of s.log||[]){
  if(e===top)break;
  if(!e||!RE27579.test(String(e.title||'')))continue;
  let text=String(e.text||'').replace(/, жильё и уход за детьми можно пересмотреть отдельно\./,'.');
  if(tail&&!e.t27579){text+=' '+tail;e.t27579=1;}
  e.text=text;
  break;
 }
}
function watch27579(how,fn,self,args){
 let id=null,top=null,occ0=null,wed0=false;const S=typeof s!=='undefined'?s:null;
 try{if(s&&Array.isArray(s.people)){const P=currentPartner();id=P?.id||null;wed0=!!P?.married;top=s.log?.[0]||null;occ0=s.housing?.occupant??null;}}catch(e){}
 const out=fn.apply(self,args);
 if(id&&s===S)try{after27579(id,how,top,occ0,wed0);}catch(e){console.error(e);}
 return out;
}
for(const [k,how] of [['annualLife','partner'],['respondInitiative68','initiative'],['choose','window']]){
 if(B27579[k])window[k]=function(...a){return watch27579(how,B27579[k],this,a);};
}
for(const k of ['advanceMonth','rollYear','autonomousMonth']){
 if(B27579[k])window[k]=function(...a){
  month27579++;
  try{return watch27579('life',B27579[k],this,a);}finally{month27579--;}
 };
}
if(B27579.jealousyMonth255)jealousyMonth255=function(...a){
 jeal27579++;try{return B27579.jealousyMonth255.apply(this,a);}finally{jeal27579--;}
};

// ---------- Согласие остаться друзьями ----------
function frChance27579(P,how){
 const i=P.inner||{};
 let x=.2+(P.bond||0)/250+(i.trust||0)/300-(i.strain||0)/180;
 if(how==='jealous')x*=.5;
 return Math.max(.05,Math.min(.85,x));
}
function pct27579(x){return Math.round(x*100);}

// ---------- Ревность посреди месяца: партнёр уходит сам, без окна ----------
function leave27579(P){
 const top=s.log?.[0]||null;
 const pl=endPair27579(P,'jealous');
 P.bond=clamp27579((P.bond||0)-20);s.mood=clamp27579(s.mood-6);
 remember(P,'ревность оказалась сильнее');
 const tail=tail27579(P,pl);
 log(fill27579(T27579.recTitle,P),fill27579(T27579.recJeal,P)+(tail?' '+tail:''),'Расставание',true);
 if(s.log?.[0]&&s.log[0]!==top)s.log[0].t27579=1;
}

// ---------- Кнопка «Расстаться»: окно говорит, что будет ----------
function selfEnd27579(id,fr){
 let P=null;try{P=currentPartner();}catch(e){}
 if(!P||P.id!==id||s.dead)return;
 const p=frChance27579(P,'player');
 const pl=endPair27579(P,'player');
 let text=fill27579(T27579.recSelf,P),ok=false;
 if(fr){ok=h27579('fr|'+P.id+'|'+P.pair27579.t)<p;P.pair27579.fr=ok?'yes':'no';text+=' '+fill27579(ok?T27579.frYes:T27579.frNo,P);}
 if(ok){P.bond=clamp27579((P.bond||0)-10);s.mood=clamp27579(s.mood-4);if(P.inner)P.inner.strain=clamp27579((P.inner.strain||0)-15);}
 else{P.bond=clamp27579((P.bond||0)-20);s.mood=clamp27579(s.mood-8);}
 remember(P,ok?'расстались и остались друзьями':'расстались');
 const tail=tail27579(P,pl);
 log(fill27579(T27579.recTitle,P),text+(tail?' '+tail:''),'Расставание',true);
 if(s.log?.[0])s.log[0].t27579=1;
 if(pl&&pl.wed&&typeof divorceName256==='function')divorceName256(P,()=>{});
}
// «Договориться о доме · Кличка» (275.75) у супруга возвращала в marriageDialog («Развестись» оставляет пару) — теперь
// назад сюда же, в «Закончить отношения?».
function petOpts27579(P){
 const base=typeof petSeparationOptions183==='function'?petSeparationOptions183(P):[];
 if(typeof sepMenu75!=='function')return base;
 return base.map(o=>{
  const name=String(o?.label||'').replace(/^Договориться о доме · /,'');
  if(name===String(o?.label||''))return o;
  const pet=(s.pets||[]).find(x=>x.alive&&x.name===name);if(!pet)return o;
  return {...o,fn:()=>sepMenu75(P.id,pet.id,()=>{const Q=s.people.find(x=>x.id===P.id);if(Q&&currentPartner()?.id===Q.id)breakupMenu27579(Q);})};
 });
}
function breakupMenu27579(P){
 const pl=plan27579(P),L=[T27579.keep];
 if(pl.wed)L.push(T27579.wed);
 if(pl.host)L.push(T27579.host);else if(pl.out)L.push(T27579.out);
 if(pl.share)L.push(T27579.share);
 if(pl.kids.length)L.push(T27579.kids);
 if(pl.leave)L.push(T27579.leave);
 const pct=pct27579(frChance27579(P,'player')),id=P.id;
 show(T27579.title,L.map(x=>fill27579(x,P)).join(' '),[
  {label:T27579.btnStay,fn:()=>{}},
  ...petOpts27579(P),
  {label:T27579.btnGo,hint:T27579.hintGo,fn:()=>act(()=>selfEnd27579(id,false))},
  {label:T27579.btnFr,hint:fill27579(T27579.hintFr,P,pct),fn:()=>act(()=>selfEnd27579(id,true))}
 ]);
}
breakup=function(id,...rest){
 const P=s?.people?.find(p=>p.id===id);
 let cur=null;try{cur=currentPartner();}catch(e){}
 if(!P||!P.alive||s.dead||!cur||cur.id!==P.id){
  // Посреди месяца окна «Закончить отношения?» не бывает: не партнёр — нечего заканчивать.
  if(jeal27579>0||month27579>0)return;
  return B27579.breakup?B27579.breakup.call(this,id,...rest):undefined;
 }
 if(jeal27579>0||month27579>0)return leave27579(P);
 return breakupMenu27579(P);
};

// ---------- «Остаться друзьями» потом — в «Личной жизни», один раз за расставание ----------
function canAsk27579(P){
 if(!P||!P.alive||P.role!=='Бывший партнер'||s.age<18||(P.age??0)<18)return false;
 const z=P.pair27579;
 if(z&&z.fr)return false;
 if(z&&Number.isFinite(z.t)&&t27579()-z.t>24)return false;
 return true;
}
function ask27579(id){
 const P=s.people.find(p=>p.id===id);
 if(!canAsk27579(P))return;
 const p=frChance27579(P,P.pair27579?.how),t=P.pair27579?.t??'old';
 const ok=h27579('fr|'+P.id+'|'+t)<p;
 P.pair27579??={t:null,how:'old',wed:0,home:''};
 P.pair27579.fr=ok?'yes':'no';
 if(ok&&P.inner){P.inner.strain=clamp27579((P.inner.strain||0)-15);P.bond=clamp27579((P.bond||0)+5);}
 remember(P,ok?'договорились остаться друзьями':'предложили остаться друзьями — пока рано');
 log(fill27579(ok?T27579.askYesTitle:T27579.askNoTitle,P),fill27579(ok?T27579.askYes:T27579.askNo,P),'Отношения');
 save();render();
}
if(B27579.romanceMenu)romanceMenu=function(...a){
 const m=typeof menu65==='function'?menu65:null;
 if(!m||!s||s.age<18)return B27579.romanceMenu.apply(this,a);
 menu65=function(title,rows,...r){
  if(title==='Личная жизнь'&&Array.isArray(rows)){
   menu65=m;
   const add=(s.people||[]).filter(canAsk27579).map(P=>[fill27579(T27579.menu,P),()=>ask27579(P.id),fill27579(T27579.menuHint,P,pct27579(frChance27579(P,P.pair27579?.how)))]);
   if(add.length){const i=rows.findIndex(x=>/^Близость без/.test(String(x?.[0]||'')));const at=i<0?rows.length:i;rows=[...rows.slice(0,at),...add,...rows.slice(at)];}
  }
  return m.call(this,title,rows,...r);
 };
 try{return B27579.romanceMenu.apply(this,a);}finally{menu65=m;}
};

// ---------- Декрет бывшего не закрывает уход за детьми дома ----------
if(B27579.careLoad54)careLoad54=function(...a){
 const z=s?.family54,keep=z?.leaves;
 if(!Array.isArray(keep)||!keep.length)return B27579.careLoad54.apply(this,a);
 const f=keep.filter(l=>!(l.person!=='player'&&ex27579(s.people.find(p=>p.id===l.person))));
 if(f.length===keep.length)return B27579.careLoad54.apply(this,a);
 z.leaves=f;
 try{return B27579.careLoad54.apply(this,a);}finally{z.leaves=keep;}
};
if(B27579.leaveParents54)leaveParents54=function(...a){
 const out=B27579.leaveParents54.apply(this,a);
 return Array.isArray(out)?out.filter(p=>!ex27579(p)):out;
};

// ---------- Карточка бывшего: общие дети, дружба ----------
if(B27579.personBuild2731)personBuild2731=function(p,...rest){
 const card=B27579.personBuild2731.call(this,p,...rest);
 try{
  if(ex27579(p)&&Array.isArray(card?.rows)){
   const kids=kids27579(p);
   if(kids.length)card.rows.push({label:T27579.rowKids,value:kids.map(c=>c.name).join(', ')});
   if(p.pair27579?.fr==='yes')card.rows.push({label:T27579.rowFr,value:T27579.rowFrValue});
  }
 }catch(e){console.error(e);}
 return card;
};
// «Люди»: бывший, с которым остались друзьями, — и среди друзей.
if(B27579.familyRelationGroups166)familyRelationGroups166=function(...a){
 const gs=B27579.familyRelationGroups166.apply(this,a);
 try{
  const fr=(s.people||[]).filter(p=>p?.alive&&p.role==='Бывший партнер'&&p.pair27579?.fr==='yes');
  const g=fr.length&&Array.isArray(gs)&&gs.find(x=>x.id==='friends');
  if(g)for(const p of fr)if(!g.list.includes(p))g.list.push(p);
 }catch(e){console.error(e);}
 return gs;
};

// ---------- Старые сохранения: полуразорванные пары ----------
// Только существующие поля (правило 275.70: шаг открытия не добавляет людям полей); развод (divorced) у тех,
// кто был в браке, ставит первый месяц по списку s.fix27579.wed.
// Один раз на жизнь (s.fix27579.rep): потом бывшего можно законно позвать жить к себе («Пригласить к себе») или пожить у
// него (временное проживание 42) — это не «полуразорванная пара». Завершённую жизнь не трогаем: месяца, который поставит
// развод, у неё не будет (финал 309 и продолжение 274 читают married/divorced).
function repair27579(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.people)||s.dead||s.fix27579?.rep)return;
 let cur=null;try{cur=currentPartner();}catch(e){}
 const h=s.housing,ag=s.family54?.agreements,wed=[],q=s.housing42?.temporary;
 for(const P of s.people){
  if(!P||P.role!=='Бывший партнер'||P===cur)continue;
  const pair=!!(P.married||P.cohabit||(ag&&ag[P.id]));
  const stay=!!(q&&['active','notice'].includes(q.status)&&q.personId===P.id);
  if(P.married){P.married=false;if(!P.divorced)wed.push(P.id);}
  if(P.cohabit)P.cohabit=false;
  if(pair&&!stay&&h&&h.occupant===P.id){h.occupant=null;if(h.mode==='host')h.mode='rent';}
  if(ag&&ag[P.id])delete ag[P.id];
 }
 // Журнал 306: починенный брак — не новая развилка «развод» с тиком открытия.
 const sw=s.forks306?.snap?.wed;
 if(wed.length&&Array.isArray(sw))s.forks306.snap.wed=sw.filter(id=>!wed.includes(id));
 s.fix27579??={};s.fix27579.rep=1;
 if(wed.length)s.fix27579.wed=[...new Set([...(s.fix27579.wed||[]),...wed])];
}
function wedMonth27579(){
 const w=s?.fix27579?.wed;if(!Array.isArray(w)||!w.length)return;
 for(const id of w){const P=s.people.find(p=>p.id===id);if(P&&P.role==='Бывший партнер'&&!P.married){P.divorced=true;try{if(typeof reviewFamilyPermit174==='function')reviewFamilyPermit174(P);}catch(e){console.error(e);}}}
 s.fix27579.wed=[];
}
if(B27579.advanceMonth){const am=advanceMonth;advanceMonth=function(...a){try{wedMonth27579();}catch(e){console.error(e);}return am.apply(this,a);};}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes27579.js',()=>repair27579()]);
 }
}catch(e){console.error(e);}
// Режим 'ls' (жизнь открыта saves.js раньше этого файла).
try{if(typeof s!=='undefined'&&s&&Array.isArray(s.people)&&s.people.length)repair27579();}catch(e){console.error(e);}
