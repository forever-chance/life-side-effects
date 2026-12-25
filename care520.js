'use strict';
// 520 «Цена ухода за родителями для героя» (числа и тексты — care520-data.js).
// Уже было: уход «сам» 58 (часы недели 276), круг заботы 338, непокрытый уход и вина 422, цена ухода за самим героем и
// справедливость между братьями и сёстрами 447, «Уход отнимает силы» 498 (усталость), просьба меньших часов и отпуска 302
// с поводом «уход за родным». Здесь — то, чего не было:
//  1. Отпуск по уходу за родными по закону страны (care520Country: право, сколько месяцев, доля оплаты). Это отпуск 302 с
//     поводом: просьба — та же z.ask (kind 'leave') с полем care520, по закону шанс 1, по договорённости — шанс отпуска
//     odds302 (повод «уход» в нём уже есть); отпуск — z.leave с care520 {pid, pay, amt, cc}. Зарплаты нет (все пути 302),
//     пособие — одна функция benefit520(t) на тике: строка «Пособие по уходу за родными» во внутренних
//     lifestyleBase282.lines27514 (регулярный доход 282), monthlyBudget — at27514(1, benefit520), зачисление — в начале
//     lifestyleBase282.monthlyFinance. Ждущий ответ «да» прогноз видит заранее (как leaveAt302): прогноз = факт.
//  2. Стресс ухода «сам» — слагаемое обычного уровня настроения (moodBase27545), строка «Уход за родными» в «Почему
//     настроение такое» 351 (сумма = moodBase27545).
//  3. Напряжение партнёра, с которым живёте, при долгом уходе «сам» — своя причина 'care520' 275.47, раз в квартал, с
//     пределом за год; сцена «Ты всё время там · Имя» (окно очереди 'care520', варианты с шансом — chanceOpt436).
//  4. Выгорание 281.1 видит уход: работа и уход «сам» вместе от cfg520.burn.total ч — месяц перегрузки (overNow2811).
// Меньше часов ради ухода — уже 302 (reasons302 'care'): здесь только кнопка к нему из окна отпуска.
// Под navigator.webdriver всё выключено без window.__care520On. Отрисовка не пишет в s, Math.random игры не тратится
// (h2752, chance436, rel — под calm282), верхних let/var нет. Продолжение 274 снимает s.care520.
const B520={};
for(const k of ['hoursWin302','answer302','begin302','monthlyBudget','forecast27514','moodBase27545','moodParts351','overNow2811',
 'autonomousMonth','actionCatalog24','transformLife274','jobHours27516','why302','curText297'])if(typeof window[k]==='function')B520[k]=window[k];
