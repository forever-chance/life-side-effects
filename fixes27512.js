'use strict';
// Сборка 275.12: деньги и неделя по сверке №1 (CHANGES-275.txt, раздел «275.12»).
// 1. Пенсия после переезда — в валюте новой страны (s.flags.lastSalary + lastSalaryCountry).
// 2. Налог за год после переезда — в валюте новой страны (tax266().country).
// 3. Закрытие и продажа своего дела: налог только сверх вложенного (старт + «Вклад владельца»).
// 4. Ребёнок не с вами не удешевляет месяц — точечно в finance40.js.
// 5. Уход за детьми в неделе — только за тех, кто живёт с вами (children54, schedule23).
// 6. Старый курс (studyTrack) — темп по неделе 276 — точечно в education.js.
// 7. Своё дело при смерти продаётся по оценке, деньги — в наследство (openEstate58('player')).

// ---------- 1. Пенсия ----------
// lastSalary хранится в валюте страны, где человек вышел на пенсию. В старых сохранениях страны нет: берём страну,
// где он жил в год выхода на пенсию (path16().residenceHistory), если с её зарплатами сумма правдоподобна (от 1/8 до 8
// средних зарплат); иначе — нынешнюю страну, если правдоподобна она; иначе ту из двух, что ближе.
function pensionCountry27512(){
 const f=s.flags,cur=s.country,cands=[];
 try{
  const hist=(typeof path16==='function'?path16()?.residenceHistory:null)||[];
  const at=s.clock?s.clock.ticks-Math.max(0,(s.age||67)-67)*12-((s.clock.month-(s.birthMonth??0)+12)%12):0;
  const h=hist.filter(h=>h&&countries[h.country]&&(h.from??0)<=at).at(-1)||hist.find(h=>h&&countries[h.country]);
  if(h)cands.push(h.country);
 }catch(e){}
 cands.push(cur);
 const dist=k=>Math.abs(Math.log(f.lastSalary/Math.max(1,countries[k]?.wage||1)));
 return cands.find(k=>dist(k)<=Math.log(8))||cands.reduce((a,k)=>dist(k)<dist(a)?k:a,cur);
}
function pension27512(){
 const f=s?.flags;
 if(!f||!(f.lastSalary>0)||!s.country)return;
 if(!f.lastSalaryCountry||!countries[f.lastSalaryCountry])f.lastSalaryCountry=pensionCountry27512();
 if(f.lastSalaryCountry!==s.country){f.lastSalary*=fxRate86(f.lastSalaryCountry,s.country);f.lastSalaryCountry=s.country;}
}
// Пенсия появляется в nextYear (game.js) внутри rollYear: страну запоминаем до расчёта года.
{
 const rollYearBase27512=rollYear;
 rollYear=function(...args){
  pension27512();
  const had=s?.flags?.lastSalary,country=s?.country;
  const out=rollYearBase27512.apply(this,args);
  if(s?.flags&&s.flags.lastSalary>0&&s.flags.lastSalary!==had)s.flags.lastSalaryCountry=country;
  return out;
 };
 for(const name of ['monthlyFinance','monthlyBudget','mortgageQuote43','mortgageIncome2759']){
  const base=window[name];
  if(typeof base!=='function')continue;
  window[name]=function(...args){pension27512();return base.apply(this,args);};
 }
}

// ---------- 2. Налог за год ----------
// База налога и недоимка — в валюте страны, где их начислили (t.country). После переезда пересчитываются по курсу.
// В старом сохранении страны нет — считаем, что всё начислено в нынешней. Исключение — недоимка, которая после
// недавнего переезда (до двух лет) больше трёх годовых зарплат новой страны, а в валюте прежней правдоподобна: это
// налог прежней страны, списанный цифрами в новой валюте (сверка: «Налог 600 000 €» после 2 млн ₽) — её пересчитываем.
function taxLegacy27512(t){
 try{
  if(!(t.arrears>0))return;
  const hist=(typeof path16==='function'?path16()?.residenceHistory:null)||[],last=hist.at(-1),prev=hist.slice(0,-1).reverse().find(h=>h&&h.country!==s.country&&countries[h.country]);
  if(!last||last.country!==s.country||!prev||s.clock.ticks-(last.from??0)>24)return;
  const r=fxRate86(prev.country,s.country),wage=countries[s.country].wage;
  if(r<1&&t.arrears>wage*3&&t.arrears*r<=wage*3)t.arrears*=r;
 }catch(e){}
}
{
 const tax266Base27512=tax266;
 tax266=function(){
  const t=tax266Base27512();
  if(!s?.country)return t;
  if(!t.country||!countries[t.country]){t.country=s.country;taxLegacy27512(t);}
  else if(t.country!==s.country){
   const r=fxRate86(t.country,s.country);
   for(const k of ['business','creative','rent','arrears','free330','back327'])if(Number.isFinite(t[k]))t[k]*=r; /* 275.92: free330 и вычет 327 — тоже в валюте новой страны */
   t.country=s.country;
  }
  return t;
 };
}

