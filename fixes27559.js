'use strict';
// 275.59: питомцы и поездки — «странные блоки» (жалобы владелицы 03.12).
// 1. «Отпуск дома» (travel86, d.stayHome86) питомцев не касается: travel86 ставит в план пустой список питомцев, а проверка
//    плана (journeys57 petPlanWhy57) сравнивала его с питомцами дома и писала «Состав питомцев изменился; пересмотрите уход».
//    Кнопка «Питомцы и присмотр» открывала выбор ухода, после выбора черновик снова собирался без питомцев — и так по кругу,
//    «Запланировать отдых» оставалась серой; уже запланированный отпуск дома при отъезде вставал «Поездка ожидает решения».
//    Теперь у отпуска дома проверка ухода пустая, выбор ухода не открывается (возврат к отпуску), денег за уход нет.
// 2. Память выбора ухода (trips272) не перебивает уход домочадцев: «Оставить близкому», «Зоогостиница», «Ситтер», выбранные,
//    когда дома никого не было, в новой поездке при партнёре или родителе дома больше не ставятся — питомец остаётся дома
//    с ним, без денег (раньше: «Рекс: нет действующего согласия близкого» или платная гостиница при партнёре дома). Выбор,
//    сделанный при домочадце дома (`hh` в s.trips272), помнится как прежде. «Оставить близкому» не вспоминается, пока после
//    его отказа идёт пауза в полгода (requestPetHelper57) — раньше новый черновик открывался с просьбой к тому, кто не может.
// 3. Не хватает денег только из-за ухода (без ухода поездка по карману) — причина называет питомцев и вид ухода
//    («Рекс: на зоогостиницу не хватает 62 €») и ведёт к выбору ухода, а не в общее «Деньги» («На выбранный бюджет
//    не хватает доступных средств» при приглашении, где всё оплачивает приглашающий).
// Случайные числа игры не тратятся; суммы — те же journeyPetFee57 / travelQuote52, по которым списывают.

const B27559={petPlanWhy57,journeyPetsMenu57,journeyPetMenu57,tripRecallOne272,tripRemember272,tripReadyItems272};

function stay27559(d){
 if(!d)return false;
 if(d.stayHome86)return true;
 const t=d.editTrip57&&typeof travel52==='function'?travel52().trips.find(t=>t.id===d.editTrip57):null;
 return !!t?.stayHome86;
}

// ---------- 1. Отпуск дома ----------
petPlanWhy57=function(d,...rest){
 if(stay27559(d))return [];
 return B27559.petPlanWhy57.call(this,d,...rest);
};
journeyPetsMenu57=function(d,...rest){
 if(stay27559(d))return journeyReturn57(d);
 return B27559.journeyPetsMenu57.call(this,d,...rest);
};
journeyPetMenu57=function(d,...rest){
 if(stay27559(d))return journeyReturn57(d);
 return B27559.journeyPetMenu57.call(this,d,...rest);
};

// ---------- 1а. Новый питомец и черновик ----------
// Черновик или приглашение, собранные до появления питомца, сразу получают ему уход по умолчанию (как «Питомцы и
// присмотр» — tripAddMissing272: память выбора, иначе домочадцы дома, иначе гостиница) вместо «Состав питомцев изменился;
// пересмотрите уход»: план игрок ещё не подтверждал, цена на карточке пересчитывается. Запланированная поездка — как была
// (новый бюджет подтверждается в «Дорога и уход»).
const draftBase27559=journeyDraft57;
journeyDraft57=function(d,...rest){
 const x=draftBase27559.call(this,d,...rest);
 try{
  if(x?.journey57&&Array.isArray(x.journey57.pets)&&!x.editTrip57&&!stay27559(x)&&!travel52().trips.includes(d)&&typeof tripAddMissing272==='function')tripAddMissing272(x);
 }catch(e){console.error(e);}
 return x;
};

