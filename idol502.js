'use strict';
// 502 «Айдол III» (просьба владелицы №89) — на движке 354, как 367 и 448: то же одно состояние s.idol, те же окна очереди
// 'idol354'/'idolx354' (сцены — ключи fau…, flang, fhome, fback, ksolo; тексты — idol502-data.js, при загрузке добавляются
// в idol354T.sc), те же деньги (строки, monthlyBudget, зачисление — через inc354/pay354).
// 1. Трейни-иностранец в Корее (путь foreign): подростку 13–16 вне Кореи с музыкой или сценой, который живёт с
//    родителями, приходит международный отбор корейского агентства (fau01), разговор дома (fau02, «согласятся N%»),
//    второй этап по видеосвязи (fau03, «пройти N%» = исход), контракт и переезд (fau04). Опека по умолчанию — с
//    родителем: семья переезжает прежним путём 275.29 (beginFamilyMove → completeFamilyMove17 → relocateWithFamily);
//    визу оформляет агентство (документы не срываются), перелёт — родители, не хватает — агентство одалживает
//    недостающее родителю, сумма ложится в долг трейни (z.fr502.loan). Пока семья собирается — стадия 'fmove'; в Корее —
//    обычный трейни 354 со своими сценами «Язык» и «Тоска по дому»; контракт кончился до 18 — «Остаться или домой».
// 2. Сольная карьера после групп Кореи (и стран «по правилам Кореи» 448): распад или конец контракта (endArtist354
//    с why disband/end/left) — окно «После группы» (ksolo): сольный договор, сериалы, телевидение («выйдет N%» = исход)
//    или обычная жизнь. Сольный договор — z.solo {k, k502, t0, until, p} при стадии 'artist', как выпуск 367; доход —
//    inc354 (incSolo502: чистая функция тика), долга нет; служба 333 замораживает срок договора.
// 3. Шоу-путь 448 для взрослых: кастинг с 18 до 26 лет, без «Что скажут дома» (wau02 пропускается).
// Под navigator.webdriver без window.__idol502On всё выключено (s побайтово как без файлов). Отрисовка не пишет;
// случайные числа игры не тратятся (h2752; новые люди и переезд семьи — calm354); верхних let/var нет.

const B502={};
for(const k of ['month354','trainMonth354','endTrainee354','endArtist354','artistMonth354','def354','inc354','pay354','hours354',
 'pop354','dead354','idolSvc354','idolRows354','idolMenu354','week276','items27576','facts309','next354','scout448'])
 B502[k]=typeof window[k]==='function'?window[k]:null;
const C502=idol502Cfg,T502=idol502T,SC502=idol502T.sc,U502=idol502T.ui,A502=idol502T.add;
Object.assign(idol354T.sc,SC502);
for(const k of ['fau01','fau02','fau03','fau04','fback','ksolo'])chain354.add(k);

function on502(){try{return on354()&&(!wd354()||!!window.__idol502On);}catch(e){return false;}}
function h502(k){return h354('502|'+k);}
function fr502(z){return !!z&&!!z.fr502;}
function solo502(z){return !!z&&!!z.solo&&!!z.solo.k502;}
function soloNow502(z){return solo502(z)&&z.stage==='artist';}
// Группа движка 354: Корея и страны «по правилам Кореи» (448, агентства); не Япония (367) и не шоу-путь (448).
function eng502(z){const C=idol354Country[z?.cc];return !!C&&(!C.engine||C.engine===354||(C.engine===448&&C.kind==='agency'));}
function o502(z){return {A:z?.agency||'',B:z?.endG502?.B||z?.g?.name||''};}
// Служба 333 в месяц t — как у группы (paused354): план призыва (dr.plan) прогноз видит так же, как начатую службу.
/* 502 по проверке: было dr.serve && svcAt354 — служба по плану (до начала) прогноз не видел, а месяц уже не платил. */
function svc502(t){return svcAt354(t);}
// Срок сольного договора на месяц t: so.until уже сдвинут на месяцы службы, которые прошёл месяц (до so.ck), — сюда же
// месяцы службы после so.ck и до t (прогноз через конец договора во время службы = месяц).
function untilAt502(so,t){
 let u=fin354(so?.until);const ck=fin354(so?.ck,t-1);
 for(let m=Math.max(ck+1,t-600);m<t;m++)if(svc502(m))u++;
 return u;
}
function gate502(label,hours,go,back){if(typeof gate276!=='function'||gate276({label,hours,area:'plans',go,back}))go();}
function noMove2781_502(m){
 try{s.pending=(s.pending||[]).filter(q=>!(q&&q.type==='move2781'&&q.moveId===m.id));if(s.where2781?.mv?.id===m.id)delete s.where2781.mv;}catch(e){console.error(e);}
}

