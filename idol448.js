'use strict';
// 448 «Айдол в новых странах» (просьба владелицы №89, очередь 6) — на движке 354, как 367: то же одно состояние s.idol,
// те же окна очереди 'idol354'/'idolx354' (сцены — ключи x448…, w… и pa0w…; тексты — idol448-data.js, при загрузке
// добавляются в idol354T.sc), те же деньги (строки, monthlyBudget, зачисление — inc354/pay354).
// 1. Страны агентств (cn, th, id, ph) — правила Кореи: idol354Country получает их строки (engine:448, kind:'agency');
//    движок 354 ведёт их, когда agencyOn448() (eng354ok в idol354.js). Своё: визитка со своей улицей (au-01), одна сцена
//    трейни страны (шоу на выживание, сериал, телешоу, мол-тур), люди и менеджер — из страны пути (cc354).
// 2. Шоу-путь (us, uk, ca, au) — свой ход: заявка на кастинг (14–17 лет), «Что скажут дома», прослушивание перед жюри
//    («пройти N%» = исход), тренировочный лагерь, прямые эфиры раз в месяц (чистый шаг showStep448 — тот же у стенда
//    sim448), финал («победа N%» = исход), контракт с лейблом — сольно или в группе из финалистов. Живёте дома, долга нет;
//    доход ровнее (доля средней месячной зарплаты по популярности pop448), договор 3–5 лет, продление по популярности.
// 3. Сторона родителя: ребёнок 14–17 хочет на шоу (pa0w1), эфир (pa0w2), итог записью. Продолжение 274 — бывший участник.
// Под navigator.webdriver без window.__idol448On (и __idol354On) новые страны выключены. Отрисовка не пишет; случайные
// числа игры не тратятся (h2752; новые люди — calm354).

const B448={};
for(const k of ['scoutMonth354','trainMonth354','artistMonth354','exMonth354','def354','inc354','pay354','hours354','busyNow354',
 'idolRows354','idolMenu354','carry354','carryInit354','month354','week276','items27576','facts309'])
 B448[k]=typeof window[k]==='function'?window[k]:null;
const C448=idol448Cfg,T448=idol448T,SC448=idol448T.sc,U448=idol448T.ui,A448=idol448T.add;
for(const [cc,row] of Object.entries(idol448Country))idol354Country[cc]=Object.assign({},idol354Country[cc]||{},row);
Object.assign(idol354T.sc,SC448);
for(const k of ['wau01','wau02','wau03','wfi01','wct01','wre01','wsc01','pa0w1'])chain354.add(k);

function on448(){try{return on354()&&(!wd354()||!!window.__idol448On);}catch(e){return false;}}
function agencyOn448(){return on448();}
function kind448(cc){const C=idol354Country[cc];return C&&C.engine===448?C.kind:null;}
function show448(z){return !!z&&kind448(z.cc)==='show';}
function agency448(z){return !!z&&kind448(z.cc)==='agency';}
function h448(k){return h354('448|'+k);}
function o448(z){return {K:z?.show||'',A:z?.agency||'',B:z?.g?.name||''};}

// ---------- Агентские страны: визитка своей страны, сцена трейни ----------
{
 const b=W354.au01;
 W354.au01=function(q,z,...a){
  const v=b.call(this,q,z,...a);
  try{const X=T448.agency[z?.cc];if(v&&X&&agency448(z))v.text=X.au01;}catch(e){console.error(e);}
  return v;
 };
}
const xKey448={cn:'xcn01',th:'xth01',id:'xid01',ph:'xph01'};
function xFx448(z,i,k){
 const S=SC448[k],o={};
 if(i===0){z.rank=cl354(fin354(z.rank)+6,0,100);fat354(10);rec354(S.r[0],o);}
 else if(i===1){z.rank=cl354(fin354(z.rank)+2,0,100);fat354(3);rec354(S.r[0],o);}
 else{z.rank=cl354(fin354(z.rank)-2,0,100);mood354(1);if(k==='xph01'&&s.school&&Number.isFinite(s.school.grades))s.school.grades=cl354(s.school.grades+3,0,100);rec354(S.r[1],o);}
}
for(const k of Object.values(xKey448)){
 W354[k]=(q,z)=>{if(z?.stage!=='trainee'||!agency448(z))return null;const o={};return {o,opts:[0,1,2].map(i=>o354(k,i,o,()=>xFx448(z,i,k)))};};
}
// Сцена страны ставится до месяца трейни: в этот месяц прежние сцены зала ждут (у месяца одна сцена).
trainMonth354=function(z,t,...a){
 try{
  if(agency448(z)&&on448()&&z.stage==='trainee'&&s.country===z.cc&&!waiting354()){
   const k=xKey448[z.cc],A=C448.agency;
   if(k&&z.tried?.[k]==null&&t-fin354(z.tr?.sign,t)>=A.after&&h448(z.sk+'|x|'+t)<A.p*freq354())push354(k);
  }
 }catch(e){console.error(e);}
 return B448.trainMonth354.call(this,z,t,...a);
};