// ---------- 2. Память выбора и домочадцы ----------
function home27559(d){try{return typeof homeHelpers59==='function'?homeHelpers59(d)[0]||null:null;}catch(e){return null;}}
function refusedPause27559(petId,personId){
 const z=typeof journeys57==='function'?journeys57():null;if(!z)return false;
 if(!(s.clock.ticks<(z.retry?.[petId+':'+personId]||0)))return false;
 return z.agreements.filter(q=>q.pet===petId&&q.person===personId).at(-1)?.status==='refused';
}
tripRecallOne272=function(d,plan,want,...rest){
 if(want&&d&&plan&&!stay27559(d)){
  if(['relative','hotel','sitter'].includes(want.mode)&&!want.hh&&home27559(d))return false;
  if(want.mode==='relative'&&want.helper&&refusedPause27559(plan.pet,want.helper))return false;
 }
 return B27559.tripRecallOne272.call(this,d,plan,want,...rest);
};
tripRemember272=function(t,...rest){
 const r=B27559.tripRemember272.call(this,t,...rest);
 try{
  const z=s.trips272,j=t?.journey57;
  if(z&&j&&!t.stayHome86&&Array.isArray(j.pets)){
   const hh=!!home27559(tripDraft57(t));
   for(const plan of j.pets)if(z.pets?.[plan.pet])z.pets[plan.pet].hh=hh;
   if(j.bulk272&&z.bulk)z.bulk.hh=hh;
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- 3. Денег не хватает из-за ухода ----------
const petWord27559={hotel:'на зоогостиницу',sitter:'на ситтера',bring:'на перевозку'};
function petMoney27559(ctx){
 const t=ctx?.t,kind=ctx?.kind;
 let d=ctx?.d||(t&&tripDraft57(t));
 if(!d||stay27559(d))return null;
 if(kind==='trip')d=tripDraft57(t);
 if(!d.journey57)d=journeyDraft57(d);
 const pets=livePets57(),rows=(d.journey57?.pets||[]).map(q=>({q,pet:pets.find(p=>p.id===q.pet),fee:journeyPetFee57(d,q)})).filter(r=>r.pet&&r.fee>0);
 const care=rows.reduce((n,r)=>n+r.fee,0);
 if(!(care>0))return null;
 const sitter=x=>typeof familySitterFee270==='function'?familySitterFee270(x):0;
 let due=0;
 if(kind==='draft')due=travelQuote52(d)+sitter(typeof extraTravel86==='function'?extraTravel86(d):d);
 else if(kind==='journey'){const q=quoteJourney57(d);due=(t?.business54?(q.extra57||0):q.player)+(t&&!t.sitterPaid270?sitter(tripDraft57(t)):0);}
 else if(t)due=(t.business54?(t.journey57?.quote?.extra57||0):(t.fee||0))+(!t.sitterPaid270?sitter(tripDraft57(t)):0);
 const gap=due-expenseAvailable231();
 if(!(gap>0)||gap>care+1e-6)return null;
 const modes=[...new Set(rows.map(r=>r.q.mode))],word=modes.length===1&&petWord27559[modes[0]]||'на уход';
 return {d,rows,gap,text:rows.map(r=>r.pet.name).join(', ')+': '+word+' не хватает '+money(gap)};
}
const money27559=/^(На выбранный бюджет не хватает доступных средств|Не хватает средств на вашу часть|К отъезду не хватает доступных средств)$/;
tripReadyItems272=function(why,ctx,...rest){
 const items=B27559.tripReadyItems272.call(this,why,ctx,...rest);
 try{
  const i=items.findIndex(x=>x&&!x.pets&&(money27559.test(x.text)||x.fix?.label==='Деньги'&&money27559.test(x.text)));
  if(i<0)return items;
  const m=petMoney27559(ctx);
  if(!m)return items;
  const d=m.d,t=ctx.t;
  const fix=ctx.kind==='trip'?{label:'Дорога и уход',fn:()=>journeyDraftMenu57(tripDraft57(t))}
   :m.rows.length===1?{label:'Выбрать уход',fn:()=>journeyPetMenu57(d,m.rows[0].pet.id)}
   :{label:'Питомцы и присмотр',fn:()=>journeyPetsMenu57(d)};
  const out=items.filter((x,k)=>k===i||!(x&&!x.pets&&money27559.test(x.text)));
  out[out.indexOf(items[i])]={text:m.text,fix};
  return out;
 }catch(e){console.error(e);return items;}
};

// ---------- 4. Командировка ----------
// Согласились на командировку, дома питомец — в первый же месяц игра вставала на паузу «Поездка ожидает решения: Нужно
// подтвердить уход за питомцами и новый бюджет», хотя окно предложения о питомцах молчало («Ваша часть 0»). Теперь
// у «Согласиться» подсказка с уходом по умолчанию и его ценой (тот же план, что встанет в поездку), и если он годится
// и по карману — он принят сразу; уход за ваш счёт списывается при отъезде, как раньше (travelPay53). Иначе — как было:
// уход подтверждается в «Дорога и уход».
function businessDraft27559(q){
 return journeyDraft57({country:q.country,city:q.city,days:q.days,comfort:q.comfort,companion:null,business54:q.id,
  departure:s.clock.ticks+(q.country===s.country?1:2)});
}
if(typeof businessOfferMenu54==='function'){
 const offerBase27559=businessOfferMenu54;
 businessOfferMenu54=function(id,...rest){
  const q=events54().business.find(q=>q.id===id);
  if(!q||!livePets57().length)return offerBase27559.call(this,id,...rest);
  let hint='';
  try{
   const d=businessDraft27559(q),fee=(d.journey57.pets||[]).reduce((n,p)=>n+journeyPetFee57(d,p),0),why=petPlanWhy57(d);
   const where=typeof careGroups273==='function'?careGroups273(d).split('\n').join('; '):tripCareSummary272(d);
   hint=why.length?'Питомцы: уход нужно будет выбрать до отъезда':where+(fee?' · '+money(fee)+' за ваш счёт':' · бесплатно');
  }catch(e){console.error(e);}
  const old=show;
  show=function(title,text,opts=[],...more){
   return old(title,text,hint?opts.map(o=>o?.label==='Согласиться'?{...o,hint:o.hint?o.hint+' · '+hint:hint}:o):opts,...more);
  };
  try{return offerBase27559.call(this,id,...rest);}finally{show=old;}
 };
}
if(typeof respondBusiness54==='function'){
 const respondBase27559=respondBusiness54;
 respondBusiness54=function(id,accept,...rest){
  const q=accept?events54().business.find(q=>q.id===id):null;
  let draft=null;
  try{if(q&&livePets57().length)draft=businessDraft27559(q);}catch(e){console.error(e);}
  const ok=respondBase27559.call(this,id,accept,...rest);
  try{
   const t=ok&&draft&&q.trip&&travel52().trips.find(t=>t.id===q.trip);
   if(t&&pendingJourney57(t)){
    const j=ensureJourneyTrip57(t);
    if(!j.accepted){
     j.pets=copyJourney57(draft.journey57.pets);
     const d=tripDraft57(t),quote=quoteJourney57(d);
     if(!journeyWhy57(d,quote).length&&(quote.extra57||0)<=expenseAvailable231()+1e-6){
      Object.assign(j,{accepted:true,careStatus:'planned',quote,country:s.country,city:residenceCity()});
     }
     save();
    }
   }
  }catch(e){console.error(e);}
  return ok;
 };
}

// Отпуск дома, который сборки до 275.59 поставили на паузу из-за питомцев («Поездка ожидает решения: Состав питомцев
// изменился…»), в начале месяца отпускается: пауза снимается, отпуск начинается в этот месяц, как запланированный.
const travelBegin27559=travelBeginMonth52;
travelBeginMonth52=function(...args){
 try{
  const t=typeof travelActive52==='function'?travelActive52():null;
  if(t&&t.stayHome86&&t.hold57&&/питом|уход/i.test(String(t.hold57.reason||''))&&pendingJourney57(t)){
   t.hold57=null;t.departure=Math.min(t.departure??s.clock.ticks,s.clock.ticks);
   if(t.journey57){t.journey57.pets=[];t.journey57.accepted=true;}
  }
 }catch(e){console.error(e);}
 return travelBegin27559.apply(this,args);
};
