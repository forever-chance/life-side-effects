/* 516 «Конкретика: что именно случилось» (просьба владелицы 25.12: «пересмотри все слишком размытые формулировки, где
   герой может что-то молча и понял, но игрок ниче не понял»; тексты — fixes516-data.js, опись — docs/plans/texts/vague-516.md).
   Только слова. Запись проходит весь прежний путь (режиссёр, лента, продолжения, 487 видят прежний текст), а потом текст
   новой записи заменяется или дописывается тем, что игра знает в эту минуту: имя, название лагеря или секции, сумма,
   которую правда списали (или не вернули), месяц, до которого что-то держится, что изменилось в отношениях.
   Заголовки записей, подписи кнопок, порядок вариантов, деньги, отношения, s — не меняются (кроме текста записи
   и её копии в «Траектории», и отметки e.v516). Контекст — память страницы Z516 на время вызова прежних функций.
   Подсказки кнопок — только числа из той же формулы, что исход (лагерь 307: camps307Cfg.stayAfterCall).
   Под navigator.webdriver — только с window.__fix516On (без флага s побайтово как без файлов). */
const B516={log:log};
const Z516={c:null,job:null,nan:null,nanDone:null};
function on516(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix516On;}catch(e){return false;}}
function with516(k,o,fn){const prev=Z516.c;Z516.c=Object.assign({k,up:prev},o||{});try{return fn();}finally{Z516.c=prev;}}
function ctx516(k){for(let c=Z516.c;c;c=c.up)if(c.k===k)return c;return null;}
function fill516(t,o={}){
 const fem=p=>!!p&&(p.gender==='f'||p.sex38==='f');
 return String(t??'')
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>fem(o.p)?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>fem(o.q)?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:String(o[k]));
}
function m516(v){try{return typeof money==='function'?money(v):String(Math.round(v));}catch(e){return String(Math.round(v||0));}}
function mon516(t){try{if(typeof month273==='function'&&typeof monthOf273!=='undefined')return month273(t,monthOf273);}catch(e){}return null;}
function pct516(p){try{if(typeof pct436==='function')return pct436(p);}catch(e){}return Math.round(Math.max(0,Math.min(1,p))*100)+'%';}
function yrs516(n){try{if(typeof years==='function')return years(n);}catch(e){}return n+' г.';}
function tick516(){return s?.clock?.ticks??0;}
function nm516(p){let n='';try{n=typeof given27536==='function'?given27536(p):'';}catch(e){n='';}return n||String(p?.name||'');}
function hasName516(e,name){return !!name&&(String(e.title).includes(name)||String(e.text).includes(name));}
function stay516(m){const n=Math.max(0,Math.round(m||0));if(n<12)return n<=1?'месяц':n+' мес.';const y=Math.floor(n/12),r=n%12;return yrs516(y)+(r?' и '+r+' мес.':'');}

