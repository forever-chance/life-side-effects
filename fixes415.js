'use strict';
// Сборка 415 «Заметное игроку» — точечные исправления бэклога после 413 (до запуска 29.12). Данные — fixes415-data.js.
// Меняет ход жизни (под navigator.webdriver — только с window.__fix415On; тесты прежних сборок побайтово; у игрока — всегда):
//  1. Переезд семьи 275.29 (beginFamilyMove17): родители задумывают переезд, только если денег хватает с запасом
//     (cfg415.move.margin × цена переезда и перевозки питомцев); не хватает — переезда нет, ребёнка (278.1) не спрашивают.
//     Нужная сумма сразу откладывается из кошельков родителей (s.fix415.mv) и возвращается им перед отъездом —
//     «Семья отложила переезд: недостаточно средств» после согласия ребёнка больше не случается.
//  3. Годовое охлаждение близости (game.js nextYear: −1 в своей стране, −3 в другой) — не у тех, кто живёт с вами, и не у
//     тех, с кем была связь за последний год. У остальных «Что изменилось» 351 называет причину (без флага).
//  4. Питомец, которого взял родитель (estates58 chooseNPCPet58), пока вы ребёнком живёте с ним, — живёт дома (s.pets,
//     keeper и payer — родитель, как подарок 67); уход платит родитель (settleFamilyPetCare183), прогноз его денег
//     (preMonth301) видит эту трату.
//  5. Конец срочного договора, сокращение по болезни, уход по праву работать: одна запись в истории работ (career18 дописывал
//     вторую — «employment-ended» — в тот же месяц).
//  6. Родители героя, заведённые до 335 (25% «гей» / 25% «би»): новая пара (adultSocial55) — по долям 335.
//  9. Старт с 18 лет: школьные языки — по школе, которую могли позволить родители (s.background: частная, оценки).
// Без флага (экран, тексты, журнал):
//  2. Журнал развилок 306 и «Траектория» — правки в forks306.js и oil39314.js (пометка 415).
//  3. «Что изменилось»: причина годового охлаждения, одинаковые строки с одной причиной — одной строкой.
//  7. Тексты без «игровой модели» — правки в rights31.js, safeguards68.js, game.js (about).
//  8. Трудовая история: окно «Трудовая история», карточка в «Моей работе», строка «Профессия» в профиле.
// Отрисовка не пишет в s, случайные числа игры не тратятся, верхних let/var нет.

const B415={};
for(const k of ['beginFamilyMove','completeFamilyMove17','autonomousMonth','adultSocial55','initSchoolLanguages73','preMonth301',
 'chgCardData351','bioRows','bioDetail','workOverview58','transformLife274','openEstate58','chooseNPCPet58'])B415[k]=typeof window[k]==='function'?window[k]:null;

function on415(){try{return !navigator.webdriver||!!window.__fix415On;}catch(e){return true;}}
function fin415(v){return Number.isFinite(+v)?+v:0;}
function fill415(t,o){return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]==null?'':String(o[k]));}
function st415(){return s.fix415??={v:415};}

