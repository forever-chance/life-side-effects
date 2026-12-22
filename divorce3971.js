'use strict';
// 397.1 «Нет развода» (Филиппины). Закон, числа суда и тексты — divorce3971-data.js.
// Закон о разводе по стране и году — divorceLaw397(cc, год): 'divorce' (у всех стран по умолчанию) или 'annul' —
// развода нет, брак можно только признать недействительным через суд. «Новости страны» 333 могут принять закон
// (вид новости divorce397 по зерну мира) — тогда с года вступления 'divorce'.
// Где вы живёте и действует 'annul' (а брак не «мусульманский» — «моро» у вас или супруга — и не с иностранцем: ст. 26):
//  1. «Развестись» (окно «Развод · Имя») — серая с причиной; рядом «Признать брак недействительным · суд · сумма»:
//     цена — доля годовых расходов страны (spend231 сразу = кнопка), срок 12–24 мес., шанс 0,6–0,8 — число на кнопке
//     = исход (h2752 по человеку и попытке). Решение — в месяце срока: признали — брак расторгнут как «Развестись»
//     (дальше обычный развод: раздел жилья 341 в ближайший месяц, фамилия после развода), отказали — запись, снова через год.
//  2. Конец пары в браке (endPair27579: «Расстаться», «… уходит», ревность, раскрытие, уход 275.86, инициатива партнёра
//     «хочет обсудить развод» — принятая, она становится расставанием): пара расстаётся (роль «Бывший партнер», жильё
//     и быт делятся, дети — дело 275.81), а брак остаётся (married) — новый брак нельзя, причина «вы ещё в браке» в окне
//     предложения и в инициативе партнёра. Раздел жилья 341 — только когда суд признает брак недействительным.
//  3. Супруг, с которым живёте порознь, — «Муж»/«Жена» в подписи (kinLabel2757), «В браке · Имя · живёте порознь»
//     в профиле, наследник по закону (spouse58 героя), семейное разрешение на жительство не пересматривается.
// Брак, заключённый в другой стране, — по закону страны, где вы живёте сейчас (переехали туда, где развод есть, —
// «Развестись» работает как обычно). Под navigator.webdriver без window.__divorce3971On всё новое выключено.
// Отрисовка не пишет; случайные числа игры не тратятся (h2752); верхних let/var нет (проба 351).
const B3971={};
for(const k of ['endPair27579','tail27579','breakupMenu27579','marriageDialog','respondInitiative68','initiativeWhy68',
 'initiativeMenu68','autonomousMonth','wedFix27583','repair27579','reviewFamilyPermit174','spouse58','kinLabel2757',
 'bioRows','mustFree277','transformLife274','make333','apply333','romanceMenu','myUltWhy85','makeUlt85','marry85',
 'backMenu27584','continueHome274'])
 B3971[k]=typeof window[k]==='function'?window[k]:null;
const C3971=divorce3971Cfg,Z3971={ini:null,perm:null};
function on3971(){return !(typeof navigator!=='undefined'&&navigator.webdriver&&!window.__divorce3971On);}
function t3971(){return s?.clock?.ticks??0;}
function fin3971(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h3971(k){return typeof h2752==='function'?h2752('3971|'+k):.5;}
function person3971(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
function money3971(x){try{return money(Math.round(fin3971(x)));}catch(e){return String(Math.round(fin3971(x)));}}
function inC3971(cc){try{return typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);}catch(e){return '';}}
function until3971(t){try{if(typeof untilMonth273==='function')return untilMonth273(t-1);}catch(e){}return 'через год';}
function since3971(t){try{if(typeof sinceMonth273==='function')return sinceMonth273(t);}catch(e){}return 'через год';}
function fill3971(str,v={}){
 const N=v.N&&typeof v.N==='object'?v.N:null,w=v.cc?inC3971(v.cc):'';
 return String(str??'')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>N?.gender==='f'?b:a)
  .replace(/\{W\}/g,w?w[0].toUpperCase()+w.slice(1):'').replace(/\{w\}/g,w)
  .replace(/\{([A-Z])\}/g,(m,k)=>{const x=v[k];if(x&&typeof x==='object')return x.name||'';return x??'';});
}
function st3971(){return s.div3971??={v:1,c:{},sep:{}};}
function rd3971(){return s?.div3971||null;}

