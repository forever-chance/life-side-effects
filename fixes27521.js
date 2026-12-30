'use strict';
// Сборка 275.21 «Как назвали»: честные записи о семье в «Истории».
//
// 1. Имя ребёнка. После окна «Имя ребёнка» в «Истории» была сухая строка «Имя ребёнка · Джессика Шабалала-Сент-Онж».
//    Теперь запись говорит по смыслу: кого и как назвали, в честь кого (если имя совпало с именем родни), почему такая
//    фамилия («как у старших», «как принято в Испании», «ваша и мужа, через дефис»). Сразу после рождения (запись
//    «Имя Фамилия дома», не старше года) всё это дописывается К ЗАПИСИ О РОЖДЕНИИ: одна запись вместо двух; имя в её
//    заголовке обновляется. Позже — отдельная запись («Дочь назвали …», «Новое имя · …», «Новая фамилия · …»). Старые
//    записи «Имя ребёнка» не трогаются. Текст — только обёртка над saveChildName256 и log.
// 2. Приглашения в поездку. Запись об отказе называла «Поездка без вас · Имя» и «Вы отказались от поездки.» без места
//    и без того, кто звал. Теперь: «Лиссабон: Роже (муж) звал в поездку на 7 дн., вы отказались.» — только когда игрок сам
//    нажал отказ (кнопка в окне приглашения или «×» в «Ожидают ответа»). Срок ответа вышел — отдельная запись «Приглашение
//    без ответа», «вы отказались» там нет. «Остаться дома» у ребёнка не пишет второй записи. В «Ожидают ответа» у
//    приглашения теперь куда, на сколько дней, кто платит и сколько месяцев на ответ.
// 3. Своя поездка (в том числе вдвоём): «Поездка отменена», «Отпуск пока не согласован», «Вы отправились в поездку»
//    и «Поездка прервалась» называют место и спутников; если поездка сорвалась из-за спутника — кто именно не может
//    поехать; «вы отменили» — только когда игрок сам отменил.
const naming27521={ctx:null};
function norm27521(x){return String(x||'').toLowerCase().replace(/ё/g,'е').trim();}
function lower27521(t){t=String(t||'');return /^[А-ЯЁ](?![А-ЯЁ])/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;}
const locative27521={nl:'Нидерландах',rs:'Сербии',ru:'России',us:'США',br:'Бразилии',jp:'Японии',fr:'Франции',es:'Испании',de:'Германии',uk:'Великобритании',ca:'Канаде',kr:'Корее',cn:'Китае',mx:'Мексике',it:'Италии',au:'Австралии',tr:'Турции',za:'ЮАР',th:'Таиланде',no:'Норвегии',in:'Индии',id:'Индонезии',eg:'Египте',ma:'Марокко',pl:'Польше',kz:'Казахстане',ke:'Кении',
 ar:'Аргентине', /* 374 */
 ae:'ОАЭ', /* 384 */
 ph:'этой стране', /* 397 */
 pe:'Перу', /* 570 */
 ng:'Нигерии', /* 569 */
 jm:'Ямайки', /* 572 */
 mn:'Монголии', /* 573: A */
 nz:'Новой Зеландии', /* 571 */
 sg:'Сингапуре' /* 580 */,
 tz:'Танзании' /* 581: A */,
 np:'Непале' /* 583: A */
};
// Подпись «Роже (муж)»: роль по древу (kinLabel2757), имя в именительном.
function named27521(p){
 if(!p)return '';
 let l='';try{l=String(typeof kinLabel2757==='function'?kinLabel2757(p):p.role||'').toLowerCase();}catch(e){}
 return p.name+(l?' ('+l+')':'');
}
function genLabel27521(p){
 try{const l=typeof kinLabel2757==='function'?kinLabel2757(p):'';if(l)return kinGenitive2757(l);}catch(e){}
 return 'второго родителя';
}
function personById27521(id){return s.people.find(p=>p.id===id)||null;}