// ---------- 1. Трейни-иностранец ----------
function fNew502(t){
 const z0=z354(),cc=s.country;
 const z=z0?Object.assign(z0,newZ354(t),{scouts:z0.scouts,last:z0.last,hist:z0.hist||[]}):newZ354(t);
 z.cc='kr';z.agency=pick354(idol354Country.kr.agencies,'fag|'+z.sk);
 z.fr502={from:cc,t0:t,st:'au'};z.fscouts=fin354(z0?.fscouts)+1;z.flast=t;
 z.au={n:0,pf:h354('scoutg|'+z.sk)<.5?1:0};
 s.idol=z;push354('fau01');wait354(z,'fau01');
 return z;
}
function fScout502(t){
 const S=C502.foreign,cc=s.country;
 if(!cc||cc==='kr'||!idol354Country.kr||s.age<S.age[0]||s.age>S.age[1])return;
 try{if(typeof countryReady357==='function'&&!countryReady357(cc))return;}catch(e){}
 if(!parents354().length||s.family17?.familyMove)return;
 /* 502 по проверке: вы живёте с этим родителем (он хозяин дома) — иначе 275.90 увёз бы семью без вас */
 {const occ=s.housing?.occupant;if(!parents354().some(p=>p.id===occ))return;}
 const z0=z354();
 if(z0&&z0.stage!=='none')return;
 if(z0&&(fin354(z0.fscouts)>=S.max||t-fin354(z0.flast,-999)<S.gap))return;
 const w=interest354();if(!(w>0)||waiting354())return;
 if(h502('fscout|'+t)>=S.p*w*freq354())return;
 fNew502(t);
}
function endF502(z,st='no'){endAu354(z);if(z.fr502)z.fr502.st=st;}
function allowF502(z,P1,P2){return r2_354(cl354(allow354(z,P1,P2)*C502.foreign.allowK,.05,.95));}
function passF502(z,i){
 const C=C502.foreign,tau=talent354(z);
 return r2_354(Math.min(.9,(C.pass[0]+C.pass[1]*Math.max(0,tau-.3))*C.btn[i]*C.far));
}
function passPick502(z,i){
 const p=passF502(z,i),n=fin354(z.au.n)+1,u=h502(z.sk+'|fau03|'+n+'|'+i),S=SC502.fau03,o={};z.au.n=n;
 if(u<p){rec354(S.r[0],o);next354(z,'fau04',t354()+1);}
 else{rec354(S.r[1],o);endF502(z);mood354(-2);}
 put354('fau03',u<p?'pass':'fail',S.b[i][0],[]);
}
// Кто из родителей затевает переезд (у кого вы живёте) и сколько родителям не хватает на него (в деньгах героя):
// та же цена, что разложит beginFamilyMove17 (четверть годовых расходов страны и перевозка питомцев), с запасом need.
function moveParent502(){
 const ps=parents354();if(!ps.length)return null;
 const occ=s.housing?.occupant;return ps.find(p=>p.id===occ)||ps[0];
}
// 502 по проверке: прежняя группа 275.29 берёт всех «Мать/Отец» и младших братьев и сестёр в стране родителя. Переезд
// ради вас — только ваш дом: второй родитель после развода (separation132, childhood131) и родитель под стражей не едут
// и не платят, братья и сёстры — дети второго родителя от другой семьи (в bio27.parents нет того, у кого вы живёте) —
// тоже. Прежний beginFamilyMove (и 415, 420, 275.90 вокруг него) их не видит: на время вызова роль скрыта.
function out502(P){
 if(!P)return [];
 const f=s.family17||{},other=new Set([f.separation132?.otherParentId,f.childhood131?.otherParentId].filter(Boolean));
 const jail=p=>{try{return typeof jail90==='function'&&!!jail90(p);}catch(e){return false;}};
 return (s.people||[]).filter(p=>p&&p.alive&&p!==P&&p.country===P.country&&(
  ['Мать','Отец'].includes(p.role)&&(other.has(p.id)||jail(p))||
  ['Брат','Сестра'].includes(p.role)&&p.age<18&&Array.isArray(p.bio27?.parents)&&p.bio27.parents.length>0&&!p.bio27.parents.includes(P.id)));
}
function withGroup502(P,fn){
 const hid=out502(P),keep=hid.map(p=>p.role);
 try{for(const p of hid)p.role=p.role+'\u00b7502';return fn();}
 finally{hid.forEach((p,i)=>{p.role=keep[i];});}
}
function moveNeed502(){
 const P=moveParent502();if(!P)return null;
 const from=P.country,hid=new Set(out502(P).map(p=>p.id));
 const group=s.people.filter(p=>p&&p.alive&&p.country===from&&!hid.has(p.id)&&(['Мать','Отец'].includes(p.role)||['Брат','Сестра'].includes(p.role)&&p.age<18));
 const payers=group.filter(p=>['Мать','Отец'].includes(p.role));
 const cost=fin354(countries[from]?.cost)*.25*(fxRate86(from)||1);
 let pets=0;try{if(typeof familyPetMove183==='function')pets=fin354(familyPetMove183({participants:group.map(p=>p.id),from,country:'kr'}));}catch(e){}
 const av=p=>fin354(typeof parentAvailable17==='function'?parentAvailable17(p):0);
 const have=payers.reduce((n,p)=>n+av(p),0),K=C502.foreign.need;
 const short=Math.max(0,(cost+pets)*K-have,cost+pets*K-av(P));
 /* 502 по проверке: кто-то из семьи на заработках за границей (410) — 420 переезд не начнёт; видно заранее, на кнопке */
 let ofw=false;try{ofw=typeof on420==='function'&&on420()&&typeof episode410==='function'&&group.some(p=>episode410(p,t354()));}catch(e){}
 /* 502 по проверке: из займа на сам переезд уйдёт только то, чего у родителей не было (цена и питомцы минус их деньги) */
 const sh=short>0?Math.ceil(short):0,need=Math.min(sh,Math.max(0,Math.ceil(cost+pets-have)));
 return {P,from,cost,pets,have,ofw,short:sh,need};
}
function signF502(z,loan){
 const N=moveNeed502(),S=SC502.fau04;
 if(!N||s.family17?.familyMove){endF502(z,'fail');rec354(A502.moveFail,{});return;}
 let dep=0;
 if(N.short>0){if(!loan)return next354(z,'fau04',t354()+1);dep=N.short;N.P.privateCash=fin354(N.P.privateCash)+dep/(fxRate86(N.P.country)||1);}
 const before=s.family17?.familyMove?.id;
 calm354('fmove|'+z.sk,()=>withGroup502(N.P,()=>{try{beginFamilyMove(N.P,'kr');}catch(e){console.error(e);}}));
 const m=s.family17?.familyMove;
 if(!m||m.id===before||m.country!=='kr'){
  if(dep>0)N.P.privateCash=Math.max(0,fin354(N.P.privateCash)-dep/(fxRate86(N.P.country)||1));
  rec354(A502.moveFail,{});endF502(z,'fail');return;
 }
 m.probability=1;m.idol502=1; /* визу и документы оформляет агентство — по документам переезд не срывается */
 noMove2781_502(m); /* «Остаться у бабушки» (278.1) здесь не к месту: переезд — ради вас */
 z.stage='fmove';Object.assign(z.fr502,{st:'move',mid:m.id,t1:t354(),loan:0});
 rec354(S.r[0],{});
 if(dep>0){
  const fk=fxRate86(s.country,'kr')||1,fp=fxRate86(N.P.country)||1,need=Math.min(dep,fin354(N.need));
  z.fr502.loan=Math.round(dep*fk*100)/100;z.fr502.need=Math.round(need*fk*100)/100;
  z.fr502.dep={pid:N.P.id,v:dep/fp,need:need/fp,cc:N.P.country};
  rec354(A502.loan,{X:money354(dep),Z:money354(need)});
 }
 put354('fau04',loan?'loan':'sign',S.b[loan?1:0][0],[S.b[2][0]]);
}
function fmoveMonth502(z,t){
 const F=z.fr502,m=s.family17?.familyMove;
 if(s.country==='kr'){
  startTrainee354(z,t,false);
  const ret=back502(z);
  z.debt=Math.max(0,Math.round((fin354(F.loan)-ret)*100)/100);F.st='tr';F.t2=t;
  rec354(A502.moveDone,{});
  if(ret>0)rec354(A502.loanBack,{X:money354(ret),Z:money354(z.debt)});
  (z.hist??=[]).push({k:'fmove',t,from:F.from});
  return;
 }
 if(m&&m.id===F.mid&&t-fin354(F.t1,t)<=C502.foreign.wait)return;
 if(m&&m.id===F.mid&&m.idol502){ /* 502 по проверке: дело переезда встало (пауза) — место ушло, и семья никуда не едет */
  try{
   if(typeof release415==='function'&&s.fix415?.mv?.id===m.id)release415(s);
   s.family17.familyMove=null;
   for(const k of (s.clock.tasks||[]).filter(k=>k&&k.kind==='familyMove17'&&k.moveId===m.id)){if(typeof archiveTask05==='function')archiveTask05(k,'cancelled');}
   s.clock.tasks=(s.clock.tasks||[]).filter(k=>!(k&&k.kind==='familyMove17'&&k.moveId===m.id));
  }catch(e){console.error(e);}
 }
 refund502(z);rec354(A502.moveFail,{});endF502(z,'fail');
}
// 502 по проверке: переезд сорвался (родителя не стало, на дату отъезда не хватило денег, дело сняли) — заём агентства
// возвращается из кошелька того, кому его доложили (сколько там есть): иначе деньги агентства оставались бы у родителей,
// а долга трейни нет. Умер — заём ушёл в его наследство; не трогаем.
// 502 по проверке: переезд состоялся — то, что из займа не ушло на сам переезд, родитель возвращает агентству из своего
// кошелька (сколько там есть), а долг трейни меньше на возвращённое. Вернул — в вонах.
function back502(z){
 const d=z?.fr502?.dep;if(!d||d.done)return 0;d.done=1;
 const P=(s.people||[]).find(p=>p&&p.id===d.pid);if(!P||P.alive===false){d.ret=0;return 0;}
 const un=Math.max(0,fin354(d.v)-fin354(d.need))*(fxRate86(d.cc,P.country)||1),take=Math.min(Math.max(0,fin354(P.privateCash)),un);
 P.privateCash=Math.round((fin354(P.privateCash)-take)*100)/100;d.ret=Math.round(take*100)/100;
 const k=Math.round(take*(fxRate86(P.country,'kr')||1)*100)/100;z.fr502.ret=k;return k;
}
function refund502(z){
 const d=z?.fr502?.dep;if(!d||d.back!=null||d.done)return;
 const P=(s.people||[]).find(p=>p&&p.id===d.pid);
 if(!P||P.alive===false){d.back=0;return;}
 const v=fin354(d.v)*(fxRate86(d.cc,P.country)||1),take=Math.min(Math.max(0,fin354(P.privateCash)),v);
 P.privateCash=Math.round((fin354(P.privateCash)-take)*100)/100;d.back=Math.round(take*100)/100;
}
// Близкий дома (родня или друг в стране, откуда вы приехали): с ним — «Тоска по дому».
function homeP502(z){
 const from=z?.fr502?.from;if(!from)return null;
 const L=(s.people||[]).filter(p=>p&&p.alive!==false&&p.country===from&&fin354(p.bond)>=40&&p.role!=='Знакомый');
 L.sort((a,b)=>fin354(b.bond)-fin354(a.bond)||String(a.id).localeCompare(String(b.id)));
 return L[0]||null;
}
function lang502(rate,cap){
 try{const x=path16(),L=x.languages??={},lg=(typeof country16==='object'&&country16.kr?.[0])||'ko',v=fin354(L[lg]);if(v<cap)L[lg]=Math.min(cap,Math.round((v+rate)*1e6)/1e6);}catch(e){console.error(e);}
}
function backHome502(z){
 const P=moveParent502(),to=z?.fr502?.from;
 if(!P||!to||s.family17?.familyMove)return false;
 calm354('fback|'+z.sk+'|'+fin354(z.fr502.back?.n),()=>withGroup502(P,()=>{try{beginFamilyMove(P,to);}catch(e){console.error(e);}}));
 const m=s.family17?.familyMove;if(!m||m.country!==to)return false;
 m.probability=1;m.idol502=1; /* 502 по проверке: домой, в страну своего гражданства, — документы не срываются */
 noMove2781_502(m);return true;
}