// ======================= 1. Переезд семьи: деньги — заранее =======================
function famNeed415(parent,country){
 const from=parent.country;
 const group=s.people.filter(p=>p.alive&&p.country===from&&(['Мать','Отец'].includes(p.role)||['Брат','Сестра'].includes(p.role)&&p.age<18));
 const payers=group.filter(p=>['Мать','Отец'].includes(p.role));
 const cost=fin415(countries[from]?.cost)*.25*fxRate86(from);
 let pets=0;try{if(typeof familyPetMove183==='function')pets=fin415(familyPetMove183({participants:group.map(p=>p.id),from,country}));}catch(e){}
 const avail=new Map(payers.map(p=>[p.id,fin415(parentAvailable17(p))]));
 const have=payers.reduce((n,p)=>n+avail.get(p.id),0);
 // Части цены — по порядку, как разложит beginFamilyMove17; перевозку питомцев completeFamilyMove17 спишет только с того
 // родителя, кто затеял переезд, — его остаток после своей части и проверяется.
 let rem=cost,own=0;
 for(const p of payers){const a=Math.min(rem,avail.get(p.id));rem-=a;if(p.id===parent.id)own=a;}
 const initLeft=(avail.has(parent.id)?avail.get(parent.id):fin415(parentAvailable17(parent)))-own;
 return {cost,pets,have,payers,parent,initLeft};
}
function famShort415(N){
 const m=cfg415.move.margin;
 return N.have<(N.cost+N.pets)*m||N.pets>0&&N.initLeft<N.pets*m;
}
// Отложить цену переезда (части base — в валюте героя) и перевозку питомцев из кошельков родителей.
function hold415(m,N){
 const h=[],left=new Map();
 for(const p of N.payers)left.set(p.id,fin415(parentAvailable17(p)));
 const take=(p,amt)=>{
  if(!p||!(amt>0))return;
  const rate=fxRate86(p.country)||1,own=Math.min(fin415(p.privateCash),amt/rate);
  if(!(own>0))return;
  p.privateCash=fin415(p.privateCash)-own;left.set(p.id,Math.max(0,(left.get(p.id)||0)-own*rate));
  const e=h.find(x=>x.id===p.id);if(e)e.v+=own;else h.push({id:p.id,v:own,cc:p.country});
 };
 for(const a of m.parts||[])take(N.payers.find(p=>p.id===a.payer),fin415(a.amount));
 // Перевозка питомцев — с того, с кого её спишет completeFamilyMove17 (родитель, который затеял переезд).
 if(N.pets>0&&N.parent){if(!left.has(N.parent.id))left.set(N.parent.id,fin415(parentAvailable17(N.parent)));take(N.parent,N.pets);}
 if(h.length)st415().mv={id:m.id,h,t:s.clock?.ticks};
}
// Вернуть отложенное. Живому — в кошелёк; умершему — в его наследство (дело estates58 ещё оформляется — в деньги дела,
// дела ещё нет — в кошелёк: openEstate58 возьмёт их вместе с остальным); дело уже разделено или человека нет — тем, кто
// откладывал вместе с ним, иначе первому живому родителю.
function give415(S,e,amt,cc){
 const P=S.people||[],p=P.find(q=>q&&q.id===e.id),v=fin415(amt);if(!(v>0))return;
 if(p&&p.alive!==false){p.privateCash=fin415(p.privateCash)+v*(fxRate86(cc,p.country)||1);return;}
 const q=(S.estates58?.cases||[]).find(c=>c&&c.person===e.id&&c.status==='preparing');
 if(q){const k=fxRate86(cc,q.country)||1;q.cash=fin415(q.cash)+v*k;q.openingCash=fin415(q.openingCash)+v*k;return;}
 if(p&&!(S.estates58?.cases||[]).some(c=>c&&c.person===e.id)){p.privateCash=fin415(p.privateCash)+v*(fxRate86(cc,p.country)||1);return;}
 const z=S.fix415?.mv,alt=(z?.h||[]).map(x=>P.find(q=>q&&q.id===x.id)).find(q=>q&&q.alive!==false)||
  P.find(q=>q&&q.alive!==false&&['Мать','Отец'].includes(q.role));
 if(alt)alt.privateCash=fin415(alt.privateCash)+v*(fxRate86(cc,alt.country)||1);
}
function release415(S){
 const z=S?.fix415?.mv;if(!z)return false;
 for(const e of z.h||[])give415(S,e,e.v,e.cc);
 delete S.fix415.mv;return true;
}
if(B415.beginFamilyMove)beginFamilyMove=function(parent,country,...a){
 if(!on415()||!s||s.dead||!parent?.alive||country===parent.country||s.family17?.familyMove)return B415.beginFamilyMove.call(this,parent,country,...a);
 let N=null;try{N=famNeed415(parent,country);}catch(e){console.error(e);}
 // Денег не хватает с запасом — переезд не задумывают (раньше: «Родители готовят переезд», вопрос ребёнку, через год —
 // «Семья отложила переезд: недостаточно средств»). Подождут: через год попробуют снова (275.29).
 if(N&&famShort415(N))return;
 const before=s.family17?.familyMove?.id;
 const out=B415.beginFamilyMove.call(this,parent,country,...a);
 try{const m=s.family17?.familyMove;if(N&&m&&m.id!==before&&!s.fix415?.mv)hold415(m,N);}catch(e){console.error(e);}
 return out;
};
if(B415.completeFamilyMove17)completeFamilyMove17=function(t,...a){
 try{const z=s?.fix415?.mv;if(z&&(!t||t.moveId===z.id))release415(s);}catch(e){console.error(e);}
 return B415.completeFamilyMove17.call(this,t,...a);
};

