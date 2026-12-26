'use strict';
// 546 «Деньги и работа II» — код (числа и тексты — money546-data.js, окно очереди 'mc546' — money546-win.js).
// Под navigator.webdriver всё — только с window.__money546On (без флага s побайтово как без файлов).
// 1) Учёба 456: ставка аспиранта по найму — с удержанным налогом 266 (обёртка payAt456: строка, прогноз, зачисление
//    и подписи — одна функция); пересдача единого экзамена взрослым («Найти действие» → «Пересдать экзамен»: курс
//    сразу, подготовка через gate276, засчитывают лучший балл); запись «Защита диссертации · «тема»» при окончании PhD.
// 2) Дружба 461: темы размолвки «партнёр» и «занятость» (обёртка topic461), мысли 277.1 о друге (источник fr546).
// 3) Мастер-класс за границей (#10): с известности 443 «страна» — окно через шлюз; дело 'mc546' на месяц, гонорар
//    при окончании (как мастер-класс 194 — вне прогноза), педагогика 319 — через реестр 318.
// 4) Вложения II: ремонт своего жилья (renovate378) поднимает его цену; итоги 309 — вложения и ремонт.
const B546={};
for(const k of ['autonomousMonth','monthPath16','finishTask','renovate378','facts309','topic461','candidateList2771',
 'still2771','acts2771','actionCatalog24','sysWhy456','prepWhy299','waitMonth461','transformLife274'])if(typeof window[k]==='function')B546[k]=window[k];
