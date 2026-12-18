'use strict';
// 367 «Айдол: Япония» — вторая пачка пути айдола (просьба владелицы №89) на движке 354: то же одно состояние s.idol
// (z.cc==='jp'), те же окна очереди 'idol354'/'idolx354' (сцены — ключи j… и pa0j…, тексты — idol367-data.js, при
// загрузке добавляются в idol354T.sc), те же деньги (строки, monthlyBudget, зачисление — inc354/pay354, здесь для jp —
// inc367/pay367), та же карточка «Агентство и сцена». Отличия Японии:
// 1. Вход — визитка на станции, объявление о прослушивании (подаёте сами) или отбор на телешоу (via: scout/self/tv).
// 2. Ученик агентства: уроки после школы (10 ч в неделю, «школа на первом месте» — 7), живёте дома, долга за обучение
//    нет. Место на оценке и отбор в основной состав — чистый шаг trStep367 (тот же у стенда sim367).
// 3. Участник группы: доход меньше и ровнее (доля [.3; .55] средней месячной зарплаты), небольшой долг за первый концерт
//    гасится долей .3; встречи с фанатами раз в полгода; правило «без отношений» — с первого концерта до выпуска,
//    фото с партнёром — чаще и жёстче.
// 4. Выпуск вместо распада: с 22 лет раз в год окно «Выпуск?», с 28 — дату назначает агентство; выпускной концерт —
//    сольная карьера / кино / телевидение (шанс на кнопке = исход) или обычная жизнь. После выпуска — договор на 3–8 лет.
// 5. Службы нет (ct-06 у Японии не приходит: idolSvc354 — только Корея).
// 6. Сторона родителя — pa0j1…pa0j3 (ребёнок 11–16 в Японии), его путь — p.idol354 {cc:'jp', st:'jtrainee'…}.
// Под navigator.webdriver без window.__idol367On (и __idol354On) всё выключено. Отрисовка не пишет; случайные числа игры не
// тратятся (h2752; новые люди — calm354).

const B367={};
for(const k of ['scoutMonth354','trainMonth354','debutMonth354','artistMonth354','exMonth354','def354','inc354','pay354','hours354',
 'idolRows354','idolMenu354','carry354','carryInit354','month354','week276','items27576','facts309'])
 B367[k]=typeof window[k]==='function'?window[k]:null;
const C367=idol367Cfg,T367=idol367T,SC367=idol367T.sc,U367=idol367T.ui,A367=idol367T.add;
Object.assign(idol354T.sc,SC367);
for(const k of ['jau01','jau0s','jau0t','jau02','jau03','jtr01','jtr09','jdb03','jct01','jct03','jsc01','jsc02','jgr01','jgr02','pa0j1','pa0j2','pa0j3'])chain354.add(k);

function on367(){try{return on354()&&(!wd354()||!!window.__idol367On);}catch(e){return false;}}
function jp367(z){return !!z&&z.cc==='jp';}
function h367(k){return h354('367|'+k);}
function r2_367(x){return Math.round(x*100)/100;}
// 367.1: «в мае 2040» — предложный, как svcFrom 354; без 333 — прежняя дата.
function dIn367(t){try{if(typeof ymLabel333==='function'&&typeof tickYM333==='function')return ymLabel333(tickYM333(t),'in');}catch(e){}return date354(t);}
// 367.1: тик, когда месяц впервые видит возраст G.force (дата выпуска по агентству) — одна чистая функция для месяца,
// дохода, часов и долга. Внутри хода месяца (inMonth307) текущий тик ещё идёт с прежним месяцем; между ходами следующий
// тик — с нынешним. День рождения — в конце тика, после которого месяц становится s.birthMonth (clock.js).
function forceT367(){
 const G=C367.grad,T=fin354(s?.clock?.ticks),bm=fin354(s?.birthMonth,0),inT=typeof inMonth307==='function'&&inMonth307();
 let t=inT?T:T+1,mt=fin354(s?.clock?.month),age=fin354(s?.age);
 for(let i=0;i<12*40;i++){if(age>=G.force)return t;if((mt+1)%12===bm)age++;t++;mt=(mt+1)%12;}
 return t;
}
// Дата выпуска: своя (z.gradAt) или по агентству — что раньше. Хранимая z.forceT ставится при первом концерте.
function forceGrad367(z){const f=z?.forceT;if(f==null)return null;return f+span354(C367.grad.after[0],C367.grad.after[1],z.sk+'|gf');}
function gradAt367(z){const a=z?.gradAt,b=forceGrad367(z);return a==null?b:b==null?a:Math.min(a,b);}

// ---------- Вход ----------
function scout367(t){
 const cc=s.country,C=country354(cc),S=C367.scout;
 if(C.path!=='yes'||s.age<C.age[0]||s.age>C.age[1])return;
 if(!parents354().length)return;
 const z0=z354();
 if(z0&&(z0.scouts>=S.max||t-fin354(z0.last,-999)<S.gap))return;
 const w=interest354();if(!(w>0)||waiting354())return;
 if(h367('scout|'+t)>=S.p*w*freq354())return;
 const z=z0&&z0.stage==='none'?Object.assign(z0,newZ354(t),{scouts:z0.scouts,hist:z0.hist||[]}):newZ354(t);
 z.scouts=fin354(z.scouts)+1;z.last=t;s.idol=z;
 const u=h367('via|'+z.sk),via=u<S.via[0]?'scout':u<S.via[1]?'self':'tv';
 z.au={n:0,pf:h354('scoutg|'+z.sk)<.5?1:0,via};
 const k=via==='scout'?'jau01':via==='self'?'jau0s':'jau0t';
 push354(k);wait354(z,k);
}
function via367(z){return z?.au?.via==='tv'?2:z?.au?.via==='self'?1:0;}
function allow367(z,P1,P2){
 const A=C367.au.allow,add=z?.au?.asked?C367.au.asked:0,one=p=>fin354(A[stance354(p)],A._)+add,ps=[P1,P2].filter(Boolean);
 return ps.length?ps.reduce((n,p)=>n+one(p),0)/ps.length:A._+add;
}
function au03p367(z,i){
 const C=C367.au,tau=talent354(z),mus=!!(s.hobbies?.music);
 let p=(C.pass[0]+C.pass[1]*Math.max(0,tau-.3))*C.btn[i]*(z.au?.via==='tv'?C.tv:1);
 if(i===0)p*=mus?1.1:.9;
 return r2_354(Math.min(.9,p));
}
function au03pick367(z,i){
 const p=au03p367(z,i),n=fin354(z.au.n)+1,u=h354(z.sk+'|jau03|'+n+'|'+i);z.au.n=n;
 if(u<p){rec354(SC367.jau03.r[0]);next354(z,'jtr01',t354()+1);}
 else{rec354(SC367.jau03.r[1]);endAu354(z);mood354(-2);}
 put354('jau03',u<p?'pass':'fail',SC367.jau03.b[i][0],[]);
}