// 502 по проверке: домой не вышло (у родителей не хватило денег) — через год (до 18 лет, пока вы в Корее с родителями)
// окно «Остаться или домой» приходит снова; не больше back.tries раз.
function backAgain502(z,t){
 const B=z.fr502.back;if(!B||B.again==null||t<B.again)return;
 if(s.age>=C502.foreign.back.minAge||s.country!=='kr'||!parents354().length){B.again=null;return;}
 if(s.family17?.familyMove||waiting354())return;
 B.again=null;B.ans=null;B.t=t;if(push354('fback'))wait354(z,'fback');
}

// ---------- 2. Сольная карьера после группы ----------
function soloOdds502(z,i){
 const S=C502.solo,k=['solo','actor','host'][i],pp=fin354(z?.ks502?.pp);
 return r2_354(cl354(S.odds[k]*(.6+.8*Math.min(1.2,pp))*(.85+.3*fin354(z?.tau,.5)),.05,.9));
}
function startSolo502(z,k,t){
 const S=C502.solo,pp=fin354(z.ks502?.pp,.5),until=t+span354(S.years[0],S.years[1],z.sk+'|sy502');
 z.endG502=z.end;z.end=null;z.stage='artist';z.wait=null;z.next=null;z.nq=[];z.pause=null;z.defer=null;
 z.solo={k,k502:1,t0:t+1,until,p:r2_354(cl354(.3+.5*Math.min(1.2,pp)+.2*(fin354(z.tau,.5)-.5),.2,1)),frz:0,ck:t};
 z.contract={kind:'solo502',from:t,until,dec:null,frz:0};z.debt=0;z.take=0;z.dt=t;z.got=t;
 (z.hist??=[]).push({k:'solo502',t,kind:k});
}
function incSolo502(t,z){
 if(!on502()||!soloNow502(z)||s.country!==z.cc)return 0;
 const so=z.solo;if(t<so.t0||svc502(t)||t>untilAt502(so,t))return 0;
 const [a,b]=C502.solo.inc[so.k]||C502.solo.inc.solo;
 return Math.round((a+b*fin354(so.p))*wageAt354(z.cc,t)*100)/100;
}
function hoursSolo502(t,z){
 if(!on502()||!soloNow502(z)||s.country!==z.cc||s.dead)return 0;
 const so=z.solo;if(t<so.t0||svc502(t)||t>untilAt502(so,t))return 0;
 return fin354(C502.solo.hours[so.k],18);
}
function soloMonth502(z,t){
 const so=z.solo;
 /* 502 по проверке: месяцы службы, которые месяц не прошёл (откат, пропуск), — догнать; дальше — с этого месяца. */
 const u=untilAt502(so,t);if(u!==so.until){so.until=u;if(z.contract)z.contract.until=u;}so.ck=t;
 if(s.country!==z.cc){z.abroad=fin354(z.abroad)+1;if(z.abroad>=2)return endArtist354(z,'moved',A502.movedSolo,o502(z));}else z.abroad=0;
 if(svc502(t)){
  if(!so.svcRec){so.svcRec=t;rec354(A502.soloSvc,o502(z));}
  so.until+=1;so.frz=fin354(so.frz)+1;if(z.contract)z.contract.until=so.until; /* срок договора заморожен на время службы */
  return;
 }
 if(t>so.until)return endArtist354(z,'soloEnd',A502.soloEnd,o502(z));
}

