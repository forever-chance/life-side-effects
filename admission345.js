'use strict';
/* 345 «Поступление и приёмный сезон» (данные и тексты — admission345-data.js).
   Только заявки, поданные с 345 (a.v345 {T, a0, t0, cc, lv, cond?, wl?, end?}); прежние держат прежние условия
   (предложение 18 мес., принятое без срока). Ничего нового в programs16 и id программ нет — откат видит обычную заявку.
   • Сезон: учёба начинается в месяцы приёма страны (adm345Country.i — вуз, .v — колледж; PhD и дополнительное — без сезона).
     T — тик ближайшего начала не раньше заявки + lead. Ответить на предложение — до min(T, решение + reply),
     принятое место держат до T + grace (без сезона — accept + anyGrace), раньше T − 1 начать нельзя, потом место пропадает.
   • Принять другое место — прежнее принятое освобождается (status 'declined'), а не возвращается в «предложено».
   • Лист ожидания: «почти прошли» (бросок выше шанса меньше чем на wlBand × wl страны) — status 'waitlist',
     шанс места на карточке = исход (h2752), ответ в месяце wl.at.
   • Условное зачисление: язык на ступень ниже (если до начала ≥ condLang мес.) или диплом, который выйдет до начала
     (идёт бакалавриат / профильная магистратура) — заявку можно подать; к началу проверяет прежний admission16.
   • Стипендии: scholarship16 — «за успехи» и «по нужде» одной заявкой (шанс = 1 − (1 − M)(1 − N)), бросок — h2752 при подаче.
     За успехи — покрытие 100% / 50%, продление раз в год при оценках от keep (тот же тик видит прогноз через tuition16);
     по нужде — учёба бесплатна и пособие на жизнь (прежняя строка «Стипендия»).
   • Заочно при начале учёбы — настройка в окне предложения (draft345, в сохранение не пишется) → прежний partTime276.
   • Учёба одним числом часов: studyHours276 (карточка, окно недели) = schedule23 (12 / 32 / 38, заочно — половина).
   • Колледж: национальное название (Ausbildung, MBO, community college …) — строкой в карточке программы.
   Под navigator.webdriver без window.__adm345On всё выключено. Случайные числа игры не тратятся, отрисовка не пишет. */

const B345={apply16,acceptStudy16,studyStart16,admission16,scholarship16,scholarshipApply16,finishTask,autonomousMonth,
 tuition16,decisionItems24,programDetails16,
 programBuild273:typeof programBuild273==='function'?programBuild273:null,
 offerBuild2733:typeof offerBuild2733==='function'?offerBuild2733:null,
 offerOpts2733:typeof offerOpts2733==='function'?offerOpts2733:null,
 startWhy2733:typeof startWhy2733==='function'?startWhy2733:null,
 studyHours276:typeof studyHours276==='function'?studyHours276:null,
 requestCard58:typeof requestCard58==='function'?requestCard58:null};
const ctx345={cond:0,part:0};
const draft345={sid:null,part:{}};
// Черновик «заочно» — только для открытой жизни (id заявок серийные: в другой жизни те же).
function dpart345(){const sid=String(s?.saveId||'')+'|'+String(s?.birthYear??'')+'|'+String(s?.name||'');if(draft345.sid!==sid){draft345.sid=sid;draft345.part={};}return draft345.part;}

