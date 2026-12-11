'use strict';
// 328 «Кастинг и сцена» (бэклог п. 30; решения владелицы 26.11 и 30.11 о роли другого пола). Числа и тексты —
// stage328-data.js, план — docs/plans/stage/plan-328.md. Подключение: после cinema327.js, последними перед fixes27590*.js
// и forks306.js — обёртки внешние.
//
// 1. Кастинг. Заявка театра, кино и музыки, поданная после 328 (a.v328), — бросок h2752 (once328: прежний Math.random
//    не тратится), число на кнопке = исход. Шанс — прежний creativeCheck47 (cast299) × castMul328(трек): агент, кризис,
//    штатный актёр (театр отпускает неохотно); тот же множитель — у проб 327 (обёртка probeOdds327): без дублей.
//    У кастинга театра с ролью (план 293) три исхода: эта роль / другая (a.cast328.o — доля «другой» среди утверждений) /
//    нет; записи «Утвердили · «…»», «Утвердили на другую роль · «…»», «Не утвердили · «…»» — вместо прежних
//    «Предложение по творческому проекту» / «Отказ…»; отказаться от роли — прежнее «Отклонить».
// 2. Роль другого пола — только в экспериментальной постановке (o.st328 {exp, cross} при создании плана 293 —
//    обёртка buildPlan293; в студии — p.exp328 у постановки, начатой после 328; в своём театре — x.exp328 по
//    переключателю в карточке пьесы). В классической — никогда (у студии серая кнопка с причиной).
// 3. Студия (272.2): выбор роли до распределения — просьба p.want328 {role, p, roll}: при распределении педагог
//    утверждает или даёт другую роль (без Math.random); после распределения — одна просьба сразу (p.ask328).
//    Премьера — настроение и навык увлечения по размеру роли, строка, как прошло.
// 4. Штатный актёр (работа «Актёр театра»): s.stage328.tr {emp, cur, past, next} — постановка театра-работодателя
//    раз в полгода (месяц: читка → роли → репетиции → премьера), роль по месту в труппе (standing328), «Попросить роль»
//    (seasonMenu328, шанс = исход); премьера — работа в портфолио (kind 'staff328', отзывы 313, репутация 262).
//    Деньги — прежняя зарплата работы.
// 5. Агент: s.stage328.ag {name, pct, cc, t0} — «Найти агента» (шанс = исход, повтор через retry мес.), «Расстаться».
//    Пока агент в стране героя: шанс ×agent.cast, приглашения 327 ×agent.invite (обёртка cand327), в новой подборке
//    (creativeMarket47) — лишнее предложение «через агента». Комиссия a.agent328 — с договоров, принятых при агенте:
//    с аванса 327 при согласии и с гонорара при оплате (cut328: счёт, доход месяца, база налога 266).
// 6. Кризис отрасли: crisis328(cc, t) — чистая функция по стране и году жизни (h2752): шанс ×crisis.cast, приглашения
//    ×crisis.invite, в новой подборке нет крупных ролей театра, кино и музыки, гонорары новых предложений ×crisis.fee
//    (creativeBrief184, fee327). Записи о начале и конце — тем, кто в профессии (relevant328).
// 7. Своя постановка (хвост 317): «Поставить самому · N ч/нед.» в карточке пьесы 286 — через неделю 276, дело
//    direct328 на время репетиций, x.dir328 {s — навык «Театр»}: интерес и тон рецензий; «Экспериментальная
//    постановка» — x.exp328: роли труппы любого пола (обёртка roleSex317), интерес ×exp.app, тон ± exp.rev/2.
// Случайные числа игры не тратятся (h2752); отрисовка ничего не пишет; продолжение 274 — s.stage328 заново.

const C328=stage328Cfg,T328=stage328T;
const B328={};
for(const k of ['creativeCheck47','applyCreative47','acceptCreative47','finishTask','cancelTask','autonomousMonth','creativeMarket47',
 'creativeBrief184','offerMenu47','buildPlan293','probeOdds327','cand327','fee327','playMonth2722','seasonLines2722','clubRoles245',
 'playMenu286','stage286','appeal286','score2861','premiereText286','reviewText2861','roleSex317','creativeTrackMenu47','actionCatalog24',
 'transformLife274'])B328[k]=typeof window[k]==='function'?window[k]:null;

// ---------- помощники ----------
function h328(k){return typeof h2752==='function'?h2752('328|'+k):.5;}
function fin328(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl328(v,a,b){return Math.max(a,Math.min(b,fin328(v,a)));}
function safe328(fn,d=null){try{return fn();}catch(e){console.error(e);return d;}}
function pick328(list,key){return list?.length?list[Math.floor(h328(key)*list.length)%list.length]:undefined;}
function fill328(t,o={},g=s?.gender){
 return String(t??'').replace(/\{([^{}|]*)\|([^{}]*)\}/g,(m,a,b)=>g==='f'?b:a).replace(/\{([A-Z])\}/g,(m,k)=>o[k]??'');
}
function qt328(t){return '«'+String(t??'').replace(/«/g,'„').replace(/»/g,'“')+'»';}
function pc328(p){return fill328(T328.pct,{P:Math.round(cl328(p,0,1)*100)});}
function cap328(t){t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1);}
function st328(){return s.stage328??={v:328};}
// Внутри хода месяца тик уже новый, а s.clock.month прежний (как phase278/inMonth307): дата записи — +1 месяц.
function ph328(){try{if(typeof phaseNow278==='function'&&phaseNow278())return 1;if(typeof inMonth307==='function'&&inMonth307())return 1;}catch(e){}return 0;}
function until328(tick){return typeof untilMonth273==='function'?untilMonth273(tick+ph328()):'в ближайшие месяцы';}
function inMonth328(tick){return typeof inMonth273==='function'?inMonth273(tick+ph328()):'';}
// Подменяет Math.random на одно число для одного вызова (как once323): прежний бросок не тратит случайные числа игры.
function once328(v,fn){
 const R=Math.random;let used=false;
 const f=function(){if(!used){used=true;if(Math.random===f)Math.random=R;return v;}return R.apply(this,arguments);};
 Math.random=f;
 try{return fn();}finally{if(Math.random===f)Math.random=R;}
}
// Новые записи «Истории» за вызов fn.
function fresh328(fn){const before=new Set(s?.log||[]);const out=fn();return {out,added:(s?.log||[]).filter(e=>!before.has(e))};}
function stageTrack328(t){return C328.tracks.includes(t);}
function heroG328(){return s?.gender==='f'?'f':s?.gender==='m'?'m':'';}
function playById328(id){return typeof catalog245!=='undefined'?(catalog245.plays||[]).find(p=>p.id===id)||null:null;}
function sexOf328(role,playId){
 const m=typeof roleSex2722!=='undefined'?roleSex2722[playId]:null;
 if(m&&m[role])return m[role];
 return typeof roleSex2752==='function'?roleSex2752(role):'n';
}
function fits328(role,playId,g){const x=sexOf328(role,playId);return !g||x==='n'||x===g;}

