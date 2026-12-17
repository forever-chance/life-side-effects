'use strict';
// Сборка 353 «Окна и отмена» (остаток 351, бэклог: «Окна действий: главное наверху», «Отложенное выполнение — не только
// для покупок», «Выход из обязательств с предпросмотром»). Тексты — fixes353-data.js.
//  1. Окна-карточки 273: «Быт и договорённости» (family54 householdMenu54), «Разговор · Имя» (game.js / chapter.js talk),
//     «Встречи · Имя» (social255 meetingsMenu53), «Имя · возраст и помощь» (aging58 elderMenu58), «Ссора · Имя» (275.86).
//     Постоянная внешняя обёртка show() по заголовку и подписям вариантов (окна открывают и сохранённые функции —
//     social270 зовёт свою talk, 27563 и 27590 подменяют show на один вызов): кладёт карточку в nextCard273, если окно
//     её ещё не взяло. Подписи вариантов, заголовок, порядок и choose(i) не меняются — двигаются узлы. Главные — две
//     ключевые кнопки (доступные первыми), остальные — видимым рядом внизу (card.foot), таблица и текст окна — в «Все
//     условия». Числа наверху — те же, что в таблице окна (nextDetail20) или у человека, ничего не считается заново.
//     Только вид: включено всегда.
//  2. Отмена заявок: подтверждение 275.76 (cancelRows27576) у заявок на разрешение, гражданство, продление, стипендию,
//     согласование подработки — «Вернётся»: сбор за подачу не вернут (раньше — «денег при записи не брали»), «Потеряется» —
//     что именно, «Снова подать» — срок, который поставила подача (x.retry, p.retry45). Заявки без дела в расписании
//     (виза удалённой работы 336, виза выпускника 322, лист ожидания 345) — строкой в «Обязательствах» с кнопкой
//     «Отозвать» и подтверждением (что потеряется, что вернут — ничего, когда снова). Отзыв — статус 'cancelled', денег нет.
//  3. «Уволиться в конце месяца» — второй вариант в «Уволиться?» (quitAsk2732): план s.w353.quit {due, jk, title, t}, пункт
//     «Ожидают ответа» и строка «Обязательств» с «Остаться на работе» до конца месяца; в начале месяца due (снаружи
//     monthlyFinance, до денег) — то же, что «Да, уволиться» (career18: запись в истории работ, s.job=null, «Вы покинули
//     компанию»). Прогноз и monthlyBudget видят его заранее (contractEnds27530 — как 315), пособие 283 — «ушли сами».
//     «Выйти из клуба» взрослого — подтверждение с предпросмотром (часы, взнос, что сохранится, кого заденет).
//  Под navigator.webdriver без window.__w353On выключено всё, кроме карточек. Отрисовка и окна не пишут, случайные числа
//  игры не тратятся. Верхних let/var нет (проба 351 возвращает только их).
const B353={show,
 quitAsk2732:typeof quitAsk2732==='function'?quitAsk2732:null,
 cancelRows27576:typeof cancelRows27576==='function'?cancelRows27576:null,
 items27576:typeof items27576==='function'?items27576:null,
 monthlyFinance:typeof monthlyFinance==='function'?monthlyFinance:null,
 contractEnds27530:typeof contractEnds27530==='function'?contractEnds27530:null,
 forecast27514:typeof forecast27514==='function'?forecast27514:null,
 salarySim294:typeof salarySim294==='function'?salarySim294:null,
 decisionItems24:typeof decisionItems24==='function'?decisionItems24:null,
 decisionRecord24:typeof decisionRecord24==='function'?decisionRecord24:null,
 decisionActive24:typeof decisionActive24==='function'?decisionActive24:null,
 openDecision24:typeof openDecision24==='function'?openDecision24:null,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,
 topic270:typeof topic270==='function'?topic270:null,
 clubDetail19:typeof clubDetail19==='function'?clubDetail19:null,
 elderMenu58:typeof elderMenu58==='function'?elderMenu58:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null
};
function on353(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__w353On;}catch(e){return true;}}
function fill353(t,o){return String(t??'').replace(/\{([A-Za-z]+)\}/g,(m,k)=>o&&o[k]!=null?String(o[k]):m);}
function fin353(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function t353(){return fin353(s?.clock?.ticks);}
function lab353(o){return String(o?.label??'').replace(/\s+/g,' ').trim();}
function cname353(cc){try{return countries[cc]?.name||String(cc||'');}catch(e){return String(cc||'');}}
function since353(t){try{if(typeof month273==='function'&&typeof monthOf273!=='undefined')return 'с '+month273(t,monthOf273);}catch(e){}return 'через '+Math.max(0,t-t353())+' мес.';}
function low353(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1);}
/* 275.99: кто платил — «мама — Нина», а не «мать Нина Иванова» */
function who353(p){
 let l='';try{l=typeof kinLabel2757==='function'?String(kinLabel2757(p)||''):'';}catch(e){}
 l=({'Мать':'мама','Отец':'папа'})[l]||low353(l);
 const g=(typeof given27536==='function'?given27536(p):'')||String(p.name||'').split(' ')[0];
 return l?l+' — '+g:p.name;
}

