'use strict';
// 539 «Ротация дипломатов». Числа и тексты — diplo539-data.js, что сделано и что нет — CHANGES-539.txt.
// Дипломат (профессия diplomat пачки 490, только гражданину) раз в 3–4 года получает назначение в посольство другой
// страны и потом — обратно домой. Предложение — пункт «Ожидают ответа» «Новое назначение · Страна» (окно — карточка
// 273): «Согласиться», «Попросить остаться дома · оставят — N%» (chance436, число = исход), «Отказаться»; у возвращения —
// «Вернуться домой», «Попросить продлить командировку · продлят — N%», «Остаться здесь и уйти со службы». Без ответа к
// сроку назначение идёт само; на «Самостоятельности» решает герой 382 — тем же окном (K382.diplo539).
// Переезд — прежний finishMove16 с задачей pathMove вида 'diplo539' (moveTarget68, permitSource16, moveQuote68 — обёртки:
// дорогу, перевозку и залог оплачивает министерство — own, needed и deposit 0), в месяц переезда после денег месяца (как
// 484): месяц переезда считается по прежнему месту. Семья — прежним путём: familyWithMove270 (дети; с другим родителем —
// согласие 446/275.81), партнёр — ответ 275.78 (task.mate27578), питомцы — перевозка 183 за счёт министерства.
// Работа переживает переезд (как keep336): s.job возвращается, запись «ушли из-за переезда» убирается, зарплата — курс ×
// надбавка mul, место работы — страна жительства (валюта), работодатель и прежнее место — s.job.dip539 {emp, wp, mul,
// t, cc}; emp336 отдаёт dip539.emp. Основание проживания — разрешение {basis:'diplo539', diplo539:1}: жить и работать
// только на министерство (rights31 и permitCovered128 для других вакансий его не видят), к ПМЖ не ведёт
// (settlementQuote124). Работа кончилась за границей — статус ещё grace месяцев, запись.
// Стыки: свой план 484, предложение 402, контракт 495, служба 333, суд 513 — назначение не предлагается, пока они идут;
// 484 и 402 не начинаются, пока висит назначение или вы в посольстве; 495 — нельзя на дипломатической службе.
// Прогноз 27514: месяц переезда — в деньгах новой страны (курс) с возвратом залога, дальше — пометка «по нынешнему месту».
// Под navigator.webdriver всё — только с window.__diplo539On (без флага s побайтово как без файлов). Отрисовка и окно не
// пишут в s, Math.random игры не тратится (h2752, chance436, quiet385), верхних let/var нет.
const B539={};
for(const k of ['autonomousMonth','moveTarget68','permitSource16','moveQuote68','finishMove16','decisionItems24',
 'decisionRecord24','decisionActive24','openDecision24','dismissKind59','topic270','forecast27514','rights31',
 'permitCovered128','settlementQuote124','emp336','why495','build402','plan484','transformLife274','abFor336','budgetHTML27514','cc302','outcome305','slotOpen299','layoffRisk231'])
 B539[k]=typeof window[k]==='function'?window[k]:null;
const C539=cfg539;
const Z539={mv:null};
function on539(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(typeof navigator!=='undefined'&&navigator.webdriver&&!window.__diplo539On)return false;}catch(e){return false;}
 return true;
}
function t539(){return s?.clock?.ticks??0;}
function fin539(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h539(k){return typeof h2752==='function'?h2752('539|'+k):.5;}
function rng539(a,k){return a[0]+Math.floor(h539(k)*(a[1]-a[0]+1));}
function fill539(t,o={},p=null){
 const hf=s?.gender==='f',pf=p?.gender==='f';
 let r=String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>hf?b:a).replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>pf?b:a);
 for(const [k,v] of Object.entries(o))if(v!=null)r=r.split('{'+k+'}').join(String(v));
 return r;
}
function cn539(cc){return countries[cc]?.name||cc;}
function dIn539(t){try{if(typeof dIn385==='function')return dIn385(t);}catch(e){}try{return 'в '+month273(t,monthOf273);}catch(e){return '';}}
function ph539(){try{if(typeof phaseNow278==='function'&&phaseNow278())return 1;if(typeof inMonth307==='function'&&inMonth307())return 1;}catch(e){}return 0;}
function until539(t){try{return untilMonth273(t+ph539());}catch(e){return '';}} /* 539 по проверке: в ходе месяца тик уже новый, а месяц прежний — как 506 */
function into539(cc){try{return typeof intoCountry27536==='function'?intoCountry27536(cc):'в '+cn539(cc);}catch(e){return 'в '+cc;}}
function city539(){try{return residenceCity();}catch(e){return null;}}
function dip539(j=s?.job){return !!j&&j.professionId==='diplomat';}
function rd539(){return s?.diplo539||null;}
function st539(){const z=s.diplo539??={v:539,t0:t539(),mt:null,home:null,next:null,post:null,offer:null,n:0,hist:[]};z.hist??=[];return z;}
function hist539(z,o){z.hist.push(o);if(z.hist.length>20)z.hist.splice(0,z.hist.length-20);}
function log539(title,text){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('diplo539');
 try{log(title,text,'Работа');}finally{if(on){const i=ctx277.lastIndexOf('diplo539');if(i>=0)ctx277.splice(i,1);}}
}
function quiet539(key,fn){return typeof quiet385==='function'?quiet385('539|'+key,fn):fn();}
// Страна службы — страна министерства: при командировке — dip539.emp, дома — место работы. Только гражданину.
function homeOf539(j=s?.job){
 if(!dip539(j)||j.remote336)return null; /* 539 по проверке: при «работе из другой страны» 336 назначений нет — у работы два «места» */
 const cc=j.dip539?.emp||j.workplace?.country||s.country;
 const cit=(s.citizenships||[]).includes(cc)||s.citizenship===cc;
 return cit?cc:null;
}
function away539(t){try{return typeof heroAway416==='function'&&!!heroAway416(t);}catch(e){return false;}}
// Работа кончится сама (283: 67 лет или пенсионный возраст страны) раньше, чем через m месяцев?
function retireIn539(m){
 try{if(typeof heroAgeM283==='function'&&typeof workEndM283==='function')return heroAgeM283()+m>=workEndM283();}catch(e){}
 return fin539(s.age)*12+m>=67*12;
}
function place539(cc,city){return city+', '+cn539(cc);}
function co539(){return s?.job?.company18||null;}

