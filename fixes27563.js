'use strict';
// Сборка 275.63 «Сверка №6»: находки трёх проверяющих (деньги и время, сохранения и продолжение, экран и тексты).
// Последним перед bootstrap61.js (после fixes27562.js): все обёртки — внешние. Точечные правки в старых файлах помечены
// «275.63» (aging58.js, family-travel53.js, continue274.js, offline-game.js, display269.js, events54.js, prof295.js,
// trajectory16.js, fixes27562.js). Тест — tools/verify27563_sverka.js (BASE=1 — без этого файла).
// Деньги и время:
//  A1. Пенсия после назначения больше не уменьшается: месяцы работы или дела после назначения (end283 копит стаж и
//      заработок и после st.ret) учитываются, только если поднимают пенсию. При назначении — снимок стажа
//      (st.ret.rec27563, ставит end283 до первого месяца после назначения), пенсия = большее из «по снимку» и «по
//      нынешнему стажу» — обе через ту же pensionCalc283 (и индекс правила страны 294), так что прогноз = факт.
//  A2. «Уход за родными» (275.61 «всегда оплачивать»): строка и списание — по одному кругу людей (aging58 agingMonth58
//      проходит и тех, у кого есть решение 275.61 или договорённость за ваш счёт); договорённость «оплачивать» идёт за
//      ценой (carePaid27561 сверяет и сумму): окно «Стало труднее», строка, кнопка «Нанять помощника» и списание — одна
//      сумма и с индексом цен.
//  A3. Время не стоит без окна: (а) очередь, событие из которой внутренняя обёртка разобрала без окна (romance,
//      отклик trajectory16), — ход возвращается, как после выбора; (б) происшествие, поломка, инициатива близкого,
//      уведомление life61, болезнь ребёнка останавливали время, не запомнив, что оно шло: после ответа оно стояло. Теперь
//      запоминается сам пункт (s.clock.stop27563): время стоит, пока на него не ответили, потом идёт (не resumeAfterChoice —
//      его съедали шлюз, resolvePending и любое другое окно);
//      (в) поломка чужой (родительской) машины больше не случается — окна и пункта у неё не было.
//  A4. monthlyBudget у живущего с родителями — по деньгам родителей после зачисления месяца (как household27514 с
//      275.30); прогноз на полгода переносит деньги родителей из месяца в месяц (как деньги партнёра).
// Сохранения и продолжение:
//  B1. Продолжение за взрослого, который будет жить с тем, кто жил с умершим (вдовец-отец, партнёр): питомцы умершего
//      остаются дома у этого человека, а не уходят к бабушке (defaultPetHome58).
// Экран и тексты:
//  C1. Окно секции ребёнка: разбор недели — в «Подробнее», наверху коротко «Не помещается: нужно N ч и ещё N ч отдыха,
//      свободно N ч.»; подсказка уговора об оценках короче; у порогов — только шанс; в группе «Порог оценок» подпись без
//      «Порог · » (только отображение: подписи вариантов и choose(i) прежние).
//  C2. ё в списках, которые окна дописывают после show() (petInsert38: «Где учиться» — «Монтажёр», «Звукорежиссёр»).
//  C3. «Цены и зарплаты»: даты индексации — «в декабре 2083», пенсии — без двойных тире, вклад под 0% — «процентов не
//      даёт»; стаж меньше полного — «…, для полной пенсии нужно 40 лет».
//  C4. Прогноз на полгода: ячейка изменения не переносится.
//  C6. «На время поездки · Кличка» на узком экране — без картинки.
//  C8. «Имя · возраст и помощь»: таблица «Возраст и самостоятельность» — в «Подробнее», наверху помощь и договорённость.
//  C9. «Отпуск закончился»: «Усталость снизилась на 6 пунктов».
// Случайные числа игры не тратятся.

const B27563={end283:typeof end283==='function'?end283:null,pensionCalc283:typeof pensionCalc283==='function'?pensionCalc283:null,
 carePaid27561:typeof carePaid27561==='function'?carePaid27561:null,resolvePending,toggleClock,settleChoice,
 monthlyBudget,forecast27514:typeof forecast27514==='function'?forecast27514:null,household27514:typeof household27514==='function'?household27514:null,
 finishTransform274:typeof finishTransform274==='function'?finishTransform274:null,
 createBreakdown27371:typeof createBreakdown27371==='function'?createBreakdown27371:null,
 clubRequestMenu27526:typeof clubRequestMenu27526==='function'?clubRequestMenu27526:null,
 elderMenu58:typeof elderMenu58==='function'?elderMenu58:null,petInsert38:typeof petInsert38==='function'?petInsert38:null,
 courseWhat295:typeof courseWhat295==='function'?courseWhat295:null,travelEndMonth52:typeof travelEndMonth52==='function'?travelEndMonth52:null,
 show};