// Умер тот, у кого отложено, или родитель, чей питомец живёт у вас дома, — до того как дело о наследстве зафиксирует деньги
// и имущество: отложенное — снова в его кошелёк (уйдёт в наследство, а не пропадёт), питомец — снова «его» (статус owned),
// чтобы openEstate58 предложил его наследникам, как любого питомца умершего.
if(B415.openEstate58)openEstate58=function(id,...a){
 try{
  if(id!=='player'&&s&&Array.isArray(s.people)){
   const z=s.fix415?.mv,e=z?.h?.find(x=>x&&x.id===id),p=s.people.find(q=>q&&q.id===id);
   if(e&&p&&!(s.estates58?.cases||[]).some(c=>c&&c.person===id)){
    p.privateCash=fin415(p.privateCash)+fin415(e.v)*(fxRate86(e.cc,p.country)||1);
    z.h=z.h.filter(x=>x!==e);if(!z.h.length)delete s.fix415.mv;
   }
   if(on415()){
    const E=s.estates58;
    for(const r of E?.pets||[]){
     if(!r||r.owner!==id||r.status!=='withPlayer291'||!r.pet?.alive||r.pet.parent291!==id)continue;
     const i=(s.pets||[]).findIndex(q=>q&&q.id===r.pet.id);if(i<0)continue;
     s.pets.splice(i,1);r.status='owned';
    }
   }
  }
 }catch(e){console.error(e);}
 return B415.openEstate58.call(this,id,...a);
};
// Родитель держит не больше двух питомцев (chooseNPCPet58) — и тех, что живут у вас дома, тоже.
if(B415.chooseNPCPet58)chooseNPCPet58=function(p,...a){
 try{
  if(on415()&&p&&s.estates58&&s.estates58.pets.filter(r=>r&&r.owner===p.id&&['owned','withPlayer291'].includes(r.status)&&r.pet?.alive).length>=2)return false;
 }catch(e){console.error(e);}
 return B415.chooseNPCPet58.call(this,p,...a);
};