// ---------- кризис, агент, штат ----------
function crisis328(cc,t=s?.clock?.ticks||0){
 const C=C328.crisis,y=Math.floor(t/12);
 for(let k=y-1;k<=y;k++){
  if(k<0||h328('crisis|'+cc+'|'+k)>=C.rate)continue;
  const from=k*12+Math.floor(h328('crisisM|'+cc+'|'+k)*12),to=from+C.len;
  if(t>=from&&t<to)return {from,to};
 }
 return null;
}
function crisisNow328(cc){return !!(s&&crisis328(cc||s.country));}
function agent328(){return s?.stage328?.ag||null;}
function agentHere328(){const a=agent328();return !!a&&a.cc===s.country&&!s.dead;}
function staffNow328(){const j=s?.job;return !!j&&j.professionId==='stageactor'&&!s.dead&&s.age>=18;}
// Один множитель шанса для кастингов 47 и проб 327.
function castMul328(track,o){
 if(!stageTrack328(track))return 1;
 let k=1;
 if(agentHere328())k*=C328.agent.cast;
 if(crisisNow328(o?.country))k*=C328.crisis.cast;
 if(track==='theatre'&&o?.kind==='casting'&&staffNow328())k*=C328.cast.staff;
 return k;
}
const stageProfs328=new Set(['stageactor','stagehand','lightingtech','setdesigner','dancer','musician','filmdirector','screenwriter',
 'cinematographer','camera','cameraoperator','editor']);
// Кому пишут о кризисе: агент, работа по профессии сцены и кино, работы в портфолио театра, кино и музыки.
function relevant328(){
 if(agent328()||stageProfs328.has(s.job?.professionId))return true;
 return typeof creative47==='function'&&!!s.creative47&&creative47().works.some(w=>stageTrack328(w.track));
}

// ---------- 2. экспериментальная постановка у предложения ----------
if(B328.buildPlan293)buildPlan293=function(o,a,...r){
 const plan=B328.buildPlan293.call(this,o,a,...r);
 safe328(()=>{
  if(!plan||o?.track!=='theatre'||!plan.play||!plan.role||o.st328)return;
  if(a&&!['offered','submitted'].includes(a.status))return;
  const exp=h328('exp|'+o.id)<C328.exp.share;o.st328={exp:exp?1:0};
  const g=heroG328();if(!exp||!g||h328('cross|'+o.id)>=C328.exp.cross)return;
  const other=g==='f'?'m':'f',play=playById328(plan.play);
  const roles=typeof playRoles2752==='function'?playRoles2752(play,other):[];
  if(!roles.length)return;
  plan.role=pick328(roles,'role|'+o.id);o.st328.cross=other;
  if(typeof extras293==='function')plan.x293=extras293(plan,o,a);
 });
 return plan;
};
function planOf328(o,a){return safe328(()=>typeof offerPlan293==='function'?offerPlan293(o,a):o.plan293)||null;}
function expText328(o){return o?.st328?(o.st328.exp?T328.expYes:T328.expNo):'';}

// ---------- 1. шанс и бросок ----------
if(B328.creativeCheck47)creativeCheck47=function(o,...r){
 const q=B328.creativeCheck47.call(this,o,...r);
 safe328(()=>{if(q&&o&&stageTrack328(o.track))q.probability=cl328(q.probability*castMul328(o.track,o),C328.cast.lo,C328.cast.hi);});
 return q;
};
if(B328.probeOdds327)probeOdds327=function(o,...r){
 const v=B328.probeOdds327.call(this,o,...r),P=typeof cinema327Cfg!=='undefined'?cinema327Cfg.probe:{lo:.05,hi:.95};
 return safe328(()=>cl328(v*castMul328('cinema',o),P.lo,P.hi),v);
};
if(B328.cand327)cand327=function(...r){
 const c=B328.cand327.apply(this,r);
 safe328(()=>{if(c){if(agentHere328())c.chance*=C328.agent.invite;if(crisisNow328())c.chance*=C328.crisis.invite;}});
 return c;
};
if(B328.fee327)fee327=function(role,lv,cc,...r){
 const v=B328.fee327.call(this,role,lv,cc,...r);
 return safe328(()=>crisisNow328(cc||s.country)?Math.round(v*C328.crisis.fee):v,v);
};
// Доля «другой роли» среди утверждений: по месту роли в пьесе, ниже при высоком навыке.
function otherShare328(plan){
 const O=C328.cast.other,play=playById328(plan?.play),i=play?.roles?.indexOf(plan?.role)??-1;
 const base=i===0?O.lead:i>0&&i<3?O.main:O.rest,sk=typeof profileScore46==='function'?fin328(profileScore46('theatre')):0;
 return cl328(base-sk*O.skill,O.min,.9);
}
function castInfo328(o){
 if(o?.track!=='theatre'||o.kind!=='casting')return null;
 const plan=planOf328(o,null);if(!plan?.role)return null;
 // Другой роли для вас в пьесе нет — утверждают только на эту (доля 0): число на кнопке = исход.
 const other=otherRole328(o,plan);
 return {role:plan.role,o:other?otherShare328(plan):0};
}
if(B328.applyCreative47)applyCreative47=function(id,...r){
 const x=typeof creative47==='function'?creative47():null,o=x?.offers?.find(o=>o.id===id);
 if(!o||!stageTrack328(o.track))return B328.applyCreative47.call(this,id,...r);
 const n=x.applications.length,roll=h328('roll|'+id+'|'+s.clock.ticks);
 const info=castInfo328(o);
 const out=once328(roll,()=>B328.applyCreative47.call(this,id,...r));
 safe328(()=>{
  const a=x.applications.slice(n).find(a=>a.offer?.id===id);
  if(!a)return;
  a.v328=1;a.roll=roll;
  if(info)a.cast328={role:info.role,o:+info.o.toFixed(3)};
  if(agentHere328())a.ag328=agent328().pct;
 });
 return out;
};
// Вторая роль, если утвердили не на ту: того же пола (в экспериментальной — любая), лучше — ниже в списке.
function otherRole328(o,plan){
 const play=playById328(plan.play),roles=play?.roles||[],i=roles.indexOf(plan.role),g=heroG328();
 const ok=r=>r!==plan.role&&(o.st328?.exp||fits328(r,plan.play,g));
 const below=roles.filter((r,j)=>j>i&&ok(r)),any=roles.filter(ok);
 return pick328(below.length?below:any,'other|'+o.id);
}
// Агент, при котором подана заявка или пришло предложение: комиссия — его, даже если с ним уже расстались.
function agentFor328(a){
 if(!a||!stageTrack328(a.offer?.track))return 0;
 if(fin328(a.ag328)>0)return fin328(a.ag328);
 const g=agent328();
 return g&&a.offer?.country===g.cc&&fin328(a.tick,-1)>=fin328(g.t0)?fin328(g.pct):0;
}
// Предложения, пришедшие сами (327, 191, 193, 50) при агенте, — помечаются в месяц и после дела.
function markAgent328(){
 const g=agent328();if(!g||!s.creative47)return;
 for(const a of creative47().applications)if(!('ag328' in a)&&stageTrack328(a.offer?.track)&&fin328(a.tick,-1)>=fin328(g.t0)&&a.offer?.country===g.cc)a.ag328=g.pct;
}
function castRecord328(a,kind,want,plan,e){
 const o=a.offer,Q=qt328(plan?.title||o.title),A=plan?.author?' ('+plan.author+')':'';
 const cross=o.st328?.cross&&(kind!=='other'||sexOf328(plan.role,plan.play)===o.st328.cross)?fill328(T328.castCross,{W:T328.who[o.st328.cross]}):'';
 const M=until328(fin328(a.until,s.clock.ticks+3)-1);
 e.title=fill328(kind==='yes'?T328.castYesTitle:kind==='other'?T328.castOtherTitle:T328.castNoTitle,{Q});
 e.text=fill328(kind==='yes'?T328.castYes:kind==='other'?T328.castOther:T328.castNo,{Q,A,R:plan?.role||'',W:want,X:cross,M});
}
// ---------- агент: комиссия ----------
function cut328(a,amount){
 const pct=fin328(a?.agent328);if(!(pct>0)||!(amount>0))return 0;
 const c=Math.round(amount*pct);if(!(c>=1))return 0;
 s.cash=fin328(s.cash)-c;s.clock.income=fin328(s.clock.income)-c;
 try{if(typeof tax266==='function'){const t=tax266();t.creative=Math.max(0,fin328(t.creative)-c);}}catch(e){}
 a.agentCut328=fin328(a.agentCut328)+c;
 return c;
}
if(B328.acceptCreative47)acceptCreative47=function(id,...r){
 const a=s?.creative47?creative47().applications.find(a=>a.id===id):null;
 const pct=a&&a.status==='offered'&&!a.agent328?agentFor328(a):0,mark=pct>0;
 if(mark)a.agent328=pct;
 const adv0=a?.adv327;
 const {out,added}=fresh328(()=>B328.acceptCreative47.call(this,id,...r));
 safe328(()=>{
  if(!a)return;
  if(mark&&a.status!=='active'&&a.status!=='submitted'){delete a.agent328;return;}
  if(a.agent328&&a.adv327&&!adv0){
   const c=cut328(a,a.adv327);
   const e=c&&added.find(e=>e.title==='Творческий договор принят');
   if(e)e.text+=fill328(T328.agentCut,{M:money(c)});
  }
 });
 return out;
};