// ---------- Закон ----------
function lawBase3971(cc,year){
 const L=divorceLaw3971[cc];let v='divorce';
 if(L&&Array.isArray(L.s)){const y=fin3971(year,2026);for(const [yy,vv] of L.s)if(y>=yy)v=vv;}
 return v;
}
// Закон о разводе страны на год — с шагом «Новостей страны» 333 (принятый закон).
function divorceLaw397(cc=s?.country,year=s?.year){
 let v=lawBase3971(cc,year);
 if(v==='annul'){try{if(typeof lastGen333==='function'&&lastGen333(cc,['divorce397'],fin3971(year,2026)))v='divorce';}catch(e){}}
 return v;
}
window.divorceLaw397=divorceLaw397;
function moro3971(list){return Array.isArray(list)&&list.includes('моро');}
function heroCit3971(cc){return (s.citizenships||[]).includes(cc)||s.citizenship===cc;}
// Гражданство супруга — как spouseAnchor2756 (275.6): записанное, иначе приехавший к вам (residence61) или переехавший из
// другой страны (lastMove.from) здесь не гражданин, дальше — паспорта passports86.
function pCit3971(P,cc){
 if(Array.isArray(P.citizenships)&&P.citizenships.length)return P.citizenships.includes(cc);
 if(P.citizenship)return P.citizenship===cc;
 if(!P.birthCountry17&&(P.residence61||countries[P.lastMove?.from]&&P.lastMove.from!==cc))return false;
 try{if(typeof passports86==='function')return passports86(P).includes(cc);}catch(e){}
 return (P.birthCountry||P.country)===cc;
}
// Как может кончиться брак с P там, где вы живёте: 'divorce' — обычный развод, 'annul' — только суд,
// 'muslim' — развод по мусульманскому праву, 'foreign' — брак с иностранцем (иностранный развод признают).
function mode3971(P,cc=s?.country,year=s?.year){
 if(!P||!s)return 'divorce';
 if(divorceLaw397(cc,year)!=='annul')return 'divorce';
 const L=divorceLaw3971[cc]||{};
 if(L.muslim==='divorce'&&(moro3971(s.origins)||moro3971(P.origins)))return 'muslim';
 if(L.foreign&&(!heroCit3971(cc)||!pCit3971(P,cc)))return 'foreign';
 // Брак пары одного пола, заключённый за границей: здесь его не признают — расторгают по закону страны, где он заключён.
 if(P.gender&&P.gender===s.gender){let v='marry';try{if(typeof law27580==='function')v=law27580(cc,year);}catch(e){}if(!['marry','union'].includes(v))return 'samesex';}
 return 'annul';
}
window.mode3971=mode3971;
function annul3971(P){return on3971()&&!!P&&!!P.married&&P.alive!==false&&mode3971(P)==='annul';}
// Брак этого супруга без развода сохраняется (старые запасные пути «если конца пары не вышло» его не снимают).
function annulKeep3971(P){return on3971()&&!!P&&!!P.married&&(!!rd3971()?.sep?.[P.id]||annul3971(P));}
window.annulKeep3971=annulKeep3971;
// Супруг, с которым брак не расторгнут, а пары нет (живёте порознь), кроме id.
function sepOther3971(except){
 const sep=rd3971()?.sep||{};
 return (s?.people||[]).find(p=>p&&p.id!==except&&sep[p.id]&&p.alive!==false&&p.married&&p.role!=='Партнер')||null;
}