// ---------- 3. Взрослый шоу-путь 448 ----------
function aNew502(t){
 const z0=z354();
 const z=z0?Object.assign(z0,newShow448(t),{scouts:z0.scouts,hist:z0.hist||[]}):newShow448(t);
 z.scouts=fin354(z.scouts)+1;z.last=t;s.idol=z;
 z.au={n:0,via:h448('via|'+z.sk)<C448.scout.via?'self':'call',adult:1};
 push354('wau01');wait354(z,'wau01');
 return z;
}
function adultScout502(t){
 const S=C502.show,C=idol354Country[s.country];
 if(!C||C.kind!=='show'||C.engine!==448||s.age<S.age[0]||s.age>S.age[1])return;
 const z0=z354();
 if(z0&&z0.stage!=='none')return;
 if(z0&&(fin354(z0.scouts)>=S.max||t-fin354(z0.last,-999)<S.gap))return;
 const w=interest354();if(!(w>0)||waiting354())return;
 if(h502('ascout|'+t)>=S.p*w*freq354())return;
 aNew502(t);
}
if(B502.scout448)scout448=function(t,...a){
 const out=B502.scout448.call(this,t,...a);
 try{if(on502())adultScout502(t);}catch(e){console.error(e);}
 return out;
};
// Взрослому «Что скажут дома» не нужно: после заявки — сразу прослушивание.
if(B502.next354)next354=function(z,k,at,...a){
 try{if(k==='wau02'&&z?.au?.adult&&on502())k='wau03';}catch(e){}
 return B502.next354.call(this,z,k,at,...a);
};
{
 const b=W354.wau01;
 if(typeof b==='function')W354.wau01=function(q,z,...a){
  const v=b.call(this,q,z,...a);
  try{if(v&&z?.au?.adult&&on502()){if(z.au.via!=='call')v.text=U502.xAdult;if(v.opts?.[0])v.opts[0].hint=U502.adultHint;}}catch(e){console.error(e);} /* 502 по проверке: и подсказка без «разговора дома» */
  return v;
 };
}