// ======================= 3. Годовое охлаждение близости =======================
// Последняя связь — только записанная (без запасного «сейчас» 275.27).
function lastContact415(p){
 let t=-Infinity;const take=v=>{if(Number.isFinite(v))t=Math.max(t,v);};
 take(p?.social17?.last);take(p?.contactTick05);take(p?.personalLast27527);take(p?.return27527);take(p?.write27543);
 const T=fin415(s?.clock?.ticks);
 if(Number.isFinite(p?.lastVisit)&&p.lastVisit>1000&&Number.isFinite(s?.year))take(T-(s.year-p.lastVisit)*12);
 return t;
}
function warm415(p){
 if(!p||!p.alive)return false;
 try{if(typeof livesWith75==='function'&&livesWith75(p))return true;}catch(e){}
 if(s.housing?.occupant===p.id)return true;
 try{if(typeof ownChild53==='function'&&ownChild53(p)&&p.age<18&&typeof childLocal55==='function'&&childLocal55(p))return true;}catch(e){}
 // Взрослый ребёнок, который ещё живёт с вами (план 303 есть, съезда не было), брат или сестра до 18, пока вы у родителей.
 try{if(typeof ownChild53==='function'&&ownChild53(p)&&p.age>=18){const r=s.parents303?.kids?.[p.id];if(r&&r.out==null&&r.plan!=null)return true;}}catch(e){}
 try{if(s.housing?.mode==='parents'&&['Брат','Сестра'].includes(p.role)&&p.age<18&&typeof local303==='function'&&local303(p))return true;}catch(e){}
 return lastContact415(p)>=fin415(s.clock?.ticks)-cfg415.cool.months;
}
if(typeof timeBase==='object'&&timeBase&&typeof timeBase.nextYear==='function'){
 const B=timeBase.nextYear;
 timeBase.nextYear=function(...a){
  let pre=null;const bump=[];
  try{
   if(s&&!s.dead&&!(s.pending||[]).length&&Array.isArray(s.people)){
    pre=new Map();
    for(const p of s.people){
     if(!p||!p.alive||p.id==null)continue;
     const d=p.country!==s.country?3:1;pre.set(p.id,{b:fin415(p.bond),d});
     // Живёт с вами или связь была за год — охлаждение base снимаем заранее (первое, что делает base с человеком).
     if(on415()&&warm415(p)){p.bond=fin415(p.bond)+d;bump.push([p,d]);}
    }
   }
  }catch(e){console.error(e);}
  let out;
  try{out=B.apply(this,a);}
  catch(e){for(const [p,d] of bump)if(fin415(p.bond)===fin415(pre.get(p.id)?.b)+d)p.bond-=d;throw e;}
  // «Что изменилось» 351: причина строки — годовое охлаждение (сама разница тепла появится, когда enrichPerson пересчитает).
  try{
   const t=typeof trk351!=='undefined'?trk351:null;
   if(t&&pre){
    for(const p of s.people||[]){
     const q=p&&pre.get(p.id);if(!q||!p.alive)continue;
     if(Math.abs(fin415(p.bond)-(Math.max(0,q.b-q.d)))>.001||q.b-fin415(p.bond)<.5)continue;
     const l=q.d>1?T415.coolFar:T415.cool,z=t.rel[p.id]??={};z[l]=(z[l]||0)+q.d*1.55;
    }
   }
  }catch(e){console.error(e);}
  return out;
 };
}
// Одинаковые строки людей с одной и той же причиной — одной строкой (как 408 сводит строки без причины).
if(B415.chgCardData351)chgCardData351=function(...a){
 const d=B415.chgCardData351.apply(this,a);
 try{
  if(!d||!Array.isArray(d.rows))return d;
  const z=s.chg351,names=new Set((z?.ppl||[]).map(r=>typeof personName351==='function'?personName351(r.id):'').filter(Boolean));
  const out=[];
  for(const r of d.rows){
   const prev=out[out.length-1];
   if(prev&&r.note&&names.has(r.label)&&(prev.g415?prev.v:names.has(prev.label)&&prev.value)===r.value&&prev.note===r.note){
    if(!prev.g415){prev.g415=[prev.label];prev.v=prev.value;}
    prev.g415.push(r.label);continue;
   }
   out.push({...r});
  }
  for(const r of out)if(r.g415){
   r.label=r.g415.length>2&&typeof T408==='object'&&T408.chgMany?fill415(T408.chgMany,{L:r.g415.slice(0,2).join(', '),N:r.g415.length-2}):r.g415.join(', ');
   delete r.g415;delete r.v;
  }
  d.rows=out;
 }catch(e){console.error(e);}
 return d;
};