// ---------- Шоу-путь: вход ----------
function newShow448(t){
 const z=newZ354(t),C=idol354Country[z.cc];
 z.show=pick354(C.shows,'show|'+z.sk);
 return z;
}
function scout448(t){
 const cc=s.country,C=idol354Country[cc],S=C448.scout;
 if(!C||C.kind!=='show'||s.age<C.age[0]||s.age>C.age[1])return;
 if(!parents354().length)return;
 const z0=z354();
 if(z0&&(z0.scouts>=S.max||t-fin354(z0.last,-999)<S.gap))return;
 const w=interest354();if(!(w>0)||waiting354())return;
 if(h448('scout|'+t)>=S.p*w*freq354())return;
 const z=z0&&z0.stage==='none'?Object.assign(z0,newShow448(t),{scouts:z0.scouts,hist:z0.hist||[]}):newShow448(t);
 z.scouts=fin354(z.scouts)+1;z.last=t;s.idol=z;
 z.au={n:0,via:h448('via|'+z.sk)<S.via?'self':'call'};
 push354('wau01');wait354(z,'wau01');
}
function allow448(z,P1,P2){return allow354(z,P1,P2);}
// Новое обязательство недели (шоу 18 ч, сцена 20 ч) — через «Неделя не сходится» (276), как подпись трейни gateTr354.
function gate448(label,hours,go,back){if(typeof gate276!=='function'||gate276({label,hours,area:'plans',go,back}))go();}
function au03p448(z,i){
 const C=C448.au,tau=talent354(z);
 let p=(C.pass[0]+C.pass[1]*Math.max(0,tau-.3))*C.btn[i]*(z.au?.prep?C.prep:1);
 if(i===0)p*=s.hobbies?.music?1.1:.9;
 return r2_354(Math.min(.9,p));
}
function au03pick448(z,i){
 const p=au03p448(z,i),n=fin354(z.au.n)+1,u=h354(z.sk+'|wau03|'+n+'|'+i),o=o448(z);z.au.n=n;
 if(u<p){rec354(SC448.wau03.r[0],o);startShow448(z,t354(),i);}
 else{rec354(SC448.wau03.r[1],o);endAu354(z);mood354(-2);}
 put354('wau03',u<p?'pass':'fail',SC448.wau03.b[i][0],[]);
}

// ---------- Шоу: лагерь, эфиры, финал ----------
function startShow448(z,t,i){
 const S=C448.show;
 z.stage='show';z.tau=talent354(z);
 const sc=S.s0[0]+S.s0[1]*z.tau+(i===0?3:i===2?2:0)+(h354(z.sk+'|s0')-.5)*S.noise;
 z.sh={t0:t,rd:0,L:span354(S.rounds[0],S.rounds[1],z.sk+'|L'),score:Math.round(cl354(sc,0,100)*10)/10,camp:0,fin:null,res:null};
 (z.hist??=[]).push({k:'show',t});
 const p=mkPerson354('wcamp|'+z.sk,s.age+span354(-1,2,z.sk+'|wca'),35,{});z.camp448=p.id; /* сосед по лагерю — человек мира, заводит нажатие */
}
function outP448(sc){const O=C448.show.out;return cl354(O[0]-O[1]*(sc-55)/45,O[2],O[3]);}
function winP448(z,i){const W=C448.show.win;return r2_354(cl354((W[0]+W[1]*(fin354(z.sh?.score,50)-55)/45)*C448.show.btn[i],W[2],W[3]));}
// Чистый шаг эфира (у стенда — на копии): score к цели по таланту, выбыть или дальше, после L эфиров — финал.
function showStep448(z,t,ctx){
 const S=C448.show,H=z.sh,ev={};
 const tgt=S.target[0]+S.target[1]*fin354(z.tau,.5)-(fin354(ctx.fat)>=80?S.tired:0);
 H.score=Math.round(cl354(H.score+S.k*(tgt-H.score)+(h354(z.sk+'|sc|'+t)-.5)*S.noise,0,100)*10)/10;
 H.rd++;
 if(H.rd>H.L){ev.fin=1;return ev;}
 if(h354(z.sk+'|out|'+t)<outP448(H.score)){ev.out=H.rd===H.L?'late':'out';return ev;}
 return ev;
}
// Финал: победа по кнопке (шанс на кнопке = исход), иначе второе или третье место.
function finalRes448(z,i){
 const p=winP448(z,i),u=h354(z.sk+'|wfi01|'+i);
 return u<p?'win':'fin';
}
function offer448(z,res){
 const O=C448.show.offer,p=res==='win'?O.win:res==='fin'?O.fin*(.7+.6*fin354(z.tau,.5)):res==='late'?O.late:0;
 return h354(z.sk+'|offer|'+res)<p;
}
function sim448(key,o={}){
 const tau=o.tau??(.3+.45*h354('simtau|'+key)+.1*h354('simtau2|'+key));
 const S=C448.show,z={sk:'sim448|'+key,tau},btn=o.btn??3;
 z.sh={t0:1000,rd:0,L:span354(S.rounds[0],S.rounds[1],z.sk+'|L'),score:cl354(S.s0[0]+S.s0[1]*tau+(h354(z.sk+'|s0')-.5)*S.noise,0,100)};
 let t=1000;
 for(let m=0;m<20;m++){
  t++;const ev=showStep448(z,t,{fat:0});
  if(ev.out){const deal=offer448(z,ev.out);return {res:ev.out,deal:deal?1:0};}
  if(ev.fin){const res=finalRes448(z,btn);return {res,deal:offer448(z,res)?1:0};}
 }
 return {res:'out',deal:0};
}
function endShow448(z,res,r){
 const o=o448(z);if(r)rec354(r,o);
 z.end={why:res,t:t354(),age:s.age,stage:'show'};z.stage='ex';z.wait=null;z.next=null;
 (z.hist??=[]).push({k:'show',why:res,t:t354()});
}
function showMonth448(z,t){
 const H=z.sh;if(!H)return;
 if(s.country!==z.cc)return endShow448(z,'moved',A448.moved);
 if(H.fin!=null||H.res)return;
 if(!H.camp){
  if(t>H.t0){H.camp=1;const tried=z.tried??={};if(tried.wbc01==null&&!waiting354())push354('wbc01');}
  return;
 }
 if(t<=fin354(H.camp1,H.t0+1))return;
 const ev=showStep448(z,t,{fat:s.clock?.fatigue});
 if(ev.fin){H.fin=t;push354('wfi01');wait354(z,'wfi01');return;}
 if(ev.out){
  H.res=ev.out;
  if(offer448(z,ev.out)){rec354(A448.outLate,o448(z));dealNext448(z,ev.out);}
  else endShow448(z,ev.out,ev.out==='late'?A448.outLate:A448.out);
  return;
 }
 if(H.rd===1)rec354(A448.campOut,o448(z));
}
function dealNext448(z,res){z.sh.res=res;z.sh.deal=1;next354(z,'wct01',t354()+1);}
function final448(z,i){
 const H=z.sh,res=finalRes448(z,i),o=o448(z);
 H.res=res;H.fin=H.fin??t354();H.btn=i;
 if(res==='win')rec354(SC448.wfi01.r[0],o);
 else rec354(SC448.wfi01.r[1],Object.assign(o,{V:SC448.wfi01.V[h354(z.sk+'|place')<.5?0:1]}));
 mood354(res==='win'?6:3);fat354(6);
 put354('wfi01',res,SC448.wfi01.b[i][0],[]);
 if(offer448(z,res))dealNext448(z,res);
 else endShow448(z,res,A448.noDeal);
}