// ---------- Окна ----------
const W502={
 fau01:(q,z)=>{
  if(!fr502(z)||z.stage!=='audition')return null;
  const o={},S=SC502.fau01,go=prep=>()=>{if(prep)z.au.prep=1;rec354(S.r[0],o);next354(z,'fau02',t354()+1);put354('fau01','send',S.b[prep?1:0][0],[S.b[2][0]]);};
  return {o,opts:[o354('fau01',0,o,go(0)),o354('fau01',1,o,go(1)),
   o354('fau01',2,o,()=>{rec354(S.r[1],o);endF502(z);put354('fau01','no',S.b[2][0],[S.b[0][0]]);})]};},
 fau02:(q,z)=>{
  if(!fr502(z)||z.stage!=='audition')return null;
  const ps=parents354(),P1=ps[0],P2=ps[1];if(!P1)return null;
  const S=SC502.fau02,o={P:P1,R:P1},p=allowF502(z,P1,P2),pp=r2_354(Math.min(.95,p+C502.foreign.promise));
  const go=(x,i,promise)=>()=>{
   const ok=h502(z.sk+'|fau02|'+i)<x;
   if(ok){if(promise)z.fr502.promise=1;rec354(S.r[0],o);next354(z,'fau03',t354()+1);}else{rec354(S.r[1],o);endF502(z);mood354(-3);}
   put354('fau02',ok?'yes':'no',S.b[i][0],[]);
  };
  return {o,opts:[o354('fau02',0,o,go(p,0),{sfx:sfx354('allow',p)}),o354('fau02',1,o,go(pp,1,true),{sfx:sfx354('allow',pp)}),
   o354('fau02',2,o,()=>{rec354(S.r[2],o);endF502(z);})]};},
 fau03:(q,z)=>{if(!fr502(z)||z.stage!=='audition')return null;const o={};return {o,opts:[0,1,2,3].map(i=>o354('fau03',i,o,()=>passPick502(z,i),{sfx:sfx354('pass',passF502(z,i))}))};},
 fau04:(q,z)=>{
  if(!fr502(z)||z.stage!=='audition')return null;
  const S=SC502.fau04,o={},N=moveNeed502();if(!N)return null;
  const busy=!!s.family17?.familyMove||N.ofw,short=N.short>0,noWhy=N.ofw?U502.ofw:U502.noMove;
  const G=loan=>()=>gate502(fill354(U354.week.trainee,{A:z.agency}),C354.tr.hours,()=>signF502(z,loan),()=>next354(z,'fau04',t354()+1));
  return {o,opts:[
   o354('fau04',0,o,G(false),{disabled:busy||short,why:busy?noWhy:short?U502.short:undefined}),
   o354('fau04',1,o,G(true),{hidden:!short,disabled:busy,why:busy?noWhy:undefined,hint:fill354(U502.loanHint,{X:money354(N.short),Z:money354(N.need)})}),
   o354('fau04',2,o,()=>{rec354(S.r[1],o);endF502(z);put354('fau04','no',S.b[2][0],[S.b[0][0]]);})]};},
 flang:(q,z)=>{
  if(!fr502(z)||z.stage!=='trainee')return null;
  const o={},S=SC502.flang,L=C502.foreign.lang;
  return {o,opts:[
   o354('flang',0,o,()=>{lang502(L.rate,L.cap);fat354(6);z.rank=cl354(fin354(z.rank)+1,0,100);rec354(S.r[0],o);}),
   o354('flang',1,o,()=>{lang502(L.soft,L.cap);mood354(2);rec354(S.r[1],o);}),
   o354('flang',2,o,()=>{z.rank=cl354(fin354(z.rank)-2,0,100);mood354(-2);rec354(S.r[2],o);})]};},
 fhome:(q,z)=>{
  if(!fr502(z))return null;
  const P=person354(q.n);if(!P||P.country!==z.fr502.from)return null;
  const o={P},S=SC502.fhome;
  return {o,opts:[
   o354('fhome',0,o,()=>{mood354(4);rel354(P,{affection:3},'fhome502');try{if(typeof touchContact27527==='function')touchContact27527(P,true);}catch(e){}rec354(S.r[0],o);}),
   o354('fhome',1,o,()=>{mood354(-1);rec354(S.r[1],o);}),
   o354('fhome',2,o,()=>{mood354(3);fat354(-8);if(z.stage==='trainee')z.rank=cl354(fin354(z.rank)-2,0,100);rec354(S.r[2],o);})]};},
 fback:(q,z)=>{
  if(!fr502(z)||!z.fr502.back||z.fr502.back.ans)return null;
  const P=parents354()[0];if(!P)return null;
  const o={P,R:P},S=SC502.fback;
  return {o,opts:[
   o354('fback',0,o,()=>{
    const B=z.fr502.back;B.ans='home';const ok=backHome502(z);
    if(!ok){B.n=fin354(B.n)+1;if(B.n<C502.foreign.back.tries)B.again=t354()+C502.foreign.back.again;} /* 502 по проверке: «пока» — через год спросят снова */
    rec354(S.r[ok?0:2],o);put354('fback','home',S.b[0][0],[S.b[1][0]]);}),
   o354('fback',1,o,()=>{z.fr502.back.ans='stay';rec354(S.r[1],o);put354('fback','stay',S.b[1][0],[S.b[0][0]]);})]};},
 ksolo:(q,z)=>{
  if(!z||z.stage!=='ex'||!z.ks502||z.ks502.done)return null;
  const S=SC502.ksolo,B=z.end?.B||z.g?.name||'',iv=Math.max(0,C502.solo.whys.indexOf(z.ks502.why));
  const o={B,V:fill354(S.V[iv],{B})};
  const pick=i=>()=>{
   z.ks502.done=1;
   if(i===3){rec354(S.r[2],o);put354('ksolo','life',S.b[3][0],[S.b[0][0]]);return;}
   const k=['solo','actor','host'][i],p=soloOdds502(z,i),u=h502(z.sk+'|ksolo|'+i);
   if(u<p){
    gate502(fill354(U502.week[k],{A:z.agency}),C502.solo.hours[k],()=>{startSolo502(z,k,t354());rec354(S.r[0],Object.assign({},o,{V:S.Vok[i]}));mood354(4);put354('ksolo',k,S.b[i][0],[S.b[3][0]]);},
     ()=>{z.ks502.done=0;next354(z,'ksolo',t354()+1);});
   }else{rec354(S.r[1],Object.assign({},o,{V:S.Vno[i]}));mood354(-2);put354('ksolo','no',S.b[i][0],[S.b[3][0]]);}
  };
  return {o,opts:[0,1,2].map(i=>o354('ksolo',i,o,pick(i),{sfx:sfx354('ok',soloOdds502(z,i))})).concat([o354('ksolo',3,o,pick(3))])};}
};
Object.assign(W354,W502);