// ---------- Подробности по видам ----------
function campByName516(name,pred){const L=s?.family54?.camps||[];for(let i=L.length-1;i>=0;i--){const cp=L[i];if(cp?.v307&&cp.v307.name===name&&pred(cp))return cp;}return null;}
function heroPlan516(pred){const L=s?.camps307?.hero?.plans||[];for(let i=L.length-1;i>=0;i--)if(pred(L[i]))return L[i];return null;}
function kidText516(c){
 const q=c.q,p=c.p||(q&&typeof living==='function'?living(q.person):null),choice=c.choice;
 if(!q||!p)return null;
 const K=T516.kid,o={p,N:p.name},personal=['comingout','introduce','caught'].includes(q.kind);
 if(q.kind==='club'){const cl=clubsCatalog19?.[q.type];if(!cl)return null;o.X=cl.name;o.M=m516(c0516()*cl.fee);}
 if(q.kind==='friends'){const f=s.people.find(x=>x.id===q.friend);if(!f)return null;o.F=f.name;}
 if(q.kind==='camp'){try{o.X=K.camps[q.campKind]||'смена';o.M=m516(campQuote54(q.campKind,q.country));if(q.campKind==='abroad'&&countries?.[q.country])o.X+=', '+countries[q.country].name;}catch(e){return null;}}
 if(q.kind==='pet'){o.X=K.pets[q.petKind];if(!o.X)return null;}
 if(q.kind==='skip'){const m=(p.child55?.clubs||[]).find(x=>x.id===q.club),cl=m&&clubsCatalog19?.[m.type];o.X=cl?fill516(K.skipClub,{X:cl.name}):K.skipDay;}
 if(['introduce','caught'].includes(q.kind)){const f=s.people.find(x=>x.id===q.partner);if(!f)return null;o.F=f.name;o.q=f;}
 const ask=K.ask[q.kind];if(!ask)return null;
 let res='';
 if(choice==='forbid')res=q.result==='didAnyway'&&K.anyway[q.kind]?K.anyway[q.kind]:personal?K.forbidP:K.forbid;
 else if(choice==='discuss')res=personal?K.discussP:K.discuss;
 else if(choice==='support')res=K.support[q.kind]||'';
 if(!res)return null;
 return fill516(ask+res,o);
}
function c0516(){try{return c().cost;}catch(e){return 0;}}
function selfAdd516(c){
 const K=c.K,it=c.it||{},q=it.q||{},S=T516.self;
 if(K?.ref==='job'&&q.vacancy){const v=q.vacancy;return fill516(S.job,{X:v.title,E:v.employer?fill516(S.emp,{E:v.employer}):'',M:m516(v.salary)});}
 if(K?.ref==='career'&&q.title&&q.salary!=null){return fill516(S.career[q.kind]||S.career.any,{X:q.title,M:m516(q.salary),O:m516(q.oldSalary)});}
 if(K?.ref==='study'&&q.program!=null){const p=typeof prog16==='function'?prog16(q.program):null;if(!p)return null;let name='';try{name=p.name||programName26(p);}catch(e){name=p.name||'';}const u=(typeof universities16!=='undefined'&&Array.isArray(universities16))?universities16.find(x=>x.id===p.university):null;const parts=[name&&'«'+name+'»',u?.name,p.city].filter(Boolean);return parts.length?fill516(S.study,{X:parts.join(', ')}):null;}
 return null;
}
function selfWho516(c,e){try{const P=typeof person382==='function'?person382(c.it):null;if(P?.name&&!hasName516(e,P.name))return fill516(T516.self.who,{N:P.name});}catch(err){}return null;}
function quitText516(e){
 const x=s?.path16?.experience?.employment||[],last=x[x.length-1],j=Z516.job;
 if(!last||last.end!==tick516())return null;
 if(!j||j.title!==last.title)return null;
 const co=j.company18,months=co?.months!=null?co.months:Math.round((j.tenure||0)*12);
 return fill516(T516.work.quit,{X:j.title,E:co?.name?fill516(T516.work.quitE,{E:co.name}):'',Y:stay516(months),M:m516(j.salary)});
}
function declinedText516(){
 const L=s?.job?.company18?.offers||[];let o=null;
 for(let i=L.length-1;i>=0;i--){const x=L[i];if(x.status==='declined'&&x.kind!=='conditions21'&&x.expires>=tick516()){o=x;break;}}
 if(!o||o.salary==null)return null;
 const W=T516.work.declined;return fill516(W[o.kind]||W.any,{X:o.title,Y:o.oldTitle||o.title,D:o.department||'',M:m516(o.salary),O:m516(o.oldSalary)});
}
function dateWhy516(t){
 const p=t&&typeof candidate18==='function'?candidate18(t.candidateId):null;
 if(!p||!p.name)return null;const W=T516.people.why;
 let w=W.other;
 if(p.alive===false)w=W.gone;
 else if(typeof currentPartner==='function'&&currentPartner())w=W.taken;
 else if(p.married||p.unavailable18||p.agency55?.partner)w=W.theirs;
 else if(p.country!==s.country||(p.city18&&p.city18!==residenceCity()))w=W.moved;
 return fill516(T516.people.dateCancel,{N:p.name,W:w});
}
function occText516(t,e){
 const q=(s?.events54?.invitations||[]).find(x=>x.id===t.occasion54);if(!q)return null;
 const h=s.people.find(p=>p.id===q.host),P=T516.people;
 let txt=P.occasion[q.kind]||P.occasion.any;
 if(h?.name)txt+=fill516(P.occHost,{N:h.name,p:h});
 if(q.paid)txt+=P.occPaid;else if(q.fee>0)txt+=fill516(P.occFee,{M:m516(q.fee)});
 return txt+P.occMood;
}
function petsHome516(){
 const t=(s?.travel52?.trips||[]).find(x=>x.journey57?.returned===tick516()&&x.journey57.careStatus==='completed');
 const j=t?.journey57;if(!j?.pets?.length)return null;
 const names=[],helpers=[];
 for(const plan of j.pets){const p=(s.pets||[]).find(x=>x.id===plan.pet);if(p?.name)names.push(p.name);if(plan.mode==='relative'){const h=s.people.find(x=>x.id===plan.helper);if(h&&!helpers.includes(h))helpers.push(h);}}
 if(!names.length)return null;
 const h=helpers[0],F=T516.family;
 return fill516(F.petsHome,{X:names.join(', '),H:h?fill516(F.petsHelper,{F:h.name,q:h}):''});
}