function plural27563(n,one,few,many){const a=Math.abs(n)%100,b=a%10;return a>10&&a<20?many:b===1?one:b>=2&&b<=4?few:many;}

// ======================= A1. Пенсия после назначения не уменьшается =======================
function retRec27563(st){const r=st?.ret?.rec27563;return r&&typeof r==='object'?r:null;}
if(B27563.end283)end283=function(st,...rest){
 // Снимок стажа на назначение — до того, как end283 прибавит месяц после назначения (у старого сохранения — на первый
 // месяц после обновления: то, что уже накопилось, не вернуть, но дальше пенсия не падает).
 try{if(st?.ret&&!retRec27563(st))st.ret.rec27563=JSON.parse(JSON.stringify(st.rec||{}));}catch(e){console.error(e);}
 return B27563.end283.call(this,st,...rest);
};
if(B27563.pensionCalc283)pensionCalc283=function(o={},...rest){
 const now=B27563.pensionCalc283.call(this,o,...rest);
 try{
  const st=typeof st283==='function'?st283():null,r0=retRec27563(st);
  if(!st||!r0||!now)return now;
  const keep=st.rec;let was=null;
  st.rec=r0;
  try{was=B27563.pensionCalc283.call(this,o,...rest);}finally{st.rec=keep;}
  if(was&&was.amount>now.amount+.004){
   // Сумма — по снимку, стаж на экране («Пенсия и пособия», текст пенсии) — нынешний: месяцы после назначения не пропадают.
   was.held27563=true;was.now27563=now.amount;was.rec27563Months=was.months;if(Number.isFinite(now.months))was.months=now.months;return was;
  }
 }catch(e){console.error(e);}
 return now;
};

// ======================= A2. Уход за родными: договорённость идёт за ценой =======================
if(B27563.carePaid27561)carePaid27561=function(p,a,need=a?.need,...rest){
 if(!B27563.carePaid27561.call(this,p,a,need,...rest))return false;
 try{
  // Цена договорённости — по нынешним ценам (индекс 294): старая сумма — новая договорённость на те же часы.
  const fee=countries[p.country].cost*.004*need,c=a.care;
  return Math.abs((+c.fee||0)-fee)<=Math.max(.01,fee*1e-6);
 }catch(e){return true;}
};