// ---------- Контракт и сцена ----------
function sign448(z,how){
 const A=C448.artist,P=C448.pop,t=t354(),res=z.sh?.res||'fin';
 const band=h354(z.sk+'|band')<C448.show.band;
 const p0=(P.p0[res]??P.p0.late)+(fin354(z.tau,.5)-.5)*.2+(h354(z.sk+'|p0')-.5)*.1;
 const years=span354(A.years[0],A.years[1],z.sk+'|yr')*12-(how===2?A.shorter:0);
 z.stage='artist';z.dt=t;z.got=t;z.debt=0;z.take=0;
 z.g={name:band?pick354(idol448Groups,z.sk+'|B'):null,kind:band?'band':'solo',t0:t,p0:Math.round(cl354(p0,.15,1.1)*1000)/1000,m:[],mx:[]};
 if(band)for(let i=0;i<3;i++){
  const p=mkPerson354('wmem|'+z.sk+'|'+i,Math.max(14,s.age+span354(-2,3,z.sk+'|wma|'+i)),40+span354(0,20,z.sk+'|wmb|'+i),{});
  p.idol354={g:z.g.name};z.g.m.push(p.id);
 }
 z.contract={kind:'artist',from:t,until:t+Math.max(12,years),dec:null,frz:0,law:how===1?1:0};
 rec354(SC448.wct01.r[0],o448(z));
 (z.hist??=[]).push({k:'deb',t,res});
}
function pop448(t,z=z354()){
 const g=z?.g;if(!g||!(fin354(g.t0,-1)>=0)||t<=g.t0)return 0;
 const m=t-g.t0,P=C448.pop;
 let v=fin354(g.p0)*Math.max(P.floor,1+P.grow*Math.min(1,m/12)-Math.max(0,m-P.late[0])/P.late[1]);
 for(const x of (g.mx||[]))if(t>x.t&&t<=x.u)v*=x.k;
 return Math.max(0,Math.round(v*1000)/1000);
}
// «Попросить больше свободы»: шанс выше, если перед подписью договор смотрел юрист (c.law).
function freeP448(z){return r2_354(cl354(C448.artist.free*(.6+.8*pop448(t354(),z))+(z?.contract?.law?.2:0),.05,.9));}
function endAt448(z){
 const c=z?.contract;if(!c||c.kind!=='artist')return null;
 if(c.dec==='leave')return c.until;
 if(c.dec==null&&pop448(c.until,z)<C448.artist.renewAt)return c.until;
 return null;
}
function dead448(t,z){return !!z?.g&&z.g.kind==='band'&&t-z.g.t0>=12&&pop448(t,z)<C448.pop.disband;}
function inc448(t,z=z354()){
 if(!z||z.stage!=='artist'||!on448()||!z.g)return 0;
 if(s.country!==z.cc||t<=z.g.t0)return 0;
 const e=endAt448(z);if(e!=null&&t>e)return 0;
 if(paused354(t,z)||dead448(t,z))return 0;
 const [a,b]=C448.money.inc;
 return Math.round((a+b*pop448(t,z))*wageAt354(z.cc,t)*100)/100;
}
function hours448(t,z){
 if(!z||!on448()||s.dead)return 0;
 if(z.stage==='show'&&s.country===z.cc)return C448.show.hours;
 if(z.stage==='artist'&&s.country===z.cc&&!paused354(t,z)){
  const e=endAt448(z);if(e!=null&&t>e)return 0;
  if(dead448(t,z))return 0;
  return C448.artist.hours;
 }
 return 0;
}
function artistMonth448(z,t){
 const c=z.contract,A=C448.artist;
 if(s.country!==z.cc){z.abroad=fin354(z.abroad)+1;if(z.abroad>=2)return endArtist354(z,'moved',A448.movedArt,o448(z));}else z.abroad=0;
 if(z.pause?.why==='scandal'&&z.pause.until!=null&&t>z.pause.until){z.pause=null;rec354(A448.scBack,o448(z));}
 if(dead448(t,z))return endArtist354(z,'disband',A448.disband,o448(z));
 if(c&&t>c.until){
  const e=endAt448(z);
  if(e!=null)return endArtist354(z,'contract',A448.contractEnd,o448(z));
  const add=span354(A.renew[0],A.renew[1],z.sk+'|rn|'+c.until)*12;
  c.until+=add;c.dec=null;rec354(A448.renewed,Object.assign(o448(z),{X:plural354(add/12,U354.years)}));
  return;
 }
 if(waiting354())return;
 /* окно держится, пока не покажется: с until−3 до конца договора */
 if(c&&c.dec==null&&t>=c.until-A.ask&&t<=c.until&&fin354(z.seen?.wre01,-1)<c.until-A.ask&&z.wait?.k!=='wre01'){if(push354('wre01'))wait354(z,'wre01');return;}
 const S=C448.sc;
 if(t-fin354(z.scLast,-999)>=S.gap&&t-z.g.t0>=6&&s.age>=14&&h448(z.sk+'|sc|'+t)<S.rate/12*(.5+pop448(t,z))*freq354()){
  z.scLast=t;push354('wsc01');wait354(z,'wsc01');return;
 }
}