// ---------- Правила: [ключ, заголовок, текст (или null), что сделать] ----------
// Возвращают новый текст целиком ({t}) или дописку ({a}); null — запись не трогаем.
const R516=[
 ['camp.early',/^Домой раньше · /,null,e=>{const c=ctx516('campEarly');if(!c?.cp||!c.p)return null;const no=c.p.camps307?.no,D=no!=null?mon516(no):null;if(!D||!(c.cp.fee>0))return null;return {t:fill516(T516.camp.early,{p:c.p,N:nm516(c.p),X:c.cp.v307.name,M:m516(c.cp.fee),D})};}],
 ['camp.noMoney',/^Смена отменена · /,/^На смену «(.+?)» в месяц отъезда не хватило денег\./,(e,m)=>{const cp=campByName516(m[1],x=>x.status==='cancelled'&&x.reason==='money');const p=cp&&s.people.find(x=>x.id===cp.child);if(!cp||!p)return null;return {t:fill516(T516.camp.noMoney,{p,N:nm516(p),X:m[1],M:m516(cp.fee)})};}],
 ['camp.heroEarly',/^Домой раньше$/,null,()=>{const pl=heroPlan516(x=>x.call==='took'&&x.ended===tick516());return pl?.fee>0?{a:fill516(T516.camp.heroEarly,{M:m516(pl.fee)})}:null;}],
 ['camp.heroRefused',/^Звонок домой$/,null,()=>{const pl=heroPlan516(x=>x.call==='sulk'&&x.status==='away');const d=pl&&pl.ends!=null?mon516(pl.ends-1):null;return d?{a:fill516(T516.camp.heroRefused,{X:pl.name,D:'конца '+d})}:null;}],
 ['kid.talk',/: поговорили$/,null,e=>{const c=ctx516('kid');if(!c)return null;const t=kidText516(c);return t?{t}:null;}],
 ['self',/^Вы решили сами · /,null,e=>{const c=ctx516('self');if(!c)return null;const a=selfAdd516(c)||selfWho516(c,e);return a?{a}:null;}],
 ['work.declined',/^Предложение отклонено$/,/^Условия работы не изменились\./,()=>{const t=declinedText516();return t?{t}:null;}],
 ['work.quit',/^(Вы покинули компанию|Увольнение)$/,/^(История, дипломы и опыт сохранены\.|Опыт сохранен\. Постоянный доход прекратился\.)/,e=>{const t=quitText516(e);return t?{t}:null;}],
 ['work.overtime',/^Проект завершен без исполнения$/,null,()=>{const c=ctx516('task');return c?.t?.label?{t:fill516(T516.work.overtime,{X:c.t.label})}:null;}],
 ['work.contract',/^Договор продлён$/,/^Ещё 12 месяцев\./,()=>{const q=s?.job?.contract45,d=q?.until!=null?mon516(q.until-1):null;return d?{t:fill516(T516.work.contract,{D:'конца '+d})}:null;}],
 ['work.answer',/^Получен ответ работодателя$/,null,()=>{const L=s?.path16?.jobApplications||[];const a=[...L].reverse().find(x=>String(x.id).startsWith('legacy-offer')&&x.status==='offered');const d=a&&mon516(a.expires-1);return a?.vacancy&&d?{t:fill516(T516.work.answer,{X:a.vacancy.title,M:m516(a.vacancy.salary),D:'конца '+d})}:null;}],
 ['buy.invite',/^Приглашение не отправлено$/,null,()=>{const c=ctx516('cmd');const p=c?.t?.payload&&s.people.find(x=>x.id===c.t.payload.id);return p?.name?{t:fill516(T516.buy.invite,{N:p.name})}:null;}],
 ['people.date',/^Встреча отменена$/,/^Обстоятельства изменились, отношения не начались\./,()=>{const c=ctx516('task');const t=c?.t&&dateWhy516(c.t);return t?{t}:null;}],
 ['people.planGone',/^План больше не выполним$/,null,()=>{const c=ctx516('task');const t=c?.t,p=t&&s.people.find(x=>x.id===t.targetId);return t?.label&&p?.name?{t:fill516(T516.people.planGone,{X:t.label,N:p.name,p})}:null;}],
 ['people.visit',/^Визит не состоялся$/,null,()=>{const c=ctx516('task');const q=c?.t?.visitLocal62,p=q&&s.people.find(x=>x.id===q.person);return p?.name?{t:fill516(T516.people.visitFail,{N:p.name,C:q.city})}:null;}],
 ['people.occasion',/ · /,/^Провели время вместе\.$/,()=>{const c=ctx516('task');const t=c?.t;if(t?.kind!=='occasion54')return null;const x=occText516(t);return x?{t:x}:null;}],
 ['family.move',/^Семья отложила переезд$/,null,()=>{const c=ctx516('fam');const m=c?.m;if(!m)return null;let sum=0;try{const k=fxRate86(m.paymentCountry||m.from);for(const p of m.parts||[])sum+=(p.amount||0)*k;}catch(e){return null;}const C=countries?.[m.country]?.name;return C&&sum>0?{t:fill516(T516.family.move,{C,M:m516(sum)})}:null;}],
 ['family.nanny',/^Няня на паузе$/,null,()=>{const z=s?.family54;if(!z||!Z516.nan)return null;Z516.nanDone??=[];const n=(z.nannies||[]).find(x=>x.status==='paused'&&Z516.nan.includes(x.id)&&!Z516.nanDone.includes(x.id));const p=n&&s.people.find(x=>x.id===n.child);if(!p?.name)return null;Z516.nanDone.push(n.id);let fee=0;try{fee=nannyFee54(n.hours);}catch(e){return null;}return {t:fill516(T516.family.nanny,{N:p.name,M:m516(fee)})};}],
 ['family.litter',/^Помёт больше не ожидается$/,null,()=>{const L=s?.petFamily79?.litters||[];const l=[...L].reverse().find(x=>x.status==='closed'&&!x.externalMother&&x.due<=tick516());const p=l&&(s.pets||[]).find(x=>x.id===l.mother);return p?.name?{t:fill516(T516.family.litter,{K:p.name})}:null;}],
 ['family.pets',/^После поездки: питомцы дома$/,null,()=>{const t=petsHome516();return t?{t}:null;}],
 ['docs.move',/^Переезд отложен$/,/^Основание или разрешение больше не действует\./,()=>{const c=ctx516('move')||ctx516('task');const t=c?.t;const C=t&&countries?.[t.country]?.name;if(!C||!t.city)return null;const B=T516.docs.basis;return {t:fill516(T516.docs.move,{C,X:t.city,W:B[t.basis]||B.any})};}],
 ['docs.studyPermit',/^Учебный ВНЖ продлён$/,null,()=>{const c=ctx516('task');const x=s?.path16;const a=c?.t&&(x?.permitApplications||[]).find(y=>y.id===c.t.application);const p=a&&(x.permits||[]).find(y=>y.documentId45===a.renewDocument45);const d=p?.expires!=null?mon516(p.expires-1):null;return d?{t:fill516(T516.docs.studyPermit,{D:'конца '+d})}:null;}],
 ['docs.scholarship',/^Заявка на стипендию закрыта$/,null,()=>{const W=T516.docs.scholarshipWhy;const tr=s?.studyTrack;return {t:fill516(T516.docs.scholarship,{W:tr&&tr.financed?W.paid:W.other})};}],
 ['incident.late',/^Помощь организована с задержкой$/,null,()=>{const j=s?.incidents56?.injury;const d=j?.ends!=null?mon516(j.ends-1):null;return d?{t:fill516(T516.incident.late,{D:'конца '+d})}:null;}],
 ['teen.caught',/^Поймали$/,/^Завуч нашла вас с компанией за гаражами\. Пока ничего не решено, но родителям, скорее всего, позвонят\./,(e,m)=>({t:T516.teen.caught+e.text.slice(m[0].length)})],
 ['incident.bike',/^Ответ на заявление$/,null,()=>{const L=s?.incidents56?.events||[];const q=[...L].reverse().find(x=>x.kind==='bikeTheft'&&x.followed);let v=null;try{v=q&&vehicle56(q.vehicle);}catch(e){}let name=null;try{name=v&&vehicleModel56(v.model)?.name;}catch(e){}return name?{t:fill516(T516.incident.bike,{X:name})}:null;}]
];
// «Имя больше нет» в записях других сборок — перестроить, не склоняя имя: «Нина умерла» (пол — по человеку из s.people).
function goneWho516(name){
 const L=(s?.people||[]).filter(p=>p&&(p.name===name||nm516(p)===name));
 if(!L.length)return 'none';
 const dead=L.filter(p=>p.alive===false),pool=dead.length?dead:L;
 const g=new Set(pool.map(p=>p.gender==='f'?'f':'m'));
 return g.size===1?[...g][0]:null;
}
function dead516(e){
 const text=String(e.text??'');
 if(!/ больше нет/.test(text))return false;
 let next=text;
 if(e.title==='Не стало питомца'){const m=/^(.+?): (.+?) больше нет\./.exec(next);if(m&&!/питомц/.test(m[2]))next=fill516(T516.petGone,{N:m[1],K:m[2]})+next.slice(m[0].length);}
 else next=next.replace(/(^|: |\. |, )([А-ЯЁ][^.:,—«»]{0,60}?) больше нет(?=[.\s—,]|$)/g,(all,pre,name)=>{
  if(/^(этого|того|его|её|их|человека|питомца|денег|мамы|папы|вас|места)/i.test(name))return all;
  const g=goneWho516(name),G=T516.gone;
  if(g==='none'&&!String(e.title).endsWith(' · '+name))return all;
  return pre+fill516(g==='f'?G.f:g==='m'?G.m:G.any,{N:name});
 });
 if(next===text)return false;
 e.text=next;e.v516??='gone';
 const copy=e.timeline88Id!=null?s.timeline88?.events?.[e.timeline88Id]:null;
 if(copy&&copy.text===text)copy.text=next;
 return true;
}
function swap516(e){
 const text=String(e.text??'');
 for(const [key,head,re,make] of R516){
  if(!head.test(String(e.title)))continue;
  const m=re?re.exec(text):null;
  if(re&&!m)continue;
  let r=null;try{r=make(e,m);}catch(err){r=null;}
  if(!r)continue;
  const next=r.t!=null?r.t:text+r.a;
  if(!next||next===text)continue;
  e.text=next;e.v516=key;
  const copy=e.timeline88Id!=null?s.timeline88?.events?.[e.timeline88Id]:null;
  if(copy&&copy.text===text)copy.text=next;
  return true;
 }
 return false;
}
log=function(title,text,...rest){
 if(on516()&&s?.job)Z516.job=s.job;
 const head=s?.log?.[0],out=B516.log.call(this,title,text,...rest);
 if(on516()&&s)try{const e=s.log?.[0];if(e&&e!==head&&!e.v516){swap516(e);dead516(e);}}catch(err){console.error(err);}
 return out;
};