// ---------- Ученик агентства ----------
function mkPerson367(key,age,bond,extra){
 return calm354(key,()=>{
  const p=person('Знакомый',Math.max(11,Math.round(age)),s.gender==='f'?'f':'m','jp');
  try{enrichPerson(p);}catch(e){}
  p.role='Знакомый';p.country='jp';p.city18=typeof residenceCity==='function'?residenceCity():null;
  p.bond=bond;p.lastBond=bond;if(p.inner)p.inner.affection=bond;Object.assign(p,extra||{});
  try{if(typeof assignPortrait33==='function')assignPortrait33(p);}catch(e){}
  s.people.push(p);return p;
 });
}
function jpName367(key,g){return calm354(key,()=>{try{return name('jp',g);}catch(e){return 'Сато';}});}
function startLesson367(z,t,school){
 const C=C367.tr;
 z.stage='trainee';z.tau=talent354(z);
 z.rank=Math.round(cl354(C.r0[0]+C.r0[1]*z.tau+(h354(z.sk+'|r0')-.5)*C.r0[2],0,100)*10)/10;
 z.Z=span354(C.z[0],C.z[1],z.sk+'|Z');z.place0=place354(z);
 z.tr={sign:t,lu:t+span354(C.lu0[0],C.lu0[1],z.sk+'|lu0'),ren:t+12,res:0,school:school?1:0};
 z.contract={kind:'trainee',from:t};z.debt=0;z.trM=0;
 const p=mkPerson367('room|'+z.sk,s.age+span354(-1,1,z.sk+'|ra'),40,{idol354:{room:1,a:z.agency,B:pick354(idol367Groups,z.sk+'|rB')}});
 z.room=p.id;
 const mf=h354(z.sk+'|mg')<.5?1:0;
 z.mgr={name:jpName367('mgr|'+z.sk,mf?'f':'m'),f:mf};
 z.list=[jpName367('l1|'+z.sk,s.gender),jpName367('l2|'+z.sk,s.gender)].map(n=>String(n).split(' ')[0]);
}
function gate367(z,school,go){
 const h=school?C367.tr.hoursSchool:C367.tr.hours;
 if(typeof gate276!=='function'||gate276({label:fill354(U367.week.trainee),hours:h,area:'plans',go,back:()=>{next354(z,'jtr01',t354()+1);}}))go();
}
// Чистый шаг месяца ученика (у стенда — на копии): ранг, отбор в основной состав, продление договора.
function trStep367(z,t,ctx){
 const C=C367.tr,T=z.tr,ev={};
 const tgt=C.target[0]+C.target[1]*fin354(z.tau,.5)+(fin354(T.extra,-1)>=t?C.extra:0)-(T.school?C.school:0)-(fin354(ctx.fat)>=80?C.tired:0);
 z.rank=Math.round(cl354(fin354(z.rank,40)+C.k*(tgt-fin354(z.rank,40))+(h354(z.sk+'|r|'+t)-.5)*C.noise,0,100)*10)/10;
 if(t===T.lu){
  if(fin354(ctx.age)>=C.debAge){
   const x=Math.max(0,(z.rank-C.cut)/(100-C.cut)),p=Math.min(.9,C.pb*Math.pow(x,C.pe)+(T.res?C.res:0)),u=h354(z.sk+'|lu|'+t);
   ev.lu=u<p?'sel':u<p+C.pres?'res':'out';T.res=ev.lu==='res'?1:0;ev.p=p;
  }
  T.lu=t+span354(C.lu[0],C.lu[1],z.sk+'|lu2|'+t);
 }
 if(t===T.ren&&ev.lu!=='sel'){
  let ok;
  if(fin354(ctx.age)>=C.age+(T.res?1:0)){ok=false;ev.why='age';}
  else ok=h354(z.sk+'|ren|'+t)<(T.dec&&T.dec.t===t?T.dec.p:renewP367(z.rank));
  ev.ren=ok?'ok':'no';T.dec=null;T.ren=t+12;
 }
 return ev;
}
function renewP367(r){for(const [lim,p] of C367.tr.drop)if(r<lim)return 1-p;return 1;}
function sim367(key,o={}){
 const tau=o.tau??(.3+.45*h354('simtau|'+key)+.1*h354('simtau2|'+key));
 let age=o.age??(11+Math.floor(h354('simage|'+key)*6)+h354('simage2|'+key)),t=1000;
 const C=C367.tr,z={sk:'sim367|'+key,tau,rank:C.r0[0]+C.r0[1]*tau+(h354('simr|'+key)-.5)*C.r0[2],tr:{sign:t,lu:t+span354(C.lu0[0],C.lu0[1],'simlu367|'+key),ren:t+12,res:0,school:o.school?1:0}};
 for(let m=1;m<=180;m++){
  t++;age+=1/12;
  const ev=trStep367(z,t,{age,fat:0});
  if(ev.lu==='sel')return {deb:1,m,age:Math.round(age*10)/10};
  if(ev.ren==='no')return {deb:0,m,age:Math.round(age*10)/10,why:ev.why||'ren'};
 }
 return {deb:0,m:180};
}
function lessonMonth367(z,t){
 const C=C367.tr,T=z.tr;
 if(s.country!==z.cc)return endTrainee354(z,'moved',A367.moved);
 z.trM=fin354(z.trM)+1;
 const p0=place354(z),ev=trStep367(z,t,{age:s.age,fat:s.clock?.fatigue});
 z.place0=p0;
 if(!T.school&&s.school&&Number.isFinite(s.school.grades)&&(t-T.sign)%6===0)s.school.grades=cl354(s.school.grades-1,0,100);
 const rp=person354(z.room);if(rp&&!rp.idol354?.left)rp.bond=Math.min(100,fin354(rp.bond)+1);
 if(ev.lu){
  const B=pick354(idol367Groups.filter(n=>n!==rp?.idol354?.B),z.sk+'|B|'+t);
  if(ev.lu==='sel'){rec354(SC367.jdb01.r[0],{B});startDebut367(z,t,B);}
  else rec354(SC367.jdb01.r[ev.lu==='res'?2:1],{B});
  push354('jdb01',{res:ev.lu,B});
  if(ev.lu==='sel')return;
 }
 if(ev.ren==='ok')rec354(SC367.jtr09.r[0]);
 else if(ev.ren==='no')return endTrainee354(z,ev.why==='age'?'age':'ren',ev.why==='age'?A367.age:SC367.jtr09.r[1]);
 if(t===T.ren-1&&z.rank<C.renewAsk&&s.age<C.age)push354('jtr09',{r:T.ren,p:renewP367(z.rank)});
 if(waiting354())return;
 const tried=z.tried??={},S=C.scenes,ago=k=>t-fin354(tried[k],-999);
 if(tried.jtr02==null&&t>T.sign){push354('jtr02');return;}
 if((t-T.sign)%S.jtr03===0&&ago('jtr03')>=S.jtr03){push354('jtr03',{x:place354(z),d:Math.sign(p0-place354(z))});return;}
 if(s.age<18&&s.school&&!T.school&&ago('jtr04')>=S.jtr04&&h367(z.sk+'|jtr04|'+t)<.25){push354('jtr04');return;}
 if(tried.jtr05==null&&rp&&!rp.idol354?.left&&t-T.sign>=6&&h367(z.sk+'|jtr05|'+t)<S.jtr05){push354('jtr05');return;}
}

