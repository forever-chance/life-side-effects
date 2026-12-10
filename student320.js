'use strict';
// Сборка 320 «Школьник и студент» (вторая линия «Профессии», П3). Подключается последними перед forks306.js, после
// pedagogy319*.js: оборачивает gradeTerm, finishTask, monthPath16, advanceMonth, schedule23, admission16, scholarship16,
// jobEligibility16, transformLife274, finishTransform274 и окна школы и учёбы поверх прежних обёрток. Числа и тексты —
// student320-data.js.
//
// 1. Предметы вместо одной оценки. Успеваемость (school.grades) остаётся главным числом — её читают поступление, стипендии и
//    прежние окна; у каждого предмета своё отклонение (в сумме ноль), предмет = успеваемость + отклонение. Отклонения
//    героя заводит месяц (s.school.subj320), у детей-NPC они считаются по зерну (h2752) без записи, пока их ничто не меняет.
// 2. Школьник: «Подготовиться к контрольной» (предмет +8, итог — запись «Контрольная · предмет» в четверть),
//    «Попросить помочь с уроками» (родитель, бабушка или дедушка, брат или сестра, друг — согласие по h2752 на кнопке),
//    «Как учиться» (усердно +4 ч в неделю и +3 за четверть / спустя рукава −4 ч и −3), «Подготовиться к выпускным»
//    и сами выпускные экзамены страны в 17 лет (s.school.final320) — у героя и у его детей. Родителю — «Сесть с ребёнком
//    за уроки». Всё новое в неделе — через окно «Неделя не сходится».
// 3. Студент: «Подготовка к сессии» (сессия раз в полгода — запись, если готовились или хвосты), «Консультация у
//    преподавателя», «Стажировка» у работодателя города (навык профессии по реестру 318 и, с шансом, предложение места
//    после диплома — отклик 'offered' со сроком до выпуска + 3 мес.).
// 4. Оценки что-то значат: при поступлении на первую ступень — успеваемость, выпускные и профильные предметы; в
//    магистратуру и аспирантуру — оценка в дипломе, а не школьная; оценка в дипломе первые 5 лет после выпуска чуть
//    меняет шанс отклика по своему направлению.
// 5. «Пропустить учебную неделю» даёт отдых: усталость −8, настроение +1.
// 6. Наследник продолжает учёбу как есть: предметы, выпускные и успеваемость ребёнка (и молодого взрослого до 25)
//    переходят в новую жизнь; прежняя «учёба ребёнка за ваш счёт» (старый список программ) — переводом на программу
//    того же направления в стране.
// Случайные числа игры не тратятся (h2752, rel — под calm282), отрисовка и окна ничего не пишут.

const B320={gradeTerm,finishTask,monthPath16,advanceMonth,schedule23,admission16,
 scholarship16:typeof scholarship16==='function'?scholarship16:null,
 jobEligibility16,
 jobs299:typeof jobs299Base!=='undefined'&&jobs299Base&&typeof jobs299Base.jobEligibility16==='function'?jobs299Base.jobEligibility16:null,
 transformLife274:typeof transformLife274==='function'?transformLife274:null,
 finishTransform274:typeof finishTransform274==='function'?finishTransform274:null,
 pupilCard251:typeof pupilCard251==='function'?pupilCard251:null,
 studentActivitiesMenu252:typeof studentActivitiesMenu252==='function'?studentActivitiesMenu252:null,
 schoolMenu:typeof schoolMenu==='function'?schoolMenu:null,
 actionCatalog24:typeof actionCatalog24==='function'?actionCatalog24:null};

// ---------- мелочи ----------
function f320(v){return Number.isFinite(v)?v:0;}
function T320(){return s?.clock?.ticks||0;}
function fill320(t,o={}){return String(t||'').replace(/\{([A-Z])\}/g,(_,k)=>o[k]!==undefined?o[k]:'');}
function cl320(v){return Math.max(0,Math.min(100,v));}
function r320(v){return Math.round(f320(v));}
function h320(k){return typeof h2752==='function'?h2752('320|'+k):.5;}
// Итог своего дела — «свой» для режиссёра 277 (как запись внутри finishTask): без «6 за 10 лет» по ключу.
function own320(f){if(typeof ctx277==='undefined')return f();ctx277.push('finishTask');try{return f();}finally{ctx277.pop();}}
function calm320(f){return typeof calm282==='function'?calm282(f):f();}
function prog320(id){try{return id?prog16(id):null;}catch(e){return null;}}
function live320(kind,pred=()=>true){return (s?.clock?.tasks||[]).find(t=>t.kind===kind&&!['completed','cancelled'].includes(t.state)&&pred(t))||null;}
function when320(tick){try{return typeof sinceMonth273==='function'?sinceMonth273(tick):'позже';}catch(e){return 'позже';}}
function examRow320(cc){return student320Exam[cc]||student320Exam.default;}
// Герой учится в школе: 6–17 лет, школа заведена, учёбы по программе нет.
function heroSchool320(){return !!s&&!s.dead&&s.age>=6&&s.age<18&&!!s.school&&!s.path16?.study;}

// ---------- 1. предметы ----------
const subjKeys320=Object.keys(student320Subjects);
function key320(p){return p===s||p==='self'?'h|'+(s.name||'')+'|'+(s.surname||'')+'|'+(s.gender||''):'p|'+(p?.id||'');}
// Отклонения по зерну: сумма — ноль, не больше предела.
function subjBase320(key){
 const C=student320Cfg.subj,raw=subjKeys320.map(k=>(h320('subj|'+key+'|'+k)-.5)*C.spread);
 const m=raw.reduce((a,b)=>a+b,0)/raw.length,o={};
 subjKeys320.forEach((k,i)=>{o[k]=Math.round(Math.max(-C.cap,Math.min(C.cap,raw[i]-m))*10)/10;});
 return o;
}
function subjOff320(p){const sc=p===s?s.school:p?.school;return sc?.subj320||subjBase320(key320(p));}
// Сдвиг одного предмета: к нему d, остальным поровну обратно (сумма остаётся нулём).
function bump320(off,k,d){
 const C=student320Cfg.subj,o={...off},n=subjKeys320.length;
 for(const q of subjKeys320)o[q]=f320(o[q])+(q===k?d:0)-d/n;
 for(const q of subjKeys320)o[q]=Math.round(Math.max(-C.cap,Math.min(C.cap,o[q]))*10)/10;
 return o;
}
function subjects320(p){
 const sc=p===s?s.school:p?.school;if(!sc)return [];
 const off=subjOff320(p),g=f320(sc.grades);
 return subjKeys320.map(k=>({k,n:student320Subjects[k].n,v:r320(cl320(g+f320(off[k])))}));
}
function subjVal320(p,k){return subjects320(p).find(x=>x.k===k)?.v??r320(p===s?s.school?.grades:p?.school?.grades);}
function weakest320(p){const l=subjects320(p);return l.length?l.reduce((a,b)=>b.v<a.v?b:a).k:'math';}
function subjLine320(p){return subjects320(p).map(x=>x.n+' '+x.v).join(' · ');}
function ensureSubj320(){if(heroSchool320()&&!s.school.subj320)s.school.subj320=subjBase320(key320(s));}

