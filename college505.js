'use strict';
// 505 «Колледжи по странам» (college505-data.js — числа и тексты).
// 1. Колледжи в каждом городе. В данных 279.1 колледжи есть почти везде, но во многих городах ступени «профессиональное»
//    у них нет направлений «Ремёсла», «Сервис» или «Уход» (уход — почти нигде), а на Филиппинах колледжей нет совсем.
//    Для каждой пары «город — недостающие направления» — свой колледж: id cc-c505-НОМЕР (номер — по порядку городов
//    страны в данных, постоянный), программы ступени «профессиональное» формулами 279.1 (baseProgramme2791,
//    fieldProgrammes2791 — с подготовкой к рабочим профессиям), плата — геттер 294 (feeGetter294), специальности —
//    как у колледжей страны (prof290Data.unis), иначе как у колледжей всех стран. Заведения и программы встают в конец
//    universities16 и programs16 при загрузке страницы; прежние id не сдвигаются. Откат: прокладка в fixes27590-q.js
//    отдаёт по id cc-c505-… такую же программу ступени и направления той же страны прежней сборки.
// 2. Профобразование по стране (cfg505.cc): заявка на программу ступени «профессиональное», поданная после 505, помнит
//    правила страны (a.c505 {cc, fee, dual, from, stip}); плата — tuition16 × fee (её же читают месяц, прогноз 27514,
//    карточки и кредиты: прогноз = факт); дуальное обучение (de, no) — плата ученику, стипендия (ru, kz, ph) — строкой
//    «Финансов», зачисление в начале месяца, monthlyBudget — at27514(1, pay505). Заявки до 505 — как были.
// 3. «Где учиться» — колледжи вашего города первыми; карточка программы — строка «Колледж».
// Под navigator.webdriver без window.__college505On ничего не меняется (заведения не добавляются). Отрисовка не пишет
// в s, случайные числа игры не тратятся, верхних let/var нет.
const B505={};
for(const k of ['tuition16','apply16','monthlyBudget','programBuild273','trainingPrograms68','monthlyFinance','lines27514','transformLife274','studyStart16','depQ456','programDetailData20','uniCard2791'])
 B505[k]=typeof window[k]==='function'?window[k]:null;
const C505=cfg505;

function on505(){try{if(navigator.webdriver)return !!window.__college505On;}catch(e){return false;}return true;}
function fin505(x,d=0){return Number.isFinite(x)?x:d;}
function row505(cc){return C505.cc[cc]||null;}
function hash505(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0);}
function money505(v){try{return money(v);}catch(e){return String(Math.round(fin505(v)));}}

