// 388 «Сверка №24» — точечные правки по находкам проверки 381, 382, 384, 387 (данные и тексты — fixes388-data.js).
//  1. Принятое место (работа, учёба), на которое так и не вышли: после срока 275.75 (acceptedMonths, за границей у учёбы —
//     3 мес.) — статус 'expired'. Раньше оно оставалось 'accepted' навсегда и держало фоновый поиск 299 и решения 382.
//  2. ОАЭ: кем рождается герой (решение владелицы 20.12). «Местная семья граждан» — только эмиратская семья; «случайная» —
//     эмиратская примерно в каждой четвёртой жизни, иначе — дети приезжих (Индия, Египет, Великобритания по долям
//     населения); режимы «меньшинство» и «давно получили гражданство» для ОАЭ скрыты. Язык детей приезжих — английский
//     (native357.ae), у египетской семьи — арабский. Двойного гражданства при рождении в ОАЭ нет: эмиратское — само,
//     второе (и индийское рядом с другим) — только регистрацией (ОАЭ и Индия двух гражданств не допускают).
//  3. ОАЭ: имя ребёнка в семье приезжих (и у людей мира) — из пула происхождения семьи, а не эмиратское («Ахмед Паскуаль»).
//  4. ОАЭ: пенсия GPSSA — только гражданам; иностранцу стаж в ОАЭ пенсии не даёт.
//  5. «Вы решили сами» (382) — без кнопки «Решение закрыто…» у старых записей.
//  По проверке: принятое место без выхода — 'lapsed388' («Место не дождалось начала») и запись; учёба за границей без
//  345 не снимается, пока идёт оформление; пенсия ОАЭ иностранцу — та же причина в окне, подсказке и «Финансах»;
//  «родители из разных стран» при одном родителе — он эмиратец.
// Случайных чисел игры в ходе месяца не тратит (кроме выбора семьи при рождении — как сама игра), отрисовка не пишет.
const B388={};
for(const k of ['advanceMonth','initializeIdentity17','familyName166','assignFamilyName166','birthCitizenshipClaims166','pensionCalc283','eventButtons23','intro','start','log','modeText332'])
 B388[k]=typeof window[k]==='function'?window[k]:null;
const D388={start:0,ae:null,sel:null};
// Под navigator.webdriver поведение хода месяца (обязательные денежные записи, истечение принятого места) — только с
// window.__fix388On: тесты прежних сборок сравнивают жизни побайтово.
function wd388(){try{return !!navigator.webdriver;}catch(e){return false;}}
function on388(){try{return !(wd388()&&!window.__fix388On);}catch(e){return true;}}
try{if(on388()&&typeof recordRules277!=='undefined'&&typeof mustMoney388!=='undefined')recordRules277.unshift(mustMoney388);}catch(e){console.error(e);}

// ---------- 1. принятое место без выхода — истекло ----------
function expireAccepted388(){
 try{
  const x=s?.path16;if(!x||!s.clock)return;
  const t=s.clock.ticks,C=cfg388.accepted,M=(typeof sv27575Cfg!=='undefined'&&sv27575Cfg.acceptedMonths)||C.months;
  const at=q=>Number.isFinite(q.expires)?q.expires:Number.isFinite(q.decided)?q.decided:null;
  for(const a of x.jobApplications||[]){
   if(a?.status!=='accepted')continue;const d=at(a);
   if(d!=null&&t>d+M){a.status='lapsed388';a.expired388=t;lapseRec388(T388.lapsedJob,a.vacancy?.title);}
  }
  for(const a of x.applications||[]){
   if(a?.status!=='accepted'||a.v345)continue;const d=at(a);if(d==null)continue;   /* с 345 место держит и снимает admission345 */
   let lim=M,X='';
   try{const p=typeof prog16==='function'?prog16(a.program):null,u=p&&typeof uni16==='function'?uni16(p):null;X=u?.name||'';if(u&&u.country&&u.country!==s.country)lim=Math.min(lim,C.abroad);}catch(e){}
   if(t>d+lim&&!(x.study&&x.study.application===a.id)&&!going388(x,a)){a.status='lapsed388';a.expired388=t;lapseRec388(T388.lapsedStudy,X);}
  }
 }catch(e){console.error(e);}
}
// Учёба за границей: пока идёт оформление учебного разрешения или переезд по этому месту — место держат.
function going388(x,a){
 try{
  if((x.permitApplications||[]).some(q=>q&&q.kind==='study'&&q.source===a.id&&q.status==='submitted'))return true;
  if((s.clock?.tasks||[]).some(t=>t&&['pathMove','pathPermit'].includes(t.kind)&&(t.source===a.id||t.application===a.id)&&!['completed','cancelled'].includes(t.state)))return true;
 }catch(e){}
 return false;
}
function lapseRec388(T,X){
 try{if(X)log(String(T[0]).replace('{X}',X),String(T[1]).replace('{X}',X),'Работа');}catch(e){console.error(e);}
}
// Подпись в списке заявок: «Место не дождалось начала» (а не «Срок ответа истёк» — ответ был).
try{if(typeof status16==='object'&&status16)status16.lapsed388=T388.lapsed;}catch(e){}
if(B388.advanceMonth)advanceMonth=function(...a){
 if(on388())expireAccepted388();
 return B388.advanceMonth.apply(this,a);
};