// ---------- Бывший участник (с 18 лет) ----------
function exMonth448(z,t){
 if(s.age<18||!z.end||waiting354())return;
 if(t-fin354(z.exLast,-999)<C448.ex.gap)return;
 if(h448(z.sk+'|ex|'+t)>=C448.ex.p*freq354())return;
 const seen=z.seen||{},list=[];
 if(seen.wex01==null&&z.show)list.push('wex01');
 if(seen.wex02==null&&z.show&&(z.end.stage==='artist'||['fin','win','late'].includes(z.end.why)||z.sh?.rd>=2))list.push('wex02');
 if(!list.length)return;
 z.exLast=t;push354(pick354(list,z.sk+'|exk|'+t));
}

// ---------- Сторона родителя ----------
function kids448(){
 if(!s||s.age<25||kind448(s.country)!=='show')return [];
 return (s.people||[]).filter(p=>p&&p.alive!==false&&p.role==='Ребенок'&&p.age>=14&&p.age<=17&&p.country===s.country&&(typeof childLocal55!=='function'||childLocal55(p)));
}
function paMonth448(t){
 const C=C448.pa;
 for(const p of (s.people||[])){
  const v=p?.idol354;if(!v||v.st!=='wshow')continue;
  if(p.alive===false||p.country!==v.cc||!kidOf354(p)){v.st='done';continue;}
  if(v.call!=null&&t>=v.call&&!v.called){v.called=t;if(h448('pacall|'+p.id)<C.call&&!waiting354())push354('pa0w2',{n:p.id});}
  if(t>=v.end){v.st='done';v.endT=t;rec354(v.sign?A448.kidSign:v.fin?A448.kidFin:A448.kidOut,{P:p,K:v.k,A:v.a});}
 }
 if(waiting354())return;
 for(const p of kids448()){
  if(p.idol354||!kidWants354(p))continue;
  if(h448('pa|'+p.id+'|'+t)<C.p*freq354()){
   const R=idol354Country[s.country];
   p.idol354={st:'ask',cc:s.country,t0:t,k:pick354(R.shows,'448pak|'+p.id),a:pick354(R.agencies,'448paa|'+p.id)};
   push354('pa0w1',{n:p.id});return;
  }
 }
}
function kidShow448(p,t){
 const v=p.idol354,C=C448.pa;v.st='wshow';v.t0=t;v.end=t+span354(C.show[0],C.show[1],'448paend|'+p.id);
 v.fin=h448('pafin|'+p.id)<C.fin?1:0;v.sign=v.fin&&h448('pasign|'+p.id)<C.sign?1:0;
 v.call=t+1+Math.floor(h448('pacall0|'+p.id)*Math.max(1,v.end-t-1));
}

