'use strict';
// Сборка 305 «Безработица 45–54» (owner-requests #102 п. 3; числа — jobs305-data.js, стенды tools/jobs305_bench.js и
// tools/jobs305_lives.js). До 305 две трети мест давались срочным договором на 12–24 мес. (documents45 — по хешу id
// вакансии, без страны и профессии), а продлевали его только по вашей просьбе: у того, кто не просил, работа
// кончалась раз в год-два, и к 45–54 безработных было в 2–8 раз больше, чем в жизни (стенд: nl 7%, de 9%, it 16%, in 12%).
// • Доля срочных — по стране (jobs305[cc].fixed), у мест «с улицы» чаще, у мест с обязательным дипломом реже.
// • Конец срока: за decide мес. работодатель сам решает — бессрочный, продление (12 или 24 мес., не дольше cap закона)
//   или нет; решение — по зерну (h2752: компания, начало и конец договора), поэтому прогноз 27514 и monthlyBudget видят
//   его заранее (contractEnds27530). Ваша просьба о продлении (documents45) — как была; если работодатель уже отказал,
//   просить снова нельзя. Записи «Договор стал бессрочным», «Договор продлён», «Договор не продлят» — must
//   (director277-data.js).
// • Сокращения — прежний риск × защита работника в стране (lay: США 1,6, Япония 0,65, Германия 0,6).
// • Работа кончилась не по вашей воле (договор, сокращение, болезнь 284) — фоновый поиск работы включается сам
//   (направление прежней работы, своя страна, «рядом»); выключить — в «Работе». Если поиск уже включён — не трогаем.
// Случайные числа игры не тратятся (h2752); сокращение — прежний бросок careerIncident18.

const jobs305On=typeof jobs305!=='undefined'&&typeof jobs305Cfg!=='undefined';
const B305j={};
for(const k of ['vacancyContract45','monthlyFinance','contractEnds27530','layoffRisk231','autonomousMonth','toggleSearch16','backgroundJobSearch78'])B305j[k]=typeof window[k]==='function'?window[k]:null;
function h305j(k){return typeof h2752==='function'?h2752('305j|'+k):.5;}
function row305(cc){return jobs305[cc]||jobs305.de;}

// ---------- доля срочных ----------
function fixedShare305(v){
 const T=row305(v.country),p=typeof profession16==='function'?profession16(v.profession):null;
 const k=!p?1:!p.required?jobs305Cfg.street:jobs305Cfg.diploma;
 /* 331.1: доля по году (шаги fixed[2]); договор считается один раз при создании вакансии — заключённые не меняются */
 return Math.min(.9,(typeof fixed305==='function'?fixed305(v.country,typeof s!=='undefined'&&s?s.year:NaN):T.fixed[0])*k);
}
if(jobs305On&&B305j.vacancyContract45)vacancyContract45=function(v,...rest){
 if(!v||v.contract45)return B305j.vacancyContract45.call(this,v,...rest);
 try{
  if(v.country&&jobs305[v.country]){
   const x=h305j('c|'+v.id);
   v.contract45=x<fixedShare305(v)?{type:'fixed',months:h305j('m|'+v.id)<.5?12:24}:{type:'permanent',months:null};
   return v.contract45;
  }
 }catch(e){console.error(e);}
 return B305j.vacancyContract45.call(this,v,...rest);
};

