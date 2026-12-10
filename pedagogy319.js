'use strict';
// Сборка 319 «Педагогика и практика» (вторая линия «Профессии», П2). Подключается последними перед forks306.js, после
// skills318*.js: оборачивает monthPath16, finishTask, makeVacancies16 и окна поверх обёрток 318. Числа и тексты —
// pedagogy319-data.js.
//
// 1. Педагогическое мастерство — навык реестра 318 (k.ped; копия — mentoring194().pedagogy) — растёт не только от
//    наставничества, мастер-классов и курсов: от педагогической работы (учитель, репетитор, воспитатель, преподаватель,
//    музейный педагог, няня — ped319Cfg.jobs × доля ставки, медленнее к вершине), от педагогической учёбы (направление
//    «Педагогика»: за месяц продвижения и при дипломе), от педагогической практики (школа, лагерь, ассистент) и
//    репетиторства. Прибавки копятся целыми баллами (остаток — s.ped319.acc), чтобы копия на экранах осталась целой.
//    Старое сохранение — один раз в первом месяце мастерство не ниже того, что дали бы прошлая педагогическая работа и
//    дипломы (ped319Cfg.old).
// 2. Ученик и курс без портфолио: teachingProfile194 — прежний путь (3 работы, качество 60, навык направления 55) или
//    мастерство от ped319Cfg.alt.ped при навыке направления от alt.track; причины (teachingWhy272), справка
//    (teachingGuide251) и «своя школа» (schoolBlock196) называют все пути.
// 3. «Литература» учителя и профиль «Литературоведение и редактура» — один навык реестра (Филология): учёба по предмету
//    «Литература» растит профиль, как профильная программа, диплом — не ниже профиля выпускника, работа учителем
//    литературы — как работа по профилю.
// 4. Практика вне учёбы: «Практика · направление» (pathSkill) и профильная практика (profilePractice46) — через окно
//    «Неделя не сходится»; практика направления заканчивается записью «Практика завершена · …».
// 5. Педагогика как профиль: карточка «Педагогика» (из «Профессиональных навыков» и «Найти действие») — откуда растёт,
//    что открывает, стаж преподавания; «Практика в школе», «Вожатый в лагере», «Ассистент преподавателя»,
//    «Репетиторство · предмет» (подработка с часами, гонорар в конце) — через окно «Неделя не сходится», итог — запись.
// 6. Вакансии учителя: когда на доске нет вакансии по вашему предмету, второй пост по нему в той же школе — с шансом
//    ped319Cfg.teachSecond в квартал (h2752).
// 7. Стаж преподавания предмета (experience.teaching26) — по доле ставки; в декрете — по правилам страны (decree319:
//    отпуск по беременности и родам целиком, дальше — доля страны); в отпуске за свой счёт (302) — нет. Целыми
//    месяцами, остаток — s.ped319.tacc.
// Отрисовка и окна ничего не пишут, случайные числа игры не тратятся.

const B319={monthPath16,finishTask,makeVacancies16,
 professionalSkills251:typeof professionalSkills251==='function'?professionalSkills251:null,
 teachingProfile194:typeof teachingProfile194==='function'?teachingProfile194:null,
 teachingWhy272:typeof teachingWhy272==='function'?teachingWhy272:null,
 schoolBlock196:typeof schoolBlock196==='function'?schoolBlock196:null,
 skillTask16:typeof skillTask16==='function'?skillTask16:null,
 practiceProfile46:typeof practiceProfile46==='function'?practiceProfile46:null,
 actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null};
const ped319On=typeof sync318==='function'&&typeof sk318On!=='undefined'&&sk318On;