// ---------- Ответ по умолчанию (сцена не открылась) ----------
function def448(z,k){
 const t=t354();
 if(k==='wau01'||k==='wau02')return endAu354(z);
 if(k==='wau03')return au03pick448(z,3);
 if(k==='wfi01')return final448(z,3);
 if(k==='wct01')return sign448(z,0);
 if(k==='wsc01')return mx354(z,.85,12);
 return null;
}

// ---------- Окна ----------
const W448={
 wau01:(q,z)=>{
  if(!show448(z))return null;
  const o=o448(z),S=SC448.wau01,go=()=>{rec354(S.r[0],o);next354(z,'wau02',t354()+1);};
  return {o,text:z.au?.via==='call'?S.xCall:S.x,opts:[
   o354('wau01',0,o,()=>gate448(fill354(U448.week.show,o),C448.show.hours,()=>{go();put354('wau01','apply',S.b[0][0],[S.b[1][0]]);},()=>endAu354(z))),
   o354('wau01',1,o,()=>{rec354(S.r[1],o);endAu354(z);put354('wau01','no',S.b[1][0],[S.b[0][0]]);}),
   o354('wau01',2,o,()=>gate448(fill354(U448.week.show,o),C448.show.hours,()=>{z.au.prep=1;go();},()=>endAu354(z)))]};},
 wau02:(q,z)=>{
  if(!show448(z))return null;
  const ps=parents354(),P1=ps[0],P2=ps[1];if(!P1)return null;
  const S=SC448.wau02,o=Object.assign(o448(z),{P:P1,R:P1,R2:P2}),p=allow448(z,P1,P2),pp=Math.min(.95,p+C448.au.promise);
  const go=(x,i,promise)=>()=>{
   const ok=h354(z.sk+'|wau02|'+i)<r2_354(x);
   if(ok){if(promise)z.au.promise=1;rec354(S.r[0],o);next354(z,'wau03',t354()+1);}else{rec354(S.r[1],o);endAu354(z);mood354(-3);}
  };
  return {o,opts:[
   o354('wau02',0,o,go(p,0),{sfx:sfx354('allow',p)}),
   o354('wau02',1,o,go(pp,1,true),{sfx:sfx354('allow',pp)}),
   o354('wau02',2,o,()=>{rec354(S.r[2],o);endAu354(z);})]};},
 wau03:(q,z)=>{if(!show448(z)||z.stage!=='audition')return null;const o=o448(z);return {o,opts:[0,1,2,3].map(i=>o354('wau03',i,o,()=>au03pick448(z,i),{sfx:sfx354('pass',au03p448(z,i))}))};},
 wbc01:(q,z)=>{
  if(!show448(z)||z.stage!=='show')return null;
  const P=person354(z.camp448);if(!P)return null;
  const o=Object.assign(o448(z),{P}),S=SC448.wbc01,R=()=>rec354(S.r[0],o),H=z.sh,C=C448.show.camp;
  return {o,opts:[
   o354('wbc01',0,o,()=>{H.score=cl354(H.score+C[0],0,100);fat354(10);R();}),
   o354('wbc01',1,o,()=>{rel354(P,{affection:8,trust:3},'wbc01');H.score=cl354(H.score+C[1],0,100);mood354(2);R();}),
   o354('wbc01',2,o,()=>{H.score=cl354(H.score+C[2],0,100);R();})]};},
 wfi01:(q,z)=>{if(!show448(z)||z.stage!=='show'||z.sh?.res)return null;const o=o448(z);return {o,opts:[0,1,2,3].map(i=>o354('wfi01',i,o,()=>final448(z,i),{sfx:sfx354('win',winP448(z,i))}))};},
 wct01:(q,z)=>{
  if(!show448(z)||z.stage!=='show'||!z.sh?.deal)return null;
  const S=SC448.wct01,band=h354(z.sk+'|band')<C448.show.band,o=Object.assign(o448(z),{V:S.V[band?1:0]});
  const law=C448.money.lawyer*costY354(z.cc),can=typeof expenseAvailable231==='function'?expenseAvailable231()>=law:fin354(s.cash)>=law;
  const G=(f)=>()=>gate448(fill354(band?U448.week.band:U448.week.artist,o),C448.artist.hours,f,()=>next354(z,'wct01',t354()+1));
  return {o,opts:[
   o354('wct01',0,o,G(()=>{sign448(z,0);put354('wct01','sign',S.b[0][0],[S.b[3][0]]);})),
   o354('wct01',1,o,G(()=>{if(typeof spend231==='function'&&!spend231(law,'Юрист')){push354('wct01');return;}sign448(z,1);put354('wct01','lawyer',S.b[1][0],[S.b[3][0]]);}),{sfx:money354(law),disabled:!can,why:can?undefined:U354.noMoney.lawyer}),
   o354('wct01',2,o,G(()=>{sign448(z,2);put354('wct01','short',S.b[2][0],[S.b[0][0]]);})),
   o354('wct01',3,o,()=>{endShow448(z,z.sh.res||'fin',S.r[1]);put354('wct01','no',S.b[3][0],[S.b[0][0]]);})]};},
 wre01:(q,z)=>{
  if(!show448(z)||z.stage!=='artist'||!z.contract||z.contract.dec!=null)return null;
  const c=z.contract,S=SC448.wre01,want=pop448(c.until,z)>=C448.artist.renewAt,o=Object.assign(o448(z),{V:S.V[want?0:1]});
  const pf=freeP448(z);
  return {o,opts:[
   o354('wre01',0,o,()=>{c.dec='renew';rec354(S.r[0],o);put354('wre01','renew',S.b[0][0],[S.b[1][0]]);}),
   o354('wre01',1,o,()=>{c.dec='leave';rec354(S.r[1],o);put354('wre01','leave',S.b[1][0],[S.b[0][0]]);}),
   o354('wre01',2,o,()=>{const ok=h354(z.sk+'|wre01|'+c.until)<pf;if(ok){c.dec='renew';mood354(3);rec354(S.r[0],o);}else{c.dec='leave';rec354(S.r[1],o);}},{sfx:sfx354('ok',pf),hint:c.law?fill354(SC448.wre01.b[2][1],o)+'; '+U448.freeLaw:undefined})]};},
 wsc01:(q,z)=>{
  if(!show448(z)||z.stage!=='artist'||s.age<14)return null;
  const S=SC448.wsc01,o=o448(z),P=C448.sc;
  return {o,opts:[
   o354('wsc01',0,o,()=>{mx354(z,.92,6);rec354(S.r[0],o);}),
   o354('wsc01',1,o,()=>{mx354(z,h354(z.sk+'|wsc01|'+t354())<.5?.97:.78,12);},{roll:1}),
   o354('wsc01',2,o,()=>{z.pause={why:'scandal',from:t354(),until:t354()+span354(P.pause[0],P.pause[1],z.sk+'|wscp|'+t354())};rec354(S.r[1],o);})]};},
 wex01:(q,z)=>{if(!show448(z)||!z.show)return null;const o=Object.assign(o448(z),{P:person354(z.camp448)||undefined}),S=SC448.wex01,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('wex01',0,o,()=>{mood354(1);R();}),o354('wex01',1,o,()=>{}),
  o354('wex01',2,o,()=>{const p=person354(z.camp448);if(p)rel354(p,{affection:4},'wex01');R();},{hidden:!person354(z.camp448)})]};},
 wex02:(q,z)=>{if(!show448(z)||!z.show)return null;const o=Object.assign(o448(z),{pf:h354(z.sk+'|wex02|'+t354())<.5?1:0}),S=SC448.wex02,R=()=>rec354(S.r[0],o);return {o,opts:[
  o354('wex02',0,o,()=>{mood354(2);R();}),o354('wex02',1,o,()=>{mood354(1);R();}),o354('wex02',2,o,()=>{})]};},
 pa0w1:(q,z)=>{
  const p=person354(q.n),v=p?.idol354;if(!p||v?.st!=='ask'||kind448(v.cc)!=='show'||!kidOf354(p))return null;
  const o={P:p,K:v.k,A:v.a},S=SC448.pa0w1,yes=cond=>()=>{if(cond)v.cond=1;kidShow448(p,t354());rec354(S.r[0],o);put354('pa0w1','yes',S.b[cond?1:0][0],[S.b[2][0]]);};
  return {o,opts:[
   o354('pa0w1',0,o,yes(0),{roll:1}),
   o354('pa0w1',1,o,yes(1),{roll:1}),
   o354('pa0w1',2,o,()=>{v.st='no';rel354(p,{affection:-5,strain:5},'pa0w1');rec354(S.r[1],o);put354('pa0w1','no',S.b[2][0],[S.b[0][0]]);})]};},
 pa0w2:(q,z)=>{
  const p=person354(q.n),v=p?.idol354;if(!p||v?.st!=='wshow'||!kidOf354(p))return null;
  const o={P:p,K:v.k},S=SC448.pa0w2;
  return {o,opts:[
   o354('pa0w2',0,o,()=>{rel354(p,{affection:5},'pa0w2');for(const x of (s.people||[]))if(x&&x.alive!==false&&x.role==='Партнер')rel354(x,{affection:1},'pa0w2');rec354(S.r[0],o);}),
   o354('pa0w2',1,o,()=>{rel354(p,{trust:3},'pa0w2');}),
   o354('pa0w2',2,o,()=>{rel354(p,{strain:1},'pa0w2');})]};}
};
Object.assign(W354,W448);