// ======================= 1. Окна-карточки =======================
function rowVal353(detail,label){
 for(const g of detail?.sections||[])for(const r of g.rows||[])if(r&&r.label===label&&r.value!=null&&String(r.value).trim())return String(r.value);
 return '';
}
function personByName353(name){
 name=String(name||'').trim();if(!name)return null;
 try{const P=typeof currentPartner==='function'?currentPartner():null;if(P&&P.name===name)return P;}catch(e){}
 return (s?.people||[]).find(p=>p&&p.alive!==false&&p.name===name)||null;
}
// Карточка: главные — до max ключевых подписей из want, остальные варианты — видимым рядом внизу.
function card353(kind,area,make){
 return {kind:kind+'353',area,build:ctx=>{
  if(!ctx||!Array.isArray(ctx.opts))return {};
  const vis=ctx.opts.filter(o=>o&&!o.hidden&&typeof o.label==='string');
  const c=make(ctx,vis.map(lab353))||{};
  const want=c.want||[],max=c.max||2,hit=l=>want.findIndex(x=>x instanceof RegExp?x.test(l):x===l);
  // Главные — первые доступные подходящие, в порядке окна (серые — внизу с причиной); нет ни одной — первая доступная.
  let main=vis.filter(o=>!o.disabled&&hit(lab353(o))>=0).slice(0,max).map(lab353);
  if(!main.length){const f=vis.find(o=>!o.disabled)||vis[0];if(f)main=[lab353(f)];}
  const foot=vis.map(lab353).filter(l=>!main.includes(l));
  if(typeof foot273!=='undefined')foot.push(foot273);
  const out={rows:c.rows||[],need:[],more:c.more||[],main,foot};
  if(c.text===false)out.text=false; /* 275.99: текст окна уже наверху (строки, подпись) — в «Все условия» не повторять */
  if(c.sub)out.sub=c.sub;
  if(c.moreHint)out.moreHint=c.moreHint;
  return out;
 }};
}
function houseCard353(){
 const R=T353.rows;
 return card353('house',T353.area.house,(ctx,L)=>{
  const rows=[],detail=ctx.detail;
  const who=rowVal353(detail,'С кем'),live=rowVal353(detail,'Проживание'),share=rowVal353(detail,'Доли'),paid=rowVal353(detail,'Фактический вклад партнёра');
  if(who)rows.push({label:R.withWho,value:who});
  if(live)rows.push({label:R.live,value:live==='Вместе'?R.together:live==='Раздельно'?R.apart:live});
  if(share)rows.push({label:R.share,value:low353(share)});
  if(paid)rows.push({label:R.paid,value:paid});
  const together=L.includes('Распределить общие расходы')&&!L.includes('Обсудить съезд');
  return {rows,want:together?['Распределить общие расходы','Распределить домашние дела']:['Обсудить съезд','Запланировать время вдвоём','Распределить общие расходы'],
   more:ctx.text.trim()?[{title:T353.more.houseRules,text:ctx.text.trim()}]:[]};
 });
}
function talkCard353(title,text){
 const R=T353.rows;
 return card353('talk',T353.area.talk,(ctx,L)=>{
  const rows=[],m=/Тепло (-?\d+), доверие (-?\d+), напряжение (-?\d+)/.exec(ctx.text);
  if(m){rows.push({label:R.warm,value:m[1]},{label:R.trust,value:m[2]},{label:R.strain,value:m[3]});}
  else{const p=personByName353(String(ctx.title).replace(/^Разговор · /,''));if(p&&Number.isFinite(Number(p.bond)))rows.push({label:R.bond,value:String(Math.round(p.bond))});}
  return {rows,want:['Обсудить напряжение без обещаний','Спросить о собственных планах','Спросить о том, что беспокоит','Обозначить границу'],
   text:m&&talkText353.test(ctx.text.trim())?false:undefined, /* 275.99 */
   more:[{title:T353.more.talkWhy,text:T353.talkMore}]};
 });
}
const meetCats353=['Свидания','Близость и время пары','Дружеские встречи','Свидания и симпатия'];
/* 275.99: пара или нет — по человеку (партнёр, а не подпись «Близость и время пары» — она бывает и у друга); наверху —
   Тепло и Близость; короткий текст окна — подписью, без повтора в «Все условия». */