// ---------- finishTask: итог кастинга, комиссия, своя постановка ----------
finishTask=function(t,...r){
 if(t?.kind==='direct328'){
  if(['completed','cancelled','paused'].includes(t.state)||t.progress<t.duration)return;
  archiveTask05(t,'completed');save();return;
 }
 const x=s?.creative47?creative47():null;
 const review=t?.kind==='creativeReview47'&&x?x.applications.find(a=>a.id===t.application47&&a.status==='submitted'&&a.v328&&a.cast328):null;
 const work=t?.kind==='creativeWork47'&&x?x.applications.find(a=>a.id===t.application47&&a.status==='active'&&a.agent328):null;
 const fee=work?fin328(t.offer47?.fee):0;
 const {out,added}=fresh328(()=>B328.finishTask.call(this,t,...r));
 if(review)safe328(()=>{
  const a=review,plan=planOf328(a.offer,a),want=a.cast328.role;
  const e=added.find(e=>/^(Предложение по творческому проекту|Отказ по творческой заявке)$/.test(e.title));
  if(a.status==='offered'){
   let kind='yes';
   if(plan&&fin328(a.roll)>=fin328(a.probability)*(1-fin328(a.cast328.o))){
    const r2=otherRole328(a.offer,{...plan,role:want});
    if(r2){
     kind='other';
     const np={...plan,role:r2};
     if(typeof extras293==='function')np.x293=extras293(np,a.offer,a);
     a.offer={...a.offer,plan293:np};a.cast328.got=r2;
    }
   }
   a.cast328.out=kind;
   if(e)castRecord328(a,kind,want,kind==='other'?a.offer.plan293:plan,e);
  }else if(a.status==='rejected'){
   a.cast328.out='no';
   if(e)castRecord328(a,'no',want,plan,e);
  }
 });
 if(work&&work.status==='completed')safe328(()=>{
  const c=cut328(work,fee);
  const e=c&&added.find(e=>e.title==='Работа добавлена в портфолио');
  if(e)e.text+=fill328(T328.agentCut,{M:money(c)});
 });
 if(t?.kind==='creativeWork47')safe328(markAgent328);
 return out;
};
cancelTask=function(id,...r){
 const t=s?.clock?.tasks?.find(t=>t.id===id);
 if(t?.kind==='direct328'&&!['completed','cancelled'].includes(t.state))safe328(()=>{
  const x=dirShow328(t);if(x)delete x.dir328;
 });
 const a=t?.kind==='creativeWork47'&&s.creative47?creative47().applications.find(a=>a.id===t.application47):null;
 const {out,added}=fresh328(()=>B328.cancelTask.call(this,id,...r));
 // Аванс 327 вернули студии, комиссия агенту с него остаётся — так и сказано в записи.
 if(a&&fin328(a.agentCut328)>0)safe328(()=>{
  const e=added.find(e=>/^Аванс возвращён · /.test(e.title));
  if(e&&!e.text.includes(T328.agentKeep.slice(0,12)))e.text+=fill328(T328.agentKeep,{M:money(a.agentCut328)});
 });
 return out;
};

// ---------- подборка: кризис и агент ----------
if(B328.creativeBrief184)creativeBrief184=function(offer,tier,...r){
 const out=B328.creativeBrief184.call(this,offer,tier,...r);
 safe328(()=>{
  if(!out||!stageTrack328(out.track)||!crisisNow328(out.country))return;
  out.fee=Math.round(fin328(out.fee)*C328.crisis.fee);out.crisis328=1;
  if(tier)out.cut328=1;
 });
 return out;
};
function agentTrack328(){
 if(typeof portfolio47!=='function')return 'theatre';
 return [...C328.tracks].sort((a,b)=>portfolio47(b).count-portfolio47(a).count)[0];
}
if(B328.creativeMarket47)creativeMarket47=function(track,...r){
 const x=s?creative47():null,key=s?s.country+':'+Math.floor(s.clock.ticks/3):'',had=!!x?.markets?.[key];
 const out=B328.creativeMarket47.call(this,track,...r);
 if(had||!x?.markets?.[key])return out;
 safe328(()=>{
  let list=x.markets[key].filter(o=>!o.cut328);
  if(agentHere328()&&s.age>=18){
   const tr=agentTrack328(),base=list.filter(o=>o.track===tr).sort((a,b)=>fin328(b.fee)-fin328(a.fee))[0];
   if(base){
    const o={...base,id:id16('brief47'),fee:Math.round(fin328(base.fee)*C328.agent.fee),agent328:1};
    delete o.plan293;delete o.st328;
    list.push(o);
    if(typeof offerPlan293==='function')offerPlan293(o,null);
   }
  }
  x.markets[key]=list;x.offers=list;x.market=key;
 });
 return x.offers.filter(o=>!track||o.track===track);
};