const C520=cfg520,X520=T520;
function wd520(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on520(){return !!s&&!s.dead&&(!wd520()||!!window.__care520On);}
function fin520(v,d=0){v=+v;return Number.isFinite(v)?v:d;}
function cl520(x,a,b){return Math.max(a,Math.min(b,x));}
function tick520(){return s?.clock?.ticks??0;}
function h520(key){return typeof h2752==='function'?h2752('520|'+key):.5;}
function st520r(){return s&&s.care520&&typeof s.care520==='object'?s.care520:null;}
function st520(){
 if(!s)return null;
 if(!s.care520||typeof s.care520!=='object')s.care520={v:520,t0:null,mt:null,cm:0,pm:0,pt:-99,ps:[],sc:-99};
 const z=s.care520;z.ps??=[];return z;
}
function money520(v){return typeof money==='function'?money(v):String(Math.round(v));}
function span520(n){return typeof span302==='function'?span302(n):n+' мес.';}
function fill520(text,o={}){
 let t=String(text??'');
 for(const k of Object.keys(o))t=t.split('{'+k+'}').join(String(o[k]));
 return t;
}
function rule520(cc=s?.country){return (typeof care520Country==='object'&&care520Country[cc])||care520Def;}
function selfH520(){try{return typeof elderSelfHours58==='function'?fin520(elderSelfHours58()):0;}catch(e){return 0;}}
function rel520(p,d,cause){
 const go=()=>{try{if(typeof calm282==='function')calm282(()=>rel(p,d));else rel(p,d);}catch(e){console.error(e);}};
 if(cause&&typeof withCause27547==='function'&&p&&p.role==='Партнер')withCause27547(cause,go);else go();
}
function rec520(title,text,tag){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('care520');
 try{log(title,text,tag||'Семья',false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf('care520');if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}

// ======================= 1. Отпуск по уходу =======================
// Кому нужен уход: родные (relative2757) с потребностью в помощи aging58 от need ч или партнёр с болезнью 338.
function needOf520(p){
 let n=fin520(p?.aging58?.need);
 try{if(typeof ill338==='function')n=Math.max(n,fin520(ill338(p)));}catch(e){}
 return n;
}
function careWho520(){
 return (s.people||[]).filter(p=>{
  if(!p||p.alive===false)return false;
  let rel=false;try{rel=typeof relative2757==='function'?!!relative2757(p):['Мать','Отец'].includes(p.role);}catch(e){}
  return (rel||p.role==='Партнер')&&needOf520(p)>=C520.leave.need;
 }).sort((a,b)=>needOf520(b)-needOf520(a));
}
// Право на тике: по закону — или ниже, если условие не выполнено (размер организации, стаж, тяжесть).
function right520(){
 const j=s?.job,R=rule520(),out={r:R.r,pay:fin520(R.pay),m:Math.min(C520.leave.max,Math.max(R.r==='none'?0:1,Math.round(fin520(R.m)))),why:'',R};
 if(R.r!=='law')return out;
 const c=typeof company302==='function'?company302(j):{months:99,size:'medium'};
 const who=careWho520(),heavy=who.length&&needOf520(who[0])>=C520.leave.heavy;
 let why='';
 if(R.size&&c.size===R.size)why=X520.whySmall;
 else if(R.since&&c.months<R.since)why=fill520(X520.whySince,{N:R.since});
 else if(R.heavy&&!heavy)why=X520.whyHeavy;
 if(why){out.r='req';out.pay=0;out.why=why;}
 return out;
}
function salM520(){return fin520(s?.job?.salary)/12;}
function amt520(pay){return Math.round(fin520(pay)*salM520());}
function opts520n(R){return C520.leave.months.filter(n=>n<=R.m);}
function odds520(R){
 if(R.r==='law')return 1;
 try{const o=typeof odds302==='function'?odds302('leave',0):null;return o?o.p:.5;}catch(e){return .5;}
}
function why520(){
 if(!s?.job)return X520.action.no;
 if(!careWho520().length)return X520.noWho;
 try{if(typeof why302==='function')return why302('leave',0)||'';}catch(e){}
 return '';
}
// Просьба: та же z.ask отпуска 302, с полем care520. По закону — да всегда; по договорённости — бросок по шансу.
function ask520(n){
 if(!on520()||!s?.job)return false;
 try{if(typeof company18==='function')company18();}catch(e){}
 const why=why520();if(why){toast(why+'.');return false;}
 const R=right520();if(R.r==='none')return false;
 n=Math.max(1,Math.min(R.m,n|0));
 const t=tick520(),j=s.job,o=typeof odds302==='function'?odds302('leave',0,t):null;
 const p=R.r==='law'?1:(o?o.p:.5),co=typeof co302==='function'?co302(j):'job';
 const roll=h520('ask|'+co+'|'+t+'|'+n),who=careWho520()[0];
 const z=st302();
 z.ask={id:'c520-'+t,kind:'leave',t,due:t+(R.r==='law'?C520.leave.ans:(o?.ans||1)),co,from:typeof cur302==='function'?cur302():40,to:typeof cur302==='function'?cur302():40,n,
  p,roll,out:roll<p?'yes':'no',dir:'leave',nk:o&&typeof negKey302==='function'?negKey302(o):'base',peak:!!o?.peak,v:302,
  care520:{pid:who?.id||null,pay:R.pay,amt:amt520(R.pay),cc:s.country,law:R.r==='law'?1:0}};
 save();
 toast((R.r==='law'?'Заявление на отпуск по уходу подано':'Просьба об отпуске по уходу отправлена')+': ответ '+(typeof inM302==='function'?inM302(z.ask.due):'в следующем месяце')+'.');
 return true;
}
window.ask520=ask520;
// Пособие на тике t: идущий отпуск по уходу или одобренный ответом, который придёт до t (как leaveAt302).
function leaveCare520(t){
 const z=s?.hours302,j=s?.job;if(!z||!j||typeof co302!=='function')return null;
 const co=co302(j),L=z.leave;
 if(L&&L.care520&&L.co===co&&t>=L.from&&t<L.from+L.n)return L.care520;
 const A=z.ask;
 if(A&&A.care520&&A.kind==='leave'&&A.out==='yes'&&A.co===co){const d=typeof due302==='function'?due302(A):A.due;if(t>=d&&t<d+A.n)return A.care520;}
 return null;
}
function benefit520(t=tick520()){
 if(!on520()||!s?.job||!(s.age>=18))return 0;
 const c=leaveCare520(t);if(!c||!(c.pay>0)||c.cc!==s.country)return 0;
 /* 520 по проверке: работа кончается в этом месяце или уже кончилась по сроку (срочный договор, «в конце месяца» 353,
    больничный 284, травма 315) — пособия нет, как и зарплаты: строка пособия считается снаружи withoutJob27530 (обёртка
    lifestyleBase282.lines27514) и без этой проверки видела бы в прогнозе работу и после её конца. */
 try{if(typeof contractEnds27530==='function'&&contractEnds27530())return 0;}catch(e){}
 try{if(typeof decreeAt302==='function'&&decreeAt302(t))return 0;}catch(e){}
 try{if(typeof full333svc==='function'&&full333svc(t))return 0;}catch(e){}
 return fin520(c.amt);
}
window.benefit520=benefit520;
// Ответ руководителя: своя запись; отпуск — z.leave с care520.
if(B520.answer302)answer302=function(A,t,...rest){
 if(!A||!A.care520||!on520())return B520.answer302.call(this,A,t,...rest);
 const z=st302(),C=A.care520;
 z.ask=null;z.last={t,co:A.co};
 z.hist.push({t,kind:'leave',to:A.to,n:A.n,out:A.out,p:A.p,care520:1});z.hist=z.hist.slice(-12);
 const U=typeof untilM302==='function'?untilM302(t+A.n-1):'';
 if(A.out==='yes'){
  z.leave={co:A.co,from:t,n:A.n,t,care520:{...C}};
  const txt=fill520(C.law?(C.pay>0?X520.recYesLaw:X520.recYesLawFree):(C.pay>0?X520.recYesReqPay||X520.recYesReq:X520.recYesReq),{M:span520(A.n),U,S:money520(C.amt)});
  log(X520.titles.yes,txt,'Работа');
 }else{
  if(Number.isFinite(s.mood))s.mood=Math.max(0,Math.min(100,s.mood+(hours302Cfg?.mood?.no??-2)));
  const no=(hours302Texts?.no||{})[A.nk]||(hours302Texts?.no||{}).base||'';
  log(X520.titles.no,fill520(X520.recNo,{X:no,D:typeof sinceM302==='function'?sinceM302(t+(hours302Cfg?.again||6)):''}),'Работа');
 }
};
// Конец отпуска по уходу — своей записью (прежняя запись говорит «за свой счёт»).
if(B520.begin302)begin302=function(...a){
 try{
  const z=s?.hours302,L=z?.leave,t=tick520();
  if(on520()&&L&&L.care520&&z.tick!==t&&t>=L.from+L.n&&s.job&&typeof co302==='function'&&L.co===co302(s.job)){
   z.leave=null;
   log(X520.titles.end,fill520(X520.recEnd,{H:typeof cur302==='function'?cur302():40,W:money520(salM520())}),'Работа');
  }
 }catch(e){console.error(e);}
 return B520.begin302.apply(this,a);
};
// Обязательные записи (мимо «6 за 10 лет»): ответ об отпуске — как ответы 302.
try{if(hours302Texts?.titleSet instanceof Set)for(const v of Object.values(X520.titles))hours302Texts.titleSet.add(v);}catch(e){}

// Деньги: строка, monthlyBudget, зачисление.
function inLine520(L){
 try{
  if(!L||L.minor||!Array.isArray(L.inc))return L;
  const v=benefit520();
  if(v>=.5)L.inc.push({id:'care520',label:X520.line,v,note:''});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'&&typeof lifestyleBase282.monthlyFinance==='function'){
 const bl=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return inLine520(bl.apply(this,a));};
 const bm=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  let v=0;
  try{v=benefit520();if(v>0){s.cash+=v;s.clock.income=fin520(s.clock.income)+v;const L=s.hours302?.leave;if(L?.care520)L.care520.paid=fin520(L.care520.paid)+v;}}catch(e){console.error(e);v=0;}
  const out=bm.apply(this,a);
  try{if(v>0&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){}
  return out;
 };
}
if(B520.monthlyBudget)monthlyBudget=function(...a){
 const b=B520.monthlyBudget.apply(this,a);
 try{
  if(b&&on520()&&s.hours302&&typeof at27514==='function'){
   const w=at27514(1,()=>benefit520());
   if(w>=.5){b.income=fin520(b.income)+w;b.free=fin520(b.free)+w;b.care520=w;}
  }
 }catch(e){console.error(e);}
 return b;
};
if(B520.forecast27514)forecast27514=function(n=6,...rest){
 const out=B520.forecast27514.call(this,n,...rest);
 try{
  if(!on520()||!s?.hours302||!Array.isArray(out))return out;
  const T=tick520();
  for(const row of out)if(Array.isArray(row?.notes)&&leaveCare520(T+row.k)){const i=row.notes.indexOf('отпуск за свой счёт');if(i>=0)row.notes[i]='отпуск по уходу';}
 }catch(e){console.error(e);}
 return out;
};

// Окно «Отпуск по уходу за родными».
function forms520(p){const c=p&&typeof cases338==='object'?cases338[p.role]:null;return c||{G:'родных',D:'родным'};}
function careLeaveMenu520(){
 if(!on520())return;
 const j=s?.job;if(!j)return toast(X520.action.no+'.');
 try{if(typeof co18_302==='function')co18_302();}catch(e){}
 const R=right520(),why=why520(),who=careWho520(),W=salM520(),t=tick520();
 const cn=typeof inCountry27536==='function'?inCountry27536(s.country):'в стране';
 const opts=[];
 if(R.r!=='none'){
  const p=odds520(R);
  for(const n of opts520n(R)){
   const S=money520(amt520(R.pay));
   const hint=R.r==='law'?(R.pay>0?fill520(X520.hintLaw,{S}):fill520(X520.hintLawFree,{W:money520(W)})):fill520(X520.hintReq,{P:(typeof pctTxt302==='function'?pctTxt302(p):Math.round(p*100)+'%'),S:R.pay>0?fill520(X520.hintReqPay,{S}):fill520(X520.hintReqFree,{W:money520(W)})});
   const o={label:fill520(R.r==='law'?X520.askLaw:X520.askReq,{M:span520(n)}),disabled:!!why,why,hint:why||hint,fn:()=>{if(ask520(n))careLeaveMenu520();}};
   if(R.r!=='law')o.noTry351=true;
   opts.push(o);
  }
 }
 opts.push({label:X520.unpaid,hint:X520.unpaidHint,fn:()=>{if(typeof leaveMenu302==='function')leaveMenu302();}});
 opts.push({label:X520.hours,hint:X520.hoursHint,fn:()=>{if(typeof hoursWin302==='function')hoursWin302();}});
 opts.push({label:X520.back,fn:()=>{if(typeof hoursWin302==='function')hoursWin302();else closeModal();}});
 const sub=fill520(R.r==='law'?X520.subLaw:R.r==='req'?(R.why&&X520.subDown?X520.subDown:X520.subReq):X520.subNone,{L:cn,W:R.why});
 const card=typeof nextCard273!=='undefined';
 if(card)nextCard273={kind:'care520',area:X520.area,title:X520.title,h2:'hide',build:()=>{
  const c={rows:[],need:[],more:[],main:R.r==='none'?[X520.unpaid]:[R.r==='law'?/^Оформить · /:/^Попросить · /],settings:[X520.unpaid,X520.hours],settingsTitle:'Ещё',foot:[/^Назад$/],text:false,mainSecondary:true};
  c.sub=sub;
  c.rows.push({label:X520.forWho,value:who.length?who.slice(0,2).map(p=>p.name+' — '+Math.round(needOf520(p))+' ч/нед.').join('; '):X520.noWho});
  c.rows.push({label:X520.rule,value:fill520(X520.ruleV[R.r],{N:R.R.name||'отпуск по уходу',M:span520(R.m)}),note:R.why||''});
  if(R.r!=='none')c.rows.push({label:X520.payRow,value:R.pay>0?fill520(X520.payV,{S:money520(amt520(R.pay)),W:money520(W)}):fill520(X520.payNone,{W:money520(W)})});
  if(R.r!=='none'){const n=opts520n(R).slice(-1)[0]||1;c.rows.push({label:X520.loss,value:fill520(X520.lossV,{S:money520(Math.round((W-amt520(R.pay))*n)),M:span520(n)})});}
  if(R.r==='req'){const p=odds520(R);c.chance={label:'Шанс согласия',p};}
  if(why)c.need.push({text:why,short:why});
  c.more.push({title:X520.howTitle,text:X520.how});
  c.more.push({title:X520.srcTitle,text:R.R.src||''});
  c.moreHint='как устроено, как в жизни';
  return c;
 }};
 try{show(X520.title,card?sub:sub+' '+X520.how,opts);}finally{if(card)nextCard273=null;}
}
window.careLeaveMenu520=careLeaveMenu520;
// Кнопка в «Рабочей неделе» 302 (подмена show и карточки на один показ) и строка идущего отпуска по уходу.
if(B520.hoursWin302)hoursWin302=function(...a){
 if(!on520()||!s?.job)return B520.hoursWin302.apply(this,a);
 const sh=show,R=right520(),L=s.hours302?.leave,t=tick520(),care=L&&L.care520&&t<L.from+L.n;
 let done=false;
 show=function(title,text,opts,...m){
  if(!done){
   done=true;show=sh;
   try{
    const list=Array.isArray(opts)?[...opts]:[];
    list.push({label:X520.opt,hint:fill520(X520.optHint[R.r],{M:span520(R.m)}),fn:careLeaveMenu520});
    opts=list;
    const nc=typeof nextCard273!=='undefined'?nextCard273:null;
    if(nc&&typeof nc.build==='function'){
     const b=nc.build;
     nc.build=(...x)=>{const c=b(...x);try{if(Array.isArray(c.settings))c.settings.push(X520.opt);if(care&&Array.isArray(c.rows))for(const r of c.rows)if(r.label==='Отпуск за свой счёт'){r.label=X520.titles.yes;r.note=L.care520.pay>0?'пособие '+money520(L.care520.amt)+'/мес.':'без зарплаты';}}catch(e){console.error(e);}return c;};
    }
   }catch(e){console.error(e);}
  }
  return sh.call(this,title,text,opts,...m);
 };
 try{return B520.hoursWin302.apply(this,a);}finally{show=sh;}
};

// 520 по проверке: подпись отпуска по уходу — 302 везде пишет «отпуск за свой счёт»: строка работы («Моя работа», «Рабочая
// неделя»), причина серых кнопок часов и отпуска, «Сейчас вы получаете» в предложениях работы (275.67). Только текст.
const FREE520='отпуск за свой счёт',CARE520='отпуск по уходу';
function careLeave520(t,any){
 try{
  const L=s?.hours302?.leave,j=s?.job;
  if(!on520()||!L||!L.care520||!j||typeof co302!=='function'||L.co!==co302(j))return false;
  return t<L.from+L.n&&(any||t>=L.from);
 }catch(e){return false;}
}
if(B520.jobHours27516)jobHours27516=function(...a){
 const r=B520.jobHours27516.apply(this,a);
 try{if(typeof r==='string'&&r.startsWith(FREE520)&&careLeave520(typeof shown302==='function'?shown302():tick520()))return CARE520+r.slice(FREE520.length);}catch(e){}
 return r;
};
if(B520.why302)why302=function(...a){
 const r=B520.why302.apply(this,a);
 try{const w='Вы в отпуске за свой счёт';if(typeof r==='string'&&r.startsWith(w)&&careLeave520(tick520(),true))return 'Вы в отпуске по уходу'+r.slice(w.length);}catch(e){}
 return r;
};
if(B520.curText297)curText297=function(...a){
 const r=B520.curText297.apply(this,a);
 try{const w=' (в отпуске за свой счёт)';if(typeof r==='string'&&r.endsWith(w)&&careLeave520(tick520()))return r.slice(0,-w.length)+' (в отпуске по уходу)';}catch(e){}
 return r;
};

// ======================= 2. Стресс ухода — настроение =======================
const M520={mute:false};
function moodPart520(){
 if(M520.mute||!on520())return 0;
 const z=st520r();if(!z)return 0;
 const K=C520.mood,h=selfH520();
 if(fin520(z.cm)<K.after||h<K.min)return 0;
 let v=h>=K.hi?-K.hi2:-K.lo;
 if(leaveCare520(tick520()))v=Math.max(v,-K.lo);
 return v;
}
window.moodPart520=moodPart520;
if(B520.moodBase27545)moodBase27545=function(...a){
 const T=B520.moodBase27545.apply(this,a);
 try{return T+moodPart520();}catch(e){console.error(e);return T;}
};
if(B520.moodParts351)moodParts351=function(...a){
 const R1=B520.moodParts351.apply(this,a);
 try{
  const v=moodPart520();if(!R1||!v)return R1;
  M520.mute=true;let R0;try{R0=B520.moodParts351.apply(this,a);}finally{M520.mute=false;}
  if(!R0||!Array.isArray(R0.rows))return R1;
  const rows=R0.rows.filter(r=>r.k!=='rest');rows.push({k:'care520',label:X520.mood,v});
  const rest=fin520(R1.T)-rows.reduce((n,r)=>n+r.v,0);
  if(Math.abs(rest)>1e-9)rows.push({k:'rest',label:(R0.rows.find(r=>r.k==='rest')||{}).label||'Прочее',v:rest});
  return {T:R1.T,rows};
 }catch(e){console.error(e);return R1;}
};

// ======================= 4. Выгорание 281.1 =======================
if(B520.overNow2811)overNow2811=function(...a){
 const b=B520.overNow2811.apply(this,a);
 if(b||!on520())return b;
 try{
  if(typeof working2811==='function'&&!working2811())return false;
  if(typeof leaveNow302==='function'&&leaveNow302(tick520()))return false;
  const h=selfH520();
  return h>=C520.burn.care&&fin520(s.workHours)+h>=C520.burn.total;
 }catch(e){return false;}
};

// ======================= 3. Партнёр и сцена =======================
try{
 if(typeof order27547!=='undefined'&&Array.isArray(order27547)&&!order27547.includes('care520')){
  const i=order27547.indexOf('home');order27547.splice(i>=0?i+1:order27547.length,0,'care520');
 }
 if(typeof partnerWhy27547==='object'&&partnerWhy27547)partnerWhy27547.care520??=X520.why;
 if(typeof cfg27584==='object'&&cfg27584?.back?.cause)cfg27584.back.cause.care520??=-.03;
}catch(e){console.error(e);}
function partner520(){
 try{const P=typeof currentPartner==='function'?currentPartner():null;return P&&P.alive!==false&&typeof livesWith75==='function'&&livesWith75(P)?P:null;}catch(e){return null;}
}
function careFor520(){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.aging58?.care?.mode==='self').sort((a,b)=>fin520(b.aging58.care.hours)-fin520(a.aging58.care.hours))[0]||null;
}
function hits520(z,t){return (z.ps||[]).filter(x=>t-x<12);}
// 520 по проверке: очередь пуста (проверяет month520), но у шлюза могут ждать семейные окна, которых cfg478.fam не знает
// (289…342, 359…379, 390, 410, 459, 461, 477, 497, 498, 278.1, диагноз 281) — сцена ждёт и их, как окна 497.
const famRe520=/(289|291|298|300|303|307|311|324|334|337|338|339|342|359|361|363|379|390|410|445|446|447|452|459|461|477|497|498)$|2781$|^dx281$/;
function famWait520(){
 try{if(typeof famWait478==='function'&&famWait478())return true;}catch(e){}
 return (s.director277?.g?.held||[]).some(h=>{const ty=String((h?.q||h)?.type||'');return ty==='care520'||famRe520.test(ty);});
}
// И наоборот: семейные сборки со своим списком (342, 363, 379, 390, 410, 446, 459, 477) видят окно 520 в очереди и у
// шлюза (как 497 научила их видеть свои окна).
function famHas520(){try{return !!s&&on520()&&((s.pending||[]).some(q=>q&&q.type==='care520')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='care520'));}catch(e){return false;}}
try{
 if(typeof waitsRe342==='function'&&typeof famRe342!=='undefined'){const b=waitsRe342;waitsRe342=function(re,...a){return b.call(this,re,...a)||(re===famRe342&&famHas520());};}
 if(typeof waitsRe379==='function'&&typeof famRe379!=='undefined'){const b=waitsRe379;waitsRe379=function(re,...a){return b.call(this,re,...a)||(re===famRe379&&famHas520());};}
 if(typeof waitsRe477==='function'&&typeof famRe477!=='undefined'){const b=waitsRe477;waitsRe477=function(re,...a){return b.call(this,re,...a)||(re===famRe477&&famHas520());};}
 if(typeof famWaits390==='function'){const b=famWaits390;famWaits390=function(...a){return b.apply(this,a)||famHas520();};}
 if(typeof famWaits410==='function'){const b=famWaits410;famWaits410=function(...a){return b.apply(this,a)||famHas520();};}
 if(typeof famWaits459==='function'){const b=famWaits459;famWaits459=function(...a){return b.apply(this,a)||famHas520();};}
 const ext=re=>re instanceof RegExp&&!/care520/.test(re.source)?new RegExp(re.source.replace(/\)\$$/,'|care520)$')):re;
 if(typeof busyRe363==='function'){const b=busyRe363;busyRe363=function(...a){const re=b.apply(this,a);return on520()?ext(re):re;};}
 if(typeof busyRe446==='function'){const b=busyRe446;busyRe446=function(...a){const re=b.apply(this,a);return on520()?ext(re):re;};}
}catch(e){console.error(e);}
function month520(){
 if(!on520()||!s.clock||s.age<18)return;
 const t=tick520(),h=selfH520(),old=st520r();
 if(!old&&!(h>0))return;
 const z=st520();if(z.mt===t)return;z.mt=t;
 if(z.t0==null)z.t0=t;
 z.cm=h>=C520.mood.min?fin520(z.cm)+1:0;
 const P=partner520(),K=C520.partner;
 z.pm=P&&h>=K.hours?fin520(z.pm)+1:0;
 z.ps=hits520(z,t);
 if(P&&z.pm>=K.after&&t-fin520(z.pt,-99)>=K.every&&fin520(P.inner?.strain)<K.stop&&z.ps.length*K.step<K.cap){
  rel520(P,{strain:K.step},'care520');z.pt=t;z.ps.push(t);
 }
 // Сцена «Ты всё время там»: после двух толчков за год, при напряжении от strain, очередь свободна.
 const S=C520.scene,who=careFor520();
 if(P&&who&&z.ps.length>=S.hits&&fin520(P.inner?.strain)>=S.strain&&t-fin520(z.sc,-99)>=S.gap&&!(s.pending||[]).length&&!famWait520()){
  z.sc=t;s.pending.push({type:'care520',t,n:P.id,m:who.id});
 }
}
if(B520.autonomousMonth)autonomousMonth=function(...a){
 const r=B520.autonomousMonth.apply(this,a);
 try{if(s&&!s.dead)month520();}catch(e){console.error(e);}
 return r;
};
// Окно 520 — семейное: его видят busy298…339 и 445–452 (через cfg478.fam).
try{if(typeof cfg478!=='undefined'&&cfg478.fam instanceof RegExp&&!/care520/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|care520)$'));}catch(e){console.error(e);}

function fillSc520(text,P,W){
 const F=forms520(W),pf=P?.gender==='f',hf=s?.gender==='f';
 let name='';try{name=typeof given27536==='function'?given27536(P):'';}catch(e){}
 name=name||String(P?.name||'').split(' ')[0]||'';
 return String(text||'').replace(/\{N\}/g,name).replace(/\{G\}/g,F.G).replace(/\{D\}/g,F.D)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>pf?b:a).replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>hf?b:a);
}
function odds520s(P,k){
 const K=C520.scene[k];
 return cl520(K.base+(fin520(P.inner?.trust,50)-50)*K.trust+(fin520(P.inner?.affection,50)-50)*K.aff-fin520(P.inner?.strain)*K.strain,K.min,K.max);
}
function scRec520(k,P,W){const r=X520.sc.rec[k];if(r)rec520(fillSc520(r[0],P,W),fillSc520(r[1],P,W),'Семья');}
function openWin520(q){
 const skip=()=>{
  if(s.pending[0]===q)s.pending.shift();try{save();}catch(e){}
  if(s.pending.length)return resolvePending();
  if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
  render();
 };
 if(!s||s.dead||!on520())return skip();
 const P=typeof living==='function'?living(q.n):null,W=typeof living==='function'?living(q.m):null;
 if(!P||!W||P.role!=='Партнер'||partner520()!==P||W.aging58?.care?.mode!=='self')return skip();
 const T=X520.sc,key='520|sc|'+P.id+'|'+q.t,wrap=fn=>()=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn();}catch(e){console.error(e);}};
 const raw=[
  chanceOpt436(T.talk,key+'|talk',odds520s(P,'talk'),ok=>{const K=C520.scene.talk;rel520(P,ok?{strain:K.ok.strain,affection:K.ok.aff}:{strain:K.no.strain},'care520');scRec520(ok?'talkOk':'talkNo',P,W);if(ok){const z=st520();z.pm=0;}},{word:T.talkWord}),
  chanceOpt436(fillSc520(T.join,P,W),key+'|join',odds520s(P,'join'),ok=>{const K=C520.scene.join;rel520(P,ok?{strain:K.ok.strain,affection:K.ok.aff}:{strain:K.no.strain},'care520');scRec520(ok?'joinOk':'joinNo',P,W);},{word:T.joinWord}),
  {label:T.hire,hint:T.hireHint,fn:()=>{rel520(P,{strain:C520.scene.hire.strain},'care520');if(typeof elderMenu58==='function')elderMenu58(W.id);}},
  {label:T.must,hint:T.mustHint,fn:()=>{rel520(P,{strain:C520.scene.must.strain},'care520');if(Number.isFinite(s.mood))s.mood=Math.max(0,s.mood+C520.scene.must.mood);scRec520('must',P,W);}}
 ];
 const opts=raw.map(o=>({...o,fn:wrap(o.fn)}));
 const list=T.text,text=fillSc520(list[Math.min(list.length-1,Math.floor(h520('txt|'+key)*list.length))],P,W);
 const title=fillSc520(T.title,P,W);
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'care520s',area:'Семья',build:()=>({rows:[],need:[],more:[{title:X520.howTitle,text:X520.how}],main:opts.slice(0,2).map(o=>o.label),foot:[],text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
window.openWin520=openWin520;

// ======================= Прочее =======================
if(B520.actionCatalog24)actionCatalog24=function(...a){
 const list=B520.actionCatalog24.apply(this,a);
 try{
  if(on520()&&s&&!s.dead&&s.age>=18&&Array.isArray(list)){
   list.push({id:'care520',group:'Работа',label:X520.action.label,keywords:X520.action.kw,reason:s.job?(careWho520().length?'':X520.noWho):X520.action.no,fn:()=>careLeaveMenu520()});
  }
 }catch(e){console.error(e);}
 return list;
};
try{if(typeof src351!=='undefined'&&Array.isArray(src351)&&!src351.some(x=>x&&x[0]==='care520'))src351.unshift(['care520',X520.src]);}catch(e){}
if(B520.transformLife274)transformLife274=function(...a){
 const r=B520.transformLife274.apply(this,a);
 try{const F=a&&a[0];if(F&&typeof F==='object'&&F.care520)delete F.care520;}catch(e){}
 return r;
};