// ---------- 3. Возврат вложенного из своего дела ----------
// Вложено: старт (взнос за открытие и резерв на счёт дела) и «Вклад владельца» из журнала дела, в валюте дела.
// Для дела из старого сохранения старт — оценка по нынешнему рынку того же вида в том же городе.
function bzStart27512(b){
 try{
  const m=enterpriseMarket165({type:b.type,specialty:b.specialty,country:b.country,city:b.city});
  if(m)return Math.max(m.startup,(m.rent+m.advertising+m.overhead)*2);
  const t=enterpriseTypes152[b.type];
  return t?countries[b.country].cost*(t.opening+t.reserve):0;
 }catch(e){return 0;}
}
function bzCapital27512(b){
 if(!b)return 0;
 if(!Number.isFinite(b.capital27512)){b.capital27512=Math.round(bzStart27512(b));b.capitalEst27512=true;}
 let dep=0;
 try{dep=(bzCases272(b)?.ledger||[]).filter(r=>r&&r.note==='Вклад владельца'&&r.amount>0).reduce((n,r)=>n+r.amount,0);}catch(e){}
 return Math.max(0,b.capital27512+dep-(b.capitalBack27512||0));
}
{
 const startBase27512=startEnterprise152;
 startEnterprise152=function(...args){
  const cash=s?.cash,had=new Set(ownedEnterprises168().map(b=>b.id));
  const ok=startBase27512.apply(this,args);
  const b=s?.enterprise152;
  if(ok&&b&&!had.has(b.id)&&!Number.isFinite(b.capital27512)){const spent=cash-s.cash;b.capital27512=spent>0?Math.round(spent*fxRate86(s.country,b.country)):Math.round(bzStart27512(b));}
  return ok;
 };
 let closing27512=null;
 const closeBase27512=closeEnterprise152;
 closeEnterprise152=function(id,...args){
  const prev=closing27512;closing27512=id;
  try{return closeBase27512.call(this,id,...args);}finally{closing27512=prev;}
 };
 const distributeBase27512=distributeEnterprise158;
 distributeEnterprise158=function(b,...args){
  const out=distributeBase27512.call(this,b,...args);
  if(s&&!s.dead&&b&&closing27512!=null&&b.id===closing27512&&Number.isFinite(out)&&out>0){
   const fx=fxRate86(b.country),free=Math.min(out,bzCapital27512(b)*fx);
   if(free>0){const t=tax266();t.business=Math.max(0,t.business-free);b.capitalBack27512=(b.capitalBack27512||0)+free/fx;}
  }
  return out;
 };
}

// ---------- 5. Уход за детьми — за тех, кто живёт с вами ----------
// children54 (family54.js) отбирал детей по стране: ребёнок в другом городе давал 28 ч ухода в неделю. Теперь — по
// городу, как childLocal55. Без таких детей прежний уход из life23.js (7 ч на каждого младше 7 лет, где бы он ни жил)
// тоже считается только по детям рядом.
children54=function(){
 familyState27();
 return s.people.filter(p=>p.alive&&ownChild53(p)&&p.age<18&&p.country===s.country&&(!p.city18||p.city18===residenceCity()));
};
{
 const scheduleBase27512=schedule23;
 schedule23=function(...args){
  const q=scheduleBase27512.apply(this,args);
  if(!s||!q||children54().length)return q;
  const young=s.people.filter(p=>p.alive&&p.role==='Ребенок'&&p.age<7),near=young.filter(p=>p.country===s.country&&(!p.city18||p.city18===residenceCity()));
  const d=(near.length-young.length)*7;
  if(d){q.care=Math.max(0,(q.care||0)+d);q.total+=d;}
  return q;
 };
}