// Кризис и предложения, которые приходят сами (постоянный заказчик 50, кино 191, смежный проект 193): гонорар ниже.
// Полный метр 327 уже дешевле через fee327 — его не трогаем второй раз.
for(const k of ['clientInvitation50','cinemaInvitation191','creativeBridge193']){
 const base=typeof window[k]==='function'?window[k]:null;if(!base)continue;
 window[k]=function(...r){
  const x=s?.creative47?creative47():null,n=x?x.applications.length:0;
  const out=base.apply(this,r);
  safe328(()=>{
   if(!x)return;
   for(const a of x.applications.slice(n)){
    const o=a.offer;
    if(!o||o.v327||o.crisis328||!stageTrack328(o.track)||!crisisNow328(o.country))continue;
    o.fee=Math.round(fin328(o.fee)*C328.crisis.fee);o.crisis328=1;
   }
   markAgent328();
  });
  return out;
 };
}

// ---------- карточка предложения ----------
if(B328.offerMenu47)offerMenu47=function(id,application=false,...rest){
 const x=s?.creative47?creative47():null,a=application?x?.applications.find(a=>a.id===id):null,o=a?.offer||x?.offers?.find(o=>o.id===id);
 if(!o||!stageTrack328(o.track))return B328.offerMenu47.call(this,id,application,...rest);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  safe328(()=>{
   const plan=o.track==='theatre'?planOf328(o,a):null,info=!a?castInfo328(o):null,q=!a?creativeCheck47(o):null;
   const crisis=crisisNow328(o.country);
   if(typeof nextCard273!=='undefined'&&nextCard273?.kind==='creative27310'&&typeof nextCard273.build==='function'){
    const b0=nextCard273.build;
    nextCard273.build=function(ctx,...rr){
     const cd=b0.call(this,ctx,...rr);
     safe328(()=>{
      cd.rows=cd.rows||[];
      if(o.st328){
       const g=o.st328.cross,note=g?fill328(T328.crossNote,{W:T328.who[g],Y:T328.whoAcc[heroG328()]||''}):'';
       cd.rows.push({label:T328.expRow,value:expText328(o),...(note?{note}:{})});
      }
      const pct=a?(a.agent328||(a.status==='offered'?agentFor328(a):0)):agentHere328()&&agent328().pct;
      if(pct>0)cd.rows.push({label:T328.agentRow,value:fill328(T328.agentRowVal,{P:pc328(pct),M:money(Math.round(fin328(o.fee)*pct))})});
      if(cd.chance&&crisis)cd.chance.note=T328.crisisNote;
     });
     return cd;
    };
   }
   if(Array.isArray(opts)&&!a&&q&&!q.why.length)opts=opts.map(z=>{
    if(!/^(Подать заявку|Записаться на пробы) · /.test(String(z?.label||''))||z.disabled)return z;
    const p=q.probability,hint=info&&info.o>0?fill328(T328.hintApply,{P:pc328(p),R:info.role,A:pc328(p*(1-info.o)),B:pc328(p*info.o)}):fill328(T328.hintApplyPlain,{P:pc328(p)});
    return {...z,hint:hint+(o.agent328?' · '+T328.agentBrief:'')};
   });
  });
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B328.offerMenu47.call(this,id,application,...rest);}finally{show=showBase;}
};