// ======================= 4. Питомец родителя — дома =======================
function homeParents415(){
 if(!s||s.dead||s.age>=18||s.housing?.mode!=='parents')return [];
 const ps=typeof parents17==='function'?parents17():[];
 return ps.filter(p=>p.country===s.country&&(!p.city18||p.city18===residenceCity())&&(s.housing.occupant===p.id||typeof homeWith303==='function'&&homeWith303(p)));
}
// quiet — первый месяц с 415 (старое сохранение, новая жизнь): питомец уже жил дома, переносится без записи.
function petsHome415(quiet){
 const z=s.estates58;if(!z||!Array.isArray(z.pets)||!z.pets.length)return;
 s.pets??=[];
 for(const X of homeParents415()){
  const recs=z.pets.filter(r=>r&&r.owner===X.id&&r.status==='owned'&&r.pet?.alive&&!s.pets.some(q=>q&&q.id===r.pet.id));
  for(const r of recs){
   if(s.pets.filter(p=>p&&p.alive).length>=5)break;
   const pet=r.pet;
   r.status='withPlayer291';
   pet.household183={owner:X.id,keeper:X.id,payer:X.id,country:s.country,city:residenceCity()};
   pet.owner291=1;pet.parent291=X.id;
   s.pets.push(pet);
   let role='';try{role=typeof kinLabel2757==='function'?kinLabel2757(X):X.role;}catch(e){role=X.role;}
   role=String(role||'').trim();
   const g=X.gender==='f'?'f':'m',R=role?role[0].toUpperCase()+role.slice(1):X.name;
   if(!quiet)log(fill415(T415.petTitle,{K:pet.name}),fill415(T415.petText,{R,V:T415.petTook[g],W:T415.petKind[pet.kind]||T415.petKindAny,K:pet.name,
    P:T415.petLives[pet.sex38==='f'?'f':'m'],R2:role?role.toLowerCase():X.name}),'Животное');
  }
 }
}
// Прогноз денег родителя (275.63, 275.67, 301): уход за питомцем, за которого он платит, — та же сумма, что спишет
// settleFamilyPetCare183 в этот месяц.
if(B415.preMonth301)preMonth301=function(p,cash,t,...rest){
 let v=B415.preMonth301.call(this,p,cash,t,...rest);
 try{
  if(on415()&&p&&Array.isArray(s?.pets)&&!(fin415(s.finance39?.lastPets)>=t)&&typeof petMonthly98==='function'){
   for(const q of s.pets){
    if(!q||!q.alive)continue;const h=q.household183;if(!h||h.payer!==p.id)continue;
    const due=fin415(petMonthly98(q.kind,h.country,h.city))*(fxRate86(h.country,p.country)||1);
    v=Math.max(0,v-due);
   }
  }
 }catch(e){console.error(e);}
 return v;
};

// ======================= 5. Одна запись в истории работ =======================
const keepTypes415=['salary','promotion','transfer','training'];
function dedupeWork415(){
 const E=s.path16?.experience?.employment,T=fin415(s.clock?.ticks);if(!Array.isArray(E))return;
 for(let i=E.length-1;i>=0;i--){
  const e=E[i];
  if(!e||e.reason!=='employment-ended'||e.title||!(e.end>=T-1&&e.end<=T))continue;
  const o=E.find((q,j)=>j!==i&&q&&q.reason!=='employment-ended'&&Number.isFinite(q.end)&&q.end>=e.end-1&&q.end<=e.end&&!keepTypes415.includes(q.type));
  if(!o)continue;
  // employerId не переносим: из него (или из названия) удары 334 строят ключ записи — ключ должен остаться прежним.
  if(!o.companyHistory&&e.companyHistory)o.companyHistory=e.companyHistory;
  E.splice(i,1);
 }
}

// ======================= месяц =======================
if(B415.autonomousMonth)autonomousMonth=function(...a){
 const out=B415.autonomousMonth.apply(this,a);
 try{
  if(on415()&&s&&!s.dead){
   const z=s.fix415?.mv;
   // Переезд отменён, дело на паузе или прошло мимо обёртки (снято, откат) — отложенное возвращается родителям
   // (дело продолжат — completeFamilyMove17 спишет, как раньше, по деньгам родителей на тот день).
   if(z&&(s.family17?.familyMove?.id!==z.id||!(s.clock?.tasks||[]).some(t=>t&&t.kind==='familyMove17'&&t.moveId===z.id&&!['cancelled','completed','paused'].includes(t.state))))release415(s);
   const first=!s.fix415?.ph;st415().ph=1;
   petsHome415(first);
   dedupeWork415();
  }
 }catch(e){console.error(e);}
 return out;
};
if(B415.transformLife274)transformLife274=function(F,O,...rest){
 try{if(O&&O.fix415?.mv)release415(O);}catch(e){console.error(e);}
 return B415.transformLife274.call(this,F,O,...rest);
};