// ---------- Основной состав и первый концерт ----------
function startDebut367(z,t,B){
 const C=C367.deb;
 z.stage='debut';z.deb={sel:t,at:t+span354(C.prep[0],C.prep[1],z.sk+'|prep')};
 const g={name:B,t0:null,m:[],mx:[]};z.g=g;
 for(let i=0;i<4;i++){
  const p=mkPerson367('mem|'+z.sk+'|'+i,Math.max(13,s.age+span354(-2,3,z.sk+'|ma|'+i)),40+span354(0,20,z.sk+'|mb|'+i),{});
  p.idol354={g:B};g.m.push(p.id);
 }
 z.trMdeb=z.trM;
 (z.hist??=[]).push({k:'sel',t,B});
 put354('jdb01','sel',B,[]);
}
function debutMonth367(z,t){
 if(s.country!==z.cc)return endTrainee354(z,'moved',A367.moved);
 if(t>=z.deb.at&&!waiting354('jdb03')&&!z.wait&&!z.next){push354('jdb03');wait354(z,'jdb03');}
}
function debut367(z,t,i){
 const C=C367.deb,P=C367.pop,[sh,fl]=C.btn[i]||C.btn[3],u=h354(z.sk+'|jdb03|'+i),res=u<sh?0:u>1-fl?2:1;
 let p0=P.p0[0]+P.p0[1]*h354(z.sk+'|p0')+(res===0?.12:res===2?-.08:0)+(fin354(z.tau,.5)-.5)*.15;
 z.g.p0=Math.round(cl354(p0,.15,1.1)*1000)/1000;z.g.t0=t;z.g.res=res;
 z.stage='artist';z.dt=t;z.got=t;z.take=C367.money.take;
 z.debt=Math.round((fin354(z.debt)+C367.money.debut*costY354(z.cc))*100)/100;
 z.contract={kind:'artist',from:t,until:null,dec:null,frz:0};
 z.ban={t};z.debRes=res;z.forceT=forceT367();
 rec354(SC367.jdb03.r[0],{V:SC367.jdb03.V[res]});
 fat354(i===0?8:3);mood354(res===0?5:res===2?-3:2);
 next354(z,'jct01',t+1);
 (z.hist??=[]).push({k:'deb',t,res});
}

// ---------- Группа: популярность, доход, долг ----------
function pop367(t,z=z354()){
 const g=z?.g;if(!g||!(fin354(g.t0,-1)>=0)||t<=g.t0)return 0;
 const m=t-g.t0,P=C367.pop;
 let v=fin354(g.p0)*Math.max(.5,1+P.grow*Math.min(1,m/24)-Math.max(0,m-P.late[0])/P.late[1]);
 for(const x of (g.mx||[]))if(t>x.t&&t<=x.u)v*=x.k;
 return Math.max(0,Math.round(v*1000)/1000);
}
function inc367(t,z=z354()){
 if(!z||z.stage!=='artist'||!on367()||!z.g)return 0;
 if(s.country!==z.cc||t<=z.g.t0)return 0;
 if(paused354(t,z))return 0;
 const W=wageAt354(z.cc,t),so=z.solo;
 if(so){
  if(t<so.t0||t>so.until)return 0;
  const [a,b]=C367.grad.inc[so.k]||C367.grad.inc.solo;
  return Math.round((a+b*fin354(so.p))*W*100)/100;
 }
 {const ga=gradAt367(z);if(ga!=null&&t>ga)return 0;}
 const [a,b]=C367.money.inc;
 return Math.round((a+b*pop367(t,z))*W*100)/100;
}
function pay367(t,z=z354()){
 if(!z||!(fin354(z.debt)>0)||z.stage!=='artist')return 0;
 const take=fin354(z.take,C367.money.take);let d=fin354(z.debt);
 for(let k=fin354(z.dt,t-1)+1;k<t;k++){d-=Math.min(d,take*inc367(k,z));if(d<=.005)return 0;}
 return Math.round(Math.min(d,take*inc367(t,z))*100)/100;
}
function hours367(t,z){
 if(!z||!on367()||s.dead)return 0;
 const C=C367.tr;
 if(z.stage==='trainee')return (z.tr?.school?C.hoursSchool:C.hours)+(fin354(z.tr?.extra,-1)>=t?C.extraH:0);
 if(z.stage==='debut')return C.hours;
 if(z.stage==='artist'&&s.country===z.cc&&!paused354(t,z)){
  const so=z.solo;
  if(so)return t>=so.t0&&t<=so.until?fin354(C367.grad.hours[so.k],18):0;
  {const ga=gradAt367(z);if(ga!=null&&t>ga)return 0;}
  return C367.artist.hours;
 }
 return 0;
}

// ---------- Месяц артиста ----------
function gradOdds367(z,i){
 const G=C367.grad,k=['solo','actor','host'][i],pp=pop367(fin354(gradAt367(z),t354()),z);
 let p=G.odds[k]*(.6+.8*Math.min(1.2,pp))*(.85+.3*fin354(z.tau,.5));
 if(z.gradWhy==='scandal')p*=G.scandal;
 return r2_354(cl354(p,.05,.9));
}
function artistMonth367(z,t){
 const g=z.g;
 if(s.country!==z.cc){z.abroad=fin354(z.abroad)+1;if(z.abroad>=2)return endArtist354(z,'moved',A367.movedArt);}else z.abroad=0;
 if(z.pause?.why==='scandal'&&z.pause.until!=null&&t>z.pause.until)z.pause=null;
 if(fin354(z.debt)<=.5&&fin354(z.paid)>0&&!z.debtRec){z.debtRec=t;rec354(A367.debtClosed);}
 const so=z.solo;
 if(so){if(t>so.until)return endArtist354(z,'soloEnd',A367.soloEnd);return;}
 if(z.gradAt!=null){if(t>=z.gradAt&&!waiting354('jgr02')&&!z.wait){push354('jgr02');wait354(z,'jgr02');}return;}
 if(z.forceT==null)z.forceT=forceT367(); /* старое состояние без даты */
 if(t>=z.forceT){
  z.gradAt=forceGrad367(z);z.gradWhy='force';
  rec354(A367.gradForce,{D:dIn367(z.gradAt)});put354('jgr01','force',A367.gradForce[1],[]);return;
 }
 if(paused354(t,z)||waiting354())return;
 const G=C367.grad,tried=z.tried??={};
 if(tried.jct03==null&&s.age>=14&&t>=g.t0+2){push354('jct03');return;}
 if(s.age>=G.age&&t-fin354(z.grLast,-999)>=12){
  z.grLast=t;
  const p=G.p[Math.min(G.p.length-1,Math.max(0,s.age-G.age))]+(z.grTalk?G.talk:0);
  if(h367(z.sk+'|gr|'+t)<p){push354('jgr01');wait354(z,'jgr01');return;}
 }
 const S=C367.artist.sc;
 if(t-fin354(z.scLast,-999)>=S.gap&&t-g.t0>=6){
  const P=s.age>=16&&typeof currentPartner==='function'?currentPartner():null;
  const rate=S.rate*(P?S.partner*(z.flags?.secret?S.secret:1):1);
  if(h367(z.sk+'|sc|'+t)<rate/12*(.5+pop367(t,z))*freq354()){
   const k=P?'jsc01':s.age>=14?'jsc02':null;
   if(k){z.scLast=t;z.sc={k,t,pid:P?.id??null};push354(k);wait354(z,k);return;}
  }
 }
 if(t>g.t0+2&&(t-g.t0)%C367.artist.hs===0){push354('jhs01');return;}
}