// ---------- 2. школьник ----------
function modeOf320(){const m=s?.school?.mode320;return m==='hard'||m==='easy'?m:'normal';}
function gradeTerm320(a,personId,kind,args,me){
 const C=student320Cfg,T=T320(),b0=f320(a.grades),mode=modeOf320();
 const ctrl=a.ctrl320&&T-f320(a.ctrl320.t)<=3?a.ctrl320:null;
 const pre=(mode==='hard'?C.mode.hard:mode==='easy'?C.mode.easy:0)+(ctrl?C.ctrl.term:0);
 a.grades=cl320(b0+pre);
 let cap=null;const L=log;
 log=function(title,text,...rest){if(title==='Результат учебного периода'&&!cap){cap=[title,text,...rest];return;}return L.call(this,title,text,...rest);};
 let out;try{out=B320.gradeTerm.apply(me,[a,personId,kind,...args]);}finally{log=L;}
 try{
  // предметы понемногу сдвигаются сами
  if(a.subj320){const k=subjKeys320[Math.floor(h320('drift|'+key320(s)+'|'+T)*subjKeys320.length)%subjKeys320.length];
   a.subj320=bump320(a.subj320,k,(h320('driftd|'+key320(s)+'|'+T)-.5)*2*C.subj.drift);}
  if(mode==='easy')s.mood=cl320(f320(s.mood)+C.mode.easyMood);
  const note=mode!=='normal'?fill320(student320T.term,{M:student320T.modes[mode]}):'';
  if(ctrl){
   delete a.ctrl320;
   const k=ctrl.k,S=student320Subjects[k]?.n||k;
   own320(()=>log(fill320(student320T.ctrlTitle,{S}),fill320(student320T.ctrlText,{S,X:r320(ctrl.x),Y:subjVal320(s,k),A:r320(b0),B:r320(a.grades)})+note,'Учёба'));
  }else if(cap){
   const over=/Перегруженное/.test(String(cap[1]||''))?' Перегруженное расписание мешает учёбе.':'';
   log(cap[0],s.name+': '+r320(b0)+' → '+r320(a.grades)+'/100.'+over+note,...cap.slice(2));
  }
 }catch(e){console.error(e);}
 return out;
}
gradeTerm=function(a,personId,kind,...rest){
 if(kind!=='school'||personId!=='self'||!a||!s||a!==s.school||s.dead)return B320.gradeTerm.call(this,a,personId,kind,...rest);
 return gradeTerm320(a,personId,kind,rest,this);
};
// «Как учиться»: часы школы в неделе.
schedule23=function(...a){
 const q=B320.schedule23.apply(this,a);
 try{
  if(heroSchool320()&&q&&q.study>0){const m=modeOf320(),d=m==='hard'?student320Cfg.mode.hours:m==='easy'?-student320Cfg.mode.hours:0;if(d){q.study+=d;q.total+=d;}}
 }catch(e){console.error(e);}
 return q;
};
function ctrlWhy320(){return !heroSchool320()?'':live320('ctrl320')?student320T.ctrlBusy:'';}
function ctrlMenu320(){
 if(!heroSchool320())return;
 const C=student320Cfg.ctrl,why=ctrlWhy320();
 show(student320T.ctrl,student320T.ctrlPick,[
  ...subjects320(s).map(x=>({label:x.n+' · '+x.v,hint:why||fill320(student320T.ctrlHint,{M:C.months,H:C.hours,S:x.n,X:x.v,Y:r320(cl320(x.v+C.subj*(1-1/subjKeys320.length)+C.grades))}),
   disabled:!!why,why,fn:()=>startCtrl320(x.k)})),
  {label:'Назад',fn:()=>{}}]);
}
function startCtrl320(k){
 const why=ctrlWhy320();if(!heroSchool320())return false;if(why){toast(why);return false;}
 const C=student320Cfg.ctrl,label=fill320(student320T.ctrlLabel,{S:student320Subjects[k].n});
 const go=()=>{if(live320('ctrl320'))return;task16('ctrl320',label,C.months,{subj320:k},C.hours);};
 if(typeof gate276==='function'&&!gate276({label,hours:C.hours,area:'study',go,back:ctrlMenu320}))return false;
 go();save();render();return true;
}
// Кого можно попросить помочь с уроками (только чтение).
function helpKind320(p){
 const r=p.role;
 if(['Мать','Отец'].includes(r))return 'parent';
 if(['Бабушка','Дедушка'].includes(r))return 'grand';
 if(['Брат','Сестра'].includes(r))return f320(p.age)>=Math.max(14,f320(s.age)+3)?'sibling':null;
 if(r==='Друг')return Math.abs(f320(p.age)-f320(s.age))<=3?'friend':null;
 return null;
}
// По проверке: «рядом» — только человек, чей город известен и совпадает с вашим; под стражей (custody145) — не помощник.
function nearMe320(p){
 try{
  if(!p||p.country!==s.country)return false;
  if(typeof jailed303==='function'&&jailed303(p))return false;
  const c=(typeof personCity62==='function'?personCity62(p):'')||p.city18||'';
  return !!c&&c===residenceCity();
 }catch(e){return false;}
}
function helpChance320(p,kind){
 const H=student320Cfg.help,i=p.inner||{};
 return Math.max(H.lo,Math.min(H.hi,(H.base[kind]||.5)+(f320(i.trust??50)-50)*H.trust-f320(i.strain)*H.strain));
}
function helpers320(){
 if(!heroSchool320())return [];
 const out=[];
 for(const p of s.people||[]){
  if(!p||!p.alive||p.age<8)continue;
  const kind=helpKind320(p);if(!kind||!nearMe320(p))continue;
  out.push({p,kind,ch:helpChance320(p,kind)});
 }
 return out.sort((a,b)=>b.ch-a.ch).slice(0,student320Cfg.help.max);
}
function kin320(p){try{return typeof kinLabel2757==='function'?kinLabel2757(p):p.role;}catch(e){return p.role;}}
function helpMenu320(){
 if(!heroSchool320())return;
 const H=student320Cfg.help,T=T320(),list=helpers320(),busy=!!live320('help320',t=>!t.student320);
 const opts=list.map(({p,kind,ch})=>{
  const last=f320(s.school.help320?.[p.id]),again=s.school.help320?.[p.id]!==undefined&&T-last<H.again?fill320(student320T.helpAgain,{D:when320(last+H.again)}):'';
  const why=busy?student320T.helpBusy:again;
  const Y=ch>=.7?student320T.helpYes:ch>=.4?student320T.helpMaybe:student320T.helpNo;
  return {label:p.name,hint:why||fill320(student320T.helpHint,{R:kin320(p),Y})+' · '+Math.round(ch*100)+'%',disabled:!!why,why,fn:()=>askHelp320(p.id)};
 });
 if(!opts.length)opts.push({label:student320T.helpNone,disabled:true,why:student320T.helpNone,fn:()=>{}});
 opts.push({label:'Назад',fn:()=>{}});
 show(student320T.helpPick,student320T.helpIntro,opts);
}
function askHelp320(id){
 const it=helpers320().find(x=>x.p.id===id);if(!it)return false;
 const H=student320Cfg.help,T=T320(),p=it.p;
 if(live320('help320',t=>!t.student320))return false;
 if(s.school.help320?.[id]!==undefined&&T-f320(s.school.help320[id])<H.again)return false;
 const yes=h320('help|'+id+'|'+T)<it.ch;
 if(!yes){(s.school.help320??={})[id]=T;toast(fill320(student320T.helpRefused,{N:p.name}));save();render();return false;}
 const label=fill320(student320T.helpLabel,{N:p.name});
 const go=()=>{if(live320('help320',t=>!t.student320))return;(s.school.help320??={})[id]=T;task16('help320',label,H.months,{helper320:id},H.hours);};
 if(typeof gate276==='function'&&!gate276({label,hours:H.hours,area:'study',go,back:helpMenu320}))return false;
 go();save();render();return true;
}
// Родитель садится за уроки с ребёнком.
function kidHelpWhy320(p){
 if(!p||!p.alive||!p.school||p.age<6||p.age>=18)return 'Школа — с 6 до 18 лет';
 if(s.age<18)return 'С 18 лет';
 if(!nearMe320(p))return 'Ребёнок живёт в другом городе';
 if(live320('help320',t=>t.student320===p.id))return student320T.helpBusy;
 return '';
}
function kidHelp320(id){
 const p=living(id),why=kidHelpWhy320(p);if(why){toast(why);return false;}
 const H=student320Cfg.help,label=fill320(student320T.helpKidLabel,{N:p.name});
 const go=()=>{if(live320('help320',t=>t.student320===id))return;task16('help320',label,H.months,{student320:id},H.hours);};
 if(typeof gate276==='function'&&!gate276({label,hours:H.hours,area:'family',go,back:()=>schoolMenu(id)}))return false;
 go();save();render();return true;
}
function modeMenu320(){
 if(!heroSchool320())return;
 const now=modeOf320(),M=student320T.modes,Hn=student320T.modeHint;
 show(student320T.modeTitle,student320T.modeIntro,[
  ...['hard','normal','easy'].map(m=>({label:(m===now?'✓ ':'')+M[m].replace(/^./,c=>c.toUpperCase()),hint:Hn[m],disabled:m===now,fn:()=>setMode320(m)})),
  {label:'Назад',fn:()=>{}}]);
}
function modeHours320(m){const H=student320Cfg.mode.hours;return m==='hard'?H:m==='easy'?-H:0;}
function setMode320(m){
 if(!heroSchool320()||modeOf320()===m)return false;
 const go=()=>{if(m==='normal')delete s.school.mode320;else s.school.mode320=m;};
 // по проверке: окно недели — по разнице часов (спустя рукава → как обычно — тоже +4, → усердно — +8)
 const d=modeHours320(m)-modeHours320(modeOf320());
 if(d>0&&typeof gate276==='function'&&!gate276({label:m==='hard'?student320T.modeLabelHard:student320T.modeLabelNormal,hours:d,area:'study',go,back:modeMenu320}))return false;
 go();save();render();return true;
}
function examWhy320(){
 const E=student320Cfg.exam;
 if(!heroSchool320())return '';
 if(s.school.final320)return student320T.examDone;
 if(s.age<E.prep.age)return fill320(student320T.examYoung,{A:E.prep.age});
 if(live320('exam320'))return student320T.examBusy;
 if(s.school.examPrep320!==undefined)return student320T.examReady;
 return '';
}
function startExam320(){
 const why=examWhy320();if(!heroSchool320())return false;if(why){toast(why);return false;}
 const P=student320Cfg.exam.prep,label=fill320(student320T.examLabel,{E:examRow320(s.school.country||s.country)[0]});
 const go=()=>{if(live320('exam320'))return;task16('exam320',label,P.months,{},P.hours);};
 if(typeof gate276==='function'&&!gate276({label,hours:P.hours,area:'study',go,back:schoolHub320}))return false;
 go();save();render();return true;
}
function examScore320(p,hero){
 const E=student320Cfg.exam,sc=hero?s.school:p.school,key=hero?key320(s):key320(p);
 const noise=(h320('exam|'+key+'|'+s.year)-.5)*E.noise;
 const bonus=hero?(sc.examPrep320!==undefined?E.prep.bonus:0)+(modeOf320()==='hard'?E.hard:modeOf320()==='easy'?E.easy:0):0;
 const subs=subjects320(hero?s:p),res={};
 for(const x of subs)res[x.k]=r320(cl320(x.v+noise+bonus+(h320('examk|'+key+'|'+x.k)-.5)*6));
 return {score:r320(cl320(f320(sc.grades)+noise+bonus)),s:res,prep:hero&&sc.examPrep320!==undefined};
}
function examLine320(x){const L=student320T.examLines;return x>=85?L.top:x>=70?L.good:x>=50?L.mid:L.low;}
function examMonth320(){
 const E=student320Cfg.exam,m=s.clock.month;
 // герой
 if(heroSchool320()&&s.age===E.age&&!s.school.final320){
  const cc=s.school.country||s.country,row=examRow320(cc);
  if(m===row[1]){
   const r=examScore320(s,true);
   s.school.final320={score:r.score,s:r.s,t:T320(),cc,y:s.year};
   log(fill320(student320T.examTitle,{E:row[0]}),fill320(student320T.examText,{E:row[0],X:r.score,L:examLine320(r.score)})+(r.prep?student320T.examPrepped:''),'Учёба');
  }
 }
 // свои дети
 for(const p of s.people||[]){
  if(!p||!p.alive||!p.school||p.age!==E.age||p.school.final320||!(typeof ownChild53==='function'&&ownChild53(p)))continue;
  const cc=p.school.country||p.country,row=examRow320(cc);
  if(m!==row[1])continue;
  const r=examScore320(p,false);
  p.school.final320={score:r.score,s:r.s,t:T320(),cc,y:s.year};
  log(fill320(student320T.examTitleKid,{N:p.name}),fill320(student320T.examKid,{N:p.name,E:row[0],X:r.score}),'Семья');
 }
}
function schoolHub320(){
 if(!heroSchool320())return;
 const sc=s.school,ex=sc.final320;
 show(student320T.subjects,'Успеваемость '+r320(sc.grades)+'/100. '+subjLine320(s)+'.'+(ex?' '+fill320(student320T.examRowValue,{E:examRow320(ex.cc)[0],X:ex.score})+'.':''),[
  {label:student320T.ctrl,fn:ctrlMenu320},
  {label:student320T.help,fn:helpMenu320},
  {label:fill320(student320T.modeNow,{M:student320T.modes[modeOf320()]}),fn:modeMenu320},
  ...(s.age>=student320Cfg.exam.prep.age?[{label:student320T.exam,hint:examWhy320()||fill320(student320T.examHint,{M:student320Cfg.exam.prep.months,H:student320Cfg.exam.prep.hours,X:student320Cfg.exam.prep.bonus}),disabled:!!examWhy320(),why:examWhy320(),fn:startExam320}]:[]),
  {label:'Назад',fn:()=>{}}]);
}

