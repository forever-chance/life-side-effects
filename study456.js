'use strict';
/* 456 «Учёба: подача и PhD» (числа и тексты — study456-data.js).
   1. Залог за место (cfg456.dep): принять предложение платной программы — залог сразу (spend231; до 18 — родители),
      a.dep456 {v — в деньгах страны вуза, cc, t, st held/credit/fee/lost/used, cr, by}. При начале учёбы залог с cr 1
      засчитывается: x.study.dep456 {v, cc, t1, by} — строка «Залог за место — в счёт платы» во внешних lines27514 на тике
      t1 (первая плата), зачисление — в начале lifestyleBase282.monthlyFinance того же тика (прогноз = факт); cr 0 —
      вступительный взнос, не возвращается. Отказ, срок 345 прошёл, приняли другое место — залог сгорает (месяц, запись).
      Принять место — отказ от остальных предложений и листов ожидания (status 'declined').
   2. Система подачи (cfg456.sys): предел заявок на бакалавриат за 12 месяцев (lim), одна попытка в год (win — остальные
      заявки только в первые win месяцев после первой), проходной балл единого экзамена (cut — балл выпускных 320 этой
      страны). Проверка — sysWhy456(p): в apply16 (отказ тостом) и в окне программы (programDetails16 → admission16 —
      серая «Подать заявку» с причиной; только при открытом окне программы — начало учёбы она не трогает).
   3. «Сравнить предложения» — compare456(): все живые предложения рядом (цена после стипендии, город, язык, начало,
      срок, залог, близкие рядом); кнопка в окне предложения и «Найти действие».
   4. PhD: при начале — тема (h2752 по направлению), научный руководитель — человек мира (p.sup456), оплачиваемая позиция
      (cfg456.phd: de nl no — договор, uk us fr ca au — стипендия) x.study.phd456 {topic, sup, pay {k, kind, cc, t0, end},
      pubs, last, talk, t0, n}. Ставка — строка во внутренних lines27514 (lifestyleBase282 — регулярный доход), зачисление —
      в начале lifestyleBase282.monthlyFinance, monthlyBudget — at27514(1); конец PhD в прогнозе — studyEnd27514 видит
      этапы исследования. Шанс принять этап — от доверия и напряжения с руководителем (research16), принятый этап —
      публикация с третьего (experience.projects), «Обсудить работу» раз в 3 мес., молчание полгода — доверие ниже.
   Под navigator.webdriver без window.__study456On всё выключено. Отрисовка не пишет в s, Math.random игры не тратится
   (h2752, calm456; rel — под calm282), верхних let/var нет. Продолжение 274 снимает p.sup456. id программ не меняются. */
const B456={};
for(const k of ['acceptStudy16','studyStart16','apply16','admission16','programDetails16','offerBuild2733','offerOpts2733','programBuild273',
 'autonomousMonth','lines27514','monthlyBudget','research16','finishTask','studyEnd27514','studyTop2733','kinLabel2757','actionCatalog24','transformLife274'])
 if(typeof window[k]==='function')B456[k]=window[k];