// ======================= A3. Время не стоит без окна =======================
function resume27563(){
 const x=s?.clock;if(!x)return;
 window.__gateRestore277=1;
 try{x.running=!s.dead;}finally{window.__gateRestore277=0;}
 x.resumeAfterChoice=false;x.choiceActive=false;
}
// Пункты, которые остановили идущее время (б): s.clock.stop27563=[{kind,id}, …] — несколько, если за ход их пришло
// несколько (уведомление и следом инициатива). Держат время, пока хоть на один не ответили: пункт ещё «Ожидает
// ответа» (decisionActive24), не решён (status 'offered') и не отложен «×».
const KIND27563={createIncident56:'incident56',createBreakdown27371:'incident56',offerInitiative68:'initiative68',notice61:'life61',beginChildIllness55:'child55'};
function stops27563(){const x=s?.clock?.stop27563;return Array.isArray(x)?x:x&&x.kind?[x]:[];}
function holdOne27563(st){
 try{
  const ref={kind:st.kind,id:st.id};
  if(!decisionActive24(ref))return false;
  const q=decisionRecord24(ref);
  if(typeof snoozed270==='function'&&snoozed270(ref,q))return false; // «×» — отложили: тоже ответ
  return !q||q.status==null||q.status==='offered';
 }catch(e){return false;}
}
function holds27563(){
 const L=stops27563();if(!L.length||!s||s.dead)return false;
 const keep=L.filter(holdOne27563);
 if(keep.length!==L.length){if(keep.length)s.clock.stop27563=keep;else delete s.clock.stop27563;}
 return keep.length>0;
}
// (а) Очередь разобрана без окна (событие выбросила внутренняя обёртка): ход — как после выбора (settleChoice).
// Посреди выбора (ответ окна сам зовёт resolvePending) — не здесь: ход вернёт settleChoice после choose.
resolvePending=function(...args){
 const out=B27563.resolvePending.apply(this,args);
 try{
  if(s&&s.clock&&!s.dead&&!s.pending.length&&!$('#modal').open&&!(typeof selectingChoice!=='undefined'&&selectingChoice)){
   if(holds27563()){if(s.clock.running)s.clock.running=false;}
   else if(!s.clock.running&&s.clock.resumeAfterChoice)resume27563();
  }
 }catch(e){console.error(e);}
 return out;
};
// (б) Остановка времени при появлении пункта или окна: время шло (или пошло бы после окна) — запомнить пункт; ход
// вернётся, когда на него ответят (settleChoice), а не после любого окна. resumeAfterChoice здесь не ставится: его
// съедают шлюз 277b, resolvePending и settleChoice любого другого окна — время шло, а пункт висел без ответа.
function keepRun27563(name){
 const base=window[name];if(typeof base!=='function')return;
 window[name]=function(...args){
  let was=false;try{was=!!(s?.clock&&(s.clock.running||s.clock.resumeAfterChoice||holds27563()));}catch(e){}
  const out=base.apply(this,args);
  try{if(was&&s?.clock&&!s.clock.running&&!s.dead&&out&&out.id&&KIND27563[name])s.clock.stop27563=[...stops27563(),{kind:KIND27563[name],id:out.id}].slice(-12);}catch(e){}
  return out;
 };
}
// (в) Поломка в дороге — только своей машины (у родительской не было ни окна, ни пункта).
if(B27563.createBreakdown27371)createBreakdown27371=function(v,...rest){
 if(v&&v.owner&&v.owner!=='player')return null;
 return B27563.createBreakdown27371.call(this,v,...rest);
};
for(const name of ['createIncident56','createBreakdown27371','offerInitiative68','notice61','beginChildIllness55'])keepRun27563(name);
// Выбор закончен: пункт, который остановил время, ещё ждёт ответа — время стоит (даже если окно до него обещало ход);
// ответили — время идёт дальше, как шло до пункта.
settleChoice=function(...args){
 const out=B27563.settleChoice.apply(this,args);
 try{
  if(stops27563().length&&!s.dead&&!$('#modal').open&&!s.pending.length){
   const was=s.clock.running;
   if(holds27563())s.clock.running=false;
   else{delete s.clock.stop27563;if(!s.clock.running){resume27563();clockCarry=0;clockStamp=Date.now();}}
   if(s.clock.running!==was){save();render();}
  }
 }catch(e){console.error(e);}
 return out;
};
// Своя пауза игрока: запомненное «время шло» и пункт-остановка после неё не действуют (иначе окно после паузы снова
// пустило бы время).
toggleClock=function(...args){
 const had=!!s?.pending?.length;
 const out=B27563.toggleClock.apply(this,args);
 try{if(s?.clock&&!had&&!s.pending.length&&!$('#modal').open)s.clock.resumeAfterChoice=false;if(s?.clock)delete s.clock.stop27563;}catch(e){}
 return out;
};

