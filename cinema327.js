'use strict';
// 327 «Кино: полный метр и своё кино» (бэклог 0512, пункт 29; просьба владелицы 63). План — docs/plans/cinema/plan-327.md.
//  • Полный метр не делается как короткий: у проекта уровня 3+ (малобюджетный, студийный, крупный, международный —
//    уровни 184) есть этапы — подготовка, съёмки, монтаж — со своими месяцами и часами по тому, кто вы в проекте
//    (cinema327Cfg.stages/hours), бюджет и съёмочная группа (только показ), гонорар по роли и уровню (× кривая и
//    репутация 262). Это прежний заказ creative47 (creativeWork47): задача идёт весь срок, часы в неделе 276 меняет месяц
//    на границе этапа (t.v327.i), аванс 30% — при подписании (нажатие), остальное — прежним гонораром после монтажа
//    (a.paid, база tax266). Право работать (creativeRights47) и окно «Неделя не сходится» при согласии — по средним часам
//    проекта (o.hours), самый плотный этап — строкой на карточке.
//  • Приглашения в полный метр (invite327, месяц): по профессии (режиссёр, сценарист, оператор, монтажёр, актёр — реже),
//    по репутации 262 и работам в портфолио («Продюсер видел «…»»); шанс — h2752 по месяцу, не чаще раза в полгода.
//    Актёру без громкого имени — сначала пробы (probe327): шанс на кнопке = исход.
//  • Приглашение 191 после работы, если это полный метр, — те же этапы (makeFull327 в обёртке cinemaInvitation191).
//  • Своё кино: «Сценарий полного метра» → «Предложить сценарий студиям» (или питч-сессия на кинорынке за взнос) →
//    опцион / правки / отказ (числа на кнопке = исход) → опцион (деньги сразу) → запуск в производство (за права — в
//    месяц запуска) с предложением войти в группу (сценарий; «Попросить режиссуру» — шанс на кнопке) или «Права вернулись».
//    Отказались от группы — фильм выходит без вас. Состояние — w.own327 на работе-сценарии.
//  • Фильм из портфолио: кинофестиваль (fest327, шанс на кнопке = исход) — отбор двигает репутацию 262 (w.showcase198),
//    показ — свой пункт и окно «Фестивальный показ» (без остановки времени), премьера готового фильма — прежняя (offerPublic61).
//  После проверки: аванс возвращается при уходе до съёмок (refund327, строка в «Что изменится»); на границе этапа часы
//    растут, только если неделя сходится, иначе пауза и окно (stagesMonth327); остановленный проект часов не держит;
//    право работать — по средним часам (обёртка creativeRights47); предложения — окном через шлюз (cinema327-win.js).
//  • Вид работы для портфолио кино на выбор: короткий метр, клип, запись проб, документальная короткометражка, сценарий
//    полного метра (kindsMenu327).
// Деньги: всё разовое — pay327 (на счёт, в доход месяца и в базу tax266().creative), как прежние гонорары; регулярного нет,
// строк в «Финансах» нет. Взнос питч-сессии — spend231 при нажатии (prepaid27573.pitch327: не возвращается).
// Случайные числа игры не тратятся (h2752), отрисовка не пишет; старые предложения и задачи — как были.
const C327=cinema327Cfg,T327=cinema327T;
const B327={autonomousMonth,finishTask,cancelTask,acceptCreative47,offerMenu47,workDetail60,sampleWork47,creativeTrackMenu47,
 decisionItems24,decisionRecord24,decisionActive24,openDecision24,
 dismissKind59:typeof dismissKind59==='function'?dismissKind59:null,topic270:typeof topic270==='function'?topic270:null,
 cinemaInvitation191:typeof cinemaInvitation191==='function'?cinemaInvitation191:null};
if(typeof prepaid27573==='object')prepaid27573.pitch327={back:false,pay:['Питч-сессия'],why:'взнос за питч-сессию не возвращают'};