// ---------- 1. Колледжи ----------
const unis505=[],programs505=[],specs505={};
function vocUni505(u){return !!u&&!u.retired2791&&Array.isArray(u.levels2791)&&u.levels2791.includes('vocational');}
function name505(cc,fields,city){
 const key=fields.length===1?fields[0]:'mix',own=T505.nameCc[cc]||{};
 const t=own[key]||own.mix&&fields.length>1&&own.mix||T505.name[key]||T505.name.mix;
 return t.replace('{N}',String(1+hash505('505|'+cc+'|'+city)%39)).replace('{C}',city);
}
function specsFor505(cc,field){
 const L=(typeof prof295Data!=='undefined'&&prof295Data.levelLetters?.vocational)||'C';
 const pick=list=>{const out=new Set();for(const u of list){const sp=String(prof290Data.unis[u.id]?.[field]||'').split(' ');for(const id of sp)if(id&&String(prof290Data.specs?.[id]?.l||'').includes(L))out.add(id);}return [...out];};
 const own=universities16.filter(u=>u.country===cc&&vocUni505(u)&&!u.c505);
 let list=pick(own);if(!list.length)list=pick(universities16.filter(u=>vocUni505(u)&&!u.c505));
 return list.sort().join(' ');
}
(function build505(){
 if(!on505())return;
 if(typeof unis2791Data==='undefined'||typeof makeUni2791!=='function'||typeof baseProgramme2791!=='function')return;
 for(const [cc,rows] of Object.entries(unis2791Data.countries)){
  if(!country16[cc]||!countries[cc]||!Array.isArray(cities[cc]))continue;
  const R=row505(cc)||{},order=[];
  for(const r of rows)if(!order.includes(r[1]))order.push(r[1]);
  for(const c of cities[cc])if(!order.includes(c))order.push(c);
  order.forEach(city=>{
   const i=cities[cc].indexOf(city);if(i<0)return;
   const have=new Set();
   for(const u of universities16)if(u.country===cc&&u.city===city&&vocUni505(u))for(const f of u.fields)have.add(f);
   const miss=C505.fields.filter(f=>!have.has(f)&&fields16[f]);
   if(!miss.length)return;
   const kind=cc==='ph'?'centre':'college';
   const u=makeUni2791(cc,[0,city,name505(cc,miss,city),kind,1,miss.join(' '),C505.prestige,C505.selectivity,C505.tier,0,0,T505.programs,0,R.lang||'',R.both||'']);
   u.id=cc+'-c505-'+(i+1);u.c505=1;u.levels2791=['vocational'];
   unis505.push(u);
  });
 }
 universities16.push(...unis505);
 for(const u of unis505){
  /* 505 по проверке: специальности — своей таблицей specs505 (её читает обёртка uniSpecialties290 ниже), не в prof290Data.unis */
  if(typeof prof290Data!=='undefined'&&prof290Data.unis){const sp={};for(const f of u.fields){const l=specsFor505(u.country,f);if(l)sp[f]=l;}specs505[u.id]=sp;}
  for(const f of u.fields){
   const base=baseProgramme2791(u,f,'vocational'),own=fieldProgrammes2791(u,base),list=[...own];
   /* как buildUnis2791: копии на втором языке заведения (279.1.1) и на обоих языках (279.1.2) */
   for(const lang of u.copies27911||[])if(typeof languageCopies27911==='function')list.push(...languageCopies27911(own,lang));
   if(u.langs27912&&typeof bothCopies27912==='function')list.push(...bothCopies27912(own,u.langs27912,new Set(list.map(p=>p.id))));
   for(const p of list){p.c505=1;if(typeof feeGetter294==='function')feeGetter294(p);programs505.push(p);}
  }
 }
 programs16.push(...programs505);
})();
// 505 по проверке: специальности колледжей 505 — поверх uniSpecialties290 (выбор специальности, «Где учиться», ступень 295
// видят их), а не в prof290Data.unis. Проверки пачек профессий «учат ли этой специальности в стране» (has346, has441 …)
// читают prof290Data.unis напрямую и колледжей 505 не видят: иначе бакалавриаты переставали давать специальности, которых
// в стране не было (fill346), а ступень входа 295 у акушерки в Таиланде и ОАЭ и рентгенолаборанта на Филиппинах
// опускалась с бакалавриата до колледжа — правила работы в старых сохранениях менялись.
if(typeof uniSpecialties290==='function'){
 const b=uniSpecialties290;
 uniSpecialties290=function(uniId,field,...r){
  const list=b.call(this,uniId,field,...r),own=specs505[uniId];
  if(!own)return list;
  const L=Array.isArray(list)?list:[],add=String(own[field]||'').split(' ').filter(id=>id&&!L.includes(id));
  return add.length?L.concat(add):L;
 };
}
// 505 по проверке: пул учёбы людей мира (autonomy55 startAdultPlan55 — programs16.filter по стране и ступени, программа —
// хеш по длине пула) — без колледжей 505, как профессии пачек 346+ вне пула людей: в старых сохранениях люди, которые решат
// учиться, выбирают ту же программу, что и до 505 (иначе длина пула и выбор менялись почти у всех стран).
function poolNo505(fn){
 if(!programs505.length||Object.prototype.hasOwnProperty.call(programs16,'filter'))return fn();
 Object.defineProperty(programs16,'filter',{configurable:true,writable:true,enumerable:false,value:function(cb,that){return Array.prototype.filter.call(this,(q,i,arr)=>!(q&&q.c505)&&cb.call(that,q,i,arr));}});
 try{return fn();}finally{delete programs16.filter;}
}
if(typeof startAdultPlan55==='function'){
 const b=startAdultPlan55;
 startAdultPlan55=function(...r){return poolNo505(()=>b.apply(this,r));};
}