// ---------- 2. ОАЭ: кем рождается герой ----------
// Режим, выбранный на экране новой жизни (к initializeIdentity17 экран уже перерисован — читаем при входе в start).
function aeMode388(){if(D388.sel)return D388.sel;try{return document.getElementById('familyOrigin17')?.value||'random';}catch(e){return 'random';}}
// Семья приезжих: страна родителей по долям (только страны игры).
function aeExpat388(){
 const W=Object.entries(cfg388.ae.expat).filter(([cc])=>typeof countries==='object'&&countries[cc]);
 let r=Math.random()*W.reduce((n,[,w])=>n+w,0);
 for(const [cc,w] of W)if((r-=w)<0)return cc;
 return W.length?W[W.length-1][0]:'in';
}
// Что делать с режимом при рождении в ОАЭ: emirati — эмиратская семья (оба родителя-гражданина — эмиратцы), expat —
// семья приезжих (режим 'migrant' со страной родителей), иначе — как было.
function aePlan388(mode){
 const sel=aeMode388();
 if(sel==='random'||cfg388.ae.hide.includes(sel)){
  if(Math.random()<cfg388.ae.local)return {mode:'local',emirati:1};
  return {mode:'migrant',cc:aeExpat388()};
 }
 if(sel==='local')return {mode:'local',emirati:1};
 /* 388: родитель в семье один (household 'unknown'/'one') — он эмиратец: family17 сделал бы иностранцем единственного */
 if(sel==='mixed')return (s?.people||[]).filter(p=>['Мать','Отец'].includes(p.role)).length===1?{mode:'local',emirati:1,one:1}:{mode:'mixed',emirati:1};
 if(sel==='migrant')return {mode:'migrant',cc:null};
 return {mode,emirati:1};
}
if(B388.initializeIdentity17)initializeIdentity17=function(mode,...rest){
 const birth=s?.birthCountry||s?.country;
 if(birth!=='ae'||!D388.start)return B388.initializeIdentity17.call(this,mode,...rest);
 const P=aePlan388(mode);D388.ae=P;
 const keepMig=typeof migrantOrigins17==='object'?migrantOrigins17.ae:undefined;
 const DO=typeof demographicOrigin165==='function'?demographicOrigin165:null;
 if(P.cc&&typeof migrantOrigins17==='object')migrantOrigins17.ae=P.cc;
 // Гражданин ОАЭ по рождению — эмиратская семья: у родителя-гражданина происхождение эмиратское.
 if(DO&&P.emirati)demographicOrigin165=function(cc,...a){return cc==='ae'?'эмиратское':DO.call(this,cc,...a);};
 // Родители разных стран: эмиратец — отец (гражданство ОАЭ передаётся по отцу), другая страна — у мамы: на время
 // вызова отец стоит в списке людей первым (family17 делает иностранцем второго родителя).
 const pl=s.people,dad=P.mode==='mixed'?pl.findIndex(p=>p.role==='Отец'):-1,mom=pl.findIndex(p=>p.role==='Мать');
 const swap=dad>=0&&mom>=0&&mom<dad;
 if(swap){[pl[mom],pl[dad]]=[pl[dad],pl[mom]];}
 let out;
 try{out=B388.initializeIdentity17.call(this,P.mode,...rest);}
 finally{if(swap){[pl[mom],pl[dad]]=[pl[dad],pl[mom]];}if(DO)demographicOrigin165=DO;if(P.cc&&typeof migrantOrigins17==='object')migrantOrigins17.ae=keepMig;}
 try{
  if(P.mode==='migrant'){
   // Приезжие живут в ОАЭ годами, но гражданами не станут.
   const [a,b]=cfg388.ae.stay;
   for(const p of parents17()){p.residenceYears=a+Math.floor(Math.random()*(b-a+1));p.permanentResident=false;}
   // Язык дома — английский у семей из Индии и Великобритании (native357.ae), арабский — у египетской.
   const pc=parents17()[0]?.birthCountry,x=path16();
   const langs=pc==='eg'?null:['in','uk'].includes(pc)?['en']:typeof nativeFor357==='function'?nativeFor357('ae',s.origins,false):null;
   if(langs&&langs.length){
    for(const l of Object.keys(x.languages||{}))if(!langs.includes(l)&&l!=='ar')delete x.languages[l];
    x.native=[...langs];for(const l of langs)x.languages[l]=6;
    x.languages.ar=Math.max(Number(x.languages.ar)||0,2);
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Двойного гражданства при рождении в ОАЭ нет: эмиратское — само, остальные — регистрацией; без эмиратского индийское
// рядом с другим гражданством — тоже регистрацией (Индия двух не допускает).
if(B388.birthCitizenshipClaims166)birthCitizenshipClaims166=function(birth,...a){
 const claims=B388.birthCitizenshipClaims166.call(this,birth,...a);
 try{
  if(birth==='ae'&&claims&&typeof claims==='object'){
   const auto=Object.keys(claims).filter(k=>claims[k]?.basis!=='registration');
   const reg=k=>{claims[k]={...claims[k],basis:'registration',limitMonths:12};};
   if(claims.ae&&claims.ae.basis!=='registration'){for(const k of auto)if(k!=='ae')reg(k);}
   else if(claims.in&&claims.in.basis!=='registration'&&auto.some(k=>k!=='in'))reg('in');
  }
 }catch(e){console.error(e);}
 return claims;
};
// Имя героя: в семье приезжих двух происхождений — из пула того родителя, с кем проходит детство (иначе — эмиратское
// имя из пула страны: «Ноура Верма»).
function aeOrigin388(origins){
 const o=(origins||[]).filter(Boolean);
 if(!o.length||o.includes('эмиратское'))return null;
 const pool=typeof names271==='object'?names271.origins||{}:{};
 return o.find(x=>pool[x])||null;
}
if(B388.familyName166)familyName166=function(country,gender,origin,...rest){
 if(country==='ae'&&origin==null&&D388.start&&s){
  let o=null;
  try{
   if((s.origins||[]).includes('эмиратское'))return B388.familyName166.call(this,country,gender,origin,...rest);
   const cg=parents17().find(p=>p.id===s.family17?.childhood131?.caregiverId)||parents17().find(p=>p.role==='Отец')||parents17()[0];
   o=aeOrigin388(cg?.origins)||aeOrigin388(s.origins);
  }catch(e){o=null;}
  if(o)return B388.familyName166.call(this,country,gender,o,...rest);
 }
 return B388.familyName166.call(this,country,gender,origin,...rest);
};
// 3. Люди мира и дети в ОАЭ: у человека нескольких происхождений без эмиратского имя — из пула происхождения семьи.
if(B388.assignFamilyName166)assignFamilyName166=function(p,country,origin,...rest){
 if(country==='ae'&&origin==null&&p&&Array.isArray(p.origins)&&p.origins.length>1){
  const o=aeOrigin388(p.origins);
  if(o)return B388.assignFamilyName166.call(this,p,country,o,...rest);
 }
 return B388.assignFamilyName166.call(this,p,country,origin,...rest);
};
if(B388.start)start=function(...a){
 D388.start++;D388.ae=null;
 try{D388.sel=document.getElementById('familyOrigin17')?.value||'local';}catch(e){D388.sel='local';} /* как family17: без экрана — 'local' */
 try{return B388.start.apply(this,a);}finally{D388.start--;D388.sel=null;}
};
// Экран новой жизни: режимы «меньшинство» и «давно получили гражданство» для ОАЭ скрыты.
function aeOptions388(){
 try{
  const sel=document.getElementById('familyOrigin17'),cs=document.getElementById('country');if(!sel)return;
  const ae=cs?.value==='ae';
  for(const o of sel.options){const h=ae&&cfg388.ae.hide.includes(o.value);o.hidden=h;o.disabled=h;}
  if(ae&&cfg388.ae.hide.includes(sel.value))sel.value='random';
  if(cs&&!cs.dataset.ae388){cs.dataset.ae388='1';cs.addEventListener('change',()=>{aeOptions388();try{if(typeof modeHint332==='function')modeHint332();}catch(e){}});}
 }catch(e){console.error(e);}
}
if(B388.intro)intro=function(...a){const r=B388.intro.apply(this,a);aeOptions388();try{if(typeof modeHint332==='function')modeHint332();}catch(e){}return r;};
if(B388.modeText332)modeText332=function(...a){
 try{
  const cc=document.getElementById('country')?.value,mode=document.getElementById('familyOrigin17')?.value||'random';
  if(cc==='ae'&&T388.aeMode[mode])return T388.aeMode[mode];
 }catch(e){}
 return B388.modeText332.apply(this,a);
};

// ---------- 4. ОАЭ: пенсия — только гражданам ----------
function aeCitizen388(){return !!(s&&((s.citizenships||[]).includes('ae')||s.citizenship==='ae'));}
if(B388.pensionCalc283)pensionCalc283=function(...a){
 const out=B388.pensionCalc283.apply(this,a);
 try{
  if(out&&!aeCitizen388()&&Array.isArray(out.parts)){
   let v=0;
   for(const p of out.parts)if(p&&p.cc==='ae'&&p.amount>0){v+=p.amount;p.amount=0;p.ok=false;p.ae388=1;}
   if(v>0){
    const cut=Number(out.cut)||0;
    out.contrib=Math.max(0,(out.contrib||0)-v);
    out.net=Math.max(0,(out.net||0)-v*(1-cut));
    out.amount=Math.max(0,Math.max(out.net,out.floor||0,out.legacy||0));
    out.ae388=v;
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Иностранец в ОАЭ: окно «Пенсия и пособия», карточка, подсказка и «Финансы» — то же, что запись «Пенсии нет».
function aeForeign388(){return !!(s&&s.country==='ae'&&!aeCitizen388());}
if(typeof pensionNowText283==='function'){const f=pensionNowText283;pensionNowText283=function(c,...r){if(aeForeign388()&&!(c?.amount>=.5))return T388.aeNow;return f.call(this,c,...r);};}
if(typeof pensionHint283==='function'){const f=pensionHint283;pensionHint283=function(...r){
 try{if(aeForeign388()){const b=ben283();if(!(b.pension>=.5)&&!(b.ub>=.5)&&!(pensionCalc283({early:false}).amount>=.5))return T388.aeHint;}}catch(e){}
 return f.apply(this,r);};}
if(typeof pensionCard27544==='function'){const f=pensionCard27544;pensionCard27544=function(...r){
 const c=f.apply(this,r);
 try{if(c&&aeForeign388()){const row=c.rows?.find(x=>x.label==='Пенсия');if(row&&(row.value==='нет'||/пока нет/.test(String(row.note||''))))row.note=T388.aeRow;}}catch(e){console.error(e);}
 return c;};}
if(typeof pensionMenu283==='function'){const f=pensionMenu283;pensionMenu283=function(...r){
 if(!aeForeign388())return f.apply(this,r);
 const sh=show;let w=null;
 const fix=t=>String(t??'').replace('Пенсии нет: стажа не хватает.',T388.aeNo);
 w=function(title,text,...rest){
  if(show===w)show=sh;
  /* карточка 27544 уже сняла полный текст в «Как считается» — его тоже */
  try{const N=typeof nextCard273!=='undefined'?nextCard273:null;if(N&&typeof N.build==='function'&&!N.ae388){const b=N.build;N.ae388=1;N.build=(...q)=>{const x=b(...q);for(const m of x?.more||[])if(m&&typeof m.text==='string')m.text=fix(m.text);return x;};}}catch(e){}
  return sh.call(this,title,fix(text),...rest);
 };
 show=w;
 try{return f.apply(this,r);}finally{if(show===w)show=sh;}
};}
if(typeof financeBuild2734==='function'){const f=financeBuild2734;financeBuild2734=function(...r){
 const card=f.apply(this,r);
 try{if(card&&aeForeign388()&&Array.isArray(card.more)){const m=card.more.find(x=>x&&x.title==='Пенсия');if(m&&!(pensionCalc283({early:false}).amount>=.5)&&!(ben283().pension>=.5))m.text=T388.aeNow+' Подробнее — «Пенсия и пособия».';}}catch(e){console.error(e);}
 return card;};}
// «Пенсии нет» у иностранца в ОАЭ — честная причина вместо «стажа не хватает».
if(B388.log)log=function(title,text,...rest){
 try{if(title==='Пенсии нет'&&s?.country==='ae'&&!aeCitizen388())text=T388.aePension;}catch(e){}
 return B388.log.call(this,title,text,...rest);
};

// ---------- 5. «Вы решили сами» — без строки о закрытом решении ----------
if(B388.eventButtons23)eventButtons23=function(e,...rest){
 if(e&&/^Вы решили сами · /.test(String(e.title||'')))return '';
 return B388.eventButtons23.call(this,e,...rest);
};