// ---------- мелочи ----------
function f319(v){return Number.isFinite(v)?v:0;}
function fill319(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function T319(){return s?.clock?.ticks||0;}
function n319(v){return Math.floor(f319(v)+1e-9);}
function wf319(){try{return typeof workFraction28==='function'?Math.max(0,Math.min(1,f319(workFraction28()))):1;}catch(e){return 1;}}
function canWork319(){
 try{return (typeof permission16!=='function'||permission16(s.country,'work'))&&!(typeof workRightLost2756==='function'&&workRightLost2756());}
 catch(e){return true;}
}
function leave319(){try{return typeof parentalLeave54==='function'?parentalLeave54('player')||null:null;}catch(e){return null;}}
function prog319(id){try{return id?prog16(id):null;}catch(e){return null;}}
// Только чтение: мастерство из реестра (или копия, если реестра нет).
function ped319(){
 try{if(ped319On){const o=view318();if(o)return own318(o,'ped');}}catch(e){}
 return f319(s?.creative47?.mentoring194?.pedagogy);
}
// Состояние 319 — только в ходе месяца и в делах.
function st319(){return s.ped319??={v:1,acc:{a:0,p:0},tacc:{},lit:[],old:false};}
function slow319(ped,g){return g*Math.max(0,1-f319(ped)/ped319Cfg.slow);}
function litSpec319(){try{return typeof trackSpec318==='function'?trackSpec318('literature'):null;}catch(e){return null;}}
function decreeRule319(cc){return decree319[cc]||decree319.default;}
// Итог своего дела — «свой» для режиссёра 277 (как запись внутри finishTask): без «6 за 10 лет» по ключу, практика не
// заканчивается молча (по проверке).
function own319(f){if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}}
// Доля ставки по часам (в декрете workFraction28 = 0, а стаж считается от ставки, на которой вы ушли в декрет).
function hoursShare319(){const j=s?.job;if(!j)return 0;return Math.max(0,Math.min(1,f319(s.workHours??40)/(f319(j.fullHours28)||40)));}
function rest319(){try{return typeof leaveNow302==='function'&&!!leaveNow302(T319());}catch(e){return false;}}