// ---------- 2. Правила страны: плата, дуальное обучение, стипендия ----------
function vocProg505(p){return !!p&&p.level==='vocational';}
// Множитель платы: заявка помнит правила (a.c505); без заявки — правила сегодня; заявка до 505 — как была.
function feeK505(p,a){
 if(!vocProg505(p))return null;
 if(a&&typeof a==='object'){return a.c505&&Number.isFinite(a.c505.fee)?a.c505.fee:null;}
 if(!on505())return null;
 const R=row505(p.country);return R?fin505(R.fee,1):null;
}
if(B505.tuition16)tuition16=function(p,a,...r){
 const v=B505.tuition16.call(this,p,a,...r);
 try{const k=feeK505(p,a);if(k!=null&&Number.isFinite(v))return v*k;}catch(e){console.error(e);}
 return v;
};
function mark505(a){
 const p=typeof prog16==='function'?prog16(a.program):null;if(!vocProg505(p))return;
 const R=row505(p.country);if(!R)return;
 a.c505={v:505,cc:p.country,fee:fin505(R.fee,1),dual:fin505(R.dual),from:fin505(R.from),stip:fin505(R.stip)};
}
if(B505.apply16)apply16=function(...r){
 const before=on505()?new Set((path16().applications||[]).map(a=>a.id)):null;
 const out=B505.apply16.apply(this,r);
 try{if(before)for(const a of path16().applications||[])if(a&&!before.has(a.id)&&!a.c505)mark505(a);}catch(e){console.error(e);}
 return out;
};
// 505 по проверке: продолжение жизни 274 начинает учёбу наследника своей заявкой (continue274-study, мимо apply16) — она
// подана сейчас, после 505, и тоже помнит правила страны (иначе за бесплатный техникум наследник платил бы полную цену).
if(B505.studyStart16)studyStart16=function(id,...r){
 try{if(on505()&&id==='continue274-study'){const a=(path16().applications||[]).find(q=>q&&q.id===id);if(a&&!a.c505)mark505(a);}}catch(e){console.error(e);}
 return B505.studyStart16.call(this,id,...r);
};
// 505 по проверке: залог за место 456 — не у бесплатного колледжа (на Филиппинах TESDA: плата 0, а залог считался от цены
// программы без правил колледжа).
if(B505.depQ456)depQ456=function(a,p,...r){
 try{if(a&&a.c505&&a.c505.fee===0&&vocProg505(p))return null;}catch(e){console.error(e);}
 return B505.depQ456.call(this,a,p,...r);
};
// Плата ученику и стипендия в месяц: учёба идёт там же, где её оплачивают (как tuitionRequest40).
function studyNow505(){
 const x=path16(),t=x.study;if(!t||t.status==='paused'||t.userPaused||!t.program)return null;
 const p=prog16(t.program),a=(x.applications||[]).find(q=>q.id===t.application);
 if(!p||!a||!a.c505||!vocProg505(p))return null;
 if(p.country!==s.country||p.city!==residenceCity())return null;
 try{if(!permission16(p.country,'study'))return null;}catch(e){return null;}
 try{if(typeof courtCustody94==='function'&&courtCustody94())return null;}catch(e){}
 return {t,p,a,z:a.c505};
}
function parts505(){
 if(!on505())return null;
 const n=studyNow505();if(!n)return null;
 const w=fin505(countries?.[n.p.country]?.wage)/12,z=n.z;
 const dual=z.dual>0&&fin505(n.t.progress)>=fin505(z.from)*fin505(n.p.months)?z.dual*w:0;
 const stip=z.stip>0?z.stip*w:0;
 return dual+stip>=.5?{dual,stip,n}:null;
}
function pay505(){const q=parts505();return q?q.dual+q.stip:0;}
window.pay505=pay505;
function push505(L){
 try{
  if(!L||!Array.isArray(L.inc))return L;
  const q=parts505();if(!q)return L;
  if(q.dual>=.5)L.inc.push({id:'dual505',label:T505.line.replace('{K}',row505(q.n.p.country)?.k||''),v:q.dual,note:''});
  if(q.stip>=.5)L.inc.push({id:'stip505',label:T505.stipLine,v:q.stip,note:''});
 }catch(e){console.error(e);}
 return L;
}
function credit505(){
 const v=pay505();if(v<.5)return 0;
 s.cash+=v;s.clock.income=fin505(s.clock.income)+v;
 const st=studyNow505();if(st)st.t.paid505=fin505(st.t.paid505)+v;
 return v;
}
const lsb505=typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'&&typeof lifestyleBase282.monthlyFinance==='function';
if(lsb505){
 const bl=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){const L=bl.apply(this,a);return L&&!L.minor?push505(L):L;};
 const bm=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  let v=0;
  try{if(fin505(s.age)>=18)v=credit505();}catch(e){console.error(e);v=0;}
  const out=bm.apply(this,a);
  try{if(v>0&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){}
  return out;
 };
}
// До 18 лет: строка — в «Финансах» ребёнка (L.minor), зачисление — после расчёта месяца (как подработка 298).
if(B505.lines27514)lines27514=function(...a){const L=B505.lines27514.apply(this,a);return L&&L.minor?push505(L):L;};
if(B505.monthlyFinance)monthlyFinance=function(...a){
 const out=B505.monthlyFinance.apply(this,a);
 try{if(fin505(s.age)<18||!lsb505)credit505();}catch(e){console.error(e);}
 return out;
};
if(B505.monthlyBudget)monthlyBudget=function(...a){
 const b=B505.monthlyBudget.apply(this,a);
 try{
  if(b&&on505()&&typeof at27514==='function'&&path16().study){
   const w=at27514(1,()=>pay505());
   if(w>=.5){b.income=fin505(b.income)+w;b.free=fin505(b.free)+w;b.college505=w;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ---------- 3. Карточка программы и «Где учиться» ----------
function note505(p,a){
 const z=a&&a.c505?a.c505:(a?null:row505(p.country));if(!z)return a?T505.old:'';
 /* 505 по проверке: суммы — в деньгах, в которых вы живёте (localAmount16), как «Цена» карточки */
 const w=fin505(countries?.[p.country]?.wage)/12*(typeof localAmount16==='function'?localAmount16(1,p.country):1),out=[];
 if(fin505(z.fee,1)===0)out.push(T505.free);else if(fin505(z.fee,1)<1)out.push(T505.feeLow);
 if(fin505(z.dual)>0)out.push((fin505(z.from)>0?T505.dualFrom:T505.dualNote).replace('{X}',money505(z.dual*w)));
 if(fin505(z.stip)>0)out.push(T505.stipNote.replace('{X}',money505(z.stip*w)));
 return out.join('; ');
}
if(B505.programBuild273)programBuild273=function(p,ctx,...r){
 const card=B505.programBuild273.call(this,p,ctx,...r);
 try{
  if(!on505()||!vocProg505(p)||!card)return card;
  const R=row505(p.country);if(!R)return card;
  const a=(path16().applications||[]).find(q=>q.program===p.id&&['submitted','offered','accepted','enrolled'].includes(q.status));
  const rows=card.rows||(card.rows=[]),row={label:T505.row,value:R.k,note:note505(p,a)};
  const i=rows.findIndex(q=>q.label==='Получите');if(i<0)rows.push(row);else rows.splice(i+1,0,row);
 }catch(e){console.error(e);}
 return card;
};
if(B505.trainingPrograms68)trainingPrograms68=function(role,country,...r){
 const list=B505.trainingPrograms68.call(this,role,country,...r);
 try{
  if(!on505()||!Array.isArray(list)||!list.length)return list;
  const city=country===s.country?residenceCity():null,rank=p=>(p.city===city?0:2)+(p.level==='vocational'?0:1);
  return list.map((p,i)=>[p,i]).sort((x,y)=>rank(x[0])-rank(y[0])||x[1]-y[1]).map(x=>x[0]);
 }catch(e){console.error(e);return list;}
};
// 505 по проверке: «Подробнее» программы («Расходы и сроки · Учёба») и карточка заведения в каталоге показывали плату без
// правил колледжа — рядом с «Цена: 0 ₽» карточки. Теперь — та же плата, что tuition16 (только показ, s не пишется).
function liveApp505(p){return (path16().applications||[]).find(q=>q&&q.program===p.id&&['submitted','offered','accepted','enrolled'].includes(q.status))||null;}
if(B505.programDetailData20)programDetailData20=function(p,...r){
 const d=B505.programDetailData20.call(this,p,...r);
 try{
  if(!d||!vocProg505(p)||feeK505(p,liveApp505(p))==null)return d;
  const sec=(d.sections||[]).find(q=>q&&q.title==='Расходы и сроки'),row=sec&&(sec.rows||[]).find(q=>q&&/^Уч[её]ба$/.test(q.label));
  if(row)row.value=money505(tuition16(p,liveApp505(p)))+'/мес.';
 }catch(e){console.error(e);}
 return d;
};
if(B505.uniCard2791)uniCard2791=function(g,...r){
 const html=B505.uniCard2791.call(this,g,...r);
 try{
  const ps=g&&Array.isArray(g.ps)?g.ps:[];
  if(!ps.length||!ps.every(vocProg505)||typeof esc2791!=='function')return html;
  const k=feeK505(ps[0],null);if(k==null||k===1)return html;
  const m=/<p class="uni-terms2791">([\s\S]*?)<\/p>/.exec(String(html));if(!m)return html;
  let seg=m[1];
  for(const p of ps){
   const v=localAmount16(p.fee,p.country),was=esc2791(money505(v)+'/мес.');
   if(!seg.includes(was))continue;
   seg=seg.replace(was,esc2791(k===0?T505.free:money505(v*k)+'/мес.'));
   if(k===0)seg=seg.replace(/ · плата [^·<]*/,'');
   break;
  }
  return html.slice(0,m.index)+'<p class="uni-terms2791">'+seg+'</p>'+html.slice(m.index+m[0].length);
 }catch(e){console.error(e);return html;}
};
