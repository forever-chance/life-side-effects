'use strict';
// 348 «Волонтёрство» (volunteer348-data.js — виды, страны, числа, тексты; план — docs/plans/volunteer/plan-348.md).
// Просьба владелицы №93: приют для животных, донор крови, продуктовый банк, телефон доверия…
//  1. Волонтёрство — одно дело за раз: s.vol348.cur {k, h, t0, cc, city, mo — засчитанные месяцы, tm — тяжёлые месяцы,
//     cool, tired, until (после бедствия), dk — вид бедствия}. Часы — обязательство недели 276 (schedule23, строка в
//     week276); начать и больше часов — через «Неделя не сходится». Денег нет.
//  2. Месяц засчитывается, когда вы дома и здоровы (heroAt278 'home', без болезни): смысл (прибавка к meaning2811),
//     навык 318 (прикладной, понемногу, не больше skill.cap от волонтёрства), педагогика 319 (занятия с детьми), язык 310
//     (языковое кафе — если язык страны не родной), знакомство (новый человек вашего города, раз в год), зарисовка.
//     Засчитанные месяцы — отрезками s.vol348.runs: резюме 299/337 смягчает перерыв, если в нём от cv.min месяцев
//     волонтёрства (доля страны vol348Country.cv).
//  3. Тяжёлые виды (старики, больница, бедствие, телефон доверия) копят месяцы при усталости от tire.fatigue —
//     «Устали · …»: смысл в минус, пока не отпустит. Перегрузка недели при работе — выгорание 281.1 само.
//  4. Подросток 14–17: виды по возрасту, не больше 4/6 ч; в США и Канаде копит часы для школы — набрали:
//     к оценке при поступлении (admGrade320) +school.adm.
//  5. Донорство крови (правила стран vol348Blood) и регистр костного мозга (редкий пункт «Вы подошли»).
//  6. Пункты «Ожидают ответа» «Ищут волонтёров · …» и «Вы подошли · регистр доноров» — время не останавливают.
// Числа на кнопках = исход (отбор — h2752 по виду, тику и номеру попытки). Отрисовка и окна не пишут; случайные числа
// игры не тратятся (h2752, новый человек — под calm348). Старое сохранение — первый месяц только снимок; продолжение 274
// снимает s.vol348. Под navigator.webdriver без window.__vol348On всё выключено.
const B348={};
for(const k of ['autonomousMonth','transformLife274','actionCatalog24','schedule23','week276','lightenOptions276','items27576',
 'meaning2811','ctx299','vacOdds299','oddsWhy299','admGrade320','facts309','decisionItems24','decisionRecord24','decisionActive24',
 'openDecision24','dismissKind59','topic270','hobbyMenu'])
 B348[k]=typeof window[k]==='function'?window[k]:null;
const C348=vol348Cfg,K348=vol348Kinds,T348=vol348T;