// ---------- 1, 3, 7. ход месяца ----------
// Педагогическая работа: прибавка мастерства за месяц (до замедления к вершине).
function jobRate319(){
 const j=s?.job;if(!j||!canWork319()||leave319()||rest319())return 0;
 const r=ped319Cfg.jobs[j.professionId];if(!r)return 0;
 return r*wf319();
}
function studyEdu319(x){
 const t=x?.study;if(!t||t.status==='paused')return null;
 const p=prog319(t.program);return p&&p.field==='education'?p:null;
}
function oldPed319(x){
 const C=ped319Cfg;let ped=0;
 for(const d of x.diplomas||[])if(d&&d.field==='education')ped+=C.old.diploma[d.level]||0;
 ped=Math.min(C.old.cap,ped);
 const exp=x.experience?.jobs||{};let months=0;
 for(const [pid,r] of Object.entries(C.jobs))months+=Math.max(0,f319(exp[pid]))*r;
 for(let i=0;i<Math.floor(months);i++)ped+=slow319(ped,1);
 return Math.min(100,Math.floor(ped));
}
function litFloor319(d){const L=ped319Cfg.lit;return d.level==='certificate'?L.cert:d.level==='bachelor'?L.bachelor:['master','phd'].includes(d.level)?L.master:0;}
function preMonth319(){
 const x=s.path16,j=s.job,t=x.study,T=T319();
 const subj=j?.professionId==='teacher'&&j.subject26?j.subject26:null;
 let leaveRest=false;try{leaveRest=typeof leaveNow302==='function'&&!!leaveNow302(T);}catch(e){}
 return {T,subj,t26:subj?x.experience?.teaching26?.[subj]:undefined,leave:leave319(),leaveRest,wf:wf319(),hs:hoursShare319(),
  rate:jobRate319(),study:t?{id:t.id,prog:t.program,progress:f319(t.progress),p:prog319(t.program)}:null,
  can:canWork319(),litTeach:subj==='literature'};
}
function month319(pre){
 const x=s.path16,st=st319(),C=ped319Cfg,T=T319();
 // 7. Стаж преподавания предмета: прежний код прибавил месяц — засчитываем долю ставки или декрет по стране.
 if(pre.subj&&x.experience?.teaching26){
  const now=x.experience.teaching26[pre.subj],was=f319(pre.t26);
  if(Number.isFinite(now)&&Math.abs(now-was-1)<1e-9){
   let credit=pre.wf;
   if(pre.leave){const r=decreeRule319(s.country),m=T-f319(pre.leave.started);credit=(m<=r[0]?1:r[1])*pre.hs;}
   else if(pre.leaveRest)credit=0;
   const acc=f319(st.tacc[pre.subj])+Math.max(0,Math.min(1,credit)),whole=Math.floor(acc+1e-9);
   st.tacc[pre.subj]=Math.round((acc-whole)*1000)/1000;
   x.experience.teaching26[pre.subj]=was+whole;
  }
 }
 if(!ped319On)return;
 // Учёба: сколько продвинулась и закончилась ли.
 let dStudy=0,done=null;
 if(pre.study?.p){
  const t=x.study;
  if(t&&t.id===pre.study.id)dStudy=Math.max(0,f319(t.progress)-pre.study.progress);
  else if((x.educationHistory||[]).some(h=>h.id===pre.study.id&&h.status==='completed')){dStudy=Math.max(0,f319(pre.study.p.months)-pre.study.progress);done=pre.study.p.level;}
 }
 const P=pre.study?.p,edu=P&&P.field==='education',lit=P&&P.subject26==='literature';
 const ped=ped319();
 let ga=pre.rate>0?slow319(ped,pre.rate):0,gp=edu&&dStudy>0?slow319(ped,C.study.month*Math.min(1,dStudy)):0;
 const acc=st.acc;acc.a=f319(acc.a)+ga;acc.p=f319(acc.p)+gp;
 const wa=Math.floor(acc.a+1e-9),wp=Math.floor(acc.p+1e-9)+(edu&&done?(C.study.diploma[done]||0):0);
 acc.a=Math.round((acc.a-wa)*1000)/1000;acc.p=Math.round((acc.p-Math.floor(acc.p+1e-9))*1000)/1000;
 const old=!st.old?oldPed319(x):0;st.old=true;
 // 3. Литература: учёба по предмету и работа учителем литературы — профиль «Литературоведение и редактура».
 const ls=litSpec319(),K=typeof K318==='function'?K318():.35;
 let litP=0,litA=0;
 if(ls&&lit&&dStudy>0)litP=(typeof studyGain46==='function'?studyGain46(P,Math.min(1,dStudy)):0)*K+(done?(C.lit.done[done]||0)*K:0);
 if(ls&&pre.litTeach&&pre.can&&!pre.leave&&!pre.leaveRest)litA=C.lit.work*pre.wf*K;
 const floors=[];
 if(ls)for(const d of x.diplomas||[])if(d&&d.field==='education'&&d.subject26==='literature'&&!st.lit.includes(d.id)){floors.push(litFloor319(d)*K);st.lit.push(d.id);}
 if(!(wa>0||wp>0||old>0||litP>0||litA>0||floors.length))return;
 if((wa>0||wp>0||old>ped)&&typeof mentoring194==='function')mentoring194();
 sync318(null,o=>{
  if(wa>0||wp>0||old>0){
   const e=ent318(o,'ped');
   if(old>own318(o,'ped'))e.a=Math.max(f319(e.a),old-f319(e.p));
   if(wp>0)e.p=Math.min(100,f319(e.p)+wp);
   if(wa>0)e.a=Math.min(100-f319(e.p),f319(e.a)+wa);
   e.a=Math.max(0,e.a);e.pa=Math.max(f319(e.pa),e.a);e.pp=Math.max(f319(e.pp),e.p);e.t=T;e.tp=T;
  }
  if(ls&&(litP>0||litA>0||floors.length)){
   if(litP>0)gain318(o,ls,'p',litP,null,false);
   if(litA>0)gain318(o,ls,'a',litA,null,false);
   const e=ent318(o,ls);
   for(const fl of floors)if(f319(e.p)<fl){e.p=Math.round(fl*1000)/1000;e.pp=Math.max(f319(e.pp),e.p);e.tp=T;}
  }
 });
}
monthPath16=function(...a){
 if(!s?.path16||s.dead)return B319.monthPath16.apply(this,a);
 const x=s.path16,before=x.lastAdvance22;
 let pre=null;try{pre=preMonth319();}catch(e){console.error(e);}
 const r=B319.monthPath16.apply(this,a);
 try{if(pre&&(typeof development22!=='function'||x.lastAdvance22!==before))month319(pre);}catch(e){console.error(e);}
 return r;
};

