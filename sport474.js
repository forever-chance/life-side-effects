'use strict';
// Сборка 474 «Спорт и школы по районам» (числа и тексты — sport474-data.js, окно очереди — sport474-win.js).
//
// 1. Спорт как путь в профессию. Ребёнок в спортивной секции 19/67 (у героя — s.clubs19, у ребёнка героя — child55.clubs)
//    с талантом (h2752 по человеку) и посещениями — раз за детство приглашение в спортшколу (окно 'sport474'): герою-
//    ребёнку — «Попроситься в спортшколу · родители согласятся — N%» (chanceOpt436, число = исход), герою-родителю —
//    «Отдать в спортшколу · N/мес.». Спортшкола — s.sport474.me (герой) и s.sport474.k[id] (ребёнок героя):
//    {st school/hold/pro/done/no, t0, until, rank, comp, tr, paid, sp — вид спорта}. Взнос — c().cost × fee в месяц:
//    у героя-ребёнка платят родители (payExpense23 после взносов секций, clubCharges19; прогноз их денег — тем же
//    списком секций clubList411 411), у ребёнка героя — вы (строка «Секции детей» kidClubs27514, monthlyBudget и
//    списание после секций childClubMonth55): прогноз = факт. Не хватило — спортшкола на паузе (как секция 411).
//    Часы героя-ребёнка — schedule23 и строка недели 276 «Спортшкола»; оценки за четверть ниже (gradeTerm).
//    Уровень растёт каждый месяц (талант, навык секции), соревнования раз в полгода — запись. В 17 — просмотр в клубе
//    («Пойти на просмотр · возьмут N%»), взяли — в 18 предложение работы «Профессиональный спортсмен» (новая
//    профессия в конце professions16; вакансий у неё нет — генерация вакансий, набор работодателей 271, люди мира её
//    не видят) с зарплатой по лиге: отклик в «Ожидают ответа», выход на работу — прежними startJob16 и gate276.
//    Травмы и конец карьеры — 315 (группа 'sport' уже ждала профессию 'athlete'), тренер — там же. «Известность»
//    443 — вклад по лиге, после карьеры сходит.
// 2. Школы по районам (288.1). У района 288 — 1–3 школы по буквам его поля schools (g гимназия, s сильная, o обычная,
//    p частная, i международная), у городка и деревни — одна; рейтинг 1–5 по зерну района (`schools474`, только
//    чтение). Государственная школа героя-ребёнка и ребёнка героя — по району дома: `s.school.d474` / `p.school.d474`
//    {a — район, i, n — название, r — рейтинг}; переехали в другой район — новая школа и запись. Старое сохранение —
//    школа, что была при открытии, без рейтинга ({old:1}) до переезда. Рейтинг — оценки за четверть подтягиваются к
//    mid + step·(r − 3) (не сдвиг каждую четверть), поступление (admGrade320) ±(r − 3)·adm. «Где хорошая школа» — фильтр «Район» в объявлениях 275.25, строка
//    школы на карточке объявления, мысль 277.1 «переехать ради школы».
// s пишут только ход месяца и кнопки окна; отрисовка не пишет, Math.random игры не тратится (h2752), верхних
// let/var нет. Продолжение 274 снимает s.sport474. Под navigator.webdriver всё — только с window.__sport474On.
const B474={};
for(const k of ['autonomousMonth','makeVacancies16','orgRoster271','replaceVacancy23','internalVacancies18','company18',
 'adultJobEligible55','npcEligible27','clubList411','clubCharges19','kidClubs27514','childClubMonth55','schedule23',
 'week276','gradeTerm','admGrade320','fame443','areaIn288','areaOptions288','offerHint27525','candidateList2771',
 'still2771','acts2771','schoolMenu','actionCatalog24','transformLife274','start'])
 if(typeof window[k]==='function')B474[k]=window[k];
const C474=cfg474,X474=T474;

function on474(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__sport474On;}catch(e){return true;}}
function live474(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on474();}
function t474(){return s?.clock?.ticks??0;}
function h474(k){return typeof h2752==='function'?h2752('474|'+k):.5;}
function fin474(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl474(v,a,b){return Math.max(a,Math.min(b,v));}
function r2_474(v){return Math.round(v*100)/100;}
function given474(p){try{if(typeof given27536==='function')return given27536(p);}catch(e){}return String(p?.name||'').split(' ')[0];}
function money474(v){return typeof money==='function'?money(v):String(Math.round(v));}
function yrs474(n){return typeof years==='function'?years(n):n+' лет';}
function fill474(t,o={},g=null){
 const f=s?.gender==='f';
 return String(t||'')
  .replace(/\[([^\]|]*)\|([^\]]*)\]/g,(m,a,b)=>f?b:a)
  .replace(/<([^>|]*)\|([^>]*)>/g,(m,a,b)=>g==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>o[k]!=null?String(o[k]):m);
}
function pick474(list,key){return Array.isArray(list)?list[Math.floor(h474('pick|'+key)*list.length)%list.length]:list;}
function cost474(){try{return fin474(c().cost);}catch(e){return 0;}}
function fee474(){return Math.round(cost474()*C474.fee*100)/100;}
function z474(){return s?.sport474||null;}
function rec474(title,text,tag='Спорт',src='sport474'){
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}