// ---------- Подмены движка 354 ----------
if(B502.def354)def354=function(z,k,...a){
 if(z&&on502()){
  if(k==='fau01'||k==='fau02')return endF502(z);
  if(k==='fau03')return passPick502(z,3);
  if(k==='fau04'){rec354(SC502.fau04.r[1],{});return endF502(z);}
  if(k==='flang'||k==='fhome')return;
  if(k==='fback'){if(z.fr502?.back&&!z.fr502.back.ans)z.fr502.back.ans='stay';return;}
  if(k==='ksolo'){if(z.ks502)z.ks502.done=1;return;}
 }
 return B502.def354.call(this,z,k,...a);
};
// Сцены трейни-иностранца ставятся до месяца трейни (у месяца одна сцена), как сцена страны 448.
if(B502.trainMonth354)trainMonth354=function(z,t,...a){
 try{
  if(on502()&&fr502(z)&&z.stage==='trainee'&&s.country===z.cc&&!waiting354()){
   const F=C502.foreign,tried=z.tried??={},since=t-fin354(z.tr?.sign,t),H=F.home;
   if(tried.flang==null&&since>=F.lang.after)push354('flang');
   else if(since>=H.after&&fin354(z.fr502.hn)<H.max&&t-fin354(tried.fhome,-999)>=H.gap&&h502(z.sk+'|fhome|'+t)<H.p*freq354()){
    const P=homeP502(z);if(P&&push354('fhome',{n:P.id}))z.fr502.hn=fin354(z.fr502.hn)+1;
   }
  }
 }catch(e){console.error(e);}
 return B502.trainMonth354.call(this,z,t,...a);
};
if(B502.endTrainee354)endTrainee354=function(z,why,...a){
 const out=B502.endTrainee354.call(this,z,why,...a);
 try{
  if(on502()&&fr502(z)&&why!=='moved'&&!z.fr502.back&&s.age<C502.foreign.back.minAge&&s.country==='kr'&&z.fr502.from!=='kr'&&parents354().length){
   z.fr502.back={t:t354()};if(push354('fback'))wait354(z,'fback');
  }
 }catch(e){console.error(e);}
 return out;
};
if(B502.endArtist354)endArtist354=function(z,why,...a){
 let pp=0;try{if(z?.g)pp=Math.max(fin354(pop354(t354(),z)),.5*fin354(z.g.p0));}catch(e){}
 const was=!!z&&z.stage==='artist'&&!z.solo;
 const out=B502.endArtist354.call(this,z,why,...a);
 try{
  if(was&&on502()&&eng502(z)&&!z.ks502&&C502.solo.whys.includes(why)&&s.age>=C502.solo.age&&s.country===z.cc){
   z.ks502={t:t354(),why,pp:Math.round(pp*1000)/1000};if(push354('ksolo'))wait354(z,'ksolo');
  }
 }catch(e){console.error(e);}
 return out;
};
if(B502.artistMonth354)artistMonth354=function(z,t,...a){if(solo502(z))return on502()?soloMonth502(z,t):undefined;return B502.artistMonth354.call(this,z,t,...a);};
inc354=function(t,z=z354()){return solo502(z)?incSolo502(t,z):B502.inc354(t,z);};
pay354=function(t,z=z354()){return solo502(z)?0:B502.pay354(t,z);};
hours354=function(t){const z=z354();return solo502(z)?hoursSolo502(t,z):B502.hours354(t);};
if(B502.pop354)pop354=function(t,z=z354()){if(soloNow502(z)&&on502())return fin354(z.solo.p);return B502.pop354.call(this,t,z);};
if(B502.dead354)dead354=function(t,z,...a){if(solo502(z))return false;return B502.dead354.call(this,t,z,...a);};
// Сольному артисту служба — обычное окно 333 (ct-06 говорит о группе); срок договора замораживает soloMonth502.
if(B502.idolSvc354)idolSvc354=function(...a){try{if(solo502(z354()))return false;}catch(e){}return B502.idolSvc354.apply(this,a);};
const mt502={s:null,t:null}; // память страницы (не let: проба 351)
if(B502.month354)month354=function(...a){
 const out=B502.month354.apply(this,a);
 try{
  if(s&&!s.dead&&s.clock&&on502()){
   const t=t354();
   if(!(mt502.s===s&&mt502.t===t)){
    mt502.s=s;mt502.t=t;const z=z354();
    if(z&&z.stage==='fmove')fmoveMonth502(z,t);
    else if(!z||z.stage==='none')fScout502(t);
    else if(fr502(z))backAgain502(z,t);
   }
  }
 }catch(e){window.__err502=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Карточка «Агентство и сцена» ----------
function rows502(z){
 const R=U354.rows,rows=[],o=o502(z);
 if(z.stage==='fmove'){
  rows.push({label:R.now,value:fill354(U502.stage.fmove,o)});
  rows.push({label:R.agency,value:z.agency});
  rows.push({label:U502.rows.move,value:U502.move});
  {const v=z.fr502?.need??z.fr502?.loan;if(fin354(v)>.5)rows.push({label:R.debt,value:money354(v*(fxRate86('kr',s.country)||1))});} /* 502 по проверке: долг — сколько уйдёт на переезд; хранится в вонах, показ — в деньгах страны, где вы сейчас */
  return rows;
 }
 const so=z.solo;
 rows.push({label:R.now,value:fill354(U502.stage[so.k]||U502.stage.solo,o)});
 rows.push({label:R.agency,value:z.agency});
 rows.push({label:R.contract,value:fill354(U354.contract,{D:date354(so.until)})});
 const h=hours354(shown354());if(h>0)rows.push({label:R.week,value:h+' ч'});
 return rows;
}
function mine502(z){return on502()&&!!z&&(z.stage==='fmove'&&fr502(z)||soloNow502(z));}
if(B502.idolRows354)idolRows354=function(z,...a){
 const rows=mine502(z)?rows502(z):B502.idolRows354.call(this,z,...a);
 try{
  if(on502()&&fr502(z)&&['trainee','debut','artist'].includes(z.stage)&&!soloNow502(z)){
   const lg=(typeof country16==='object'&&country16.kr?.[0])||'ko',v=Math.floor(fin354(s.path16?.languages?.[lg]));
   rows.push({label:U502.rows.from,value:U502.from});
   if(typeof lang16==='object'&&lang16[lg])rows.push({label:U502.rows.lang,value:String(v)+' из 6'});
  }
 }catch(e){console.error(e);}
 return rows;
};
if(B502.idolMenu354)idolMenu354=function(...a){
 const z=z354();if(!mine502(z))return B502.idolMenu354.apply(this,a);
 const rows=rows502(z),opts=[{label:U354.close,fn:()=>{}}];
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'idol354',area:U354.area,title:U354.title,h2:'hide',build:()=>({rows,need:[],more:[],main:[],foot:[U354.close],text:false,sub:''})};
  try{return show(U354.title,'',opts);}finally{nextCard273=null;}
 }
 return show(U354.title,rows.map(r=>r.label+': '+r.value).join('\n'),opts);
};
window.idolMenu354=idolMenu354;