// ---------- Бывший участник и ученик (с 18 лет) ----------
function exMonth367(z,t){
 if(s.age<18||!z.end||waiting354())return;
 if(t-fin354(z.exLast,-999)<C367.ex.gap)return;
 if(h367(z.sk+'|ex|'+t)>=C367.ex.p*freq354())return;
 const seen=z.seen||{},list=[];
 if(seen.jex01==null)list.push('jex01');
 if(seen.jex02==null&&meetCand354(z))list.push('jex02');
 if(seen.jex03==null&&(z.end.B||z.g?.name)&&z.end.stage==='artist')list.push('jex03');
 if(seen.jex04==null&&exWho367())list.push('jex04');
 if(!list.length)return;
 z.exLast=t;push354(pick354(list,z.sk+'|exk|'+t));
}
function exWho367(){
 const P=typeof currentPartner==='function'?currentPartner():null;if(P)return P;
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Ребенок'&&p.age>=8&&(typeof childLocal55!=='function'||childLocal55(p)))[0]||null;
}

// ---------- Сторона родителя ----------
function kids367(){
 if(!s||s.age<25||s.country!=='jp')return [];
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Ребенок'&&p.age>=11&&p.age<=16&&p.country==='jp'&&(typeof childLocal55!=='function'||childLocal55(p)));
}
function kidSign367(p,t){
 const v=p.idol354,C=C367.pa;v.st='jtrainee';v.t0=t;v.end=t+span354(C.trainee[0],C.trainee[1],'367paend|'+p.id);
 v.deb=h367('padeb|'+p.id)<C.deb?1:0;v.B=pick354(idol367Groups,'367paB|'+p.id);v.call=t+span354(C.call[0],C.call[1],'367pac|'+p.id);
}
function paMonth367(t){
 const C=C367.pa;
 for(const p of (s.people||[])){
  const v=p?.idol354;if(!v||v.cc!=='jp'||v.st!=='jtrainee')continue;
  if(p.alive===false||p.country!=='jp'||!kidOf354(p)){v.st='done';continue;}
  if(v.call!=null&&t>=v.call&&!v.called){v.called=t;if(h367('pacall|'+p.id)<C.callP&&!waiting354())push354('pa0j3',{n:p.id});}
  if(t>=v.end){v.st='done';v.endT=t;rec354(v.deb?A367.kidDeb:A367.kidHome,{P:p,B:v.B,A:v.a});}
 }
 if(waiting354())return;
 for(const p of kids367()){
  if(p.idol354||!kidWants354(p))continue;
  if(h367('pa|'+p.id+'|'+t)<C.p*freq354()){p.idol354={st:'ask',cc:'jp',t0:t,a:pick354(idol354Country.jp.agencies,'367paag|'+p.id)};push354('pa0j1',{n:p.id});return;}
 }
}

// ---------- Ответ по умолчанию (сцена не открылась) ----------
function def367(z,k){
 const t=t354();
 if(['jau01','jau0s','jau0t','jau02'].includes(k))return endAu354(z);
 if(k==='jau03')return au03pick367(z,3);
 if(k==='jtr01'){startLesson367(z,t,0);rec354(SC367.jtr01.r[0]);return;}
 if(k==='jdb03')return debut367(z,t,3);
 if(k==='jct01')return rec354(SC367.jct01.r[0]);
 if(k==='jct03'){(z.ban??={t}).acc=1;return;}
 if(k==='jsc01'||k==='jsc02')return mx354(z,.85,12);
 if(k==='jgr02'){z.g.gradT=t;rec354(SC367.jgr02.r[2]);return endArtist354(z,'grad');}
}