// ---------- конец срока: решение работодателя ----------
// Чистая функция: что будет в конце нынешнего срока ('perm', 'renew', 'end'), и на сколько продлят.
function outcome305(j=s?.job){
 const q=j?.contract45;if(!q||q.type!=='fixed'||!Number.isFinite(q.until))return null;
 const cc=j.workplace?.country||s.country,E=row305(cc).end;
 const key=String(j.employer||j.title||'')+'|'+(j.professionId||'')+'|'+q.started+'|'+q.until; /* без company18: она заводится позже найма, ключ не должен меняться */
 const x=h305j('end|'+key);
 let res=x<E.perm?'perm':x<E.perm+E.renew?'renew':'end';
 const cum=Math.max(0,q.until-(Number.isFinite(q.started)?q.started:q.until)); /* все месяцы срочных подряд: и продления игроком (contractMenu45) */
 let add=h305j('add|'+key)<.5?12:24;
 if(res==='renew'){if(cum+12>E.cap)res='perm';else add=Math.min(add,E.cap-cum);}
 return {res,add,cum};
}
function decideOpen305(q){return q&&q.type==='fixed'&&Number.isFinite(q.until)&&q.d305!==q.until&&!q.pending&&!(q.offer&&q.offer.expires>=s.clock.ticks);}
function whenText305(t,forms){try{return typeof month273==='function'?month273(t,forms==='in'?monthIn273:monthOf273):'';}catch(e){return '';}}
function decide305(){
 const j=s?.job,q=j?.contract45;
 if(!decideOpen305(q)||s.clock.ticks<q.until-jobs305Cfg.decide)return;
 const o=outcome305(j);if(!o)return;
 const old=q.until;
 q.d305=old;
 if(o.res==='perm'){
  q.type='permanent';q.until=null;q.history=q.history||[];q.history.push({tick:s.clock.ticks,until:null,by305:'perm'});
  log('Договор стал бессрочным',j.title+': работодатель переводит вас на бессрочный договор. Срочный был до '+whenText305(old)+'.','Работа',true);
 }else if(o.res==='renew'){
  q.until=old+o.add;q.history=q.history||[];q.history.push({tick:s.clock.ticks,until:q.until,by305:'renew'});
  log('Договор продлён',j.title+': работодатель продлевает срочный договор ещё на '+o.add+' мес. — до '+whenText305(q.until)+'.','Работа',true);
 }else{
  q.retry=Math.max(q.retry||0,old);
  const was=!!path16().search,on=!was&&searchOn305(j.professionId);
  log('Договор не продлят',j.title+': работодатель не будет продлевать договор — работа закончится '+(whenText305(old,'in')?'в '+whenText305(old,'in'):'в срок')+'.'+(on?' Фоновый поиск работы включён: выключить можно в «Работе».':was?' Фоновый поиск работы уже идёт.':' Можно начать искать заранее.'),'Работа',true);
 }
}
if(jobs305On&&B305j.monthlyFinance)monthlyFinance=function(...args){
 try{if(s&&!s.dead)decide305();}catch(e){console.error(e);}
 return B305j.monthlyFinance.apply(this,args);
};
// Прогноз и monthlyBudget: работодатель продлит — в месяц конца работа не кончается (больничное 284 — как было).
if(jobs305On&&B305j.contractEnds27530)contractEnds27530=function(...args){
 const r=B305j.contractEnds27530.apply(this,args);
 try{
  const j=s?.job,q=j?.contract45;
  if(r&&q&&q.type==='fixed'&&Number.isFinite(q.until)&&s.clock.ticks>=q.until&&decideOpen305(q)){
   const o=outcome305(j);
   if(o&&o.res!=='end')return typeof sickEnds284==='function'?!!sickEnds284():false;
  }
 }catch(e){console.error(e);}
 return r;
};

// ---------- сокращения по стране ----------
if(jobs305On&&B305j.layoffRisk231)layoffRisk231=function(co,...rest){
 const r=B305j.layoffRisk231.call(this,co,...rest);
 try{const cc=s?.job?.workplace?.country||s?.country,k=jobs305[cc]?.lay;if(Number.isFinite(k)&&Number.isFinite(r))return r*k;}catch(e){}
 return r;
};