// ---------- 3. студент ----------
function study320(){
 const x=s?.path16,t=x?.study;if(!t)return null;
 const p=prog320(t.program);if(!p)return null;
 return {x,t,p,name:typeof programName26==='function'?programName26(p):p.id};
}
function nextSess320(){const T=T320();return T+6-(T%6);}
function studyWhy320(st){
 if(!st)return 'Нет учёбы по программе';
 if(st.t.status==='paused')return student320T.internPaused;
 if(st.t.blocked)return st.t.blocked;
 try{if(typeof studentActivityReason252==='function'){const r=studentActivityReason252(st.t,{kind:'x320',hours:0});if(r&&!/уже в расписании/.test(r))return r;}}catch(e){}
 return '';
}
function sessQuote320(){
 const st=study320(),C=student320Cfg.sess;
 const q={months:C.months,hours:C.hours,gain:C.grades};
 q.why=studyWhy320(st)||(live320('sess320')?student320T.sessBusy:'')||(nextSess320()-T320()>C.within?fill320(student320T.sessWhen,{D:typeof inMonth273==='function'?inMonth273(nextSess320()):''}):'');
 return q;
}
function consultQuote320(){
 const st=study320(),C=student320Cfg.consult;
 const q={months:C.months,hours:C.hours,gain:C.grades};
 const last=st?.t?.consult320;
 q.why=studyWhy320(st)||(live320('consult320')?student320T.sessBusy:'')||(last!==undefined&&T320()-f320(last)<C.again?fill320(student320T.consultAgain,{D:when320(f320(last)+C.again)}):'');
 return q;
}
// Место стажировки: вакансия направления в вашем городе (рынок 297 — без записи), лучше — профессии, которую выпускает
// специальность программы.
// По проверке: только место, куда выпускник этой программы пройдёт — без требования стажа (experience45, стажировка
// стажа не даёт), учителю — предмет программы; проверка — jobEligibility16 с дипломом этой программы на время вызова
// (без броска; допуск по стране — отдельный шаг после диплома, его здесь не требуем).
function gradDip320(st){
 const a=(st.x.applications||[]).find(q=>q.id===st.t.application)||{},p=st.p;
 return {id:'dip320-probe',field:p.field,level:p.level,subject26:p.subject26||null,track45:p.track45||null,program46:p.id,
  profileSchema46:1,title:'',university:'',country:p.country,year:s.year,grade:f320(st.t.grades),quality:p.quality,employment:p.employment,
  v295:st.t.v295??a.v295,spec295:st.t.spec295??a.spec295,occ295:st.t.occ295??a.occ295,v305:a.v305};
}
function gradPass320(v,st){
 const x=st.x,keep=x.diplomas,ds=[...(keep||[]),gradDip320(st)];
 x.diplomas=ds;
 try{const r=jobEligibility16(v);return !(r?.why||[]).some(w=>!/допуск/i.test(String(w)));}
 catch(e){return false;}
 finally{x.diplomas=keep;}
}
function internVac320(st){
 if(typeof market297!=='function')return null;
 let list=[];try{list=market297(st.p.field,'near')||[];}catch(e){list=[];}
 list=list.filter(v=>v&&v.country===s.country&&!v.campus31&&!(v.experience45>0));
 if(!list.length)return null;
 const sub=st.p.subject26&&typeof teachingSubjects26!=='undefined'?teachingSubjects26[st.p.subject26]:null;
 if(sub)list=list.map(v=>v.profession==='teacher'?{...v,subject26:st.p.subject26,title:sub.title}:v);
 let ids=[];try{const sp=typeof studyNow318==='function'?studyNow318(st.x)?.spec:null;ids=sp&&typeof graduates290==='function'?graduates290(sp).map(p=>p.id):[];}catch(e){ids=[];}
 const order=[...list.filter(v=>ids.includes(v.profession)),...list.filter(v=>!ids.includes(v.profession))];
 return order.find(v=>gradPass320(v,st))||null;
}
function internSpec320(v,st){
 try{const sp=typeof profSpec318==='function'?profSpec318(v.profession):null;if(sp)return sp;}catch(e){}
 try{return typeof studyNow318==='function'?studyNow318(st.x)?.spec||null:null;}catch(e){return null;}
}
function skillNow320(spec,f){try{return spec&&typeof level318==='function'?level318(spec,f):f320(s.path16?.experience?.skills?.[f]??s.skill);}catch(e){return f320(s.skill);}}
function internOdds320(st,spec){
 const O=student320Cfg.intern.odds,g=f320(st.t.grades),k=skillNow320(spec,st.p.field);
 return Math.max(O.lo,Math.min(O.hi,O.base+(g-60)*O.grades+(k-30)*O.skill));
}
function internQuote320(){
 const st=study320(),C=student320Cfg.intern,q={months:C.months,hours:C.hours,gain:C.gain};
 q.why=studyWhy320(st);
 if(!q.why&&s.age<C.age)q.why=fill320(student320T.internYoung,{A:C.age});
 // на последних годах учёбы: предложение места после диплома должно дожить до выпуска (не дольше maxWait)
 if(!q.why){const pr=f320(st.t.progress),need=Math.min(C.from,Math.floor(st.p.months/2)),wait=Math.max(need-pr,f320(st.p.months)-pr-C.last);
  if(wait>0)q.why=fill320(student320T.internEarly,{D:when320(T320()+Math.ceil(wait))});}
 if(!q.why&&st.t.intern320)q.why=student320T.internDone;
 if(!q.why&&live320('intern320'))q.why=student320T.internBusy;
 if(q.why)return q;
 const v=internVac320(st);
 if(!v){q.why=student320T.internNone;return q;}
 const spec=internSpec320(v,st);
 q.v=v;q.spec=spec;q.E=v.employer||v.title;q.J=v.title;q.N=spec&&typeof specName318==='function'?specName318(spec):fields16[st.p.field]?.name||st.p.field;
 q.now=skillNow320(spec,st.p.field);
 try{q.after=spec&&typeof after318==='function'&&typeof practiceApply318==='function'?after318(spec,st.p.field,(o,id,pf)=>practiceApply318(o,id,pf,C.gain)):Math.min(100,q.now+C.gain);}catch(e){q.after=Math.min(100,q.now+C.gain);}
 q.odds=internOdds320(st,spec);
 return q;
}
function startStudy320(kind){
 const st=study320();if(!st)return false;
 const q=kind==='sess'?sessQuote320():kind==='consult'?consultQuote320():internQuote320();
 if(q.why){toast(q.why);return false;}
 const T=student320T,label=kind==='sess'?fill320(T.sessLabel,{P:st.name}):kind==='consult'?fill320(T.consultLabel,{P:st.name}):fill320(T.internLabel,{E:q.E});
 const payload={study320:st.t.id};
 if(kind==='intern'){payload.intern320={v:JSON.parse(JSON.stringify(q.v)),spec:q.spec||null,pf:st.p.field,E:q.E,odds:q.odds};}
 const k=kind==='sess'?'sess320':kind==='consult'?'consult320':'intern320';
 const go=()=>{if(live320(k))return;task16(k,label,q.months,payload,q.hours);};
 if(typeof gate276==='function'&&!gate276({label,hours:q.hours,area:'study',go,back:B320.studentActivitiesMenu252||(()=>{})}))return false;
 go();save();render();return true;
}
function studyOpts320(){
 const T=student320T,out=[];
 const sq=sessQuote320();
 out.push({label:T.sess,hint:sq.why||fill320(T.sessHint,{M:sq.months,H:sq.hours,X:sq.gain}),disabled:!!sq.why,why:sq.why,fn:()=>startStudy320('sess')});
 const cq=consultQuote320();
 out.push({label:T.consult,hint:cq.why||fill320(T.consultHint,{M:cq.months,H:cq.hours,X:cq.gain}),disabled:!!cq.why,why:cq.why,fn:()=>startStudy320('consult')});
 const iq=internQuote320();
 out.push({label:iq.why?T.intern:fill320(T.internLabel,{E:iq.E}),
  hint:iq.why||fill320(T.internHint,{M:iq.months,H:iq.hours,J:iq.J,N:iq.N,X:r320(iq.now),Y:r320(iq.after),P:Math.round(iq.odds*100)}),
  disabled:!!iq.why,why:iq.why,fn:()=>startStudy320('intern')});
 return out;
}
if(B320.studentActivitiesMenu252)studentActivitiesMenu252=function(...a){
 const sh=show;
 show=function(title,text,opts,...r){
  show=sh;
  try{if(Array.isArray(opts))opts=[...opts,...studyOpts320()];}catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
 try{return B320.studentActivitiesMenu252.apply(this,a);}finally{show=sh;}
};

// Предложение после стажировки ждёт выпуска: пока идёт та же учёба, срок не ближе keep месяцев (заочно, перегрузка,
// академический отпуск — выпуск позже, чем «осталось месяцев»).
function keepOffers320(st){
 const K=student320Cfg.intern.keep,T=T320();
 for(const a of st.x.jobApplications||[]){
  if(!a||!a.intern320||a.status!=='offered'||a.study320!==st.t.id)continue;
  const e=Math.max(f320(a.expires),T+K);a.expires=e;if(a.vacancy)a.vacancy.expires=e;
 }
}
function wIdx320(cc){try{return typeof idx294==='function'?idx294(cc,'w'):null;}catch(e){return null;}}
// Принять предложение после стажировки: сначала диплом (учёба ещё идёт); зарплата — по индексу зарплат на сегодня;
// место в другом городе (вы переехали) — переездом, как предложение работы в другом городе.
if(typeof acceptJob16==='function'){
 const base320=acceptJob16;
 acceptJob16=function(id,...rest){
  try{
   const x=s?.path16,a=x?.jobApplications?.find(q=>q.id===id);
   if(a&&a.intern320&&a.status==='offered'){
    if(x.study&&x.study.id===a.study320&&x.study.status!=='done'){toast(student320T.internWait);return;}
    const v=a.vacancy,w=wIdx320(v.country);
    if(Number.isFinite(w)&&Number.isFinite(v.w320)&&v.w320>0&&w!==v.w320){v.salary=Math.round(f320(v.salary)*w/v.w320);v.w320=w;}
    if(v.format==='near'&&v.city!==residenceCity()){v.format='city';toast(fill320(student320T.internMove,{C:v.city}));}
   }
  }catch(e){console.error(e);}
  return base320.call(this,id,...rest);
 };
}

// ---------- итоги своих дел ----------
const kinds320=new Set(['ctrl320','help320','exam320','sess320','consult320','intern320']);
function stop320(t){archiveTask05(t,'cancelled');save();}
function finish320(t){
 const T=student320T,C=student320Cfg,now=T320();
 if(t.kind==='ctrl320'){
  if(!heroSchool320())return stop320(t);
  ensureSubj320();
  const k=t.subj320||'math',x=subjVal320(s,k);
  s.school.subj320=bump320(s.school.subj320,k,C.ctrl.subj);
  s.school.grades=cl320(f320(s.school.grades)+C.ctrl.grades);
  s.school.ctrl320={k,t:now,x};
  archiveTask05(t,'completed');return;
 }
 if(t.kind==='help320'&&t.student320){
  const p=living(t.student320);
  if(!p||!p.school||p.age>=18)return stop320(t);
  const k=weakest320(p),x=subjVal320(p,k),a0=f320(p.school.grades);
  p.school.subj320=bump320(subjOff320(p),k,C.help.subj);
  p.school.grades=cl320(a0+C.help.grades);
  calm320(()=>rel(p,{affection:2,trust:1}));
  archiveTask05(t,'completed');
  own320(()=>log(fill320(T.helpKidTitle,{N:p.name}),fill320(T.helpKidDone,{N:p.name,S:student320Subjects[k].n,X:x,Y:subjVal320(p,k),A:r320(a0),B:r320(p.school.grades)}),'Семья'));
  return;
 }
 if(t.kind==='help320'){
  const p=living(t.helper320);
  if(!heroSchool320()||!p)return stop320(t);
  ensureSubj320();
  const k=weakest320(s),x=subjVal320(s,k),a0=f320(s.school.grades);
  s.school.subj320=bump320(s.school.subj320,k,C.help.subj);
  s.school.grades=cl320(a0+C.help.grades);
  calm320(()=>rel(p,{affection:2}));
  archiveTask05(t,'completed');
  own320(()=>log(fill320(T.helpTitle,{N:p.name}),fill320(T.helpDone,{N:p.name,S:student320Subjects[k].n,X:x,Y:subjVal320(s,k),A:r320(a0),B:r320(s.school.grades)}),'Учёба'));
  return;
 }
 if(t.kind==='exam320'){
  if(!heroSchool320()||s.school.final320)return stop320(t);
  s.school.examPrep320=now;
  archiveTask05(t,'completed');return;
 }
 // учёба по программе
 const st=study320();
 if(!st||st.t.id!==t.study320||st.t.status==='paused'){
  archiveTask05(t,'cancelled');
  if(t.kind==='intern320')own320(()=>log(fill320(T.internTitle,{E:t.intern320?.E||''}),'Стажировку пришлось прервать: учёба изменилась.','Учёба'));
  return;
 }
 if(t.kind==='sess320'){
  const a=f320(st.t.grades);st.t.grades=cl320(a+C.sess.grades);st.t.sess320=now;
  archiveTask05(t,'completed');return;
 }
 if(t.kind==='consult320'){
  const a=f320(st.t.grades);st.t.grades=cl320(a+C.consult.grades);st.t.consult320=now;
  archiveTask05(t,'completed');
  own320(()=>log(fill320(T.consultTitle,{P:st.name}),fill320(T.consultText,{X:r320(a),Y:r320(st.t.grades)}),'Учёба'));
  return;
 }
 if(t.kind==='intern320'){
  const I=t.intern320||{},v=I.v,spec=I.spec,f=I.pf||st.p.field;
  /* по проверке: шанс — тот, что был на кнопке (число = бросок) */const odds=Number.isFinite(I.odds)?I.odds:internOdds320(st,spec),was=skillNow320(spec,f);
  if(spec&&typeof sync318==='function'&&typeof sk318On!=='undefined'&&sk318On)sync318(null,o=>practiceApply318(o,spec,f,C.intern.gain));
  else{const ex=s.path16.experience;ex.skills[f]=Math.min(100,f320(ex.skills[f]??s.skill)+C.intern.gain);}
  const now2=skillNow320(spec,f);
  st.t.intern320=now;
  try{(s.path16.experience.projects??=[]).push({field:f,title:fill320(T.internLabel,{E:I.E||''}),year:s.year});}catch(e){}
  let tail=T.internNoOffer;
  if(v&&h320('intern|'+t.id+'|'+st.t.id)<odds){
   const left=Math.max(0,Math.ceil(f320(st.p.months)-f320(st.t.progress)));
   const exp=now+Math.min(C.intern.maxWait,Math.max(left,1)+C.intern.keep);
   const vac={...v,source:fill320(T.internSource,{E:I.E||v.title}),expires:exp,w320:wIdx320(v.country)};
   s.path16.jobApplications.push({id:id16('intern320'),vacancy:vac,status:'offered',probability:1,interviewRoll:0,expires:exp,intern320:1,study320:st.t.id});
   tail=fill320(T.internOffer,{J:v.title,S:money(v.salary)+'/год',D:(typeof month273==='function'&&typeof monthOf273!=='undefined'?month273(exp,monthOf273):'срока')});
  }
  archiveTask05(t,'completed');
  own320(()=>log(fill320(T.internTitle,{E:I.E||''}),fill320(T.internText,{J:v?.title||'',M:t.duration||C.intern.months,N:spec&&typeof specName318==='function'?specName318(spec):fields16[f]?.name||f,X:r320(was),Y:r320(now2)})+tail,'Учёба'));
 }
}
finishTask=function(t,...rest){
 if(t&&kinds320.has(t.kind)){
  if(['completed','cancelled','paused'].includes(t.state)||!startTask05(t))return;
  try{finish320(t);}catch(e){console.error(e);}
  save();return;
 }
 return B320.finishTask.call(this,t,...rest);
};

// ---------- 3, 5. сессия и пропуск недели — в ходе месяца учёбы ----------
monthPath16=function(...a){
 const x=s?.path16;
 if(!x||s.dead)return B320.monthPath16.apply(this,a);
 const before=x.lastAdvance22,t=x.study,T=T320(),missed=!!t&&t.skipWeek78===T;
 const C=student320Cfg,L=log;
 if(missed)log=function(title,text,...rest){if(title==='Пропущена учебная неделя')text=String(text||'')+fill320(student320T.skipRest,{F:C.skip.fatigue});return L.call(this,title,text,...rest);};
 let r;try{r=B320.monthPath16.apply(this,a);}finally{log=L;}
 try{
  const ran=typeof development22!=='function'||x.lastAdvance22!==before;
  if(ran&&missed&&t.skipWeek78===undefined){s.clock.fatigue=cl320(f320(s.clock.fatigue)-C.skip.fatigue);s.mood=cl320(f320(s.mood)+C.skip.mood);}
  const st=study320();
  if(ran&&st)keepOffers320(st);
  const jail=typeof courtCustody94==='function'&&courtCustody94();
  if(ran&&st&&st.t===t&&st.t.status!=='paused'&&!st.t.blocked&&!jail&&T%6===0){
   const T2=student320T,prep=st.t.sess320!==undefined&&T-f320(st.t.sess320)<=6;
   if(prep){delete st.t.sess320;own320(()=>log(fill320(T2.sessTitle,{P:st.name}),fill320(T2.sessText,{X:r320(st.t.grades)}),'Учёба'));}
   else if(f320(st.t.grades)<40)log(fill320(T2.sessFailTitle,{P:st.name}),fill320(T2.sessFailText,{X:r320(st.t.grades)}),'Учёба');
  }
 }catch(e){console.error(e);}
 return r;
};
advanceMonth=function(...a){
 const r=B320.advanceMonth.apply(this,a);
 try{if(s&&!s.dead&&s.clock){ensureSubj320();examMonth320();}}catch(e){console.error(e);}
 return r;
};
// «Пропустить учебную неделю?» — то же окно, в тексте и отдых.
if(typeof studyWeekMenu78==='function')studyWeekMenu78=function(){
 const study=path16().study,tick=s.clock.ticks+1;
 if(!study||study.status==='paused')return;
 const planned=study.skipWeek78===tick,C=student320Cfg.skip;
 show(planned?'Отменить пропуск недели?':'Пропустить учебную неделю?',fill320(student320T.skipText,{F:C.fatigue,M:C.mood}),[
  {label:planned?'Вернуться к обычному графику':'Запланировать пропуск',fn:()=>{
   if(path16().study!==study||study.status==='paused'||s.clock.ticks+1!==tick)return;
   if(planned)delete study.skipWeek78;else study.skipWeek78=tick;
  }},
  {label:'Назад',fn:()=>{}}]);
};

// ---------- 4. оценки при поступлении и найме ----------
function relSubj320(sc,field,subs){
 const ks=student320Field[field]||subjKeys320;
 const vals=ks.map(k=>subs[k]).filter(Number.isFinite);
 return vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:f320(sc.grades);
}
function bestDip320(level){
 const need=level==='phd'?['master','phd']:['bachelor','master','phd'];
 const ds=(s.path16?.diplomas||[]).filter(d=>d&&need.includes(d.level)&&Number.isFinite(d.grade));
 return ds.length?ds.reduce((a,b)=>b.grade>a.grade?b:a):null;
}
// Оценка для поступления (null — как раньше: школьная успеваемость).
function admGrade320(p){
 const sc=s?.school;if(!sc||!p)return null;
 if(['master','phd'].includes(p.level)){const d=bestDip320(p.level);return d?{g:cl320(d.grade),dip:d.grade}:null;}
 const A=student320Cfg.adm,base=f320(sc.grades),ex=sc.final320;
 if(ex){const rel=relSubj320(sc,p.field,ex.s||{});return {g:cl320(A.base*base+A.exam*f320(ex.score)+A.rel*rel),ex,rel};}
 if(sc.subj320){const subs={};for(const x of subjects320(s))subs[x.k]=x.v;const rel=relSubj320(sc,p.field,subs);return {g:cl320((1-A.noExam)*base+A.noExam*rel),rel};}
 return null;
}
function withGrade320(p,fn){
 let a=null;try{a=admGrade320(p);}catch(e){a=null;}
 if(!a)return [fn(),null];
 const sc=s.school,keep=sc.grades;sc.grades=a.g;
 try{return [fn(),a];}finally{sc.grades=keep;}
}
admission16=function(p,...rest){
 const [r,a]=withGrade320(p,()=>B320.admission16.call(this,p,...rest));
 try{
  if(r&&a){const T=student320T;let add='';
   if(a.dip!==undefined)add=fill320(T.admDiploma,{X:r320(a.dip)});
   else{if(a.ex)add+=fill320(T.admExam,{E:examRow320(a.ex.cc)[0],X:r320(a.ex.score)});if(a.rel!==undefined)add+=fill320(T.admSubj,{X:r320(a.rel)});}
   if(add)r.factors=String(r.factors||'')+add;
  }
 }catch(e){}
 return r;
};
if(B320.scholarship16)scholarship16=function(p,...rest){return withGrade320(p,()=>B320.scholarship16.call(this,p,...rest))[0];};
function hireMul320(v){
 const H=student320Cfg.hire,x=s?.path16;if(!x||!v)return 1;
 let p=null;try{p=profession16(v.profession);}catch(e){p=null;}
 if(!p)return 1;
 const ds=(x.diplomas||[]).filter(d=>d&&!d.legacy&&d.field===p.field&&Number.isFinite(d.grade)&&Number.isFinite(d.year)&&f320(s.year)-d.year<=H.years);
 if(!ds.length)return 1;
 const g=Math.max(...ds.map(d=>d.grade));
 return Math.max(H.lo,Math.min(H.hi,1+(g-H.mid)*H.per));
}
function hire320(r,v){
 try{if(r&&Number.isFinite(r.probability)){const m=hireMul320(v);if(m!==1)r.probability=Math.max(.02,Math.min(.97,r.probability*m));}}catch(e){}
 return r;
}
jobEligibility16=function(v,...rest){return hire320(B320.jobEligibility16.call(this,v,...rest),v);};
if(B320.jobs299)jobs299Base.jobEligibility16=function(v,...rest){return hire320(B320.jobs299.call(this,v,...rest),v);};

// ---------- 6. наследник ----------
function carry320(F,O,R){
 const sc=R?.school;if(!sc||!F||!(F.age<25))return;
 let off=sc.subj320;
 if(!off){const keep=s;try{s=O;off=subjBase320(key320(R));}finally{s=keep;}}
 if(!F.school){if(!(F.age>=18))return;F.school={type:'public',grades:65,badTerms:0,country:F.country,independence:0};}
 // взрослому до 25 — его школьная успеваемость, а не 65 по умолчанию (ребёнку её переносит 274.1)
 if(F.age>=18&&Number.isFinite(sc.grades))F.school.grades=cl320(sc.grades);
 F.school.subj320={...off};
 if(sc.final320)F.school.final320=JSON.parse(JSON.stringify(sc.final320));
}
if(B320.transformLife274)transformLife274=function(F,O,R,...rest){
 const out=B320.transformLife274.call(this,F,O,R,...rest);
 try{carry320(F,O,R);}catch(e){console.error(e);}
 return out;
};
// Прежняя «учёба ребёнка за ваш счёт» (список программ до 16) — переводом на программу того же направления.
function oldCourse320(F,R){
 const x=F?.path16,e=R?.education;if(!x||x.transfer||!e||e.expelled||!e.id||typeof careerBy!=='function')return;
 const d=careerBy(e.id);if(!d||!(d.months>0))return;
 const f=Object.keys(fields16).find(k=>fields16[k].legacy.includes(e.id));if(!f)return;
 const level=d.path==='Высшее образование'?'bachelor':'vocational',cc=F.country;
 const city=R.city18&&cities[cc]?.includes(R.city18)?R.city18:cities[cc]?.[0];
 const list=(typeof programs16!=='undefined'?programs16:[]).filter(p=>p&&p.country===cc&&p.field===f&&p.level===level);
 if(!list.length)return;
 const p=list.find(q=>q.city===city)||list[0];
 x.transfer={program:p.id,progress:Math.round(Math.max(0,Math.min(p.months-1,f320(e.progress)*p.months/d.months))),old320:e.id};
}
if(B320.finishTransform274)finishTransform274=function(F,O,R,...rest){
 try{oldCourse320(F,R);}catch(e){console.error(e);}
 return B320.finishTransform274.call(this,F,O,R,...rest);
};

// ---------- окна ----------
if(B320.pupilCard251)pupilCard251=function(...a){
 const h=B320.pupilCard251.apply(this,a);
 try{
  if(!heroSchool320())return h;
  const ex=s.school.final320,i=h.lastIndexOf('</section>');if(i<0)return h;
  const rows='<p class="subj320">'+esc(subjLine320(s))+(ex?'<br>'+esc(fill320(student320T.examRowValue,{E:examRow320(ex.cc)[0],X:ex.score})):'')+'</p>';
  const ew=examWhy320();
  const btn=button16(student320T.ctrl,'ctrlMenu320()',!!ctrlWhy320())+button16(student320T.help,'helpMenu320()')+
   button16(fill320(student320T.modeNow,{M:student320T.modes[modeOf320()]}),'modeMenu320()')+
   (s.age>=student320Cfg.exam.prep.age&&!ex?button16(student320T.exam,'startExam320()',!!ew):'');
  return h.slice(0,i)+rows+btn+h.slice(i);
 }catch(e){console.error(e);return h;}
};
if(B320.schoolMenu)schoolMenu=function(id='self',...a){
 const sh=show;
 show=function(title,text,opts,...r){
  show=sh;
  try{
   const p=id==='self'?s:living(id);
   if(p&&(p===s?s.school:p.school)){
    const sc=p===s?s.school:p.school,ex=sc.final320;
    text=String(text||'')+' '+student320T.subjects+': '+subjLine320(p)+'.'+(ex?' '+fill320(student320T.examRowValue,{E:examRow320(ex.cc)[0],X:ex.score})+'.':'');
    if(id!=='self'&&Array.isArray(opts)){
     const why=kidHelpWhy320(p),H=student320Cfg.help;
     opts=[...opts,{label:student320T.helpKid,hint:why||fill320(student320T.helpKidHint,{M:H.months,H:H.hours}),disabled:!!why,why,fn:()=>kidHelp320(id)}];
    }
   }
  }catch(e){console.error(e);}
  return sh.call(this,title,text,opts,...r);
 };
 try{return B320.schoolMenu.call(this,id,...a);}finally{show=sh;}
};
if(B320.actionCatalog24)actionCatalog24=function(...a){
 const list=B320.actionCatalog24.apply(this,a);
 try{
  const school=heroSchool320(),st=study320();
  list.push({id:'student320',group:'Учёба',label:student320T.search,keywords:student320T.searchWords,
   fn:()=>school?schoolHub320():st&&B320.studentActivitiesMenu252?studentActivitiesMenu252():null,
   reason:school||st?'':'Нужны школа или учёба по программе'});
 }catch(e){}
 return list;
};