// ---------- 0. Профессия «Профессиональный спортсмен» ----------
// Работодатели 271 — как у тренера секции 368 (школы и додзё).
const sport474Org={athlete:['Додзё|тхэквондо|ушу|бокса|силата','Школ|Колледж|Лицей|Учебн']};
const new474=new Set(typeof sport474Profs!=='undefined'?sport474Profs.map(r=>r[0]):[]);
if(typeof professions16!=='undefined'&&typeof profession16==='function'&&typeof sport474Profs!=='undefined'){
 for(const [id,title,field,required,salary,competition,remote,minSkill,language] of sport474Profs)
  if(!profession16(id))professions16.push({id,title,field,required,salary,competition,remote,license:false,minSkill,language,growth:1.6,experience45:0});
 if(typeof ladder27524==='object')for(const [id,l] of Object.entries(sport474Ladder))if(!ladder27524[id])ladder27524[id]=l;
 if(typeof maxRank27524==='object')for(const [id,n] of Object.entries(sport474MaxRank))if(maxRank27524[id]==null)maxRank27524[id]=n;
 if(typeof orgProfFit271==='object')for(const [id,f] of Object.entries(sport474Org)){if(!orgProfFit271[id])orgProfFit271[id]=f;if(typeof orgPrefsCache271!=='undefined')orgPrefsCache271.delete(id);}
}
function athlete474(){return s?.job?.professionId==='athlete';}
// Генерация вакансий, набор работодателей, отделы компании — без новой профессии (у неё нет вакансий; как до 474).
// Пока герой сам спортсмен — профессия нужна (profession16 нынешней работы): тогда её вакансии убираются после.
function without474(fn,always){
 const P=typeof professions16!=='undefined'?professions16:null;
 if(!P||(!always&&athlete474()))return fn();
 const at=[];for(let i=P.length-1;i>=0;i--)if(P[i]&&new474.has(P[i].id))at.push([i,P.splice(i,1)[0]]);
 if(!at.length)return fn();
 try{return fn();}finally{for(let j=at.length-1;j>=0;j--)P.splice(at[j][0],0,at[j][1]);}
}
// Набор работодателей 271 — список без неё (как пачки 346–441: их обёртки ждут свой хвост в конце списка); остальные —
// список той же длины, но её направление на время вызова «ничьё» (выборки по направлению её не видят, порядок прежний).
function hidden474(fn){
 const P=typeof professions16!=='undefined'?professions16:null;
 if(!P||athlete474())return fn();
 const keep=[];for(const p of P)if(p&&new474.has(p.id)){keep.push([p,p.field]);p.field='none474';}
 try{return fn();}finally{for(const [p,f] of keep)p.field=f;}
}
// 474 по проверке: набор работодателей — без неё всегда (и пока герой спортсмен): иначе хвосты пачек 346–441 не в конце
// списка, их обёртки свой хвост не снимают, и набор города, посчитанный за карьеру спортсмена, другой.
if(B474.orgRoster271)orgRoster271=function(...a){return without474(()=>B474.orgRoster271.apply(this,a),true);};
for(const k of ['replaceVacancy23','internalVacancies18','company18'])
 if(B474[k])window[k]=function(...a){return hidden474(()=>B474[k].apply(this,a));};
if(B474.makeVacancies16)makeVacancies16=function(...a){
 const out=hidden474(()=>B474.makeVacancies16.apply(this,a));
 try{const x=s&&s.path16?path16():null;if(x&&Array.isArray(x.vacancies)&&x.vacancies.some(v=>v&&new474.has(v.profession)))x.vacancies=x.vacancies.filter(v=>!v||!new474.has(v.profession));}catch(e){console.error(e);}
 return out;
};
// Каталог профессий 180 (и «Как стать» 321 из него) и «Куда можно с вашим опытом» 318: вакансий у неё нет — туда
// ведёт только спортшкола; в списках её нет (пока вы сами не спортсмен).
if(typeof professionMatches180==='function'){const b=professionMatches180;professionMatches180=function(p,query,vacancy,...r){if(p&&new474.has(p.id)&&!vacancy&&!athlete474())return false;return b.call(this,p,query,vacancy,...r);};}
if(typeof where318==='function'){const b=where318;where318=function(...a){return without474(()=>b.apply(this,a));};}
if(B474.adultJobEligible55)adultJobEligible55=function(p,j,...r){if(j&&new474.has(j.id))return false;return B474.adultJobEligible55.call(this,p,j,...r);};
if(B474.npcEligible27)npcEligible27=function(p,j,...r){if(j&&new474.has(j.id))return false;return B474.npcEligible27.call(this,p,j,...r);};