// ---------- 2. ученик и курс без портфолио ----------
function altOk319(track){
 try{const A=ped319Cfg.alt;return ped319()+1e-9>=A.ped&&profileScore46(track)+1e-9>=A.track;}catch(e){return false;}
}
if(B319.teachingProfile194)teachingProfile194=function(track,...r){return B319.teachingProfile194.call(this,track,...r)||altOk319(track);};
if(B319.teachingWhy272)teachingWhy272=function(track,...r){
 const w=B319.teachingWhy272.call(this,track,...r);
 if(!w||altOk319(track))return '';
 const A=ped319Cfg.alt;
 return w+'; '+fill319(ped319T.altWhy,{X:A.ped,Y:n319(ped319()),Z:A.track});
};
teachingGuide251=function(){return fill319(ped319T.guide,{X:ped319Cfg.alt.ped,Y:ped319Cfg.alt.track});};
if(B319.schoolBlock196)schoolBlock196=function(...a){
 const r=B319.schoolBlock196.apply(this,a);
 return /^Педагогическое мастерство:/.test(String(r||''))?fill319(ped319T.schoolWhy,{X:n319(ped319())}):r;
};

// ---------- 4. практика вне учёбы: окно недели и запись ----------
if(B319.skillTask16)skillTask16=function(field,...rest){
 const me=this;
 if(!fields16[field]||s.clock.tasks.some(t=>t.kind==='pathSkill'&&t.field===field))return B319.skillTask16.call(me,field,...rest);
 const go=()=>B319.skillTask16.call(me,field,...rest);
 if(typeof gate276==='function'&&!gate276({label:'Практика · '+fields16[field].name,hours:4,area:'plans',go}))return;
 return go();
};
if(B319.practiceProfile46)practiceProfile46=function(track,...rest){
 const me=this;
 if(!trackNames46[track]||s.age<16||s.clock.tasks.some(t=>t.kind==='profilePractice46'&&t.track===track&&!['completed','cancelled'].includes(t.state)))return B319.practiceProfile46.call(me,track,...rest);
 const go=()=>B319.practiceProfile46.call(me,track,...rest);
 if(typeof gate276==='function'&&!gate276({label:'Практика · '+trackNames46[track],hours:4,area:'plans',go}))return false;
 return go();
};
practiceHint272=function(){
 const free=typeof freeHours272==='function'?freeHours272():4;
 return ped319T.practiceHint272+(free<4?fill319(ped319T.practiceFull272,{X:Math.max(0,free)}):'');
};