// ---------- Контекст: обёртки прежних функций (только память страницы) ----------
function wrap516(name,mk){try{const f=globalThis[name];if(typeof f!=='function')return;B516[name]=f;globalThis[name]=mk(f);}catch(e){console.error(e);}}
wrap516('respondChild55',f=>function(id,choice,...r){if(!on516())return f.call(this,id,choice,...r);const q=s?.childhood55?.requests?.find(x=>x.id===id);const p=q&&living(q.person);return with516('kid',{q,p,choice},()=>f.call(this,id,choice,...r));});
wrap516('takeHome307',f=>function(cp,p,...r){if(!on516())return f.call(this,cp,p,...r);return with516('campEarly',{cp,p},()=>f.call(this,cp,p,...r));});
wrap516('executeCommand05',f=>function(t,...r){if(!on516())return f.call(this,t,...r);return with516('cmd',{t},()=>f.call(this,t,...r));});
wrap516('finishTask',f=>function(t,...r){if(!on516())return f.call(this,t,...r);return with516('task',{t},()=>f.call(this,t,...r));});
wrap516('finishMove16',f=>function(t,...r){if(!on516())return f.call(this,t,...r);return with516('move',{t},()=>f.call(this,t,...r));});
wrap516('completeFamilyMove17',f=>function(t,...r){if(!on516())return f.call(this,t,...r);let m=null;try{m=s?.family17?.familyMove||null;}catch(e){}return with516('fam',{m},()=>f.call(this,t,...r));});
wrap516('childcarePay54',f=>function(...r){if(!on516())return f.apply(this,r);try{Z516.nan=(s?.family54?.nannies||[]).filter(n=>n.status==='active').map(n=>n.id);Z516.nanDone=[];}catch(e){}return f.apply(this,r);});
wrap516('record382',f=>function(K,it,res,...r){
 if(!on516())return f.call(this,K,it,res,...r);
 const out=with516('self',{K,it,res},()=>f.call(this,K,it,res,...r));
 // Цепочка «оффер → выход на работу» пишется позже (flushChain382) — подробности дописываются к её тексту сразу.
 try{const ch=s?.char382?.chain;if(ch&&!ch.v516&&it?.q?.id!=null&&ch.id===it.q.id){const a=selfAdd516({K,it,res});if(a){ch.text+=a;ch.v516=1;}}}catch(e){}
 return out;
});
// Снимок работы до нажатия «Уволиться» (запись пишется уже без s.job) — при отрисовке, только чтение.
if(typeof render==='function'){const r0=render;render=function(...a){if(on516()&&s?.job)Z516.job=s.job;return r0.apply(this,a);};}