// ---------- работа кончилась не по вашей воле — поиск включается сам ----------
function searchOn305(pid,field=null){
 if(!jobs305Cfg.search||!s||s.dead)return false;
 const x=path16();
 if(x.search||s.age<18||s.age>=67||x.study)return false;
 const p=pid&&typeof profession16==='function'?profession16(pid):null;
 const v={...(x.view||{}),country:s.country,field:p?.field||field||x.view?.field,format:'near',page:0};
 for(const k of ['fte28','contract45','experience45','documents45'])if(k in v)v[k]='all';
 x.search=true;x.searchView78=v;if(s.jobSearch)s.jobSearch.enabled=true;
 return true;
}
const lost305=new Set(['fixed-contract-ended','illness284','Возвращение' /* crisis29: вернулись в страну гражданства без права остаться */]);
function lostCheck305(){
 if(!s||s.dead||s.job)return;
 const e=(path16().experience.employment||[]).at(-1);
 if(!e||e.s305||!Number.isFinite(e.end)||s.clock.ticks-e.end>1)return;
 e.s305=1;
 if(lost305.has(e.reason)||e.type==='redundancy'&&!e.reason)searchOn305(e.profession||professions16.find(p=>p.title===e.title)?.id||null);
}
// Первая работа: герой с 18 лет (после учёбы или без неё) ни разу не работал, не учится, не на пенсии, без своего дела
// и поиск не включал — через firstIdle (3) мес. подряд поиск включается сам, один раз за жизнь (выключили — не трогаем).
// Направление — последнего диплома, без диплома — «Сервис и гостеприимство» (места «с улицы»).
function neverWorked305(x){return !s.job&&!(x.experience.employment||[]).length&&!(x.experience.total>0);}
// Поиск игрок уже трогал сам (включал или выключал — searchView78 ставит toggleSearch16) — решение его, не трогаем.
function touched305(x){return !!(x.searchTouched305||x.searchView78);}
function idleNow305(x){
 if(s.dead||s.age<18||s.age>=67||s.job||x.study||x.search||touched305(x))return false;
 try{if(typeof retired283==='function'&&retired283())return false;}catch(e){}
 try{if(typeof owner283==='function'&&owner283())return false;}catch(e){}
 try{if(typeof irrWork299==='function'&&irrWork299())return false;}catch(e){} /* регулярные гонорары — работа */
 if((s.clock.tasks||[]).some(q=>q&&q.kind==='prep299'&&!['completed','cancelled'].includes(q.state)))return false; /* «Год подготовки» 299 */
 if((x.applications||[]).some(a=>a&&['offered','accepted'].includes(a.status)))return false; /* учёба принята, ещё не началась */
 try{if(typeof languageStayActive53==='function'&&languageStayActive53())return false;}catch(e){} /* языковая программа 53 ждёт отъезда: отклики (дела с часами) её отменили бы */
 return neverWorked305(x);
}
function fieldName305(f){const n=fields16[f]?.name||'';return typeof yoText269==='function'?yoText269(n):n;}
function firstCheck305(){
 if(!s||s.dead||!jobs305Cfg.search)return;
 const x=path16(),st=s.jobs305??={};
 if(st.first!=null)return;
 if(!idleNow305(x)){st.idle=0;return;}
 st.idle=(st.idle||0)+1;
 if(st.idle<jobs305Cfg.firstIdle)return;
 const d=(x.diplomas||[]).filter(q=>q&&q.field&&fields16[q.field]).at(-1),field=d?.field||'service';
 if(!searchOn305(null,field))return;
 st.first=s.clock.ticks;
 log('Поиск первой работы',(d?'Учёба позади, а работы пока нет: ':'Три месяца без работы и без учёбы: ')+'фоновый поиск работы включён — «'+fieldName305(field)+'», рядом с домом. Отклики уходят сами раз в два месяца; направление и выключение — в «Работе».','Работа',true);
}
// Переезд: поиск всегда в стране, где вы живёте (searchView78 ставится при включении и раньше не менялся — после
// переезда фоновый поиск откликался на вакансии прежней страны). Поиск за границей («abroad», удалённо) — как выбран.
if(jobs305On&&B305j.backgroundJobSearch78)backgroundJobSearch78=function(...args){
 try{const x=s&&path16(),v=x?.searchView78;if(x&&x.search&&v&&v.country!==s.country&&!['abroad','remote'].includes(v.format))x.searchView78={...v,country:s.country,page:0};}catch(e){console.error(e);}
 return B305j.backgroundJobSearch78.apply(this,args);
};
if(jobs305On&&B305j.toggleSearch16)toggleSearch16=function(...args){
 try{if(s)path16().searchTouched305=1;}catch(e){}
 return B305j.toggleSearch16.apply(this,args);
};
// Работа кончилась переездом (relocation68): через 2 мес. без работы на новом месте поиск включается сам — один раз на
// переезд, если есть право работать (275.6), не до 18, не на пенсии, не учитесь и поиск не включён.
function movedCheck305(){
 if(!s||s.dead||s.job||!jobs305Cfg.search)return;
 const x=path16(),e=(x.experience.employment||[]).at(-1);
 if(!e||e.reason!=='relocation'||e.s305m||!Number.isFinite(e.end)||s.clock.ticks-e.end<jobs305Cfg.movedIdle)return;
 e.s305m=1;
 if(x.search||x.study||s.age<18||s.age>=67)return;
 try{if(typeof retired283==='function'&&retired283())return;}catch(err){}
 try{if(typeof permission16==='function'&&!permission16(s.country,'work'))return;}catch(err){}
 const pid=e.profession||professions16.find(p=>p.title===(typeof jobTitle27516==='function'?jobTitle27516(e.title):e.title))?.id||null;
 if(!searchOn305(pid))return;
 const f=pid&&profession16(pid)?.field;
 log('Поиск работы на новом месте','После переезда работы пока нет: фоновый поиск включён — '+(typeof inCountry27536==='function'?inCountry27536(s.country):'в новой стране')+(f?', «'+fieldName305(f)+'»':'')+', рядом с домом. Выключить можно в «Работе».','Работа',true);
}
if(jobs305On&&B305j.autonomousMonth)autonomousMonth=function(...args){
 const out=B305j.autonomousMonth.apply(this,args);
 try{lostCheck305();}catch(e){console.error(e);}
 try{firstCheck305();}catch(e){console.error(e);}
 try{movedCheck305();}catch(e){console.error(e);}
 return out;
};

// ---------- записи: must мимо «6 за 10 лет» (договор продлевают и раз в год) ----------
const titles305=new Set(['Поиск первой работы','Поиск работы на новом месте','Ординатура окончена','Стажировка окончена','Самостоятельная практика','Договор стал бессрочным','Договор продлён','Договор не продлят']);
if(jobs305On&&typeof mustFree277==='function'){
 const base=mustFree277;
 mustFree277=function(title,...args){return titles305.has(String(title))||base.call(this,title,...args);};
}