// ---------- Окна ----------
const W367={
 jau01:(q,z)=>{const o={pf:z.au?.pf},S=SC367.jau01,go=()=>{rec354(S.r[0],o);next354(z,'jau02',t354()+1);};return {o,opts:[
  o354('jau01',0,o,()=>{go();put354('jau01','take',S.b[0][0],[S.b[1][0]]);}),
  o354('jau01',1,o,()=>{rec354(S.r[1],o);endAu354(z);put354('jau01','no',S.b[1][0],[S.b[0][0]]);}),
  o354('jau01',2,o,()=>{z.au.asked=1;go();})]};},
 jau0s:(q,z)=>{const o={},S=SC367.jau0s,go=()=>{rec354(S.r[0],o);next354(z,'jau02',t354()+1);};return {o,opts:[
  o354('jau0s',0,o,()=>{go();put354('jau0s','apply',S.b[0][0],[S.b[1][0]]);}),
  o354('jau0s',1,o,()=>{rec354(S.r[1],o);endAu354(z);}),
  o354('jau0s',2,o,()=>{z.au.pair=1;mood354(1);go();})]};},
 jau0t:(q,z)=>{const o={},S=SC367.jau0t,go=()=>{rec354(S.r[0],o);next354(z,'jau02',t354()+1);};return {o,opts:[
  o354('jau0t',0,o,()=>{go();put354('jau0t','tv',S.b[0][0],[S.b[1][0]]);}),
  o354('jau0t',1,o,()=>{rec354(S.r[1],o);endAu354(z);}),
  o354('jau0t',2,o,()=>{z.au.asked=1;go();})]};},
 jau02:(q,z)=>{
  const ps=parents354(),P1=ps[0],P2=ps[1];if(!P1)return null;
  const S=SC367.jau02,o={P:P1,R:P1,R2:P2,V:S.V[via367(z)]},C=C367.au,p=allow367(z,P1,P2);
  const pp=Math.min(.95,p+C.promise),pf=Math.min(.9,C.force+p/3);
  const go=(x,i,strain,promise)=>()=>{
   const ok=h354(z.sk+'|jau02|'+i)<r2_354(x);
   if(strain)for(const P of ps.slice(0,2))rel354(P,{strain:ok?4:8},'jau02');
   if(ok){if(promise)z.au.promise=1;rec354(S.r[0],o);next354(z,'jau03',t354()+1);}else{rec354(S.r[1],o);endAu354(z);mood354(-3);}
  };
  return {o,text:P2?S.x:S.xOne,opts:[
   o354('jau02',0,o,go(p,0),{sfx:sfx354('allow',p)}),
   o354('jau02',1,o,go(pp,1,false,true),{sfx:sfx354('allow',pp)}),
   o354('jau02',2,o,go(pf,2,true),{sfx:sfx354('allow',pf)}),
   o354('jau02',3,o,()=>{rec354(S.r[2],o);endAu354(z);})]};},
 jau03:(q,z)=>{const o={V:fill354(SC367.jau03.V[z.au?.via==='tv'?1:0],{})};return {o,opts:[0,1,2,3].map(i=>o354('jau03',i,o,()=>au03pick367(z,i),{sfx:sfx354('pass',au03p367(z,i))}))};},
 jtr01:(q,z)=>{
  const ps=parents354(),o={R:ps[0],P:ps[0]},S=SC367.jtr01;
  const text=ps[0]?S.x:S.x.replace('В переговорной сидите вы и {r}. Менеджер объясняет','В переговорной менеджер объясняет');
  return {o,text,opts:[
   o354('jtr01',0,o,()=>gate367(z,0,()=>{startLesson367(z,t354(),0);rec354(S.r[0],o);put354('jtr01','sign',S.b[0][0],[S.b[2][0]]);})),
   o354('jtr01',1,o,()=>gate367(z,1,()=>{startLesson367(z,t354(),1);rec354(S.r[0],o);put354('jtr01','school',S.b[1][0],[S.b[0][0]]);})),
   o354('jtr01',2,o,()=>{rec354(S.r[1],o);endAu354(z);put354('jtr01','no',S.b[2][0],[S.b[0][0]]);})]};},
 jtr02:(q,z)=>{if(z?.stage!=='trainee')return null;const p=person354(z.room);if(!p)return null;const o={P:p},S=SC367.jtr02;return {o,opts:[
  o354('jtr02',0,o,()=>{z.rank=cl354(fin354(z.rank)+1,0,100);fat354(3);rec354(S.r[0],o);}),
  o354('jtr02',1,o,()=>{rel354(p,{affection:6,trust:2},'jtr02');rec354(S.r[0],o);}),
  o354('jtr02',2,o,()=>mood354(1))]};},
 jtr03:(q,z)=>{
  if(z?.stage!=='trainee')return null;
  const S=SC367.jtr03,d=q.d>0?0:q.d<0?2:1,X=place354(z),Z=z.Z,o={N:z.list?.[0]||'',K:z.list?.[1]||'',X,Z,V:S.V[d]};
  const R=()=>rec354(S.r[0],o);
  /* 369: на первом и втором месте — свой текст */
  return {o,text:X===1?S.x1:X===2&&o.N?S.x2:S.x,opts:[
   o354('jtr03',0,o,()=>{const go=()=>{z.tr.extra=t354()+3;R();};if(typeof gate276!=='function'||gate276({label:U367.extraLabel,hours:C367.tr.extraH,area:'plans',go,back:R}))go();}),
   o354('jtr03',1,o,()=>{z.rank=cl354(fin354(z.rank)+2,0,100);mood354(-1);R();}),
   o354('jtr03',2,o,()=>R()),
   o354('jtr03',3,o,()=>{mood354(1);for(const P of parents354())rel354(P,{affection:1},'jtr03');R();})]};},
 jtr04:(q,z)=>{if(z?.stage!=='trainee')return null;
  const o={},S=SC367.jtr04,G=d=>{if(s.school&&Number.isFinite(s.school.grades))s.school.grades=cl354(s.school.grades+d,0,100);};
  return {o,opts:[
   o354('jtr04',0,o,()=>{G(4);z.rank=cl354(fin354(z.rank)-3,0,100);rec354(S.r[0],o);}),
   o354('jtr04',1,o,()=>{G(-3);z.rank=cl354(fin354(z.rank)+2,0,100);rec354(S.r[1],o);}),
   o354('jtr04',2,o,()=>{z.tr.school=1;}),
   o354('jtr04',3,o,()=>{if(h354(z.sk+'|jtr04|'+t354())<.4)G(2);fat354(8);},{roll:1})]};},
 jtr05:(q,z)=>{if(z?.stage!=='trainee')return null;
  const p=person354(z.room);if(!p||p.idol354?.left)return null;
  const o={P:p},S=SC367.jtr05,go=d=>()=>{p.idol354.left=t354();p.idol354.deb=null;if(d)rel354(p,d,'jtr05');rec354(S.r[0],o);};
  return {o,opts:[o354('jtr05',0,o,go({affection:4})),o354('jtr05',1,o,go({trust:2})),o354('jtr05',2,o,go(null))]};},
 jtr09:(q,z)=>{
  if(t354()>=fin354(q.r)||z.stage!=='trainee')return null;
  const K=z.mgr||{name:'',f:0},o={K:K.name,pf:K.f},S=SC367.jtr09,p0=fin354(q.p,renewP367(z.rank));
  const dec=(p,f)=>()=>{z.tr.dec={t:q.r,p:r2_354(p)};f&&f();};
  return {o,opts:[
   o354('jtr09',0,o,dec(Math.min(.95,p0+.15),()=>{z.tr.extra=t354()+3;}),{sfx:sfx354('renew',Math.min(.95,p0+.15))}),
   o354('jtr09',1,o,dec(Math.min(.95,p0+.1)),{sfx:sfx354('renew',Math.min(.95,p0+.1))}),
   o354('jtr09',2,o,()=>{endTrainee354(z,'self',S.r[2],o);put354('jtr09','self',S.b[2][0],[S.b[0][0]]);}),
   o354('jtr09',3,o,dec(p0),{sfx:sfx354('renew',p0)})]};},
 jdb01:(q,z)=>{
  const S=SC367.jdb01,res=q.res||'out',i=res==='sel'?0:res==='res'?2:1,o={B:q.B,V:S.V[i]},ms=members354(z);
  return {o,opts:[
   o354('jdb01',0,o,()=>{for(const P of parents354())rel354(P,{affection:2},'jdb01');}),
   o354('jdb01',1,o,()=>{if(res==='sel')for(const p of ms)rel354(p,{affection:3},'jdb01');else mood354(-1);}),
   o354('jdb01',2,o,()=>{mood354(1);fat354(3);})]};},
 jdb03:(q,z)=>{
  if(z.stage!=='debut')return null;
  const o={P:members354(z)[0]},C=C367.deb;
  return {o,opts:[0,1,2,3].map(i=>o354('jdb03',i,o,()=>debut367(z,t354(),i),{sfx:sfx354('shine',(C.btn[i]||C.btn[3])[0])}))};},
 jct01:(q,z)=>{
  if(z.stage!=='artist')return null;
  const S=SC367.jct01,o={},law=C367.money.lawyer*costY354(z.cc),can=typeof expenseAvailable231==='function'?expenseAvailable231()>=law:fin354(s.cash)>=law;
  return {o,opts:[
   o354('jct01',0,o,()=>{rec354(S.r[0],o);put354('jct01','sign',S.b[0][0],[S.b[1][0]]);}),
   o354('jct01',1,o,()=>{if(typeof spend231==='function'&&!spend231(law,'Юрист'))return;z.take=C367.money.takeLaw;rec354(S.r[1],o);put354('jct01','lawyer',S.b[1][0],[S.b[0][0]]);},{sfx:money354(law),disabled:!can,why:can?undefined:U354.noMoney.lawyer}),
   o354('jct01',2,o,()=>{z.take=C367.money.takeFast;rec354(S.r[0],o);})]};},
 jct03:(q,z)=>{
  if(s.age<14||z.stage!=='artist')return null;
  const N=members354(z)[0],o={P:N},S=SC367.jct03,acc=()=>{(z.ban??={t:t354()}).acc=1;};
  return {o,opts:[
   o354('jct03',0,o,()=>{acc();rec354(S.r[0],o);}),
   o354('jct03',1,o,()=>{(z.flags??={}).secret=1;}),
   o354('jct03',2,o,()=>{acc();rec354(S.r[1],o);}),
   o354('jct03',3,o,()=>{acc();for(const p of members354(z))rel354(p,{trust:2},'jct03');rec354(S.r[0],o);})]};},
 jhs01:(q,z)=>{
  if(z.stage!=='artist'||z.solo)return null;
  const o={},S=SC367.jhs01,R=()=>rec354(S.r[0],o);
  return {o,opts:[
   o354('jhs01',0,o,()=>{fat354(8);mx354(z,1.03,6);R();}),
   o354('jhs01',1,o,()=>R()),
   o354('jhs01',2,o,()=>mx354(z,.98,6)),
   o354('jhs01',3,o,()=>{mood354(2);mx354(z,1.02,6);R();})]};},
 jsc01:(q,z)=>{
  if(s.age<16||z.stage!=='artist'||z.solo)return null;
  const P=person354(z.sc?.pid)||(typeof currentPartner==='function'?currentPartner():null);if(!P)return null;
  const o={P,N:given354(P)},S=SC367.jsc01;
  return {o,opts:[
   o354('jsc01',0,o,()=>{mx354(z,.82,12);rel354(P,{trust:3,strain:4},'jsc01');rec354(S.r[0],o);}),
   o354('jsc01',1,o,()=>{mx354(z,h354(z.sk+'|jsc01|'+t354())<.5?.95:.75,12);rel354(P,{strain:6},'jsc01');rec354(S.r[2],o);},{roll:1}),
   o354('jsc01',2,o,()=>{mx354(z,.92,12);rec354(S.r[3],o);try{if(typeof endPair27579==='function')calm354('jsc01|'+P.id+'|'+t354(),()=>endPair27579(P,'player'));}catch(e){console.error(e);}}),
   o354('jsc01',3,o,()=>{mx354(z,.9,6);z.gradAt=Math.min(t354()+2,fin354(forceGrad367(z),Infinity));z.gradWhy='scandal';rec354(S.r[1],o);put354('jsc01','grad',S.b[3][0],[S.b[0][0]]);})]};},
 jsc02:(q,z)=>{
  if(s.age<14||z.stage!=='artist'||z.solo)return null;
  const S=SC367.jsc02,o={V:pick354(S.V,z.sk+'|jsc02V|'+fin354(z.sc?.t))},P=C367.artist.sc;
  return {o,opts:[
   o354('jsc02',0,o,()=>{mx354(z,.95,6);rec354(S.r[0],o);}),
   o354('jsc02',1,o,()=>{mx354(z,h354(z.sk+'|jsc02|'+t354())<.5?1.03:.9,6);rec354(S.r[0],o);},{roll:1}),
   o354('jsc02',2,o,()=>{z.pause={why:'scandal',from:t354(),until:t354()+span354(P.pause[0],P.pause[1],z.sk+'|jscp')};rec354(S.r[1],o);})]};},
 jgr01:(q,z)=>{
  if(z.stage!=='artist'||z.solo||z.gradAt!=null)return null;
  const S=SC367.jgr01,G=C367.grad,ages=members354(z).map(p=>fin354(p.age)).filter(x=>x>0),o={X:plural354(s.age,U354.years),Z:plural354(ages.length?Math.min(...ages):s.age,U354.years)};
  /* 369: «Самым младшим» — без героя; нет других или не младше героя — без второй фразы */
  {const a=ages.length?Math.min(...ages):0;o.Y=a>0&&a<s.age?' Самым младшим в группе — '+o.Z+'.':'';}
  const stay=()=>rec354(S.r[1],o);
  return {o,opts:[
   o354('jgr01',0,o,()=>{z.gradAt=Math.min(t354()+span354(G.after[0],G.after[1],z.sk+'|ga|'+t354()),fin354(forceGrad367(z),Infinity));z.gradWhy='self';rec354(S.r[0],{D:dIn367(z.gradAt)});put354('jgr01','grad',S.b[0][0],[S.b[1][0]]);}),
   o354('jgr01',1,o,()=>{stay();put354('jgr01','stay',S.b[1][0],[S.b[0][0]]);}),
   o354('jgr01',2,o,()=>{z.grTalk=1;stay();}),
   o354('jgr01',3,o,()=>{for(const p of members354(z))rel354(p,{affection:2},'jgr01');stay();})]};},
 jgr02:(q,z)=>{
  if(z.stage!=='artist'||z.solo||z.gradAt==null)return null;
  const S=SC367.jgr02,G=C367.grad,o={};
  const pick=i=>()=>{
   const t=t354();z.g.gradT=t;
   if(i===3){rec354(S.r[2],o);endArtist354(z,'grad');put354('jgr02','life',S.b[3][0],[S.b[0][0]]);return;}
   const p=gradOdds367(z,i),u=h354(z.sk+'|jgr02|'+i),k=['solo','actor','host'][i];
   if(u<p){
    const pp=pop367(fin354(gradAt367(z),t),z);
    z.solo={k,t0:t+1,until:t+span354(G.years[0],G.years[1],z.sk+'|gy'),p:r2_354(cl354(.3+.5*Math.min(1.2,pp)+.2*(fin354(z.tau,.5)-.5),.2,1))};
    rec354(S.r[0],{V:fill354(S.V[i],{})});(z.hist??=[]).push({k:'grad',t,to:k});
   }else{rec354(S.r[1],{V:S.Vno[i]});endArtist354(z,'grad');}
   put354('jgr02',u<p?k:'no',S.b[i][0],[S.b[3][0]]);
  };
  return {o,opts:[0,1,2].map(i=>o354('jgr02',i,o,pick(i),{sfx:sfx354('ok',gradOdds367(z,i))})).concat([o354('jgr02',3,o,pick(3))])};},
 jex01:(q,z)=>{
  const S=SC367.jex01,i=z.end?.stage==='artist'?(['grad','soloEnd'].includes(z.end.why)?2:1):0,o={V:S.V[i]},R=()=>rec354(S.r[0],o);
  const kin=(s.people||[]).filter(p=>p&&p.alive!==false&&(p.role==='Партнер'||p.role==='Ребенок'));
  return {o,opts:[o354('jex01',0,o,()=>{mood354(1);R();}),o354('jex01',1,o,()=>{}),o354('jex01',2,o,()=>R()),
   o354('jex01',3,o,()=>{for(const p of kin)rel354(p,{affection:1},'jex01');R();},{hidden:!kin.length})]};},
 jex02:(q,z)=>{const p=meetCand354(z);if(!p)return null;const o={P:p},S=SC367.jex02,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('jex02',0,o,()=>{rel354(p,{affection:6,trust:3},'jex02');mood354(2);R();}),
  o354('jex02',1,o,()=>{rel354(p,{affection:3},'jex02');R();}),
  o354('jex02',2,o,()=>mood354(-1))]};},
 jex03:(q,z)=>{const B=z.end?.B||z.g?.name;if(!B)return null;const o={B,pf:h354(z.sk+'|jex03')<.5?1:0},S=SC367.jex03,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('jex03',0,o,()=>{mood354(2);R();}),o354('jex03',1,o,()=>{}),o354('jex03',2,o,()=>{mood354(1);R();})]};},
 jex04:(q,z)=>{const P=exWho367();if(!P)return null;const o={P},S=SC367.jex04,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('jex04',0,o,()=>{rel354(P,{trust:6,affection:3},'jex04');R();}),
  o354('jex04',1,o,()=>{rel354(P,{trust:2},'jex04');R();}),
  o354('jex04',2,o,()=>{})]};},
 pa0j1:(q,z)=>{
  const p=person354(q.n),v=p?.idol354;if(!p||v?.st!=='ask'||v.cc!=='jp'||!kidOf354(p))return null;
  const o={P:p,A:v.a},S=SC367.pa0j1,next=()=>{v.st='contract';push354('pa0j2',{n:p.id});};
  return {o,opts:[
   o354('pa0j1',0,o,()=>{rec354(S.r[0],o);next();}),
   o354('pa0j1',1,o,()=>{rec354(S.r[0],o);v.cond=1;next();}),
   o354('pa0j1',2,o,()=>{rec354(S.r[1],o);v.st='no';rel354(p,{affection:-5,strain:5},'pa0j1');put354('pa0j1','no',S.b[2][0],[S.b[0][0]]);}),
   o354('pa0j1',3,o,()=>{rel354(p,{affection:3},'pa0j1');rec354(S.r[0],o);next();})]};},
 pa0j2:(q,z)=>{
  const p=person354(q.n),v=p?.idol354;if(!p||v?.st!=='contract'||v.cc!=='jp'||!kidOf354(p))return null;
  const o={P:p,A:v.a},S=SC367.pa0j2,law=C367.pa.lawyer*costY354(s.country),can=typeof expenseAvailable231==='function'?expenseAvailable231()>=law:fin354(s.cash)>=law;/* 369: как jct01 */
  const sign=r=>{kidSign367(p,t354());rec354(r,o);put354('pa0j2','sign',S.b[0][0],[S.b[2][0]]);};
  return {o,opts:[
   o354('pa0j2',0,o,()=>sign(S.r[0])),
   o354('pa0j2',1,o,()=>{if(typeof spend231==='function'&&!spend231(law,'Юрист')){push354('pa0j2',{n:p.id});return;}/* 369: не списалось — окно вернётся */sign(S.r[1]);},{sfx:money354(law),disabled:!can,why:can?undefined:U354.noMoney.lawyer}),
   o354('pa0j2',2,o,()=>{v.st='no';rel354(p,{affection:-5,strain:5},'pa0j2');put354('pa0j2','no',S.b[2][0],[S.b[0][0]]);})]};},
 pa0j3:(q,z)=>{
  const p=person354(q.n),v=p?.idol354;if(!p||v?.st!=='jtrainee'||v.cc!=='jp'||!kidOf354(p))return null;
  const o={P:p,A:v.a},S=SC367.pa0j3;
  return {o,opts:[
   o354('pa0j3',0,o,()=>{rel354(p,{affection:5,trust:3},'pa0j3');rec354(S.r[1],o);}),
   o354('pa0j3',1,o,()=>{v.st='done';v.endT=t354();v.deb=0;rel354(p,{affection:3},'pa0j3');rec354(S.r[0],o);put354('pa0j3','home',S.b[1][0],[S.b[0][0]]);}),
   o354('pa0j3',2,o,()=>{rel354(p,{trust:2},'pa0j3');rec354(S.r[1],o);}),
   o354('pa0j3',3,o,()=>{rel354(p,{strain:2},'pa0j3');rec354(S.r[1],o);})]};}
};
// Окна, у которых текст подставляется вариантом {V} с токенами: view354 берёт текст из S.x; jau02 — свой текст.
Object.assign(W354,W367);

