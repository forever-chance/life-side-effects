'use strict';
// 275.43 «Близкие на расстоянии» (после thoughts2771.js, traits2772.js и prefs2772.js, перед fixes27539.js и bootstrap61.js).
// Мысль 277.1 «надо бы связаться» вела в «Встречи» (meetingsMenu53), а там для человека в другом городе или стране
// все кнопки серые: «Нужны живой собеседник и один город». Теперь:
//  1. meetingsMenu53 для человека не в вашем городе (то же условие, что у meetingWhy53: другая страна или свой город
//     p.city18 не ваш) — окно «Общение · Имя»: где человек живёт (роль — friendLabel27527 у друзей, иначе
//     kinLabel2757; город именительным), одна строка про очные встречи и то, что работает на расстоянии:
//     «Написать» — контакт без встречи и без часов (архивному — прежний writeOld27527; остальным — раз в месяц,
//       последний контакт как у writeOld27527 — touchContact27527, близость +1, если не общались 3 месяца);
//     «Созвониться» — прежнее дело «Наладить разговор» (assign('talk'), сроки и часы — duties.talk) с отметкой
//       t.call27543: звонок бесплатный, как созвон social49, — clock.js finishTask у дела visit/talk с человеком в
//       другой стране списывает 1,5% стоимости жизни как за поездку (talkCost27543), у звонка это списание снято;
//     «Съездить в гости · Город» — прежняя поездка visitPersonMenu62 (окно поездки с ценой и отпуском), только
//       взрослому и туда, куда поездка вообще возможна (travelCountry103, travelPlaces102);
//     текущему партнёру — ещё «Обсудить, кто к кому переедет» (householdMenu54).
//     «Позвать к себе в гости» человека из другого города в игре нет — кнопки нет. Умер — окна нет (living()).
//  2. Причина серых кнопок встреч (где они ещё видны): не «Нужны живой собеседник и один город» / «Нужен один город»,
//     а «Имя живёт в другом городе» / «Имя живёт во Франции» / «Человека больше нет».
//  3. Мысли о друге, ребёнке, внуке, родителе далеко — кнопки «Написать», «Созвониться», «Съездить в гости · Город»
//     (до двух), а не окно встреч; человек в вашем городе — прежнее «Связаться» → meetingsMenu53. Мысль снимается,
//     как раньше, нажатием; контакт «Написать» и завершённый разговор — последний контакт (contactTick27527), так что
//     мысль, пришедшая позже, и архив 275.27 его видят.
// Подписи прежних кнопок не меняются. Случайные числа игры в этом файле не тратятся (assign тратит свои — как
// «Выделить время для разговора»); выбор ответа на письмо — h2752. Тест — verify27543_distance.js (BASE=1 — без файла).

const distanceBase27543={meetingsMenu53,meetingWhy53,acts2771:typeof acts2771==='function'?acts2771:null};
const distanceText27543={
 title:'Общение · ',
 city:'{R} живёт в другом городе: {C}.',
 abroad:'{R} живёт {W}: {C}.',
 offline:'Кино, ужин и другие встречи — когда окажетесь в одном городе.',
 can:'А пока можно {X}.',
 verbs:{write:'написать',call:'созвониться',trip:'съездить в гости'},
 write:'Написать',
 call:'Созвониться',
 trip:'Съездить в гости · ',
 writeHint:'Без встречи и без часов',
 writeOldHint:'Давно не общались · без встречи',
 writeDone:'В этом месяце вы уже писали',
 callBusy:'Разговор уже в расписании',
 callHint:'Разговоры в ближайшие {M} мес. · {H} ч/нед.',
 replies:[
  '{N} <ответил|ответила> в тот же вечер.',
  '{N} <прислал|прислала> длинное голосовое и фотографию из окна.',
  'Вы переписывались до ночи.',
  '{N} <ответил|ответила> коротко, но с тремя восклицательными знаками.'
 ],
 gone:'Человека больше нет',
 otherCity:'{N} живёт в другом городе',
 otherCountry:'{N} живёт {W}'
};
const oneCity27543=['Нужны живой собеседник и один город','Нужен один город'];