// ---------- 1. Спортшкола ----------
function sportClubs474(list){
 return (list||[]).filter(m=>m&&m.status==='active'&&typeof clubsCatalog19==='object'&&clubsCatalog19[m.type]?.hobby==='sport');
}
function spName474(type){const n=String(typeof clubsCatalog19==='object'&&clubsCatalog19[type]?.name||X474.sport);return n.split(' · ')[0];}
function heroClub474(){return sportClubs474(s.clubs19?.memberships)[0]||null;}
function heroSessions474(){return sportClubs474(s.clubs19?.memberships).reduce((n,m)=>n+fin474(m.sessions),0);}
function heroSkill474(){return fin474(s.hobbies?.sport?.skill);}
function own474(p){try{return !!p&&p.alive&&p.id!=='player'&&typeof ownChild53==='function'&&ownChild53(p);}catch(e){return false;}}
// Ребёнок живёт с вами: свой ребёнок до 18 в вашем городе, не у второго родителя, не у бабушки.
function home474(p){
 if(!own474(p)||fin474(p.age)>=18)return false;
 try{if(typeof childLocal55==='function'&&!childLocal55(p))return false;}catch(e){return false;}
 try{if(typeof with27581==='function'&&with27581(p))return false;}catch(e){}
 try{if(typeof awayLong289==='function'&&awayLong289(p))return false;}catch(e){}
 return p.custody145?.status!=='serving';
}
function kids474(){return (s.people||[]).filter(home474);}
function kidClub474(p){return sportClubs474(p?.child55?.clubs)[0]||null;}
function kidSessions474(p){return sportClubs474(p?.child55?.clubs).reduce((n,m)=>n+fin474(m.sessions),0);}
function talent474(id){return h474('tal|'+id);}
function rankWord474(r){const W=X474.menu.rank;return W[r<35?0:r<65?1:r<85?2:3];}
function heroHomeParents474(){try{return typeof homeParents298==='function'?homeParents298():[];}catch(e){return [];}}
// Согласие родителей героя-ребёнка: близость, тип родителя 289, бедность 298.
function consent474(){
 const K=C474.consent,P=heroHomeParents474()[0];
 let p=K.base+(fin474(P?.inner?.affection,50)-50)*K.aff;
 let ty='calm';try{if(P&&typeof parentType289==='function')ty=parentType289(P)||'calm';}catch(e){}
 if(ty==='strict')p+=K.strict;if(ty==='calm')p+=K.easy;
 let pv=0;try{pv=typeof pov298==='function'?fin474(pov298()?.step):0;}catch(e){pv=0;}
 if(pv>=2)p+=K.poor;
 return r2_474(cl474(p,K.lo,K.hi));
}
function freq474(){try{return typeof freq277==='function'?fin474(freq277('sport474'),1):1;}catch(e){return 1;}}
function trialP474(rank){const K=C474.trial;return r2_474(cl474(K.base+fin474(rank)*K.k,K.lo,K.hi));}
function league474(rank,key){const L=C474.lg,r=fin474(rank)+(h474('lg|'+key)-.5)*2*L.noise;return r>=L.cut[1]?2:r>=L.cut[0]?1:0;}
function waits474(){return (s?.pending||[]).some(q=>q?.type==='sport474')||(s?.director277?.g?.held||[]).some(h=>h?.q?.type==='sport474');}
function push474(q){const z=z474();if(!z||waits474())return false;s.pending.push(q);z.last=t474();return true;}
function school474(st,t){return st&&st.st==='school'&&t>fin474(st.t0)&&t<=fin474(st.until,1e9);}
function startSchool474(st,age,t,sp){Object.assign(st,{st:'school',t0:t,until:t+Math.max(1,(18-fin474(age))*12),rank:fin474(st.rank,10),comp:t,sp});}