// ---------- Суд о признании брака недействительным ----------
// Только чтение: цена, срок, шанс и исход следующей попытки (число на кнопке = исход).
function quote3971(P){
 const C=C3971,z=rd3971()?.c?.[P.id],n=fin3971(z?.n)+1;
 const fee=Math.round(fin3971(c().cost)*(C.fee[0]+(C.fee[1]-C.fee[0])*h3971('fee|'+P.id)));
 const months=C.months[0]+Math.floor(h3971('m|'+P.id+'|'+n)*(C.months[1]-C.months[0]+1))%(C.months[1]-C.months[0]+1);
 const p=Math.round((C.p[0]+(C.p[1]-C.p[0])*h3971('p|'+P.id+'|'+n))*100)/100;
 const roll=h3971('roll|'+P.id+'|'+n);
 return {n,fee,months,p,roll,ok:roll<p};
}
window.quote3971=quote3971;
function courtWhy3971(P,q){
 const z=rd3971()?.c?.[P.id],T=T3971.why;
 if(s.age<C3971.age)return T.age;
 if(z&&z.st==='open')return fill3971(T.open,{D:until3971(z.due)});
 if(z&&z.st==='no'&&t3971()<fin3971(z.next))return fill3971(T.retry,{D:since3971(z.next)});
 if(fin3971(s.cash)<q.fee)return fill3971(T.money,{S:money3971(q.fee)});
 return '';
}
function rec3971(pair,v,fn){
 if(!Array.isArray(pair))return false;
 const top=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(fn);
 try{log(fill3971(pair[0],v),fill3971(pair[1],v),T3971.tag,true);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(fn);if(i>=0)ctx277.splice(i,1);}}
 return s.log?.[0]!==top;
}
function file3971(id){
 const P=person3971(id);
 if(!P||P.alive===false||!P.married||s.dead||!annul3971(P))return false;
 const q=quote3971(P);if(courtWhy3971(P,q))return false;
 if(!spend231(q.fee,'Суд о признании брака недействительным'))return false;
 const T=t3971(),z=st3971();
 z.c[P.id]={t0:T,due:T+q.months,p:q.p,roll:q.roll,ok:q.ok?1:0,fee:q.fee,cc:s.country,n:q.n,st:'open',sep:P.role!=='Партнер'?1:0};
 try{remember(P,'суд о признании брака недействительным');}catch(e){}
 rec3971(T3971.rec.file,{N:P,S:money3971(q.fee),D:until3971(T+q.months),cc:s.country},'divorce3971');
 try{save();}catch(e){}
 try{render();}catch(e){}
 return true;
}
window.file3971=file3971;
// Решение суда — в месяце срока (до прежнего месяца: раздел жилья 341 видит развод в тот же месяц).
function courtMonth3971(){
 const z=rd3971();if(!z)return;
 const T=t3971();
 for(const [id,c] of Object.entries(z.c||{})){
  if(!c||c.st!=='open'||T<fin3971(c.due))continue;
  const P=person3971(id);
  if(!P||P.alive===false||!P.married){c.st='void';continue;} // овдовели, развелись в другой стране
  // Подали, живя порознь, а к решению снова вместе («Начать заново» 275.84): дело прекращено, деньги не вернуть.
  if(c.sep&&P.role==='Партнер'){c.st='void';c.back=1;rec3971(T3971.rec.back,{N:P,cc:s.country},'divorce3971');continue;}
  if(c.ok){
   c.st='yes';
   P.married=false;P.divorced=true;
   if(z.sep)delete z.sep[id];
   try{if(B3971.reviewFamilyPermit174)B3971.reviewFamilyPermit174(P);}catch(e){console.error(e);}
   try{remember(P,'суд признал брак недействительным');}catch(e){}
   rec3971(T3971.rec.yes,{N:P,cc:s.country},'divorce3971m');
   try{if(typeof queueOnce==='function'&&typeof pendingLabels24==='object'&&pendingLabels24.divorceName271)queueOnce({type:'divorceName271',id:P.id});}catch(e){console.error(e);}
  }else{
   c.st='no';c.next=T+C3971.retry;
   rec3971(T3971.rec.no,{N:P,D:since3971(c.next),cc:s.country},'divorce3971');
  }
 }
 // Пара снова вместе, брак расторгнут, человека нет — отметка «порознь» снимается.
 for(const id of Object.keys(z.sep||{})){
  const P=person3971(id);
  // Умер — вдовство, а не «бывший»: отметка остаётся (dead), починки 275.79/275.83 брак не снимают.
  if(P&&P.alive===false&&P.married){if(z.sep[id]&&z.sep[id].dead==null)z.sep[id].dead=T;continue;}
  if(!P||!P.married||P.role==='Партнер')delete z.sep[id];
 }
}