// ---------- Подсказки кнопок: что будет, числами из той же формулы ----------
wrap516('callWin307',f=>function(q,...r){
 const w=f.call(this,q,...r);
 if(!w||!on516())return w;
 try{
  const cp=(s.family54?.camps||[]).find(x=>x.id===q.campId),p=living(q.personId);
  const base=camps307Cfg.stayAfterCall,o=w.opts||[],T=T516.camp;
  if(o[0]&&!o[0].disabled)o[0].hint=fill516(T.takeHint,{p,M:m516(cp.fee)});
  if(o[1])o[1].hint=fill516(T.staffHint,{p,P:pct516(Math.min(1,base+.15))});
  if(o[2])o[2].hint=fill516(T.stayHint,{p,P:pct516(base)});
 }catch(e){}
 return w;
});
wrap516('childRequestMenu55',f=>function(id,...r){
 if(!on516())return f.call(this,id,...r);
 const q=s?.childhood55?.requests?.find(x=>x.id===id);
 if(!q||q.kind==='illness')return f.call(this,id,...r);
 const old=show,K=T516.kid,personal=['comingout','introduce','caught'].includes(q.kind);
 show=function(title,text,opts,...rr){
  try{
   if(Array.isArray(opts)){
    const at=re=>opts.find(o=>o&&re.test(String(o.label||'')));
    const sup=at(/^(Разрешить и организовать|Разрешить один перерыв|Выслушать и поддержать)$/),dis=at(/^Обсудить и отложить решение$/),fb=at(/^(Отказать|Отвергнуть разговор)$/);
    if(sup){const add=q.kind==='club'&&clubsCatalog19?.[q.type]&&!sup.hint?fill516(K.hintClub,{M:m516(c0516()*clubsCatalog19[q.type].fee)}):K.hintSupport;sup.hint=sup.hint?sup.hint+' · '+add:add;}
    if(dis&&!dis.hint)dis.hint=K.hintDiscuss;
    if(fb)fb.hint=(fb.hint||'')+(personal?K.hintForbidP:K.hintForbid);
   }
  }catch(e){}
  return old.call(this,title,text,opts,...rr);
 };
 try{return f.call(this,id,...r);}finally{show=old;}
});