// Деньги героя-ребёнка: платят родители после взносов секций (тот же порядок в прогнозе их денег 411).
function heroDue474(t){
 if(!on474()||!s||!(fin474(s.age)<18))return false;
 const me=z474()?.me;return school474(me,t)&&me.paid!==t;
}
if(B474.clubList411)clubList411=function(t,...a){
 const L=B474.clubList411.call(this,t,...a);
 try{
  let off=false;try{off=typeof Z411!=='undefined'&&!!Z411.fc?.cp?.sport474;}catch(e){}
  if(Array.isArray(L)&&!off&&heroDue474(t))L.push({id:'sport474',v:fee474()});
 }catch(e){console.error(e);}
 return L;
};
if(B474.clubCharges19)clubCharges19=function(...a){
 const out=B474.clubCharges19.apply(this,a);
 try{
  const t=t474(),me=z474()?.me;
  if(heroDue474(t)){
   const v=fee474();
   if(typeof payExpense23==='function'&&payExpense23(v,X474.lineHero,'sport474:'+t))me.paid=t;
   else{me.st='hold';rec474(X474.end.hold,X474.end.holdText);}
  }
 }catch(e){console.error(e);}
 return out;
};
// Деньги ребёнка героя: строка «Секции детей» и списание после взносов секций.
function kidDue474(id,t){
 if(!on474())return false;
 const k=z474()?.k?.[id];if(!school474(k,t)||k.paid===t)return false;
 const p=typeof living==='function'?living(id):null;
 if(!p||!own474(p)||!(fin474(p.age)<18))return false;
 try{if(typeof childLocal55==='function'&&!childLocal55(p))return false;}catch(e){return false;}
 return true;
}
if(B474.kidClubs27514)kidClubs27514=function(...a){
 let n=B474.kidClubs27514.apply(this,a);
 try{const K=z474()?.k;if(K&&on474()){const t=t474();for(const id of Object.keys(K))if(kidDue474(id,t))n=fin474(n)+fee474();}}catch(e){console.error(e);}
 return n;
};
if(B474.childClubMonth55)childClubMonth55=function(...a){
 const out=B474.childClubMonth55.apply(this,a);
 try{
  const K=z474()?.k;if(K&&on474()){const t=t474();
   for(const [id,k] of Object.entries(K)){
    if(!kidDue474(id,t))continue;
    const p=living(id),v=fee474();
    if(typeof payExpense23==='function'&&payExpense23(v,fill474(X474.line,{N:given474(p)}),'sport474:'+id+':'+t)){k.paid=t;s.clock.spent=fin474(s.clock.spent)+v;if(Number.isFinite(s.clock.receiptFinance))s.clock.receiptFinance-=v;}
    else{k.st='hold';rec474(fill474(X474.end.holdKid,{N:given474(p)}),fill474(X474.end.holdKidText,{N:given474(p)}),'Дети');}
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Часы героя-ребёнка: неделя 276 («Спортшкола» вместо части «Прочего»).
function heroHours474(){const me=z474()?.me;return on474()&&s&&fin474(s.age)<18&&me&&me.st==='school'?C474.hours:0;}
if(B474.schedule23)schedule23=function(...a){
 const q=B474.schedule23.apply(this,a);
 try{const h=q?heroHours474():0;if(h>0){q.sport474=h;if(Number.isFinite(q.total))q.total+=h;}}catch(e){console.error(e);}
 return q;
};
if(B474.week276)week276=function(...a){
 const w=B474.week276.apply(this,a);
 try{
  const h=heroHours474();
  if(w&&Array.isArray(w.lines)&&h>0&&!w.lines.some(l=>l.key==='sport474')){
   const i=w.lines.findIndex(l=>l.key==='other');
   if(i>=0){const rest=fin474(w.lines[i].hours)-h;if(Math.abs(rest)<.05)w.lines.splice(i,1);else w.lines[i].hours=rest;}
   const j=w.lines.findIndex(l=>l.kind==='commitment'&&l.key!=='work'&&l.key!=='study');
   w.lines.splice(j<0?w.lines.length:j,0,{key:'sport474',label:X474.week,hours:h,kind:'commitment',lighten:'',area:'plans'});
  }
 }catch(e){console.error(e);}
 return w;
};

// ---------- 2. Школы по районам ----------
function area474(id){try{return typeof area288==='function'?area288(id):null;}catch(e){return null;}}
// Школы района или места: [{k — буква, n — название, r — рейтинг, pub — государственная}]; только чтение.
function schools474(id){
 const a=area474(id);if(!a)return [];
 const S=C474.school,N=X474.school.name,num=X474.school.numCc.includes(a.cc),D=a.name;
 const rate=(rg,key)=>rg[0]+Math.floor(h474('sr|'+id+'|'+key)*(rg[1]-rg[0]+1))%(rg[1]-rg[0]+1);
 const no=key=>1+Math.floor(h474('sn|'+id+'|'+key)*190);
 if(a.kind!=='district'){
  const vil=a.kind==='village';
  return [{k:'o',n:fill474(vil?N.village:N.town,{D}),r:rate(vil?S.village:S.town,0),pub:true}];
 }
 const letters=String(a.schools||'o').split('').filter(ch=>S.r[ch]).slice(0,3);
 if(!letters.length)letters.push('o');
 let oN=0,gN=0;
 return letters.map((ch,i)=>{
  const r=rate(S.r[ch],i);
  let n;
  if(ch==='p')n=fill474(N.priv,{D});
  else if(ch==='i')n=fill474(N.intl,{D});
  else if(num)n=fill474(ch==='g'?N.gym:ch==='s'?N.strong:N.num,{X:no(i)});
  else n=fill474(ch==='g'||ch==='s'?(gN++?N.genGym2:N.genGym):(oN++?N.gen2:N.gen),{D});
  return {k:ch,n,r,pub:ch!=='p'&&ch!=='i'};
 });
}
function bestPub474(id){return schools474(id).filter(x=>x.pub).reduce((m,x)=>Math.max(m,x.r),0);}
function homeAreaId474(){try{const a=typeof homeArea288==='function'?homeArea288():null;return a?.id||null;}catch(e){return null;}}
function pickSchool474(id,who){const L=schools474(id).filter(x=>x.pub);if(!L.length)return null;const i=Math.floor(h474('pk|'+who+'|'+id)*L.length)%L.length;return {a:id,i,n:L[i].n,r:L[i].r};}
function rated474(sc){const d=sc?.d474;return pubSchool474(sc)&&d&&!d.old&&Number.isFinite(d.r)?d:null;}
function pubSchool474(sc){return !!sc&&typeof sc==='object'&&(!sc.type||sc.type==='public')&&!sc.left452;}
function schoolQ474(d){return fill474(X474.school.words[d.r]||'',{})+' ('+fill474(X474.school.rate,{R:d.r})+')';}
// Ход месяца: школа по району дома; первый месяц — у старого сохранения школа как была.
function schoolsMonth474(first){
 const id=homeAreaId474();if(!id)return;
 const fresh=!!z474()?.fresh;
 const one=(sc,who,p)=>{
  if(!pubSchool474(sc))return;
  const d=sc.d474;
  if(!d){
   if(first&&!fresh){sc.d474={old:1,a:id};return;}
   const n=pickSchool474(id,who);if(n)sc.d474=n;return;
  }
  if(d.a===id)return;
  const n=pickSchool474(id,who);if(!n)return;
  sc.d474=n;
  if(p)rec474(fill474(X474.school.recKid,{N:given474(p)}),fill474(X474.school.recKidText,{N:given474(p),S:n.n,Q:schoolQ474(n)}),'Дети','school474');
  else rec474(fill474(X474.school.rec,{S:n.n}),fill474(X474.school.recText,{S:n.n,Q:schoolQ474(n)}),'Образование','school474');
 };
 if(s.school&&fin474(s.age)>=6&&fin474(s.age)<18)one(s.school,'player',null);
 for(const p of kids474())if(p.school&&fin474(p.age)>=6)one(p.school,p.id,p);
}
// Оценки за четверть: рейтинг школы и спортшкола.
if(B474.gradeTerm)gradeTerm=function(a,personId,kind,...r){
 const out=B474.gradeTerm.call(this,a,personId,kind,...r);
 try{
  if(on474()&&kind==='school'&&a&&Number.isFinite(a.grades)&&s){
   // 474 по проверке: рейтинг — уровнем, а не сдвигом каждую четверть (сдвиг копился всю школу): оценка подтягивается
   // к цели школы долей pull разницы; спортшкола — −0,3 за четверть, но не ниже gradeFloor из-за неё.
   const S=C474.school,R=rated474(a);
   if(R){const tgt=S.mid+S.step*(R.r-3);a.grades=cl474(a.grades+S.pull*(tgt-a.grades),0,100);}
   const z=z474(),st=personId==='self'?z?.me:z?.k?.[personId];
   if(st&&st.st==='school'&&a.grades>C474.gradeFloor)a.grades=Math.max(C474.gradeFloor,a.grades+C474.grade);
  }
 }catch(e){console.error(e);}
 return out;
};
// Поступление: рейтинг школы — небольшая прибавка к оценке (первая ступень, пока вам меньше двадцати).
if(B474.admGrade320)admGrade320=function(p,...r){
 const v=B474.admGrade320.call(this,p,...r);
 try{
  if(!on474()||!s?.school||!(fin474(s.age)<20)||['master','phd'].includes(p?.level))return v;
  const R=rated474(s.school);if(!R)return v;
  const b=(R.r-3)*C474.school.adm;if(!b)return v;
  if(v)return {...v,g:cl474(fin474(v.g)+b,0,100),school474:b};
  return {g:cl474(fin474(s.school.grades)+b,0,100),school474:b};
 }catch(e){console.error(e);return v;}
};
// Объявления 275.25: «Где хорошая школа» и строка школы на карточке.
function schoolKids474(){
 if(!on474()||!s)return false;
 const A=C474.school.kidAge;
 return (s.people||[]).some(p=>own474(p)&&fin474(p.age)>=A[0]&&fin474(p.age)<=A[1]);
}
if(typeof areaGroups288==='object'&&areaGroups288&&!areaGroups288.school474)areaGroups288.school474=X474.school.area;
if(B474.areaIn288)areaIn288=function(area,want,...r){
 if(want==='school474')return bestPub474(area)>=C474.school.good;
 return B474.areaIn288.call(this,area,want,...r);
};
if(B474.areaOptions288)areaOptions288=function(city,...r){
 const out=B474.areaOptions288.call(this,city,...r);
 try{if(Array.isArray(out)&&schoolKids474()&&!out.some(o=>o[0]==='school474')){const i=out.findIndex(o=>o[0]==='city288');out.splice(i<0?1:i+1,0,['school474',X474.school.area]);}}catch(e){console.error(e);}
 return out;
};
if(B474.offerHint27525)offerHint27525=function(q,...r){
 let h=B474.offerHint27525.call(this,q,...r);
 try{
  if(typeof h==='string'&&q?.area&&schoolKids474()){
   const L=schools474(q.area).filter(x=>x.pub).sort((a,b)=>b.r-a.r);
   if(L.length){const x=L[0];h+='\n'+fill474(X474.school.hint,{S:x.n,W:X474.school.words[x.r]});}
  }
 }catch(e){console.error(e);}
 return h;
};
// Окно «Школа»: строка о школе района (только DOM).
if(B474.schoolMenu)schoolMenu=function(id='self',...r){
 const out=B474.schoolMenu.call(this,id,...r);
 try{
  if(on474()){
   const p=id==='self'?s:living(id),R=rated474(p?.school),d=$('#modal');
   if(R&&d&&d.open&&!d.querySelector('.school474')){
    const line=fill474(X474.school.line,{S:R.n,W:X474.school.words[R.r],R:R.r});
    d.querySelector('h2')?.insertAdjacentHTML('afterend','<p class="school474">'+esc(line)+'</p>');
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Мысль 277.1: ребёнок в слабой школе, а в городе есть сильнее.
function schoolThought474(){
 if(!live474()||fin474(s.age)<18)return null;
 const A=C474.school.kidAge;
 const p=kids474().find(k=>fin474(k.age)>=Math.max(6,A[0])&&fin474(k.age)<=A[1]&&rated474(k.school)&&rated474(k.school).r<=C474.school.bad);
 if(!p)return null;
 const city=s.housing?.city||(typeof residenceCity==='function'?residenceCity():'');
 let better=false;try{better=typeof cityAreas288==='function'&&cityAreas288(city).some(a=>bestPub474(a.id)>=C474.school.good);}catch(e){}
 return better?p:null;
}
if(B474.candidateList2771)candidateList2771=function(...a){
 const out=B474.candidateList2771.apply(this,a);
 try{
  const p=Array.isArray(out)?schoolThought474():null;
  if(p){const y=Math.floor(t474()/C474.school.thinkGap);out.push({src:'sport474',key:'sport474:school:'+p.id+':'+y,w:.5,make:()=>({sub:'school',text:pick474(X474.school.think,'th|'+t474())})});}
 }catch(e){console.error(e);}
 return out;
};
if(B474.still2771)still2771=function(cur,...a){
 if(cur?.src!=='sport474')return B474.still2771.call(this,cur,...a);
 try{return !!schoolThought474();}catch(e){return false;}
};
if(B474.acts2771)acts2771=function(cur,...a){
 if(cur?.src!=='sport474')return B474.acts2771.call(this,cur,...a);
 return [{label:X474.school.thinkBtn,fn:()=>openSchoolHomes474()}];
};
function openSchoolHomes474(){
 try{
  if(typeof housingSearch41!=='function')return;
  housingSearch41('rent');
  if(typeof view27525!=='undefined'&&view27525&&typeof housingFilter27525==='function')housingFilter27525('area','school474');
 }catch(e){console.error(e);}
}
window.openSchoolHomes474=openSchoolHomes474;

// ---------- 3. Ход месяца ----------
function grow474(st,tal,skill){
 const R=C474.rank,r=fin474(st.rank);st.rank=r2_474(cl474(r+(R.base*(.4+tal)+fin474(skill)*R.skill)*(1-r/R.cap),0,R.cap));
}
function compText474(st,key){
 const C=C474.comp,r=fin474(st.rank),lv=r<C.lv[0]?0:r<C.lv[1]?1:2;
 const top=h474('cp|'+key)*100<r?Math.floor(h474('cq|'+key)*3):3+Math.floor(h474('cq|'+key)*2);
 return {L:X474.comp.lv[lv],P:X474.comp.place[top],big:lv>=1&&top<3,win:top<3};
}
function heroMonth474(t){
 const z=z474();z.me??=null;
 const me=z.me,age=fin474(s.age);
 if(!me){
  if(age<C474.inv.age[0]||age>C474.inv.age[1]||!heroHomeParents474().length)return;
  const m=heroClub474();if(!m||heroSessions474()<C474.inv.sessions||talent474('player')<C474.inv.tal)return;
  if(t-fin474(z.last,-99)<C474.inv.gap||h474('inv|'+t)>=C474.inv.p*freq474())return;
  push474({type:'sport474',k:'inv',sp:m.type,t});
  return;
 }
 if(me.st==='school'){
  if(age>=18){
   me.st=me.tr?.ok?'pro':'done';
   if(me.st==='done')rec474(X474.end.hero,X474.end.heroText);
  }else{
   if(!s.illness)grow474(me,talent474('player'),heroSkill474());
   if(t-fin474(me.comp)>=C474.comp.gap){
    me.comp=t;const R=compText474(me,'h|'+t);
    rec474(X474.comp.title+' · '+R.L[0].toUpperCase()+R.L.slice(1),fill474(X474.comp.hero,{P:R.P,L:R.L,X:pick474(X474.comp.x[R.win?0:1],'x|'+t)}));
   }
   if(age>=C474.trial.age&&!me.tr)push474({type:'sport474',k:'trial',t});
  }
 }
 if(me.st==='pro'&&age>=18&&!me.off)offer474(me,t);
 // 474 по проверке: состояние закрывается — контракт подписан («играет за клуб»), предложение ушло — «позади»;
 // пауза без взноса в 18 — тоже позади (вернуться взрослому некуда).
 if(me.st==='pro'&&me.off!=null){
  const a=(typeof path16==='function'?path16().jobApplications||[]:[]).find(x=>x&&x.id==='sport474-'+me.off);
  if(athlete474())me.st='job';
  else if(!a||a.status!=='offered'||t>fin474(a.expires,1e9))me.st='done';
 }
 if(me.st==='hold'&&age>=18)me.st='done';
 if(me.job&&!athlete474()&&!me.exT)me.exT=t;
 if(athlete474()){me.job=1;me.exT=null;}
}
function offer474(me,t){
 const P=typeof profession16==='function'?profession16('athlete'):null;if(!P||typeof path16!=='function')return;
 const cc=s.country,city=typeof residenceCity==='function'?residenceCity():'';
 const lg=league474(me.rank,'player');me.lg=lg;me.off=t;
 let w=0;try{w=typeof wage27524==='function'?fin474(wage27524(cc,city)):fin474(countries[cc]?.wage);}catch(e){w=0;}
 const salary=Math.max(1,Math.round(w*C474.lg.pay[lg]));
 const v={id:'vac-sport474-'+t,profession:'athlete',title:P.title,employer:fill474(X474.pro.club,{C:city}),country:cc,city,area:s.housing?.area,
  format:'near',language:(typeof country16!=='undefined'&&country16[cc]||[])[0],allowedCountries:[cc],salary,salaryFull28:salary,fraction28:1,
  hours28:C474.hoursPro,fullHours28:C474.hoursPro,source:X474.pro.source,contract45:'permanent',experience45:0,sport474:lg};
 path16().jobApplications.push({id:'sport474-'+t,vacancy:v,status:'offered',expires:t+C474.offer,sport474:1});
 let D='';try{D=typeof untilMonth273==='function'?untilMonth273(t+C474.offer-1):'';}catch(e){D='';}
 rec474(X474.pro.recTitle,fill474(X474.pro.recText,{L:X474.pro.lg[lg],M:money474(salary),D:D||X474.pro.soon}),'Работа');
}
function kidMonth474(p,t){
 const z=z474();z.k??={};
 const k=z.k[p.id],age=fin474(p.age);
 if(!k){
  if(age<C474.inv.age[0]||age>C474.inv.age[1])return;
  const m=kidClub474(p);if(!m||kidSessions474(p)<C474.inv.sessions||talent474(p.id)<C474.inv.tal)return;
  if(t-fin474(z.last,-99)<C474.inv.gap||h474('invk|'+p.id+'|'+t)>=C474.inv.p*freq474())return;
  push474({type:'sport474',k:'invk',n:p.id,sp:m.type,t});
  return;
 }
 if(k.st!=='school')return;
 const N=given474(p);
 if(age>=18){k.st=k.tr?.ok?'pro':'done';return;}
 grow474(k,talent474(p.id),fin474(p.childSkills55?.sport));
 if(t-fin474(k.comp)>=C474.comp.gap){
  k.comp=t;const R=compText474(k,p.id+'|'+t);
  if(R.big)rec474(X474.comp.title+' · '+N,fill474(X474.comp.kid,{N,P:R.P,L:R.L}),'Дети');
 }
 if(age>=C474.trial.age&&!k.tr){
  const ok=h474('trk|'+p.id)<trialP474(k.rank);
  k.tr={t,ok,p:trialP474(k.rank)};
  if(ok){k.lg=league474(k.rank,p.id);rec474(fill474(X474.trial.kidYes,{N}),fill474(X474.trial.kidYesText,{N}),'Дети');}
  else rec474(fill474(X474.trial.kidNo,{N}),fill474(X474.trial.kidNoText,{N},p.gender),'Дети');
 }
}
function month474(){
 if(!live474())return;
 const t=t474();
 let first=false;
 if(!s.sport474||!Number.isFinite(s.sport474.t0)){s.sport474={...(s.sport474||{}),v:474,t0:t,me:s.sport474?.me||null,k:s.sport474?.k||{},last:-99};first=true;}
 schoolsMonth474(first);
 if(first&&!s.sport474.fresh)return;
 heroMonth474(t);
 for(const p of kids474())kidMonth474(p,t);
 // 474 по проверке: выросшие дети (18+) из kids474 выпадают — их состояние закрывается здесь.
 for(const [id,k] of Object.entries(s.sport474.k||{})){
  if(!k||(k.st!=='school'&&k.st!=='hold'))continue;
  const p=typeof living==='function'?living(id):null;
  if(!p)k.st='done';else if(fin474(p.age)>=18)k.st=k.st==='school'&&k.tr?.ok?'pro':'done';
 }
}
if(B474.autonomousMonth)autonomousMonth=function(...a){
 const out=B474.autonomousMonth.apply(this,a);
 try{month474();}catch(e){window.__err474=String(e&&e.stack||e);console.error(e);}
 return out;
};
if(B474.start)start=function(...a){
 const out=B474.start.apply(this,a);
 try{if(on474()&&s&&!s.sport474)s.sport474={v:474,fresh:1};}catch(e){console.error(e);}
 return out;
};
if(B474.transformLife274)transformLife274=function(F,O,...r){
 const out=B474.transformLife274.call(this,F,O,...r);
 try{if(F)delete F.sport474;}catch(e){}
 return out;
};

// ---------- 4. Окна ----------
function skip474(q){
 if(s.pending[0]===q)s.pending.shift();
 save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 render();
}
function wrap474(q,fn){return (...a)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...a);}catch(e){window.__err474=String(e&&e.stack||e);console.error(e);}};}
function show474(title,text,opts,area='Семья'){
 const vis=opts.filter(o=>o&&!o.hidden).map(o=>String(o.label).replace(/\s+/g,' ').trim());
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'sport474',area,build:()=>({rows:[],need:[],more:[],main:vis.slice(0,2),foot:vis.slice(2),text:false,sub:text,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,text,opts);
}
function chOpt474(label,key,p,fn,word){
 return typeof chanceOpt436==='function'?chanceOpt436(label,key,p,fn,{word}):{label,noTry351:true,fn:()=>fn(h474(key)<p)};
}
function invWin474(q){
 const z=z474();if(z.me||!heroClub474()||!heroHomeParents474().length||fin474(s.age)>=18)return skip474(q);
 const I=X474.inv,M=money474(fee474()),sp=q.sp;
 const yes=chOpt474(I.yes,'474|inv|'+q.t,consent474(),wrap474(q,ok=>{
  z.me={st:'no',t:t474()};
  if(ok){
   // 474 по проверке: 10 часов в неделю — новое обязательство, через «Неделя не сходится».
   const go=()=>{startSchool474(z.me,s.age,t474(),sp);rec474(I.recYes+' · '+spName474(sp),I.recYesText);};
   if(typeof gate276!=='function'||gate276({label:X474.week,hours:C474.hours,area:'plans',go}))go();
  }
  else rec474(I.recNo,I.recNoText);
 }),I.yesWord);
 const no={label:I.no,noTry351:true,fn:wrap474(q,()=>{z.me={st:'no',t:t474()};})};
 return show474(I.title,fill474(I.hero,{M}),[yes,no],'Детство');
}
function invKidWin474(q){
 const z=z474(),p=typeof living==='function'?living(q.n):null;
 if(!p||!home474(p)||z.k?.[p.id]||fin474(s.age)<18)return skip474(q);
 const I=X474.inv,M=money474(fee474()),N=given474(p);
 const yes={label:fill474(I.kidYes,{M}),hint:I.kidYesHint,noTry351:true,fn:wrap474(q,()=>{
  z.k??={};z.k[p.id]={st:'no',t:t474()};startSchool474(z.k[p.id],p.age,t474(),q.sp);
  rec474(fill474(I.recKid,{N}),fill474(I.recKidText,{N}),'Дети');
 })};
 const no={label:I.kidNo,noTry351:true,fn:wrap474(q,()=>{z.k??={};z.k[p.id]={st:'no',t:t474()};rec474(fill474(I.recKidNo,{N}),fill474(I.recKidNoText,{N},p.gender),'Дети');})};
 return show474(I.title+' · '+N,fill474(I.kid,{N,M},p.gender),[yes,no]);
}
function trialWin474(q){
 const me=z474()?.me;if(!me||me.st!=='school'||me.tr||fin474(s.age)>=18)return skip474(q);
 const T=X474.trial,p=trialP474(me.rank);
 const yes=chOpt474(T.yes,'474|trial|'+q.t,p,wrap474(q,ok=>{
  me.tr={t:t474(),ok,p};
  if(ok)rec474(T.recYes,T.recYesText);else rec474(T.recNo,T.recNoText);
 }),T.yesWord);
 const no={label:T.no,noTry351:true,fn:wrap474(q,()=>{me.tr={t:t474(),ok:false,skip:1};rec474(T.recSkip,T.recSkipText);})};
 return show474(T.title,fill474(T.text,{A:yrs474(fin474(s.age))}),[yes,no],'Работа');
}
function openWin474(q){
 try{
  if(!live474()||!z474())return skip474(q);
  if(q.k==='inv')return invWin474(q);
  if(q.k==='invk')return invKidWin474(q);
  if(q.k==='trial')return trialWin474(q);
 }catch(e){window.__err474=String(e&&e.stack||e);console.error(e);}
 return skip474(q);
}
window.openWin474=openWin474;

// Окно «Спортшкола» (из «Найти действие»): кто, уровень, взнос; уйти и вернуться.
function sportList474(){
 const z=z474(),out=[];if(!z)return out;
 const live=x=>x&&['school','hold','pro','job'].includes(x.st);
 if(live(z.me))out.push({id:'player',st:z.me,name:s.name});
 for(const [id,k] of Object.entries(z.k||{})){const p=typeof living==='function'?living(id):null;if(p&&live(k)&&fin474(p.age)<18)out.push({id,st:k,name:given474(p),p});}
 return out;
}
function sportMenu474(){
 const M=X474.menu,L=sportList474(),opts=[];
 const lines=L.map(x=>x.name+': '+(M.st[x.st.st]||'')+' · '+M.rowRank.toLowerCase()+' — '+rankWord474(fin474(x.st.rank))+(x.st.sp?' · '+spName474(x.st.sp):''));
 for(const x of L){
  const st=x.st;
  if(st.st==='school')opts.push({label:x.id==='player'?M.quit:fill474(M.quitKid,{N:x.name}),noTry351:true,fn:()=>{st.st='done';st.quit=t474();
   if(x.id==='player')rec474(X474.end.quit,X474.end.quitText);else rec474(fill474(X474.end.quitKid,{N:x.name}),fill474(X474.end.quitKidText,{N:x.name}),'Дети');save();render();}});
  if(st.st==='hold')opts.push({label:M.back+(x.id==='player'?'':' · '+x.name),noTry351:true,fn:()=>{st.st='school';save();render();}});
 }
 opts.push({label:'Закрыть',fn:()=>closeModal()});
 show(M.title,L.length?lines.join('\n')+'\n'+M.rowFee+': '+money474(fee474())+'/мес.':M.none,opts);
}
window.sportMenu474=sportMenu474;
if(B474.actionCatalog24)actionCatalog24=function(...a){
 const list=B474.actionCatalog24.apply(this,a);
 try{if(on474()&&s&&!s.dead&&Array.isArray(list)&&sportList474().length)list.push({id:'sport474',group:'Семья',label:X474.menu.find,keywords:'спорт спортшкола тренер соревнования',reason:'',fn:()=>sportMenu474()});}catch(e){console.error(e);}
 return list;
};

// ---------- 5. «Известность» 443: вклад спорта ----------
try{if(typeof T443==='object'&&T443.src&&!T443.src.sport)T443.src.sport=X474.fame;}catch(e){}
function fameSport474(t){
 const me=z474()?.me;if(!me||!Number.isFinite(me.lg))return 0;
 const F=C474.fame,v=fin474(F.lg[me.lg]);
 if(athlete474())return Math.min(F.max,v);
 if(me.exT!=null)return Math.max(0,v*(1-(t-fin474(me.exT))/F.fade));
 return 0;
}
if(B474.fame443)fame443=function(t,...a){
 const out=B474.fame443.call(this,t,...a);
 try{
  if(!on474()||!out||!s)return out;
  const tt=Number.isFinite(t)?t:t474(),v=fameSport474(tt);if(!(v>0))return out;
  // 474 по проверке: вклад прибавляется к мере (с «тенью» 444 — тем же множителем), а не пересчётом по частям —
  // иначе срез «Уйти в тень» стирался. Уровень — правилом 443 (big, world, «здесь не знают»).
  const C=cfg443;out.parts.sport=Math.round(v*10)/10;
  let k=1;try{if(out.shade&&typeof shadeK444==='function')k=fin474(shadeK444(tt),1);}catch(e){k=1;}
  out.score=Math.round(cl474(fin474(out.score)+v*k,0,100)*10)/10;
  const top=z474().me.lg>=2&&athlete474();
  if(top)out.big=true;
  // В стране клуба игрока высшей лиги знают (как айдола там, где группа).
  const here=top||!!(s.idol&&s.idol.stage==='artist'&&s.idol.cc===s.country);
  let lv=0;for(let i=0;i<C.lv.length;i++)if(out.score>=C.lv[i])lv=i+1;
  if(lv>=2&&!out.big)lv=1;if(lv===3&&!out.world)lv=2;
  if(lv>=2&&fin474(out.local)<C.local.min&&!here)lv=1;
  out.lv=lv;
  out.src=Object.entries(out.parts).filter(([k,x])=>k!=='adj'&&x>=2).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,x])=>({k,v:Math.round(x*10)/10,label:(T443.src||{})[k]||k}));
 }catch(e){console.error(e);}
 return out;
};
window.fameSport474=fameSport474;window.schools474=schools474;window.bestPub474=bestPub474;window.consent474=consent474;window.trialP474=trialP474;
// 541: три названия проектов у спортсмена — приглашение коллеги и «Дополнительный проект» без заглушки.
try{if(typeof circleProjects541==='object'&&typeof projectCatalog32==='object')for(const [id,list] of Object.entries(circleProjects541)){if(!projectCatalog32[id])projectCatalog32[id]=list.map(x=>x[0]).join('|');if(typeof projDone27522==='object')for(const [title,done] of list)if(!(title in projDone27522))projDone27522[title]=done;}}catch(e){console.error(e);}