function wd345(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on345(){try{return !wd345()||!!window.__adm345On;}catch(e){return false;}}
function h345(k){return typeof h2752==='function'?h2752('345|'+k):.5;}
function calm345(key,fn){
 const keep=Math.random;let a=(Math.floor(h345('calm|'+key)*4294967296)^0x345)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function fill345(t,o){return String(t||'').replace(/\{([^}]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function C345(cc){return adm345Country[cc]||{i:[8],v:[8],wl:1,cd:0,part:1,sm:1,sn:1};}
function pc345(p){return Math.round(p*100)+'%';}

// ---------- календарь ----------
function cal345(t){
 if(typeof cal278==='function')return cal278(t);
 const n=s.year*12+s.clock.month+t-s.clock.ticks;return {year:Math.floor(n/12),month:((n%12)+12)%12};
}
function abs345(t){const d=cal345(t);return d.year*12+d.month;}
function md345(t,forms){const d=cal345(t),m=typeof months!=='undefined'?months[d.month]:'';return ((forms&&forms[m])||String(m).toLowerCase())+' '+d.year;}
function when345(t){return 'в '+md345(t,typeof monthIn273!=='undefined'?monthIn273:null);}
function until345(t){return 'до конца '+md345(t,typeof monthOf273!=='undefined'?monthOf273:null);}
function since345(t){return 'с '+md345(t,typeof monthOf273!=='undefined'?monthOf273:null);}
function seasonal345(lv){return lv!=='phd'&&lv!=='certificate';}
function intakes345(cc,lv){const C=C345(cc);return !seasonal345(lv)?null:(lv==='vocational'?C.v:C.i)||[8];}
// Ближайший тик начала учёбы не раньше тика from; absFrom — его абсолютный месяц.
function nextT345(cc,lv,from,absFrom){
 const L=intakes345(cc,lv);if(!L)return null;
 for(let d=0;d<24;d++)if(L.includes(((absFrom+d)%12+12)%12))return from+d;
 return from;
}
// Запас до начала: ответ комиссии и сборы (lead) + учебная виза (только с 18 лет) + переезд.
function needs345(p){
 const visa=!permission16(p.country,'study'),move=s.country!==p.country||residenceCity()!==p.city;
 let to18=0;if(visa&&s.age<18){let m=(((s.birthMonth??0)-s.clock.month)%12+12)%12;if(!m)m=12;to18=m+(17-s.age)*12;}
 return {visa,move,to18};
}
function leadFor345(p){
 const g=adm345Cfg,n=needs345(p);
 const ready=n.visa?Math.max(g.lead-1+g.visa,n.to18+g.visa):g.lead-1;
 return Math.max(g.lead,ready+(n.move?g.move:0)+1);
}
function tFor345(p,now=s.clock.ticks){const L=leadFor345(p);return nextT345(p.country,p.level,now+L,abs345(now)+L);}
// Абсолютный месяц тика по якорю заявки (в ходе месяца календарь экрана ещё прежний).
function absA345(a,t){return a.v345.a0+(t-a.v345.t0);}
function monthsText345(cc,lv){
 const L=intakes345(cc,lv);if(!L)return '';
 const f=typeof monthIn273!=='undefined'?monthIn273:{};
 return 'в '+L.map(m=>f[months[m]]||String(months[m]).toLowerCase()).join(' и в ');
}

// ---------- условное зачисление ----------
function condText345(c){
 return c.map(x=>x.k==='lang'?fill345(adm345T.condLang,{'язык':String(lang16[x.l]||x.l).toLowerCase()/* 275.97 */,'уровень':cefr16[x.need]||''}):fill345(adm345T.condDip,{'ступень':String(levels16[x.lv]||x.lv).toLowerCase()})).join(', ');
}
function condOf345(p,why){
 if(!C345(p.country).cd&&!why.every(w=>w==='Нужен диплом бакалавра'||w==='Нужна профильная магистратура'))return null;
 const x=path16(),now=s.clock.ticks,T=tFor345(p,now),end=(T??now+adm345Cfg.lead)+adm345Cfg.grace,out=[];
 const st=x.study,sp=st&&st.status!=='paused'&&prog16(st.program);
 const left=sp?Math.max(0,(sp.months-(st.progress||0))/(st.partTime276?.5:1)):Infinity;
 for(const w of why){
  if(lang16[p.language]&&w===lang16[p.language]+' '+cefr16[p.minLanguage]){
   if(!C345(p.country).cd||level16(p.language)!==p.minLanguage-1||(T??now)-now<adm345Cfg.condLang)return null;
   out.push({k:'lang',l:p.language,need:p.minLanguage});continue;
  }
  if(w==='Нужен диплом бакалавра'&&sp&&sp.level==='bachelor'&&now+left<=end&&dipOk345(p,sp)){out.push({k:'dip',lv:'bachelor',f:sp.field});continue;}
  if(w==='Нужна профильная магистратура'&&sp&&sp.level==='master'&&sp.field===p.field&&now+left<=end&&dipOk345(p,sp)){out.push({k:'dip',lv:'master',f:p.field});continue;}
  return null;
 }
 return out.length?out:null;
}
// Диплом идущей программы открыл бы эту: пробуем admission16 с таким дипломом (направление, профиль 46, сертификат).
function dipOk345(p,sp){
 const x=path16(),d={id:'try345',field:sp.field,level:sp.level,program:sp.id,program46:sp.id,title:'',university:'',year:s.year};
 x.diplomas.push(d);
 try{const w=B345.admission16(p).why.filter(q=>!(lang16[p.language]&&q===lang16[p.language]+' '+cefr16[p.minLanguage]));return !w.length;}catch(e){return false;}
 finally{const i=x.diplomas.indexOf(d);if(i>=0)x.diplomas.splice(i,1);}
}
function condMet345(c){
 const x=path16();
 return c.filter(q=>q.k==='lang'?level16(q.l)<q.need:!x.diplomas.some(d=>(!q.f||d.field===q.f)&&({bachelor:2,master:3}[d.level]||0)>=({bachelor:2,master:3}[q.lv]||0)));
}
admission16=function(p,...r){
 const out=B345.admission16.call(this,p,...r);
 if(!on345()||!ctx345.cond||!out?.why?.length||!p)return out;
 let c=null;try{c=condOf345(p,out.why);}catch(e){console.error(e);}
 return c?{...out,why:[],cond345:c}:out;
};

// ---------- сроки заявки ----------
function deadline345(a,now){const T=a.v345.T;return T==null?now+adm345Cfg.reply:Math.max(now+1,Math.min(T,now+adm345Cfg.reply));}
// Когда можно начать и до какого месяца — по заявке; '' — можно.
function wait345(a){
 const v=a?.v345;if(!v||a.status!=='accepted'||v.T==null)return '';
 return s.clock.ticks<v.T-1?fill345(adm345T.waitStart,{'когда':when345(v.T)}):'';
}
function startTxt345(a){const v=a.v345;return v.T==null?adm345T.startAny:fill345(adm345T.start,{'когда':when345(v.T)});}
function uniName345(a){const p=prog16(a.program);return p?uni16(p).name:'';}
function fresh345(top){return s.log&&s.log[0]&&s.log[0]!==top?s.log[0]:null;}

apply16=function(id,...r){
 if(!on345())return B345.apply16.call(this,id,...r);
 const x=path16(),n=x.applications.length,top=s.log?.[0],t0=s.clock.ticks,p=prog16(id);
 let out;ctx345.cond++;
 try{out=calm345('apply|'+id+'|'+t0+'|'+n,()=>B345.apply16.call(this,id,...r));}finally{ctx345.cond--;}
 try{
  const a=x.applications.length>n?x.applications[x.applications.length-1]:null;
  if(a&&p&&a.program===id&&a.status==='submitted'&&!a.v345){
   const L=leadFor345(p),T=nextT345(p.country,p.level,t0+L,abs345(t0)+L);
   a.v345={v:345,T,a0:abs345(t0),t0,cc:p.country,lv:p.level};
   let c=null;try{const why=B345.admission16(p).why;if(why.length)c=condOf345(p,why);}catch(e){}
   if(c)a.v345.cond=c;
   const f=fresh345(top);
   if(f&&f.title==='Документы отправлены')f.text=String(f.text||'')+fill345(adm345T.sent,{'когда':T==null?'в любой месяц после ответа':when345(T)})+(c?fill345(adm345T.condSent,{'что':condText345(c)}):'');
  }
 }catch(e){console.error(e);}
 return out;
};

function after345(a,top){
 const v=a.v345,now=s.clock.ticks,p=prog16(a.program),f=fresh345(top),U=uniName345(a),F=p?fields16[p.field].name:'';
 // Ответ пришёл, когда начать уже не успеть, — следующий набор.
 if(v.T!=null&&now>=v.T+adm345Cfg.grace)v.T=nextT345(v.cc,v.lv,now+1,absA345(a,now+1));
 if(a.status==='offered'){
  a.expires=deadline345(a,now);
  if(f&&f.title==='Предложение о зачислении')f.text=fill345(adm345T.offer,{U,F,'до':until345(a.expires),'когда':v.T==null?'в любой месяц, когда начнёте':when345(v.T)})+(v.cond?fill345(adm345T.offerCond,{'что':condText345(v.cond)}):'');
  return;
 }
 if(a.status!=='rejected')return;
 const C=C345(v.cc),band=adm345Cfg.wlBand*(C.wl||0),gap=a.roll-a.probability;
 if(!(band>0)||!(gap>=0&&gap<band))return;
 const pr=Math.round((adm345Cfg.wlBase+(adm345Cfg.wlTop-adm345Cfg.wlBase)*(1-gap/band))*100)/100;
 const at=v.T==null?now+adm345Cfg.wlAt:Math.max(now+1,Math.min(now+adm345Cfg.wlAt,v.T-1));
 a.status='waitlist';v.wl={pr,at,ok:h345('wl|'+a.id+'|'+a.submitted)<pr,t:now};
 if(f&&f.title==='Отказ в поступлении'){f.title=fill345(adm345T.wlTitle,{U});f.text=fill345(adm345T.wlText,{F,N:pc345(pr),'до':until345(at)});}
}

// Нужда — по нынешним деньгам: кто на обеспечении родителей (до 18, живёт у них, до 25 без работы) — по их доходу и деньгам,
// иначе — по своему заработку и сбережениям. Ступени — как достаток семьи scholarship16 (low / mid / high).
function needBg345(){
 const g=adm345Cfg,N=g.need,loc=(v,cc)=>typeof localAmount16==='function'?localAmount16(v,cc):v,cost=loc(countries[s.country].cost,s.country)||1;
 const par=typeof parents17==='function'?parents17():[];
 const dep=par.length&&(s.age<18||s.housing?.mode==='parents'||(s.age<N.depAge&&!s.job));
 let r,cash;
 if(dep){
  r=par.reduce((n,p)=>{const cc=p.country||s.country;return n+loc((countries[cc]?.wage||0)*(p.finance17?.incomeRatio??.65),cc);},0)/(cost*N.family);
  cash=par.reduce((n,p)=>n+(typeof parentAvailable17==='function'?parentAvailable17(p):0),0)/(cost*N.family);
 }else{r=(s.job&&typeof permission16==='function'&&permission16(s.country,'work')?(s.job.salary||0):0)/cost;cash=Math.max(0,s.cash||0)/cost;}
 let k=r<N.low?2:r<N.mid?1:0;if(cash>=N.cash)k=Math.max(0,k-1);
 return [0,g.bg.mid,g.bg.low][k];
}
// Стипендия: два вида, одна заявка.
function scParts345(p){
 const g=adm345Cfg,C=C345(p.country),bg=g.bg[s.background]||0,nb=needBg345(),base=B345.scholarship16(p);
 const merit=Math.min(g.meritMax,Math.max(g.meritMin,(base-bg)*(C.sm??1)));
 const need=Math.min(g.needMax,Math.max(0,(g.needBase+nb*g.needK)*(C.sn??1)));
 return {merit,need,all:Math.min(g.combMax,Math.max(g.combMin,1-(1-merit)*(1-need)))};
}
scholarship16=function(p,...r){
 if(!on345()||!p)return B345.scholarship16.call(this,p,...r);
 try{return scParts345(p).all;}catch(e){return B345.scholarship16.call(this,p,...r);}
};
scholarshipApply16=function(id,...r){
 if(!on345())return B345.scholarshipApply16.call(this,id,...r);
 const a=path16().applications.find(q=>q.id===id),had=!!a?.scholarship;
 const out=calm345('sc|'+id+'|'+s.clock.ticks,()=>B345.scholarshipApply16.call(this,id,...r));
 try{
  const sc=a?.scholarship,p=a&&prog16(a.program);
  if(!had&&sc&&sc.status==='submitted'&&p){
   const q=scParts345(p);sc.v345=1;sc.pm=q.merit;sc.pn=q.need;sc.probability=q.all;
   sc.roll=h345('scroll|'+id+'|'+s.clock.ticks);
  }
 }catch(e){console.error(e);}
 return out;
};
function scPre345(a){
 const sc=a?.scholarship;if(!sc?.v345||sc.status!=='submitted')return;
 const merit=sc.roll<sc.pm,h=h345('cover|'+a.id);
 sc.kind345=merit?'merit':'need';
 sc.coverageRoll=merit?.12+h*.88:h*.12;
}
function scAfter345(a,top){
 const sc=a?.scholarship;if(!sc?.v345)return;
 if(sc.status!=='awarded'){delete sc.kind345;return;}
 const t=path16().study;
 if(sc.kind345==='merit'&&t&&t.application===a.id&&!Number.isFinite(sc.rev345))sc.rev345=s.clock.ticks+12;
 const f=fresh345(top);
 if(f&&f.title==='Стипендия назначена'){
  const cover=sc.coverage>=1?adm345T.coverFull:adm345T.coverHalf;
  f.text=sc.kind345==='merit'?fill345(adm345T.awardMerit,{cover,K:adm345Cfg.keep}):fill345(adm345T.awardNeed,{cover});
 }
}
// Стипендия за успехи на тике расчёта: в месяц продления при оценках ниже порога её уже нет — так считает и прогноз.
function lost345(a){
 const sc=a?.scholarship;if(!sc?.v345||sc.kind345!=='merit'||sc.status!=='awarded'||!Number.isFinite(sc.rev345))return false;
 const t=path16().study;return !!t&&t.application===a.id&&t.status!=='paused'&&s.clock.ticks>=sc.rev345&&(t.grades??60)<adm345Cfg.keep;
}
tuition16=function(p,a,...r){
 if(on345()&&a&&lost345(a)){const sc=a.scholarship,st=sc.status;sc.status='lost';try{return B345.tuition16.call(this,p,a,...r);}finally{sc.status=st;}}
 return B345.tuition16.call(this,p,a,...r);
};

finishTask=function(t,...r){
 if(!on345()||!t||!['pathAdmission','pathScholarship'].includes(t.kind))return B345.finishTask.call(this,t,...r);
 const x=path16(),a=x.applications.find(q=>q.id===t.application),st0=a?.status,sc0=a?.scholarship?.status,top=s.log?.[0];
 if(t.kind==='pathScholarship')try{scPre345(a);}catch(e){console.error(e);}
 const out=B345.finishTask.call(this,t,...r);
 try{
  if(t.kind==='pathAdmission'&&a?.v345&&st0==='submitted'&&a.status!==st0)after345(a,top);
  if(t.kind==='pathScholarship'&&a?.scholarship&&sc0==='submitted'&&a.scholarship.status!=='submitted')scAfter345(a,top);
 }catch(e){console.error(e);}
 return out;
};

acceptStudy16=function(id,...r){
 if(!on345())return B345.acceptStudy16.call(this,id,...r);
 const x=path16(),before=x.applications.filter(q=>q.status==='accepted'&&q.id!==id),top=s.log?.[0];
 const out=B345.acceptStudy16.call(this,id,...r);
 try{
  const a=x.applications.find(q=>q.id===id);
  if(a&&a.status==='accepted'){
   if(a.v345){const v=a.v345;v.end=v.T!=null?v.T+adm345Cfg.grace:s.clock.ticks+adm345Cfg.anyGrace;a.expires=v.end;}
   const freed=[];
   for(const q of before)if(q.status==='offered'&&q.v345&&a.v345){q.status='declined';q.decidedAt24=s.clock.ticks;freed.push(uniName345(q));}
   const f=fresh345(top);
   if(f&&f.title==='Предложение принято'){
    if(a.v345)f.text=uniName345(a)+'. '+String(startTxt345(a)).replace(/^./,c=>c.toUpperCase())+(a.v345.T!=null?', начать — '+until345(a.v345.end):'')+'.';
    for(const U of freed)f.text+=fill345(adm345T.freed,{U});
   }
  }
 }catch(e){console.error(e);}
 return out;
};

// Заочно — только гражданину (и свободное передвижение) или по разрешению не на учёбу с правом работы.
function workRight345(cc){
 if(typeof citizenRight31==='function'?citizenRight31(cc):[...(s.citizenships||[]),s.citizenship].includes(cc))return true;
 const st=p=>typeof studyPermit31==='function'?studyPermit31(p):p.basis==='study';
 return path16().permits.some(p=>p.country===cc&&p.work&&!st(p)&&(p.expires===null||p.expires>s.clock.ticks));
}
function partOk345(a){
 const p=a&&prog16(a.program);if(!p)return adm345T.partLevel;
 if(!['vocational','bachelor','master'].includes(p.level)||!C345(p.country).part)return adm345T.partLevel;
 if(!workRight345(p.country))return adm345T.partWhy;
 return '';
}
studyStart16=function(id,...r){
 if(!on345())return B345.studyStart16.call(this,id,...r);
 const x=path16(),a=x.applications.find(q=>q.id===id);
 const w=wait345(a);if(w){toast(w);return false;}
 const part=!!dpart345()[id]&&!partOk345(a),top=s.log?.[0];
 if(part)ctx345.part++;
 let out;try{out=B345.studyStart16.call(this,id,...r);}finally{if(part)ctx345.part--;}
 try{
  const t=x.study;
  if(t&&t.application===id&&a?.status==='enrolled'&&!Number.isFinite(t.start345)){
   t.start345=s.clock.ticks;
   if(part){t.partTime276=true;const f=fresh345(top);if(f&&f.title==='Учёба началась')f.text=String(f.text||'')+adm345T.startedPart;}
   delete dpart345()[id];
   const sc=a.scholarship;if(sc?.v345&&sc.kind345==='merit'&&sc.status==='awarded'&&!Number.isFinite(sc.rev345))sc.rev345=s.clock.ticks+12;
  }
 }catch(e){console.error(e);}
 return out;
};

// Учёба одним числом часов: то же, что неделя (schedule23), заочно — половина.
if(B345.studyHours276)studyHours276=function(p,part=false,...r){
 if(!on345())return B345.studyHours276.call(this,p,part,...r);
 if(!p)return 0;
 const h=p.level==='certificate'?12:p.level==='phd'?38:32;
 return part||ctx345.part>0?h/2:h;
};

// ---------- месяц ----------
// Идёт ли что-то, чтобы начать: заявка на учебную визу по этому месту, переезд в его город, или виза ждёт 18 лет.
function going345(a,p){
 const x=path16(),n=needs345(p);
 if(x.permitApplications.some(q=>q.kind==='study'&&q.source===a.id&&['submitted','approved'].includes(q.status)))return true;
 if(s.clock.tasks.some(t=>t.kind==='pathMove'&&t.source===a.id&&!['completed','cancelled'].includes(t.state)))return true;
 return n.visa&&s.age<18;
}
function permitLeft345(a){
 const x=path16(),q=x.permitApplications.find(q=>q.kind==='study'&&q.source===a.id&&q.status==='submitted');
 if(!q)return x.permitApplications.some(q=>q.kind==='study'&&q.source===a.id&&q.status==='approved')?0:adm345Cfg.visa;
 const k=s.clock.tasks.find(t=>t.kind==='pathPermit'&&t.application===q.id&&!['completed','cancelled'].includes(t.state));
 return k?Math.max(1,Math.ceil((k.duration||3)-(k.progress||0))):adm345Cfg.visa;
}
function month345(){
 const x=path16(),now=s.clock.ticks,busy=x.applications.some(q=>['accepted','enrolled'].includes(q.status))||!!x.study;
 for(const a of x.applications){
  const v=a.v345;if(!v)continue;
  const U=uniName345(a);
  if(a.status==='offered'&&Number.isFinite(a.expires)&&a.expires<now){
   a.status='expired';
   if(!busy)log(fill345(adm345T.lapseOfferTitle,{U}),adm345T.lapseOffer,'Образование');
   continue;
  }
  if(a.status==='accepted'&&Number.isFinite(v.end)&&x.study?.application!==a.id){
   const p=prog16(a.program),ready=!!p&&s.country===p.country&&residenceCity()===p.city&&permission16(p.country,'study');
   if(ready&&v.ready==null)v.ready=now;
   if(!(now>v.end))continue;
   // Готовы только в этом месяце (переезд закончился) — месяц, чтобы нажать «Начать».
   if(ready&&now<=v.ready)continue;
   // Виза или переезд по этому месту ещё идут (или виза ждёт 18 лет) — место переносят на следующий набор.
   if(!ready&&p&&going345(a,p)&&(v.post||0)<adm345Cfg.hold){
    const g=adm345Cfg,n=needs345(p),left=n.visa?Math.max(permitLeft345(a),n.to18+g.visa):0,L=Math.max(1,left+(n.move?g.move:0)+1);
    if(v.T!=null){v.T=nextT345(v.cc,v.lv,now+L,absA345(a,now+L));v.end=v.T+g.grace;}else v.end=now+L+g.anyGrace;
    a.expires=v.end;v.post=(v.post||0)+1;delete v.ready;
    log(fill345(adm345T.postTitle,{U}),fill345(adm345T.post,{'когда':v.T==null?until345(v.end):when345(v.T)}),'Образование');
    continue;
   }
   a.status='expired';
   const miss=v.cond?condMet345(v.cond):[];
   log(fill345(adm345T.lapseTitle,{U}),miss.length?fill345(adm345T.lapseCond,{'что':condText345(miss)}):adm345T.lapse,'Образование');
   continue;
  }
  if(a.status==='waitlist'&&v.wl&&now>=v.wl.at){
   if(v.wl.ok){
    a.status='offered';
    if(v.T!=null&&now>=v.T+adm345Cfg.grace)v.T=nextT345(v.cc,v.lv,now+1,absA345(a,now+1));
    a.expires=deadline345(a,now);
    log(fill345(adm345T.wlYesTitle,{U}),fill345(adm345T.wlYes,{'до':until345(a.expires),'когда':v.T==null?'в любой месяц, когда начнёте':when345(v.T)}),'Образование',true,{kind:'study',id:a.id});
   }else{
    a.status='rejected';
    log(fill345(adm345T.wlNoTitle,{U}),fill345(adm345T.wlNo,{'с':since345(Math.max(now,x.retry[a.program]||0))}),'Образование');
   }
  }
 }
 // Продление стипендии за успехи — раз в год учёбы.
 const t=x.study,a=t&&x.applications.find(q=>q.id===t.application),sc=a?.scholarship;
 if(t&&sc?.v345&&sc.kind345==='merit'&&sc.status==='awarded'&&Number.isFinite(sc.rev345)&&t.status!=='paused'&&now>=sc.rev345){
  if((t.grades??60)<adm345Cfg.keep){
   const cov=sc.coverage||0,p=prog16(a.program);
   sc.status='lost';sc.coverage=0;sc.stipend=false;sc.lost345=now;
   // Кредит на всю учёбу брали со скидкой стипендии — остаток доначисляется к нему (как скидка при назначении, только обратно).
   let add=0;const loan=String(t.payer||'').includes('loan')&&s.debts.find(d=>d.pathStudy&&d.studyId===t.id&&!d.activated);
   if(loan&&p&&cov>0){add=localAmount16(p.fee,p.country)*Math.max(0,p.months-(t.progress||0))*cov;const r=typeof debtRatio==='function'?debtRatio(loan):1;const d=add/(r||1);if(Number.isFinite(d)&&d>0){loan.balance+=d;loan.principal=(loan.principal||0)+d;}else add=0;}
   log(fill345(adm345T.lostTitle,{U:uniName345(a)}),fill345(add>0?adm345T.lostLoan:adm345T.lost,{K:adm345Cfg.keep,N:Math.round(t.grades),M:money(add)}),'Образование');
  }else sc.rev345+=12;
 }
}
autonomousMonth=function(...r){
 const out=B345.autonomousMonth.apply(this,r);
 if(on345()&&s&&!s.dead)try{month345();}catch(e){console.error(e);}
 return out;
};

// ---------- экран ----------
if(typeof status16!=='undefined')for(const [k,v] of Object.entries(adm345T.status))status16[k]=status16[k]||v;
if(typeof scholarState2733==='function'){const B=scholarState2733;scholarState2733=function(a,...r){if(a?.scholarship?.status==='lost')return adm345T.scLost;return B.call(this,a,...r);};}
if(typeof requestActive58!=='undefined'&&Array.isArray(requestActive58.study)&&!requestActive58.study.includes('waitlist'))requestActive58.study.push('waitlist');

decisionItems24=function(...r){
 const items=B345.decisionItems24.apply(this,r);
 if(!on345())return items;
 try{for(const i of items){if(i.ref?.kind!=='study'||!i.q?.v345)continue;const w=wait345(i.q);if(w)i.note=fill345(adm345T.waitNote,{'с':since345(i.q.v345.T)});}}catch(e){console.error(e);}
 return items;
};

programDetails16=function(id,...r){
 if(!on345())return B345.programDetails16.call(this,id,...r);
 ctx345.cond++;try{return B345.programDetails16.call(this,id,...r);}finally{ctx345.cond--;}
};
function wlApp345(p){return path16().applications.find(q=>q.program===p.id&&q.status==='waitlist'&&q.v345?.wl);}
function seasonMore345(p){
 return intakes345(p.country,p.level)?fill345(adm345T.seasonText,{'месяцы':monthsText345(p.country,p.level),N:adm345Cfg.grace}):fill345(adm345T.seasonAny,{N:adm345Cfg.anyGrace});
}
if(B345.programBuild273)programBuild273=function(p,ctx,...r){
 const card=B345.programBuild273.call(this,p,ctx,...r);
 if(!on345()||!p)return card;
 try{
  const x=path16(),a=x.applications.find(q=>q.program===p.id&&['submitted','offered','accepted','enrolled'].includes(q.status)),rows=card.rows||(card.rows=[]);
  const add=(row,after)=>{const i=rows.findIndex(q=>q.label===after);if(i<0)rows.push(row);else rows.splice(i+1,0,row);};
  if(!a||a.status==='submitted'&&a.v345){
   const T=a?.v345?a.v345.T:tFor345(p);
   endRow345(card,p,T,false);
   add({label:adm345T.rowStart,value:T==null?adm345T.startAny:md345(T,null),note:T==null?'':'если подать сейчас — '+seasonNote345(p)},'Получите');
   const r0=admission16(p);
   if(r0.cond345||a?.v345?.cond)add({label:adm345T.rowCond,value:condText345(r0.cond345||a.v345.cond),note:adm345T.condNote},adm345T.rowStart);
  }
  const w=wlApp345(p);
  if(w&&!a){card.status={text:adm345T.wlMain+' · '+fill345(adm345T.wlRow,{N:pc345(w.v345.wl.pr),'до':until345(w.v345.wl.at)}),tone:'wait'};card.mainWhy=adm345T.wlMain;}
  if(p.level==='vocational'){const C=C345(p.country);if(C.vn)add({label:adm345T.rowCollege,value:C.vn,note:C.vt||''},'Получите');}
  (card.more||(card.more=[])).push({title:adm345T.seasonMore,text:seasonMore345(p)});
  if(!a){const q=scParts345(p);card.more.push({title:adm345T.scKind,text:fill345(adm345T.scKindText,{M:pc345(q.merit),N:pc345(q.need),K:adm345Cfg.keep})});}
 }catch(e){console.error(e);}
 return card;
};
function seasonNote345(p){const L=intakes345(p.country,p.level);return L?'набор '+monthsText345(p.country,p.level):'';}

// «Получите … окончание не раньше» — от начала сезона (и вдвое дольше заочно), цена и часы заочно — вдвое меньше в месяц.
function endRow345(card,p,T,part,a){
 const rows=card.rows||[],r=rows.find(q=>q.label==='Получите');if(!r)return;
 const now=s.clock.ticks,load=studyLoad273(p),k=part?2:1,months=Math.ceil(load.months*k-1e-9),start=T!=null?Math.max(T,now):now;
 if(part&&typeof span273==='function')r.value=String(r.value).replace(span273(load.months),span273(months));
 r.note='окончание не раньше '+md345(start+months,typeof monthOf273!=='undefined'?monthOf273:null)+(part?' · '+adm345T.formPart:'');
 if(part&&a){const c=rows.find(q=>q.label==='Цена'),fee=tuition16(p,a);if(c&&fee>=.5){c.value=money(fee/2)+'/мес. · всего '+money(fee*load.months);c.note=String(c.note||'').replace(/(≈ )?\d+(,\d+)? ч\/нед\./,()=>(typeof hours273==='function'?hours273(load.hours/2):Math.round(load.hours/2)+' ч/нед.'));}}
}
if(B345.offerBuild2733)offerBuild2733=function(a,p,ctx,fund,...r){
 const card=B345.offerBuild2733.call(this,a,p,ctx,fund,...r);
 if(!on345()||!a?.v345)return card;
 try{
  const v=a.v345,rows=card.rows||(card.rows=[]);
  endRow345(card,p,v.T,a.status==='accepted'&&!!dpart345()[a.id]&&!partOk345(a),a);
  const i=rows.findIndex(q=>q.label==='Получите');
  const start={label:adm345T.rowStart,value:v.T==null?adm345T.startAny:md345(v.T,null),note:a.status==='accepted'&&Number.isFinite(v.end)?fill345(adm345T.deadlineNote,{'до':until345(v.end)}):''};
  rows.splice(i<0?0:i+1,0,start);
  if(v.cond){const miss=condMet345(v.cond);rows.splice(i<0?1:i+2,0,{label:adm345T.rowCond,value:condText345(v.cond),note:miss.length?adm345T.condNote:adm345T.condMet});}
  if(a.status==='accepted'){
   const why=partOk345(a);
   if(!why){rows.push({label:adm345T.rowForm,value:dpart345()[a.id]?adm345T.formPart:adm345T.formFull});
    card.settings=[...(card.settings||[]),dpart345()[a.id]?adm345T.partOff:adm345T.partOn];}
   const w=wait345(a);if(w&&card.status)card.status={...card.status,text:w+' · место ваше'};
  }
  if(a.status==='offered'&&v.T!=null&&card.status)card.status={...card.status,text:card.status.text+' · учёба '+since345(v.T)};
 }catch(e){console.error(e);}
 return card;
};
if(B345.offerOpts2733)offerOpts2733=function(a,p,opts,fund,...r){
 const list=B345.offerOpts2733.call(this,a,p,opts,fund,...r);
 if(!on345()||!a?.v345||a.status!=='accepted'||partOk345(a))return list;
 const on=!!dpart345()[a.id];
 if(on){const fee=tuition16(p,a),m=money(fee),h=money(fee/2);for(const q of list)if(q&&typeof startPayers2733!=='undefined'&&startPayers2733[q.label]&&typeof q.hint==='string'&&q.hint)q.hint=(fee>=.5?q.hint.split(m).join(h):q.hint)+' · заочно';}
 const o={label:on?adm345T.partOff:adm345T.partOn,hint:on?adm345T.partHintOff:adm345T.partHint,fn:()=>{dpart345()[a.id]=!on;openDecision24('study',a.id);}};
 const i=list.findIndex(q=>q?.label==='Все решения');
 return i<0?[...list,o]:[...list.slice(0,i),o,...list.slice(i)];
};
if(B345.startWhy2733)startWhy2733=function(a,p,payer,...r){
 const w=B345.startWhy2733.call(this,a,p,payer,...r);
 if(!on345()||!a?.v345)return w;
 const t=wait345(a);if(t&&w!=='Сначала вернитесь с языковых курсов'&&w!=='Уже идёт другая программа')return t;
 return w;
};
if(B345.requestCard58)requestCard58=function(a,kind,...r){
 const html=B345.requestCard58.call(this,a,kind,...r);
 if(!on345()||kind!=='study'||!a?.v345)return html;
 try{
  const v=a.v345;let extra='';
  if(a.status==='waitlist'&&v.wl)extra=adm345T.rowWait+': '+fill345(adm345T.wlRow,{N:pc345(v.wl.pr),'до':until345(v.wl.at)});
  else if(['submitted','offered','accepted'].includes(a.status))extra=String(startTxt345(a)).replace(/^./,c=>c.toUpperCase())+(v.cond?' · '+adm345T.rowCond.toLowerCase()+': '+condText345(v.cond):'');
  if(!extra)return html;
  const tag='<p class="sub adm345">'+esc(extra)+'</p>';
  return /<\/(article|section|div)>\s*$/.test(html)?html.replace(/<\/(article|section|div)>\s*$/,tag+'</$1>'):html+tag;
 }catch(e){console.error(e);return html;}
};