// ---------- Подмены движка 354 для Японии ----------
scoutMonth354=function(t,...a){if(s?.country==='jp'){if(on367())scout367(t);return;}return B367.scoutMonth354.call(this,t,...a);};
trainMonth354=function(z,t,...a){if(jp367(z))return on367()?lessonMonth367(z,t):undefined;return B367.trainMonth354.call(this,z,t,...a);};
debutMonth354=function(z,t,...a){if(jp367(z))return on367()?debutMonth367(z,t):undefined;return B367.debutMonth354.call(this,z,t,...a);};
artistMonth354=function(z,t,...a){if(jp367(z))return on367()?artistMonth367(z,t):undefined;return B367.artistMonth354.call(this,z,t,...a);};
exMonth354=function(z,t,...a){if(jp367(z))return on367()?exMonth367(z,t):undefined;return B367.exMonth354.call(this,z,t,...a);};
def354=function(z,k,...a){if(/^(j|pa0j)/.test(String(k)))return def367(z,k);return B367.def354.call(this,z,k,...a);};
inc354=function(t,z=z354()){return jp367(z)?inc367(t,z):B367.inc354(t,z);};
pay354=function(t,z=z354()){return jp367(z)?pay367(t,z):B367.pay354(t,z);};
hours354=function(t){const z=z354();return jp367(z)?hours367(t,z):B367.hours354(t);};
const mt367={s:null,t:null}; // память страницы (не let: проба 351)
month354=function(...a){
 const out=B367.month354.apply(this,a);
 try{if(s&&!s.dead&&s.clock&&on367()){const t=t354();if(!(mt367.s===s&&mt367.t===t)){mt367.s=s;mt367.t=t;paMonth367(t);}}}catch(e){window.__err367=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение 274 ----------
carry354=function(F,O,R,...a){
 const out=B367.carry354.call(this,F,O,R,...a);
 try{const v=R?.idol354;if(F&&F!==O&&v&&v.cc==='jp'&&(v.st==='jtrainee'||v.st==='done'))F.idol={v:354,stage:'carry',from:{st:v.st==='jtrainee'?'trainee':'done',cc:'jp',a:v.a,t0:v.t0,endT:v.endT??v.end,deb:v.deb,B:v.B}};}catch(e){console.error(e);}
 return out;
};
carryInit354=function(z,t,...a){
 const f=z?.from||{};
 if(f.cc!=='jp')return B367.carryInit354.call(this,z,t,...a);
 if(f.st==='trainee'&&on367()&&s.age<C367.tr.age&&s.country==='jp'){
  const n=newZ354(t);Object.assign(z,n,{agency:f.a||n.agency});z.au={n:0};startLesson367(z,t,0);z.carry=1;
  const t0=fin354(f.t0,t);
  if(t0<t){z.trM=Math.max(0,t-t0-1);z.contract={kind:'trainee',from:t0};z.tr.sign=t0;let ren=t0+12;while(ren<t)ren+=12;z.tr.ren=ren;}
  return;
 }
 B367.carryInit354.call(this,z,t,...a);z.cc='jp';
};

// ---------- Карточка «Агентство и сцена» ----------
function rows367(z){
 const R=U354.rows,U=U367,t=t354(),rows=[];
 let st;
 if(z.stage==='ex')st=z.end?.stage==='artist'&&z.end?.B?fill354(U.stage.exArt,{B:z.end.B}):fill354(U.stage.ex,{});
 else if(z.stage==='artist'&&z.solo)st=fill354(U.stage.solo[z.solo.k]||U.stage.solo.solo,{});
 else if(z.stage==='artist'&&z.gradAt!=null)st=fill354(U.stage.grad,{D:dIn367(z.gradAt)});
 else st=fill354(U.stage[z.stage]||'',{});
 rows.push({label:R.now,value:st});
 if(z.agency)rows.push({label:R.agency,value:z.agency});
 if(z.stage==='trainee'){rows.push({label:U.rows.place,value:fill354(U354.place,{X:place354(z),Z:z.Z})});rows.push({label:U.rows.home,value:U.home});}
 if(z.g?.name&&(z.stage==='debut'||z.stage==='artist'&&!z.solo))rows.push({label:R.group,value:'«'+z.g.name+'»'});
 if(z.stage==='artist'&&!z.solo)rows.push({label:U.rows.ban,value:U.ban});
 if(z.solo)rows.push({label:R.contract,value:fill354(U354.contract,{D:date354(z.solo.until)})});
 if(z.stage==='debut'||z.stage==='artist')rows.push({label:R.debt,value:fin354(z.debt)>.5?money354(z.debt):fin354(z.paid)>0?U354.debt0:U354.debtNone});
 if(z.stage==='artist'&&z.pause?.why==='scandal'&&paused354(t,z))rows.push({label:R.pause,value:fill354(U354.pause.scandal,{D:date354(z.pause.until)})});
 const h=hours354(shown354());if(h>0)rows.push({label:R.week,value:h+' ч'});
 return rows;
}
idolRows354=function(z,...a){return jp367(z)?rows367(z):B367.idolRows354.call(this,z,...a);};
function menu367(){
 const z=z354();if(!z||!on367())return;
 const opts=[];
 if(z.stage==='trainee')opts.push({label:U367.leave,hint:U367.leaveHint,fn:()=>leaveAsk367()});
 if(z.stage==='artist'&&!z.solo&&z.gradAt==null&&s.age>=18&&!waiting354('jgr01'))opts.push({label:U367.grad,hint:U367.gradHint,fn:()=>{if(push354('jgr01'))wait354(z,'jgr01');save();resolvePending();}});
 opts.push({label:U354.close,fn:()=>{}});
 const rows=rows367(z);
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'idol354',area:U354.area,title:U354.title,h2:'hide',build:()=>({rows,need:[],more:[],main:opts.filter(o=>o.label!==U354.close).map(o=>o.label).slice(0,2),foot:[U354.close],text:false,sub:''})};
  try{return show(U354.title,'',opts);}finally{nextCard273=null;}
 }
 return show(U354.title,rows.map(r=>r.label+': '+r.value).join('\n'),opts);
}
idolMenu354=function(...a){const z=z354();if(jp367(z))return menu367();return B367.idolMenu354.apply(this,a);};
window.idolMenu354=idolMenu354;
function leaveAsk367(){
 const z=z354();if(!z||z.stage!=='trainee')return;
 const L=U367.leaveAsk,rows=[
  {label:L.lost,value:fill354(L.lostV,{X:plural354(fin354(z.trM),U354.months),A:z.agency})},
  {label:L.place,value:fill354(U354.place,{X:place354(z),Z:z.Z})},
  {label:L.free,value:fill354(L.freeV,{X:hours367(shown354(),z)})}];
 const opts=[{label:L.yes,fn:()=>{const zz=z354();if(!zz||zz.stage!=='trainee')return;endTrainee354(zz,'self',A367.leaveSelf);put354('card','self',U367.leave,[]);save();render();}},
  {label:L.no,fn:()=>idolMenu354()}];
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'idol354',area:U354.area,title:L.title,h2:'hide',build:()=>({rows,need:[],more:[],main:[L.yes,L.no],foot:[],text:false,sub:L.sub})};
  try{return show(L.title,'',opts);}finally{nextCard273=null;}
 }
 return show(L.title,rows.map(r=>r.label+': '+r.value).join('\n'),opts);
}

