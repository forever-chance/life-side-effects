'use strict';
// Сборка 275.62: «Цикл ЭКО» и «Попытка зачатия» — почему серая кнопка. Последним перед bootstrap61.js.
// Жалоба 03.12 (Австралия, героине 48, муж хочет детей): «Оплатить цикл ЭКО» и «Попробовать в этом месяце» серые без
// причины. Было (outcomes.js fertilityMenu): своими клетками — жёсткий обрез 45 лет, причина нигде не написана, шанс ЭКО
// в 40+ — один на всех (15% × здоровье, на экране 19% и в 48); согласие партнёра — только childrenWish 'yes', а «Стать
// родителем» (275.19 consent27519) пускал и 'later' с данным согласием — кнопка пути живая, окно серое.
// Стало:
//  • своими клетками — до 50 лет, шанс по возрасту честно падает (outcomes.js conceptionChance, точечно «275.62»):
//    с 43 зачатие 3% → 0,4% в месяц к 49, ЭКО 7% → 1% за цикл; с 50 — серая «После 50 лет — только с донорскими клетками»;
//  • с 43 лет в обоих окнах — путь «ЭКО с донорской яйцеклеткой» (eggMenu27562): закон и возрастной предел клиник страны
//    (eggLaw27562), дома нельзя или поздно — Испания или США (как донорское ЭКО 275.19), шанс от возраста не зависит;
//    задача — прежняя 'fertility' (method 'ivf', egg27562), итог — прежним путём outcomes.js, двойня — twins287;
//  • согласие партнёра — одно понятие «хочет ещё детей» (consentWhy27562 по wantKids27547/kidsOf27547): не хочет детей,
//    пока не готов(а) (без данного согласия), уже столько детей, сколько хочет (только при начале: уже оплаченную попытку
//    в месяц ответа это не останавливает — consent27519 и outcomes.js читают его без этой проверки);
//  • любая серая кнопка этих окон — с причиной (why): возраст, пара, другая страна, согласие, уже ждёте, деньги (+ «Финансы»).
// Числа на кнопке и в тексте = задача: шанс — conceptionChance (с эмбрионами 287), цена — c().cost × 0,12.
// Случайные числа игры не тратятся (бросок цикла — прежний, в месяц ответа).

const base27562={fertilityMenu,consent27519,common27519,paths27519,reproductionMenu65,finishTask};

// ---------- ЭКО с донорской яйцеклеткой: закон и возраст ----------
// Шаги [год, предел возраста женщины, которая вынашивает]; 0 или нет шага — дома не делают. По памяти, 2025–2026, «?» — не уверены.
// Германия (Embryonenschutzgesetz), Турция, Египет, Марокко, Индонезия — запрещено; Япония и Китай — на деле не найти.
const eggLaw27562={
 nl:[[1990,45]],      // клиники — до 45 (?)
 rs:[[2017,50]],      // закон 2017 (?)
 ru:[[1995,52]],      // предела в законе нет, клиники — около 52
 us:[[1985,55]],      // клиники — до 55
 br:[[1992,50]],      // правила CFM — 50
 jp:[],
 fr:[[1994,45]],      // перенос — до 45 (декрет 2021)
 es:[[1988,50]],      // рекомендация — 50
 de:[],
 uk:[[1991,50]],      // предела в законе нет, клиники — около 50
 ca:[[1990,50]],
 kr:[[2005,50]],      // (?)
 cn:[],
 mx:[[2000,50]],
 it:[[2014,50]],      // с решения Конституционного суда 2014
 au:[[1995,50]],      // только без оплаты донору; клиники — около 50
 tr:[],
 za:[[1990,50]],
 th:[[2015,50]],      // (?)
 no:[[2021,46]],      // с 2021; клиники — до 46 (?)
 in:[[2005,50]],      // ART Act 2021 — 50
 id:[],eg:[],ma:[],
 pl:[[1990,50]],
 kz:[[2004,51]],ke:[[2000,50]], /* 358: Казахстан — оценка (С) */
 ar:[[2013,50]], /* 374 */
 ae:[[2010,50]], /* 384 */
 ph:[[2005,50]] /* 397 */,
 pe:[[1997,50]], /* 570 */
 ng:[[2000,50]], /* 569: C */
 jm:[[2000,50]], /* 572: C */
 mn:[[2011,45]], /* 573: C */
 sg:[[1997,45]] /* 580: ЭКО своими клетками — до 45 лет (C) */,
 tz:[[2000,50]] /* 581: копия ke */,
 np:[[2010,45]] /* 583: C */
};
const eggDest27562=['es','us'];
const eggCost27562={es:9000,us:35000}; // евро 2021: цикл с донорской яйцеклеткой в частной клинике для иностранцев
const eggHome27562=1.8;                // дома — цикл ЭКО (c().cost × 0,12) × 1,8: донор, синхронизация, банк
function eggMax27562(cc=s.country,year=s.year){return Number(step27519(eggLaw27562[cc],year,0))||0;}