function meetPair353(p){
 if(!p)return false;
 try{if(typeof currentPartner==='function'&&currentPartner()===p)return true;}catch(e){}
 return p.role==='Партнер'&&p.alive!==false;
}
function meetCard353(){
 const R=T353.rows;
 return card353('meet',T353.area.meet,(ctx,L)=>{
  const p=personByName353(String(ctx.title).replace(/^Встречи · /,'')),pair=meetPair353(p),rows=[];
  if(p&&p.inner&&Number.isFinite(Number(p.inner.affection)))rows.push({label:R.warm,value:String(Math.round(fin353(p.inner.affection)))});
  if(p&&Number.isFinite(Number(p.bond)))rows.push({label:R.bond,value:String(Math.round(fin353(p.bond)))});
  const txt=ctx.text.trim(),short=txt&&txt.length<240;
  return {rows,sub:short?txt:'',pre:true,text:short?false:undefined,
   want:pair?['Свидания','Близость и время пары']:['Дружеские встречи','Свидания и симпатия']};
 });
}
function elderCard353(){
 const R=T353.rows;
 return card353('elder',T353.area.elder,(ctx,L)=>{
  const rows=[],need=rowVal353(ctx.detail,'Помощь в быту'),deal=rowVal353(ctx.detail,'Договорённость');
  if(need)rows.push({label:R.need,value:need});
  if(deal)rows.push({label:R.deal,value:deal});
  return {rows,want:[/^Помогать сам(ому|ой) · /,/^Нанять помощника · /,/^Остановить/,/^Изменить/]};
 });
}
function quarrelCard353(){
 const R=T353.rows;
 return card353('quarrel',T353.area.quarrel,(ctx,L)=>{
  const P=typeof currentPartner==='function'?currentPartner():null,rows=[];
  if(P&&P.inner&&String(ctx.title).includes(P.name)){rows.push({label:R.strain,value:String(Math.round(fin353(P.inner.strain)))},{label:R.trust,value:String(Math.round(fin353(P.inner.trust)))});}
  const first=L[0];
  return {rows,sub:ctx.text.trim(),pre:true,max:3,want:[first,T86.btn.sorry,T86.btn.firm].filter(Boolean),
   more:[{title:T353.more.quarrelWhy,text:T353.quarrelMore}]};
 });
}
function cardFor353(title,text,opts){
 const L=opts.filter(o=>o&&!o.hidden&&typeof o.label==='string').map(lab353),has=l=>L.includes(l);
 if(title==='Быт и договорённости'&&(has('Распределить общие расходы')||has('Распределить домашние дела')))return houseCard353();
 if(/^Разговор · /.test(title)&&(has('Обсудить напряжение без обещаний')||has('Спросить о том, что беспокоит')))return talkCard353();
 if(/^Встречи · /.test(title)&&L.some(l=>meetCats353.slice(0,3).includes(l)))return meetCard353();
 if(/ · возраст и помощь$/.test(title)&&L.length)return elderCard353();
 if(typeof T86!=='undefined'&&T86&&T86.btn&&has(T86.btn.sorry)&&has(T86.btn.firm)&&has(T86.btn.later))return quarrelCard353();
 return null;
}
function style353(){
 if(typeof document==='undefined'||document.getElementById('fixes353-style'))return;
 const st=document.createElement('style');st.id='fixes353-style';
 st.textContent='#modal .sub273.pre353{white-space:pre-line;color:var(--ink);font-size:14px}';
 (document.head||document.documentElement).appendChild(st);
}
// После раскладки: многострочный текст под заголовком; «возраст и помощь» — таблица 275.63 из своего «Подробнее» в
// «Все условия» карточки (вместо её короткой копии «Сейчас», которая наверху строками).
const talkText353=/^Тепло -?\d+, доверие -?\d+, напряжение -?\d+\. Эти вещи могут меняться в разные стороны\.$/;
function after353(kind,text){
 const d=typeof document!=='undefined'?document.getElementById('modal'):null;if(!d)return;
 /* 275.99: текст окна уже наверху (подпись встреч, строки разговора) — из «Все условия» убрать; пусто — блок спрятать */
 const tx=String(text??'').trim();
 if(tx&&(kind==='meet353'&&tx.length<240||kind==='talk353'&&talkText353.test(tx))){
  const all=d.querySelector('.all-body273');
  if(all){for(const e of [...all.querySelectorAll(':scope > p, :scope > .dialog-copy20 > p')])if(e.textContent.trim()===tx)e.remove();
   for(const e of [...all.querySelectorAll(':scope > .dialog-copy20')])if(!e.textContent.trim())e.remove();
   if(!all.textContent.trim()){const box=d.querySelector('details.all273');if(box)box.hidden=true;}}
 }
 if(kind==='quarrel353'||kind==='meet353'){const sub=d.querySelector('.sub273');if(sub){style353();sub.classList.add('pre353');}}
 if(kind==='elder353'){
  const m=d.querySelector('details.more27563'),all=d.querySelector('.all-body273');
  if(!m||!all)return;
  const body=m.querySelector('.more-body27563');
  if(body){for(const e of [...all.querySelectorAll('.detail20')])e.remove();all.append(...body.childNodes);}
  m.remove();
  const box=d.querySelector('.all273'),more=d.querySelector('details.more273');
  if(box&&all.children.length)box.hidden=false;
  if(more&&all.children.length)more.hidden=false;
 }
}
show=function(title,text,opts,...rest){
 let card=null;
 try{
  if(s&&!s.dead&&Array.isArray(opts)&&typeof nextCard273!=='undefined'&&!nextCard273){
   card=cardFor353(String(title??''),String(text??''),opts);
   if(card)nextCard273=card;
  }
 }catch(e){console.error(e);card=null;}
 let out;
 try{out=B353.show.call(this,title,text,opts,...rest);}
 finally{if(card&&typeof nextCard273!=='undefined'&&nextCard273===card)nextCard273=null;}
 if(card){
  try{after353(card.kind,text);}catch(e){console.error(e);}
  try{queueMicrotask(()=>{try{after353(card.kind,text);}catch(e){console.error(e);}});}catch(e){}
 }
 return out;
};