const ctx456={ap:0};
function wd456(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on456(){try{return !!s&&!s.dead&&(!wd456()||!!window.__study456On);}catch(e){return false;}}
function h456(k){return typeof h2752==='function'?h2752('456|'+k):.5;}
function calm456(key,fn){
 const keep=Math.random;let a=(Math.floor(h456('calm|'+key)*4294967296)^0x456)>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function fill456(t,o={}){return String(t??'').replace(/\{([^}]+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);}
function fin456(v,d=0){return Number.isFinite(v)?v:d;}
function now456(){return s?.clock?.ticks??0;}
function since456(t){try{if(typeof since436==='function')return since436(t);if(typeof sinceMonth273==='function')return sinceMonth273(t);}catch(e){}return 'через '+Math.max(1,t-now456())+' мес.';}
function until456(t){try{if(typeof month273==='function')return month273(t,typeof monthOf273!=='undefined'?monthOf273:null);}catch(e){}return 'через '+Math.max(1,t-now456())+' мес.';}
function m456(v){return typeof money==='function'?money(v):String(Math.round(v));}
function uni456(a){try{const p=prog16(a.program);return p?uni16(p).name:'';}catch(e){return '';}}
function fresh456(top,title){const e=s.log&&s.log[0];return e&&e!==top&&(!title||e.title===title)?e:null;}
function live456(id){try{return typeof living==='function'?living(id):(s.people||[]).find(p=>p.id===id&&p.alive!==false)||null;}catch(e){return null;}}
function nm456(p){try{const g=typeof given27536==='function'?given27536(p):'';return g||String(p?.name||'').split(' ')[0]||'';}catch(e){return p?.name||'';}}
function fem456(p){return p?.gender==='f';}

// ======================= 1. Залог за место =======================
// Сколько и как: null — залога нет (страна, бесплатная программа, гражданину при who 'foreign').
function depQ456(a,p){
 if(!a||!p)return null;
 const D=cfg456.dep[p.country];if(!D||!(D.k>0||D.fm>0))return null;
 const fx=typeof fxRate86==='function'?fxRate86(p.country):1;
 if(!(localAmount16(p.fee,p.country)>0))return null;
 if(D.who==='foreign'&&typeof citizenRight31==='function'&&citizenRight31(p.country))return null;
 let v=D.fm>0?D.fm*tuition16(p,a)/(fx||1):D.k*fin456(countries[p.country]?.cost);
 v=Math.round(v);if(!(v>0))return null;
 return {v,cc:p.country,x:v*fx,cr:D.cr?1:0};
}
function depX456(d){return fin456(d?.v)*(typeof fxRate86==='function'?fxRate86(d.cc):1);}
function others456(a){return path16().applications.filter(o=>o!==a&&['offered','waitlist'].includes(o.status));}
if(B456.acceptStudy16)acceptStudy16=function(id,...r){
 if(!on456())return B456.acceptStudy16.call(this,id,...r);
 const x=path16(),a=x.applications.find(q=>q.id===id),p=a&&prog16(a.program);
 const ok0=!!a&&a.status==='offered'&&!(a.expires<now456());
 const q=ok0&&!a.dep456?depQ456(a,p):null;
 if(q&&fin456(expenseAvailable231())+1e-6<q.x){toast(fill456(T456.dep.no,{X:m456(q.x)}));return;}
 const top=s.log?.[0];
 const out=B456.acceptStudy16.call(this,id,...r);
 try{
  if(ok0&&a.status==='accepted'){
   let add='';
   if(q&&spend231(q.x,'Залог за место','dep456:'+a.id)){
    a.dep456={v:q.v,cc:q.cc,t:now456(),st:'held',cr:q.cr,by:s.age<18?'parents':'self'};
    add+=fill456(q.cr?T456.dep.paid:T456.dep.paidFee,{X:m456(q.x)});
   }
   const freed=[];
   for(const o of others456(a)){o.status='declined';o.decidedAt24=now456();freed.push(uni456(o));}
   if(freed.length)add+=fill456(T456.dep.freed,{U:freed.join(', ')});
   const f=fresh456(top,'Предложение принято');if(f&&add)f.text=String(f.text||'')+add;
  }
 }catch(e){console.error(e);}
 return out;
};
if(B456.studyStart16)studyStart16=function(id,payer,...r){
 if(!on456())return B456.studyStart16.call(this,id,payer,...r);
 const x=path16(),a=x.applications.find(q=>q.id===id),before=x.study,top=s.log?.[0];
 const out=B456.studyStart16.call(this,id,payer,...r);
 try{
  const t=x.study;
  if(t&&t!==before&&t.application===id&&a?.status==='enrolled'){
   let add='';const d=a.dep456;
   if(d&&d.st==='held'){
    if(d.cr){d.st='credit';t.dep456={v:d.v,cc:d.cc,t1:now456()+1,by:d.by};add+=fill456(T456.dep.started,{X:m456(depX456(d))});}
    else d.st='fee';
   }
   const p=prog16(t.program);
   if(p&&p.level==='phd')add+=phdStart456(t,p);
   const f=fresh456(top,'Учёба началась');if(f&&add)f.text=String(f.text||'')+add;
  }
 }catch(e){console.error(e);}
 return out;
};
// Залог в счёт платы — один раз, на тике первой платы. Родители платили — им же.
function depDue456(){
 const t=s?.path16?.study,d=t?.dep456;
 if(!d||d.done||now456()!==d.t1)return 0;
 return depX456(d);
}
function depMonth456(){
 const t=s.path16?.study,d=t?.dep456;if(!d||d.done||now456()!==d.t1)return 0;
 const v=depX456(d);d.done=true;
 if(d.by==='parents'){const P=(typeof parents17==='function'?parents17():[])[0];if(P)P.privateCash=fin456(P.privateCash)+v;return 0;}
 s.cash+=v;return v;
}

// ======================= 2. Система подачи =======================
function apps456(cc,now=now456()){
 return (path16().applications||[]).filter(a=>{
  if(!Number.isFinite(a.submitted)||a.submitted<=now-12||a.status==='cancelled')return false;
  const p=prog16(a.program);return !!p&&p.country===cc&&p.level==='bachelor';
 });
}
function cut456(p){const C=cfg456.cut;return Math.min(C.max,Math.round(C.base+Math.max(0,fin456(p.selectivity,50)-35)*C.k));}
function exam456(p){const ex=s.school?.final320;return ex&&ex.cc===p.country&&Number.isFinite(ex.score)?ex:null;}
function sysWhy456(p){
 if(!p||p.level!=='bachelor')return '';
 const S=cfg456.sys[p.country];if(!S)return '';
 const now=now456(),L=apps456(p.country,now),first=L.length?Math.min(...L.map(a=>a.submitted)):null;
 if(S.lim&&L.length>=S.lim)return fill456(T456.sys.lim,{N:L.length,L:S.lim,E:S.ex||'',D:since456(first+12)});
 if(S.win&&first!=null&&now-first>=S.win)return fill456(T456.sys.win,{E:S.ex||'',D:since456(first+12)});
 if(S.cut){const ex=exam456(p);if(ex){const need=cut456(p);if(ex.score<need)return fill456(T456.sys.cut,{E:S.ex||'',X:Math.round(ex.score),Y:need});}}
 return '';
}
function liveApp456(p){return path16().applications.some(a=>a.program===p.id&&['submitted','offered','accepted','enrolled','waitlist'].includes(a.status));}
if(B456.admission16)admission16=function(p,...r){
 const out=B456.admission16.call(this,p,...r);
 if(!(ctx456.ap>0)||!on456()||!p||!out)return out;
 try{const w=sysWhy456(p);if(w)return {...out,why:[...(out.why||[]),w]};}catch(e){console.error(e);}
 return out;
};
if(B456.programDetails16)programDetails16=function(id,...r){
 if(!on456())return B456.programDetails16.call(this,id,...r);
 const p=prog16(id),use=!!p&&!liveApp456(p);
 if(use)ctx456.ap++;
 try{return B456.programDetails16.call(this,id,...r);}finally{if(use)ctx456.ap--;}
};
if(B456.apply16)apply16=function(id,...r){
 if(!on456())return B456.apply16.call(this,id,...r);
 const p=prog16(id);
 if(p&&!liveApp456(p)){const w=sysWhy456(p);if(w){toast(w);return;}}
 const x=path16(),n=x.applications.length,top=s.log?.[0];
 const out=B456.apply16.call(this,id,...r);
 try{
  const S=p&&p.level==='bachelor'?cfg456.sys[p.country]:null;
  if(S?.lim&&x.applications.length>n){const f=fresh456(top,'Документы отправлены');if(f)f.text=String(f.text||'')+fill456(T456.sys.sent,{N:apps456(p.country).length,L:S.lim});}
 }catch(e){console.error(e);}
 return out;
};
function sysRow456(p){
 const S=p&&p.level==='bachelor'?cfg456.sys[p.country]:null;if(!S)return null;
 const parts=[];
 if(S.lim)parts.push(fill456(T456.sys.rowLim,{L:S.lim,E:S.ex||''}));
 if(S.win)parts.push(T456.sys.rowWin);
 if(S.cut){const ex=exam456(p);if(ex)parts.push(fill456(T456.sys.rowCut,{E:S.ex||'',Y:cut456(p),X:Math.round(ex.score)}));}
 if(!parts.length)parts.push(T456.sys.rowFree);
 return {label:T456.sys.row,value:parts[0],note:parts.slice(1).join(' · ')};
}
if(B456.programBuild273)programBuild273=function(p,ctx,...r){
 const card=B456.programBuild273.call(this,p,ctx,...r);
 if(!on456()||!p||!card)return card;
 try{const row=sysRow456(p);if(row&&!liveApp456(p))(card.rows||(card.rows=[])).push(row);}catch(e){console.error(e);}
 return card;
};

// ======================= 3. Окно предложения и «Сравнить» =======================
function offers456(){return (path16().applications||[]).filter(a=>['offered','accepted'].includes(a.status)&&typeof decisionActive24==='function'&&decisionActive24({kind:'study',id:a.id}));}
if(B456.offerBuild2733)offerBuild2733=function(a,p,...r){
 const card=B456.offerBuild2733.call(this,a,p,...r);
 if(!on456()||!a||!p||!card)return card;
 try{
  const d=a.dep456,q=d&&d.st==='held'?{x:depX456(d),cr:d.cr}:a.status==='offered'?depQ456(a,p):null;
  if(q)(card.rows||(card.rows=[])).push({label:q.cr?T456.dep.row:T456.dep.rowFee,value:m456(q.x),note:q.cr?T456.dep.credit:T456.dep.fee});
 }catch(e){console.error(e);}
 return card;
};
if(B456.offerOpts2733)offerOpts2733=function(a,p,opts,fund,...r){
 const list=B456.offerOpts2733.call(this,a,p,opts,fund,...r);
 if(!on456()||!a||!p||!Array.isArray(list))return list;
 try{
  const q=a.status==='offered'&&!a.dep456?depQ456(a,p):null,oth=a.status==='offered'?others456(a):[];
  for(let i=0;i<list.length;i++){
   const o=list[i];if(!o)continue;
   if(o.label==='Принять предложение'&&(q||oth.length)){
    let hint=[o.hint,q?fill456(q.cr?T456.dep.hint:T456.dep.hintFee,{X:m456(q.x)}):''].filter(Boolean).join(' · ');
    if(oth.length)hint+=fill456(T456.dep.others,{U:oth.map(uni456).join(', ')});
    const why=q&&s.age>=18&&s.cash+1e-6<q.x?fill456(T456.dep.no,{X:m456(q.x)}):'';
    list[i]={...o,hint:hint.replace(/^ · /,''),...(why?{disabled:true,why}:{})};
   }
   if(o.label==='Отказаться от места'&&a.dep456?.st==='held')list[i]={...o,hint:[o.hint,fill456(T456.dep.declineHint,{X:m456(depX456(a.dep456))})].filter(Boolean).join(' · ')};
  }
  const L=offers456();
  if(L.length>=2){
   const c={label:fill456(T456.cmp.btn,{N:L.length}),fn:()=>compare456()},i=list.findIndex(o=>o?.label==='Все решения');
   if(i<0)list.push(c);else list.splice(i,0,c);
  }
 }catch(e){console.error(e);}
 return list;
};
function near456(p){
 const ppl=(s.people||[]).filter(q=>q&&q.alive!==false&&['Мать','Отец','Партнер','Брат','Сестра'].includes(q.role)&&(q.country||s.country)===p.country&&q.city18===p.city);
 return ppl.map(q=>(typeof kinLabel2757==='function'?kinLabel2757(q):q.role).toLowerCase()+' — '+q.name);
}
function cmpRow456(a){
 const p=prog16(a.program);if(!p)return null;
 const fee=tuition16(p,a),months=fin456(p.months),v=a.v345,cc=countries[p.country]?.name||'';
 const parts=[p.city+(p.country!==s.country?', '+cc:''),String(lang16[p.language]||p.language||''),
  v&&v.T!=null?fill456(T456.cmp.start,{W:typeof md345==='function'?md345(v.T,null):until456(v.T)}):T456.cmp.startAny,
  fill456(T456.cmp.len,{N:months})];
 const d=a.dep456&&a.dep456.st==='held'?{x:depX456(a.dep456)}:a.status==='offered'?depQ456(a,p):null;
 if(d)parts.push(fill456(T456.cmp.deposit,{X:m456(d.x)}));
 const nr=near456(p);if(nr.length)parts.push(fill456(T456.cmp.near,{N:nr.join(', ')}));
 if(a.status==='accepted')parts.push(T456.cmp.accepted);
 return {label:uni456(a)+' · '+(typeof programName26==='function'?programName26(p):''),value:fee>=.5?fill456(T456.cmp.price,{X:m456(fee),Y:m456(fee*months)}):T456.cmp.free,note:parts.filter(Boolean).join(' · ')};
}
function compare456(){
 const L=offers456();
 if(L.length<2)return toast(T456.cmp.none);
 const rows=L.map(cmpRow456).filter(Boolean),opts=L.map(a=>({label:fill456(T456.cmp.open,{U:uni456(a)}),fn:()=>openDecision24('study',a.id)}));
 opts.push({label:T456.cmp.close,fn:()=>{}});
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'cmp456',build:()=>({rows,need:[],more:[],main:opts.slice(0,2).map(o=>o.label),foot:[T456.cmp.close],text:false,sub:T456.cmp.sub,mainSecondary:true,moreHint:''})};
  try{return show(T456.cmp.title,'',opts);}finally{nextCard273=null;}
 }
 return show(T456.cmp.title,T456.cmp.sub,opts);
}
window.compare456=compare456;

// ======================= 4. PhD =======================
function topic456(t,p){const L=T456.phd.topics[p.field]||T456.phd.topics.science;return L[Math.floor(h456('topic|'+t.id)*L.length)%L.length];}
function newSup456(t,p,n=0){
 const C=cfg456.sup;
 return calm456('sup|'+t.id+'|'+n,()=>{
  const age=Math.round(C.age[0]+h456('supage|'+t.id+'|'+n)*(C.age[1]-C.age[0]));
  const q=socialPerson115('Знакомый',age,p.country,p.city,'work');
  q.country=p.country;q.city18=p.city;q.sup456={study:t.id};
  s.people.push(q);try{enrichPerson(q);}catch(e){console.error(e);}
  if(q.inner){q.inner.trust=C.trust0;q.inner.strain=5;}
  return q;
 });
}
function phdStart456(t,p){
 const q=newSup456(t,p),topic=topic456(t,p),P=cfg456.phd[p.country];
 const pay=P&&P.k>0&&!t.partTime276?{k:P.k,kind:P.kind,cc:p.country,t0:now456(),end:now456()+P.m}:null;
 t.phd456={v:456,topic,sup:q?.id||null,pay,pubs:0,last:'',talk:-99,t0:now456(),n:0};
 let add=fill456(T456.phd.started,{P:topic,N:q?q.name:''});
 const v=pay?payAt456(t,p):0;if(v>0)add+=fill456(T456.phd.startedPay,{X:m456(v)});
 return add;
}
function payAt456(t,p){const P=t.phd456?.pay;return P?Math.round(P.k*fin456(countries[p.country]?.wage)/12):0;}
// Ставка на тике расчёта (месяц и прогноз — одна функция).
function phdPay456(){
 const t=s?.path16?.study,P=t?.phd456?.pay;if(!P||t.status==='paused')return 0;
 const p=prog16(t.program);if(!p||p.level!=='phd'||p.country!==s.country||p.city!==residenceCity())return 0;
 if(typeof permission16==='function'&&!permission16(p.country,'study'))return 0;
 if(now456()>P.end||now456()<=P.t0)return 0;
 return payAt456(t,p);
}
function sup456(){const ph=s?.path16?.study?.phd456;return ph?live456(ph.sup):null;}
function resProb456(t,base){
 const C=cfg456.sup,q=live456(t.phd456?.sup);if(!q||!q.inner)return base;
 const v=base+(fin456(q.inner.trust,C.trust0)-C.trust0)*C.mod-fin456(q.inner.strain)*C.mod;
 return Math.max(C.lo,Math.min(C.hi,v));
}
if(B456.research16)research16=function(...r){
 if(!on456())return B456.research16.apply(this,r);
 const t=path16().study,ph=t?.phd456;
 if(!ph)return B456.research16.apply(this,r);
 const n=s.clock.tasks.length;
 const out=calm456('res|'+t.id+'|'+fin456(t.research)+'|'+now456(),()=>B456.research16.apply(this,r));
 try{
  const q=s.clock.tasks.length>n?s.clock.tasks[s.clock.tasks.length-1]:null;
  if(q&&q.kind==='pathResearch'&&q.studyId===t.id&&!q.v456){
   ph.n=fin456(ph.n)+1;q.v456=1;q.roll=h456('roll|'+t.id+'|'+ph.n);q.probability=resProb456(t,fin456(q.probability,.6));
  }
 }catch(e){console.error(e);}
 return out;
};
if(B456.finishTask)finishTask=function(t,...r){
 if(!on456()||!t||t.kind!=='pathResearch')return B456.finishTask.call(this,t,...r);
 const st=s.path16?.study,ph=st?.phd456,r0=fin456(st?.research),top=s.log?.[0];
 const out=B456.finishTask.call(this,t,...r);
 try{
  if(ph&&st.id===t.studyId&&st===s.path16.study){
   const ok=fin456(st.research)>r0,q=live456(ph.sup),f=s.log&&s.log[0]!==top?s.log[0]:null;
   let add='';
   if(q){
    const d=ok?cfg456.sup.ok:cfg456.sup.fail;
    if(typeof calm282==='function')calm282(()=>rel(q,d));else rel(q,d);
    add+=fill456(ok?(fem456(q)?T456.phd.okAddF:T456.phd.okAdd):(fem456(q)?T456.phd.failAddF:T456.phd.failAdd),{N:nm456(q)});
   }
   if(ok&&r0>=cfg456.pub.from){
    ph.pubs=fin456(ph.pubs)+1;ph.last=ph.topic;
    const p=prog16(st.program),x=s.path16.experience;
    if(x&&Array.isArray(x.projects))x.projects.push({field:p?.field,title:fill456(T456.phd.pubTitle,{P:ph.topic}),year:s.year,pub456:1});
    add+=fill456(T456.phd.pub,{P:ph.topic});
   }
   if(f&&add)f.text=String(f.text||'')+add;
  }
 }catch(e){console.error(e);}
 return out;
};
// Конец PhD: пока не все четыре этапа, учёба идёт — оценка по этапам (6 мес. на этап).
if(B456.studyEnd27514)studyEnd27514=function(...r){
 const e=B456.studyEnd27514.apply(this,r);
 try{
  if(!on456()||e==null)return e;
  const t=s.path16?.study;if(!t||t.status==='paused'||!t.phd456)return e;
  const p=prog16(t.program);if(!p||p.level!=='phd')return e;
  const done=fin456(t.research);if(done>=4)return e;
  const q=s.clock.tasks.find(k=>k.kind==='pathResearch'&&k.studyId===t.id&&!['completed','cancelled'].includes(k.state));
  const left=(q?Math.max(1,Math.ceil(fin456(q.duration,6)-fin456(q.progress))):0)+Math.max(0,4-done-(q?1:0))*6;
  return Math.max(e,now456()+left);
 }catch(err){console.error(err);return e;}
};
function supMood456(q){const T=fin456(q?.inner?.trust,55),S=fin456(q?.inner?.strain);return T456.phd.mood[S>=30||T<40?0:T>=70?2:1];}
function phdRows456(){
 const t=s.path16?.study,ph=t?.phd456;if(!ph)return [];
 const p=prog16(t.program),q=live456(ph.sup),R=T456.phd.row,rows=[{label:R.topic,value:'«'+ph.topic+'»'}];
 if(q)rows.push({label:fem456(q)?T456.phd.supF:T456.phd.supM,value:q.name,note:fill456(T456.phd.supNote,{T:Math.round(fin456(q.inner?.trust)),M:supMood456(q)})});
 const P=ph.pay;
 rows.push({label:R.pay,value:P&&p?fill456(P.kind==='job'?T456.phd.payJob:T456.phd.payStip,{X:m456(payAt456(t,p)),D:until456(P.end)}):T456.phd.payNone});
 rows.push({label:R.pubs,value:ph.pubs?fill456(T456.phd.pubsN,{N:ph.pubs,P:ph.last}):T456.phd.pubs0});
 return rows;
}
if(B456.studyTop2733)studyTop2733=function(t,p,...r){
 const rows=B456.studyTop2733.call(this,t,p,...r);
 try{if(on456()&&Array.isArray(rows)&&t?.phd456)rows.push(...phdRows456().filter(x=>x.label!==T456.phd.row.stage));}catch(e){console.error(e);}
 return rows;
};
function talkWhy456(){const ph=s.path16?.study?.phd456;if(!ph)return T456.phd.no;const next=fin456(ph.talk,-99)+cfg456.sup.talkGap;return now456()<next?fill456(T456.phd.talkWhy,{D:since456(next)}):'';}
function talk456(){
 const ph=s.path16?.study?.phd456,q=sup456();if(!ph||!q||talkWhy456())return;
 ph.talk=now456();
 if(typeof calm282==='function')calm282(()=>rel(q,cfg456.sup.talk));else rel(q,cfg456.sup.talk);
 try{if(typeof touchContact27527==='function')touchContact27527(q,true);}catch(e){}
 toast(fill456(T456.phd.talkText,{N:nm456(q)}));
}
function phdMenu456(){
 const ph=s.path16?.study?.phd456;if(!ph)return toast(T456.phd.no);
 const q=sup456(),rows=phdRows456(),opts=[],why=talkWhy456();
 if(q){
  opts.push({label:fill456(T456.phd.talk,{N:nm456(q)}),hint:T456.phd.talkHint,disabled:!!why,why:why||undefined,fn:()=>{talk456();save();phdMenu456();}});
  opts.push({label:fill456(T456.phd.card,{N:nm456(q)}),fn:()=>personDetail(q.id)});
 }
 opts.push({label:T456.phd.close,fn:()=>{}});
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'phd456',build:()=>({rows,need:[],more:[],main:opts.filter(o=>!o.disabled).slice(0,1).map(o=>o.label),foot:[T456.phd.close],text:false,sub:'',mainSecondary:true,moreHint:''})};
  try{return show(T456.phd.title,'',opts);}finally{nextCard273=null;}
 }
 return show(T456.phd.title,'',opts);
}
window.phdMenu456=phdMenu456;
if(B456.kinLabel2757)kinLabel2757=function(p,...r){
 try{if(on456()&&p?.sup456&&s.path16?.study?.phd456?.sup===p.id)return fem456(p)?T456.phd.supF:T456.phd.supM;}catch(e){}
 return B456.kinLabel2757.call(this,p,...r);
};