// ======================= A4. Живёте у родителей: их деньги после зачисления месяца =======================
// Доход родителя за месяц — как familyMonthly17 со своими обёртками (fixes27530 household27514).
function parentCredit27563(p,cash){
 const a=p?.finance17;if(!a)return Math.max(0,cash);
 const b=p.bio27;let ratio=b?(b.job?.incomeRatio??b.pension??0):a.incomeRatio;
 if(b?.job&&typeof family54==='function'&&typeof leaveValid54==='function'&&family54().leaves.some(l=>l.person===p.id&&leaveValid54(l)))ratio*=.65;
 const income=countries[p.country].wage*ratio/12,expenses=countries[p.country].cost*a.expenseRatio/12+a.obligations;
 return typeof wallet308==='function'?wallet308(p,cash,income,expenses):Math.max(0,cash+income-expenses); // 308: как familyMonthly17
}
monthlyBudget=function(...args){
 const b=B27563.monthlyBudget.apply(this,args);
 try{
  if(b&&s&&!s.dead&&s.age>=18&&typeof parentLiving17==='function'&&typeof household27514==='function'){
   const deal=parentLiving17(),p=deal?living(deal.parentId):null,corr=deal?c().cost*(.55-deal.personalRatio)/12:0;
   if(p&&corr>0){
    // family17 вычел нехватку по деньгам родителя до месяца; месяц сначала зачисляет им доход.
    const before=Math.min(corr,parentAvailable17(p)),x=s.clock,T=x.ticks;let after=before;
    try{x.ticks=T+1;after=+household27514().support||0;}finally{x.ticks=T;}
    const d=after-before;
    if(Number.isFinite(d)&&Math.abs(d)>.004){b.cost-=d;if(Number.isFinite(b.free))b.free+=d;b.parents27563=d;}
   }
  }
 }catch(e){console.error(e);}
 return b;
};
let fcPar27563=null;
if(B27563.forecast27514)forecast27514=function(...args){
 let st=null;
 try{
  const deal=s&&!s.dead&&s.age>=18&&typeof parentLiving17==='function'?parentLiving17():null,p=deal?living(deal.parentId):null;
  if(p&&p.finance17&&typeof parents17==='function'&&parents17().includes(p))st={p,cash:{[s.clock.ticks+1]:p.privateCash}};
 }catch(e){}
 const keep=fcPar27563;fcPar27563=st;
 try{return B27563.forecast27514.apply(this,args);}finally{fcPar27563=keep;}
};
if(B27563.household27514)household27514=function(...args){
 const st=fcPar27563,t=s?.clock?.ticks;
 if(!st||!Object.prototype.hasOwnProperty.call(st.cash,t))return B27563.household27514.apply(this,args);
 const p=st.p,keep=p.privateCash;let out;
 p.privateCash=st.cash[t];
 try{out=B27563.household27514.apply(this,args);}finally{p.privateCash=keep;}
 try{
  if(!Object.prototype.hasOwnProperty.call(st.cash,t+1)){
   const fx=typeof fxRate86==='function'?fxRate86(p.country)||1:1;
   st.cash[t+1]=Math.max(0,parentCredit27563(p,st.cash[t])-(+out?.support||0)/fx)+(+out?.rent||0)/fx; /* аренда, которую герой платит родителю (finance40 settleHousehold40) */
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= B1. Питомцы умершего остаются у того, кто жил с ним =======================
function livedWithDead27563(O,X){
 const h=O?.housing||{},ox=(O?.people||[]).find(p=>p&&p.id===X.id);
 if(!ox)return false;
 const same=(ox.city18||h.city||'')===(h.city||'')&&ox.country===O.country;
 return same&&!!(ox.role==='Партнер'&&ox.cohabit||h.occupant===X.id||ox.married&&ox.role==='Партнер');
}
function keeperPets27563(G,O,D){
 const z=G.estates58;if(!z||!D||typeof homeKeepers27553!=='function')return [];
 G.pets??=[];
 const lines=[];
 for(const {p:X,kind} of homeKeepers27553(G)){
  if(!livedWithDead27563(O,X))continue;
  const names=[];
  for(const q of z.petOffers||[]){
   if(q.person!==D.id||q.will27582)continue; /* 275.82: питомец по завещанию — у того, кому завещан */
   const r=(z.pets||[]).find(r=>r.id===q.record);
   if(!r?.pet?.alive||r.owner==='player'||r.owner===X.id||/^withPlayer/.test(r.status||'')||!['rehomed','owned','waiting'].includes(r.status))continue;
   if(G.pets.some(p=>p.id===r.pet.id)||G.pets.filter(p=>p&&p.alive).length>=5)continue;
   const pet=r.pet;
   r.owner=X.id;r.status='withPlayer291';q.status='accepted';q.keeper27563=X.id;
   pet.household183={owner:X.id,keeper:X.id,payer:X.id,country:G.country,city:G.housing.city};
   pet.owner291=1;if(kind==='partner')pet.fromPartner291=X.id;else pet.parent291=X.id;
   // Запись defaultPetHome58 («живёт у новой хозяйки: бабушка» / «передан в приют») — неправда: питомец остался дома.
   const notes=[...(pet.notes||[])];
   if(/^(После утраты владельца живёт |Передан в приют для устройства\.)/.test(String(notes[notes.length-1]||'')))notes.pop();
   pet.notes=[...notes,'После утраты хозяина остался дома.'];
   G.pets.push(pet);names.push(pet.name);
  }
  if(names.length){
   const R=typeof roleGenitive268==='function'?roleGenitive268(X):'близкого';
   lines.push((names.length>1?'Питомцы остаются дома: ':'Питомец остаётся дома: ')+names.join(', ')+'. Теперь '+(names.length>1?'они':'он')+' у '+R+' — '+X.name+'.');
  }
 }
 if(lines.length){
  const e=(G.log||[]).find(e=>e&&e.title==='История семьи продолжается');
  if(e)e.text=String(e.text||'').trim()+' '+lines.join(' ');
 }
 return lines;
}
if(B27563.finishTransform274)finishTransform274=function(F,O,R,D,...rest){
 const out=B27563.finishTransform274.call(this,F,O,R,D,...rest);
 const G=out&&typeof out==='object'&&out.people?out:F;
 const prev=s;s=G;
 try{keeperPets27563(G,O,D);}catch(e){console.error(e);}finally{s=prev;}
 return out;
};

// ======================= C1. Окно секции ребёнка =======================
function shortFit27563(p,type,old){
 const fit=clubFit27526(p,type);
 if(!fit||!Number.isFinite(fit.need))return old;
 return 'Не помещается: нужно '+fit.need+' ч'+(fit.more?' и ещё '+fit.more+' ч отдыха':'')+', свободно '+fit.free+' ч.'+
  (/Даже вместо одной из секций неделя не сойдётся\./.test(old)?' Даже вместо одной из секций неделя не сойдётся.':'');
}
function moreHtml27563(lines){
 return '<details class="more273 more27563"><summary>Подробнее</summary><div class="more-body27563">'+lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'</div></details>';
}
function afterText27563(html){
 const d=$('#modal'),pEl=d?.querySelector(':scope > p');
 if(pEl)pEl.insertAdjacentHTML('afterend',html);
 else{const o=d?.querySelector('.options');if(o)o.insertAdjacentHTML('beforebegin',html);else d?.insertAdjacentHTML('beforeend',html);}
}
function gradesHint27563(p,q){
 const g=grades27561(p),min=thr27561(g,dOf27561(q.id)),need=Math.max(0,min-g),M=months27561(need),ch=chance27561(p,need,q.type,true);
 const worn=worn27561(p,q.type),W=week27526,when=inMonth273(tick27561()+M);
 return 'Сейчас '+g+'/100. Подтянуть до '+min+': проверка '+when+', шанс '+pct27561(ch)+
  (worn?' — '+(worn.over?'неделя забита':'ребёнок будет выматываться')+', секция, скорее всего, встанет на паузу. Дальше проверка раз в три месяца весь год.'
   :'. Дальше проверка раз в три месяца весь год: оценки ниже '+min+' или усталость от '+W.gradesTired+'/100 — секция на паузе.');
}
if(B27563.clubRequestMenu27526)clubRequestMenu27526=function(q,...rest){
 const p=q&&living(q.person),old=show;let done=false,more=null;
 const tmp=function(title,text,opts,...more2){
  if(!done&&p&&typeof text==='string'&&/(^|\n)Неделя ребёнка:/.test(text)){
   done=true;
   try{
    const lines=text.split('\n'),extra=[];
    const wi=lines.findIndex(l=>l.startsWith('Неделя ребёнка:')),ni=lines.findIndex(l=>l.startsWith('Не помещается: нужно '));
    if(wi>=0)extra.push(lines[wi]);
    if(ni>=0){extra.push(lines[ni]);lines[ni]=shortFit27563(p,q.type,lines[ni]);}
    text=lines.filter((l,i)=>i!==wi).join('\n');
    more=extra;
    if(Array.isArray(opts))opts=opts.map(o=>{
     if(!o)return o;
     if(o.thr27561){const m=/около (\d+)%/.exec(String(o.hint||''));return m?{...o,hint:(o.on27561?'выбрано · ':'')+'шанс около '+m[1]+'%'}:o;}
     if(/^Согласиться с условием · оценки не ниже /.test(String(o.label||''))&&p.school&&typeof grades27561==='function')return {...o,hint:gradesHint27563(p,q)};
     return o;
    });
   }catch(e){console.error(e);}
  }
  const out=old.call(this,title,text,opts,...more2);
  if(more&&more.length){try{afterText27563(moreHtml27563(more));}catch(e){console.error(e);}more=null;}
  return out;
 };
 show=tmp;
 try{return B27563.clubRequestMenu27526.call(this,q,...rest);}finally{if(show===tmp)show=old;}
};
// Подписи в группе «Порог оценок» — без «Порог · » (только на экране: текст кнопки и choose(i) прежние).
function thrShort27563(){
 for(const b of document.querySelectorAll('#modal .thr27561-row button')){
  if(b.dataset.s27563)continue;
  const t=(typeof optLabel273==='function'?optLabel273(b):b.textContent).trim(),short=t.replace(/^Порог · /,'');
  if(short===t)continue;
  b.dataset.s27563=short;b.classList.add('s27563');b.setAttribute('aria-label',short);
 }
}

// ======================= C2. ё в дописанных списках =======================
if(B27563.petInsert38)petInsert38=function(...args){
 const out=B27563.petInsert38.apply(this,args);
 try{if(typeof yoScreen269==='function')yoScreen269(document.getElementById('modal'));}catch(e){}
 return out;
};

// ======================= C3. «Цены и зарплаты», стаж =======================
if(typeof stazh283==='function')stazh283=function(m,full){
 const f=Math.round(fin283(full));
 return f>0&&m>=f*12?yearsWord283(m)+', для полной хватает '+years(f):yearsWord283(m)+(f>0?', для полной пенсии нужно '+years(f):'');
};
const penHow27563={jp:'по ценам или по зарплатам, смотря что выросло меньше',max:'по ценам или по зарплатам, смотря что выросло больше',
 triple:'по самому большому из трёх: рост цен, рост зарплат или 2,5%','wage-':'по зарплатам, чуть медленнее их роста',plus:'по ценам и части роста зарплат'};
if(typeof pricesText294==='function')pricesText294=function(){
 const cc=s.country,Y=s.year,a=anchor294(),parts=[];
 if(Y>a&&!off294())parts.push('За '+(Y-1)+' год цены '+(piLast294(cc,Y)>=0?'+':'−')+pctText294(Math.abs(piLast294(cc,Y)))+'%, средняя зарплата '+(wLast294(cc,Y)>=0?'+':'−')+pctText294(Math.abs(wLast294(cc,Y)))+'%.');
 else parts.push('Цены и зарплаты меняются раз в год, в январе.');
 const j=s.job;
 if(j&&Number.isFinite(j.salary)&&!off294()){
  const cc2=jobCc294(j),r={T:s.clock.ticks,m:s.clock.month,y:s.year},keep=rest294;rest294=r;
  try{
   const tt=j.idx294&&j.idx294.cc===cc2?j.idx294.t:r.T+1,next=nextStep294(cc2,tt),last=j.idx294?.last;
   const how=': вслед за ценами и примерно на '+Math.round(inflation294Salary.k*100)+'% того, насколько вырос средний заработок.';
   const often=next-tt===6?'раз в полгода':'раз в год';
   parts.push('Зарплату подтягивают '+often+'. '+(last&&last.pct>.05?'Прошлая индексация — +'+pctText294(last.pct)+'% в '+monthLabel294(last.t).prep+', следующая — в '+monthLabel294(next).prep+how
    :'Следующая индексация — в '+monthLabel294(next).prep+how));
  }finally{rest294=keep;}
 }
 const q=lease294();
 if(q&&Number.isFinite(q.rent)&&!off294()){
  const cap=rentCap294(q.country||cc);
  parts.push('Аренда по договору растёт раз в год по ценам'+(Number.isFinite(cap)?', не больше чем на '+pctText294(cap*100)+'% по закону':'')+'.');
 }
 const st=s.pension283,pr=inflation294Data[cc]?.pen;
 if(st?.ret&&pr){
  const mm=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
  const how=pr.k==='lin'?(pr.w>0&&pr.c>0?'по ценам и зарплатам':pr.w>0?'по зарплатам':'по ценам'):penHow27563[pr.k]||'по ценам';
  const ms=pr.m?.map(m=>mm[m-1])||[],when=ms.length>1?ms.slice(0,-1).join(', ')+' и '+ms[ms.length-1]:ms[0];
  parts.push(pr.k==='none'||!pr.m?.length?'Пенсию '+inCountry27536(cc)+' не пересчитывают: с годами она стоит меньше.'
   :ms.length>1?'Пенсию пересчитывают в '+when+' '+how+'; рост за год делится между ними поровну.'
   :(pr.k==='triple'?'Пенсию пересчитывают каждый год в '+when+' — '+how+'.':'Пенсию пересчитывают каждый год в '+when+': '+how+'.'));
 }
 if(depOn294()){
  const r=pctText294(dep294(cc));
  parts.push(r==='0'||+String(r).replace(',','.')===0?'Вклад сейчас процентов не даёт.'
   :'Проценты по вкладу — '+r+'% годовых на деньги сверх запаса на 3 месяца расходов'+((typeof taxRate266==='function'?taxRate266():0)>0?'; налог с них — '+Math.round(taxRate266()*100)+'% в конце года.':'; налога на них нет.') /* 388: «налог 0%» не пишется */);
 }
 {const o=owedNow294();if(o>0)parts.push('Налог с процентов ещё не оплачен: '+money(o)+'. Его спишут, как только на счёте появятся деньги.');}
 return parts.join(' ');
};

// ======================= C5. Курс или колледж с тем же названием =======================
if(B27563.courseWhat295)courseWhat295=function(p,...rest){
 try{
  const sp=courseSpec295(p),cs=collegeSpec295(p),a=sp?specName295(sp):p.title,b=cs?specName295(cs):'';
  if(b&&a===b)return 'курс или диплом колледжа «'+a+'»';
 }catch(e){}
 return B27563.courseWhat295.call(this,p,...rest);
};

// ======================= C8. «Имя · возраст и помощь» =======================
if(B27563.elderMenu58)elderMenu58=function(id,...rest){
 const old=show;let done=false,full=null;
 const tmp=function(title,text,opts,...more){
  if(!done&&String(title).endsWith(' · возраст и помощь')&&nextDetail20?.sections?.length){
   done=true;
   try{
    full=nextDetail20;
    const rows=(full.sections[0]?.rows||[]).filter(r=>r&&(r.label==='Помощь в быту'||r.label==='Договорённость'));
    nextDetail20=rows.length?{...full,sections:[section20('Сейчас',rows)]}:full;
    if(!rows.length)full=null;
   }catch(e){console.error(e);full=null;}
  }
  const out=old.call(this,title,text,opts,...more);
  if(full){
   try{
    const d=$('#modal'),html='<details class="more273 more27563"><summary>Подробнее</summary><div class="more-body27563">'+renderDetail20(full.sections)+'</div></details>';
    const o=d?.querySelector('.options');if(o)o.insertAdjacentHTML('afterend',html);else d?.insertAdjacentHTML('beforeend',html);
   }catch(e){console.error(e);}
   full=null;
  }
  return out;
 };
 show=tmp;
 try{return B27563.elderMenu58.call(this,id,...rest);}finally{if(show===tmp)show=old;}
};

// ======================= C9. «Отпуск закончился»: усталость в пунктах =======================
if(B27563.travelEndMonth52)travelEndMonth52=function(...args){
 const head=s?.log?.[0];
 const out=B27563.travelEndMonth52.apply(this,args);
 try{
  for(const e of (s?.log||[]).slice(0,6)){
   if(e===head)break;
   if(!e||e.title!=='Отпуск закончился'||typeof e.text!=='string'||e.pts27563)continue;
   e.text=e.text.replace(/(Усталость (?:снизилась|выросла) на )(\d+)(?! пункт)/,(m,a,n)=>a+n+' '+plural27563(+n,'пункт','пункта','пунктов'));
   e.pts27563=1;
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= Экран: обёртка show =======================
show=function(title,text,opts,...rest){
 const out=B27563.show.call(this,title,text,opts,...rest);
 try{thrShort27563();}catch(e){}
 try{
  // C6: на узком экране у окна ухода за питомцем на время поездки — без картинки (она занимала весь первый экран).
  const d=document.getElementById('modal');
  if(d)d.classList.toggle('petcare27563',/^На время поездки · /.test(String(title||'')));
 }catch(e){}
 return out;
};
try{
 const css=document.createElement('style');
 css.textContent=[
  /* C1: подпись в группе «Порог оценок» — короче, текст кнопки прежний */
  '#modal .thr27561-row button.s27563{font-size:0}',
  '#modal .thr27561-row button.s27563::before{content:attr(data-s27563);font-size:12px}',
  '#modal details.more27563 .more-body27563 p{margin:0 0 8px;font-size:13px;line-height:1.5;color:var(--muted)}',
  /* C4: изменение за месяц в прогнозе — одной строкой */
  '#modal .fc27514 .d27514{white-space:nowrap}',
  /* C6 */
  '@media (max-width:400px){#modal.petcare27563 .pet-art38{display:none}}'
 ].join('\n');
 document.head.appendChild(css);
}catch(e){}