// ---------- Мелочи ----------
function pct27562(p){p=Number(p)||0;if(p<=0)return '0%';if(p<.0095)return String(Math.round(p*1000)/10).replace('.',',')+'%';return Math.round(p*100)+'%';}
function ageTo27562(n){return n+' '+plural27519(n,'года','лет','лет');} // «до 50 лет», «до 52 лет»
// Женщина пары, которая вынашивает: {id, age, p}. null — нет такой.
function her27562(){
 const p=currentPartner()||null;
 if(s.gender==='f')return {id:'player',age:s.age,p};
 if(p&&p.gender==='f')return {id:p.id,age:p.age,p};
 return null;
}
// 458: где кончается своя фертильность: у героини — менопауза (fertEnd458), у партнёрши и без 458 — 50 лет, как было.
function fertEnd27562(her){return her&&her.id==='player'&&typeof fertEnd458==='function'?fertEnd458():50;}
function fertMeno27562(her){return !!(her&&her.id==='player'&&typeof fertOn458==='function'&&fertOn458());}
function fertWhy27562(her){return fertMeno27562(her)&&typeof T458==='object'?T458.fert.why:'После 50 лет — только с донорскими клетками';}
function busyWhy27562(){
 const b=s.familyLife?.birth;
 if(b)return b.method==='adoption'?'Вы уже ждёте ребёнка из детского дома':'Вы уже ждёте ребёнка';
 if(s.flags?.childPending||(s.pending||[]).some(q=>q?.type==='unexpectedPregnancy'))return 'Вы уже ждёте ребёнка';
 return 'Попытка уже идёт';
}

// ---------- Согласие партнёра: «хочет ещё детей» ----------
// ongoing — для уже оплаченной попытки (итог в месяц ответа): «уже столько детей, сколько хочет» её не останавливает.
function consentWhy27562(p,ongoing=false){
 if(!p)return '';
 let w;
 try{w=typeof wantKids27547==='function'?wantKids27547(p):null;}catch(e){w=null;}
 if(!w)w={n:p.childrenWish==='no'?0:2,later:p.childrenWish!=='yes'&&p.childrenWish!=='no'};
 if(p.childrenWish==='no'||w.n===0)return p.name+' не хочет детей';
 if(w.later){
  if(p.childConsent)return ''; // согласие уже дано в разговоре (chapter.js) — как 275.19
  return p.name+' пока не '+she27519(p,'готова','готов')+' к ребёнку — к этому разговору можно вернуться позже';
 }
 let kids=0;try{kids=typeof kidsOf27547==='function'?kidsOf27547(p).length:0;}catch(e){}
 if(!ongoing&&kids>=w.n)return p.name+' не хочет больше детей';
 return '';
}
consent27519=function(p){return !!p&&!consentWhy27562(p,true);};
common27519=function(x,...rest){
 const w=base27562.common27519.call(this,x,...rest);
 if(w&&x?.p&&w===x.p.name+' пока не '+she27519(x.p,'готова','готов')+' к ребёнку')return consentWhy27562(x.p)||w;
 if(!w&&x?.p)return consentWhy27562(x.p); // начать: ещё и «не хочет больше детей»
 return w;
};