// ---------- 3. студия ----------
// Взрослая пьеса каталога (P…): не детская сказка и не детская пьеса с ролями 272.2 (P0329 «Питер Пэн»), не детский
// клуб (до 18 лет) и не герой младше 12.
function studioAdult328(w,m){
 const id=String(w?.id||'');
 if(!/^P/.test(id)||(typeof roleSex2722!=='undefined'&&roleSex2722[id]))return false;
 if(s.age<12||fin328(clubsCatalog19?.[m?.type]?.maxAge,120)<18)return false;
 return true;
}
function studioExp328(m,w,started){return studioAdult328(w,m)&&h328('sexp|'+m.id+'|'+started)<C328.exp.share;}
// Классическая взрослая постановка 328, где для вас есть роли вашего пола: роли другого пола не дают.
function studioClassic328(m,w,p){
 const g=heroG328();
 return !!p?.v328&&!p.exp328&&studioAdult328(w,m)&&!!g&&(w.roles||[]).some(r=>fits328(r,w.id,g));
}
function studioOdds328(m,w,role){
 const C=C328.studio,i=(w?.roles||[]).indexOf(role);
 let p=i===0?C.lead:i>0&&i<3?C.main:C.rest;
 const hob=clubsCatalog19?.[m?.type]?.hobby||'theatre',sk=fin328(s.hobbies?.[hob]?.skill);
 p+=(sk-30)*C.skill;
 if(!studioAdult328(w,m))p+=C.kids;
 return cl328(p,C.lo,C.hi);
}
function studioWhy328(m,p,w,role){
 if(!studioClassic328(m,w,p))return '';
 const g=heroG328();if(fits328(role,w.id,g))return '';
 return fill328(T328.studioWhyClassic,{W:T328.who[sexOf328(role,w.id)]||''});
}
// Отказали в просьбе: педагог даёт роль вашего пола или общую (в экспериментальной — любую), если такая есть.
function studioOther328(m,w,p,want){
 const g=heroG328(),rest=(w.roles||[]).filter(r=>r!==want);
 const pref=rest.filter(r=>p.exp328&&studioAdult328(w,m)||!g||fits328(r,w.id,g));
 return pick328(pref.length?pref:rest,'sother|'+m.id+'|'+p.started)||null;
}
if(B328.playMonth2722)playMonth2722=function(m,...r){
 const p0=m?.program245||null,k0=p0?.progress,w0=p0?safe328(()=>clubWork245(m)):null,T=s.clock.ticks;
 if(p0&&k0===1&&w0)safe328(()=>{
  const want=p0.want328;
  if(!want||p0.role!==want.role)return;
  p0.want328=null;
  if(fin328(want.roll)<fin328(want.p)){p0.got328=1;return;}
  const other=studioOther328(m,w0,p0,want.role);
  if(other){p0.role=other;p0.roleAuto2722=true;p0.deny328=want.role;}
 });
 // Педагог сам даёт роль (режим «авто» при создании, никто не выбрал при распределении): в классической взрослой
 // постановке — вашего пола. Один pick, как у autoRole2722 (счёт Math.random прежний).
 const ar0=typeof autoRole2722==='function'?autoRole2722:null;
 if(ar0)autoRole2722=function(w,...rr){
  const classic=safe328(()=>{
   if(!studioAdult328(w,m))return false;
   const g=heroG328();if(!g||!(w.roles||[]).some(x=>fits328(x,w.id,g)))return false;
   const p=m.program245;
   return p&&p.work===w.id?!!p.v328&&!p.exp328:!studioExp328(m,w,T);
  },false);
  if(!classic)return ar0.call(this,w,...rr);
  const g=heroG328(),roles=w.roles||[],fit=roles.filter(x=>fits328(x,w.id,g));
  return pick(fit.length?fit:roles);
 };
 const prem=window.__premiere2722;
 let res;
 try{res=fresh328(()=>B328.playMonth2722.call(this,m,...r));}finally{if(ar0)autoRole2722=ar0;}
 const {out,added}=res;
 safe328(()=>{
  const p=m.program245;
  // Новая постановка: метка 328 и классическая/экспериментальная.
  if(p&&p!==p0&&!p.v328&&p.started===T){p.v328=1;const w=clubWork245(m);p.exp328=studioExp328(m,w,p.started)?1:0;}
  if(p0&&k0===1&&w0){
   const e=added.find(e=>e.title==='Роль · «'+w0.title+'»');
   if(e&&p0.deny328)e.text+=fill328(T328.studioDeny,{R:p0.deny328});
   else if(e&&p0.got328)e.text+=T328.studioGot;
  }
  if(p0&&k0===5&&w0&&m.program245!==p0)studioPremiere328(m,w0,p0,added,prem);
 });
 return out;
};
function studioPremiere328(m,w,p,added,prem0){
 if(!p.role)return;
 const C=C328.studio,i=(w.roles||[]).indexOf(p.role),size=i===0?0:i>0&&i<3?1:2;
 const hob=clubsCatalog19?.[m.type]?.hobby||'theatre',h=s.hobbies?.[hob],sk=fin328(h?.skill);
 const sc=sk/100*.6+h328('sprem|'+m.id+'|'+p.started)*.4+(size===0?.05:0),tone=sc>=.6?'good':sc>=.35?'ok':'low';
 s.mood=cl328(fin328(s.mood)+C.mood[size],0,100);
 if(h)h.skill=Math.min(100,sk+C.grow[size]);
 const line=' '+pick328(T328.prem[tone],'sline|'+m.id+'|'+p.started)+(p.exp328?T328.premExp:'');
 const e=added.find(e=>e.title==='Премьера · «'+w.title+'»');
 if(e){e.text+=line;return;}
 const pr=window.__premiere2722;
 if(pr&&pr!==prem0&&pr.title===w.title)pr.text+=line;
}
if(B328.seasonLines2722)seasonLines2722=function(m,inMenu=false,...r){
 const lines=B328.seasonLines2722.call(this,m,inMenu,...r);
 return safe328(()=>{
  const p=m?.program245,w=p&&clubWork245(m);
  if(!p||!w||!Array.isArray(lines))return lines;
  const out=lines.slice();
  if(p.want328&&p.role===p.want328.role&&p.progress<2){
   const i=out.findIndex(l=>/^Ваша роль: /.test(l));
   if(i>=0)out[i]=fill328(T328.studioWant,{R:p.want328.role,P:pc328(p.want328.p)});
  }
  if(p.v328&&studioAdult328(w,m)){
   const E=p.exp328?T328.exp:T328.classic,j=out.findIndex(l=>/^Постановка: /.test(l));
   if(j>=0)out[j]+=fill328(T328.studioLineAdd,{E});
   else{const i=out.findIndex(l=>/^Этап: /.test(l));out.splice(i>=0?i+1:out.length,0,fill328(T328.studioLine,{E}));}
  }
  return out;
 },lines);
};
if(B328.clubRoles245)clubRoles245=function(id,...r){
 const m=typeof clubState19==='function'?clubState19().memberships.find(m=>m.id===id):null,w=m&&clubWork245(m),p=m?.program245;
 if(!w?.roles?.length||!p||clubKind245(m)!=='play')return B328.clubRoles245.call(this,id,...r);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  safe328(()=>{
   if(!Array.isArray(opts))return;
   opts=opts.map(z=>{
    const role=z?.label;if(!w.roles.includes(role)||role===p.role&&(!p.want328||p.progress>=2))return z;
    const why=studioWhy328(m,p,w,role)||(p.progress>=2&&p.ask328?T328.studioAsked:'');
    if(why)return {...z,disabled:true,why};
    const odds=studioOdds328(m,w,role),fn0=z.fn;
    return {...z,hint:fill328(T328.studioHint,{P:pc328(odds)}),fn:()=>{
     if(m.program245!==p||p.progress>=3)return fn0();
     if(p.progress>=2){
      p.ask328=1;
      if(h328('sask|'+m.id+'|'+p.started+'|'+role)<odds){p.want328=null;return fn0();}
      if(typeof toast==='function')toast(T328.studioNo);save();return clubProgramMenu245(id);
     }
     p.want328={role,p:+odds.toFixed(3),roll:+h328('swant|'+m.id+'|'+p.started+'|'+role).toFixed(4)};
     return fn0();
    }};
   });
  });
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B328.clubRoles245.call(this,id,...r);}finally{show=showBase;}
};