// ---------- записи ----------
try{
 if(typeof recordRules277!=='undefined'&&Array.isArray(recordRules277))recordRules277.unshift(['answer',{fn:'diplo539'}]);
 if(typeof cooldown277!=='undefined'&&Array.isArray(cooldown277))cooldown277.push([/^(Новое назначение|Конец командировки|Назначение принято|Назначение отменили|Остаться не вышло|Командировку продлили|Продлить не вышло|Отказ от назначения|Ушли со службы|Назначение сорвалось|Дипломатический статус закончился) · /,0]);
 if(typeof yearPhrases277!=='undefined'&&Array.isArray(yearPhrases277))yearPhrases277.push([/^(Новое назначение|Конец командировки|Назначение принято|Назначение отменили|Остаться не вышло|Командировку продлили|Продлить не вышло|Отказ от назначения|Назначение сорвалось) · /,()=>'']);
}catch(e){}

// ---------- можно ли предлагать ----------
function busy539(){
 const z=rd539();return !!(z&&(z.offer&&['open','go'].includes(z.offer.st)));
}
function posted539(){const z=rd539();return !!(z&&z.post&&s?.country===z.post.cc&&dip539()&&s.job?.dip539);}
function blocked539(z,kind,t){
 const a=fin539(s.age);
 if(kind==='out'&&(a<C539.age[0]||a>C539.age[1]))return 'age';
 if(kind==='out'&&retireIn539(C539.lead+C539.post[1]))return 'age'; /* 539 по проверке: командировка не кончится уже после пенсии */
 try{if(typeof heroAway416==='function'&&heroAway416(t))return 'away';}catch(e){}
 if((s.clock?.tasks||[]).some(x=>x&&x.kind==='pathMove'&&!['completed','cancelled'].includes(x.state)))return 'move';
 if(s.move484?.plan||s.lease27576)return 'plan';
 try{const c=s.ofw495?.c;if(c&&['wait','on','leave'].includes(c.st))return 'ofw';}catch(e){}
 try{const dr=typeof st333r==='function'?st333r()?.dr:null;if(dr&&(dr.plan||dr.serve))return 'draft';}catch(e){}
 try{if(typeof cases513==='function'&&cases513().some(q=>q.g513&&['probe','charged','deal'].includes(q.g513.st)))return 'court';}catch(e){}
 try{if((path16().permitApplications||[]).some(p=>p&&p.sponsor402&&p.status==='pending'))return 'p402';}catch(e){}
 if(kind==='out'){try{if(typeof banNow341==='function'&&banNow341())return 'ban';}catch(e){}}
 return '';
}
function dest539(z,home,t){
 let list=[];
 try{list=(typeof liveCountries357==='function'?liveCountries357(countriesOf()):Object.keys(countries));}catch(e){list=Object.keys(countries);}
 list=list.filter(c=>c!==home&&countries[c]&&cities[c]&&cities[c].length&&(!z.post||c!==z.post.cc));
 if(!list.length)return null;
 const cc=list[Math.floor(h539('dest|'+z.n+'|'+t)*list.length)%list.length];
 return {cc,ci:0,city:cities[cc][0]};
}
function makeOffer539(z,t){
 const home=homeOf539();if(!home)return null;
 const kind=z.post?'back':'out';
 if(blocked539(z,kind,t))return null;
 let d;
 if(kind==='back'){const city=z.post.from?.city;let ci=(cities[home]||[]).indexOf(city);if(ci<0)ci=0;d={cc:home,ci,city:cities[home][ci]};}
 else{if(s.country!==home)return null;d=dest539(z,home,t);}
 if(!d)return null;
 z.n=fin539(z.n)+1;
 const o={id:'dip539-'+z.n+'-'+t,kind,cc:d.cc,ci:d.ci,city:d.city,t,until:t+C539.answer,at:t+C539.lead,st:'open',ask:0,sh:0};
 z.offer=o;
 const X=place539(o.cc,o.city),C=cn539(o.cc);
 if(kind==='out')log539(fill539(T539.recOffer,{C}),fill539(T539.recOfferT,{X,U:until539(o.until)}));
 else log539(fill539(T539.recBackOffer,{C:cn539(z.post.cc)}),fill539(T539.recBackOfferT,{X,D:dIn539(o.at)})); /* 539 по проверке: «Конец командировки» — страна командировки, как пункт */
 return o;
}