function tick27543(){return s?.clock?.ticks??0;}
// Не в вашем городе — то же условие, что у meetingWhy53 / meetingValid53: другая страна или свой город, и он не ваш.
function far27543(p){
 if(!p||!s)return false;
 if(p.country!==s.country)return true;
 try{return !!p.city18&&p.city18!==residenceCity();}catch(e){return false;}
}
function cityOf27543(p){
 if(p?.city18)return p.city18;
 try{return typeof personCity62==='function'?personCity62(p):'';}catch(e){return '';}
}
// Кем человек приходится: друзьям — «Подруга / Приятель / Давний друг» (как над именем в «Людях»), остальным — kinLabel2757.
function role27543(p){
 try{if(p.role==='Друг'&&typeof friendLabel27527==='function')return friendLabel27527(p);}catch(e){}
 try{if(typeof kinLabel2757==='function'){const k=kinLabel2757(p);if(k)return k;}}catch(e){}
 return p.role||'';
}
function placeLine27543(p){
 const T=distanceText27543,R=role27543(p),C=cityOf27543(p);
 if(p.country!==s.country){
  const W=typeof inCountry27536==='function'?inCountry27536(p.country):'в '+(countries[p.country]?.name||p.country);
  return T.abroad.replace('{R}',R).replace('{W}',W).replace('{C}',C||countries[p.country]?.name||'');
 }
 return T.city.replace('{R}',R).replace('{C}',C);
}

// ---------- Написать ----------
function wroteNow27543(p){return p?.write27543===tick27543();}
function archived27543(p){try{return typeof archived27527==='function'&&archived27527(p);}catch(e){return false;}}
function writeWhy27543(p){return archived27543(p)?'':wroteNow27543(p)?distanceText27543.writeDone:'';}
function canWrite27543(p){return !!p&&s.age>=10&&(p.age??0)>=10;}
function write27543(id){
 const p=living(id);if(!p||s.dead)return false;
 if(archived27543(p)&&typeof writeOld27527==='function'){p.write27543=tick27543();writeOld27527(id);return true;}
 if(wroteNow27543(p)){toast(distanceText27543.writeDone+'.');return false;}
 const t=tick27543(),before=typeof contactTick27527==='function'?contactTick27527(p):(p.contactTick05??-Infinity);
 if(typeof touchContact27527==='function')touchContact27527(p,true);
 else{if(p.social17){p.social17.last=t;p.social17.inactive=false;}p.contactTick05=t;}
 p.write27543=t;
 if(t-before>=3)p.bond=clamp((p.bond||0)+1);
 const list=distanceText27543.replies,k=typeof h2752==='function'?h2752('27543|write|'+p.id+'|'+t):0;
 // Имя — подлежащее в именительном (имена не склоняются), глагол — по полу человека.
 toast(list[Math.floor(k*list.length)%list.length].replace('{N}',p.name).replace(/<([^|>]*)\|([^>]*)>/g,(_,m,f)=>p.gender==='f'?f:m));
 if(typeof closeModal==='function'&&$('#modal')?.open)closeModal();
 save();try{render();}catch(e){}
 return true;
}

// ---------- Созвониться: прежнее дело «Наладить разговор» ----------
// Сумма, которую clock.js finishTask списывает у дела visit/talk с человеком в другой стране (как за поездку).
function talkCost27543(p){return p&&p.country!==s.country?c().cost*.015:0;}
function talkTask27543(p){return (s.clock?.tasks||[]).find(t=>t.kind==='talk'&&t.targetId===p.id)||null;}
function talkBusy27543(p){return !!talkTask27543(p);}
function callHint27543(){
 const d=typeof duties!=='undefined'&&duties.talk||{duration:2,hours:3};
 return distanceText27543.callHint.replace('{M}',d.duration).replace('{H}',d.hours);
}
function call27543(id){
 const p=living(id);if(!p||s.dead||talkBusy27543(p))return false;
 assign('talk',id);
 const t=talkTask27543(p);
 if(t){t.call27543=true;save();}
 return !!t;
}
// Звонок не поездка: у дела с отметкой call27543 списание clock.js за другую страну не идёт (и «денег на поездку
// нет» не наступает). Подмена spend231 / expenseAvailable231 — только на время завершения этого дела и только на эту сумму.
const finishBase27543=finishTask;
finishTask=function(t,...rest){
 const p=t?.kind==='talk'&&t.call27543&&t.targetId?living(t.targetId):null,cost=p?talkCost27543(p):0;
 if(!cost)return finishBase27543.call(this,t,...rest);
 const sp=spend231,ea=expenseAvailable231;
 spend231=function(amount,purpose,...a){return purpose==='clock'&&Math.abs(amount-cost)<1e-6?true:sp.call(this,amount,purpose,...a);};
 expenseAvailable231=function(...a){return Math.max(ea.apply(this,a),cost);};
 try{return finishBase27543.call(this,t,...rest);}finally{spend231=sp;expenseAvailable231=ea;}
};