// ======================= 6. Ориентация родителей, заведённых до 335 =======================
if(B415.adultSocial55)adultSocial55=function(p,...rest){
 let swap=false;const o=p&&p.orientation;
 try{
  if(on415()&&p&&!p.or335&&(o==='gay'||o==='bi')&&typeof parents17==='function'&&parents17().includes(p)){
   const r=typeof h2752==='function'?h2752('415|or|'+p.id):1;
   swap=r>=cfg415.orient.keep;
  }
 }catch(e){swap=false;}
 if(!swap)return B415.adultSocial55.call(this,p,...rest);
 p.orientation='hetero';
 try{return B415.adultSocial55.call(this,p,...rest);}
 finally{if(p.orientation==='hetero')p.orientation=o;}
};

// ======================= 9. Языки школы при старте с 18 =======================
if(B415.initSchoolLanguages73)initSchoolLanguages73=function(person,...rest){
 const z=!person&&s?(s.schoolLanguages73||null):null;
 if(person||!s||!on415()||z?.initialized||!(fin415(s.age)>=18))return B415.initSchoolLanguages73.call(this,person,...rest);
 // Школы в игре не было: какую могли позволить родители — по достатку семьи (частная с долей, оценки).
 const bg=['low','mid','high'].includes(s.background)?s.background:'mid',C=cfg415.school;
 const r=typeof h2752==='function'?h2752('415|school|'+[s.visualSeed33,s.name,s.surname,s.birthYear,s.birthMonth,s.saveId].join('|')):.5;
 const had=Object.prototype.hasOwnProperty.call(s,'school'),keep=s.school;
 // Школа, заведённая при старте с 18, — общая заготовка: тип — по достатку (частная остаётся частной), оценка — посередине
 // между её оценкой и обычной для такого достатка.
 s.school={...(keep||{}),type:keep?.type==='private'||r<C.private[bg]?'private':'public',grades:Number.isFinite(keep?.grades)?(keep.grades+C.grades[bg])/2:C.grades[bg]};
 try{return B415.initSchoolLanguages73.call(this,person,...rest);}
 finally{if(had)s.school=keep;else delete s.school;}
};