// ---------- 1. Имя ребёнка ----------
function givenOf27521(q){return q===s?String(s.name||'').split(' ')[0]:q.givenName166||String(q.name||'').split(' ')[0];}
// Имя в честь родни: у кого из родни, партнёра или у вас то же личное имя (живого или умершего).
function honor27521(child,given){
 const key=norm27521(given);if(!key)return '';
 if(norm27521(givenOf27521(s))===key)return 'Назвали в вашу честь.';
 const rank=q=>['Мать','Отец'].includes(q.role)?0:['Бабушка','Дедушка'].includes(q.role)?1:q.role==='Партнер'?2:3;
 const pool=s.people.filter(q=>q!==child&&q.id!==child.id&&norm27521(givenOf27521(q))===key&&(typeof relative2757==='function'?relative2757(q):false));
 pool.sort((a,b)=>rank(a)-rank(b));
 const q=pool[0];if(!q)return '';
 let label='';try{label=String(kinLabel2757(q)||'');}catch(e){}
 if(!label)return '';
 const gen=kinGenitive2757(label);
 const poss=!/ /.test(label.trim())?(q.gender==='f'?'вашей ':'вашего '):'';
 return 'Назвали в честь '+poss+gen+' — '+q.name+'.';
}
// Чья фамилия и почему: по подписи выбранного варианта окна (childChoices256) — без пересказа правил игры.
function surname27521(child,parents,label,parts,joiner,country){
 const S=parts.join(joiner||' ');
 const other=(parents||[]).find(x=>x&&x!==s);
 const where=locative27521[country];
 label=String(label||'');
 if(/^Как у (старших|общих)/.test(label))return 'Фамилия — как у старших: '+S+'.';
 if(label==='Общая фамилия семьи')return 'Фамилия — '+S+': общая у всей семьи.';
 if(/^Обе: /.test(label))return 'Фамилия — '+S+(where?': как принято в '+where+', фамилии обоих родителей.':': фамилии обоих родителей.');
 if(/^Двойная: /.test(label))return 'Фамилия — '+S+': две фамилии, ваша'+(other?' и '+genLabel27521(other):' и второго родителя')+(joiner==='-'?', через дефис.':', одна за другой.');
 if(label==='Ваша фамилия')return 'Фамилия — ваша: '+S+'.';
 if(label==='Фамилия второго родителя')return 'Фамилия — как у '+(other?genLabel27521(other):'второго родителя')+': '+S+'.';
 if(label==='Ваша фамилия при рождении')return 'Фамилия — ваша при рождении: '+S+'.';
 if(label==='Имя отца и имя деда')return 'Фамилии в здешнем обычае нет: за именем идут имена отца и деда — '+S+'.';
 if(label==='Имена по мужской линии')return 'За именем идут имена по мужской линии — '+S+'.';
 if(label==='Имя отца как фамилия')return 'Фамилия — имя отца: '+S+'.';
 return 'Фамилия — '+S+'.';
}
function elderChoices27521(p,parents){
 try{if(typeof withElder27511==='function')return withElder27511(childChoices256,null,[p,parents]);}catch(e){}
 return childChoices256(p,parents);
}
// Запись о рождении этого ребёнка, если она свежая: «Имя Фамилия дома» (game.js, relationships.js).
function birthEntry27521(oldName){
 return (s.log||[]).find(e=>e&&e.title===oldName+' дома'&&['Семья','Новый человек'].includes(e.tag)&&s.year-(e.year??s.year)<=1&&s.age-(e.age??s.age)<=1)||null;
}
function composeNaming27521(c){
 const p=living(c.id);if(!p)return null;
 const g=p.givenName166||String(p.name).split(' ')[0],full=p.name,f=p.gender==='f';
 const gChanged=norm27521(g)!==norm27521(c.old.given),sChanged=c.old.surname!==p.surname;
 const parents=childParents256(p),country=p.birthCountry||p.country;
 const parts=p.surnameParts256?.length?p.surnameParts256:[p.surname],joiner=p.surnameJoiner256||' ';
 const sur=surname27521(p,parents,c.label,parts,joiner,country),honor=honor27521(p,g);
 const noun=f?'дочь':'сына';
 if(!c.old.chosen){
  // Первое имя. Свежая запись о рождении — дописываем к ней, одна запись вместо двух.
  const e=birthEntry27521(c.old.name);
  if(e&&!e.merged27521){
   if(gChanged&&typeof patchRecent271==='function')patchRecent271(c.old.name,full);
   const tail=String(e.text||'').replace(/^Вы называете ребёнка [^.]*\.\s*/,'').replace(c.old.name,full).trim();
   const head=p.adopted49||p.birth49?.method==='adoption'?'В семье — '+(f?'дочь ':'сын ')+full+'.':(f?'Родилась дочь':'Родился сын')+' — '+full+'.';
   e.title=full+' дома';
   e.text=[head,gChanged?'Имя выбирали не сразу: в итоге — '+g+'.':'',honor,sur,tail].filter(Boolean).join(' ');
   e.merged27521=true;
   /* 287: «Хронология» (timeline88) хранит снимок записи — переписываем и его, иначе там прежнее имя */
   {const ev=e.timeline88Id!=null&&s.timeline88?.events?.[e.timeline88Id];if(ev){ev.title=e.title;ev.text=e.text;}}
   return {merged:true};
  }
  return {title:(f?'Дочь назвали ':'Сына назвали ')+g,text:[gChanged?'Имя выбирали не сразу.':'',honor,sur].filter(Boolean).join(' ')};
 }
 if(gChanged)return {title:'Новое имя · '+g,text:[(f?'Дочь':'Сына')+' теперь зовут '+g+'. Прежнее имя — '+c.old.given+'.',honor,sChanged?sur:''].filter(Boolean).join(' ')};
 if(sChanged)return {title:'Новая фамилия · '+g,text:sur};
 return {skip:true};
}
{
 const base=saveChildName256;
 saveChildName256=function(id,given,index){
  const p=living(id);
  if(!p||!canNameChild256(p))return base.apply(this,arguments);
  const c={id,done:false,label:null,old:{name:p.name,given:p.givenName166||String(p.name).split(' ')[0],chosen:!!p.nameChosen256,surname:p.surname}};
  try{
   const list=elderChoices27521(p,childParents256(p));
   const opt=index>=0?list[index]:list.find(o=>o.parts.join(o.joiner||' ')===p.surname);
   c.label=opt?.label||null;
  }catch(e){console.error(e);}
  const before=naming27521.ctx;naming27521.ctx=c;
  let ok;
  try{ok=base.apply(this,arguments);}finally{naming27521.ctx=before;}
  // Запись «Имя ребёнка» не дошла до нас (её могли не писать) — запись о рождении всё равно получает новое имя.
  if(ok&&!c.done){c.done=true;try{composeNaming27521(c);}catch(e){console.error(e);}}
  return ok;
 };
}
{
 const base=log;
 log=function(title,text,...rest){
  const c=naming27521.ctx;
  if(c&&!c.done&&title==='Имя ребёнка'){
   c.done=true;
   let r=null;try{r=composeNaming27521(c);}catch(e){console.error(e);}
   if(r?.merged||r?.skip)return;
   if(r)return base.call(this,r.title,r.text,...rest);
  }
  return trip27521(base,this,title,text,rest);
 };
}