// ---------- 4. штатный актёр ----------
function standing328(){
 const sk=typeof profileScore46==='function'?fin328(profileScore46('theatre')):0;
 const mo=fin328(path16?.().experience?.jobs?.stageactor,fin328(s.job?.tenure));
 const rank=fin328(s.job?.rank27524,1),rep=fin328(s.reputation262?.theatre?.value,1);
 return cl328(.45*sk/100+.3*Math.min(1,mo/C328.staff.months)+.15*Math.min(1,(rank-1)/3)+.1*Math.min(1,Math.max(0,rep-1)),0,1);
}
function staffSize328(play,role){const i=(play?.roles||[]).indexOf(role);return i===0?'lead':i>0&&i<3?'main':'rest';}
function staffRoles328(c){
 const play=playById328(c.id),g=heroG328(),roles=play?.roles||[];
 const fit=roles.filter(r=>c.exp||fits328(r,c.id,g));
 return fit.length?fit:roles;
}
function askOdds328(c,role){
 const A=C328.staff.ask,size=staffSize328(playById328(c.id),role);
 return cl328(A[size]+A.stand*(standing328()-.5),C328.staff.lo,C328.staff.hi);
}
function newShow328(tr,T){
 if(typeof plays2752!=='function')return null;
 const used=new Set((tr.past||[]).slice(-12).map(x=>x.id));
 const pool=typeof castPlays2752==='function'?castPlays2752(s.country,heroG328()):plays2752(s.country);
 const all=pool.filter(p=>(p.roles||[]).length>=2),list=all.filter(p=>!used.has(p.id));
 const play=pick328(list.length?list:all,'show|'+tr.emp+'|'+T);if(!play)return null;
 return {id:play.id,title:play.title,author:typeof author2752==='function'?author2752(play.author):'',t0:T,k:0,exp:h328('sexp|'+tr.emp+'|'+T)<C328.exp.share?1:0,role:null,want:null};
}
function distribute328(tr,c){
 const play=playById328(c.id),roles=staffRoles328(c);
 if(c.want&&roles.includes(c.want.role)&&fin328(c.want.roll)<fin328(c.want.p)){c.role=c.want.role;c.got=1;return;}
 const S=C328.staff,st=standing328(),lead=S.lead[0]+S.lead[1]*st,r=h328('dist|'+tr.emp+'|'+c.t0);
 const by=g=>roles.filter(x=>x!==c.want?.role&&staffSize328(play,x)===g);
 const order=r<lead?['lead','main','rest']:r<lead+S.main?['main','rest','lead']:['rest','main','lead'];
 for(const g of order){const l=by(g);if(l.length){c.role=pick328(l,'drole|'+tr.emp+'|'+c.t0);break;}}
 if(!c.role)c.role=pick328(roles,'drole|'+tr.emp+'|'+c.t0)||null;
 if(c.want)c.deny=c.want.role;
}
function staffPremiere328(tr,c){
 const S=C328.staff,play=playById328(c.id),size=staffSize328(play,c.role),i=size==='lead'?0:size==='main'?1:2;
 const sk=typeof profileScore46==='function'?fin328(profileScore46('theatre')):0;
 const q=Math.round(cl328(sk*S.q.k+S.q.c+h328('q|'+tr.emp+'|'+c.t0)*S.q.h,0,100));
 const tone=q>=70?'good':q>=50?'ok':'low';
 s.mood=cl328(fin328(s.mood)+S.mood[i],0,100);
 if(typeof specialtyState46==='function'){const sp=specialtyState46().skills;sp.theatre=Math.min(100,Math.max(fin328(sp.theatre),sk)+S.grow[i]);}
 if(typeof reputation262==='function'&&q>=S.rep.at){const rp=reputation262('theatre');rp.value=Math.min(3,rp.value+S.rep.k*(q-S.rep.at)/40*(3-rp.value)/2);rp.last=s.clock.ticks;}
 else if(typeof reputation262==='function')reputation262('theatre').last=s.clock.ticks;
 // Работа в портфолио — с планом 2752 этой постановки (название, роль), отзывы 313.
 if(typeof creative47==='function'){
  const w={id:id16('stage328'),title:c.title,track:'theatre',quality:q,tick:s.clock.ticks,kind:'staff328',country:s.country,specialty184:'acting'};
  creative47().works.push(w);
  const plan={track:'theatre',nk:'show',key:'acting',title:c.title,play:c.id,author:c.author||'',role:c.role};
  safe328(()=>{
   if(typeof workMeta60!=='function')return;
   const prev=taskNow2752;taskNow2752={id:w.id,plan2752:plan};
   try{workMeta60(w);}finally{taskNow2752=prev;}
   // В портфолио — роль в труппе, а не «своя работа»: формат и срок постановки.
   if(w.details60){w.details60.format=fill328(T328.staffFormat,{E:s.job?.employer||'Театр'});w.details60.duration=6;}
  });
  if(typeof plan313==='function')w.rev313=plan313(w.id,s.clock.ticks,'theatre');
  c.work=w.id;
 }
 return {tone,size};
}
function staffMonth328(){
 if(!staffNow328()){const tr=s.stage328?.tr;if(tr?.cur)tr.cur=null;return;}
 const st=st328(),T=s.clock.ticks,emp=s.job.employer||'Театр',E=emp;
 const tr=st.tr??={past:[]};
 if(tr.emp!==emp){tr.emp=emp;tr.cur=null;tr.next=T;}
 // В декрете и в отпуске за свой счёт сезон ждёт: постановка не идёт дальше, новая не начинается.
 const away=safe328(()=>typeof leaveNow302==='function'&&leaveNow302(T)||typeof parentalLeave54==='function'&&parentalLeave54('player'),false);
 if(away){if(tr.cur)tr.cur.last=T;return;}
 let c=tr.cur;
 if(!c){if(T<fin328(tr.next,T))return;c=tr.cur=newShow328(tr,T);if(!c)return;}
 if(c.last===T)return;
 c.last=T;c.k++;
 const Q=qt328(c.title),A=c.author?' ('+c.author+')':'';
 if(c.k===1){
  log(fill328(T328.staffNewTitle,{Q}),fill328(T328.staffNew,{E,Q,A,X:c.exp?T328.staffExp:'',M:inMonth328(T+5)}),'Творчество');
 }else if(c.k===2){
  distribute328(tr,c);
  const size=T328.size[staffSize328(playById328(c.id),c.role)];
  const W=c.got?T328.staffRoleGot:c.deny?fill328(T328.staffRoleDeny,{R:c.deny}):'';
  log(fill328(T328.staffRoleTitle,{Q}),fill328(T328.staffRole,{E,R:c.role||'',S:size,W}),'Творчество');
 }else if(c.k>=6){
  const r=staffPremiere328(tr,c);
  log(fill328(T328.staffPremTitle,{Q}),fill328(T328.staffPrem,{E,Q,R:c.role||'',L:pick328(T328.premStaff[r.tone],'pline|'+tr.emp+'|'+c.t0)+(c.exp?T328.premExp:'')}),'Творчество');
  tr.past.push({id:c.id,title:c.title,role:c.role,t0:c.t0,t:T,work:c.work||null});tr.past=tr.past.slice(-20);
  tr.cur=null;tr.next=T+1;
 }
}
function seasonMenu328(){
 const tr=s.stage328?.tr,c=staffNow328()?tr?.cur:null,R=T328.rows;
 const rows=[],opts=[];
 if(!staffNow328()){show(T328.seasonTitle,T328.seasonNone,[{label:'Закрыть',fn:()=>{}}]);return;}
 rows.push(fact20(R.theatre,s.job.employer||'Театр'));
 if(c){
  const play=playById328(c.id);
  rows.push(fact20(R.show,qt328(c.title)+(c.author?' · '+c.author:'')+(c.exp?' · '+T328.exp:'')));
  rows.push(fact20(R.stage,T328.stages[Math.max(0,Math.min(5,c.k-1))]||''));
  rows.push(fact20(R.role,c.role?c.role+' ('+T328.size[staffSize328(play,c.role)]+')':c.want?fill328(T328.roleWant,{R:c.want.role,P:pc328(c.want.p)}):T328.roleWait));
  const why0=c.k>=2?T328.askWhy.late:c.want?T328.askWhy.asked:'',fitAll=staffRoles328(c);
  for(const role of (play?.roles||[]).slice(0,8)){
   const g=heroG328(),why=why0||(!fitAll.includes(role)?fill328(T328.askWhy.classic,{W:T328.who[sexOf328(role,c.id)]||''}):'');
   const p=askOdds328(c,role);
   opts.push({label:fill328(T328.askLabel,{R:role}),hint:why?'':fill328(T328.askHint,{P:pc328(p)}),disabled:!!why,why,fn:()=>{
    const cur=s.stage328?.tr?.cur;if(cur!==c||c.k>=2||c.want)return;
    c.want={role,p:+p.toFixed(3),roll:+h328('ask|'+tr.emp+'|'+c.t0+'|'+role).toFixed(4)};
    if(typeof toast==='function')toast(T328.askDone);save();seasonMenu328();
   }});
  }
 }else rows.push(fact20(R.show,T328.seasonWait));
 const past=(tr?.past||[]).slice(-3).reverse().map(x=>qt328(x.title)+(x.role?' — '+x.role:''));
 if(past.length)rows.push(fact20(R.past,past.join('; ')));
 nextDetail20={sections:[section20(T328.seasonTitle,rows)]};
 show(T328.seasonTitle,T328.seasonText,[...opts,{label:'Закрыть',fn:()=>{}}]);
}