// ---------- Подмены движка 354 ----------
scoutMonth354=function(t,...a){
 const k=kind448(s?.country);
 if(k==='show'){if(on448())scout448(t);return;}
 if(k==='agency'&&!on448())return;
 return B448.scoutMonth354.call(this,t,...a);
};
artistMonth354=function(z,t,...a){if(show448(z))return on448()?artistMonth448(z,t):undefined;return B448.artistMonth354.call(this,z,t,...a);};
exMonth354=function(z,t,...a){if(show448(z))return on448()?exMonth448(z,t):undefined;return B448.exMonth354.call(this,z,t,...a);};
def354=function(z,k,...a){if(/^(w|pa0w|x448|x[a-z]{2}01$)/.test(String(k)))return def448(z,k);return B448.def354.call(this,z,k,...a);};
inc354=function(t,z=z354()){return show448(z)?inc448(t,z):B448.inc354(t,z);};
pay354=function(t,z=z354()){return show448(z)?0:B448.pay354(t,z);};
hours354=function(t){const z=z354();return show448(z)?hours448(t,z):B448.hours354(t);};
busyNow354=function(...a){try{const z=z354();if(show448(z))return on448()&&['show','artist'].includes(z.stage);}catch(e){}return B448.busyNow354.apply(this,a);};
const mt448={s:null,t:null}; // память страницы (не let: проба 351)
month354=function(...a){
 const out=B448.month354.apply(this,a);
 try{
  if(s&&!s.dead&&s.clock&&on448()){
   const t=t354();
   if(!(mt448.s===s&&mt448.t===t)){mt448.s=s;mt448.t=t;const z=z354();if(show448(z)&&z.stage==='show')showMonth448(z,t);paMonth448(t);}
  }
 }catch(e){window.__err448=String(e&&e.stack||e);console.error(e);}
 return out;
};