// ---------- помощники ----------
function wd348(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on348(){
 if(typeof s==='undefined'||!s||s.dead||!s.clock)return false;
 try{if(wd348())return !!window.__vol348On;}catch(e){return false;}
 return true;
}
function h348(k){return typeof h2752==='function'?h2752('348|'+k):.5;}
function t348(){return s?.clock?.ticks??0;}
function fin348(x,d=0){return Number.isFinite(x)?x:d;}
function clamp348(x,a,b){return Math.max(a,Math.min(b,x));}
// [м|ж] — по полу героя, {м|ж} — по полу человека p, потом {X}.
function fill348(t,o={},p=null){
 const hf=s?.gender==='f',pf=p?.gender==='f';
 return String(t??'').replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(m,a,b)=>hf?b:a)
  .replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>pf?b:a)
  .replace(/\{([A-Za-z]+)\}/g,(m,k)=>o[k]??'');
}
function pl348(n,u){const f=typeof plural273==='function'?plural273:(n,a,b,c)=>c;return n+' '+f(n,u[0],u[1],u[2]);}
function since348(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'';}catch(e){return '';}}
function span348(m){m=Math.max(1,Math.round(fin348(m)));if(m>=12){const y=Math.floor(m/12),r=m%12;return pl348(y,T348.years)+(r?' '+r+' мес.':'');}return m+' мес.';}
function city348(){try{return typeof residenceCity==='function'?residenceCity():s.housing?.city||'';}catch(e){return '';}}
function z348(){return s?.vol348||null;}
function cur348(){return s?.vol348?.cur||null;}
function st348(){
 const z=s.vol348??={v:348,t0:t348(),cur:null,past:[],runs:[],mo:0,don:{n:0,last:null,auto:false},reg:null,bm:null,sk:{},rej:{},sch:{h:0,done:null},inv:{last:null,it:null}};
 z.past??=[];z.runs??=[];z.don??={n:0,last:null,auto:false};z.sk??={};z.rej??={};z.sch??={h:0,done:null};z.inv??={last:null,it:null};
 return z;
}
function kname348(k){return T348.kinds[k]?.t||'';}
function kshort348(k){return T348.kinds[k]?.s||kname348(k);}
function kwhere348(k){return T348.kinds[k]?.w||'';}
function row348(cc=s?.country){return vol348Country[cc]||{sh:.2,cv:.15,sch:0,c:'C',src:''};}
function blood348(cc=s?.country){return vol348Blood[cc]||{age:[18,65],gap:[3,4],honor:0,note:'',c:'C'};}
function calm348(key,fn){
 const keep=Math.random;let a=(Math.floor(h348('calm|'+key)*4294967296)^0x348)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
// Запись: возвращает true, если она попала в «Историю» (режиссёр 277 мог не пустить).
function log348(title,text){
 const top=s.log?.[0];
 try{if(typeof log==='function')log(title,text,'Волонтёрство');}catch(e){console.error(e);}
 return s.log?.[0]!==top;
}
function at348(t){try{return typeof heroAt278==='function'?heroAt278(t):{at:'home'};}catch(e){return {at:'home'};}}
function jail348(){try{return typeof courtCustody94==='function'&&!!courtCustody94();}catch(e){return false;}}
function retired348(){try{return typeof retired283==='function'&&!!retired283();}catch(e){return false;}}
// Без дела: 18+, нет работы, своего дела, учёбы.
function idle348(){
 if(!s||s.age<18||s.job)return false;
 try{if(typeof path16==='function'&&path16().study)return false;}catch(e){return false;}
 try{if(typeof owner283==='function'&&owner283())return false;}catch(e){}
 return true;
}
// Подростку — не больше teenMax ч/нед.
function maxH348(){
 if(!s||s.age>=18)return Infinity;
 let m=0;for(const [a,h] of C348.teenMax)if(s.age>=a)m=h;
 return m;
}

// ---------- кто может ----------
function profField348(pid){try{return typeof profession16==='function'?profession16(pid)?.field||null:null;}catch(e){return null;}}
function medOk348(){
 const F=['medicine','care'];
 try{
  const x=path16(),st=x.study;
  if(st&&!['paused','withdrawn'].includes(st.status)){const p=typeof prog16==='function'?prog16(st.program):null;if(p&&F.includes(p.field))return true;}
 }catch(e){}
 return !!(s.job&&F.includes(profField348(s.job.professionId)));
}
// Бедствие в регионе страны: одно на «год» (12 тиков), шанс — сумма рисков 331 (‰) × dis.region, вид — по весу риска.
// Чистая функция по стране и номеру года.
function region348(cc,yi){
 const R=(typeof country331==='object'&&country331[cc]?.risk)||null;if(!R)return null;
 const kinds=['flood','quake','storm','wild'].filter(k=>fin348(R[k])>0),sum=kinds.reduce((n,k)=>n+fin348(R[k]),0);
 if(!sum||!(h348('reg|'+cc+'|'+yi)<sum*C348.dis.region))return null;
 let r=h348('regk|'+cc+'|'+yi)*sum,k=kinds[0];
 for(const x of kinds){r-=fin348(R[x]);if(r<0){k=x;break;}}
 return {k,t:yi*12+Math.floor(h348('regm|'+cc+'|'+yi)*12),cc,own:false};
}
// Где сейчас нужна помощь после бедствия: своё жильё (331) за own мес. или регион страны за months мес.
function ownDis348(e){return !!e&&fin348(e.sev)>=C348.dis.sev&&!C348.dis.skip.includes(e.kind);}
function disNow348(T=t348()){
 if(!s)return null;
 const S=s.country331,since=fin348(z348()?.ccT,-1e9);
 const H=[...(S?.hist||[]),...(S?.dis?[{t0:S.dis.t,kind:S.dis.kind,sev:S.dis.sev}]:[])];
 for(let i=H.length-1;i>=0;i--){
  const e=H[i],t0=fin348(e?.t0??e?.t,-1e9);
  if(ownDis348(e)&&t0>=since&&t0<=T&&T<t0+C348.dis.own)return {k:e.kind,t:t0,until:t0+C348.dis.own,own:true,key:'own|'+t0};
 }
 const yi=Math.floor(T/12);
 for(const y of [yi,yi-1]){
  const r=region348(s.country,y);
  if(r&&r.t<=T&&T<r.t+C348.dis.months)return {...r,until:r.t+C348.dis.months,key:'reg|'+s.country+'|'+y};
 }
 return null;
}
function awayText348(){const a=at348();return a&&a.at!=='home'?(a.text||''):'';}
function accChance348(k){
 const base=fin348(C348.acc[K348[k]?.acc],1);
 let p=base;
 if(k==='hotline'){if(s.age>=25)p+=.1;if(fin348(s.clock?.fatigue)>=70)p-=.15;}
 if(k==='med'&&s.job)p+=.1;
 return clamp348(Math.round(p*100)/100,.05,.98);
}
function tries348(k){return fin348(z348()?.rej?.[k+'#'])}
function accRoll348(k,T=t348()){return h348('acc|'+k+'|'+T+'|'+tries348(k));}
// Причина, по которой нельзя начать вид k на h часов ('' — можно).
function why348(k,h=C348.h0){
 const K=K348[k],z=z348();if(!K||!s)return '';
 if(s.age<Math.max(C348.age,K.age))return fill348(T348.whyAge,{A:Math.max(C348.age,K.age)});
 const c=z?.cur;if(c&&c.k!==k)return fill348(T348.whyBusy,{K:kshort348(c.k)});
 if(K.need==='med'&&!medOk348())return T348.whyMed;
 if(K.need==='dis'&&!disNow348())return T348.whyDis;
 const r=fin348(z?.rej?.[k],-1);if(r>t348())return fill348(T348.whyRetry,{D:since348(r)});
 if(jail348())return T348.whyJail;
 const aw=awayText348();if(aw)return fill348(T348.whyAway,{X:aw});
 if(s.illness||sick348())return T348.whyIll;
 const m=maxH348();if(h>m)return fill348(T348.whyHours,{H:m});
 return '';
}

// ---------- окна ----------
let draft348=null;
function draftFor348(k){
 const T=t348(),sv=s.saveId||'';
 if(!draft348||draft348.k!==k||draft348.save!==sv||draft348.t!==T)draft348={k,h:Math.min(C348.h0,maxH348()),save:sv,t:T};
 return draft348;
}
function gives348(k){
 const K=K348[k],G=T348.gives,out=[K.heavy?G.heavy:G.on];
 if(K.ped)out.push(G.ped);
 if(K.lang&&langLearn348())out.push(G.lang);
 else if(K.sk){const n=specName348(K.sk);if(n)out.push(fill348(K.lang?G.langNative:G.skill,{S:n}));}
 out.push(G.meet);
 return out.join(', ');
}
function specName348(id){try{return (typeof prof290Data==='object'&&prof290Data.specs?.[id]?.n)||'';}catch(e){return '';}}
function close348(){if(typeof closeModal==='function')try{closeModal();}catch(e){}}
function card348(title,sub,rows,opts,main,foot,settings){
 if(typeof nextCard273!=='undefined')nextCard273={kind:'vol348',area:T348.area,title,h2:'hide',build:()=>({rows,need:[],more:[],main,foot,settings:settings||[],text:false,sub,mainSecondary:true,moreHint:''})};
 try{show(title,sub,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
function volMenu348(){
 if(!s||s.dead)return;
 const T=T348,z=z348(),c=z?.cur,rows=[],opts=[],main=[],foot=[],settings=[];
 if(c){
  const K=K348[c.k];
  rows.push({label:T.rowNow,value:fill348(T.rowNowV,{K:kname348(c.k),H:c.h})});
  rows.push({label:T.rowSince,value:since348(c.t0)});
  rows.push({label:T.rowGives,value:gives348(c.k)});
  rows.push({label:T.rowCosts,value:fill348(T.costs,{H:c.h})});
  if(c.tired!=null)rows.push({label:T.rowTired,value:T.rowTiredV});
  for(const h of C348.hours){
   const l=fill348(T.btnHours,{H:h}),over=h>maxH348()?fill348(T.whyHours,{H:maxH348()}):'';
   opts.push({label:l,hint:h===c.h?'выбрано':'',disabled:!!over,why:over,fn:()=>setHours348(h)});settings.push(l);
  }
  opts.push({label:T.btnStop,hint:T.btnStopHint,fn:()=>{stop348('stop');try{save();}catch(e){}volMenu348();}});
  foot.push(T.btnStop);
 }else{
  if(s.age<C348.age)rows.push({label:T.rowWhat,value:T.introYoung});
  for(const k of vol348Order){
   const K=K348[k];if(K.need==='dis'&&!disNow348())continue;
   const why=why348(k,Math.min(C348.h0,maxH348()));
   opts.push({label:fill348(T.btnPick,{K:kname348(k)}),hint:why?'':T.kinds[k].d,disabled:!!why,why,fn:()=>startMenu348(k)});
  }
 }
 const sc=row348().sch;
 if(sc>0&&s.age<18&&s.age>=C348.age){const sh=z?.sch;rows.push({label:T.rowSchool,value:sh?.done!=null?T.rowSchoolDone:fill348(T.rowSchoolV,{X:Math.floor(fin348(sh?.h)),Y:sc})});}
 const cvk=cvK348();if(cvk>0)rows.push({label:T.rowCv,value:fill348(T.rowCvV,{X:Math.round(cvk*100)})});
 // Донорство
 const B=blood348(),dn=fin348(z?.don?.n);
 rows.push({label:T.rowDon,value:dn>0?fill348(T.rowDonV,{N:pl348(dn,T.times)}):T.rowDonNone,note:B.note});
 if(s.age>=B.age[0]){
  const dw=donWhy348();
  opts.push({label:T.btnDonate,hint:dw?'':fill348(T.btnDonateHint,{M:donGap348()}),disabled:!!dw,why:dw,fn:()=>{donate348(false);try{save();}catch(e){}volMenu348();}});
  if(!dw)main.push(T.btnDonate);
  const auto=!!z?.don?.auto,gap=donGap348();
  opts.push({label:auto?fill348(T.btnAutoOff):fill348(T.btnAuto),hint:auto?'':fill348(T.autoHint,{M:gap}),fn:()=>{st348().don.auto=!auto;try{save();}catch(e){}volMenu348();}});
 }
 if(z?.reg)rows.push({label:T.rowReg,value:fill348(T.rowRegV,{D:since348(z.reg.t)})});
 else if(s.age>=C348.marrow.join[0]){
  const rw=s.age>C348.marrow.join[1]?fill348(T.whyRegAge,{A:C348.marrow.join[0],B:C348.marrow.join[1]}):'';
  opts.push({label:T.btnReg,hint:rw?'':T.regHint,disabled:!!rw,why:rw,fn:()=>{join348();try{save();}catch(e){}volMenu348();}});
 }
 opts.push({label:T.btnDone,fn:close348});
 foot.push(T.btnDone);
 if(c)return card348(T.title,'',rows,opts,main,foot,settings);
 // Выбор вида — обычным списком (в карточке десять видов ушли бы в «Подробнее»).
 const text=[T.intro,...rows.map(r=>{const v=String(r.value).charAt(0).toLowerCase()+String(r.value).slice(1),e=/[.!?…]$/.test(v)?'':'.';return r.label+': '+v+e+(r.note?' '+r.note:'');})].join('\n');
 show(T.title,text,opts);
}
window.volMenu348=volMenu348;
function setDraft348(k,h){draftFor348(k).h=h;startMenu348(k);}
function startMenu348(k){
 if(!s||s.dead||!K348[k])return;
 const T=T348,K=K348[k],d=draftFor348(k),why=why348(k,d.h),rows=[],opts=[],settings=[];
 rows.push({label:T.rowWhat,value:T.kinds[k].d});
 if(K.need==='dis'){const D=disNow348();if(D)rows.push({label:T.rowNow,value:fill348(T.disNow,{X:T.dis[D.k]||'',W:D.own?T.disWhere.own:T.disWhere.reg})});}
 rows.push({label:T.rowGives,value:gives348(k)});
 rows.push({label:T.rowCosts,value:fill348(T.costs,{H:d.h})});
 const acc=K.acc?accChance348(k):null;
 if(acc!=null)rows.push({label:T.rowAcc,value:fill348(T.rowAccV,{X:Math.round(acc*100)})});
 const main=acc!=null?fill348(T.btnApply,{X:Math.round(acc*100)}):fill348(T.btnStart,{H:d.h});
 opts.push({label:main,disabled:!!why,why,fn:()=>startGo348(k)});
 for(const h of C348.hours){
  const l=fill348(T.btnHours,{H:h}),over=h>maxH348()?fill348(T.whyHours,{H:maxH348()}):'';
  opts.push({label:l,hint:h===d.h?'выбрано':'',disabled:!!over,why:over,fn:()=>setDraft348(k,h)});settings.push(l);
 }
 opts.push({label:T.btnBack,fn:volMenu348});
 card348(fill348(T.startTitle,{K:kshort348(k)}),T.startSub,rows,opts,[main],[T.btnBack],settings);
}
window.startMenu348=startMenu348;
function startGo348(k){
 const d=draftFor348(k),h=d.h;if(why348(k,h))return;
 const T0=t348(),label=fill348(T348.weekLabel,{K:kshort348(k)});
 const go=()=>{
  if(why348(k,h))return;
  if(K348[k].acc&&!(accRoll348(k,T0)<accChance348(k))){reject348(k);try{save();}catch(e){}close348();return;}
  start348(k,h);try{save();}catch(e){}close348();
 };
 // Отказ предрешён (бросок известен) — окно «Неделя не сходится» не открывается.
 const blocked=()=>!!why348(k,h)||!!K348[k].acc&&!(accRoll348(k,T0)<accChance348(k));
 if(typeof gate276==='function'&&!gate276({label,hours:h,blocked,go}))return;
 go();
}
function reject348(k){
 const z=st348(),T=t348();
 z.rej[k]=T+C348.acc.retry;z.rej[k+'#']=tries348(k)+1;
 log348(fill348(T348.rec.noT,{S:kshort348(k)}),fill348(T348.rec.no,{W:kwhere348(k),D:since348(z.rej[k])}));
}
function start348(k,h){
 const z=st348(),T=t348(),D=K348[k].need==='dis'?disNow348():null;
 z.cur={k,h,t0:T,cc:s.country,city:city348(),mo:0,tm:0,cool:0,tired:null,until:D?D.until:null,dk:D?D.k:null};
 z.inv.it=null;
 draft348=null;
 log348(fill348(T348.rec.startT,{S:kshort348(k)}),fill348(T348.rec.start,{H:h,W:kwhere348(k)}));
}
function stop348(why){
 const z=z348(),c=z?.cur;if(!c)return;
 const T=t348();
 z.past=(z.past||[]).concat([{k:c.k,t0:c.t0,end:T,mo:fin348(c.mo)}]).slice(-20);
 z.cur=null;
 const R=T348.rec,W=kwhere348(c.k);
 const text=why==='move'?R.stopMove:why==='dis'?R.stopDis:why==='med'?R.stopMed:fin348(c.mo)>=2?fill348(R.stop,{M:span348(c.mo),W}):fill348(R.stopShort,{W});
 log348(fill348(R.stopT,{S:kshort348(c.k)}),text);
}
function setHours348(h){
 const c=cur348();if(!c||!(h>0)||h>maxH348())return;
 const go=()=>{const x=cur348();if(x)x.h=h;try{save();}catch(e){}volMenu348();};
 if(h>c.h&&typeof gate276==='function'&&!gate276({label:fill348(T348.weekLabel,{K:kshort348(c.k)})+' · '+h+' ч',hours:h-c.h,go}))return;
 go();
}

// ---------- донорство ----------
function donGap348(){const B=blood348();return B.gap[s?.gender==='f'?1:0];}
function donWhy348(T=t348()){
 if(!s)return '';
 const B=blood348(),z=z348();
 if(s.age<B.age[0]||s.age>B.age[1])return fill348(T348.whyDonAge,{A:B.age[0],B:B.age[1]});
 const hw=healthWhy348(T);if(hw)return hw;
 const aw=awayText348();if(aw)return fill348(T348.whyAway,{X:aw});
 const last=z?.don?.last;if(last!=null&&T<last+donGap348())return fill348(T348.whyDonGap,{D:since348(last+donGap348())});
 return '';
}
function donate348(auto){
 if(donWhy348())return false;
 const z=st348(),T=t348(),B=blood348();
 z.don.n=fin348(z.don.n)+1;z.don.last=T;
 s.clock.fatigue=clamp348(fin348(s.clock.fatigue)+C348.don.fatigue,0,100);
 s.mood=clamp348(fin348(s.mood)+C348.don.mood,0,100);
 const n=z.don.n,R=T348.rec;
 if(n===1)log348(R.donT,R.donFirst);
 else if(B.honor>0&&n===B.honor)log348(R.donT,fill348(R.donHonor,{N:n}));
 else if(!auto||n%C348.don.every===0)log348(R.donT,fill348(R.donN,{N:n}));
 return true;
}
function join348(){
 if(!s||s.age<C348.marrow.join[0]||s.age>C348.marrow.join[1])return;
 const z=st348();if(z.reg)return;
 z.reg={t:t348()};
 log348(T348.rec.regT,T348.rec.reg);
}
function marrowWhy348(){if(!s)return '';const hw=healthWhy348();if(hw)return hw;const aw=awayText348();return aw?fill348(T348.whyAway,{X:aw}):'';}
function marrowMenu348(){
 const z=z348(),b=z?.bm,T=T348;if(!b||b.st!=='open'||t348()>b.until)return;
 const why=marrowWhy348();
 show(T.marrowTitle,T.marrowText,[{label:T.marrowYes,hint:why?'':T.marrowYesHint,disabled:!!why,why,fn:()=>{marrowAnswer348(true);close348();}},{label:T.marrowNo,hint:T.marrowNoHint,fn:()=>{marrowAnswer348(false);close348();}}]);
}
function marrowAnswer348(yes){
 const z=z348(),b=z?.bm;if(!b||b.st!=='open'||yes&&marrowWhy348())return;
 b.st=yes?'yes':'no';
 if(yes){z.bmn=fin348(z.bmn)+1;s.clock.fatigue=clamp348(fin348(s.clock.fatigue)+C348.marrow.fatigue,0,100);s.mood=clamp348(fin348(s.mood)+C348.marrow.mood,0,100);}
 log348(T348.rec.marrowT,yes?T348.rec.marrowYes:T348.rec.marrowNo);
 try{save();}catch(e){}
}

// ---------- месяц ----------
function sick348(){try{return typeof sickNow92==='function'?sickNow92():'';}catch(e){return '';}}
// Нельзя сдавать кровь и костный мозг: живой план 281 (диагноз, лечение, облегчение, стабилизация), болезнь, здоровье,
// беременность и год после родов, стража. Только чтение.
function healthWhy348(T=t348()){
 const P=s.ill281?.plan;
 if(P&&['dx','treat','pal','chronic'].includes(P.st)||(s.ill281?.chronic||[]).length)return T348.whyDonHealth;
 if(s.illness||fin348(s.health,100)<C348.don.health)return T348.whyDonHealth;
 try{if(typeof carrying2581==='function'&&carrying2581())return T348.whyDonBaby;}catch(e){}
 const pg=z348()?.preg;if(pg!=null&&T<pg+C348.don.post)return fill348(T348.whyDonPost,{D:since348(pg+C348.don.post)});
 if(jail348())return T348.whyJail;
 return '';
}
function counted348(){
 if(!s||s.dead||s.illness||jail348()||sick348())return false;
 return at348().at==='home';
}
function addRun348(z,T){
 const R=z.runs,last=R[R.length-1];
 if(last&&last[1]===T-1)last[1]=T;else if(!last||last[1]<T)R.push([T,T]);
 if(R.length>40)R.splice(0,R.length-40);
}
// Месяцы волонтёрства в [from, to].
function runsIn348(z,from,to){let n=0;for(const [a,b] of z?.runs||[])n+=Math.max(0,Math.min(b,to)-Math.max(a,from)+1);return n;}
function langLearn348(){
 try{if(typeof local310!=='function'||!s.birthCountry||s.country===s.birthCountry)return false;const L=local310();return !(path16().native||[]).includes(L)&&level16(L)<C348.lang.cap;}catch(e){return false;}
}
function gains348(z,c){
 const K=K348[c.k],f=Math.min(1.5,c.h/4);
 // Навык 318 (прикладной), не больше skill.cap от волонтёрства на навык.
 const sk=K.lang&&langLearn348()?null:K.sk;
 if(sk&&typeof sync318==='function'&&typeof gain318==='function'){
  const have=fin348(z.sk[sk]),d=Math.min(C348.skill.g*f,C348.skill.cap-have);
  if(d>0){let f0=null;try{f0=prof290Data?.specs?.[sk]?.f||null;}catch(e){}sync318(null,o=>gain318(o,sk,'a',d,f0,true));z.sk[sk]=Math.round((have+d)*1000)/1000;}
 }
 // Педагогика 319 — целыми баллами.
 if(K.ped&&typeof sync318==='function'&&typeof ent318==='function'&&(typeof ped319On==='undefined'||ped319On)){
  let g=C348.ped.g*f;try{if(typeof slow319==='function'&&typeof ped319==='function')g=slow319(ped319(),g);}catch(e){}
  z.pedAcc=fin348(z.pedAcc)+g;const whole=Math.floor(z.pedAcc+1e-9);
  if(whole>=1){z.pedAcc=Math.round((z.pedAcc-whole)*1000)/1000;if(typeof mentoring194==='function')mentoring194();sync318(null,o=>{const e=ent318(o,'ped');e.a=Math.min(100-fin348(e.p),fin348(e.a)+whole);e.pa=Math.max(fin348(e.pa),e.a);e.t=t348();});}
 }
 // Язык 310: язык страны, если он вам не родной.
 if(K.lang&&langLearn348()&&typeof grow310==='function'){try{grow310(path16().languages,local310(),C348.lang.rate*f,C348.lang.cap);}catch(e){console.error(e);}}
}
// Запись не чаще раза в год на вид записи (состояние меняется всё равно).
function rec348(key,title,text){
 const z=z348(),T=t348();z.rt??={};
 if(T-fin348(z.rt[key],-999)<C348.tire.rec)return false;
 if(log348(title,text)){z.rt[key]=T;return true;}
 return false;
}
function tire348(c){
 const K=K348[c.k],need=C348.tire.months[K.heavy]||0;if(!need)return;
 const fat=fin348(s.clock?.fatigue);
 if(c.tired==null){
  const hard=fat>=C348.tire.fatigue||K.heavy>=2&&c.h>=C348.tire.hard;
  c.tm=hard?fin348(c.tm)+1:Math.max(0,fin348(c.tm)-C348.tire.down);
  if(c.tm>=need){c.tired=t348();c.cool=0;rec348('tr',fill348(T348.rec.tiredT,{S:kshort348(c.k)}),T348.rec.tired);}
 }else{
  // Отпускает только спокойный месяц: и усталость ниже coolFat, и нагрузка не тяжёлая.
  const calm=fat<C348.tire.coolFat&&!(K.heavy>=2&&c.h>=C348.tire.hard);
  c.cool=calm?fin348(c.cool)+1:0;
  if(c.cool>=C348.tire.cool){c.tired=null;c.tm=0;c.cool=0;rec348('rs',fill348(T348.rec.restT,{S:kshort348(c.k)}),T348.rec.rest);}
 }
}
function known348(){
 let n=0;
 for(const p of s.people||[]){
  if(!p||!p.alive||!['Друг','Знакомый','Знакомство'].includes(p.role)||p.country!==s.country)continue;
  try{if(typeof archived27527==='function'&&archived27527(p))continue;}catch(e){}
  n++;
 }
 return n;
}
function meet348(z,c,T){
 const K=K348[c.k];
 if(fin348(c.mo)<C348.meet.from||T-fin348(z.met,-999)<C348.meet.gap)return false;
 const p0=Math.min(.3,C348.meet.p*K.soc*Math.sqrt(c.h/4));
 if(!(h348('meet|'+T)<p0))return false;
 if(known348()>=C348.meet.few)return false;
 const [a0,a1]=C348.meet.age,teen=s.age<18;
 const age=teen?Math.max(14,Math.min(17,s.age+Math.round(-1+h348('age|'+T)*3))):Math.max(18,s.age+Math.round(a0+h348('age|'+T)*(a1-a0)));
 const p=calm348('person|'+T,()=>{
  const city=city348();
  const p=typeof socialPerson115==='function'?socialPerson115('Знакомство',age,s.country,city):person('Знакомство',age);
  s.people.push(p);
  try{enrichPerson(p);}catch(e){console.error(e);}
  p.role='Знакомство';p.country=s.country;p.city18=city;p.vol348={k:c.k,t:T};
  return p;
 });
 if(!p)return false;
 z.met=T;
 log348(fill348(T348.rec.meetT,{N:p.name},p),fill348(T348.rec.meet,{N:p.name,W:kwhere348(c.k)},p));
 return true;
}
function scene348(z,c,T){
 if(fin348(c.mo)<C348.scene.from||T-fin348(z.sc,-999)<C348.scene.gap)return;
 if(!(h348('sc|'+T)<C348.scene.p))return;
 if(typeof sketchOpen277==='function'&&!sketchOpen277())return;
 const L=T348.scenes[c.k]||[];if(!L.length)return;
 z.scs??={};let i=Math.floor(h348('sci|'+T)*L.length)%L.length;
 if(z.scs[c.k]===i)i=(i+1)%L.length;
 if(log348(fill348(T348.sceneT,{S:kshort348(c.k)}),L[i])){z.sc=T;z.scs[c.k]=i;}
}
function school348(z,c){
 const need=row348().sch;
 if(!(need>0)||s.age>=18||z.sch.done!=null)return;
 z.sch.h=Math.round((fin348(z.sch.h)+c.h*52/12)*10)/10;
 if(z.sch.h>=need){z.sch.done=t348();log348(T348.rec.schoolT,fill348(T348.rec.school,{X:need}));}
}
function marrowMonth348(z,T){
 if(!z.reg||s.age>C348.marrow.stay)return;
 if(z.bm&&z.bm.st==='open'){if(T>z.bm.until)z.bm.st='gone';return;}
 const yi=Math.floor(T/12);
 if(z.bmy===yi)return;
 z.bmy=yi;
 if(h348('bm|'+yi)<C348.marrow.p)z.bm={t:T,until:T+C348.marrow.months,st:'open'};
}
// Пункт «Ищут волонтёров»: бедствие — сразу (раз на бедствие), иначе редко, по доле страны и вашему положению.
function invite348(z,T){
 const it=z.inv.it;
 if(it&&(T>it.until||why348(it.k)))z.inv.it=null;
 if(z.cur||z.inv.it||s.age<C348.age)return;
 if(T-fin348(z.t0)<C348.inv.from)return;
 const D=disNow348(T);
 if(D&&s.age>=K348.dis.age&&z.inv.dis!==D.key&&!why348('dis')){
  z.inv.dis=D.key;z.inv.it={k:'dis',t:T,until:Math.min(D.until-1,T+C348.inv.months),why:'dis',dk:D.k};z.inv.last=T;return;
 }
 if(T-fin348(z.inv.last,-999)<C348.inv.gap)return;
 if(!counted348())return;
 const R=row348(),teen=s.age<18&&R.sch>0&&z.sch.done==null;
 const why=retired348()?'ret':teen?'teen':idle348()?'idle':'any';
 const mul={ret:C348.inv.ret,teen:C348.inv.teen,idle:C348.inv.idle,any:1}[why];
 let f=1;try{if(typeof freq277==='function')f=freq277('vol348');}catch(e){}
 const p=C348.inv.p*R.sh/C348.inv.ref*mul*f;
 if(!(h348('inv|'+T)<p))return;
 const ok=vol348Order.filter(k=>!K348[k].need&&!why348(k,Math.min(C348.h0,maxH348())));
 if(!ok.length)return;
 const k=ok[Math.floor(h348('invk|'+T)*ok.length)%ok.length];
 z.inv.it={k,t:T,until:T+C348.inv.months,why};z.inv.last=T;
}
function month348(){
 if(!on348())return;
 const z=st348(),T=t348();
 if(z.mt===T)return;
 z.mt=T;
 // Первый месяц (старое сохранение, новая жизнь) — только снимок; дело, начатое до первого хода, засчитывается.
 const first=z.init==null;
 if(first){z.init=T;z.cc=s.country;}
 else if(z.cc!==s.country){z.cc=s.country;z.ccT=T;}
 try{if(typeof carrying2581==='function'&&carrying2581())z.preg=T;}catch(e){}
 if(first&&!z.cur)return;
 const c=z.cur;
 if(c){
  if(c.cc!==s.country||c.city!==city348())stop348('move');
  else if(c.until!=null&&T>=c.until)stop348('dis');
  else if(K348[c.k]?.need==='med'&&!medOk348())stop348('med');
  else if(counted348()){
   c.mo=fin348(c.mo)+1;z.mo=fin348(z.mo)+1;addRun348(z,T);
   try{gains348(z,c);}catch(e){console.error(e);}
   tire348(c);
   school348(z,c);
   meet348(z,c,T);
   scene348(z,c,T);
  }
 }
 if(first)return;
 if(z.don.auto&&!donWhy348(T))donate348(true);
 marrowMonth348(z,T);
 invite348(z,T);
}
if(B348.autonomousMonth)autonomousMonth=function(...args){
 const out=B348.autonomousMonth.apply(this,args);
 try{month348();}catch(e){window.__err348=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- смысл 281.1 ----------
// Прибавка к meaning2811 — только чтение: волонтёрство идёт и прошлый месяц засчитан.
function meaning348(){
 const z=z348(),c=z?.cur;if(!c||!on348()||!(s.age>=16)||fin348(c.mo)<C348.meaning.from)return 0;
 const last=z.runs?.[z.runs.length-1];if(!last||last[1]<t348()-1)return 0;
 if(c.tired!=null)return C348.meaning.tired;
 const M=C348.meaning;
 let v=M.on+(retired348()?M.ret:0)+(idle348()?M.idle:0)+(K348[c.k]?.heavy?M.heavy:0);
 return Math.min(M.max,v);
}
if(B348.meaning2811)meaning2811=function(...a){
 const v=B348.meaning2811.apply(this,a);
 try{
  const d=meaning348();if(!d)return v;
  const M=typeof habits2811Cfg==='object'?habits2811Cfg.meaning:{min:-10,max:6};
  return Math.max(M.min,Math.min(M.max,v+d));
 }catch(e){console.error(e);return v;}
};

// ---------- неделя 276 ----------
function hours348(){
 const c=cur348();if(!c||!on348())return 0;
 if(jail348())return 0;
 return at348().at==='home'?fin348(c.h):0; // в поездке, на программе, на службе, в больнице — смен нет
}
if(B348.schedule23)schedule23=function(...args){
 const q=B348.schedule23.apply(this,args);
 try{const h=hours348();if(q&&h>0){q.vol348=h;q.total=fin348(q.total)+h;}}catch(e){console.error(e);}
 return q;
};
if(B348.week276){
 const b=week276;
 week276=function(...args){
  const L=b.apply(this,args);
  try{
   const h=hours348(),c=cur348();
   if(h>0&&c&&L&&Array.isArray(L.lines)){
    const i=L.lines.findIndex(l=>l.key==='other');
    if(i>=0){const o=L.lines[i];o.hours-=h;if(Math.abs(o.hours)<.05)L.lines.splice(i,1);}
    let at=L.lines.findIndex(l=>l.key==='practice343');if(at<0)at=L.lines.findIndex(l=>l.key==='resp27524');if(at<0)at=L.lines.findIndex(l=>l.key==='duties');if(at<0)at=L.lines.findIndex(l=>l.key==='work');
    L.lines.splice(at+1,0,{key:'vol348',label:fill348(T348.weekLabel,{K:kshort348(c.k)}),hours:h,kind:'commitment',lighten:T348.weekLighten,area:'plans',always:true});
   }
  }catch(e){console.error(e);}
  return L;
 };
 for(const k of Object.keys(b))try{week276[k]=b[k];}catch(e){}
}
if(B348.lightenOptions276)lightenOptions276=function(L,back,...rest){
 const out=B348.lightenOptions276.call(this,L,back,...rest);
 try{
  const c=cur348(),line=c&&(L?.lines||[]).find(l=>l.key==='vol348');
  if(line&&Array.isArray(out)){
   const add=[];
   for(const h of C348.hours.filter(h=>h<c.h).slice(-1))add.push({label:fill348(T348.lightLabel,{H:h}),hint:fill348(T348.lightHint,{X:c.h-h}),
    fn:()=>{const y=cur348();if(y)y.h=h;try{save();}catch(e){}if(typeof back==='function')back();}});
   add.push({label:fill348(T348.lightStop),hint:fill348(T348.lightHint,{X:c.h}),fn:()=>{stop348('stop');try{save();}catch(e){}if(typeof back==='function')back();}});
   out.push(...add);
  }
 }catch(e){console.error(e);}
 return out;
};
if(B348.items27576)items27576=function(...a){
 const out=B348.items27576.apply(this,a);
 try{
  const c=cur348();
  if(c&&Array.isArray(out)&&on348()){
   const h=hours348(),parts=[h>=.05&&typeof commit27576T!=='undefined'?commit27576T.hours.replace('{H}',String(Math.round(h))):''].filter(Boolean);
   const it={key:'vol348',label:fill348(T348.weekLabel,{K:kshort348(c.k)}),hours:h,inc:0,out:0,gives:T348.commitGives,lost:[T348.commitLost],
    exit:{label:T348.commitExit,fn:()=>{stop348('stop');try{save();}catch(e){}close348();}},parts};
   it.hint=[...parts,'выход: '+T348.commitExit.toLowerCase()].join(' · ');
   out.push(it);
  }
 }catch(e){console.error(e);}
 return out;
};

// ---------- резюме 299/337 ----------
// Доля, на которую перерыв в резюме читают мягче: в перерыве от cv.min месяцев волонтёрства, и оно идёт или кончилось
// не раньше cv.keep месяцев назад. Только чтение.
function cvK348(cc){
 const z=z348();if(!z||!on348()||!z.runs?.length)return 0;
 const T=t348();
 let from=null;
 try{if(typeof eff337==='function'){const E=eff337(cc);if(E&&E.m>0&&Number.isFinite(E.from))from=E.from;}}catch(e){}
 if(from==null){let m=0;try{m=typeof gapMonths299==='function'?gapMonths299():0;}catch(e){m=0;}if(!(m>0))return 0;from=T-m;}
 if(runsIn348(z,from,T)<C348.cv.min)return 0;
 const last=z.runs[z.runs.length-1];
 if(!z.cur&&last[1]<T-C348.cv.keep)return 0;
 return fin348(row348(cc&&vol348Country[cc]?cc:s.country).cv);
}
let cv348=null;
if(B348.ctx299)ctx299=function(v,...a){
 const ctx=B348.ctx299.call(this,v,...a);
 cv348=null;
 try{
  const G=typeof jobs299Cfg==='object'?jobs299Cfg.gap:null,k=cvK348(v?.country);
  if(G&&k>0&&ctx&&ctx.gap>G.free){ctx.gap=G.free+(ctx.gap-G.free)*(1-k);ctx.vol348=k;cv348=k;}
 }catch(e){console.error(e);}
 return ctx;
};
if(B348.vacOdds299)vacOdds299=function(...a){
 cv348=null;
 const o=B348.vacOdds299.apply(this,a);
 try{if(o&&cv348)o.vol348=cv348;}catch(e){}
 return o;
};
if(B348.oddsWhy299)oddsWhy299=function(o,...a){
 const out=B348.oddsWhy299.call(this,o,...a);
 try{if(Array.isArray(out)&&o?.vol348)out.push(T348.oddsWord);}catch(e){}
 return out;
};

// ---------- школьные часы → поступление 320 ----------
if(B348.admGrade320)admGrade320=function(p,...a){
 const r=B348.admGrade320.call(this,p,...a);
 try{
  if(r&&schoolBonus348(p))return {...r,g:Math.min(100,fin348(r.g)+C348.school.adm),vol348:C348.school.adm};
 }catch(e){console.error(e);}
 return r;
};
// Школьные часы набраны — только первая ступень и только там, где школа их просит (us, ca).
function schoolBonus348(p){
 if(!p||['master','phd'].includes(p.level)||!on348()||z348()?.sch?.done==null)return false;
 return fin348(vol348Country[p.country||s.country]?.sch)>0;
}
// В окне поступления — строка «почему» (как выпускные 320).
if(typeof admission16==='function'){
 const b=admission16;
 admission16=function(p,...rest){
  const r=b.call(this,p,...rest);
  try{if(r&&typeof r==='object'&&schoolBonus348(p))r.factors=String(r.factors||'')+fill348(T348.admSchool,{X:C348.school.adm});}catch(e){}
  return r;
 };
}

// ---------- пункты «Ожидают ответа» ----------
function items348(){
 const z=z348(),T=t348(),out=[];
 if(!z||!on348())return out;
 const it=z.inv?.it;
 if(it&&T<=it.until&&!z.cur&&!why348(it.k,Math.min(C348.h0,maxH348()))){
  const title=it.k==='dis'?fill348(T348.itemDis,{X:T348.dis[it.dk]||''}):fill348(T348.item,{K:kshort348(it.k)});
  const note=it.k==='dis'?T348.kinds.dis.d:fill348(T348.itemWhy[it.why]||T348.itemWhy.any);
  out.push({ref:{kind:'vol348',id:'vol:'+it.t},q:{status:'offered'},title,note,expires:it.until});
 }
 const b=z.bm;
 if(b&&b.st==='open'&&T<=b.until)out.push({ref:{kind:'marrow348',id:'bm:'+b.t},q:{status:'offered'},title:T348.marrowItem,note:T348.marrowNote,expires:b.until});
 return out;
}
const kinds348=['vol348','marrow348'];
if(B348.decisionItems24)decisionItems24=function(...a){
 const list=B348.decisionItems24.apply(this,a);
 try{const add=items348();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B348.decisionRecord24)decisionRecord24=function(ref,...a){return kinds348.includes(ref?.kind)?{status:'offered'}:B348.decisionRecord24.call(this,ref,...a);};
if(B348.decisionActive24)decisionActive24=function(ref,...a){return kinds348.includes(ref?.kind)?items348().some(i=>i.ref.id===ref.id):B348.decisionActive24.call(this,ref,...a);};
if(B348.openDecision24)openDecision24=function(kind,id,...a){
 if(kind==='vol348'){const it=z348()?.inv?.it;return it?startMenu348(it.k):volMenu348();}
 if(kind==='marrow348')return marrowMenu348();
 return B348.openDecision24.call(this,kind,id,...a);
};
if(B348.dismissKind59)dismissKind59=function(ref,...a){return kinds348.includes(ref?.kind)?(decisionActive24(ref)?'snooze':null):B348.dismissKind59.call(this,ref,...a);};
if(B348.topic270)topic270=function(ref,q,...a){return kinds348.includes(ref?.kind)?ref.kind:B348.topic270.call(this,ref,q,...a);};

// ---------- «Найти действие», «Хобби и общение», продолжение, финал ----------
if(B348.actionCatalog24)actionCatalog24=function(...a){
 const list=B348.actionCatalog24.apply(this,a);
 try{if(on348()&&s.age>=C348.age)list.push({id:'vol348',group:'Досуг',label:T348.find,keywords:T348.findKw,reason:'',fn:volMenu348});}catch(e){console.error(e);}
 return list;
};
if(B348.hobbyMenu)hobbyMenu=function(...a){
 const sh=show;
 show=function(title,text,opts,...rest){
  try{
   if(title==='Хобби и общение'&&Array.isArray(opts)&&on348()&&s.age>=C348.age&&!opts.some(o=>o?.label===T348.hobbyBtn))
    opts=[...opts,{label:T348.hobbyBtn,hint:T348.hobbyHint,fn:volMenu348}];
  }catch(e){}
  return sh.call(this,title,text,opts,...rest);
 };
 try{return B348.hobbyMenu.apply(this,a);}finally{show=sh;}
};
if(B348.transformLife274)transformLife274=function(F,O,...rest){
 const out=B348.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.vol348;}catch(e){console.error(e);}
 return out;
};
if(B348.facts309)facts309=function(L,...a){
 const out=B348.facts309.call(this,L,...a);
 try{
  const H=L?.H,V=H?.vol348;if(!V||L.child||!Array.isArray(out))return out;
  const mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  const F=T348.facts,yrs=Math.floor(fin348(V.mo)/12);
  if(yrs>=1)out.push(mk('vol348',yrs,fill348(F.years,{N:pl348(yrs,T348.years)}),.8+Math.min(1.4,yrs/6)));
  const n=fin348(V.don?.n);
  if(n>=5)out.push(mk('blood348',n,fill348(F.blood,{N:pl348(n,T348.times)}),.7+Math.min(1.3,n/30)));
  if(fin348(V.bmn)>0)out.push(mk('marrow348',1,F.marrow,2.2));
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