function fin327(v){v=Number(v);return Number.isFinite(v)?v:0;}
function h327(key){return typeof h2752==='function'?h2752('327|'+key):.5;}
function cl327(v,a,b){return Math.max(a,Math.min(b,v));}
function safe327(fn,fb=null){try{return fn();}catch(e){(window.__errors327??=[]).push(String(e?.stack||e));console.error(e);return fb;}}
function fill327(t,o={}){
 return String(t??'').replace(/\[([^|\]]*)\|([^\]]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
function qt327(t){return typeof qt2752==='function'?qt2752(t):'«'+String(t??'')+'»';}
function pc327(p){return Math.round(cl327(fin327(p),0,1)*100)+'%';}
function when327(t,form){try{return form==='until'?untilMonth273(t):form==='since'?sinceMonth273(t):form==='in'?inMonth273(t):month273(t,{});}catch(e){return '';}}
function own327(f){if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}}
function st327(){return s.cinema327??={v:1,next:0};}
function rep327(){const v=fin327(s?.reputation262?.cinema?.value);return v>0?cl327(v,.8,3):1;}
function wage327(cc){return fin327(countries[cc]?.wage)||fin327(c().wage);}
function feeF327(){
 const n=typeof workCount262==='function'?fin327(workCount262('cinema')):0;
 return (1+.6*Math.log2(1+n/5))*rep327();
}
function works327(){return typeof creative47==='function'&&s?.creative47?creative47().works.filter(w=>w.track==='cinema'):[];}
function app327(id){return s?.creative47?.applications?.find(a=>a.id===id)||null;}
function work327(id){return s?.creative47?.works?.find(w=>w.id===id)||null;}
function title327(w){return w?.story189?.title||w?.details60?.title||w?.title||'';}
function lvName327(lv){return T327.lv[lv]||T327.lv[3];}
function studio327(key){return qt327(T327.studios[Math.floor(h327('studio|'+key)*T327.studios.length)%T327.studios.length]);}
function pay327(v){
 v=fin327(v);if(!(v>=.5))return 0;
 s.cash=fin327(s.cash)+v;s.clock.income=fin327(s.clock.income)+v;
 try{if(typeof tax266==='function')tax266().creative+=v;}catch(e){}
 return v;
}

// ---------- полный метр: этапы, часы, гонорар ----------
function stages327(lv,role){
 const M=C327.stages[lv]||C327.stages[3],H=C327.hours[role]||C327.hours.acting;
 return ['prep','shoot','post'].map((k,i)=>({k,m:M[i],h:H[i]}));
}
function months327(st){return st.reduce((n,x)=>n+x.m,0);}
function avgH327(st){return Math.max(1,Math.round(st.reduce((n,x)=>n+x.m*x.h,0)/Math.max(1,months327(st))));}
function maxH327(st){return Math.max(...st.map(x=>x.h));}
function fee327(role,lv,cc){return Math.round(wage327(cc)*(C327.fee[role]??C327.fee.acting)*(C327.lvMul[lv]??1)*feeF327());}
// Предложение уровня 3+ становится полным метром: этапы, бюджет, группа, гонорар. Пишет в предложение — только при его
// создании (месяц, нажатие).
function makeFull327(o,{from='work',probe=false,own=null}={}){
 const lv=Math.max(3,Math.min(6,Math.round(fin327(o.level184)||3))),role=C327.hours[o.specialty184]?o.specialty184:'acting';
 const st=stages327(lv,role),cc=o.country||s.country,[A,B]=C327.team[lv];
 o.level184=lv;o.specialty184=role;
 o.v327={lv,role,st,bud:Math.round(wage327(cc)*C327.budget[lv]),team:Math.round(A+h327('team|'+o.id)*(B-A)),adv:C327.adv,from,probe:!!probe,...(own?{own}:{})};
 o.duration=months327(st);o.hours=avgH327(st);o.fee=fee327(role,lv,cc);o.fee262=true;
 if(o.project269?.title&&!/Сериал · эпизод/.test(o.title||''))o.title=o.project269.title+' · '+lvName327(lv);
 // 327 (после проверки): заказчик полного метра — киностудия, а не «Студия короткого метра» (clients50).
 safe327(()=>{
  if(typeof clients50!=='function')return;
  const S=o.v327.studio||String(own?work327(own)?.own327?.studio||'':'')||studio327(o.id),key='film327|'+cc+'|'+S;
  o.v327.studio=S;o.clientId50=key;o.clientSlot50=0;
  clients50().clients[key]??={id:key,country:cc,track:'cinema',slot:0,name:fill327(T327.client,{S,C:countries[cc]?.name||''}),contact:null,completed:[],history:[],lastCompleted:-1,lastInvite:-100,sequence:0};
 });
 return o;
}
function stageAt327(st,progress){
 let acc=0;for(let i=0;i<st.length;i++){acc+=st[i].m;if(progress<acc-1e-9)return i;}
 return st.length-1;
}
// Строки карточки предложения (только чтение).
function fullRows327(o,a){
 const V=o.v327,R=T327.rows,rows=[fact20(R.scale,lvName327(V.lv)),fact20(R.budget,fill327(T327.budget,{M:money(V.bud)})),
  fact20(R.team,fill327(T327.team,{A:Math.max(5,V.team-5),B:V.team+5}))];
 rows.push(fact20(R.stages,V.st.map(x=>fill327(T327.stageLine,{S:T327.stage[x.k],M:x.m,H:x.h})).join('; ')));
 const adv=a?.adv327??Math.round(fin327(o.fee)*V.adv);
 rows.push(fact20(R.fee,fill327(T327.feeLine,{F:money(o.fee),A:money(adv)})));
 const top=maxH327(V.st),job=s.job?fin327(s.workHours??40):0;
 rows.push(fact20(R.week,job&&top+job>60?fill327(T327.weekWarn,{H:top,J:job}):fill327(T327.weekOk,{H:top})));
 if(V.probe&&!a?.probed327)rows.push(fact20(R.probe,fill327(T327.probeRow,{H:C327.probe.hours,P:pc327(probeOdds327(o))})));
 if(V.own){const w=work327(V.own);if(w)rows.push(fact20(R.own,fill327(T327.ownRow,{T:title327(w)})));}
 return rows;
}

// ---------- пробы ----------
function probeOdds327(o){
 const P=C327.probe,p=typeof portfolio47==='function'?portfolio47('cinema'):{quality:0,count:0},T=s.clock.ticks;
 const skill=typeof profileScore46==='function'?profileScore46('cinema'):0;
 let v=typeof cast299==='function'?cast299(o.country||s.country,skill,p.quality,p.count):.25+skill*.004;
 if(works327().some(w=>w.kind327==='tape'&&T-fin327(w.tick)<=24))v+=P.tape;
 if(o.sourceWork191)v+=P.known;
 v+=P.rep*(rep327()-1);
 return cl327(v,P.lo,P.hi);
}
function startProbe327(a){
 const o=a.offer,why=[...(typeof creativeRights47==='function'?creativeRights47(o):[])];
 if(s.clock.ticks>=a.until)why.push('Предложение истекло');
 if(creativeTasks47().length>=3)why.push('Уже три проекта');
 if(why.length){toast(why.join('; '));return false;}
 const label=fill327(T327.probeTitle,{Q:qt327(o.project269?.title||o.title)});
 const go=()=>{
  if(a.status!=='offered'||a.probed327)return false;
  const p=probeOdds327(o),roll=h327('probe|'+a.id);
  a.status='submitted';
  const t=task16('probe327',label,C327.probe.months,{app327:a.id,pr327:{p,roll}},C327.probe.hours);a.probe327=t.id;
  save();if(typeof render==='function')render();return true;
 };
 if(typeof gate276==='function'&&!gate276({label,hours:C327.probe.hours,area:'plans',go}))return false;
 return go();
}
function probeDone327(t){
 if(['completed','cancelled','paused'].includes(t.state)||t.progress<t.duration)return;
 archiveTask05(t,'completed');
 const a=app327(t.app327);
 if(!a||a.status!=='submitted'||s.dead){save();return;}
 const o=a.offer,Q=qt327(o.project269?.title||o.title),ok=fin327(t.pr327?.roll)<fin327(t.pr327?.p);
 if(!ok){a.status='rejected';own327(()=>log(fill327(T327.probeTitle,{Q}),T327.probeNo,'Творчество'));save();return;}
 a.probed327=true;a.status='offered';a.until=Math.max(fin327(a.until),s.clock.ticks+2);
 const started=safe327(()=>acceptCreative47(a.id),false)&&a.status==='active';
 own327(()=>log(fill327(T327.probeTitle,{Q}),started?T327.probeYes:T327.probeYesWait,'Творчество'));
 save();
}

// ---------- приглашения ----------
// Уже есть приглашение в полный метр без ответа или идёт свой полный метр — новых приглашений нет.
function liveInvite327(){
 return (s.creative47?.applications||[]).some(a=>a.offer?.v327&&['offered','submitted'].includes(a.status)&&['job','rep','work'].includes(a.offer.v327.from))||
  ownFull327();
}
// Идёт свой полный метр (не остановленный переездом: у остановленного blocked47).
function ownFull327(){return (s.clock?.tasks||[]).some(t=>t.kind==='creativeWork47'&&t.v327&&!['completed','cancelled'].includes(t.state)&&!t.blocked47);
}
function recentWork327(){
 const I=C327.invite.work,T=s.clock.ticks;
 return works327().filter(w=>fin327(w.quality)>=I.q&&T-fin327(w.tick)<=I.months&&!w.kind327).sort((a,b)=>fin327(b.quality)-fin327(a.quality))[0]||null;
}
// Отбор на кинофестиваль за fest.invite мес. — продюсеры видели фильм (как отбор 198 ведёт к приглашению 191).
function festWork327(){
 const T=s.clock.ticks;
 return works327().find(w=>w.showcase198?.v327&&['selected','winner'].includes(w.showcase198.status)&&T-fin327(w.showcase198.tick)<=C327.fest.invite)||null;
}
function topKey327(){
 const n={};for(const w of works327())if(w.specialty184&&C327.hours[w.specialty184]&&fin327(w.quality)>=55)n[w.specialty184]=(n[w.specialty184]||0)+1;
 return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||null;
}
// Кто зовёт и с каким шансом в этот месяц (только чтение).
function cand327(){
 const I=C327.invite,pid=s.job?.professionId,rep=rep327(),recent=recentWork327(),ws=works327();
 let role=C327.prof[pid]||null,from=null,chance=0;
 if(role){chance=(pid==='stageactor'?I.actor:I.job)*(1+.5*(rep-1));from='job';}
 else if(ws.length>=I.minWorks&&(rep>=I.minRep||recent)){role=topKey327()||ws.at(-1)?.specialty184;if(!C327.hours[role])return null;chance=I.repBase+I.rep*(rep-1);from='rep';}
 else return null;
 const fw=festWork327();
 if(recent||fw){chance*=I.work.mul;from='work';}
 if(fw)chance*=C327.fest.mul;
 return {role,from,chance,work:fw||recent};
}
function lvFor327(c){
 const rep=rep327(),I=C327.invite;let lv=3+(rep>=1.6?1:0)+(rep>=I.star?1:0)+(rep>=2.7&&h327('lv6|'+s.clock.ticks)<.4?1:0);
 if(c.from==='job'&&fin327(path16().experience.jobs?.[s.job?.professionId])<I.proMonths)lv=Math.min(lv,3);
 for(const w of works327())if(w.v327&&fin327(w.quality)>=55)lv=Math.max(lv,Math.min(6,w.v327.lv));
 return Math.min(6,lv);
}
// Сюжет — как projectStory269: без уже взятых и без сюжетов будущих вымышленных премьер на 5 лет вперёд. s.films269 только
// читается (films269() при первом вызове тратит Math.random); id записывается, когда приглашение создано (useStory327).
function storyFull327(key){
 if(typeof storyEntries189==='undefined')return null;
 const fx=s.films269||null,used=new Set(fx?.projects||[]);
 const all=storyEntries189.filter(r=>r[1]==='film'&&r[3]==='full');
 let rows=all.filter(r=>!used.has(r[0]));
 safe327(()=>{
  if(!fx||typeof futureOrder269!=='function'||typeof filmStories269==='undefined'||!filmStories269.length)return;
  const plan=futureOrder269(),L=filmStories269.length,ahead=Math.min(L,futureSlot269(filmNow269()+60)),fut=new Set();
  for(let n=0;n<ahead;n++)fut.add(filmStories269[plan.order[n%L]][0]);
  const free=rows.filter(r=>!fut.has(r[0]));if(free.length)rows=free;
 });
 const pool=rows.length?rows:all;
 const row=pool[Math.floor(h327('story|'+key)*pool.length)%pool.length];if(!row)return null;
 const titles=typeof storyTitles269==='function'?storyTitles269(row):row[5];
 return {id:row[0],title:titles[Math.floor(h327('title|'+key)*titles.length)%titles.length],synopsis:row[4]};
}
function useStory327(id){const fx=s.films269;if(!fx||!id)return;fx.projects??=[];fx.projects.push(id);if(fx.projects.length>300)fx.projects.shift();}
function inviteMonth327(){
 const T=s.clock.ticks,I=C327.invite;
 if(s.dead||s.age<I.minAge)return;
 const st=st327();if(T<fin327(st.next)||liveInvite327()||creativeTasks47().length>=3)return;
 const cnd=cand327();if(!cnd||h327('inv|'+T)>=cnd.chance)return;
 const lv=lvFor327(cnd),story=storyFull327('inv|'+T);if(!story)return;
 const o={id:id16('cinema327'),track:'cinema',title:story.title+' · '+lvName327(lv),country:s.country,kind:'invitation',specialty184:cnd.role,level184:lv,
  language:2,skill:0,samples:0,quality:0,created:T,expires:T+I.until,project269:story,...(cnd.work?{sourceWork191:cnd.work.id}:{})};
 makeFull327(o,{from:cnd.from,probe:cnd.role==='acting'&&rep327()<I.star});
 const lang=typeof creativeLanguage27912==='function'?creativeLanguage27912(o):country16[o.country][0];
 if(creativeRights47(o).length||level16(lang)<o.language){st.next=T+1;return;}
 const app={id:id16('creativeApp47'),offer:o,status:'offered',tick:T,until:T+I.until};
 creative47().applications.push(app);useStory327(story.id);
 st.next=T+I.gap;
 queue327('inv',app.id);
 const W=cnd.work?qt327(title327(cnd.work)):'',Q=qt327(story.title);
 log(fill327(T327.inviteTitle,{Q}),fill327(T327.inviteText,{W:fill327(T327.inviteWho[cnd.from],{W}),Q,S:lvName327(lv).toLowerCase(),R:T327.role[cnd.role],
  Y:story.synopsis,M:o.duration,F:money(o.fee),P:o.v327.probe?T327.invitePlus:''}),'Творчество',true);
}

// ---------- этапы идущего проекта (месяц) ----------
// 327 (после проверки): на границе этапа часы растут, только если неделя сходится; иначе задача на паузе (часы не
// занимают неделю), пункт и окно «Неделя не сходится · «…»» — группа ждёт stageWait мес. Проект, остановленный
// переездом или правом работать (blocked47), часов этапа в неделе не держит.
function taskQ327(t){return qt327(t.offer47?.project269?.title||t.plan2752?.title||t.title47);}
function fits327(h){
 try{if(!(h>0)||typeof week276!=='function'||typeof gateNumbers276!=='function')return true;return !!gateNumbers276(week276(),{hours:h}).fits;}
 catch(e){return true;}
}
function stageLog327(t,i,was){
 const st=t.v327.st,Q=taskQ327(t);
 if(st[i].k==='shoot')log(fill327(T327.shootTitle,{Q}),fill327(T327.shootText,{Q,H:st[i].h}),'Творчество');
 else if(st[i].k==='post'&&was<i)log(fill327(T327.postTitle,{Q}),fill327(T327.postText,{Q,H:st[i].h>4?fill327(T327.postHours,{H:st[i].h}):T327.postFree}),'Творчество');
}
function stagesMonth327(){
 const T=s.clock.ticks;
 for(const t of [...s.clock.tasks]){
  if(t.kind!=='creativeWork47'||!t.v327||['completed','cancelled'].includes(t.state))continue;
  const V=t.v327,st=V.st;
  if(t.blocked47){if(fin327(t.hours)>0){V.held=t.hours;t.hours=0;}continue;}
  if(V.held!=null&&!V.wait){t.hours=V.held;delete V.held;}
  if(V.wait&&t.state!=='paused'){ // этап начат не из окна (например, «Продолжить» в расписании)
   const w=V.wait,was=V.i;V.i=w.i;delete V.wait;t.hours=st[V.i].h;stageLog327(t,V.i,was);continue;
  }
  if(V.wait){
   if(T>=fin327(V.wait.until)){
    const Q=taskQ327(t);quiet327=true;lastBack327=null;let back=0;
    try{back=refund327(t);cancelTask(t.id);}finally{quiet327=false;}
    const dbt=back>0&&lastBack327?.debt>0?fill327(T327.refundDebt,{M:money(lastBack327.debt),N:C327.refundMonths}):'';
    log(fill327(T327.waitLostTitle,{Q}),fill327(T327.waitLostText,{Q,B:back>0?fill327(T327.refundTail,{M:money(back)})+dbt:''}),'Творчество');
   }
   continue;
  }
  const i=stageAt327(st,fin327(t.progress));
  if(i===V.i)continue;
  const more=st[i].h-fin327(t.hours);
  if(more>0&&!fits327(more)){
   V.wait={i,until:T+C327.stageWait,st0:t.state};t.state='paused';t.hours=st[i].h;queue327('stage',t.id);continue;
  }
  const was=V.i;V.i=i;t.hours=st[i].h;stageLog327(t,i,was);
 }
}
function waitTask327(id){const t=s?.clock?.tasks?.find(t=>t.id===id);return t?.v327?.wait&&t.state==='paused'&&s.clock.ticks<fin327(t.v327.wait.until)?t:null;}
function waitMenu327(id){
 const t=waitTask327(id);if(!t)return toast('Это решение уже не нужно.');
 const V=t.v327,x=V.st[V.wait.i],S=T327.stage[x.k],Q=taskQ327(t);
 show(fill327(T327.waitTitle,{Q}),fill327(T327.waitText,{S,H:x.h,D:when327(fin327(V.wait.until)-1,'until')}),[
  {label:fill327(T327.waitGo,{S,H:x.h}),fn:()=>startStage327(id)},
  {label:T327.waitQuit,fn:()=>cancelAsk327(id)}]);
}
function startStage327(id){
 const t=waitTask327(id);if(!t)return false;
 const V=t.v327,x=V.st[V.wait.i];
 const go=()=>{const q=waitTask327(id);if(!q)return false;const w=V.wait;q.state=w.st0&&w.st0!=='paused'?w.st0:'running';const was=V.i;V.i=w.i;delete V.wait;q.hours=x.h;stageLog327(q,V.i,was);save();if(typeof render==='function')render();return true;};
 if(typeof gate276==='function'&&!gate276({label:fill327(T327.waitGo,{S:T327.stage[x.k],H:x.h}),hours:x.h,area:'plans',go}))return false;
 return go();
}
// «Продолжить» в расписании у проекта, где группа ждёт новый этап, — то же, что «Начать» в окне (через неделю 276).
if(typeof pauseTask05==='function'){
 const pauseBase327=pauseTask05;
 pauseTask05=function(id,...rest){
  if(waitTask327(id))return startStage327(id);
  return pauseBase327.call(this,id,...rest);
 };
}
function taxBackMonth327(){
 const st=s.cinema327;if(!(fin327(st?.taxBack)>0)||typeof tax266!=='function')return;
 const b=fin327(tax266().creative),cut=Math.min(b,st.taxBack);if(cut>0){tax266().creative=b-cut;st.taxBack-=cut;}
}
function cancelAsk327(id){return typeof cancelAsk27576==='function'?cancelAsk27576(id,()=>cancelTask(id)):cancelTask(id);}
// Отмена до съёмок: аванс возвращается за вычетом доли сделанного; со съёмок — остаётся у вас.
function refund327(t){
 const V=t?.v327,a=t&&app327(t.application47);
 if(!V||!a?.adv327||a.advBack327!=null)return 0;
 if(V.i>=1)return 0;
 return Math.max(0,Math.round(fin327(a.adv327)*(1-fin327(t.progress)/Math.max(1,fin327(t.duration)))));
}
let quiet327=false,lastBack327=null;
// Вернуть аванс: со счёта — сколько есть, остальное — счёт студии в рассрочку (bill32 + repayment35, как долг дела 312:
// «Долги», прогноз и списание — прежние). Из базы налога 266 — вся сумма; чего в базе этого года нет — вычет позже (taxBack).
function refundSplit327(back){const cash=Math.max(0,Math.floor(fin327(s.cash)));const now=Math.min(back,cash);return {now,debt:Math.max(0,back-now)};}
function payBack327(back,o){
 const r=refundSplit327(back);
 s.cash=fin327(s.cash)-r.now;
 if(r.debt>0){
  const N=C327.refundMonths,T=s.clock.ticks,amt=Math.round(r.debt);
  const d={id:id16('bill32'),type:'bill32',billKind32:'cinema327',creditor32:fill327(T327.creditor,{S:o?.v327?.studio||''}),country:o?.country||s.country,
   balance:amt,principal:amt,rate:0,payment:0,paid:0,missed:0,started:T,due:T,history32:[{tick:T,due:amt,paid:0,added:amt}]};
  d.repayment35={id:id16('plan327'),status:'active',remaining:amt,monthly:amt/N,next:T+1,expectedEnd:T+N,missed:0,history:[]};
  d.status32='scheduled';s.debts.push(d);
 }
 try{
  if(typeof tax266==='function'){const b=fin327(tax266().creative),cut=Math.min(b,back);tax266().creative=b-cut;if(back>cut)st327().taxBack=fin327(st327().taxBack)+back-cut;}
 }catch(e){}
 return r;
}

// ---------- своё кино ----------
function script327(w){
 return !!w&&w.track==='cinema'&&w.kind==='sample'&&(w.kind327==='script'||w.specialty184==='screenplay'&&w.story189?.format==='full');
}
function ownSt327(w){return w?.own327?.st||'idle';}
function pitchFee327(){return Math.round(fin327(c().cost)*C327.pitch.marketFee);}
function pitchOdds327(w,market){
 const P=C327.pitch,o=w.own327||{},q=fin327(w.quality),fest=['selected','winner'].includes(w.showcase198?.status);
 const opt=cl327(P.base+Math.max(0,q-P.q0)*P.q+P.rep*(rep327()-1)+P.rew*fin327(o.rew)+(market?P.market:0)+(fest?P.fest:0),P.lo,P.hi);
 const rew=(1-opt)*(fin327(o.rew)>=2||q>=90?P.rewHi:P.rewShare);
 return {opt,rew,no:Math.max(0,1-opt-rew)};
}
function pitchWhy327(w,market){
 const W=T327.pitchWhy,o=w.own327||{},st=ownSt327(w);
 if(s.dead)return W.dead||' ';
 if(s.age<18)return W.age;
 if(fin327(w.quality)<C327.script.minQ)return fill327(W.q,{Q:C327.script.minQ});
 if(st!=='idle')return W.busy;
 if(s.clock.ticks<fin327(o.next))return fill327(W.again,{D:when327(o.next,'since')});
 if(creativeTasks47().length>=3)return W.tasks;
 if(market&&fin327(s.cash)<pitchFee327())return W.cash;
 return '';
}
function oddsText327(r){return fill327(T327.pitchOdds,{A:pc327(r.opt),B:pc327(r.rew),C:pc327(r.no)});}
function pitch327(wid,market=false){
 const w=work327(wid);if(!w||!script327(w))return false;
 const why=pitchWhy327(w,market);if(why){toast(why);return false;}
 const Q=qt327(title327(w)),label=fill327(T327.pitchTask,{Q}),P=C327.pitch;
 const go=()=>{
  if(pitchWhy327(w,market))return false;
  const o=w.own327??={st:'idle',n:0,rew:0},n=fin327(o.n)+1,odds=pitchOdds327(w,market);
  if(market){const fee=pitchFee327();if(fin327(s.cash)<fee||!spend231(fee,'Питч-сессия'))return false;}
  o.n=n;o.st='pitch';o.studio=studio327(wid+'|'+n);
  const t=task16('pitch327',label,P.months,{work327:wid,market327:!!market,pr327:{...odds,roll:h327('pitch|'+wid+'|'+n)}},P.hours);
  o.task=t.id;save();if(typeof render==='function')render();return true;
 };
 if(typeof gate276==='function'&&!gate276({label,hours:P.hours,area:'plans',go}))return false;
 return go();
}
function optTerms327(w){
 const O=C327.option,G=O.go,q=fin327(w.quality),f=feeF327(),wage=wage327(w.country||s.country),key=w.id+'|'+fin327(w.own327?.n);
 return {fee:Math.round(wage*O.fee*f),rights:Math.round(wage*O.rights*f*(1+q/200)),go:cl327(G.base+(q-G.q0)*G.q+G.rep*(rep327()-1),G.lo,G.hi),
  goRoll:h327('go|'+key),prod:O.prod[0]+Math.floor(h327('prod|'+key)*(O.prod[1]-O.prod[0]+1)),months:O.months,cc:w.country||s.country};
}
function pitchDone327(t){
 if(['completed','cancelled','paused'].includes(t.state)||t.progress<t.duration)return;
 archiveTask05(t,'completed');
 const w=work327(t.work327),o=w?.own327;
 if(!w||!o||o.st!=='pitch'||s.dead){save();return;}
 const r=t.pr327||{},T=s.clock.ticks,Q=qt327(title327(w)),S=o.studio;
 delete o.task;
 if(fin327(r.roll)<fin327(r.opt)){o.st='optOffer';o.until=T+C327.option.until;o.opt=optTerms327(w);queue327('opt',w.id);own327(()=>log(fill327(T327.pitchTitle,{Q}),fill327(T327.pitchOpt,{S,Q}),'Творчество'));}
 else if(fin327(r.roll)<fin327(r.opt)+fin327(r.rew)){o.st='rewOffer';o.until=T+C327.rewrite.until;queue327('rew',w.id);own327(()=>log(fill327(T327.pitchTitle,{Q}),fill327(T327.pitchRew,{S,Q}),'Творчество'));}
 else{o.st='idle';o.next=T+C327.pitch.again;own327(()=>log(fill327(T327.pitchTitle,{Q}),fill327(T327.pitchNo,{S,Q,D:when327(o.next,'since')}),'Творчество'));}
 save();
}
function optMenu327(wid){
 const w=work327(wid),o=w?.own327;
 if(!o||o.st!=='optOffer'||s.clock.ticks>=o.until)return toast('Это решение уже не нужно.');
 const P=o.opt,R=T327.optRows,Q=qt327(title327(w));
 nextDetail20={sections:[section20(T327.section,[fact20(R.studio,o.studio),fact20(R.now,money(P.fee)),fact20(R.rights,money(P.rights)),
  fact20(R.go,fill327(T327.goWord,{P:pc327(P.go)})),fact20(R.term,P.months+' мес.')])]};
 show(T327.optTitle,fill327(T327.optText,{S:o.studio,Q,M:P.months}),[
  {label:fill327(T327.optSell,{M:money(P.fee)}),fn:()=>sellOpt327(wid)},
  {label:T327.optNo,fn:()=>{o.st='idle';o.next=s.clock.ticks;delete o.opt;save();if(typeof render==='function')render();}}]);
}
function sellOpt327(wid){
 const w=work327(wid),o=w?.own327;
 if(!o||o.st!=='optOffer'||s.clock.ticks>=o.until||s.dead)return false;
 const P=o.opt,T=s.clock.ticks;
 pay327(P.fee);o.st='option';o.t0=T;o.until=T+P.months;o.prodAt=T+P.prod;o.goOk=P.goRoll<P.go;o.paid=fin327(o.paid)+P.fee;
 log(fill327(T327.optSoldTitle,{Q:qt327(title327(w))}),fill327(T327.optSoldText,{S:o.studio,M:money(P.fee),D:when327(o.prodAt,'in')}),'Творчество');
 save();if(typeof render==='function')render();return true;
}
function rewMenu327(wid){
 const w=work327(wid),o=w?.own327,R=C327.rewrite;
 if(!o||o.st!=='rewOffer'||s.clock.ticks>=o.until)return toast('Это решение уже не нужно.');
 show(T327.rewTitle,fill327(T327.rewText,{S:o.studio,Q:qt327(title327(w)),M:R.months,H:R.hours}),[
  {label:fill327(T327.rewYes,{M:R.months,H:R.hours}),disabled:creativeTasks47().length>=3,fn:()=>rewrite327(wid)},
  {label:T327.rewNo,fn:()=>{o.st='idle';o.next=s.clock.ticks;save();if(typeof render==='function')render();}}]);
}
function rewrite327(wid){
 const w=work327(wid),o=w?.own327,R=C327.rewrite;
 if(!o||o.st!=='rewOffer'||s.clock.ticks>=o.until||s.dead)return false;
 const label=fill327(T327.rewTask,{Q:qt327(title327(w))});
 const go=()=>{if(o.st!=='rewOffer')return false;o.st='rewrite';const t=task16('rew327',label,R.months,{work327:wid},R.hours);o.task=t.id;save();if(typeof render==='function')render();return true;};
 if(typeof gate276==='function'&&!gate276({label,hours:R.hours,area:'plans',go}))return false;
 return go();
}
function rewDone327(t){
 if(['completed','cancelled','paused'].includes(t.state)||t.progress<t.duration)return;
 archiveTask05(t,'completed');
 const w=work327(t.work327),o=w?.own327;
 if(!w||!o||o.st!=='rewrite'||s.dead){save();return;}
 const a=Math.round(fin327(w.quality)),b=Math.min(100,Math.round(a+C327.rewrite.gain*(1-a/110)));
 w.quality=b;o.rew=fin327(o.rew)+1;o.st='idle';o.next=s.clock.ticks;delete o.task;
 own327(()=>log(fill327(T327.rewDoneTitle,{Q:qt327(title327(w))}),fill327(T327.rewDoneText,{Q:qt327(title327(w)),A:a,B:b,S:o.studio}),'Творчество'));
 save();
}
// Запуск: за права — сразу (как прежний гонорар), предложение войти в группу — пунктом «Ожидают ответа».
function launch327(w){
 const o=w.own327,T=s.clock.ticks,rep=rep327(),lv=3+(rep>=1.8?1:0)+(rep>=2.5?1:0);
 pay327(o.opt?.rights);o.paid=fin327(o.paid)+fin327(o.opt?.rights);
 const story={id:w.story189?.id||null,title:title327(w),synopsis:w.story189?.synopsis||''};
 const of={id:id16('cinema327'),track:'cinema',title:story.title+' · '+lvName327(lv),country:s.country,kind:'invitation',specialty184:'screenplay',level184:lv,
  language:2,skill:0,samples:0,quality:0,created:T,expires:T+C327.invite.until,project269:story,sourceWork191:w.id};
 makeFull327(of,{from:'own',own:w.id});
 const a={id:id16('creativeApp47'),offer:of,status:'offered',tick:T,until:T+C327.invite.until};
 creative47().applications.push(a);queue327('inv',a.id);
 o.st='prod';o.app=a.id;o.launched=T;
 log(fill327(T327.launchTitle,{Q:qt327(story.title)}),fill327(T327.launchText,{S:o.studio,M:money(o.opt?.rights),R:T327.role.screenplay}),'Творчество',true);
}
function ownMonth327(){
 const T=s.clock.ticks;
 for(const w of works327()){
  const o=w.own327;if(!o)continue;const Q=qt327(title327(w));
  if((o.st==='optOffer'||o.st==='rewOffer')&&T>=fin327(o.until)){o.st='idle';o.next=T;delete o.opt;continue;}
  if(o.st==='option'){
   if(o.goOk&&T>=fin327(o.prodAt)&&T<fin327(o.until)){launch327(w);continue;}
   if(T>=fin327(o.until)){o.st='idle';o.next=T;o.goOk=false;log(fill327(T327.backTitle,{Q}),fill327(T327.backText,{S:o.studio}),'Творчество');}
   continue;
  }
  if(o.st==='prod'){
   const a=app327(o.app);
   if(!a||['declined','expired','cancelled','rejected'].includes(a.status)){
    o.st='nohero';o.rel=T+fin327(a?.offer?.duration||9);
    log(fill327(T327.noHeroTitle,{Q}),fill327(T327.noHeroText,{S:o.studio,D:when327(o.rel,'in')}),'Творчество');
   }
   continue;
  }
  if(o.st==='nohero'&&T>=fin327(o.rel)){
   o.st='made';log(fill327(T327.releaseTitle,{Q}),fill327(T327.releaseText,{N:(s.name+' '+(s.surname||'')).trim()}),'Творчество');
  }
 }
}
// «Попросить режиссуру» — у предложения по своему сценарию.
function dirOdds327(){
 const D=C327.direct,skill=typeof profileScore46==='function'?profileScore46('cinema'):0;
 const has=works327().some(w=>w.specialty184==='direction'&&fin327(w.quality)>=55);
 return cl327(D.base+Math.max(0,skill-D.skill0)*D.skill+D.rep*(rep327()-1)+(has?D.works:0),D.lo,D.hi);
}
function askDir327(aid){
 const a=app327(aid),o=a?.offer;
 if(!o?.v327?.own||a.status!=='offered'||a.dir327||o.specialty184!=='screenplay'||s.dead)return false;
 const p=dirOdds327(),ok=h327('dir|'+aid)<p,Q=qt327(o.project269?.title||o.title),w=work327(o.v327.own),S=w?.own327?.studio||'';
 a.dir327=ok?'yes':'no';
 if(ok){o.specialty184='direction';makeFull327(o,{from:'own',own:o.v327.own});delete o.plan293;}
 log(fill327(T327.dirTitle,{Q}),ok?fill327(T327.dirYes,{S,F:money(o.fee)}):fill327(T327.dirNo,{S}),'Творчество');
 save();offerMenu47(aid,true);return ok;
}

// ---------- кинофестиваль ----------
function film327(w){return !!w&&w.track==='cinema'&&!w.kind327&&(!!w.v327||w.kind==='paid'&&fin327(w.level184)>=3);}
function festOdds327(w){const q=fin327(w.quality);return {sel:Math.min(.8,.15+q/140),win:Math.max(0,(q-65)/200)};}
function festWhy327(w){
 if(s.dead||s.age<16)return 'С 16 лет';
 if(w.showcase198)return typeof showcaseLabel198==='function'?showcaseLabel198(w):'Уже подавали';
 if(fin327(w.quality)<C327.fest.minQ)return 'Фестивалю нужно качество от '+C327.fest.minQ;
 if(s.clock.tasks.some(t=>t.kind==='fest327'&&!['completed','cancelled'].includes(t.state)))return 'Уже ждёте ответа фестиваля';
 return '';
}
function fest327(wid){
 const w=work327(wid);if(!w||!film327(w))return false;
 const why=festWhy327(w);if(why){toast(why);return false;}
 const label=fill327(T327.festTask,{Q:qt327(title327(w))});
 const go=()=>{if(festWhy327(w))return false;w.showcase198={status:'submitted',event:T327.festEvent,v327:1};task16('fest327',label,C327.fest.months,{work327:wid,roll327:h327('fest|'+wid)},C327.fest.hours);save();if(typeof render==='function')render();return true;};
 if(typeof gate276==='function'&&!gate276({label,hours:C327.fest.hours,area:'plans',go}))return false;
 return go();
}
function festDone327(t){
 if(['completed','cancelled','paused'].includes(t.state)||t.progress<t.duration)return;
 archiveTask05(t,'completed');
 const w=work327(t.work327);
 if(!w||w.showcase198?.status!=='submitted'||s.dead){save();return;}
 const r=fin327(t.roll327),F=festOdds327(w),st=r<F.win?'winner':r<F.sel?'selected':'rejected';
 w.showcase198={status:st,event:T327.festEvent,tick:s.clock.ticks,v327:1};
 const Q=qt327(title327(w));
 own327(()=>log(fill327(T327.festTitle,{Q}),fill327(st==='winner'?T327.festWin:st==='selected'?T327.festSel:T327.festNo,{Q}),'Творчество',st!=='rejected'));
 // 327 (после проверки): показ — свой пункт и окно (не notice61: тот стал бы «Премьерой фильма» и остановил бы время).
 if(st!=='rejected'){w.fest327={st:'offer',until:s.clock.ticks+C327.fest.show.until};queue327('show',w.id);}
 save();
}
function showMenu327(wid){
 const w=work327(wid),F=w?.fest327,S=C327.fest.show;
 if(!w||F?.st!=='offer'||s.clock.ticks>=fin327(F.until))return toast('Это решение уже не нужно.');
 const Q=qt327(title327(w));
 show(T327.showTitle,fill327(T327.showText,{Q}),[
  {label:fill327(T327.showGo,{M:S.months,H:S.hours}),fn:()=>goShow327(wid)},
  {label:T327.showNo,fn:()=>{F.st='no';save();if(typeof render==='function')render();}}]);
}
function goShow327(wid){
 const w=work327(wid),F=w?.fest327,S=C327.fest.show;
 if(!w||F?.st!=='offer'||s.clock.ticks>=fin327(F.until)||s.dead)return false;
 const label=fill327(T327.showTask,{Q:qt327(title327(w))});
 const go=()=>{if(F.st!=='offer')return false;F.st='go';task16('festShow327',label,S.months,{work327:wid},S.hours);save();if(typeof render==='function')render();return true;};
 if(typeof gate276==='function'&&!gate276({label,hours:S.hours,area:'plans',go}))return false;
 return go();
}
function showDone327(t){
 if(['completed','cancelled','paused'].includes(t.state)||t.progress<t.duration)return;
 archiveTask05(t,'completed');
 const w=work327(t.work327);
 if(!w||s.dead){save();return;}
 if(w.fest327)w.fest327.st='done';
 s.mood=clamp(fin327(s.mood)+C327.fest.show.mood);
 const Q=qt327(title327(w));
 own327(()=>log(fill327(T327.showItem,{Q}),fill327(T327.showDone,{Q}),'Творчество'));
 save();
}

// ---------- вид работы для портфолио ----------
function kindsMenu327(){
 const busy=s.age<16||s.dead||creativeTasks47().length>=3;
 show(T327.kindsTitle,T327.kindsText,Object.entries(C327.kinds).map(([k,K])=>({label:T327.kind[k],hint:fill327(T327.kindHint[k],{M:K.m,H:K.h}),disabled:busy,fn:()=>pickKind327(k)})));
}
function pickKind327(k){
 const K=C327.kinds[k];
 if(k==='short')return storyForm189('film');
 if(k==='script'){storyForm189('film','screenplay');safe327(()=>{const f=$('#storyFormat271')||$('#storyFormat189');if(f){f.value='full';f.dispatchEvent(new Event('change',{bubbles:true}));}});return;}
 if(K.keys.length===1)return startKind327(k,K.keys[0]);
 show(fill327(T327.keyTitle,{K:T327.kind[k]}),'',K.keys.map(key=>({label:specialties184.cinema[key],fn:()=>startKind327(k,key)})));
}
function startKind327(k,key){
 const K=C327.kinds[k],label=T327.kind[k];
 const go=()=>{
  if(!B327.sampleWork47('cinema',key))return false;
  const t=creativeTasks47().at(-1);
  t.duration=K.m;t.hours=K.h;t.kind327=k;t.title47=t.label=k==='tape'?label:label+' · '+specialties184.cinema[key];
  save();if(typeof render==='function')render();return true;
 };
 if(typeof gate276==='function'&&!gate276({label,hours:K.h,area:'plans',go}))return false;
 if(!go())toast('Не удалось начать работу. Проверьте возраст и число активных проектов.');
}

// ---------- обёртки ----------
sampleWork47=function(track,key,story,...rest){
 if(track!=='cinema'||!story||story.format!=='full'||!s||s.dead)return B327.sampleWork47.call(this,track,key,story,...rest);
 const K=C327.kinds.script,self=this;
 const go=()=>{
  if(!B327.sampleWork47.call(self,track,'screenplay',story,...rest))return false;
  const t=creativeTasks47().at(-1);t.duration=K.m;t.hours=K.h;t.kind327='script';
  save();return true;
 };
 if(key!=='screenplay')toast(T327.fullToScript);
 if(typeof gate276==='function'&&!gate276({label:T327.kind.script+' · '+qt327(story.title||''),hours:K.h,area:'plans',go}))return true;
 return go();
};
creativeTrackMenu47=function(track,...rest){
 if(track!=='cinema'||!s)return B327.creativeTrackMenu47.call(this,track,...rest);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  if(Array.isArray(opts))opts=opts.map(o=>o?.label==='Создать работу для портфолио'?{...o,hint:'Пять видов · от 1 до 6 мес.',fn:kindsMenu327}:o);
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B327.creativeTrackMenu47.call(this,track,...rest);}finally{show=showBase;}
};
acceptCreative47=function(id,...rest){
 const a=app327(id),o=a?.offer;
 if(a&&o?.v327&&a.status==='offered'&&o.v327.probe&&!a.probed327)return startProbe327(a);
 const before=a?.status,old=new Set((s?.log||[]).slice(0,30));
 const out=B327.acceptCreative47.call(this,id,...rest);
 if(a&&o?.v327&&before==='offered'&&a.status==='active')safe327(()=>{
  const t=s.clock.tasks.find(t=>t.id===a.task);if(!t||t.v327)return;
  const st=o.v327.st.map(x=>({...x}));
  t.v327={st,i:0,lv:o.v327.lv,role:o.v327.role};t.hours=st[0].h;t.duration=months327(st);
  const adv=Math.round(fin327(o.fee)*o.v327.adv);
  if(adv>0&&!a.adv327){pay327(adv);a.adv327=adv;t.offer47={...t.offer47,fee:Math.max(0,fin327(o.fee)-adv)};}
  if(o.v327.own){const w=work327(o.v327.own);if(w?.own327)w.own327.film=t.id;}
  // «Творческий договор принят»: аванс уже выплачен, часы — по этапам.
  const e=s.log.slice(0,30).find(e=>e.title==='Творческий договор принят'&&!old.has(e));
  if(e){
   const S=st.map(x=>fill327(T327.acceptStage,{S:T327.stage[x.k],M:x.m,H:x.h})).join('; ');
   const tail=fill327(T327.acceptText,{A:money(a.adv327||0),R:money(Math.max(0,fin327(o.fee)-fin327(a.adv327))),S});
   const cut=String(e.text).indexOf(' Условия: ');
   e.text=(cut>=0?String(e.text).slice(0,cut):String(e.text).split(' · ')[0]+'.')+' '+tail;
  }
  save();
 });
 return out;
};
finishTask=function(t,...rest){
 if(t?.kind==='probe327')return probeDone327(t);
 if(t?.kind==='pitch327')return pitchDone327(t);
 if(t?.kind==='rew327')return rewDone327(t);
 if(t?.kind==='fest327')return festDone327(t);
 if(t?.kind==='festShow327')return showDone327(t);
 const x=t?.kind==='creativeWork47'&&s?.creative47?creative47():null,n=x?x.works.length:0;
 const out=B327.finishTask.call(this,t,...rest);
 if(x&&x.works.length>n)safe327(()=>{
  const w=x.works.find(w=>w.id===t.id);if(!w)return;
  if(t.kind327)w.kind327=t.kind327;
  if(t.v327)w.v327={lv:t.v327.lv,role:t.v327.role};
  const a=x.applications.find(a=>a.id===t.application47);
  if(a?.adv327&&a.status==='completed')a.paid=fin327(a.paid)+a.adv327;
  const own=t.offer47?.v327?.own,sw=own&&work327(own);
  if(sw?.own327&&sw.own327.st==='prod'){sw.own327.st='made';sw.own327.film=w.id;}
 });
 return out;
};
cancelTask=function(id,...rest){
 const t=s?.clock?.tasks?.find(t=>t.id===id);
 // 327 (после проверки): ушли из полного метра до съёмок — аванс (за вычетом доли сделанного) возвращается студии.
 if(t?.kind==='creativeWork47'&&t.v327&&!['completed','cancelled'].includes(t.state)){
  const back=refund327(t),a=app327(t.application47),Q=taskQ327(t);
  const out=B327.cancelTask.call(this,id,...rest);
  if(back>0&&a&&!s.clock.tasks.includes(t))safe327(()=>{
   const r=payBack327(back,t.offer47||a.offer);a.advBack327=back;lastBack327=r;
   if(!quiet327)log(fill327(T327.refundTitle,{Q}),fill327(T327.refundText,{Q,M:money(back)})+(r.debt>0?fill327(T327.refundDebt,{M:money(r.debt),N:C327.refundMonths}):''),'Творчество');
   save();
  });
  return out;
 }
 if(t&&['probe327','pitch327','rew327','fest327'].includes(t.kind)&&!['completed','cancelled'].includes(t.state))safe327(()=>{
  if(t.kind==='probe327'){const a=app327(t.app327);if(a?.status==='submitted')a.status='cancelled';}
  const w=work327(t.work327),o=w?.own327;
  if(t.kind==='pitch327'&&o?.st==='pitch'){o.st='idle';o.next=s.clock.ticks;delete o.task;}
  if(t.kind==='rew327'&&o?.st==='rewrite'){o.st='idle';o.next=s.clock.ticks;delete o.task;}
  if(t.kind==='fest327'&&w?.showcase198?.status==='submitted')w.showcase198.status='withdrawn';
 });
 return B327.cancelTask.call(this,id,...rest);
};
// «Что изменится» перед отменой (275.76): строка об авансе.
if(typeof cancelRows27576==='function'){
 const cancelRowsBase327=cancelRows27576;
 cancelRows27576=function(t,...rest){
  const out=cancelRowsBase327.call(this,t,...rest);
  safe327(()=>{
   if(t?.kind!=='creativeWork47'||!t.v327||!Array.isArray(out?.rows))return;
   const a=app327(t.application47);if(!a?.adv327||a.advBack327!=null)return;
   const back=refund327(t);
   const r=refundSplit327(back);
   out.rows.push({label:T327.refundRow,value:back>0?fill327(T327.refundBack,{M:money(back)})+(r.debt>0?fill327(T327.refundBackDebt,{C:money(r.now),M:money(r.debt),N:C327.refundMonths}):''):T327.refundKeep});
  });
  return out;
 };
}
// Право работать (creativeRights47): у полного метра — средние часы проекта (o.hours), а не часы нынешнего этапа.
if(typeof creativeRights47==='function'){
 const rightsBase327=creativeRights47;
 creativeRights47=function(...args){
  const sw=[];
  try{for(const t of (s?.clock?.tasks||[]))if(t.kind==='creativeWork47'&&t.v327&&t.offer47&&fin327(t.offer47.hours)>0&&t.hours!==t.offer47.hours){sw.push([t,t.hours]);t.hours=t.offer47.hours;}}catch(e){}
  try{return rightsBase327.apply(this,args);}finally{for(const [t,h] of sw)t.hours=h;}
 };
}
if(B327.cinemaInvitation191)cinemaInvitation191=function(work,...rest){
 const x=s?.creative47?creative47():null,n=x?x.applications.length:0,old=new Set((s?.log||[]).slice(0,30)),busy=x?ownFull327():false;
 // Названия уровней 3–6 на время вызова — «… полный метр» (269 и 293 пишут приглашение уже с ними).
 const keep=typeof cinemaScales191!=='undefined'?[...cinemaScales191]:null;
 if(keep)for(const lv of [3,4,5,6])cinemaScales191[lv]=lvName327(lv);
 let out;try{out=B327.cinemaInvitation191.call(this,work,...rest);}finally{if(keep)keep.forEach((v,i)=>{cinemaScales191[i]=v;});}
 // Идёт свой полный метр — второго приглашения в полный метр 191 нет (запись о нём тоже снимается).
 if(x&&busy)safe327(()=>{
  const add=x.applications.slice(n).filter(a=>a.offer?.track==='cinema'&&fin327(a.offer.level184)>=3&&!/Сериал · эпизод/.test(a.offer.title||''));
  if(!add.length)return;
  x.applications=x.applications.filter(a=>!add.includes(a));
  s.log=s.log.filter(e=>!(e.title==='Приглашение в новый проект'&&!old.has(e)));
 });
 if(x)for(const a of x.applications.slice(n))safe327(()=>{const o=a.offer;if(o?.track==='cinema'&&fin327(o.level184)>=3&&!o.v327&&!/Сериал · эпизод/.test(o.title||'')&&!busy){makeFull327(o,{from:'work'});queue327('inv',a.id);} /* эпизод сериала — не полный метр */});
 return out;
};
autonomousMonth=function(...args){
 const out=B327.autonomousMonth.apply(this,args);
 if(s&&!s.dead&&s.age>=16&&typeof creative47==='function')safe327(()=>{stagesMonth327();ownMonth327();inviteMonth327();taxBackMonth327();});
 return out;
};
// Окно предложения: раздел «Полный метр», пробы и «Попросить режиссуру».
offerMenu47=function(id,application=false,...rest){
 const x=s?.creative47?creative47():null,a=application?app327(id):null,o=a?.offer||x?.offers?.find(o=>o.id===id);
 if(!o?.v327)return B327.offerMenu47.call(this,id,application,...rest);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  safe327(()=>{
   const secs=nextDetail20?.sections;
   if(Array.isArray(secs))secs.splice(1,0,section20(T327.section,fullRows327(o,a)));
   // Карточка 273 (27310): «Получите» — с авансом, «Объём» — по этапам, пробы и режиссура — главными.
   if(typeof nextCard273!=='undefined'&&nextCard273?.kind==='creative27310'&&typeof nextCard273.build==='function'){
    const b0=nextCard273.build;
    nextCard273.build=function(ctx,...r){
     const cd=b0.call(this,ctx,...r);
     safe327(()=>{
      const V=o.v327,adv=a?.adv327??Math.round(fin327(o.fee)*V.adv);
      for(const row of cd.rows||[]){
       if(row.label==='Получите')row.value=fill327(T327.cardFee,{F:money(o.fee),A:money(adv)});
       if(row.label==='Объём')row.value=fill327(T327.cardSize,{M:o.duration,H:maxH327(V.st)});
      }
      if(Array.isArray(cd.main))cd.main=[...cd.main,/^Пойти на пробы · /,/^Попросить режиссуру · /];
     });
     return cd;
    };
   }
   if(Array.isArray(opts)&&a){
    if(o.v327.probe&&!a.probed327)opts=opts.map(q=>q?.label==='Принять предложение'?{...q,label:fill327(T327.probeLabel,{P:pc327(probeOdds327(o))})}:q);
    if(o.v327.own&&a.status==='offered'){
     const i=opts.findIndex(q=>q?.label==='Отклонить');
     const dir=a.dir327?{label:T327.dirAsked[a.dir327],disabled:true,fn:()=>{}}:o.specialty184==='screenplay'?{label:fill327(T327.dirLabel,{P:pc327(dirOdds327())}),fn:()=>askDir327(a.id)}:null;
     if(dir)opts=i>=0?[...opts.slice(0,i),dir,...opts.slice(i)]:[...opts,dir];
    }
   }
  });
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B327.offerMenu47.call(this,id,application,...rest);}finally{show=showBase;}
};
// Карточка работы: «Полный метр», судьба своего сценария, кинофестиваль.
workDetail60=function(id,...rest){
 const w=work327(id);
 if(!w||w.track!=='cinema'||!(script327(w)||film327(w)))return B327.workDetail60.call(this,id,...rest);
 const showBase=show;
 show=function(title,text,opts,...more){
  show=showBase;
  safe327(()=>{
   const secs=nextDetail20?.sections,o=w.own327||{},st=ownSt327(w);
   if(Array.isArray(secs)&&secs[0]?.rows){
    const R=T327.rows,rows=[];
    if(script327(w)){
     const f=secs[0].rows.find(r=>r.label==='Формат');if(f)f.value=T327.kind.script;
     rows.push(fact20(R.own,fill327(T327.ownState[st]||T327.ownState.idle,{S:o.studio||'',D:st==='option'?when327(fin327(o.until)-1,'until'):when327(fin327(o.rel),'in')})));
    }
    if(film327(w)&&w.v327)rows.push(fact20(R.scale,lvName327(w.v327.lv)),fact20('Вы в проекте',T327.role[w.v327.role]||''));
    if(rows.length)secs.push(section20(T327.section,rows));
   }
   if(Array.isArray(opts)){
    const add=[];
    if(script327(w)){
     if(st==='optOffer'&&s.clock.ticks<fin327(o.until))add.push({label:T327.optItem.replace('{Q}',qt327(title327(w))),fn:()=>optMenu327(w.id)});
     else if(st==='rewOffer'&&s.clock.ticks<fin327(o.until))add.push({label:T327.rewItem.replace('{Q}',qt327(title327(w))),fn:()=>rewMenu327(w.id)});
     else if(st==='idle'&&s.age>=18){
      const w1=pitchWhy327(w,false),w2=pitchWhy327(w,true);
      add.push({label:fill327(T327.pitchLabel,{O:oddsText327(pitchOdds327(w,false))}),disabled:!!w1,why:w1||undefined,hint:w1||undefined,fn:()=>pitch327(w.id,false)});
      add.push({label:fill327(T327.pitchMarket,{M:money(pitchFee327()),O:oddsText327(pitchOdds327(w,true))}),disabled:!!w2,why:w2||undefined,hint:w2||undefined,fn:()=>pitch327(w.id,true)});
     }
    }
    if(film327(w)){
     opts=opts.filter(q=>!/^Подать на отбор · /.test(String(q?.label||'')));
     if(!w.showcase198){const why=festWhy327(w);add.push({label:fill327(T327.festLabel,{P:pc327(festOdds327(w).sel)}),disabled:!!why,why:why||undefined,hint:why||undefined,fn:()=>fest327(w.id)});}
    }
    opts=[...add,...opts];
   }
  });
  return showBase.call(this,title,text,opts,...more);
 };
 try{return B327.workDetail60.call(this,id,...rest);}finally{show=showBase;}
};