// «возраст и помощь»: 275.63 дописывает своё «Подробнее» уже после show — разложить сразу, не дожидаясь микрозадачи.
if(B353.elderMenu58)elderMenu58=function(...args){
 const out=B353.elderMenu58.apply(this,args);
 try{after353('elder353');}catch(e){console.error(e);}
 return out;
};

// ======================= 2. Отмена заявок =======================
const kinds353={pathPermit:'permit',naturalize45:'nat',workRenew45:'renew',studyRenew68:'renew',familyAdult68:'family',studentwork31:'sw',pathScholarship:'schol',pathAdmission:'adm'};
function permitApp353(t){try{return (s.path16?.permitApplications||[]).find(a=>a&&a.id===t.application)||null;}catch(e){return null;}}
function cancelPatch353(t,rows){
 const k=kinds353[t.kind];if(!k||!Array.isArray(rows))return rows;
 const C=T353.cancel,x=s.path16||{},T=t353(),a=permitApp353(t);
 const L76=typeof T76!=='undefined'?T76:null;if(!L76)return rows;
 const backL=L76.ifBack.replace(/^Если выйти: в/,'В');
 const row=l=>rows.find(r=>r&&r.label===l);
 // Вернётся: подача платная везде, кроме согласования подработки; деньги при отмене не возвращаются (cancelTask их не трогает).
 const back=row(backL);
 if(back&&[L76.backNone,L76.backRun].includes(back.value)){
  if(k==='sw'){if(!(fin353(t.startCostRatio)>0)&&back.value===L76.backNone)back.value=C.feeNone;}
  else if(k==='family'){
   const p=typeof living==='function'?living(t.parent68):null;
   back.value=p?fill353(C.feeParent,{V:p.gender==='f'?C.paidF:C.paidM,R:who353(p)}):C.feeBack;
  }else back.value=C.feeBack;
 }
 // Потеряется
 const lost=row(L76.ifLost);
 const cc=a?.country||t.country||s.country;
 const lostV={permit:fill353(C.lostPermit,{C:cname353(cc)}),nat:fill353(C.lostNat,{C:cname353(s.documents45?.naturalization?.country||cc)}),renew:fill353(C.lostRenew,{C:cname353(cc)}),
  family:fill353(C.lostFamily,{C:cname353(t.country||cc)}),sw:C.lostStudentWork,schol:C.lostSchol}[k];
 if(lost&&lostV)lost.value=lostV;
 // Снова подать — срок, который поставила подача.
 if(!row(L76.retry)){
  let r=null;
  if(k==='permit'&&a)r=fin353(x.retry?.['permit-'+a.kind+'-'+a.country]);
  else if(k==='renew'&&a&&t.kind==='workRenew45'){const p=(x.permits||[]).find(p=>p&&p.documentId45===a.renewDocument45);r=fin353(p?.retry45);}
  else if(k==='sw'&&a)r=fin353(x.retry?.['auth31:'+a.country+':'+a.profession]);
  if(r!=null)rows.push({label:L76.retry,value:r>T?fill353(C.retryAt,{D:low353(since353(r).replace(/^с /,''))}):C.retryNow});
  else if(k==='nat')rows.push({label:L76.retry,value:C.natRetry});
 }
 return rows;
}
if(B353.cancelRows27576)cancelRows27576=function(t,...rest){
 const r=B353.cancelRows27576.call(this,t,...rest);
 try{if(t&&r&&Array.isArray(r.rows))cancelPatch353(t,r.rows);}catch(e){console.error(e);}
 return r;
};