const C546=cfg546,X546=T546;
function wd546(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on546(){return typeof s!=='undefined'&&!!s&&!s.dead&&(!wd546()||!!window.__money546On);}
function t546(){return s?.clock?.ticks??0;}
function fin546(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function h546(k){return typeof h2752==='function'?h2752('546|'+k):.5;}
function m546(v){return typeof money==='function'?money(v):String(Math.round(v));}
function fill546(t,o={},n=null){
 const f=s?.gender==='f';
 return String(t||'').replace(/\[([^\]|]*)\|([^\]]*)\]/g,(m,a,b)=>f?b:a)
  .replace(/<([^>|]*)\|([^>]*)>/g,(m,a,b)=>n==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
function pick546(list,key){return Array.isArray(list)?list[Math.floor(h546('pick|'+key)*list.length)%list.length]:list;}
function st546(){if(!s.money546||typeof s.money546!=='object')s.money546={v:546};return s.money546;}
function given546(p){try{if(typeof given27536==='function')return given27536(p);}catch(e){}return String(p?.name||'').split(' ')[0];}
function person546(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
// Запись: источник money546 в контексте режиссёра (ответ, ключ — весь заголовок).
function rec546(title,text,tag='Учёба'){
 const on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push('money546');
 try{log(title,text,tag);}finally{if(on){const i=ctx277.lastIndexOf('money546');if(i>=0)ctx277.splice(i,1);}}
}
try{if(typeof recordRules277!=='undefined')recordRules277.unshift(['answer',{fn:'money546'}]);}catch(e){}
try{if(typeof cfg478==='object'&&cfg478&&Array.isArray(cfg478.key)&&!cfg478.key.includes('money546'))cfg478.key.push('money546');}catch(e){}

// ======================= 1. Учёба 456 =======================
// Налог со ставки аспиранта по найму. 546 по проверке: ставка 456 — уже «на руки» (k — доля средней месячной зарплаты
// на руки, как все зарплаты игры: economy97 — чистые, налог 266 — только с дела, гонораров и сдачи), поэтому второй раз
// налог не вычитается — иначе договор в de nl no fr выходил на 30% ниже настоящего. В «Финансах» у строки ставки по
// найму — пометка, что налог уже удержан; сумма — прежняя payAt456 (строка, прогноз, зачисление — одна функция).
function phdNote546(L){
 try{
  if(!L||L.minor||!on546()||!Array.isArray(L.inc))return L;
  const P=s.path16?.study?.phd456?.pay;if(!P||!C546.phdTax.kinds.includes(P.kind))return L;
  for(const r of L.inc)if(r&&r.id==='phd456'&&!r.note)r.note=X546.phd.taxNote;
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const bl=lifestyleBase282.lines27514;
 lifestyleBase282.lines27514=function(...a){return phdNote546(bl.apply(this,a));};
}
// Пересдача единого экзамена взрослым.
function exSys546(){try{return typeof cfg456!=='undefined'?cfg456.sys?.[s.country]||null:null;}catch(e){return null;}}
function exName546(){const S=exSys546();return S?.ex||'единый экзамен';}
// 546 по проверке: в заголовках — с заглавной, как у пересдачи 494 («Пересдача · Сунын»).
function exCap546(){const v=exName546();return v.charAt(0).toUpperCase()+v.slice(1);}
// Балл ещё действует (456: cfg456.cut.years лет после экзамена). Не действует — проходного балла с вас уже не спрашивают:
// пересдача тогда только навредит (новый балл снова включит проходной), поэтому её нет.
function exValid546(ex){
 const at=Number.isFinite(+ex?.t)?+ex.t:null;if(at==null)return true;
 let y=2;try{y=fin546(cfg456.cut.years,2);}catch(e){}
 return t546()-at<y*12;
}
// Пересдача 494 (выпускник) или бонус «Года подготовки» 299 — бонусы не складываются (как 494).
function prepBusy546(){
 try{
  if(s.exam494?.re?.st==='on')return 'busy';
  if((s.clock?.tasks||[]).some(t=>t&&t.kind==='prep299'&&!['completed','cancelled'].includes(t.state)))return 'busy';
  const pr=s.path16?.prep299;if(pr&&t546()<fin546(pr.until))return 'prep';
 }catch(e){}
 return '';
}
function retakeFee546(){return Math.round(fin546(c().cost)*C546.retake.fee);}
function retakeTask546(){return (s.clock?.tasks||[]).find(t=>t&&t.kind==='retake546'&&!['completed','cancelled'].includes(t.state))||null;}
function studying546(){const st=s.path16?.study;return !!st&&st.status!=='paused'&&st.status!=='completed';}
function retakeWhy546(){
 const W=X546.retake.why,S=exSys546(),ex=s.school?.final320;
 if(fin546(s.age)<C546.age)return W.age;
 if(!S||!S.cut)return W.sys;
 if(!ex||ex.cc!==s.country||!Number.isFinite(+ex.score))return W.none;
 if(retakeTask546())return W.busy;
 {const pb=prepBusy546();if(pb)return W[pb];}
 if(!exValid546(ex))return W.old;
 if(studying546())return W.study;
 if(fin546(ex.score)>=C546.retake.top)return W.top;
 if(fin546(s.cash)<retakeFee546())return W.money;
 return '';
}
function retakeMenu546(){
 const R=X546.retake,ex=s.school?.final320,fee=retakeFee546(),why=retakeWhy546();
 show(fill546(R.title,{E:exCap546()}),fill546(R.text,{Z:ex?Math.round(fin546(ex.score)):'—'}),[
  {label:fill546(R.go,{X:m546(fee)}),hint:fill546(R.goHint,{M:C546.retake.months,H:C546.retake.hours}),disabled:!!why,why,noTry351:true,fn:()=>startRetake546()},
  {label:R.no,fn:()=>{}}
 ]);
}
function startRetake546(){
 if(retakeWhy546())return false;
 const C=C546.retake,R=X546.retake,ex=s.school.final320,fee=retakeFee546(),label=fill546(R.label,{E:exCap546()});
 const go=()=>{
  if(retakeTask546()||fin546(s.cash)<fee)return;
  if(typeof spend231==='function'){if(!spend231(fee,'Пересдача экзамена'))return;}else s.cash-=fee;
  task16('retake546',label,C.months,{re546:{cc:s.country,old:Math.round(fin546(ex.score)),t0:t546()}},C.hours);
 };
 if(typeof gate276==='function'){if(!gate276({label,hours:C.hours,area:'plans',go}))return false;}
 go();try{save();render();}catch(e){}
 return true;
}
try{if(typeof prepaid27573!=='undefined'&&prepaid27573&&!prepaid27573.retake546)prepaid27573.retake546={back:false,pay:['Пересдача экзамена'],why:X546.retake.noBack};}catch(e){}
function retakeScore546(t){
 const C=C546.retake,ex=s.school?.final320,old=fin546(t.re546?.old,fin546(ex?.score));
 const yrs=ex&&Number.isFinite(+ex.t)?Math.max(0,(t546()-ex.t)/12):0;
 const v=old-Math.min(C.forgetMax,yrs*C.forget)+C.base+C.span*h546('re|'+fin546(t.re546?.t0)+'|'+old);
 return Math.max(0,Math.min(100,Math.round(v)));
}
if(B546.sysWhy456)sysWhy456=function(p,...r){
 const w=B546.sysWhy456.call(this,p,...r);
 try{if(w&&on546()&&fin546(s.age)>=C546.age&&exSys546()?.cut&&!retakeWhy546())return w+X546.retake.cutHint;}catch(e){}
 return w;
};
// 546 по проверке: пока идёт подготовка к пересдаче, «Год подготовки» 299 не начать — бонусы не складываются.
if(B546.prepWhy299)prepWhy299=function(p,...r){
 const w=B546.prepWhy299.call(this,p,...r);
 try{if(w===''&&on546()&&retakeTask546())return X546.retake.why.busy;}catch(e){}
 return w;
};
// Защита диссертации: PhD окончилась (учёба 456 ушла в историю как завершённая).
// 546 по проверке: одно событие — одна запись (480). Учёба 16 в тот же месяц пишет «Диплом получен» — защита дописывается
// к ней; своя запись «Защита диссертации · «тема»» — только если диплома в «Истории» этого месяца нет.
function diplomaRec546(top){
 const L=s.log||[];
 for(let i=0;i<L.length&&i<30;i++){const e=L[i];if(!e||e===top)break;if(e.title==='Диплом получен'&&!e.def546)return e;}
 return null;
}
function defense546(id,ph,merge=false,top=null){
 const e=(s.path16?.educationHistory||[]).find(x=>x&&x.id===id&&x.status==='completed');
 if(!e||e.def546)return false;
 e.def546=1;
 const D=X546.defense,q=ph.sup?person546(ph.sup):null,live=q&&q.alive!==false;
 let text=live?fill546(pick546(D.text,'def|'+id),{S:q.name},q.gender):D.textNoSup;
 if(fin546(ph.pubs)>0)text+=fill546(D.pubs,{N:ph.pubs});
 const d=merge?diplomaRec546(top):null;
 if(d){
  const old=String(d.text??'');d.text=(old?old.replace(/\s+$/,'')+' ':'')+text;d.def546=1;
  const copy=d.timeline88Id!=null?s.timeline88?.events?.[d.timeline88Id]:null;
  if(copy&&copy.text===old)copy.text=d.text;
  return true;
 }
 rec546(fill546(D.title,{P:ph.topic||'Диссертация'}),text);
 return true;
}
window.defense546=defense546;
if(B546.monthPath16)monthPath16=function(...a){
 const st=s?.path16?.study,ph=st?.phd456?{topic:st.phd456.topic,sup:st.phd456.sup,pubs:st.phd456.pubs}:null,id=st?.id,top=s?.log?.[0]??null;
 const out=B546.monthPath16.apply(this,a);
 try{if(on546()&&ph&&id!=null&&s.path16?.study!==st)defense546(id,ph,true,top);}catch(err){console.error(err);}
 return out;
};

// ======================= 3. Мастер-класс за границей =======================
function fameLv546(){try{return typeof fame443==='function'?fin546(fame443(t546())?.lv):0;}catch(e){return 0;}}
function mcTracks546(){
 try{
  if(typeof formats47==='undefined'||typeof teachingProfile194!=='function')return [];
  return Object.keys(formats47).filter(k=>{try{return teachingProfile194(k);}catch(e){return false;}});
 }catch(e){return [];}
}
function mcBusy546(){return (s.clock?.tasks||[]).some(t=>t&&(t.kind==='mc546'||t.kind==='mentoring194')&&!['completed','cancelled'].includes(t.state));}
function mcAway546(t){try{return (typeof heroAway416==='function'&&!!heroAway416(t))||(typeof sickNow92==='function'&&sickNow92());}catch(e){return false;}}
function mcCountries546(){
 let L=Object.keys(typeof cities!=='undefined'?cities:{});
 try{if(typeof liveCountries357==='function')L=liveCountries357(L);}catch(e){}
 return L.filter(cc=>cc!==s.country&&Array.isArray(cities[cc])&&cities[cc].length);
}
function mcMonth546(z,t){
 const C=C546.mc;
 if(fin546(s.age)<C.age||(s.pending||[]).length||mcBusy546()||mcAway546(t))return;
 if(z.mcT!=null&&t-z.mcT<fin546(z.mcGap,C.gap[0]))return;
 const lv=Math.min(3,fameLv546());if(lv<C.lv)return;
 const tracks=mcTracks546();if(!tracks.length)return;
 const fr=typeof freq277==='function'?fin546(freq277('mc546'),1):1;
 if(h546('mc|'+t)>=fin546(C.p[lv])*fr)return;
 const L=mcCountries546();if(!L.length)return;
 const cc=L[Math.floor(h546('mcc|'+t)*L.length)%L.length],city=cities[cc][Math.floor(h546('mcy|'+t)*cities[cc].length)%cities[cc].length];
 const track=tracks[Math.floor(h546('mct|'+t)*tracks.length)%tracks.length];
 const fee=Math.round((typeof mentoringFee194==='function'?mentoringFee194(4):fin546(c().wage)*.005)*fin546(C.feeK[lv],4));
 z.mcT=t;z.mcGap=C.gap[0]+Math.floor(h546('mcg|'+t)*(C.gap[1]-C.gap[0]+1));
 s.pending.push({type:'mc546',mc:{track,cc,city,fee,lv,hc:s.country},t});
}
function mcOpen546(q){
 const done=()=>{if(s.pending[0]===q)s.pending.shift();};
 const skip=()=>{done();try{save();}catch(e){}if(s.pending.length)return resolvePending();if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}try{render();}catch(e){}};
 const M=q?.mc,X=X546.mc;
 if(!on546()||!M||fin546(s.age)<C546.mc.age||mcBusy546()||mcAway546(t546())||t546()-fin546(q.t)>C546.mc.wait||(M.hc&&M.hc!==s.country)||M.cc===s.country)return skip();
 const K=(typeof trackNames46!=='undefined'&&trackNames46[M.track])||M.track,o={C:M.city,K:String(K).toLowerCase(),X:m546(M.fee),H:4};
 const label=fill546(X.label,o);
 show(fill546(X.title,o),fill546(X.text,o),[
  {label:fill546(X.go,o),hint:fill546(X.goHint,o),noTry351:true,fn:()=>{
   done();
   const go=()=>{if(mcBusy546())return;task16('mc546',label,1,{mc546:{...M}},4);};
   if(typeof gate276==='function'){if(gate276({label,hours:4,area:'plans',go}))go();}else go();
   try{save();}catch(e){}
  }},
  {label:X.no,noTry351:true,fn:()=>{done();rec546(X.rec,X.recNo,'Творчество');try{save();}catch(e){}}}
 ]);
}
window.mcOpen546=mcOpen546;
function pedGain546(n){
 try{
  if(typeof sync318==='function'&&typeof ent318==='function'){sync318(null,o=>{const e=ent318(o,'ped');e.a=Math.min(100-fin546(e.p),fin546(e.a)+n);e.pa=Math.max(fin546(e.pa),e.a);e.t=t546();});return;}
 }catch(e){console.error(e);}
 try{if(typeof mentoring194==='function'){const m=mentoring194();m.pedagogy=Math.min(100,fin546(m.pedagogy)+n);}}catch(e){}
}
if(B546.finishTask)finishTask=function(t,...r){
 if(!t||(t.kind!=='mc546'&&t.kind!=='retake546'))return B546.finishTask.call(this,t,...r);
 if(['completed','cancelled','paused'].includes(t.state)||fin546(t.progress)<fin546(t.duration)||(typeof startTask05==='function'&&!startTask05(t)))return;
 const own=f=>{if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}};
 if(t.kind==='mc546'){
  const M=t.mc546||{},X=X546.mc;
  if(s.dead){archiveTask05(t,'cancelled');return;}
  // 546 по проверке: к сроку вас нет дома (служба, стража, больница, поездка — 416) или вы тяжело больны — поездки нет.
  // Гонорар — в деньгах страны, где вас позвали; переехали за это время — как у мастер-класса 194, занятие отменяется.
  if(mcAway546(t546())||(M.hc&&M.hc!==s.country)){archiveTask05(t,'cancelled');own(()=>rec546(fill546(X.title,{C:M.city}),fill546(X.cancel,{C:M.city}),'Творчество'));try{save();}catch(e){}return;}
  const fee=Math.round(fin546(M.fee));
  s.cash+=fee;if(s.clock)s.clock.income=fin546(s.clock.income)+fee;
  pedGain546(C546.mc.ped);
  archiveTask05(t,'completed');
  const good=h546('mcok|'+t.id)<.75;
  own(()=>rec546(fill546(X.title,{C:M.city}),fill546(good?X.done:X.doneLow,{C:M.city,X:m546(fee)}),'Творчество'));
  try{save();}catch(e){}
  return;
 }
 // retake546
 const R=X546.retake,ex=s.school?.final320,old=fin546(t.re546?.old,fin546(ex?.score)),v=retakeScore546(t);
 // 546 по проверке: за время подготовки переехали в другую страну — сдать её экзамен уже негде.
 if(t.re546?.cc&&t.re546.cc!==s.country){archiveTask05(t,'cancelled');own(()=>rec546(R.movedTitle,R.moved));try{save();}catch(e){}return;}
 archiveTask05(t,'completed');
 if(ex&&ex.cc===t.re546?.cc){
  if(v>fin546(ex.score)){ex.prev=Math.round(fin546(ex.score));ex.score=v;ex.t=t546();ex.re546=fin546(ex.re546)+1;}
  own(()=>rec546(fill546(R.title,{E:exCap546()}),fill546(v>old?R.up:R.same,{Y:v,Z:Math.round(old)})));
 }
 try{save();}catch(e){}
};

// ======================= 2. Дружба 461 =======================
// 546 по проверке: друг без работы — только тот, о ком игра правда знает, что он ищет работу (занятие «Поиск работы…»
// или работа снята у взрослого 55/27), а не студент, пенсионер или тот, чьей работы игра ещё не завела (agency55 нет).
function jobless546(p){
 const occ=String(p?.occupation||'');
 if(/поиск работы|без работы/i.test(occ))return true;
 if(/уч[её]б|учится|студент|пенси|декрет|школ/i.test(occ))return false;
 if(p?.bio27)return !p.bio27.job&&!p.bio27.study&&!p.bio27.pension;
 return !!p?.agency55&&!p.agency55.job&&!p.agency55.pension;
}
// Последнее настоящее касание (275.27 без запасного «этот год» по lastVisit): встреча, звонок, письмо.
function touchT546(p){let v=-Infinity;for(const x of [p?.social17?.last,p?.contactTick05,p?.personalLast27527,p?.return27527])if(Number.isFinite(x))v=Math.max(v,x);return v;}
function madeUp546(p){const m=p?.fr461;return !!m&&Number.isFinite(+m.qt)&&touchT546(p)>+m.qt;}
if(B546.topic461)topic461=function(p,t,...r){
 const base=B546.topic461.call(this,p,t,...r);
 if(base||!on546()||!p)return base;
 try{
  const F=C546.fr,quiet=typeof quiet461==='function'?quiet461(p,t):0;
  const P=typeof currentPartner==='function'?currentPartner():null;
  if(P&&P.id!==p.id&&Number.isFinite(+P.partnerSince)&&s.year-P.partnerSince<=F.partnerYears&&quiet>=F.quiet)return 'partner546';
  if(s.job&&quiet>=F.jobQuiet){
   if(fin546(s.workHours)>=F.jobHours)return 'job546';
   if(jobless546(p)&&fin546(p.age)<62&&fin546(p.age)>=20)return 'jobF546';
  }
 }catch(e){console.error(e);}
 return base;
};
try{
 if(typeof T461!=='undefined'&&T461.q?.text){
  const Q=T461.q.text,F=X546.fr;
  for(const [k,v] of [['partner546',F.partner],['job546',F.job],['jobF546',F.jobFriend]])
   if(!Object.getOwnPropertyDescriptor(Q,k))Object.defineProperty(Q,k,{get:()=>on546()?v:undefined,enumerable:false,configurable:true});
 }
}catch(e){}
// 546 по проверке: мысль «позвонить первым» ведёт во «Встречи» — если после размолвки вы правда встретились, позвонили
// или написали (275.27), к концу «Дать время» дружба не кончается: размолвка сходит на нет (прежняя запись 461 «calm»).
if(B546.waitMonth461)waitMonth461=function(t,...r){
 try{
  if(on546())for(const p of s.people||[]){
   const m=p?.fr461;if(!m?.qw||t<m.qw||p.alive===false||!madeUp546(p))continue;
   delete m.qw;
   if(typeof rec461==='function'&&typeof fill461==='function'&&typeof X461!=='undefined'){const o={N:given546(p)};rec461(fill461(X461.q.rec.calm[0],o,p.gender),fill461(X461.q.rec.calm[1],o,p.gender));}
  }
 }catch(e){console.error(e);}
 return B546.waitMonth461.call(this,t,...r);
};
// Мысли о друге.
function frCands546(){
 const out=[],F=C546.fr.think,t=t546();if(!on546()||fin546(s.age)<18)return out;
 for(const p of s.people||[]){
  if(!p||p.alive===false||p.role!=='Друг'||!p.fr461||p.fr461.end)continue;
  const m=p.fr461,quiet=typeof quiet461==='function'?quiet461(p,t):0;
  let kind=null;
  if(m.qw&&t<m.qw){if(t-fin546(m.qt,t)>=F.wait&&!madeUp546(p))kind='wait';}
  else if(Array.isArray(m.h)&&m.h.length&&t-m.h[m.h.length-1]<=F.helped&&quiet>=F.helpedQuiet)kind='helped';
  if(!kind)continue;
  out.push({src:'fr546',key:'fr546:'+p.id,w:1,make:()=>({text:fill546(pick546(kind==='wait'?X546.fr.thWait:X546.fr.thHelped,'th|'+p.id+'|'+t),{N:given546(p)},p.gender),pid:p.id,k546:kind})});
 }
 return out;
}
if(B546.candidateList2771)candidateList2771=function(...a){
 const out=B546.candidateList2771.apply(this,a);
 try{if(Array.isArray(out)&&on546()&&s&&!s.dead)out.push(...frCands546());}catch(e){console.error(e);}
 return out;
};
if(B546.still2771)still2771=function(cur,...a){
 if(cur?.src!=='fr546')return B546.still2771.call(this,cur,...a);
 try{const p=person546(cur.pid);if(!p||p.alive===false||p.role!=='Друг'||!p.fr461||p.fr461.end)return false;
  return cur.k546==='wait'?!!p.fr461.qw&&t546()<p.fr461.qw&&!madeUp546(p):(typeof quiet461==='function'?quiet461(p,t546())>=1:true);}catch(e){return false;}
};
if(B546.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='fr546')return B546.acts2771.call(this,cur,...a);
 const p=person546(cur.pid);
 if(!p||p.alive===false||typeof meetingsMenu53!=='function')return [];
 return [{label:fill546(X546.fr.btn,{N:given546(p)}),fn:()=>{try{if(typeof answered27536==='function')answered27536(cur);}catch(e){}meetingsMenu53(p.id);}}];
};

// ======================= 4. Вложения II =======================
function ownHome546(){
 const h=s.housing;if(!h||h.mode!=='own')return null;
 const p=(s.properties||[]).find(x=>x&&x.id===h.propertyId);
 return p&&!p.share274&&fin546(p.price)>0?p:null;
}
if(B546.renovate378)renovate378=function(v,...r){
 const p=on546()?ownHome546():null,top=s?.log?.[0];
 const ok=B546.renovate378.call(this,v,...r);
 try{
  if(ok&&p&&typeof propertyValue==='function'){
   const k=propertyValue(p)/fin546(p.price,1);
   if(k>0){
    const add=fin546(v)*C546.ren.k;
    p.price=fin546(p.price)+add/k;p.ren546=fin546(p.ren546)+1;
    const z=st546();z.ren=fin546(z.ren)+1;
    const f=s.log&&s.log[0]!==top?s.log[0]:null;
    if(f)f.text=String(f.text||'')+fill546(X546.ren.add,{X:m546(add)});
   }
  }
 }catch(e){console.error(e);}
 return ok;
};
// «2 раза», «5 раз».
function times546(n){const W=X546.fin.times,a=Math.abs(n)%100,b=a%10;return n+' '+(a>10&&a<20?W[2]:b===1?W[0]:b>=2&&b<=4?W[1]:W[2]);}
// Учёт вложений для итогов: месяцы с вложениями и пик в месяцах расходов (без валюты).
function invMonth546(z){
 let v=0;try{if(typeof value378==='function'&&s.invest378)v=fin546(value378());}catch(e){v=0;}
 if(!(v>0))return;
 const mc=fin546(c().cost)/12;if(!(mc>0))return;
 const inv=z.inv||(z.inv={m:0,pk:0});
 inv.m+=1;inv.pk=Math.max(fin546(inv.pk),Math.round(v/mc*10)/10);
}
if(B546.facts309)facts309=function(L,...rest){
 const out=B546.facts309.call(this,L,...rest);
 try{
  const z=L?.H?.money546;
  if(!L?.child&&Array.isArray(out)&&z){
   const cap=x=>typeof f309cap==='function'?f309cap(x):x;
   const inv=z.inv;
   if(inv&&fin546(inv.m)>=C546.fin.invMonths&&fin546(inv.pk)>=C546.fin.peakMin){
    const yrs=Math.round(inv.m/12),L1=typeof years==='function'?years(yrs):yrs+' лет';
    out.push({k:'invest546',v:inv.pk,score:Math.round((.8+Math.min(.7,inv.pk/120))*100)/100,text:cap(fill546(X546.fin.inv,{L:L1,M:Math.round(inv.pk)}))});
   }
   if(fin546(z.ren)>=2)out.push({k:'ren546',v:z.ren,score:.75,text:cap(fill546(X546.fin.ren,{N:times546(z.ren)}))});
   out.sort((x,q)=>q.score-x.score||String(x.k).localeCompare(String(q.k)));
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= Месяц и прочее =======================
function month546(){
 if(!on546()||!s.clock)return;
 const t=t546(),z=st546();
 if(z.mt===t)return;
 z.mt=t;
 invMonth546(z);
 mcMonth546(z,t);
}
if(B546.autonomousMonth)autonomousMonth=function(...a){
 const out=B546.autonomousMonth.apply(this,a);
 try{month546();}catch(e){window.__err546=String(e&&e.stack||e);console.error(e);}
 return out;
};
if(B546.actionCatalog24)actionCatalog24=function(...a){
 const list=B546.actionCatalog24.apply(this,a);
 try{
  if(on546()&&Array.isArray(list)&&fin546(s.age)>=C546.age&&exSys546()?.cut&&s.school?.final320){
   const R=X546.retake;
   list.push({id:'retake546',group:R.group,label:R.action,keywords:R.kw,reason:retakeWhy546()===R.why.money?'':retakeWhy546(),fn:()=>retakeMenu546()});
  }
 }catch(e){console.error(e);}
 return list;
};
if(B546.transformLife274)transformLife274=function(F,O,...r){
 const out=B546.transformLife274.call(this,F,O,...r);
 try{if(F&&F!==O)delete F.money546;}catch(e){}
 return out;
};