// ---------- 5. педагогическая практика и репетиторство ----------
function pedTask319(){return (s?.clock?.tasks||[]).find(t=>t.kind==='ped319'&&!['completed','cancelled'].includes(t.state))||null;}
function tutorSubject319(){
 try{
  const q=Object.keys(teachingSubjects26).find(k=>teachingQualified26(k));
  if(q)return teachingSubjects26[q].name;
  const p=prog319(s.path16?.study?.program);
  if(p&&p.subject26&&teachingSubjects26[p.subject26])return teachingSubjects26[p.subject26].name;
 }catch(e){}
 return ped319T.tutorAny;
}
function tutorFee319(ped){
 const C=ped319Cfg.tutor,w=f319(c().wage)/12/160;
 return Math.round(w*C.rate*(C.base+f319(ped)/C.per)*C.hours*4.33*C.months);
}
function pedQuote319(kind){
 const T=ped319T,tut=kind==='tutor',C=tut?ped319Cfg.tutor:ped319Cfg.practice[kind];
 if(!C)return null;
 const ped=ped319(),label=tut?fill319(T.taskTutor,{S:tutorSubject319()}):T[{school:'taskSchool',camp:'taskCamp',assistant:'taskAssistant'}[kind]];
 const q={kind,label,months:C.months,hours:C.hours,gain:C.gain,now:ped,after:Math.min(100,ped+C.gain),fee:tut?tutorFee319(ped):0};
 q.why=!s||s.dead?T.dead:s.age<C.age?fill319(T.young,{A:C.age}):pedTask319()?T.busy:tut&&!canWork319()?T.noRight:'';
 return q;
}
function pedName319(kind){const T=ped319T;return kind==='tutor'?T.tutor:T[{school:'practiceSchool',camp:'practiceCamp',assistant:'practiceAssistant'}[kind]];}
function startPed319(kind,back){
 const q=pedQuote319(kind);
 if(!q)return false;
 if(q.why){toast(q.why);return false;}
 const go=()=>{if(pedTask319())return;task16('ped319',q.label,q.months,{v319:kind,subj319:kind==='tutor'?tutorSubject319():null,fee319:kind==='tutor'?q.fee:null,cc319:s.country},q.hours);};
 if(typeof gate276==='function'&&!gate276({label:q.label,hours:q.hours,area:'plans',go,back:back||pedCard319}))return false;
 go();save();render();
 return true;
}
finishTask=function(t,...rest){
 if(t&&t.kind==='ped319'){
  if(['completed','cancelled','paused'].includes(t.state)||!startTask05(t))return;
  const T=ped319T,kind=t.v319,tut=kind==='tutor',C=tut?ped319Cfg.tutor:ped319Cfg.practice[kind]||ped319Cfg.practice.assistant;
  if(tut&&!canWork319()){
   archiveTask05(t,'cancelled');
   own319(()=>log(fill319(T.tutorTitle,{S:t.subj319||T.tutorAny}),fill319(T.tutorStop,{R:T.stopRight}),'Образование'));
   save();return;
  }
  const was=ped319();
  if(typeof mentoring194==='function')mentoring194();
  if(ped319On)sync318(null,o=>{const e=ent318(o,'ped');e.a=Math.min(100-f319(e.p),f319(e.a)+C.gain);e.pa=Math.max(f319(e.pa),e.a);e.t=T319();});
  else{const m=mentoring194();m.pedagogy=Math.min(100,f319(m.pedagogy)+C.gain);}
  const now=ped319();
  let fee=0;
  if(tut){/* по проверке: гонорар — сумма с кнопки (страна та же), иначе по нынешней стране */fee=t.cc319===s.country&&Number.isFinite(t.fee319)?t.fee319:tutorFee319(was);s.cash+=fee;if(s.clock)s.clock.income=f319(s.clock.income)+fee;}
  archiveTask05(t,'completed');
  if(tut)own319(()=>log(fill319(T.tutorTitle,{S:t.subj319||T.tutorAny}),fill319(T.tutorDone,{C:money(fee),X:n319(was),Y:n319(now)}),'Образование'));
  else own319(()=>log(T.doneTitle,fill319(T[{school:'doneSchool',camp:'doneCamp'}[kind]||'doneAssistant'],{X:n319(was),Y:n319(now)}),'Образование'));
  save();
  return;
 }
 // Практика направления вне занятий учёбы (pathSkill) — запись «Практика завершена · …».
 if(t&&t.kind==='pathSkill'&&!t.studyActivity252&&!['completed','cancelled','paused'].includes(t.state)&&s?.path16){
  const f=t.field;let spec=null;
  try{spec=typeof taskHints318==='function'?taskHints318(t)?.f?.[f]?.[0]?.spec||null:null;}catch(e){spec=null;}
  const lv=()=>{try{return spec&&ped319On?level318(spec,f):f319(s.path16.experience?.skills?.[f]||s.skill);}catch(e){return 0;}};
  const was=lv();
  const r=B319.finishTask.call(this,t,...rest);
  try{
   if(t.state==='completed'){
    const N=spec&&typeof specName318==='function'?specName318(spec):fields16[f]?.name||f;
    own319(()=>log(fill319(ped319T.fieldTitle,{N}),fill319(ped319T.fieldText,{N,X:n319(was),Y:n319(lv())}),'Образование'));
   }
  }catch(e){console.error(e);}
  return r;
 }
 return B319.finishTask.call(this,t,...rest);
};