// Заявки без дела в расписании: виза удалённой работы (336), виза выпускника (322), лист ожидания (345).
function gradKind353(){return typeof gradBasis322!=='undefined'?gradBasis322:'graduate322';}
function pend353(){
 const x=s?.path16;if(!x||s.dead)return [];
 const out=[];
 for(const a of x.permitApplications||[]){
  if(!a||a.status!=='submitted')continue;
  if(a.kind==='nomad336')out.push({k:'nomad',a});
  else if(a.kind===gradKind353())out.push({k:'grad',a});
 }
 for(const a of x.applications||[])if(a&&a.status==='waitlist'&&a.v345?.wl)out.push({k:'wait',a});
 return out;
}
function progName353(a){
 try{const p=prog16(a.program);const u=typeof uni16==='function'?uni16(p)?.name:'';return [typeof programName26==='function'?programName26(p):p.id,u].filter(Boolean).join(' · ');}catch(e){return String(a.program||'');}
}
function pendLabel353(it){
 const W=T353.withdraw;
 return it.k==='nomad'?fill353(W.nomad,{C:cname353(it.a.country)}):it.k==='grad'?fill353(W.grad,{C:cname353(it.a.country)}):fill353(W.wait,{P:progName353(it.a)});
}
// Строки подтверждения отзыва — только чтение; то же исполнит withdraw353 (статус, без денег).
// Место работы, которое держат без права работать, пока эта заявка ждёт решения (275.6: при заявке — до решения).
function heldJob353(a){
 try{
  const st=s.workRight2756;
  if(!s.job||st?.status!=='suspended'||a.country!==s.country)return null;
  const p=typeof workPending2756==='function'?workPending2756():null;
  return p&&p.id===a.id?st:null;
 }catch(e){return null;}
}
function withdrawRows353(it){
 const W=T353.withdraw,a=it.a,x=s.path16||{},T=t353(),rows=[];
 rows.push({label:W.freed,value:W.freedV});
 rows.push({label:W.back,value:it.k==='wait'?W.backWait:W.backV});
 if(it.k==='nomad')rows.push({label:W.lost,value:fill353(W.nomadLost,{C:cname353(a.country),D:since353(fin353(a.due,T)).replace(/^с /,'')})});
 else if(it.k==='grad')rows.push({label:W.lost,value:fill353(W.gradLost,{C:cname353(a.country)}),note:W.gradHold+(a.g?.bridge?W.gradWork:'')});
 else rows.push({label:W.lost,value:fill353(W.waitLost,{P:progName353(a),D:since353(fin353(a.v345?.wl?.at,T)).replace(/^с /,'')})});
 const held=it.k!=='wait'?heldJob353(a):null;
 if(held)rows.push({label:W.job,value:fill353(W.jobHeld,{L:typeof jobTitle27516==='function'?jobTitle27516(s.job.title):s.job.title,D:typeof untilMonth273==='function'?untilMonth273(Math.max(fin353(held.until,T+1),T+1)-1):''})});
 let retry=W.retryNow;
 if(it.k==='wait'){const r=fin353(x.retry?.[a.program]);retry=r>T?fill353(W.retryAt,{D:low353(since353(r).replace(/^с /,''))}):W.retryNow;}
 rows.push({label:W.retry,value:retry});
 return rows;
}
function withdraw353(id){
 if(!on353()||!s||s.dead)return false;
 const it=pend353().find(i=>i.a.id===id);
 if(!it){if(typeof toast==='function')toast(T353.withdraw.gone);return false;}
 const W=T353.withdraw,a=it.a,T=t353();
 a.status='cancelled';a.wd353=T;
 if(it.k==='grad')a.closed322=T;
 const text=it.k==='nomad'?fill353(W.recNomad,{C:cname353(a.country)}):it.k==='grad'?fill353(W.recGrad,{C:cname353(a.country)}):fill353(W.recWait,{P:progName353(a)});
 log(W.rec,text,it.k==='wait'?'Образование':'Документы',true);
 try{save();}catch(e){}
 return true;
}
function withdrawAsk353(id){
 if(!s||s.dead)return;
 const it=pend353().find(i=>i.a.id===id);
 if(!it){if(typeof toast==='function')toast(T353.withdraw.gone);return;}
 const W=T353.withdraw,rows=withdrawRows353(it),back=typeof commitMenu27576==='function'?commitMenu27576:()=>{};
 if(typeof nextCard273!=='undefined')nextCard273={kind:'withdraw353',area:W.area,title:pendLabel353(it),h2:'sub',build:()=>({rows,main:[W.yes,W.no]})};
 try{show(W.title,'',[{label:W.yes,fn:()=>{withdraw353(id);}},{label:W.no,fn:back}]);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}

// ======================= 3. Уволиться в конце месяца =======================
function jk353(j){return j?[j.title,j.employer||'',j.company18?.id||'',j.professionId||''].join('|'):'';}
function st353(){return s?.w353||null;}
// Тик, от которого считается «сейчас»: в прогнозе (at27514 сдвигает s.clock.ticks) — тик его начала (base93 275.93).
function ref353(){try{if(typeof base93!=='undefined'&&base93!=null)return fin353(base93);}catch(e){}return t353();}
function quitPlan353(){
 const q=st353()?.quit;
 if(!q||!s.job||jk353(s.job)!==q.jk)return null;
 // Срок прошёл без исполнения (откат на прежнюю сборку) — заявление устарело: снимет open353 / begin353.
 if(fin353(q.due)<=ref353())return null;
 return q;
}
// Работа кончается в этом месяце (или уже должна была): чистая функция — прогноз (at27514) и monthlyBudget, как 315.
function quitEnds353(){try{const q=quitPlan353();return !!q&&t353()>=q.due;}catch(e){return false;}}
function quitLater353(){
 if(!on353()||!s||s.dead||!s.job)return false;
 s.w353??={v:353};
 const T=t353();
 s.w353.quit={due:T+1,t:T,jk:jk353(s.job),co:s.job.company18?.id||null,title:s.job.title};
 try{save();}catch(e){}
 return true;
}
function quitStay353(){
 const q=st353()?.quit;if(!q)return false;
 delete s.w353.quit;
 log(T353.quit.recStay,fill353(T353.quit.recStayT,{L:typeof jobTitle27516==='function'?jobTitle27516(q.title):q.title}),'Карьера');
 try{save();}catch(e){}
 return true;
}
// То же, что «Да, уволиться» в окне работодателя (career18): запись в истории работ, s.job=null, «Вы покинули компанию».
function quitNow353(){
 const j=s.job,c=j?.company18||null;
 let a=null;try{if(typeof snap306==='function')a=snap306();}catch(e){a=null;}
 path16().experience.employment.push({employerId:c?.id,title:j.title,end:t353(),companyHistory:c?.history});
 s.job=null;
 log('Вы покинули компанию','История, дипломы и опыт сохранены.','Карьера');
 // Решение игрока (развилка 306 по ходу месяца иначе не пишется — «life»).
 try{if(a&&typeof put306==='function'&&typeof ctx306==='function')put306('quit',{k:'quit|'+(typeof tick306==='function'?tick306():t353())+'|'+a.job?.[0],by:'player',ctx:ctx306(a),pick:{quit:1},alt:a.job?[{stay:1,t:a.job[0],e:a.job[1],p:a.job[2],sal:a.job[3]}]:[]});}catch(e){}
}
// В начале месяца due — до денег (снаружи monthlyFinance).
function begin353(){
 const z=st353(),q=z?.quit;if(!q||s.dead)return;
 if(t353()<q.due)return;
 delete z.quit;
 if(t353()>q.due){staleQuit353(q);return;}
 if(s.job&&jk353(s.job)===q.jk){
  // Работа и так кончается в этом месяце (сокращение в декрете 27573, больничный 284, травма 315, срочный договор):
  // её закончит прежний путь — с его записью и причиной для пособия 283.
  if(B353.contractEnds27530&&B353.contractEnds27530())return;
  quitNow353();return;
 }
 // Та же компания, другая должность (повышение, перевод) — заявление снято тихо.
 if(s.job&&q.co&&s.job.company18?.id===q.co)return;
 log(T353.quit.recGone,fill353(T353.quit.recGoneT,{L:typeof jobTitle27516==='function'?jobTitle27516(q.title):q.title}),'Карьера');
}
// Заявление, срок которого прошёл без исполнения (откат на прежнюю сборку), — снимается с записью.
function staleQuit353(q){
 log(T353.quit.staleTitle,fill353(T353.quit.staleText,{L:typeof jobTitle27516==='function'?jobTitle27516(q.title):q.title,D:since353(q.due).replace(/^с /,'')}),'Карьера');
}
function open353(){
 const z=st353(),q=z?.quit;if(!q||s.dead||!s.clock)return;
 if(fin353(q.due)<=t353()){delete z.quit;staleQuit353(q);}
}
try{
 if(typeof open27569!=='undefined'&&Array.isArray(open27569)){
  const i=open27569.findIndex(x=>x[0]==='bootstrap61.js');
  open27569.splice(i<0?open27569.length:i,0,['fixes353.js',()=>open353()]);
 }
}catch(e){console.error(e);}
try{if(typeof s!=='undefined'&&s&&s.clock&&Array.isArray(s.people)&&s.people.length)open353();}catch(e){console.error(e);}
if(B353.monthlyFinance)monthlyFinance=function(...args){
 try{if(s&&!s.dead&&s.clock)begin353();}catch(e){console.error(e);}
 return B353.monthlyFinance.apply(this,args);
};
if(B353.contractEnds27530)contractEnds27530=function(...args){return B353.contractEnds27530.apply(this,args)||quitEnds353();};
if(B353.forecast27514)forecast27514=function(...args){
 const out=B353.forecast27514.apply(this,args);
 try{const q=quitPlan353();if(q&&Array.isArray(out))for(const row of out)if(row.tick===Math.max(q.due,t353()+1)){row.notes?.push(T353.quit.forecast);break;}}catch(e){console.error(e);}
 return out;
};
// Индексация 294 в прогнозе — до месяца ухода (как 315).
if(B353.salarySim294)salarySim294=function(j,t,...rest){
 try{const q=quitPlan353();if(q&&j&&j===s.job&&t>=q.due)return B353.salarySim294.call(this,j,q.due-1,...rest);}catch(e){console.error(e);}
 return B353.salarySim294.call(this,j,t,...rest);
};
// Окно «Уволиться?»: второй вариант — «Уволиться в конце месяца».
if(B353.quitAsk2732)quitAsk2732=function(quit,back,...rest){
 if(!on353()||!s||s.dead||!s.job||quitPlan353())return B353.quitAsk2732.call(this,quit,back,...rest);
 const Q=T353.quit,old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&Array.isArray(opts)&&opts.some(o=>lab353(o)==='Да, уволиться')){
   done=true;show=old;
   try{
    const i=opts.findIndex(o=>lab353(o)==='Да, уволиться');
    let ends=false;try{ends=!!(B353.contractEnds27530&&typeof at27514==='function'&&at27514(1,()=>B353.contractEnds27530()));}catch(e){ends=false;}
    const o=ends?{label:Q.later,disabled:true,why:Q.endsWhy,hint:Q.endsWhy,fn:()=>{}}:{label:Q.later,hint:Q.laterHint,fn:()=>{quitLater353();if(typeof render==='function')render();}};
    opts=[...opts.slice(0,i+1),o,...opts.slice(i+1)];
    if(nextCard273&&typeof nextCard273.build==='function'){
     const b=nextCard273.build;
     nextCard273={...nextCard273,build:ctx=>{const c=b(ctx)||{},m=c.main||[];return {...c,main:[...m.slice(0,1),Q.later,...m.slice(1)]};}};
    }
   }catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B353.quitAsk2732.call(this,quit,back,...rest);}finally{if(show===tmp)show=old;}
};
function quitMenu353(){
 const q=quitPlan353();if(!q||!s||s.dead)return;
 const Q=T353.quit,j=s.job;
 const rows=[{label:Q.rowWhen,value:fill353(Q.rowWhenV,{D:low353(since353(q.due).replace(/^с /,''))})},
  {label:Q.rowIncome,value:fill353(Q.rowIncomeV,{M:money(fin353(j.salary)/12)})},
  {label:Q.rowUndo,value:Q.rowUndoV}];
 if(typeof nextCard273!=='undefined')nextCard273={kind:'quit353',area:Q.area,title:typeof jobTitle27516==='function'?jobTitle27516(j.title):j.title,h2:'sub',build:()=>({rows,main:[Q.stay,Q.keep]})};
 try{show(Q.title,'',[{label:Q.stay,hint:Q.stayHint,fn:()=>{quitStay353();if(typeof render==='function')render();}},{label:Q.keep,fn:()=>{}}]);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// Пункт «Ожидают ответа»: заявление подано — передумать до конца месяца.
function quitItems353(){
 if(!on353())return [];
 const q=quitPlan353();if(!q)return [];
 return [{ref:{kind:'quit353',id:'quit:'+q.due},q:{status:'offered',expires:q.due},title:T353.quit.item,note:T353.quit.itemNote,expires:q.due}];
}
if(B353.decisionItems24)decisionItems24=function(...a){
 const list=B353.decisionItems24.apply(this,a);
 try{const add=quitItems353();if(!Array.isArray(list)||!add.length)return list;return typeof merge27571==='function'?merge27571(list,add):[...list,...add];}catch(e){console.error(e);return list;}
};
if(B353.decisionRecord24)decisionRecord24=function(ref,...a){return ref?.kind==='quit353'?{status:'offered'}:B353.decisionRecord24.call(this,ref,...a);};
if(B353.decisionActive24)decisionActive24=function(ref,...a){return ref?.kind==='quit353'?quitItems353().some(i=>i.ref.id===ref.id):B353.decisionActive24.call(this,ref,...a);};
if(B353.openDecision24)openDecision24=function(kind,id,...a){return kind==='quit353'?quitMenu353():B353.openDecision24.call(this,kind,id,...a);};
if(B353.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='quit353'?null:B353.dismissKind59.call(this,ref,...a);};
if(B353.topic270)topic270=function(ref,q,...a){return ref?.kind==='quit353'?'quit353':B353.topic270.call(this,ref,q,...a);};

// Продолжение 274: заявление об уходе прежнего героя к новому не переходит.
if(B353.transformLife274)transformLife274=function(F,O,...rest){
 const out=B353.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O)delete F.w353;}catch(e){console.error(e);}
 return out;
};