// ---------- Подписи: неделя, «Обязательства», строки «Финансов» ----------
function label367(z){
 if(z.stage==='artist'&&z.solo)return fill354(U367.week.solo,{});
 return fill354(z.stage==='artist'?U367.week.artist:U367.week.trainee,{});
}
if(B367.week276)week276=function(...a){
 const w=B367.week276.apply(this,a);
 try{const z=z354();if(jp367(z)&&on367()&&w&&Array.isArray(w.lines)){const l=w.lines.find(x=>x.key==='idol354');if(l)l.label=label367(z);}}catch(e){console.error(e);}
 return w;
};
if(B367.items27576)items27576=function(...a){
 const out=B367.items27576.apply(this,a);
 try{
  const z=z354();
  if(jp367(z)&&on367()&&Array.isArray(out)){
   const it=out.find(x=>x&&x.key==='idol354');
   if(it){
    const C=U367.commit,art=z.stage==='artist',solo=!!z.solo;
    it.label=label367(z);it.gives=art?(solo?C.giveSolo:C.giveArt):C.giveTr;it.lost=[art?(solo?C.lostSolo:C.lostArt):C.lostTr];
    if(!art)it.exit={label:U367.leave,fn:()=>leaveAsk367()};
    else if(!solo&&z.gradAt==null&&s.age>=18)it.exit={label:U367.grad,fn:()=>{if(push354('jgr01'))wait354(z,'jgr01');try{save();resolvePending();}catch(e){}}};
    else it.exit=null;
    it.hint=[...(it.parts||[])].concat(it.exit?['выход: '+it.exit.label.toLowerCase()]:[]).join(' · ');
   }
  }
 }catch(e){console.error(e);}
 return out;
};
function relabel367(L){
 try{
  const z=z354();if(!L||!jp367(z)||!on367())return L;
  const it=(L.inc||[]).find(x=>x.id==='idol354');
  if(it)it.label=z.solo?fill354(U367.incSolo[z.solo.k]||U367.incSolo.solo,{}):fill354(U367.inc,{});
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;lifestyleBase282.lines27514=function(...a){return relabel367(b.apply(this,a));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...a){return relabel367(b.apply(this,a));};}

// ---------- Финал 309 ----------
if(B367.facts309)facts309=function(L,...a){
 const out=B367.facts309.call(this,L,...a);
 try{
  const Z=L?.H?.idol;if(!Z||Z.v!==354||Z.cc!=='jp'||L.child||!Array.isArray(out))return out;
  const mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  for(let i=out.length-1;i>=0;i--)if(['idol354','idol354f','idolDeb354'].includes(out[i].k))out.splice(i,1);
  const m=fin354(Z.trM),f=L.H.gender==='f';
  if(m>=6)out.push(mk('idol367',m,fill354(U367.fact.tr,{X:m>=12?plural354(Math.round(m/12),U354.years):plural354(m,U354.months),A:Z.agency}),1.1+Math.min(1.1,m/48)));
  const B=Z.g?.name||Z.end?.B,art=Z.stage==='artist'||Z.end?.stage==='artist';
  if(B&&art)out.push(mk('idolDeb367',1,fill354(U367.fact.deb,{B}),2.6));
  if(B&&(Z.solo||['grad','soloEnd'].includes(Z.end?.why)))out.push(mk(f?'idolGrad367f':'idolGrad367',1,fill354(U367.fact.grad,{B}),2.2));
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
try{if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const x of U367.titles)if(!finaleTitles309.some(y=>y.f===x.f&&y.t===x.t))finaleTitles309.push(x);}catch(e){console.error(e);}