// ---------- Конец пары в браке без развода ----------
// Прежний конец пары (275.79 и все обёртки) идёт с «не в браке» на время вызова: брак не расторгается, разрешение по
// браку не пересматривается, раздел жилья 341 не начинается (метки жилья этого супруга спрятаны); потом брак возвращается.
if(B3971.endPair27579)endPair27579=function(P,...a){
 const ini=Z3971.ini&&P&&Z3971.ini===P.id;
 if(!P||!s||!(ini||annul3971(P)))return B3971.endPair27579.call(this,P,...a);
 const hid=[],perm=Z3971.perm,ls=P.aging58&&'lastSpouse58' in P.aging58?P.aging58.lastSpouse58:undefined,dv=P.divorced;
 for(const pr of s.properties||[])if(pr&&pr.w341===P.id){pr.w341='h3971';hid.push(pr);}
 Z3971.perm=P.id;P.married=false;
 let out=null;
 const again=rd3971()?.sep?.[P.id]?.t===t3971(); // уже расстались в этот же тик
 try{out=B3971.endPair27579.call(this,P,...a);}
 finally{
  P.married=true;
  if(dv===undefined)delete P.divorced;else P.divorced=dv;
  if(ls!==undefined&&P.aging58)P.aging58.lastSpouse58=ls;
  for(const pr of hid)pr.w341=P.id;
  Z3971.perm=perm;
 }
 // Повторный конец пары в тот же тик: «нового» конца нет (брак держат обёртки leave85/88 — annulKeep3971).
 if(!out&&again)return null;
 try{const z=st3971();if(P.role!=='Партнер')z.sep[P.id]={t:t3971(),cc:s.country};}catch(e){console.error(e);}
 return {...(out||{wed:false,host:false,out:false,share:false,kids:[],leave:false}),sep3971:1,cc3971:s.country};
};
if(B3971.reviewFamilyPermit174)reviewFamilyPermit174=function(P,...a){
 if(P&&Z3971.perm===P.id)return;
 return B3971.reviewFamilyPermit174.call(this,P,...a);
};
if(B3971.tail27579)tail27579=function(P,pl,...a){
 const t=B3971.tail27579.call(this,P,pl,...a);
 if(!pl||!pl.sep3971)return t;
 return [t,fill3971(T3971.sepTail,{N:P,cc:pl.cc3971||s.country})].filter(Boolean).join(' ');
};
// Окно «Закончить отношения?» у супруга: «Брак будет расторгнут» — неправда.
function withShow3971(match,edit,fn){
 const old=show;let done=false;
 const tmp=function(title,text,opts,...r){
  if(!done&&match(String(title||''))){done=true;try{const x=edit(String(title||''),text,opts||[]);if(x){text=x.text;opts=x.opts;}}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...r);
 };
 show=tmp;
 try{return fn();}finally{if(show===tmp)show=old;}
}
if(B3971.breakupMenu27579)breakupMenu27579=function(P,...a){
 if(!annul3971(P))return B3971.breakupMenu27579.call(this,P,...a);
 const title=typeof T27579==='object'?T27579.title:'';
 return withShow3971(t=>t===title,(t,text,opts)=>{
  const wed=typeof T27579==='object'?T27579.wed:'',line=fill3971(T3971.sepTail,{N:P,cc:s.country});
  const body=String(text||'');
  return {text:wed&&body.includes(wed)?body.replace(wed,line):body+' '+line,opts};
 },()=>B3971.breakupMenu27579.call(this,P,...a));
};