// ======================= 8. Трудовая история =======================
function yearAt415(t){const now=fin415(s.clock?.ticks),mo=fin415(s.clock?.month);return Math.floor(fin415(s.year)+(mo+(t-now))/12);}
function whyWork415(e){
 const W=T415.why;
 if(e.closedBiz||e.type==='closedBiz'||e.biz312)return W.biz;
 if(e.bankrupt334)return W.bankrupt;
 if(e.leave27573)return W.leave;
 if(e.reason==='illness284')return W.illness;
 if(e.reason==='injury315')return W.injury;
 if(e.type==='redundancy')return W.redundancy;
 if(e.reason==='fixed-contract-ended')return W.contract;
 if(e.reason==='employment-ended')return W.ended;
 if(e.reason==='no-work-right2756')return W.right;
 if(e.reason==='retired283')return W.retired;
 if(e.reason==='relocation')return W.relocation;
 if(e.reason==='quit'||!e.reason&&!e.type)return W.quit;
 return W.other;
}
// Только чтение: прошлые места (без внутренних смен — прибавок, повышений, переводов) и нынешнее.
function workHistory415Data(){
 const x=s.path16||{},E=(x.experience?.employment||[]).filter(e=>e&&Number.isFinite(+e.end)&&!keepTypes415.includes(e.type));
 const apps=x.jobApplications||[],rows=[];
 const empOf=e=>{
  if(e.employer)return e.employer;
  const a=apps.filter(a=>a?.vacancy&&a.vacancy.title===e.title&&['accepted','ended45','started','hired'].includes(a.status)).at(-1)||apps.filter(a=>a?.vacancy&&a.vacancy.title===e.title).at(-1);
  return a?.vacancy?.employer||'';
 };
 const sorted=E.slice().sort((a,b)=>a.end-b.end);
 for(let i=0;i<sorted.length;i++){
  const e=sorted[i];
  // Дубль прежних сборок: «работа закончилась» без названия рядом с записью того же месяца.
  if(e.reason==='employment-ended'&&!e.title&&sorted.some((q,j)=>j!==i&&q.reason!=='employment-ended'&&Math.abs(q.end-e.end)<=1))continue;
  const m=Number.isFinite(+e.months299)?+e.months299:(+e.months>0?+e.months:null);
  const a=m!=null?yearAt415(e.end-m):null,b=yearAt415(e.end);
  rows.push({title:e.title||'',emp:empOf(e),from:a,to:b,why:whyWork415(e),end:e.end});
 }
 const now=s.job?{title:s.job.title||'',emp:s.job.employer||'',from:yearAt415(fin415(s.clock?.ticks)-Math.round(fin415(s.job.company18?.months??fin415(s.job.tenure)*12)))}:null;
 return {rows,now};
}
function jobName415(r){
 let t=r.title||'';try{if(typeof jobTitle27516==='function')t=jobTitle27516(t);}catch(e){}
 return t||'Работа';
}
function histLines415(D){
 return D.rows.slice().reverse().map(r=>fill415(T415.histLine,{
  Y:r.from!=null&&r.from!==r.to?fill415(T415.histYears,{A:r.from,B:r.to}):fill415(T415.histYearOne,{A:r.to}),
  J:jobName415(r),E:r.emp?', '+r.emp:'',W:r.why}));
}
function workHistory415(){
 const D=workHistory415Data(),L=[];
 if(D.now)L.push(fill415(Number.isFinite(D.now.from)?T415.histNow:T415.histNowShort,{J:jobName415(D.now),E:D.now.emp?', '+D.now.emp:'',Y:D.now.from}));
 if(D.rows.length){L.push(T415.histHead);L.push(...histLines415(D));}
 if(!D.now&&!D.rows.length)L.push(T415.histNone);
 show(T415.histTitle,L.join('\n'),[{label:'Закрыть',fn:()=>{}}]);
}
// Без найма, но при деле: своё дело, практика 343, путь айдола 354/367, пенсия — только чтение.
function occ415(){
 const P=T415.occ;
 try{const b=typeof ownedEnterprises168==='function'?ownedEnterprises168()[0]:null;if(b)return fill415(P.biz,{N:b.name||''}).replace(/ · $/,'');}catch(e){}
 try{const c=s.practice343?.cur;if(c){const n=typeof title343==='function'?title343(c.pid):'';return n?fill415(P.prac,{N:n}):P.pracAny;}}catch(e){}
 try{const z=s.idol;if(z&&['trainee','debut','artist'].includes(z.stage))return z.stage==='trainee'?(z.cc==='jp'?P.traineeJp:P.trainee):z.g?.name?fill415(P.group,{N:z.g.name}):P.artist;}catch(e){}
 if(s.pension283?.ret)return P.ret;
 return '';
}
if(B415.bioRows)bioRows=function(...a){
 const rows=B415.bioRows.apply(this,a);
 try{
  const r=Array.isArray(rows)&&rows.find(x=>x&&x[0]==='work');
  if(r&&!s.job){
   const D=workHistory415Data(),o=occ415();
   if(o){r[2]=o;r[3]=o+'.';}
   else{r[2]=D.rows.length?T415.profileIdle:T415.profileNone;r[3]=D.rows.length?fill415(T415.profileDetailIdle,{N:D.rows.length}):T415.profileDetailNone;}
  }
 }catch(e){console.error(e);}
 return rows;
};
if(B415.bioDetail)bioDetail=function(id,...a){
 if(id==='work'&&s&&!s.dead)return workHistory415();
 return B415.bioDetail.call(this,id,...a);
};
if(B415.workOverview58)workOverview58=function(...a){
 const h=B415.workOverview58.apply(this,a);
 try{
  if(typeof h!=='string'||!s||s.dead)return h;
  const D=workHistory415Data();if(!D.rows.length)return h;
  const last=D.rows[D.rows.length-1];
  const esc415=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return h+'<section class="card history415" data-card273><h3>'+esc415(T415.histTitle)+'</h3><p>'+esc415(fill415(T415.histCard,{N:D.rows.length,J:jobName415(last),W:last.why}))+'</p>'+
   (typeof button16==='function'?button16(T415.histBtn,'workHistory415()'):'')+'</section>';
 }catch(e){console.error(e);return h;}
};