// ======================= 5. Месяц =======================
function month456(){
 const x=s.path16;if(!x)return;
 const now=now456();
 for(const a of x.applications||[]){
  const d=a.dep456;if(!d||d.st!=='held'||a.status==='accepted')continue;
  if(a.status==='enrolled'||a.status==='completed'){d.st='used';continue;}
  d.st='lost';d.lt=now;
  log(fill456(T456.dep.lostTitle,{U:uni456(a)}),fill456(d.cr?T456.dep.lost:T456.dep.feeLost,{X:m456(depX456(d))}),'Образование');
 }
 const t=x.study,ph=t?.phd456;
 if(ph&&t.status!=='paused'){
  const p=prog16(t.program);let q=live456(ph.sup);
  if(!q&&p){
   q=newSup456(t,p,fin456(ph.n)+1);ph.sup=q.id;ph.n=fin456(ph.n)+1;
   log(fill456(T456.phd.newSup,{N:nm456(q)}),fill456(fem456(q)?T456.phd.newSupTextF:T456.phd.newSupText,{N:q.name}),'Образование');
  }
  if(q&&now%3===0&&typeof contactTick27527==='function'&&now-Math.max(contactTick27527(q),fin456(ph.talk,-99),fin456(ph.t0))>=cfg456.sup.quiet){
   if(typeof calm282==='function')calm282(()=>rel(q,{trust:-cfg456.sup.decay}));else rel(q,{trust:-cfg456.sup.decay});
  }
 }
}
if(B456.autonomousMonth)autonomousMonth=function(...a){
 const out=B456.autonomousMonth.apply(this,a);
 try{if(on456())month456();}catch(e){console.error(e);}
 return out;
};