// ---------- Окно «Развод · Имя» и предложение брака ----------
function divorceWin3971(P,m,text,opts){
 const cc=s.country;
 if(m==='muslim'||m==='foreign'||m==='samesex'){
  const line=fill3971(m==='muslim'?T3971.lawMuslim:m==='samesex'?T3971.lawSame:T3971.lawForeign,{N:P,cc});
  return {text:String(text||'')+'\n'+line,opts:opts.map(o=>o&&o.label==='Развестись'?{...o,hint:[o.hint,line].filter(Boolean).join(' · ')}:o)};
 }
 const z=rd3971()?.c?.[P.id],q=quote3971(P),why=courtWhy3971(P,q),wa=fill3971(T3971.why.annul,{cc});
 const L=[fill3971(T3971.law,{cc})];
 if(P.role!=='Партнер')L.push(T3971.status.sep);
 if(z&&z.st==='open')L.push(fill3971(T3971.status.open,{D:until3971(z.due)}));
 else if(z&&z.st==='no'&&t3971()<fin3971(z.next))L.push(fill3971(T3971.status.no,{D:since3971(z.next)}));
 const court={label:fill3971(T3971.court,{S:money3971(q.fee)}),hint:why||fill3971(T3971.courtHint,{P:Math.round(q.p*100),D:until3971(t3971()+q.months)}),
  disabled:!!why,why,noTry351:true,fn:()=>file3971(P.id)};
 const list=[];
 for(const o of opts){
  if(o&&o.label==='Развестись'){list.push({...o,disabled:true,hint:wa,why:wa,fn:()=>{}});list.push(court);continue;}
  list.push(o);
 }
 if(!list.includes(court))list.unshift(court);
 return {text:L.join('\n'),opts:list};
}
if(B3971.marriageDialog)marriageDialog=function(id,...a){
 const call=()=>B3971.marriageDialog.call(this,id,...a);
 if(!on3971()||!s||s.dead)return call();
 const P=typeof living==='function'?living(id):person3971(id);
 if(!P)return call();
 if(P.married){
  const m=mode3971(P);
  if(m==='divorce')return call();
  return withShow3971(t=>/^Развод · /.test(t),(t,text,opts)=>divorceWin3971(P,m,text,opts),call);
 }
 const sp=sepOther3971(P.id);
 if(!sp)return call();
 const why=remarryWhy3971(sp);
 return withShow3971(t=>/^Предложить брак · /.test(t),(t,text,opts)=>({text:String(text||'')+'\n'+why,
  opts:opts.map(o=>o&&o.label==='Сделать предложение'?{...o,disabled:true,hint:why,why}:o)}),call);
};
function remarryWhy3971(sp){
 return mode3971(sp)==='annul'?fill3971(T3971.why.remarry,{N:sp,cc:s.country}):fill3971(T3971.why.remarryAny,{N:sp,cc:s.country});
}

// ---------- Инициатива партнёра «хочет обсудить развод» ----------
// Принятая там, где развода нет, — расставание (как «хочет обсудить расставание»): брак остаётся.
if(B3971.respondInitiative68)respondInitiative68=function(id,accept,...a){
 const call=()=>B3971.respondInitiative68.call(this,id,accept,...a);
 if(!on3971()||!accept||!s)return call();
 let q=null;try{q=(initiatives68().offers||[]).find(x=>x&&x.id===id);}catch(e){}
 const P=q&&person3971(q.person);
 if(!q||q.kind!=='divorce'||!annul3971(P))return call();
 const prev=Z3971.ini;Z3971.ini=P.id;q.kind='breakup';
 try{return call();}
 finally{Z3971.ini=prev;if(q.kind==='breakup')q.kind='divorce';q.sep3971=1;}
};
if(B3971.initiativeWhy68)initiativeWhy68=function(p,kind,...a){
 if(on3971()&&s&&p){
  if(kind==='breakup'&&Z3971.ini&&Z3971.ini===p.id)return B3971.initiativeWhy68.call(this,p,'divorce',...a);
  if(kind==='marry'&&!p.married){const sp=sepOther3971(p.id);if(sp)return remarryWhy3971(sp);}
 }
 return B3971.initiativeWhy68.call(this,p,kind,...a);
};
if(B3971.initiativeMenu68)initiativeMenu68=function(id,...a){
 const call=()=>B3971.initiativeMenu68.call(this,id,...a);
 if(!on3971()||!s)return call();
 let q=null;try{q=(initiatives68().offers||[]).find(x=>x&&x.id===id);}catch(e){}
 const P=q&&person3971(q.person);
 if(!q||q.kind!=='divorce'||!annul3971(P))return call();
 const title=P.name+' '+(typeof initiativeNames68==='object'?initiativeNames68.divorce:'');
 return withShow3971(t=>t===title,(t,text,opts)=>({text:String(text||'')+'\n'+fill3971(T3971.iniLine,{N:P,cc:s.country}),opts}),call);
};