// ---------- Съездить в гости: прежняя поездка visitPersonMenu62 ----------
// Черновик — тот же, что строит visitPersonMenu62; null — поездки туда нет вовсе (возраст, страна, город).
function trip27543(p){
 if(!p||s.age<18||typeof visitPersonMenu62!=='function'||!p.city18)return null;
 try{
  if(typeof travelCountry103==='function'&&!travelCountry103(p.country))return null;
  const places=typeof travelPlaces102==='function'?travelPlaces102(p.country):cities[p.country];
  if(!places?.includes(p.city18))return null;
  const days=travelDays52(p.country).includes(3)?3:7;
  return {country:p.country,city:p.city18,days,comfort:'standard',companion:null,party53:[],pay53:'all',visit62:p.id};
 }catch(e){return null;}
}
function tripHint27543(d){
 let price=null;try{price=travelQuote52(d);}catch(e){price=null;}
 return d.days+' дн.'+(Number.isFinite(price)?' · '+money(price):'');
}

// Действия на расстоянии: {write, call, trip} — кнопки окна и мыслей.
function distanceActs27543(p){
 const T=distanceText27543,out={};
 if(canWrite27543(p)){
  const why=writeWhy27543(p);
  out.write={label:T.write,hint:why||(archived27543(p)?T.writeOldHint:T.writeHint),disabled:!!why,fn:()=>write27543(p.id)};
 }
 const busy=talkBusy27543(p);
 out.call={label:T.call,hint:busy?T.callBusy:callHint27543(),disabled:busy,fn:()=>call27543(p.id)};
 const d=trip27543(p);
 if(d)out.trip={label:T.trip+d.city,hint:tripHint27543(d),fn:()=>visitPersonMenu62(p.id)};
 return out;
}
function verbs27543(a){
 const v=distanceText27543.verbs,list=['write','call','trip'].filter(k=>a[k]).map(k=>v[k]);
 return list.length>1?list.slice(0,-1).join(', ')+' или '+list.at(-1):list[0]||'';
}
function distanceMenu27543(id){
 const p=living(id);if(!p||s.dead)return;
 const T=distanceText27543,a=distanceActs27543(p),opts=[a.write,a.call,a.trip].filter(Boolean);
 const partner=currentPartner()?.id===p.id&&!p.cohabit&&typeof householdMenu54==='function';
 if(partner)opts.push({label:thoughtLabels2771?.distanceMove||'Обсудить, кто к кому переедет',fn:()=>householdMenu54()});
 const x=verbs27543(a);
 show(T.title+p.name,placeLine27543(p)+'\n'+T.offline+(x?' '+T.can.replace('{X}',x):''),opts);
}
meetingsMenu53=function(id,...rest){
 const p=living(id);
 if(p&&s&&!s.dead&&far27543(p))return distanceMenu27543(id);
 return distanceBase27543.meetingsMenu53.call(this,id,...rest);
};

// ---------- Причина серых встреч ----------
function apart27543(p){
 const T=distanceText27543;
 if(!p?.alive)return T.gone;
 if(p.country!==s.country)return T.otherCountry.replace('{N}',p.name).replace('{W}',typeof inCountry27536==='function'?inCountry27536(p.country):'в другой стране');
 if(far27543(p))return T.otherCity.replace('{N}',p.name);
 return '';
}
meetingWhy53=function(p,kind,...rest){
 const why=distanceBase27543.meetingWhy53.call(this,p,kind,...rest);
 if(!Array.isArray(why)||!s)return why;
 return why.map(w=>oneCity27543.includes(w)&&!s.dead?apart27543(p)||w:w);
};

// ---------- Мысли о человеке далеко ----------
const distanceSrc27543=['friend','child','grandchild','parent'];
if(distanceBase27543.acts2771)acts2771=function(cur,...rest){
 const list=distanceBase27543.acts2771.call(this,cur,...rest);
 try{
  if(!cur||!distanceSrc27543.includes(cur.src)||!Array.isArray(list)||!list.length)return list;
  const p=cur.pid!=null?living(cur.pid):null;
  if(!p||!far27543(p))return list; // в вашем городе — прежнее «Связаться» → meetingsMenu53
  const a=distanceActs27543(p);
  const order=cur.src==='friend'?['write','call','trip']:cur.src==='parent'?['trip','call','write']:['call','trip','write'];
  const picked=order.map(k=>a[k]).filter(o=>o&&!o.disabled).slice(0,2);
  if(!picked.length)return list;
  const done=typeof answered27536==='function'?answered27536:null;
  return picked.map(o=>({...o,fn:(...x)=>{try{done&&done(cur);}catch(e){}return o.fn(...x);}}));
 }catch(e){console.error(e);return list;}
};