// ======================= 6. Деньги: строки, зачисление, monthlyBudget =======================
function inLine456(L){
 try{
  if(!L||L.minor||!on456()||!Array.isArray(L.inc))return L;
  const v=phdPay456();
  if(v>=.5){const t=s.path16.study,a=s.path16.applications.find(q=>q.id===t.application);L.inc.push({id:'phd456',label:fill456(t.phd456.pay.kind==='job'?T456.phd.line:T456.phd.lineStip,{U:a?uni456(a):''}),v,note:''});}
 }catch(e){console.error(e);}
 return L;
}
function outLine456(L){
 try{
  if(!L||L.minor||!on456()||!Array.isArray(L.inc))return L;
  const d=s.path16?.study?.dep456;if(d&&d.by==='parents')return L;
  const v=depDue456();
  if(v>=.5)L.inc.push({id:'dep456',label:T456.dep.line,v,note:''});
 }catch(e){console.error(e);}
 return L;
}
const lsb456=typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'&&typeof lifestyleBase282.monthlyFinance==='function';
if(lsb456){
 const bl=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return inLine456(bl.apply(this,a));};
 const bm=lifestyleBase282.monthlyFinance;
 lifestyleBase282.monthlyFinance=function(...a){
  let v=0;
  try{if(on456()){v+=depMonth456();const w=phdPay456();if(w>0){s.cash+=w;v+=w;}}}catch(e){console.error(e);v=0;}
  const out=bm.apply(this,a);
  try{if(v>0&&Number.isFinite(s.clock?.receiptFinance))s.clock.receiptFinance+=v;}catch(e){}
  return out;
 };
}
if(B456.lines27514)lines27514=function(...a){return outLine456(B456.lines27514.apply(this,a));};
if(B456.monthlyBudget)monthlyBudget=function(...a){
 const b=B456.monthlyBudget.apply(this,a);
 try{
  if(b&&on456()&&typeof at27514==='function'&&s.path16?.study){
   const quiet=typeof quiet282!=='undefined'&&quiet282>0;
   const w=at27514(1,()=>phdPay456()),d=quiet?0:at27514(1,()=>{const x=s.path16?.study?.dep456;return x&&x.by==='parents'?0:depDue456();});
   if(w>=.5){b.income=fin456(b.income)+w;b.free=fin456(b.free)+w;b.phd456=w;}
   if(d>=.5){b.free=fin456(b.free)+d;b.dep456=d;}
  }
 }catch(e){console.error(e);}
 return b;
};

// ======================= 7. «Найти действие», продолжение 274 =======================
if(B456.actionCatalog24)actionCatalog24=function(...a){
 const list=B456.actionCatalog24.apply(this,a);
 try{
  if(on456()&&Array.isArray(list)&&s.path16){
   const n=offers456().length;
   list.push({id:'cmp456',group:'Учёба',label:T456.cmp.action,keywords:T456.cmp.kw,reason:n>=2?'':T456.cmp.no,fn:()=>compare456()});
   if(s.age>=18)list.push({id:'phd456',group:'Учёба',label:T456.phd.action,keywords:T456.phd.kw,reason:s.path16.study?.phd456?'':T456.phd.no,fn:()=>phdMenu456()});
  }
 }catch(e){console.error(e);}
 return list;
};
if(B456.transformLife274)transformLife274=function(F,...a){
 const r=B456.transformLife274.call(this,F,...a);
 try{if(F&&Array.isArray(F.people))for(const p of F.people)if(p&&p.sup456)delete p.sup456;}catch(e){}
 return r;
};