// ---------- 5. агент ----------
function agentWorks328(){
 if(typeof portfolio47!=='function'||!s.creative47)return 0;
 return C328.tracks.reduce((n,t)=>n+portfolio47(t).count,0);
}
function agentRep328(){return Math.max(1,...C328.tracks.map(t=>fin328(s.reputation262?.[t]?.value,1)));}
function agentWhy328(){
 const A=C328.agent,ag=s.stage328?.ag0;
 if(s.age<A.age)return T328.agentWhy.age;
 if(agentWorks328()<A.works&&agentRep328()<A.rep)return fill328(T328.agentWhy.works,{N:A.works});
 if(ag&&s.clock.ticks<fin328(ag.retry))return fill328(T328.agentWhy.retry,{D:typeof sinceMonth273==='function'?sinceMonth273(ag.retry):''});
 return '';
}
function agentOdds328(){
 const A=C328.agent,sk=Math.max(0,...C328.tracks.map(t=>typeof profileScore46==='function'?fin328(profileScore46(t)):0));
 return cl328(A.base+A.perWork*Math.min(A.maxWorks,agentWorks328())+A.perRep*(agentRep328()-1)+A.skill*sk,A.lo,A.hi);
}
function agentName328(n){return pick328(stage328Agencies,'agname|'+s.country+'|'+n);}
function agentHire328(){
 if(s.dead||agent328()&&agentHere328()||agentWhy328())return false;
 const st=st328(),n=fin328(st.ag0?.n),p=agentOdds328(),A=agentName328(n);
 const ok=h328('agent|'+n)<p;
 st.ag0={n:n+1,retry:ok?0:s.clock.ticks+C328.agent.retry};
 if(ok){
  const P=C328.agent.pct,pct=Math.round((P[0]+(P[1]-P[0])*h328('agpct|'+n))*100)/100;
  st.ag={name:A,pct,cc:s.country,t0:s.clock.ticks};
  log(fill328(T328.agentYesTitle,{A}),fill328(T328.agentYes,{A,P:pc328(pct)}),'Творчество');
 }else log(fill328(T328.agentNoTitle,{A}),fill328(T328.agentNo,{A}),'Творчество');
 save();return ok;
}
function agentFire328(){
 const a=agent328();if(!a)return;
 delete s.stage328.ag;
 log(fill328(T328.agentOffTitle,{A:a.name}),fill328(T328.agentOff,{A:a.name}),'Творчество');
 save();
}
function agentMenu328(){
 const a=agent328(),why=agentWhy328(),n=fin328(s.stage328?.ag0?.n),p=agentOdds328();
 const text=T328.agentText+(a?'\n'+fill328(a.cc===s.country?T328.agentNow:T328.agentAway,{A:a.name,P:pc328(a.pct)}):'');
 const opts=[];
 if(!a||a.cc!==s.country){
  const P=C328.agent.pct;
  opts.push({label:fill328(T328.agentHire,{P:pc328(p)}),hint:fill328(T328.agentHint,{P:pc328(P[0])+'–'+pc328(P[1])}),disabled:!!why,why,
   fn:()=>{agentHire328();agentMenu328();}});
 }
 if(a)opts.push({label:T328.agentFire,fn:()=>{agentFire328();agentMenu328();}});
 opts.push({label:'Закрыть',fn:()=>{}});
 show(T328.agentTitle,text,opts);
}

// ---------- 6. кризис: записи ----------
function crisisMonth328(){
 const c=crisis328(s.country),st=s.stage328,was=st?.cr||null;
 if(c&&(!was||was.from!==c.from||was.cc!==s.country)){
  st328().cr={from:c.from,to:c.to,cc:s.country};
  if(relevant328()){
   const C=typeof inCountry27536==='function'?inCountry27536(s.country):'';
   log(T328.crisisTitle,fill328(T328.crisis,{C:cap328(C)}),'Творчество');
  }
 }else if(!c&&was){
  delete st.cr;
  if(relevant328()&&was.cc===s.country)log(T328.crisisEndTitle,T328.crisisEnd,'Творчество');
 }
}