// Карточка «Педагогика» (только чтение).
function pedCard319(){
 if(!s?.path16)return;
 const T=ped319T,ped=ped319(),x=s.path16,j=s.job,rows=[];
 const notes=[];
 const jr=jobRate319();
 if(jr>0)notes.push(fill319(T.nowWork,{N:profession16(j.professionId)?.title||j.title||'',X:String(Math.round(slow319(ped,jr)*10)/10).replace('.',',')}));
 const ep=studyEdu319(x);
 if(ep)notes.push(fill319(T.nowStudy,{X:String(Math.round(slow319(ped,ped319Cfg.study.month)*100)/100).replace('.',',')}));
 if(!notes.length)notes.push(T.nowNone);
 rows.push({label:T.now,value:fill319(T.nowValue,{X:n319(ped)}),note:notes.join(' · ')});
 rows.push({label:T.opens,value:fill319(T.opensText,{X:ped319Cfg.alt.ped,Y:ped319Cfg.alt.track})});
 const t26=x.experience?.teaching26||{},sub=typeof teachingSubjects26!=='undefined'?Object.keys(t26).filter(k=>f319(t26[k])>0&&teachingSubjects26[k]):[];
 rows.push({label:T.stage,value:sub.length?sub.map(k=>fill319(T.stageItem,{S:teachingSubjects26[k].name,X:n319(t26[k])})).join('; '):T.stageNone});
 const opts=[],need=[];
 const live=pedTask319();
 if(live)need.push({text:live.label,when:typeof answerIn273==='function'&&typeof taskLeft273==='function'?answerIn273(taskLeft273(live),'идёт, закончится','стоит — в неделе нет свободных часов'):''});
 for(const kind of ['school','camp','assistant','tutor']){
  const q=pedQuote319(kind);
  const hint=q.why||(kind==='tutor'?fill319(T.tutorHint,{M:q.months,H:q.hours,X:q.gain,C:money(q.fee)}):fill319(T.practiceHint,{M:q.months,H:q.hours,X:q.gain}));
  opts.push({label:pedName319(kind),hint,disabled:!!q.why,why:q.why,fn:()=>startPed319(kind)});
 }
 if(typeof mentoringMenu194==='function')opts.push({label:T.mentoring,fn:mentoringMenu194});
 const back=typeof professionalSkills251==='function'?professionalSkills251:()=>{};
 opts.push({label:T.back,fn:back});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'ped319',area:T.area,title:T.card,h2:'hide',build:()=>({rows,need,main:[T.practiceSchool,T.tutor],foot:[T.back]})};
 try{show(T.card,T.intro,opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// «Профессиональные навыки»: строка «Педагогическое мастерство» всегда (с 16 лет) и ведёт в карточку «Педагогика».
if(B319.professionalSkills251)professionalSkills251=function(...a){
 if(!s?.path16)return B319.professionalSkills251.apply(this,a);
 const sh=show;
 show=function(title,text,opts,...r){
  show=sh;
  try{
   if(Array.isArray(opts)&&typeof skills318T!=='undefined'&&s.age>=16){
    const P=skills318T.ped+' · ',row={label:P+n319(ped319()),hint:ped319T.card,fn:pedCard319};
    const i=opts.findIndex(o=>String(o?.label||'').startsWith(P));
    if(i>=0)opts[i]={...opts[i],...row};
    else{const w=opts.findIndex(o=>o?.label===skills318T.where);opts.splice(w>=0?w:0,0,row);}
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
 try{return B319.professionalSkills251.apply(this,a);}finally{show=sh;}
};
if(B319.actionCatalog24)actionCatalog24=function(...a){
 const list=B319.actionCatalog24.apply(this,a);
 try{list.push({id:'ped319',group:'Учёба',label:ped319T.search,keywords:ped319T.searchWords,fn:()=>pedCard319(),reason:s?.age<16?fill319(ped319T.young,{A:16}):''});}catch(e){}
 return list;
};

// ---------- 6. вакансии учителя ----------
function teachTwin319(){
 const x=path16();
 if(typeof teachingSubjects26==='undefined'||!Array.isArray(x.vacancies))return;
 const list=x.vacancies.filter(v=>v&&v.profession==='teacher'&&v.subject26&&teachingSubjects26[v.subject26]);
 if(!list.length||list.some(v=>v.s319))return;
 let own=[];try{own=Object.keys(teachingSubjects26).filter(k=>teachingQualified26(k));}catch(e){own=[];}
 if(!own.length||list.some(v=>own.includes(v.subject26)))return;
 const q=Math.floor(T319()/3);
 if(h2752('319|teach|'+q+'|'+(s.country||''))>=ped319Cfg.teachSecond)return;
 const base=v=>String(v.id).replace(/-fte[\d.]+$/,''),b=base(list[0]);
 const subj=own[Math.floor(h2752('319|subj|'+q)*own.length)%own.length];
 for(const v of list.filter(w=>base(w)===b)){
  const oldT=teachingSubjects26[v.subject26].title,newT=teachingSubjects26[subj].title;
  const w=JSON.parse(JSON.stringify(v));
  w.id=b+'-s319'+String(v.id).slice(b.length);w.subject26=subj;w.s319=1;delete w.twin299;
  w.title=String(v.title||oldT).includes(oldT)?String(v.title).replace(oldT,newT):newT;
  x.vacancies.push(w);
 }
}
makeVacancies16=function(...a){
 const r=B319.makeVacancies16.apply(this,a);
 try{if(s?.path16&&!s.dead)teachTwin319();}catch(e){console.error(e);}
 return r;
};