// ---------- Подписи: неделя, «Обязательства», строки «Финансов» ----------
function label502(z){return fill354(U502.week[z.solo.k]||U502.week.solo,o502(z));}
if(B502.week276)week276=function(...a){
 const w=B502.week276.apply(this,a);
 try{const z=z354();if(soloNow502(z)&&on502()&&w&&Array.isArray(w.lines)){const l=w.lines.find(x=>x.key==='idol354');if(l)l.label=label502(z);}}catch(e){console.error(e);}
 return w;
};
if(B502.items27576)items27576=function(...a){
 const out=B502.items27576.apply(this,a);
 try{
  const z=z354();
  if(soloNow502(z)&&on502()&&Array.isArray(out)){
   const it=out.find(x=>x&&x.key==='idol354');
   if(it){const C=U502.commit;it.label=label502(z);it.gives=C.giveSolo;it.lost=[C.lostSolo];it.out=0;it.exit=null;it.hint=(it.parts||[]).join(' · ');}
  }
 }catch(e){console.error(e);}
 return out;
};
function relabel502(L){
 try{
  const z=z354();if(!L||!soloNow502(z)||!on502())return L;
  const it=(L.inc||[]).find(x=>x.id==='idol354');
  if(it){it.label=fill354(U502.inc[z.solo.k]||U502.inc.solo,o502(z));it.note=U502.incNote;}
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;lifestyleBase282.lines27514=function(...x){return relabel502(b.apply(this,x));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...x){return relabel502(b.apply(this,x));};}

// ---------- Финал 309 ----------
if(B502.facts309)facts309=function(L,...a){
 const out=B502.facts309.call(this,L,...a);
 try{
  const Z=L?.H?.idol;if(!Z||Z.v!==354||L.child||!Array.isArray(out))return out;
  const mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  let add=false;
  if(Z.solo?.k502){const B=Z.endG502?.B||Z.g?.name||'';if(B){out.push(mk(L.H.gender==='f'?'idolSolo502f':'idolSolo502',1,fill354(U502.fact.solo,{B}),2.7));add=true;}}
  if(Z.fr502?.t2!=null){out.push(mk('idolForeign502',1,U502.fact.foreign,1.8));add=true;}
  if(add)out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
try{if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const x of U502.titles)if(!finaleTitles309.some(y=>y.f===x.f&&y.t===x.t))finaleTitles309.push(x);}catch(e){console.error(e);}