// ---------- переезд ----------
if(B539.moveTarget68)moveTarget68=function(kind,id,...a){
 if(kind==='diplo539'){const [cc,i]=String(id||'').split('~');if(!countries[cc]||!cities[cc])return null;return {country:cc,city:cities[cc][Number(i)||0]||cities[cc][0]};}
 return B539.moveTarget68.call(this,kind,id,...a);
};
if(B539.permitSource16)permitSource16=function(kind,id,country,...a){
 if(kind==='diplo539'){const cc=String(id||'').split('~')[0];return !!countries[cc]&&cc===country;}
 return B539.permitSource16.call(this,kind,id,country,...a);
};
// Дорогу, перевозку и залог оплачивает министерство.
if(B539.moveQuote68)moveQuote68=function(kind,...a){
 const q=B539.moveQuote68.call(this,kind,...a);
 if(kind==='diplo539'&&q)return {...q,own:0,needed:0,family:0,deposit:0,upfront:0,diplo539:1};
 return q;
};
function scale539(j,f){
 if(!(f>0)||!Number.isFinite(f)||f===1)return;
 const sc=v=>Number.isFinite(v)?Math.round(v*f):v;
 j.salary=sc(fin539(j.salary));
 if(Number.isFinite(j.hireFull27524))j.hireFull27524=sc(j.hireFull27524);
 const co=j.company18;
 if(co){
  if(Number.isFinite(co.budget))co.budget=co.budget*f;
  for(const v of co.vacancies||[])if(v&&Number.isFinite(v.salary))v.salary=sc(v.salary);
  for(const o of co.offers||[])if(o&&o.status==='offered'){if(Number.isFinite(o.salary))o.salary=sc(o.salary);if(Number.isFinite(o.oldSalary))o.oldSalary=sc(o.oldSalary);}
 }
}
// Работа переживает свой переезд (только переезд назначения: Z539.mv).
if(B539.finishMove16)finishMove16=function(...a){
 const M=Z539.mv,j=M?s.job:null,wh=s.workHours,x=s.path16,n=x?.experience?.employment?.length??0,from=s.country;
 const out=B539.finishMove16.apply(this,a);
 try{
  if(M&&j&&!s.job&&s.country!==from&&s.country===M.o.cc){
   const to=s.country,list=x.experience.employment;
   for(let i=list.length-1;i>=n;i--)if(list[i]&&list[i].reason==='relocation'&&list[i].title===j.title){list.splice(i,1);break;}
   const fx=fin539(fxRate86(from,to),1)||1;
   if(M.o.kind==='out'){
    const wp={...(j.workplace||{country:from})};
    scale539(j,fx*C539.mul);
    j.dip539={emp:from,wp,mul:C539.mul,t:t539(),cc:to};
    j.workplace={country:to,city:city539(),area:s.housing?.area||'center'};
   }else{
    const mul=fin539(j.dip539?.mul,1)||1,wp=j.dip539?.wp;
    scale539(j,fx/mul);
    j.workplace=wp?{...wp,country:to}:{country:to,city:city539(),area:s.housing?.area||'center'};
    delete j.dip539;
   }
   s.job=j;if(Number.isFinite(wh))s.workHours=wh;
   M.kept=1;
  }
 }catch(e){console.error(e);}
 return out;
};
// 539 по проверке: те же питомцы, которых проверит petMovePlan183 (дома и у вас): иначе «состав изменился» и переезд не идёт.
function pets539(){
 try{return (s.pets||[]).filter(p=>p&&p.alive&&(typeof petAtHome183!=='function'||petAtHome183(p))&&(typeof petHousehold183!=='function'||petHousehold183(p).keeper==='player')).map(p=>p.id);}catch(e){return [];}
}
function mate539(d){
 try{if(typeof mateOf484==='function')return mateOf484(d,'room');}catch(e){}
 try{
  const dd={country:d.country,city:d.city,host:null},M=typeof mate27578==='function'?mate27578(dd):null;if(!M)return null;
  const A=typeof ans27578==='function'?ans27578(M,dd):{k:'go'};
  return {pid:M.id,plan:A.k==='go'?'go':'stay',k:A.k};
 }catch(e){return null;}
}
function doMove539(z,o){
 const t=t539(),from=s.country,id=o.cc+'~'+o.ci,d={country:o.cc,city:o.city};
 let pid=null;
 if(o.kind==='out'){
  pid='dip539p-'+o.id;
  path16().permits.push({id:pid,country:o.cc,basis:'diplo539',source:o.cc,work:true,workHours:80,study:true,start:t,expires:null,diplo539:1});
 }
 let petIds=pets539();
 try{const q=moveQuote68('diplo539',id,'room',null,petIds);if(!q||q.petPlan?.blocked)petIds=[];}catch(e){petIds=[];}
 const task={id:'mv539-'+o.id,kind:'pathMove',label:'Переезд · '+o.city,state:'active',progress:1,duration:1,country:o.cc,city:o.city,
  basis:'diplo539',source:id,home68:'room',parent68:null,petIds183:petIds,calendarStart68:t-1,hours:0};
 const mate=mate539(d);if(mate)task.mate27578=mate;
 try{if(typeof careSelf484==='function'&&typeof careHand484==='function')for(const p of careSelf484(d))quiet539('care|'+o.id+'|'+p.id,()=>careHand484(p,false));}catch(e){}
 const head=s.log?.[0];
 Z539.mv={o};
 try{quiet539('move|'+o.id,()=>finishMove16(task));}catch(e){console.error(e);}
 const kept=!!Z539.mv?.kept;Z539.mv=null;
 const ok=s.country===o.cc&&kept;
 if(!ok){if(pid){const P=path16().permits,i=P.findIndex(p=>p&&p.id===pid);if(i>=0&&s.country!==o.cc)P.splice(i,1);}return false;}
 if(o.kind==='back'){for(const p of path16().permits)if(p&&p.diplo539&&p.country===from&&(p.expires===null||p.expires>t))p.expires=t;}
 // Запись прежнего пути «Переезд состоялся» — своими словами.
 try{
  const i=head?s.log.indexOf(head):s.log.length,added=i>0?s.log.slice(0,i):[];
  const e=added.find(x=>x&&x.title==='Переезд состоялся');
  if(e){
   const J=typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title;
   e.text=fill539(o.kind==='out'?T539.movedOut:T539.movedBack,{X:place539(o.cc,o.city),J,K:money(fin539(s.job.salary)/12)});
   e.diplo539=1;
  }
 }catch(e){}
 return true;
}
function exec539(z,o){
 const t=t539();
 if(!dip539()||!homeOf539()){hist539(z,{t,k:o.kind,cc:o.cc,ok:0,why:'job'});z.offer=null;return;}
 let away=false;try{away=typeof heroAway416==='function'&&!!heroAway416(t);}catch(e){}
 if(away&&o.sh<C539.shift){o.sh++;o.at=t+1;return;}
 const from=s.country,city0=city539();
 let ok=false;if(!away){try{ok=doMove539(z,o);}catch(e){console.error(e);ok=false;}}
 if(ok){
  hist539(z,{t,k:o.kind,cc:o.cc,ok:1});
  if(o.kind==='out'){z.post={cc:o.cc,city:o.city,t0:t,until:t+rng539(C539.post,'post|'+o.id),from:{cc:from,city:city0}};z.next=z.post.until-C539.lead;}
  else{z.post=null;z.next=t+rng539(C539.home,'home|'+o.id);}
  z.offer=null;return;
 }
 if(o.sh<C539.shift){o.sh++;o.at=t+1;return;}
 hist539(z,{t,k:o.kind,cc:o.cc,ok:0,why:'move'});
 z.offer=null;z.next=t+12;
 log539(fill539(T539.recFail,{C:cn539(o.cc)}),T539.recFailT);
}
function endPost539(z,t){
 const cc=z.post.cc;
 for(const p of path16().permits)if(p&&p.diplo539&&p.country===cc&&(p.expires===null||p.expires>t+C539.grace))p.expires=t+C539.grace;
 if(s.job?.dip539&&!dip539())delete s.job.dip539;
 hist539(z,{t,k:'lost',cc,ok:1});
 z.post=null;z.offer=null;
 if(s.country===cc)log539(fill539(T539.recLost,{C:cn539(cc)}),T539.recLostT);
}