// ---------- Подростковые пробы 289: что было в прошлый раз и чем грозит (числа — из child289Cfg, как в doTry289) ----------
function nth516(n){const T=T516.teen;n=Math.max(1,Math.round(n||1));if(n===1)return T.nthFirst;return n<=5?fill516(T.nthWord,{X:T.nth[n-1]}):fill516(T.nthNum,{X:n});}
function teenFound516(scene,kind,first){
 const F=child289Cfg.found;
 if(kind==='smoke'){if(scene==='try-02')return F.base;return scene==='try-01'?.15+.85*F.smell:F.smell;}
 const sick=first?.2:.15;return sick*F.sick+(1-sick)*F.base;
}
function teenHabit516(kind){
 const T=T516.teen;let h=null;try{h=habits78()[kind];}catch(e){h=null;}
 const t=tick516(),win=child289Cfg.habit.teenWindow;
 const repeated=!!h&&h.used!=null&&t-h.used<=win&&(h.strength||0)>0;
 const next=repeated?(h.strength||0)+1:Math.max(h?.strength||0,1);
 if(next<=1&&!repeated)return T.habitOne;
 const o={V:T.verb[kind],H:T.noun[kind]};
 if(next>=3)return fill516(T.habitNow,o);
 const left=3-next;return fill516(T.habitLeft,Object.assign(o,{L:left===1?'одна такая проба':'две такие пробы'}));
}
wrap516('winTry289',f=>function(q,...r){/* окно открывает таблица win289 (ниже ей подставлена эта обёртка) */
 const w=f.call(this,q,...r);
 if(!w||!on516()||!q)return w;
 try{
  const T=T516.teen,st=s.child289||{},tr=st.tries?.[q.kind],first=!tr?.n,o=w.opts||[],N=q.personId?living(q.personId):null;
  const P=pct516(teenFound516(q.scene,q.kind,first));
  const join=(a,b)=>a?a+' · '+b:b;
  if(q.scene==='try-06'&&tr?.last!=null){
   let when='';try{when=typeof dIn367==='function'?dIn367(tr.last):'';}catch(e){when='';}
   const out=T.out[tr.out];
   if(when&&N)w.text=out?fill516(T.again,{p:N,N:nm516(N)||N.name,W:when,O:out,K:nth516(tr.n)}):fill516(T.againNoOut,{p:N,N:nm516(N)||N.name,W:when,X:T.what[q.kind]});
   if(o[0])o[0].hint=teenHabit516(q.kind)+' · '+fill516(T.found,{P:pct516(teenFound516('try-06',q.kind,false))});
   if(o[1])o[1].hint=T.without;
  }
  if(q.scene==='try-01'&&o[0])o[0].hint=fill516(T.h01,{P})+' · '+teenHabit516('smoke');
  if(q.scene==='try-02'&&o[0])o[0].hint=T.h02+' · '+teenHabit516('smoke')+' · '+fill516(T.found,{P});
  if(q.scene==='try-03'&&o[0])o[0].hint=T.h03+' · '+fill516(T.found,{P})+' · '+teenHabit516('drink');
  if(q.scene==='try-04'&&o[0])o[0].hint=join(o[0].hint,fill516(T.found,{P})+' · '+teenHabit516('drink'));
 }catch(e){}
 return w;
});
// Окна очереди 307 и 289 открываются через таблицы win307 / win289, где лежит прежняя функция, — подставить обёртки.
try{if(typeof win307==='object'&&win307&&B516.callWin307)win307.call307=callWin307;}catch(e){}
try{if(typeof win289==='object'&&win289&&B516.winTry289)win289.try289=winTry289;}catch(e){}