// ---------- Продолжение 274 ----------
carry354=function(F,O,R,...a){
 const out=B448.carry354.call(this,F,O,R,...a);
 try{const v=R?.idol354;if(F&&F!==O&&v&&kind448(v.cc)==='show'&&(v.st==='wshow'||v.st==='done'))F.idol={v:354,stage:'carry',from:{st:'done',cc:v.cc,a:v.a,k:v.k,t0:v.t0,endT:v.endT??v.end,deb:v.sign,fin:v.fin}};}catch(e){console.error(e);}
 return out;
};
carryInit354=function(z,t,...a){
 const f=z?.from||{};
 if(kind448(f.cc)!=='show')return B448.carryInit354.call(this,z,t,...a);
 z.stage='ex';z.cc=f.cc;z.show=f.k||'';z.agency=f.a||'';z.seen??={};z.sk??='carry|'+t;
 z.end={why:'carry',t:fin354(f.endT,t),age:s.age,stage:f.deb?'artist':'show'};
 z.sh={rd:f.fin?9:1,res:f.fin?'fin':'out'};
};

// ---------- Карточка «Агентство и сцена» ----------
function rows448(z){
 const R=U354.rows,U=U448,t=t354(),rows=[],o=o448(z);
 let st;
 if(z.stage==='ex')st=fill354(z.end?.stage==='artist'?U.stage.exArt:U.stage.ex,o);
 else if(z.stage==='artist')st=fill354(z.g?.kind==='band'?U.stage.band:U.stage.artist,o);
 else st=fill354(U.stage[z.stage]||'',o);
 rows.push({label:R.now,value:st});
 if(z.show)rows.push({label:U.rows.show,value:'«'+z.show+'»'});
 if(z.stage==='show'){rows.push({label:U.rows.round,value:z.sh?.camp&&z.sh.rd>0?fill354(U.round,{X:z.sh.rd,Z:z.sh.L}):U.camp});rows.push({label:U.rows.home,value:U.home});}
 if(z.stage==='artist'){
  rows.push({label:U.rows.label,value:z.agency});
  if(z.g?.name)rows.push({label:R.group,value:'«'+z.g.name+'»'});
  if(z.contract)rows.push({label:R.contract,value:fill354(U354.contract,{D:date354(z.contract.until)})});
  if(z.pause?.why==='scandal'&&paused354(t,z))rows.push({label:R.pause,value:fill354(U354.pause.scandal,{D:date354(z.pause.until)})});
 }
 const h=hours354(shown354());if(h>0)rows.push({label:R.week,value:h+' ч'});
 return rows;
}
idolRows354=function(z,...a){return show448(z)?rows448(z):B448.idolRows354.call(this,z,...a);};
function leaveShow448(){const z=z354();if(!z||z.stage!=='show')return;endShow448(z,'self',A448.leaveShow);put354('card','self',U448.leave,[]);try{save();render();}catch(e){}}
function menu448(){
 const z=z354();if(!z||!on448())return;
 const opts=[];
 if(z.stage==='show')opts.push({label:U448.leave,hint:U448.leaveHint,fn:()=>leaveShow448()});
 opts.push({label:U354.close,fn:()=>{}});
 const rows=rows448(z);
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'idol354',area:U354.area,title:U354.title,h2:'hide',build:()=>({rows,need:[],more:[],main:opts.filter(o=>o.label!==U354.close).map(o=>o.label).slice(0,2),foot:[U354.close],text:false,sub:''})};
  try{return show(U354.title,'',opts);}finally{nextCard273=null;}
 }
 return show(U354.title,rows.map(r=>r.label+': '+r.value).join('\n'),opts);
}
idolMenu354=function(...a){const z=z354();if(show448(z))return menu448();return B448.idolMenu354.apply(this,a);};
window.idolMenu354=idolMenu354;