// ---------- месяц ----------
function month539(){
 if(!on539())return;
 const t=t539();let z=rd539();
 if(!z){
  if(!dip539()||!homeOf539())return;
  z=st539();z.home=homeOf539();z.next=t+rng539(C539.first,'first|'+t);z.mt=t;s.job.d539=t;return;
 }
 if(z.mt===t)return;z.mt=t;
 // 539 по проверке: новая работа дипломатом после перерыва — первое назначение снова через first, а не сразу.
 if(dip539()&&!s.job.d539){s.job.d539=t;if(!z.post&&!z.offer&&fin539(z.next,t)<t+C539.first[0])z.next=t+rng539(C539.first,'first|'+t);}
 if(z.post&&(s.country!==z.post.cc||!dip539()||!s.job.dip539))endPost539(z,t);
 const o=z.offer;
 if(o){
  if(!dip539()){z.offer=null;}
  else if(t>=o.at){if(['open','go'].includes(o.st))exec539(z,o);else z.offer=null;}
 }
 if(!z.offer&&dip539()&&homeOf539()&&t>=fin539(z.next,t))makeOffer539(z,t);
}
if(B539.autonomousMonth)autonomousMonth=function(...a){
 const r=B539.autonomousMonth.apply(this,a);
 try{month539();}catch(e){console.error(e);}
 return r;
};