// ---------- Месяц ----------
if(B3971.autonomousMonth)autonomousMonth=function(...a){
 try{if(on3971()&&s&&!s.dead&&s.div3971)courtMonth3971();}catch(e){console.error(e);}
 return B3971.autonomousMonth.apply(this,a);
};
// Брак признан недействительным — обязательная запись (мимо «6 за 10 лет»).
if(B3971.mustFree277)mustFree277=function(title,...a){
 return /^Брак признан недействительным · /.test(String(title))||B3971.mustFree277.call(this,title,...a);
};

// ---------- Брак, который не расторгнут: подпись, профиль, наследство ----------
function sepNow3971(P){return !!(P&&P.married&&P.alive!==false&&P.role!=='Партнер'&&rd3971()?.sep?.[P.id]);}
if(B3971.kinLabel2757)kinLabel2757=function(p,...a){
 if(on3971()&&sepNow3971(p))return p.gender==='f'?'Жена':'Муж';
 return B3971.kinLabel2757.call(this,p,...a);
};
if(B3971.bioRows)bioRows=function(...a){
 const rows=B3971.bioRows.apply(this,a);
 try{
  if(!on3971()||!Array.isArray(rows))return rows;
  const sp=(s.people||[]).find(p=>p&&p.married&&p.alive);
  if(!sepNow3971(sp))return rows;
  return rows.map(r=>Array.isArray(r)&&r[0]==='marital'?[r[0],r[1],String(r[2])+T3971.marital,...r.slice(3)]:r);
 }catch(e){return rows;}
};
// «Личная жизнь»: супруг, с которым живёте порознь, — пункт «Брак · Имя» (окно «Развод · Имя» с судом).
if(B3971.romanceMenu)romanceMenu=function(...a){
 const m=typeof menu65==='function'?menu65:null;
 if(!m||!on3971()||!s||s.age<18||!rd3971()?.sep)return B3971.romanceMenu.apply(this,a);
 menu65=function(title,rows,...r){
  if(title==='Личная жизнь'&&Array.isArray(rows)){
   menu65=m;
   const add=(s.people||[]).filter(sepNow3971).map(P=>[fill3971(T3971.menu,{N:P}),()=>marriageDialog(P.id),fill3971(T3971.menuHint,{N:P,cc:s.country})]);
   if(add.length){const i=rows.findIndex(x=>/^Близость без/.test(String(x?.[0]||'')));const at=i<0?rows.length:i;rows=[...rows.slice(0,at),...add,...rows.slice(at)];}
  }
  return m.call(this,title,rows,...r);
 };
 try{return B3971.romanceMenu.apply(this,a);}finally{menu65=m;}
};
// Наследник героя по закону: брак не расторгнут — супруг, даже если живёте порознь.
// И в обратную сторону: умер супруг, с которым вы живёте порознь, — вы его наследник.
if(B3971.spouse58)spouse58=function(id,...a){
 const r=B3971.spouse58.call(this,id,...a);
 if(r||!on3971())return r;
 try{
  if(id!=='player'){const p=person3971(id);return p&&p.married&&p.role!=='Партнер'&&rd3971()?.sep?.[id]&&!s.dead?'player':r;}
  const sp=(s.people||[]).find(p=>sepNow3971(p));return sp?sp.id:r;
 }catch(e){return r;}
};

// ---------- Ультиматум «поженимся» 275.85: при браке, который не расторгнут, — нельзя ----------
if(B3971.myUltWhy85)myUltWhy85=function(P,kind,...a){
 if(kind==='marry'&&on3971()&&P){const sp=sepOther3971(P.id);if(sp)return remarryWhy3971(sp);}
 return B3971.myUltWhy85.call(this,P,kind,...a);
};
if(B3971.makeUlt85)makeUlt85=function(P,kind,...a){
 if(kind==='marry'&&on3971()&&P&&sepOther3971(P.id))return null;
 return B3971.makeUlt85.call(this,P,kind,...a);
};
if(B3971.marry85)marry85=function(P,...a){
 if(on3971()&&P&&!P.married&&sepOther3971(P.id))return;
 return B3971.marry85.call(this,P,...a);
};

// ---------- «Начать заново» 275.84: суд, поданный порознь, прекратят ----------
if(B3971.backMenu27584)backMenu27584=function(id,...a){
 const call=()=>B3971.backMenu27584.call(this,id,...a);
 const c=on3971()?rd3971()?.c?.[id]:null;
 if(!c||c.st!=='open'||!c.sep)return call();
 return withShow3971(t=>/^Начать заново · /.test(t),(t,text,opts)=>({text:String(text||'')+'\n'+T3971.status.back,opts}),call);
};