// ---------- Своими клетками: причина серой кнопки ----------
function ownWhy27562(method){
 const p=currentPartner()||null,natural=method==='natural';
 if(s.dead)return 'Жизнь закончилась';
 if(s.age<18)return 'С 18 лет';
 if(natural&&!p)return 'Для зачатия нужна пара';
 if(natural&&p.gender===s.gender)return 'Для зачатия нужны мужчина и женщина';
 const her=her27562();
 if(!her)return 'Нужна партнёрша, которая выносит ребёнка';
 if(her.age>=fertEnd27562(her))return fertWhy27562(her); // 458: менопауза героини вместо порога 50
 if(p){
  if(p.age<18)return p.name+' ещё нет 18';
  if(p.country!==s.country)return p.name+' сейчас живёт в другой стране';
  const c=consentWhy27562(p);if(c)return c;
 }
 if(fertilityBusy())return busyWhy27562();
 const cost=natural?0:c().cost*.12*(typeof costW2943==='function'?costW2943():1)/* 294.3 */,have=expenseAvailable231();
 if(have<cost)return 'Не хватает денег: нужно '+money(cost)+', на счёте '+money(Math.max(0,have));
 return '';
}

// ---------- ЭКО с донорской яйцеклеткой ----------
// '' — можно в стране dest, иначе причина.
function eggWhy27562(dest,her=her27562()){
 const home=law27519();
 if(dest!==s.country&&home.banDonor)return In27519(s.country)+' донорские клетки запрещены, в том числе за границей';
 const max=eggMax27562(dest);
 if(!max)return In27519(dest)+' ЭКО с донорской яйцеклеткой не делают';
 if(her&&her.age>max)return In27519(dest)+' клиники берут до '+ageTo27562(max);
 return '';
}
function eggQuote27562(dest,her=her27562()){
 const home=dest===s.country;
 const clinic=home?Math.round(c().cost*.12*eggHome27562):eur27519(eggCost27562[dest]||16000);
 const travel=home?0:eur27519(travel27519(dest,2,'donor'));
 const h=her?health27519(her.id):70,base=Math.max(.04,Math.min(.55,.45*(.65+h/285)));
 const k=typeof embryos287==='function'?embryos287(dest):1,chance=typeof ivfGain287==='function'?ivfGain287(base,k):base;
 return {dest,clinic,travel,cost:clinic+travel,base,k,chance,months:3};
}
// Куда можно: дома, если можно; иначе — за границей.
function eggDests27562(her=her27562()){
 const all=[s.country,...eggDest27562.filter(d=>d!==s.country)];
 if(!eggWhy27562(s.country,her))return [s.country];
 return all.filter(d=>d!==s.country&&!eggWhy27562(d,her));
}
function eggBest27562(her=her27562()){return eggDests27562(her).map(d=>eggQuote27562(d,her)).sort((a,b)=>a.cost-b.cost)[0]||null;}
// Почему путь закрыт совсем (ни дома, ни за границей) — для серой кнопки: «В Австралии и в Испании клиники берут до 50 лет,
// в США — до 55», «В Германии ЭКО с донорской яйцеклеткой не делают, в Испании клиники берут до 50 лет, в США — до 55».
function eggClosed27562(her=her27562()){
 if(eggBest27562(her))return '';
 const home=law27519();
 if(home.banDonor)return In27519(s.country)+' донорские клетки запрещены, в том числе за границей';
 const all=[s.country,...eggDest27562.filter(d=>d!==s.country)],ban=[],ages=new Map();
 for(const d of all){const m=eggMax27562(d);if(!m)ban.push(d);else if(her&&her.age>m){if(!ages.has(m))ages.set(m,[]);ages.get(m).push(d);}}
 const parts=[];
 if(ban.length)parts.push(ban.map(in27519).join(' и ')+' ЭКО с донорской яйцеклеткой не делают');
 let first=true;
 for(const [m,ds] of [...ages.entries()].sort((a,b)=>a[0]-b[0])){parts.push(ds.map(in27519).join(' и ')+(first?' клиники берут до '+ageTo27562(m):' — до '+m));first=false;}
 const t=parts.join(', ')||eggWhy27562(s.country,her);
 return t.charAt(0).toUpperCase()+t.slice(1);
}
function eggCommon27562(){
 const x=pair27519();
 if(x.kind!=='mf')return 'Этот путь — для пары мужчины и женщины';
 return common27519(x)||'';
}
function eggMenu27562(){
 ensureRelations();
 const x=pair27519();
 if(x.kind!=='mf')return reproductionMenu65();
 const run=()=>eggMenuRaw27562();
 if(typeof withShow287!=='function')return run();
 const her=her27562(),best=eggBest27562(her),cc=best?.dest||s.country;
 return withShow287('ЭКО с донорской яйцеклеткой',(text,opts)=>{
  const base=best?best.base:.45;
  if(typeof cutHints287==='function')opts=cutHints287(opts,/^Начать цикл · /,eggDests27562(her));
  return {text,opts:insertBefore287(opts,/^Начать цикл · /,embryoOpts287(cc,base,her?.age||30,()=>eggMenu27562())),row:embryoRow287(cc,her?.age||30)};
 },run);
}
function eggMenuRaw27562(){
 const x=pair27519(),p=x.p,her=her27562(),why=eggCommon27562(),closed=why?'':eggClosed27562(her);
 const dad=s.gender==='f'?p.name:'вы';
 const intro='Яйцеклетку даёт анонимная молодая женщина-донор. '+(s.gender==='f'?'Отец по крови — '+p.name+', вынашиваете вы.':'Отец по крови — вы, вынашивает '+p.name+'.')+
  ' Шанс почти не зависит от возраста той, кто вынашивает: он как у молодой женщины. По документам ребёнок — ваш общий.';
 const opts=[];
 const list=closed?[s.country]:eggDests27562(her);
 for(const d of list){
  const w=why||eggWhy27562(d,her),q=eggQuote27562(d,her),short=!w&&expenseAvailable231()<q.cost;
  opts.push({label:'Начать цикл · '+in27519(d),disabled:!!w||short,why:w?(closed||w):(short?'Не хватает денег: нужно '+money(q.cost)+', на счёте '+money(Math.max(0,expenseAvailable231())):''),
   hint:w?'':money(q.cost)+' · ответ через 3 мес. · шанс '+pct27562(q.chance),fn:()=>{if(startEgg27562(d)){save();render();}}});
 }
 const best=eggBest27562(her);
 if(!why&&best&&expenseAvailable231()<best.cost&&typeof financeMenu==='function')opts.push({label:'Финансы',hint:'у вас '+money(Math.max(0,s.cash)),fn:()=>financeMenu()});
 opts.push({label:'Назад',fn:reproductionMenu65});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'egg27562',area:'Семья',title:'ЭКО с донорской яйцеклеткой',h2:'hide',build:()=>{
  const card={rows:[],need:[],more:[],main:[/^Начать цикл · /],settings:[],foot:[/^Назад$/,/^Финансы$/],text:false};
  card.rows.push({label:'Получите',value:'общего ребёнка',note:'отец по крови — '+dad});
  if(best){
   card.rows.push({label:'Цена',value:money(best.cost)+' за цикл · '+in27519(best.dest),note:best.travel?'клиника '+money(best.clinic)+' и поездка '+money(best.travel):'не получится — деньги не вернутся'});
   card.rows.push({label:'Срок',value:'ответ '+when27519(best.months),note:'если получится, ребёнок — '+when27519(best.months+9).replace(/^примерно /,'')});
   card.chance={label:'Шанс',p:best.chance,note:'беременность с одного цикла'};
  }
  const w=why||closed;
  if(w)card.need.push({text:w,short:w});
  else if(best&&expenseAvailable231()<best.cost)card.need.push({text:'Нужно '+money(best.cost),when:'на счёте '+money(Math.max(0,expenseAvailable231())),short:/* 275.63: как в окне ЭКО */'Не хватает денег: нужно '+money(best.cost)+', на счёте '+money(Math.max(0,expenseAvailable231()))});
  card.more.push({title:'Как это устроено',text:intro});
  card.moreHint='как устроено';
  return card;
 }};
 try{show('ЭКО с донорской яйцеклеткой',intro,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function startEgg27562(dest){
 const x=pair27519(),her=her27562();
 if(x.kind!=='mf'||!her||eggCommon27562()||eggWhy27562(dest,her))return false;
 const q=eggQuote27562(dest,her);
 if(expenseAvailable231()<q.cost||!spend231(q.cost,'ЭКО с донорской яйцеклеткой'))return false;
 s.clock.tasks.push({id:'fertility-'+s.clock.ticks,kind:'fertility',method:'ivf',egg27562:true,dest27562:dest,parentId:x.p.id,probability:q.chance,
  country:s.country,duration:3,progress:0,hours:3,embryos287:q.k,label:'ЭКО с донорской яйцеклеткой'+(dest===s.country?'':' · '+(where27519[dest]?.[0]||dest))});
 log('Началась попытка','ЭКО с донорской яйцеклеткой'+(dest===s.country?'':' '+in27519(dest))+': шанс '+pct27562(q.chance)+', ответ через 3 мес. Оплачено '+money(q.cost)+'.','Семья',true);
 return true;
}
// Беременность после такого цикла — с отметкой (по крови ребёнок родной отцу; на экране и в древе — как обычно).
finishTask=function(t,...rest){
 const before=s?.familyLife?.birth;
 const out=base27562.finishTask.call(this,t,...rest);
 try{const b=s?.familyLife?.birth;if(t?.egg27562&&b&&b!==before)b.egg27562=t.dest27562||s.country;}catch(e){console.error(e);}
 return out;
};

// ---------- Окна «Попытка зачатия» и «Цикл ЭКО» ----------
function eggOption27562(her){
 const w=eggCommon27562(),closed=w?'':eggClosed27562(her),best=eggBest27562(her);
 const r=w||closed;
 return {label:'ЭКО с донорской яйцеклеткой',disabled:!!r,why:r,
  hint:r?'':(best.dest===s.country?'':in27519(best.dest)+' · ')+money(best.cost)+' за цикл · шанс '+pct27562(best.chance),fn:eggMenu27562};
}
function edit27562(method,text,opts){
 const natural=method==='natural',p=currentPartner()||null,her=her27562();
 const pr=conceptionChance(method,p),cost=c().cost*(natural?0:.12)*(typeof costW2943==='function'?costW2943():1)/* 294.3 */,why=ownWhy27562(method),old=her&&her.age>=fertEnd27562(her); /* 458 */
 const label=natural?'Попробовать в этом месяце':'Оплатить цикл ЭКО';
 const i=opts.findIndex(o=>o&&o.label===label);
 if(i>=0){
  const o=opts[i];
  o.disabled=!!why;o.why=why;
  o.hint=why?'':(natural?'шанс '+pct27562(pr):money(cost)+' · шанс '+pct27562(pr));
 }
 const tail=(()=>{const k=String(text||'').indexOf('Переносят ');return k>=0&&!old?String(text).slice(k):'';})();
 let t;
 if(old)t=fertMeno27562(her)&&typeof T458==='object'?T458.fert.text:'После 50 лет беременность своими клетками уже не наступает — остаётся только донорская яйцеклетка.'; /* 275.63: без тройного повтора; 458: после менопаузы */
 else if(natural)t='Шанс, что получится в этом месяце, — '+pct27562(pr)+'. '+(her&&her.age>=43?'После 43 лет он быстро падает: к 45 — около процента в месяц.':'Чем старше та, кто вынашивает, тем он ниже; здоровье тоже важно.');
 else t='Один цикл — три месяца и '+money(cost)+', шанс — '+pct27562(pr)+'. '+(her&&her.age>=43?'Своими клетками после 43 лет получается всё реже. ':'')+'Если не получится, деньги не вернутся, но новый цикл можно начать сразу.';
 const out=[...opts];
 if(old)for(let j=out.length-1;j>=0;j--)if(/^Эмбрионов при переносе: /.test(String(out[j]?.label||'')))out.splice(j,1);
 if(her&&her.age>=43&&pair27519().kind==='mf'){
  const e=eggOption27562(her),closed=eggCommon27562()?'':eggClosed27562(her),best=eggBest27562(her);
  if(closed)t+=' '+closed+'.';
  else if(best)t+=(old?' Возраст на успех влияет мало: ':' С донорской яйцеклеткой шанс от возраста почти не зависит: ')/* 275.63 */+(best.dest===s.country?'':in27519(best.dest)+' — ')+money(best.cost)+' за цикл, шанс — '+pct27562(best.chance)+'.';
  const at=out.findIndex(o=>o&&o.label===label);
  out.splice(at>=0?at+1:out.length,0,e);
 }
 if(why&&/^Не хватает денег/.test(why)&&typeof financeMenu==='function')out.push({label:'Финансы',hint:'у вас '+money(Math.max(0,s.cash)),fn:()=>financeMenu()});
 return {text:t+(tail?' '+tail:''),opts:out};
}
fertilityMenu=function(method,...rest){
 const old=show,title=method==='natural'?'Попытка зачатия':'Цикл ЭКО';
 const tmp=function(t,text,opts,...more){
  show=old;
  if(t===title)try{const r=edit27562(method,text,opts||[]);text=r.text;opts=r.opts;}catch(e){console.error(e);}
  return old.call(this,t,text,opts,...more);
 };
 show=tmp;
 try{return base27562.fertilityMenu.call(this,method,...rest);}finally{if(show===tmp)show=old;}
};

// ---------- «Стать родителем»: подсказки путей пары мужчины и женщины ----------
paths27519=function(x=pair27519(),...rest){
 const out=base27562.paths27519.call(this,x,...rest);
 if(x?.kind!=='mf')return out;
 try{
  const her=her27562(),old=her&&her.age>=fertEnd27562(her); /* 458: менопауза */
  for(const o of out){
   if(o.id==='natural'){
    if(old){o.disabled=true;o.why=fertWhy27562(her);o.hint='';} /* 458 */
    else o.hint='шанс за месяц — '+pct27562(conceptionChance('natural',x.p));
   }
   if(o.id==='ivf'){
    if(old){const e=eggOption27562(her);o.hint=e.disabled?(fertMeno27562(her)?'своими клетками — после менопаузы нет':'своими клетками — после 50 лет нет'):'с донорской яйцеклеткой · '+e.hint;}
    else o.hint=money(c().cost*.12*(typeof costW2943==='function'?costW2943():1))/* 294.3 */+' за цикл · 3 мес. · шанс '+pct27562(conceptionChance('ivf',x.p));
   }
  }
 }catch(e){console.error(e);}
 return out;
};
reproductionMenu65=function(...args){
 const old=show,p=currentPartner()||null;
 const tmp=function(t,text,opts,...more){
  show=old;
  if(t==='Стать родителем'&&p)try{
   const was=' '+p.name+' пока не '+she27519(p,'готова','готов')+' к ребёнку — без согласия начать нельзя.',w=consentWhy27562(p);
   if(w&&String(text).includes(was))text=String(text).replace(was,' '+w+'.');
  }catch(e){console.error(e);}
  return old.call(this,t,text,opts,...more);
 };
 show=tmp;
 try{return base27562.reproductionMenu65.apply(this,args);}finally{if(show===tmp)show=old;}
};