// ---------- 7. Своё дело при смерти ----------
// До сборки «Завещание» дело умершего продаётся по той же оценке, что «Продать дело» (bzSell272): покупатель платит
// оценку и забирает дело с долгами и людьми; своё помещение (266) — по цене выкупа. Касса дела плюс оценка уходят
// в наследство по долям (совладельцу — его доля, как при закрытии).
function bzEstateValue27512(b){
 const price=typeof bzSalePrice272==='function'?bzSalePrice272(b):0;
 const premises=b.ownPremises266&&typeof premisesPrice266==='function'?premisesPrice266(b):0;
 return {price,premises,total:Math.max(0,(b.cash||0)+price+premises)};
}
function bzEstateSale27512(){
 const list=typeof ownedEnterprises168==='function'?ownedEnterprises168():[];
 const out=[];
 for(const b of list){
  // В наследство входит только то, что после продажи стало сверх нуля на счёте: личный минус покрывается первым.
  const v=bzEstateValue27512(b),cash0=b.cash||0,before=Math.max(0,s.cash||0);
  let sale=0;
  try{sale=v.total>0?distributeEnterprise158(b,v.total):0;}catch(e){sale=0;}
  if(!Number.isFinite(sale))sale=0;
  const amount=Math.max(0,Math.max(0,s.cash||0)-before);
  b.cash=0;b.status='closed';b.sold272=s.clock.ticks;
  for(const pid of b.staff155||[]){const w=living(pid);if(w)w.occupation='Сотрудник · '+b.title;}
  b.staff155=[];delete b.final272;delete b.loss272;
  b.estate27512={tick:s.clock.ticks,cash:cash0,price:v.price,premises:v.premises,sale,amount};
  out.push({id:b.id,title:b.title,sale,amount});
 }
 return out;
}
function bzEstateLine27512(list,country){
 const titles=list.map(x=>'«'+x.title+'»').join(', '),sum=list.reduce((n,x)=>n+x.amount,0),sale=list.reduce((n,x)=>n+(x.sale??x.amount),0);
 return (list.length>1?'Свои дела '+titles+' проданы':'Своё дело '+titles+' продано')+' по оценке'+(sum>0?' — '+money(localAmount16(sum,country))+' вошли в наследство.':sale>0?' — деньги ушли на долги.':', после долгов дела денег не осталось.');
}
{
 const openEstateBase27512=openEstate58;
 openEstate58=function(id,...args){
  let sold=[];
  if(id==='player'&&s?.dead&&!estates58().cases.some(q=>q.person==='player'))sold=bzEstateSale27512();
  const q=openEstateBase27512.call(this,id,...args);
  if(q&&sold.length){
   q.business27512=sold;
   const line=bzEstateLine27512(sold,q.country),e=s.log.find(e=>e.title==='Имущество после утраты');
   if(e)e.text+=' '+line;
  }
  return q;
 };
 const finalizeBase27512=finalizePlayerEstate58;
 finalizePlayerEstate58=function(...args){
  const done=estates58().finalized;
  const out=finalizeBase27512.apply(this,args);
  const q=!done&&estates58().cases.find(q=>q.person==='player');
  if(q?.business27512?.length){
   const line=bzEstateLine27512(q.business27512,q.country),end=s.ending||'',tail=' История этой жизни завершена.',i=end.lastIndexOf(tail);
   s.ending=i>=0?end.slice(0,i)+' '+line+end.slice(i):(end+' '+line).trim();
  }
  return out;
 };
}
// Наследник видит то же одной строкой: в списке «Продолжить за…» и в первой записи новой жизни.
if(typeof inheritanceNote274==='function'){
 const noteBase27512=inheritanceNote274;
 inheritanceNote274=function(q,id,...args){
  const text=noteBase27512.call(this,q,id,...args);
  const list=q?.business27512;
  if(!list?.length||!(list.reduce((n,x)=>n+x.amount,0)>0)||!q.heirs?.some(h=>h.person===id))return text;
  return text+', в том числе от продажи '+(list.length>1?'своих дел ':'своего дела ')+list.map(x=>'«'+x.title+'»').join(', ');
 };
}

// ---------- 275.12: «Переехать сюда» в своё жильё в своём городе — вдвоём (решение владелицы) ----------
// Как при покупке с переездом в 275.10 (buyTogether27510 → moveTogether2759): партнёр, с которым вы живёте, переезжает
// с вами в ваше жильё в вашем городе. Живёте порознь или жильё в другом городе — как раньше. Строка в окне — та же,
// что произойдёт: «Переезжаете вдвоём: имя.» вместо «… остаётся по прежнему адресу».
let moveHere27512=null;
function moveHereMate27512(prop){
 if(!prop||!s||s.dead||typeof partnerHere2759!=='function'||typeof moveTogether2759!=='function')return null;
 if(prop.country!==s.country||prop.city!==residenceCity()||prop.rented||s.housing?.propertyId===prop.id)return null;
 const p=typeof currentPartner==='function'?currentPartner():null;
 return p?partnerHere2759(p.id)||null:null;
}
if(typeof familyMoveLabels270!=='undefined'&&typeof familyMoveParts270==='function'){
 const k0=familyMoveLabels270['Переехать сюда'];
 familyMoveLabels270['Переехать сюда']=()=>moveHere27512?moveHere27512.id:(typeof k0==='function'?k0():k0);
 const partsBase27512=familyMoveParts270;
 familyMoveParts270=function(kind='',...rest){
  const parts=partsBase27512.call(this,kind,...rest);
  if(moveHere27512&&kind===moveHere27512.id&&!parts.some(x=>/^Переезжаете вдвоём/.test(x)))parts.unshift('Переезжаете вдвоём: '+moveHere27512.name+'.');
  return parts;
 };
}
{
 const propertyMenuBase27512=propertyMenu;
 propertyMenu=function(id,...rest){
  const prop=s?.properties?.find(x=>x.id===id),mate=moveHereMate27512(prop);
  if(!mate)return propertyMenuBase27512.call(this,id,...rest);
  const prev=moveHere27512,sh=show;
  moveHere27512=mate;
  show=function(title,text,opts,...r){
   show=sh;
   if(Array.isArray(opts))opts=opts.map(o=>o&&o.label==='Переехать сюда'&&typeof o.fn==='function'?{...o,fn:(...a)=>moveTogether2759(mate.id,()=>o.fn(...a))}:o);
   return sh.call(this,title,text,opts,...r);
  };
  try{return propertyMenuBase27512.call(this,id,...rest);}finally{show=sh;moveHere27512=prev;}
 };
}