// ---------- окна через шлюз (правило 275.71) и «Ожидают ответа» ----------
// Предложение с ответом приходит окном (cinema327-win.js открывает openWin327, шлюз 277b решает, когда) и висит пунктом.
function queue327(k,id){
 if(!Array.isArray(s?.pending)||s.pending.some(q=>q?.type==='cinema327'&&q.k===k&&q.ref327===id))return;
 s.pending.push({type:'cinema327',k,ref327:id}); /* не id: pendingValid05 читает q.id как человека */
}
function live327(q){
 if(!q||s.dead)return false;const T=s.clock.ticks;
 if(q.k==='inv'){const a=app327(q.ref327);return a?.status==='offered'&&T<fin327(a.until);}
 if(q.k==='stage')return !!waitTask327(q.ref327);
 const w=work327(q.ref327);if(!w)return false;
 if(q.k==='show')return w.fest327?.st==='offer'&&T<fin327(w.fest327.until);
 const o=w.own327;return !!o&&o.st===(q.k==='opt'?'optOffer':'rewOffer')&&T<fin327(o.until);
}
function skip327(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
function openWin327(q){
 if(!s||!live327(q))return skip327();
 const showBase=show;
 show=function(title,text,opts=[],...rest){
  show=showBase;
  opts=[...(opts||[]).map(x=>x&&typeof x.fn==='function'&&!x.disabled?{...x,fn:()=>{if(s.pending[0]===q)s.pending.shift();try{x.fn();}catch(e){console.error(e);}}}:x),
   {label:T327.later,fn:()=>{if(s.pending[0]===q)s.pending.shift();}}];
  return showBase.call(this,title,text,opts,...rest);
 };
 try{
  if(q.k==='inv')return offerMenu47(q.ref327,true);
  if(q.k==='stage')return waitMenu327(q.ref327);
  if(q.k==='show')return showMenu327(q.ref327);
  return q.k==='opt'?optMenu327(q.ref327):rewMenu327(q.ref327);
 }finally{show=showBase;}
}
if(typeof pendingLabels24!=='undefined')pendingLabels24.cinema327='Кино';
// Очередь (cleanPending05, шлюз 277b) держит окно, пока вопрос живой; старое окно с q.id (до «после проверки») — по нему же.
if(typeof pendingValid05==='function'){
 const validBase327=pendingValid05;
 pendingValid05=function(q,...rest){
  if(q?.type==='cinema327'){if(q.ref327==null&&q.id!=null){q.ref327=q.id;delete q.id;}return live327(q);}
  return validBase327.call(this,q,...rest);
 };
}
// ---------- «Ожидают ответа»: опцион, правки, съёмки ждут, фестивальный показ ----------
function items327(){
 const out=[];if(!s||s.dead||!s.creative47)return out;
 const T=s.clock.ticks,push=it=>{if(typeof snoozed270==='function'&&snoozed270(it.ref,it.q))return;out.push(it);};
 for(const w of works327()){
  const o=w.own327,Q=qt327(title327(w));
  if(o&&['optOffer','rewOffer'].includes(o.st)&&T<fin327(o.until)){
   const opt=o.st==='optOffer';
   push({ref:{kind:'cinema327',id:w.id},q:{work:w.id,status:'offered',expires:o.until},title:fill327(opt?T327.optItem:T327.rewItem,{Q}),
    note:fill327(opt?T327.optNote:T327.rewNote,{S:o.studio,D:when327(fin327(o.until)-1,'until')}),expires:o.until});
  }
  if(w.fest327?.st==='offer'&&T<fin327(w.fest327.until))
   push({ref:{kind:'cinema327',id:'show|'+w.id},q:{work:w.id,status:'offered',expires:w.fest327.until},title:fill327(T327.showItem,{Q}),
    note:fill327(T327.showNote,{D:when327(fin327(w.fest327.until)-1,'until')}),expires:w.fest327.until});
 }
 for(const t of s.clock.tasks||[]){
  if(!waitTask327(t.id))continue;
  const V=t.v327,x=V.st[V.wait.i];
  push({ref:{kind:'cinema327',id:'stage|'+t.id},q:{task:t.id,status:'offered',expires:V.wait.until},title:fill327(T327.waitItem,{Q:taskQ327(t)}),
   note:fill327(T327.waitNote,{S:T327.stage[x.k],H:x.h,D:when327(fin327(V.wait.until)-1,'until')}),expires:V.wait.until});
 }
 return out;
}
decisionItems24=function(...a){
 let list=B327.decisionItems24.apply(this,a);
 try{
  // Окно в очереди — тот же вопрос, что и пункт: в списке одной строкой.
  if(Array.isArray(list))list=list.filter(i=>!(i?.ref?.kind==='pending'&&i.q?.type==='cinema327'));
  const add=items327();if(!Array.isArray(list)||!add.length)return list;
  const i=list.findIndex(x=>x?.ref?.kind==='thought2771');
  return i>=0?[...list.slice(0,i),...add,...list.slice(i)]:[...list,...add];
 }catch(e){console.error(e);return list;}
};
decisionRecord24=function(ref,...a){return ref?.kind==='cinema327'?{work:ref.id,status:'offered'}:B327.decisionRecord24.call(this,ref,...a);};
decisionActive24=function(ref,...a){return ref?.kind==='cinema327'?items327().some(i=>i.ref.id===ref.id):B327.decisionActive24.call(this,ref,...a);};
openDecision24=function(kind,id,...a){
 if(kind!=='cinema327')return B327.openDecision24.call(this,kind,id,...a);
 const [k,rid]=String(id).includes('|')?String(id).split('|'):['',id];
 if(k==='stage')return waitMenu327(rid);
 if(k==='show')return showMenu327(rid);
 return ownSt327(work327(id))==='rewOffer'?rewMenu327(id):optMenu327(id);
};
if(B327.dismissKind59)dismissKind59=function(ref,...a){return ref?.kind==='cinema327'?(decisionActive24(ref)?'snooze':null):B327.dismissKind59.call(this,ref,...a);};
if(B327.topic270)topic270=function(ref,q,...a){return ref?.kind==='cinema327'?'cinema327:'+ref.id:B327.topic270.call(this,ref,q,...a);};