// ---------- окно ----------
function stayP539(o){
 const co=co539(),C=o.kind==='out'?C539.stay:C539.ext;
 let p=C.base+(fin539(co?.performance,50)-50)/100*C.perf+(fin539(co?.manager,55)-55)/100*C.mgr;
 if(o.kind==='out'){
  try{const k=(s.people||[]).filter(q=>q&&q.alive!==false&&q.age>=6&&q.age<18&&typeof ownChild53==='function'&&ownChild53(q)).length;p+=Math.min(3,k)*C.kid;}catch(e){}
  try{if((s.people||[]).some(q=>q&&q.alive!==false&&q.aging58?.care?.mode==='self'&&q.aging58.care.status!=='ended'))p+=C.care;}catch(e){}
 }
 return Math.max(C.min,Math.min(C.max,p));
}
function extOld539(z){return !!(z&&z.post&&retireIn539(fin539(z.post.until)+C539.extend-t539()));}
function otherBasis539(cc){
 if((s.citizenships||[]).includes(cc)||s.citizenship===cc)return true;
 try{if(typeof citizenRight31==='function'&&citizenRight31(cc))return true;}catch(e){}
 try{return path16().permits.some(p=>p&&!p.diplo539&&typeof validPermit31==='function'&&validPermit31(p,cc));}catch(e){return false;}
}
function famRow539(o){
 const d={country:o.cc,city:o.city,host:null},out=[];
 try{
  const M=typeof mate27578==='function'?mate27578(d):null;
  if(M){const A=typeof ans27578==='function'?ans27578(M,d):{k:'go'};out.push(fill539(A.k==='go'?T539.mateGo:A.k==='split'?T539.mateSplit:T539.mateStay,{N:M.name},M));}
 }catch(e){}
 try{
  // 539 по проверке: с вами едут дети, которые живут с вами; тем, у кого второй родитель здесь и не с вами, нужно его согласие (446).
  const kids=(s.people||[]).filter(q=>q&&q.alive!==false&&q.age<18&&typeof ownChild53==='function'&&ownChild53(q)&&q.country===s.country);
  const home=kids.filter(k=>{try{return !(typeof with27581==='function'&&with27581(k))&&!(typeof awayLong289==='function'&&awayLong289(k));}catch(e){return true;}});
  const ask=home.filter(k=>consent539(k,o));
  const go=home.filter(k=>!ask.includes(k)),nm=a=>a.map(k=>typeof given27536==='function'?given27536(k):k.name).join(', ');
  if(go.length)out.push(fill539(go.length>1?T539.kidsGo:T539.kidGo,{N:nm(go)}));
  if(ask.length)out.push(fill539(T539.kidsAsk,{N:nm(ask)}));
 }catch(e){}
 if(!out.length)return T539.alone;
 const r=out.join('; ');return r[0].toUpperCase()+r.slice(1);
}
function consent539(k,o){
 try{
  if(typeof on446!=='function'||!on446()||typeof otherParent446!=='function')return false;
  const E=otherParent446(k);if(!E||E.alive===false||fin539(E.age)<18||E.country!==s.country)return false;
  if(typeof homeWith446==='function'&&homeWith446(E))return false;
  if(typeof jailed446==='function'&&jailed446(E))return false;
  if(o.cc===s.country&&typeof cityOf446==='function'&&cityOf446(E)===o.city)return false;
  return true;
 }catch(e){return false;}
}
function langRow539(cc){
 try{
  const L=country16[cc]?.[0];if(!L)return '';
  const name=typeof lang16!=='undefined'?lang16[L]||L:L,lv=typeof level16==='function'?level16(L):0;
  const W=T539.langW[lv>=5?3:lv>=3?2:lv>=1?1:0];
  return fill539(T539.langLine,{L:name,W});
 }catch(e){return '';}
}
function lossRow539(o){
 try{
  if(typeof moveLoss27578!=='function')return '';
  const L=moveLoss27578('diplo539',o.cc+'~'+o.ci,{country:o.cc,city:o.city},'room');
  const M=typeof T27578!=='undefined'?T27578.move||{}:{},skip=new Set([M.jobAbroadShort,M.jobNewShort].filter(Boolean));
  const a=(Array.isArray(L)?L:[]).filter(x=>x&&!skip.has(x.short)).map(x=>String(x.short||x.text||'').trim()).filter(Boolean);
  return a.slice(0,3).join('; ');
 }catch(e){return '';}
}
function dipMenu539(id){
 const z=rd539(),o=z?.offer;
 if(!o||o.id!==id||o.st!=='open'){try{closeModal();}catch(e){}return;}
 const C=cn539(o.cc),X=place539(o.cc,o.city),out=o.kind==='out',j=s.job;
 const title=fill539(out?T539.titleOut:T539.titleBack,{C:out?C:cn539(z.post?.cc||o.cc)});
 const text=fill539(out?T539.textOut:T539.textBack,{X})+'\n'+fill539(T539.more,{U:until539(o.until)});
 const sal=out?fin539(j?.salary)*fin539(fxRate86(s.country,o.cc),1)*C539.mul:fin539(j?.salary)*fin539(fxRate86(s.country,o.cc),1)/(fin539(j?.dip539?.mul,1)||1);
 const kMon=moneyCc539(sal/12,o.cc),rMon=money(sal/12/(fin539(fxRate86(s.country,o.cc),1)||1));
 const rows=[{label:T539.rowWhere,value:X},{label:T539.rowWhen,value:dIn539(o.at)},
  {label:T539.rowPay,value:fill539(out?T539.rowPayV:T539.rowPayBack,{K:kMon,R:rMon})},
  {label:T539.rowFamily,value:famRow539(o)}];
 const lr=langRow539(o.cc);if(lr)rows.push({label:T539.rowLang,value:lr});
 const ls=lossRow539(o);if(ls)rows.push({label:T539.rowLoss,value:ls});
 if(out)rows.push({label:T539.rowWhy,value:T539.why});
 const done=()=>{try{save();}catch(e){}try{closeModal();}catch(e){}try{render();}catch(e){}};
 const goL=fill539(out?T539.goOut:T539.goBack,{C});
 const opts=[{label:goL,hint:fill539(T539.goHint,{D:dIn539(o.at)}),fn:()=>{answer539(o.id,'yes');done();}}];
 const p=stayP539(o),key='539|'+(out?'stay':'ext')+'|'+o.id;
 if(typeof chanceOpt436==='function')opts.push(chanceOpt436(out?T539.stay:T539.ext,key,p,ok=>{answer539(o.id,ok?'stayOk':'stayNo');done();},{word:out?T539.stayWord:T539.extWord,why:o.ask?T539.asked:!out&&extOld539(z)?T539.extOld:null}));
 if(out)opts.push({label:T539.no,hint:T539.noHint,fn:()=>{answer539(o.id,'no');done();}});
 else{const ob=otherBasis539(o.kind==='back'&&z.post?z.post.cc:s.country);opts.push(ob?{label:T539.quit,hint:T539.quitHint,fn:()=>{answer539(o.id,'quit');done();}}:{label:T539.quit,disabled:true,why:T539.quitWhy,hint:T539.quitWhy,fn:()=>{}});}
 if(typeof nextCard273!=='undefined')nextCard273={kind:'diplo539',area:T539.menuTitle,title,h2:'hide',build:()=>({text:false,sub:text,rows,main:[goL,out?T539.stay:T539.ext],foot:[]})};
 try{show(title,text,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
window.dipMenu539=dipMenu539;
function answer539(id,how){
 const z=rd539(),o=z?.offer;if(!o||o.id!==id||o.st!=='open')return false;
 const t=t539(),C=cn539(o.cc),X=place539(o.cc,o.city);
 if(how==='yes'){o.st='go';log539(fill539(T539.recYes,{C}),fill539(T539.recYesT,{X,D:dIn539(o.at)}));return true;}
 if(how==='stayOk'){
  o.ask=1;o.st='stay';hist539(z,{t,k:o.kind,cc:o.cc,ok:0,why:'stay'});
  if(o.kind==='out'){z.next=t+C539.home[0];log539(fill539(T539.recStayOk,{C}),T539.recStayOkT);}
  else{if(extOld539(z))return false;z.post.until+=C539.extend;z.next=z.post.until-C539.lead;log539(fill539(T539.recExtOk,{C:cn539(z.post.cc)}),fill539(T539.recExtOkT,{D:month273(z.post.until,monthOf273)}));}
  z.offer=null;return true;
 }
 if(how==='stayNo'){o.ask=1;log539(fill539(o.kind==='out'?T539.recStayNo:T539.recExtNo,{C:o.kind==='out'?C:cn539(z.post?.cc||o.cc)}),o.kind==='out'?T539.recStayNoT:T539.recExtNoT);return true;}
 if(how==='no'&&o.kind==='out'){
  o.st='no';hist539(z,{t,k:o.kind,cc:o.cc,ok:0,why:'no'});
  const co=co539();if(co){co.manager=Math.max(0,fin539(co.manager,55)-C539.refuse.mgr);co.performance=Math.max(0,fin539(co.performance,50)-C539.refuse.perf);}
  z.next=t+rng539(C539.home,'no|'+o.id);z.offer=null;
  log539(fill539(T539.recNo,{C}),T539.recNoT);return true;
 }
 if(how==='quit'&&o.kind==='back'&&z.post){
  const cc=z.post.cc;if(!otherBasis539(cc))return false;
  const x=path16(),j=s.job;
  if(j){x.experience.employment.push({title:j.title,profession:j.professionId,employer:j.employer,employerId:j.company18?.id,companyHistory:j.company18?.history,end:t,reason:'quit',diplo539:1});s.job=null;}
  for(const p of x.permits)if(p&&p.diplo539&&p.country===cc&&(p.expires===null||p.expires>t))p.expires=t;
  hist539(z,{t,k:'quit',cc,ok:1});z.post=null;z.offer=null;
  log539(fill539(T539.recQuit,{C:cn539(cc)}),T539.recQuitT);return true;
 }
 return false;
}
window.answer539=answer539;

// ---------- «Ожидают ответа» ----------
function item539(){
 const z=rd539(),o=z?.offer;
 if(!on539()||!o||o.st!=='open'||t539()>o.until)return [];
 // 539 по проверке: пункт дописывается снаружи фильтров отсрочки (531 — раньше), «×» проверяем сами.
 try{if(typeof snoozed270==='function'&&snoozed270({kind:'diplo539',id:o.id},{status:'offered',expires:o.until}))return [];}catch(e){}
 return [{ref:{kind:'diplo539',id:o.id},q:{status:'offered',expires:o.until},title:fill539(o.kind==='out'?T539.item:T539.itemBack,{C:cn539(o.kind==='out'?o.cc:z.post?.cc||o.cc)}),
  note:fill539(T539.itemNote,{U:until539(o.until)}),expires:o.until}];
}
if(B539.decisionItems24)decisionItems24=function(...a){
 const list=B539.decisionItems24.apply(this,a);
 try{const add=item539();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B539.decisionRecord24)decisionRecord24=function(ref,...a){if(ref?.kind!=='diplo539')return B539.decisionRecord24.call(this,ref,...a);const o=rd539()?.offer;return o&&o.id===ref.id&&o.st==='open'?{status:'offered',expires:o.until}:null;};
if(B539.decisionActive24)decisionActive24=function(ref,...a){if(ref?.kind!=='diplo539')return B539.decisionActive24.call(this,ref,...a);const o=rd539()?.offer;return !!(on539()&&o&&o.id===ref.id&&o.st==='open'&&t539()<=o.until);};
if(B539.openDecision24)openDecision24=function(kind,id,...a){return kind==='diplo539'?dipMenu539(id):B539.openDecision24.call(this,kind,id,...a);};
if(B539.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='diplo539'?(decisionActive24(ref)?'snooze':null):B539.dismissKind59.call(this,ref,...a);};
if(B539.topic270)topic270=function(ref,q,...a){return ref?.kind==='diplo539'?'diplo539':B539.topic270.call(this,ref,q,...a);};
// Решение героя 382 — тем же окном.
try{
 if(typeof K382==='object'&&K382){
  const O=(re,tags,w)=>{const t=tags.split(/\s+/);return {re,tags:new Set(t),grp:['yes','no','half','later'].find(g=>t.includes(g))||'yes',w};};
  K382.diplo539={key:'diplo539',refs:['diplo539'],off:0,ctx:'',cls:'answer',subRe:null,qtRe:null,thenRe:[],moneyRe:null,costlyQRe:null,
   opts:[O(/^Согласиться/,'yes work bold',1),O(/^Вернуться домой/,'yes home family',1),O(/^Попросить остаться дома/,'half home safe family',.8),
    O(/^Попросить продлить командировку/,'half work bold',.75),O(/^Отказаться$/,'no home safe',.5),O(/^Остаться здесь и уйти со службы/,'no bold',.25)]};
 }
}catch(e){}

// ---------- работодатель, право работать, ПМЖ ----------
if(B539.emp336)emp336=function(j,...a){
 const J=j===undefined?s?.job:j;
 if(J&&J.dip539&&J.dip539.emp)return J.dip539.emp;
 return B539.emp336.call(this,j,...a);
};
function noDip539(fn){
 const x=s?.path16,keep=x?.permits;
 if(!Array.isArray(keep)||!keep.some(p=>p&&p.diplo539))return fn();
 x.permits=keep.map(p=>p&&p.diplo539?{...p,work:false,workHours:0}:p);
 try{return fn();}finally{x.permits=keep;}
}
if(B539.rights31)rights31=function(country,v=null,...a){
 if(on539()&&v&&v.country===country&&(v.profession||v.professionId)!=='diplomat')return noDip539(()=>B539.rights31.call(this,country,v,...a));
 return B539.rights31.call(this,country,v,...a);
};
if(B539.permitCovered128)permitCovered128=function(kind,...a){
 if(on539()&&kind==='work')return noDip539(()=>B539.permitCovered128.call(this,kind,...a));
 return B539.permitCovered128.call(this,kind,...a);
};
if(B539.settlementQuote124)settlementQuote124=function(...a){
 const q=B539.settlementQuote124.apply(this,a);
 try{
  if(on539()&&q&&Array.isArray(q.reasons)&&s.path16){
   const cc=q.country,dip=s.path16.permits.some(p=>p&&p.diplo539&&validPermit31(p,cc));
   const other=s.path16.permits.some(p=>p&&!p.diplo539&&validPermit31(p,cc));
   if(dip&&!other&&!q.reasons.includes(T539.settle)){q.reasons.push(T539.settle);if('ok' in q)q.ok=false;}
  }
 }catch(e){console.error(e);}
 return q;
};

// ---------- стыки ----------
if(B539.why495)why495=function(...a){
 try{if(on539()&&posted539())return T539.why495;if(on539()&&busy539())return T539.why495b;}catch(e){}
 return B539.why495.apply(this,a);
};
if(B539.build402)build402=function(...a){
 try{if(on539()&&(posted539()||busy539()))return null;}catch(e){}
 return B539.build402.apply(this,a);
};
// 539 по проверке: работа в посольстве «удалённо» с собой не уезжает (у неё место — посольство и министерство дома): иначе
// переезд прежним путём 336 оставил бы надбавку и место посольства. Уехали из страны посольства не по назначению — работа кончается.
if(B539.abFor336)abFor336=function(j,...a){
 try{if(on539()&&(Z539.mv||j&&j.dip539))return null;}catch(e){}
 return B539.abFor336.call(this,j,...a);
};
// 539 по проверке: место работы в посольстве — страна посольства (валюта, вилка, индексация), но читателям про работодателя
// (право на часы 302, договор 305, место выше 299, сокращения) нужна страна министерства — как 336.2 (empView336).
function dipView539(j,fn){
 if(!j||!j.dip539||!j.dip539.wp||!on539())return fn();
 const keep=j.workplace;j.workplace={...j.dip539.wp};
 try{return fn();}finally{j.workplace=keep;}
}
for(const k of ['cc302','outcome305','slotOpen299']){
 const b=B539[k];if(!b)continue;
 window[k]=function(j,...a){const J=j===undefined?s?.job:j;return dipView539(J,()=>b.call(this,j,...a));};
}
if(B539.layoffRisk231)layoffRisk231=function(...a){return dipView539(s?.job,()=>B539.layoffRisk231.apply(this,a));};
if(B539.plan484)plan484=function(z,...a){
 try{if(on539()&&busy539())return false;}catch(e){}
 return B539.plan484.call(this,z,...a);
};
// Прогноз: месяц переезда — в деньгах новой страны с возвратом залога; дальше — пометка.
function dep539(){
 const h=s.housing;if(!h||!(fin539(h.deposit)>0)||h.deposit43||h.mode!=='rent')return 0;
 try{return fin539(h.deposit)*fxRate86(h.depositCountry||s.country);}catch(e){return 0;}
}
if(B539.forecast27514)forecast27514=function(...a){
 const out=B539.forecast27514.apply(this,a);
 try{
  const z=rd539(),o=z?.offer;
  if(on539()&&o&&['open','go'].includes(o.st)&&Array.isArray(out)&&dip539()&&!away539(o.at)){
   const fx=fin539(fxRate86(s.country,o.cc),1)||1,dep=dep539(),n1=fill539(T539.fc1,{C:o.city}),n2=T539.fc2;
   for(const r of out){
    if(!r||!Number.isFinite(r.tick))continue;
    if(r.tick>=o.at&&Number.isFinite(r.cash)){r.cash=(r.cash+dep)*fx;r.fx539=fx;r.cc539=o.cc;}
    if(Array.isArray(r.notes)){if(r.tick===o.at&&!r.notes.includes(n1))r.notes.push(n1);else if(r.tick>o.at&&!r.notes.includes(n2))r.notes.push(n2);}
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// 539 по проверке: экран «Финансов» пишет деньги прогноза в валюте страны, где вы сейчас (money): строки с месяца переезда —
// обратно по курсу, а сумма там — пометкой в месяц переезда. Сам прогноз (forecast27514) — в деньгах новой страны (= факт).
function moneyCc539(v,cc){return Math.round(fin539(v)).toLocaleString('ru-RU')+'\u00a0'+(countries[cc]?.currency||'');}
if(B539.budgetHTML27514)budgetHTML27514=function(P,F,...a){
 try{
  if(Array.isArray(F)&&F.some(r=>r&&r.fx539)){
   const n1=F.find(r=>r&&r.fx539);
   F=F.map(r=>{
    if(!r||!(r.fx539>0))return r;
    const notes=Array.isArray(r.notes)?[...r.notes]:[];
    if(r===n1&&Number.isFinite(r.cash))notes.push(fill539(T539.fcThere,{K:moneyCc539(r.cash,r.cc539)}));
    return {...r,cash:r.cash/r.fx539,notes};
   });
  }
 }catch(e){console.error(e);}
 return B539.budgetHTML27514.call(this,P,F,...a);
};

// ---------- продолжение 274 ----------
if(B539.transformLife274)transformLife274=function(F,O,...rest){
 try{return B539.transformLife274.call(this,F,O,...rest);}
 finally{try{if(F&&typeof F==='object')delete F.diplo539;}catch(e){}}
};