// ---------- Продолжение 274: супруг порознь не «жил вместе» с умершим ----------
if(B3971.continueHome274)continueHome274=function(F,O,R,...a){
 if(!R||!R.married||!O?.div3971?.sep?.[R.id])return B3971.continueHome274.call(this,F,O,R,...a);
 R.married=false;
 try{return B3971.continueHome274.call(this,F,O,R,...a);}finally{R.married=true;}
};

// ---------- Старые обёртки, которые снимают брак у «Бывшего партнёра» (275.79, 275.83) ----------
// Брак у супруга, с которым живёте порознь там, где развода нет, — законный: прячем его на время починки.
function keepSep3971(fn){
 const list=(s?.people||[]).filter(p=>p&&p.married&&p.role==='Бывший партнер'&&rd3971()?.sep?.[p.id]);
 for(const p of list)p.married=false;
 try{return fn();}finally{for(const p of list)p.married=true;}
}
if(B3971.wedFix27583)wedFix27583=function(...a){return keepSep3971(()=>B3971.wedFix27583.apply(this,a));};
if(B3971.repair27579)repair27579=function(...a){return keepSep3971(()=>B3971.repair27579.apply(this,a));};
// Брак, снятый починкой без нашей обёртки (режим 'ls' — при загрузке раньше этого файла; откат на прежнюю сборку без
// прокладки), возвращается при открытии: супруг с отметкой, суд не признавал брак недействительным, и вы по-прежнему там,
// где развода нет (развелись после переезда — не трогаем), или супруг умер (вдовство).
function fixSep3971(){
 if(typeof s==='undefined'||!s||!Array.isArray(s.people)||!s.div3971?.sep||!on3971())return;
 for(const id of Object.keys(s.div3971.sep)){
  const P=person3971(id);
  if(!P||P.married||P.role!=='Бывший партнер'||s.div3971.c?.[id]?.st==='yes')continue;
  if(!(P.alive===false||mode3971(P)==='annul'))continue;
  P.married=true;delete P.divorced;
  const w=s.fix27579?.wed;if(Array.isArray(w)&&w.includes(id))s.fix27579.wed=w.filter(x=>x!==id);
 }
}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['divorce3971.js',()=>fixSep3971()]);
 }
}catch(e){console.error(e);}
try{if(typeof s!=='undefined'&&s&&Array.isArray(s.people)&&s.people.length)fixSep3971();}catch(e){console.error(e);}

// ---------- Продолжение 274: суды и отметки прежнего героя не переходят ----------
if(B3971.transformLife274)transformLife274=function(F,O,...r){
 const out=B3971.transformLife274.call(this,F,O,...r);
 try{if(F&&F!==O)delete F.div3971;}catch(e){}
 return out;
};

// ---------- «Новости страны» 333: закон о разводе по зерну мира ----------
if(B3971.make333)make333=function(kind,cc,sl,st,...a){
 if(kind!=='divorce397')return B3971.make333.call(this,kind,cc,sl,st,...a);
 const y=fin3971(sl?.y)+1;
 const cur=st&&st.div397!=null?st.div397:lawBase3971(cc,y);
 if(cur!=='annul')return null;
 const K=news333Kinds.divorce397,ay=sl.y,am=sl.m,u=k=>typeof U333==='function'?U333(cc,kind,sl.y,sl.m,sl.i,k):.5;
 const lag=C333.lag.law,ey=lawYM333(ay,am,Math.round(lag[0]+(lag[1]-lag[0])*u('lag')));
 return {id:'g|'+cc+'|'+kind+'|'+ay+'|'+am,src:'gen',cc,kind,v:true,ay,am,ey:Math.floor(ey/12),em:ey%12,c:'C',heavy:!!K.heavy};
};
if(B3971.apply333)apply333=function(ev,st,...a){
 if(ev&&ev.kind==='divorce397'){if(st)st.div397='divorce';return;}
 return B3971.apply333.call(this,ev,st,...a);
};
try{if(typeof genCache333!=='undefined')genCache333={k:null,m:{}};}catch(e){}