// «Обязательства» 275.76: заявки без дела в расписании и заявление об уходе — строками с выходом.
if(B353.items27576)items27576=function(...args){
 const out=B353.items27576.apply(this,args);
 if(!on353()||!Array.isArray(out))return out;
 try{
  const W=T353.withdraw,Q=T353.quit;
  const q=quitPlan353();
  if(q)out.unshift({key:'quit353',label:Q.commit,hours:0,parts:[],hint:'выход: '+low353(Q.stay),gives:Q.commitGives,lost:[],exit:{label:Q.stay,fn:()=>{quitStay353();if(typeof commitMenu27576==='function')commitMenu27576();}}});
  for(const it of pend353()){
   const id=it.a.id;
   out.push({key:'app353:'+id,label:fill353(W.item,{L:pendLabel353(it)}),hours:0,parts:[],hint:'выход: '+low353(W.itemExit),gives:pendLabel353(it),
    lost:[withdrawRows353(it).find(r=>r.label===W.lost)?.value||''].filter(Boolean),exit:{label:W.itemExit,fn:()=>withdrawAsk353(id)}});
  }
 }catch(e){console.error(e);}
 return out;
};

// ======================= 3б. Выйти из клуба (взрослый): подтверждение =======================
function clubRows353(m){
 const C=T353.club,cfg=clubsCatalog19?.[m.type]||{},rows=[];
 const active=m.status==='active';
 rows.push({label:C.freed,value:active?fill353(C.freedV,{H:String(cfg.hours||0)}):C.freedPaused});
 let fee=0;try{fee=typeof clubFee19==='function'?clubFee19(m):0;}catch(e){fee=0;}
 rows.push({label:C.fee,value:active?fill353(C.feeV,{M:money(fee)}):C.feePaused});
 rows.push({label:C.kept,value:fill353(C.keptV,{P:String(Math.round(fin353(m.progress)*100)),S:String(fin353(m.sessions))})});
 const who=[];
 for(const slot of m.roster||[]){if(!slot?.personId)continue;const p=typeof living==='function'?living(slot.personId):null;if(p)who.push(p.name);}
 if(who.length)rows.push({label:C.who,value:fill353(C.whoV,{N:who.slice(0,4).join(', ')+(who.length>4?' и ещё '+(who.length-4):'')})});
 rows.push({label:C.back,value:C.backV});
 return rows;
}
function clubAsk353(id,leave,back){
 const m=(typeof clubState19==='function'?clubState19().memberships:[]).find(x=>x.id===id);
 if(!m)return leave();
 const C=T353.club,rows=clubRows353(m),name=clubsCatalog19?.[m.type]?.name||'';
 if(typeof nextCard273!=='undefined')nextCard273={kind:'club353',area:C.area,title:name,h2:'sub',build:()=>({rows,main:[C.yes,C.no]})};
 try{show(C.title,'',[{label:C.yes,fn:leave},{label:C.no,fn:back}]);}
 finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
if(B353.clubDetail19)clubDetail19=function(id,...rest){
 if(!on353()||!s||s.dead||s.age<18)return B353.clubDetail19.call(this,id,...rest);
 const old=show;let done=false;
 const tmp=function(title,text,opts,...more){
  if(!done&&Array.isArray(opts)&&opts.some(o=>lab353(o)==='Выйти из клуба')){
   done=true;show=old;
   try{opts=opts.map(o=>lab353(o)==='Выйти из клуба'&&!o.disabled&&typeof o.fn==='function'?{...o,hint:o.hint||T353.club.hint,fn:()=>clubAsk353(id,o.fn,()=>clubDetail19(id))}:o);}catch(e){console.error(e);}
  }
  return old.call(this,title,text,opts,...more);
 };
 show=tmp;
 try{return B353.clubDetail19.call(this,id,...rest);}finally{if(show===tmp)show=old;}
};