// ---------- 3. Записи о своей поездке ----------
function tripMates27521(t){
 const ids=t.party53||[t.companion].filter(Boolean);
 return ids.map(personById27521).filter(Boolean);
}
function mateList27521(list){return list.map(named27521);}
function tripRow27521(status,pick){
 const x=typeof travel52==='function'?travel52().trips:[];
 for(let i=x.length-1;i>=0;i--){const t=x[i];if(t.status===status&&pick(t))return t;}
 return null;
}
// Кто из состава поездки больше не может поехать (то же условие, что в travelDepartureWhy53).
function absent27521(t){
 const out=[];
 for(const id of t.party53||[]){
  const p=living(id),row=t.quote53?.rows?.find(r=>r.person===id);
  const bad=!p||row&&p.country!==row.origin||typeof partyCandidate53==='function'&&(!partyCandidate53(p)||p.age<18&&typeof childGuardian53==='function'&&!childGuardian53(p,t.party53));
  if(bad){const who=personById27521(id);out.push(who?named27521(who):row?.name||'Участник');}
 }
 return out;
}
function trip27521(base,self,title,text,rest){
 try{
  const now=s?.clock?.ticks;
  if(title==='Поездка отменена'){
   const t=tripRow27521('cancelled',t=>t.closed===now&&t.reason===String(text).replace(/\. Деньги и отпускные дни не списаны\.$/,''));
   if(t){
    const mates=tripMates27521(t),own=t.reason==='Вы отменили поездку';
    const out=absent27521(t);
    const withText=mates.length&&!out.length?' Ехать должны были вы'+(mates.length>1?', ':' и ')+mateList27521(mates).join(mates.length>1?', ':'')+'.':'';
    if(own)text=t.city+': вы отменили поездку.'+withText+' Деньги и отпускные дни не списаны.';
    else if(out.length&&/частник|участника/.test(t.reason))text=t.city+': поездка сорвалась — '+out.join(', ')+(out.length>1?' больше не могут':' больше не может')+' поехать. Деньги и отпускные дни не списаны.';
    else text=t.city+': поездка сорвалась — '+lower27521(t.reason)+'.'+withText+' Деньги и отпускные дни не списаны.';
   }
  }else if(title==='Отпуск пока не согласован'){
   const t=tripRow27521('declined',t=>t.closed===now&&t.reason===String(text).split('. Расходов')[0]);
   if(t)text=t.city+': отпуск на поездку не согласован — '+lower27521(t.reason)+'. Расходов и списания дней нет; новую заявку можно подать позже.';
  }else if(title==='Вы отправились в поездку'){
   const t=tripRow27521('away',t=>t.departed===now);
   if(t){const mates=tripMates27521(t);if(mates.length)text=String(text)+' '+(mates.length>1?'Вместе с вами едут: ':'Вместе с вами едет: ')+mateList27521(mates).join(', ')+'.';}
  }else if(title==='Поездка прервалась'){
   const t=tripRow27521('interrupted',t=>t.closed===now);
   if(t)text=t.city+': поездка прервалась — '+lower27521(t.reason)+'. Уже понесённые расходы сохранены.';
  }
 }catch(e){console.error(e);}
 return base.call(self,title,text,...rest);
}