// ---------- Подписи: неделя, «Обязательства», строки «Финансов» ----------
function label448(z){
 const o=o448(z),W=U448.week;
 return fill354(z.stage==='show'?W.show:z.g?.kind==='band'?W.band:W.artist,o);
}
if(B448.week276)week276=function(...a){
 const w=B448.week276.apply(this,a);
 try{const z=z354();if(show448(z)&&on448()&&w&&Array.isArray(w.lines)){const l=w.lines.find(x=>x.key==='idol354');if(l)l.label=label448(z);}}catch(e){console.error(e);}
 return w;
};
if(B448.items27576)items27576=function(...a){
 const out=B448.items27576.apply(this,a);
 try{
  const z=z354();
  if(show448(z)&&on448()&&Array.isArray(out)){
   const it=out.find(x=>x&&x.key==='idol354');
   if(it){
    const C=U448.commit,art=z.stage==='artist';
    it.label=label448(z);it.gives=art?C.giveArt:C.giveShow;it.lost=[art?C.lostArt:C.lostShow];it.out=0;
    it.exit=art?null:{label:U448.leave,fn:()=>leaveShow448()};
    it.hint=[...(it.parts||[])].concat(it.exit?['выход: '+it.exit.label.toLowerCase()]:[]).join(' · ');
   }
  }
 }catch(e){console.error(e);}
 return out;
};
function relabel448(L){
 try{
  const z=z354();if(!L||!show448(z)||!on448())return L;
  const it=(L.inc||[]).find(x=>x.id==='idol354');
  if(it){it.label=fill354(z.g?.kind==='band'?U448.incBand:U448.inc,o448(z));it.note=U448.incNote;}
 }catch(e){console.error(e);}
 return L;
}
if(typeof lifestyleBase282==='object'&&lifestyleBase282&&typeof lifestyleBase282.lines27514==='function'){
 const b=lifestyleBase282.lines27514;lifestyleBase282.lines27514=function(...a){return relabel448(b.apply(this,a));};
}else if(typeof lines27514==='function'){const b=lines27514;lines27514=function(...a){return relabel448(b.apply(this,a));};}

// ---------- Финал 309 ----------
if(B448.facts309)facts309=function(L,...a){
 const out=B448.facts309.call(this,L,...a);
 try{
  const Z=L?.H?.idol;if(!Z||Z.v!==354||kind448(Z.cc)!=='show'||L.child||!Array.isArray(out))return out;
  const mk=(k,v,text,score)=>({k,v,score:Math.round(score*100)/100,text:typeof f309cap==='function'?f309cap(text):text});
  for(let i=out.length-1;i>=0;i--)if(['idol354','idol354f','idolDeb354'].includes(out[i].k))out.splice(i,1);
  const res=Z.sh?.res||Z.end?.why,K=Z.show,f=L.H.gender==='f';
  if(K&&['out','late','fin','win'].includes(res))out.push(mk(res==='win'?(f?'idolWin448f':'idolWin448'):'idolShow448',1,fill354(U448.fact.show,{K,V:U448.res[res]}),res==='win'?2.8:res==='fin'?2.2:1.4));
  if(Z.stage==='artist'||Z.end?.stage==='artist')out.push(mk('idolDeb448',1,fill354(U448.fact.deb,{A:Z.agency}),2.4));
  out.sort((x,y)=>y.score-x.score||String(x.k).localeCompare(String(y.k)));
 }catch(e){console.error(e);}
 return out;
};
try{if(typeof finaleTitles309!=='undefined'&&Array.isArray(finaleTitles309))for(const x of U448.titles)if(!finaleTitles309.some(y=>y.f===x.f&&y.t===x.t))finaleTitles309.push(x);}catch(e){console.error(e);}

// ---------- Обучение: возраст 11 и вопрос «Как стать айдолом?» знают новые страны ----------
try{if(typeof age405If==='object'&&age405If&&typeof age405If.idol==='function'){const b=age405If.idol;age405If.idol=function(...a){try{if(kind448(s?.country)==='show'&&on448())return false;if(kind448(s?.country)==='agency'&&!on448())return false;}catch(e){}return b.apply(this,a);};}}catch(e){console.error(e);}
try{if(typeof faq404Q!=='undefined'&&Array.isArray(faq404Q)){const q=faq404Q.find(x=>x&&x.id==='idol');if(q){q.ans=U448.faq;q.age=[11,17];q.syn=(q.syn||'')+' телешоу кастинг шоу талантов лейбл';}}}catch(e){console.error(e);}