// ---------- 7. своя постановка ----------
const draft328={};
function dirShow328(t){
 const b=typeof bzById272==='function'?bzById272(t.biz328):null,st=b?.rep286;
 return st?.shows?.find(x=>x.id===t.show328&&x.start===t.start328)||null;
}
function dirSkill328(){return typeof profileScore46==='function'?fin328(profileScore46('theatre')):0;}
function dirFx328(sk){
 const D=C328.dir,f=cl328(sk/100,0,1);
 return {app:D.app[0]+(D.app[1]-D.app[0])*f,rev:D.rev[0]+(D.rev[1]-D.rev[0])*f};
}
function dirWhy328(b,st){
 if(s.age<C328.dir.age)return T328.dirWhy.age;
 if(typeof mgr317==='function'&&mgr317(b))return T328.dirWhy.mgr;
 if(typeof playerHere317==='function'&&!playerHere317(b))return T328.dirWhy.away;
 if((s.clock.tasks||[]).some(t=>t.kind==='direct328'&&t.biz328===b.id&&!['completed','cancelled'].includes(t.state)))return T328.dirWhy.busy;
 return '';
}
function direct328(id,pid){
 const b=bzById272(id),st=typeof rep286State==='function'?rep286State(b):null,p=typeof play286==='function'?play286(pid):null;
 if(!b||!st||!p)return false;
 const why=dirWhy328(b,st)||(typeof stageWhy286==='function'?stageWhy286(b,st,p):'');
 if(why){if(typeof toast==='function')toast(why);return false;}
 const H=C328.dir.hours,label=fill328(T328.dirTask,{Q:qt328(p.title)});
 const go=()=>{
  const T=s.clock.ticks;
  if(!stage286(id,pid))return false;
  const x=st.shows.find(y=>y.id===pid&&y.start===T);if(!x)return false;
  x.dir328={s:Math.round(dirSkill328())};
  task16('direct328',label,Math.max(1,fin328(x.prem)-T),{biz328:id,show328:pid,start328:T},H);
  save();if(typeof repertoireMenu286==='function')repertoireMenu286(id);
  return true;
 };
 if(typeof gate276==='function'&&!gate276({label,hours:H,area:'plans',go}))return false;
 return go();
}
function dirMonth328(){
 const T=s.clock.ticks;
 for(const t of (s.clock.tasks||[]).filter(t=>t.kind==='direct328'&&!['completed','cancelled'].includes(t.state))){
  const x=dirShow328(t);
  if(!x||fin328(x.prem)<=T){t.progress=t.duration;archiveTask05(t,'completed');}
 }
}
if(B328.stage286)stage286=function(id,pid,...r){
 const T=s?.clock?.ticks,ok=B328.stage286.call(this,id,pid,...r);
 safe328(()=>{
  const key=id+'|'+pid;if(!ok||!draft328[key])return;
  const x=bzById272(id)?.rep286?.shows?.find(y=>y.id===pid&&y.start===T);
  if(x)x.exp328=1;
  delete draft328[key];
 });
 return ok;
};
if(B328.playMenu286)playMenu286=function(id,pid,...r){
 const b=typeof bzById272==='function'?bzById272(id):null,p=typeof play286==='function'?play286(pid):null;
 if(!b||!p||!s)return B328.playMenu286.call(this,id,pid,...r);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  safe328(()=>{
   if(title!==p.title||!Array.isArray(opts))return;
   const st=b.rep286,why=dirWhy328(b,st)||(typeof stageWhy286==='function'?stageWhy286(b,st,p):''),fx=dirFx328(dirSkill328());
   const months=typeof prep286==='function'?prep286(p):1,on=!!draft328[id+'|'+pid];
   const R=fx.rev>.02?T328.dirRev.up:fx.rev<-.02?T328.dirRev.down:T328.dirRev.same;
   const dir={label:fill328(T328.dirLabel,{H:C328.dir.hours}),hint:fill328(T328.dirHint,{M:months,A:'×'+fx.app.toFixed(2).replace('.',','),R}),
    disabled:!!why,why,fn:()=>direct328(id,pid)};
   const exp={label:fill328(T328.expLabel,{V:on?T328.expOn:T328.expOff}),hint:T328.expHint,fn:()=>{
    if(draft328[id+'|'+pid])delete draft328[id+'|'+pid];else draft328[id+'|'+pid]=1;playMenu286(id,pid);}};
   const i=opts.findIndex(z=>z?.label==='Назад');
   opts=i>=0?[...opts.slice(0,i),dir,exp,...opts.slice(i)]:[...opts,dir,exp];
   if(typeof nextCard273!=='undefined'&&nextCard273?.kind==='play286'&&typeof nextCard273.build==='function'){
    const b0=nextCard273.build;
    nextCard273.build=function(ctx,...rr){
     const cd=b0.call(this,ctx,...rr);
     safe328(()=>{
      cd.main=[...(cd.main||[]),/^Поставить (самому|самой) · /];
      cd.settings=[...(cd.settings||[]),/^Экспериментальная постановка · /];
      if(on)cd.rows=[...(cd.rows||[]),{label:T328.expKind||T328.expRow,value:T328.expYes}]; /* 275.92: «Постановка» — уже строка цены */
     });
     return cd;
    };
   }
  });
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B328.playMenu286.call(this,id,pid,...r);}finally{show=showBase;}
};
function own328(b){return typeof theatre286==='function'&&theatre286(b);}
// Ставите вы — режиссёр труппы 317 этот спектакль не ставит: его прибавку (castMult317/castRev317) снимаем.
function staffDir328(b){
 return safe328(()=>typeof members317==='function'&&typeof live317==='function'&&members317(b).some(m=>m.r==='director'&&live317(m)),false);
}
if(B328.appeal286)appeal286=function(b,x,...a){
 const v=B328.appeal286.call(this,b,x,...a);
 if(!x||!own328(b))return v;
 return safe328(()=>{
  let k=1;
  if(x.dir328){k*=dirFx328(fin328(x.dir328.s)).app;if(staffDir328(b))k/=fin328(troupe317Cfg?.director?.app,1)||1;}
  if(x.exp328)k*=C328.exp.app;return v*k;
 },v);
};
if(B328.score2861)score2861=function(b,x,...a){
 const v=B328.score2861.call(this,b,x,...a);
 if(!x||!own328(b))return v;
 return safe328(()=>{
  let d=0;
  if(x.dir328){d+=dirFx328(fin328(x.dir328.s)).rev;if(staffDir328(b))d-=fin328(troupe317Cfg?.director?.rev);}
  if(x.exp328)d+=(h328('exprev|'+b.id+'|'+x.id+'|'+x.prem)-.5)*C328.exp.rev;
  return v+d;
 },v);
};
if(B328.premiereText286)premiereText286=function(b,x,...a){
 const t=B328.premiereText286.call(this,b,x,...a);
 return safe328(()=>t+(x?.dir328?T328.premDir:'')+(x?.exp328?T328.premExpOwn:''),t);
};
if(B328.reviewText2861)reviewText2861=function(b,x,r,...a){
 const t=B328.reviewText2861.call(this,b,x,r,...a);
 return safe328(()=>x?.dir328&&r?.tone&&T328.revDir[r.tone]?t+' '+T328.revDir[r.tone]:t,t);
};
if(B328.roleSex317)roleSex317=function(x,role,...a){
 if(x?.exp328)return 'n';
 return B328.roleSex317.call(this,x,role,...a);
};

// ---------- месяц, меню, поиск ----------
autonomousMonth=function(...r){
 const out=B328.autonomousMonth.apply(this,r);
 if(s&&!s.dead)safe328(()=>{
  crisisMonth328();markAgent328();
  // Итоги сезона труппы — итог вашей работы (ownContext277): без «раз в полгода», в пределах 12 за год.
  const cx=typeof ctx277!=='undefined'&&Array.isArray(ctx277)?ctx277:null;
  if(cx)cx.push('staffMonth328');
  try{staffMonth328();}finally{if(cx)cx.pop();}
  dirMonth328();
 });
 return out;
};
if(B328.creativeTrackMenu47)creativeTrackMenu47=function(track,...rest){
 if(!stageTrack328(track)||!s)return B328.creativeTrackMenu47.call(this,track,...rest);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  if(Array.isArray(opts))safe328(()=>{
   const add=[{label:T328.agentTitle,hint:agent328()?agent328().name:'',fn:agentMenu328}];
   if(track==='theatre'&&staffNow328())add.unshift({label:T328.seasonTitle,fn:seasonMenu328});
   const i=opts.findIndex(z=>/^Закрыть|^Назад/.test(String(z?.label||'')));
   opts=i>=0?[...opts.slice(0,i),...add,...opts.slice(i)]:[...opts,...add];
  });
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B328.creativeTrackMenu47.call(this,track,...rest);}finally{show=showBase;}
};
if(B328.actionCatalog24)actionCatalog24=function(...r){
 const list=B328.actionCatalog24.apply(this,r);
 return safe328(()=>[...list,
  {id:'agent328',group:'Работа',label:T328.agentTitle,keywords:'агент агентство кастинг пробы роли театр кино музыка',reason:s.age<18?T328.agentWhy.age:'',fn:agentMenu328},
  {id:'season328',group:'Работа',label:T328.seasonTitle,keywords:'театр труппа роль постановка премьера актёр',reason:staffNow328()?'':T328.seasonNone,fn:seasonMenu328}
 ],list);
};
if(B328.transformLife274)transformLife274=function(F,...r){
 const out=B328.transformLife274.call(this,F,...r);
 safe328(()=>{if(F)delete F.stage328;});
 return out;
};