// ---------- 2. Приглашения в поездку ----------
function inviteMonths27521(q){return Math.max(0,q.expires-s.clock.ticks);}
function invitePlace27521(q){
 const d=q.draft||{};
 return d.city+(d.country&&d.country!==s.country&&typeof travelName103==='function'?' ('+travelName103(d.country)+')':'');
}
// Записи об отказе пишет director277.js (declineWrap277) по этому тексту; «Остаться дома» у ребёнка пишет свою запись.
function declineTrip27521(q,p){
 if(window.__noDecline27521)return null;
 const d=q.draft||{};
 return [invitePlace27521(q)+': '+named27521(p)+(p.gender==='f'?' звала':' звал')/* 275.30: род */+' в поездку на '+d.days+' дн., вы отказались.','Вы отказались · '+p.name];
}
if(typeof familyTripStay270==='function'){
 const base=familyTripStay270;
 familyTripStay270=function(...args){
  const was=window.__noDecline27521;window.__noDecline27521=true;
  try{return base.apply(this,args);}finally{window.__noDecline27521=was;}
 };
}
// Срок ответа вышел: приглашение так и осталось без ответа — это не отказ, а отдельная запись (только близкие).
if(typeof familyTravelMonth53==='function'){
 const base=familyTravelMonth53;
 familyTravelMonth53=function(...args){
  const offered=new Set(familyTravel53().invitations.filter(q=>q.status==='offered').map(q=>q.id));
  const r=base.apply(this,args);
  try{
   for(const q of familyTravel53().invitations){
    if(!offered.has(q.id)||q.status!=='expired'||q.noAnswer27521)continue;
    q.noAnswer27521=true;
    const p=living(q.host);
    if(!p||typeof close277!=='function'||!close277(p))continue;
    const d=q.draft||{};
    log('Приглашение без ответа · '+p.name,invitePlace27521(q)+': '+named27521(p)+(p.gender==='f'?' звала':' звал')/* 275.30: род */+' в поездку на '+d.days+' дн., но ответа не было — срок вышел.','Отдых');
   }
  }catch(e){console.error(e);}
  return r;
 };
}
// «Ожидают ответа»: куда, на сколько, кто платит и сколько времени на ответ.
{
 const base=decisionItems24;
 decisionItems24=function(...args){
  const items=base.apply(this,args);
  try{
   return items.map(i=>{
    if(i?.ref?.kind!=='tripInvite53'||!i.q?.draft||typeof familyTripInvite270==='function'&&familyTripInvite270(i.q))return i;
    const q=i.q,m=inviteMonths27521(q);
    const pay=q.pay==='gift'?'приглашающий оплачивает':'каждый за свою часть';
    return {...i,note:invitePlace27521(q)+', '+q.draft.days+' дн. · '+pay+' · ответить в течение '+m+' мес.'};
   });
  }catch(e){console.error(e);return items;}
 };
}
