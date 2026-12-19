'use strict';
// 377 «Переехать к партнёру» (числа и слова — move377-data.js; тест — tools/verify377_move.js).
// Замер 19.12 (report-1912): с 323 «съехаться» можно только к себе — проверка cohabitWhy323 требует ваше своё или съёмное
// жильё, исполнитель делает партнёра жильцом. Переездов героя между городами стало втрое меньше. Второй путь — герой
// переезжает к партнёру; ход 323 «к себе» не тронут.
//  1. Одна проверка toPartnerWhy377(P) для обеих сторон (ваш ход и ответ «Лучше я к тебе» на предложение партнёра
//     съехаться): взрослые, нынешний партнёр, ещё не вместе, никто не под стражей, доверие и напряжение — как у 323,
//     у партнёра своё жильё (своё или съёмное, не у его родителей — по возрасту ухода страны 303 и зерну человека), в нём
//     хватает спален вам и детям (вашим и его, кто живёт с ним), партнёр в другой стране — нужно право там жить.
//     Согласие партнёра — число на кнопке = исход (h2752 по человеку, месяцу и попытке; «Помогает / Мешает» в окне).
//  2. В вашем городе: вы снимаете жильё — уведомление хозяину по сроку страны 275.76 (s.lease27576 с to 'partner377'),
//     аренда идёт до срока, переезд — в начале месяца выезда (leaseMonth27576) прежним moveHome('host'); своё жильё
//     остаётся вашим (сдать — прежними путями); у родителей, в общежитии, без жилья — сразу. Жилец у партнёра — прежняя
//     модель 'host': ваша доля за жильё (homeCost) — строка «Доля за жильё у партнёра», партнёр платит половину общих
//     расходов (householdDeal54). Прогноз 275.76 видит переезд к партнёру (dest27576, asMoved27576, leaseOnce27576).
//  3. Партнёр в другом городе или стране: согласие — и прежний путь переезда «Близкий» (moveOptions68('family') →
//     moveConfirm68: потери работы и учёбы 275.78, машина 273.7, дети family270, питомцы 183); переехали — живёте вместе.
//  4. Расстались до переезда — уведомление отозвано, аренда продолжается; после переезда — прежний 275.79 (жили у
//     бывшего — съезжаете на съёмное).
// Под navigator.webdriver без window.__move377On всё новое выключено. Отрисовка и окна не пишут; случайные числа игры не
// тратятся (h2752). s.move377 {v, n — попытки, retry, far, wait} заводит только кнопка; продолжение 274 его снимает.
const B377={};
for(const k of ['show','familyHouseholdPerson270','householdMenu54','initiativeMenu68','dest27576','asMoved27576','leaseOnce27576',
 'leaseMonth27576','leaseExitMenu27576','housingBuild2734','finishAdultPlan55','forecast27514','lines27514','endPair27579','finishMove16','advanceMonth','choose','transformLife274','actionCatalog24'])
 B377[k]=typeof window[k]==='function'?window[k]:null;
const C377=move377Cfg,T377=move377T;

function on377(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__move377On;}catch(e){return true;}}
function t377(){return s?.clock?.ticks??0;}
function h377(k){return typeof h2752==='function'?h2752('377|'+k):.5;}
function fin377(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl377(x,a,b){return Math.max(a,Math.min(b,x));}
function pct377(x){return Math.round(cl377(fin377(x),0,1)*100)+'%';}
function fill377(text,o={}){
 const g=o.N&&typeof o.N==='object'?o.N.gender:null;
 return String(text||'').replace(/\{([A-Z])\}/g,(m,k)=>o[k]==null?m:typeof o[k]==='object'?(o[k].name||''):String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>g==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function month377(t){try{return typeof month273==='function'?month273(t,monthOf273):String(dateLabel86(t));}catch(e){return '';}}
function since377(t){try{return typeof sinceMonth273==='function'?sinceMonth273(t):'с '+month377(t);}catch(e){return '';}}
function inM377(t){try{return typeof inMonth273==='function'?inMonth273(t):'в '+String(dateLabel86(t)).toLowerCase();}catch(e){return '';}}
function mon377(n){n=Math.round(fin377(n));const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'месяц':a>=2&&a<=4&&(b<12||b>14)?'месяца':'месяцев');}
function rd377(){return s?.move377||{};}
function st377(){const z=s.move377??={v:377};z.n??={};z.retry??={};return z;}
function rec377(title,text){const head=s.log?.[0];log(title,text,'Отношения',true);return s.log?.[0]!==head;}
function quiet377(drop,fn){
 const L0=log,R0=typeof render==='function'?render:null,got=[];
 log=function(title,...a){if(drop.includes(title)){got.push([title,...a]);return;}return L0.call(this,title,...a);};
 if(R0)render=function(){};
 try{return {out:fn(),got};}finally{log=L0;if(R0)render=R0;}
}
// Человек по id — и умерший (living его уже не вернёт).
function anyone377(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
// Занят ли партнёр (отпуск, больница, командировка — where278): причина или ''.
function busy377(P,t){try{return typeof busy278==='function'?String(busy278(P,t)||''):'';}catch(e){return '';}}
// Где партнёр теперь, если не в вашем городе.
function movedWhy377(P){return P.country!==s.country?fill377(T377.why.movedAbroad,{N:P}):fill377(T377.why.moved,{N:P});}

// ======================= Жильё партнёра (только чтение) =======================
function city377(P){try{return (typeof personCity62==='function'?personCity62(P):null)||P.city18||(cities[P.country]||[])[0]||'';}catch(e){return P.city18||'';}}
// Как npcHome59, но без записи: своё жильё (estates58, он в жильцах), записанное съёмное или то, что npcHome59 заведёт.
function phome377(P){
 if(!P)return null;
 const cc=P.country,city=city377(P);
 let listing=null,tenure='rent';
 try{
  const as=(s.estates58?.assets||[]).find(a=>a.type==='property'&&(a.owners?.[P.id]||0)>0&&a.property?.country===cc&&a.property.city===city&&(a.residents||[]).includes(P.id));
  if(as){tenure='own';listing=as.property.listing41||(typeof stableHome59==='function'?stableHome59(cc,city,as.property.area,as.property.id,as.property.kind):null);}
  else if(P.home59?.country===cc&&P.home59.city===city&&!P.home59.asset)listing=P.home59.listing;
  else if(typeof stableHome59==='function')listing=stableHome59(cc,city,'suburb',P.id);
 }catch(e){console.error(e);}
 if(!listing)return null;
 return {cc,city,tenure,listing,area:listing.area||'suburb',bedrooms:Math.max(1,Math.round(fin377(listing.bedrooms,1)))};
}
// Перед переездом (по кнопке — писать можно): дом партнёра заводится тем же npcHome59, район — npcArea288 (как у родителей).
function prep377(P){
 try{if(typeof npcHome59==='function')npcHome59(P);}catch(e){console.error(e);}
 try{if(typeof npcArea288==='function')npcArea288(P,city377(P));}catch(e){console.error(e);}
}
// Живёт ли партнёр с родителями: доля по возрасту вокруг возраста ухода страны (303), зерно — человек; с возрастом доля
// только падает (кто съехал — не возвращается). Родители известны (bio27) и все умерли — не с родителями.
function atParents377(P){
 if(!P||P.married)return false;
 try{
  const ps=(s.people||[]).filter(q=>q&&q.id!==P.id&&((P.bio27?.parents||[]).includes(q.id)||(q.bio27?.children||[]).includes(P.id)));
  if(ps.length&&ps.every(q=>q.alive===false))return false;
 }catch(e){}
 const cc=P.country,row=typeof parents303Country!=='undefined'?(parents303Country[cc]||parents303Country.nl):null;
 let L=row?(P.gender==='f'?row.f:row.m):25;if(!Number.isFinite(L))L=99;
 const A=C377.parents,d=fin377(P.age,30)-Math.min(L,45);
 let share=cl377(A.mid-d*A.step,0,A.hi);
 if(row&&['marriage','patri'].includes(row.norm)&&fin377(P.age,30)<Math.min(L,45)+10)share=Math.max(share,A.mar);
 return h377('par|'+P.id)<share;
}
function kids377(){
 try{return (s.people||[]).filter(p=>p&&p.alive!==false&&fin377(p.age)<18&&typeof ownChild53==='function'&&ownChild53(p)&&(typeof childLocal55!=='function'||childLocal55(p)));}catch(e){return [];}
}
function stepKids377(P){return (s.people||[]).filter(p=>p&&p.alive!==false&&fin377(p.age)<18&&p.step363?.of===P.id&&p.step363.home==='p');}
function pets377(){
 try{return (s.pets||[]).filter(p=>p&&p.alive!==false&&(typeof familyPetMine270!=='function'||familyPetMine270(p))&&(typeof petAtHome183!=='function'||petAtHome183(p)));}catch(e){return [];}
}
function need377(P){return 1+Math.ceil((kids377().length+stepKids377(P).length)/2);}
function local377(P,ph){return !!P&&P.country===s.country&&(ph||phome377(P))?.city===residenceCity();}
function jailed377(P){return P?.custody145?.status==='serving';}
function heroJail377(){try{return typeof courtCustody94==='function'&&courtCustody94();}catch(e){return false;}}
function farOk377(P){const f=rd377().far;return !!f&&f.pid===P?.id&&fin377(f.until)>=t377();}
function moving377(){return (s.clock?.tasks||[]).some(t=>t.kind==='pathMove'&&!['completed','cancelled'].includes(t.state));}
// Снимаете обычное жильё (не общежитие) — выезд по уведомлению 275.76.
function leaseNeeded377(){try{return typeof leaseWhy27576==='function'&&!leaseWhy27576();}catch(e){return false;}}
function moveQ377(area){try{return moveQuote40('host',area);}catch(e){const m=fin377(c().cost)*.015;return {moving:m,deposit:0,refund:0,needed:m};}}
// Ваша доля за жильё у партнёра — та же homeCost, что спишет месяц (s.housing на время вызова — как после переезда).
function hostCost377(P,ph){
 const h=s.housing;if(!h||!ph)return 0;
 const nh={...h,mode:'host',active:true,occupant:P.id,city:ph.city,area:ph.area,propertyId:null,room40:false};delete nh.listing41;
 try{s.housing=nh;return fin377(homeCost());}catch(e){return 0;}finally{s.housing=h;}
}

// ======================= Одна проверка =======================
// o.ini — ответ на предложение партнёра (без паузы после «нет»); o.read — только чтение причины для окна.
function toPartnerWhy377(P,o={}){
 const W=T377.why;
 if(!P||P.alive===false||!s||s.dead)return W.gone;
 if(fin377(s.age)<18||fin377(P.age)<18)return W.minor;
 if(typeof currentPartner!=='function'||currentPartner()?.id!==P.id)return W.partner;
 const h=s.housing||{};
 if(P.cohabit||h.occupant===P.id)return W.together;
 if(heroJail377())return W.heroJail;
 if(jailed377(P))return fill377(W.jail,{N:P});
 const busy=busy377(P,t377());if(busy)return busy;
 const tr=Math.round(fin377(P.inner?.trust)),stn=Math.round(fin377(P.inner?.strain));
 if(tr<C377.trust)return fill377(W.trust,{X:tr,Y:C377.trust});
 if(stn>C377.strain)return fill377(W.strain,{X:stn,Y:C377.strain});
 const n=s.lease27576;
 if(n&&s.clock&&!(typeof stale27576==='function'&&stale27576(n)))return n.to==='partner377'&&n.pid===P.id?fill377(W.notice,{D:month377(n.at)}):W.noticeOther;
 if(moving377())return W.moving;
 if(farOk377(P))return fill377(W.farReady,{N:P});
 const r=fin377(rd377().retry?.[P.id]);
 if(!o.ini&&r>t377())return fill377(W.retry,{N:P,D:since377(r)});
 if(['own','rent'].includes(h.mode)&&h.occupant&&h.occupant!==P.id){const q=typeof living==='function'?living(h.occupant):null;if(q)return fill377(W.occupied,{N:q});}
 if(atParents377(P))return fill377(W.parents,{N:P});
 const ph=phome377(P);
 if(!ph)return fill377(W.noHome,{N:P});
 const need=need377(P);
 if(ph.bedrooms<need)return fill377(W.rooms,{N:P,X:ph.bedrooms,Y:need});
 if(P.country!==s.country){
  let ok=false;try{ok=typeof permission16==='function'&&permission16(P.country,'study');}catch(e){ok=false;}
  if(!ok)return fill377(W.abroad,{C:typeof inCountry27536==='function'?inCountry27536(P.country):countries[P.country]?.name||''});
 }
 if(local377(P,ph)&&!leaseNeeded377()){
  const q=moveQ377(ph.area);
  if(Math.max(0,fin377(s.cash))+.001<fin377(q.needed))return fill377(W.money,{M:money(q.needed)});
 }
 return '';
}
// Согласие партнёра — {p, help, hurt}; o.ini — он сам предложил жить вместе.
function toPartnerOdds377(P,o={}){
 const A=C377.odds,F=T377.f,help=[],hurt=[];
 const add=(v,t)=>{if(v>=.02)help.push(t);else if(v<=-.02)hurt.push(t);return v;}; // мелочь в «Помогает / Мешает» не пишем
 const tr=fin377(P?.inner?.trust),stn=fin377(P?.inner?.strain),aff=fin377(P?.inner?.affection,fin377(P?.bond,50));
 let p=A.base;
 p+=add((tr-C377.trust)*A.trust,fill377(F.trust,{X:Math.round(tr)}));
 p+=add(stn*A.strain,fill377(F.strain,{X:Math.round(stn)}));
 if(P?.married)p+=add(A.wed,F.wed);
 const w=(aff-50)*A.warm;p+=add(w,w>=0?F.warm:F.cold);
 const k=kids377().length;if(k)p+=add(Math.max(A.kidMax,k*A.kid),fill377(F.kids,{X:k}));
 const pt=pets377().length;if(pt)p+=add(Math.max(A.petMax,pt*A.pet),fill377(F.pets,{X:pt}));
 const ph=phome377(P);
 if(ph?.tenure==='own')p+=add(A.own,F.own);
 if(ph&&ph.bedrooms===need377(P)&&need377(P)>1)p+=add(A.tight,F.tight);
 if(ph&&!local377(P,ph))p+=add(A.far,F.far);
 if(o.ini)p+=add(A.ini,fill377(F.ini,{N:P}));
 return {p:cl377(p,A.lo,A.hi),help,hurt};
}

// ======================= Ход: окно и ответ =======================
function lbl377(P){const ph=phome377(P);return ph&&!local377(P,ph)?fill377(T377.btnFar,{N:P,C:ph.city}):fill377(T377.btn,{N:P});}
function hint377(P,o={}){const why=toPartnerWhy377(P,o);if(why)return {why,hint:why};return {why:'',hint:fill377(T377.askHint,{X:pct377(toPartnerOdds377(P,o).p)})};}
function farGo377(P,auto){
 try{
  if(auto){if(typeof queueMove68==='function')return queueMove68('family',P.id,'family');return false;}
  if(typeof moveOptions68==='function')moveOptions68('family',P.id);
 }catch(e){console.error(e);}
 return true;
}
function toPartnerMenu377(id,back){
 const P=typeof living==='function'?living(id):null;if(!P||!s||s.dead)return;
 const T=T377,why=toPartnerWhy377(P),ph=phome377(P),x=toPartnerOdds377(P),local=ph&&local377(P,ph);
 const goBack=typeof back==='function'?back:()=>{};
 const rows=[];
 if(ph){
  rows.push({label:T.rowWhere,value:fill377(T.rowWhereV,{C:ph.city,T:fill377(ph.tenure==='own'?T.own:T.rent,{N:P})})});
  rows.push({label:T.rowRooms,value:fill377(T.rowRoomsV,{X:ph.bedrooms,Y:need377(P)})});
 }
 const h=s.housing||{};
 if(local&&leaseNeeded377()){
  const N=typeof noticeMonths27576==='function'?noticeMonths27576(s.country):1;
  rows.push({label:T.rowLease,value:fill377(T.rowLeaseV,{X:mon377(N),D:month377(t377()+N+1)})});
 }else if(h.mode==='own'&&h.active)rows.push({label:T.rowOwnHome,value:T.rowOwnHomeV});
 rows.push({label:T.rowMove,value:local?fill377(T.rowMoveV,{M:money(moveQ377(ph.area).moving)}):T.rowMoveFar});
 if(ph)rows.push({label:T.rowMonth,value:fill377(T.rowMonthV,{M:money(hostCost377(P,ph))})});
 const withYou=[...kids377().map(k=>k.name),...pets377().map(p=>p.name)];
 if(withYou.length)rows.push({label:T.rowWith,value:withYou.join(', ')});
 rows.push({label:T.rowChance,value:pct377(x.p)});
 if(x.help.length)rows.push({label:T.help,value:x.help.join(', ')});
 if(x.hurt.length)rows.push({label:T.hurt,value:x.hurt.join(', ')});
 const ready=farOk377(P);
 const opts=[];
 if(ready)opts.push({label:T.go,hint:fill377(T.farReadyHint,{D:month377(rd377().far.until)}),fn:()=>farGo377(P,false)});
 else opts.push({label:T.ask,hint:why||fill377(T.askHint,{X:pct377(x.p)}),disabled:!!why,why:why||undefined,noTry351:true,fn:()=>toPartnerAsk377(id,{back:goBack})});
 const abroadNoRight=!!why&&why===abroadWhy377(P);
 if(abroadNoRight)opts.push({label:T.docs,fn:()=>{try{openPath16('mobility');}catch(e){console.error(e);}}});
 opts.push({label:T.back,fn:goBack});
 const title=fill377(T.title,{N:P});
 if(typeof nextCard273!=='undefined')nextCard273={kind:'move377',area:T.area,title,h2:'hide',build:()=>({text:false,sub:fill377(local||!ph?T.intro:T.introFar,{N:P}),rows,
  main:[opts[0].label,...(abroadNoRight?[T.docs]:[])],foot:[T.back]})};
 try{show(title,'',opts);}finally{if(typeof nextCard273!=='undefined')nextCard273=null;}
}
// Ответ партнёра: число на кнопке = исход. o.ini — id предложения партнёра «съехаться» (ответ «Лучше я к тебе»);
// o.auto — без окон (стенд): переезд в другой город сразу ставится делом прежнего пути.
function toPartnerAsk377(id,o={}){
 const P=typeof living==='function'?living(id):null;
 if(!P||!s||s.dead)return false;
 const why=toPartnerWhy377(P,{ini:!!o.ini});
 if(why){if(typeof toast==='function')toast(why);return false;}
 const z=st377(),T=t377(),n=fin377(z.n[P.id]),x=toPartnerOdds377(P,{ini:!!o.ini});
 // Согласие уже есть, а окно питомцев закрыли без переезда — не переспрашиваем, пока ждём (C377.wait).
 const pre=!!z.wait&&z.wait.pid===P.id&&T-fin377(z.wait.t)<=C377.wait;
 const ok=pre||h377('ask|'+P.id+'|'+T+'|'+n)<x.p;
 if(!pre)z.n[P.id]=n+1;
 if(!ok){
  const at=T+C377.retry;z.retry[P.id]=at;
  const list=T377.no,line=list[Math.floor(h377('no|'+P.id+'|'+T+'|'+n)*list.length)%list.length];
  rec377(fill377(T377.noTitle,{N:P}),fill377(line,{N:P,D:since377(at)}));
  try{if(typeof remember==='function')remember(P,fill377(T377.memNo,{N:P}));}catch(e){}
  try{save();render();}catch(e){}
  return false;
 }
 delete z.retry[P.id];
 if(o.ini){
  try{const q=initiatives68().offers.find(x=>x.id===o.ini);if(q&&q.status==='offered'){q.status='accepted';q.to377=1;}}catch(e){console.error(e);}
 }
 try{if(typeof remember==='function')remember(P,fill377(T377.memYes,{N:P}));}catch(e){}
 const ph=phome377(P);
 if(!local377(P,ph)){
  z.far={pid:P.id,t:T,until:T+C377.farOk,city:ph?.city||'',cc:P.country};
  rec377(fill377(T377.recTitle,{N:P}),fill377(T377.recFar,{N:P,C:ph?.city||'',D:month377(z.far.until)}));
  try{save();}catch(e){}
  farGo377(P,!!o.auto);
  try{render();}catch(e){}
  return true;
 }
 prep377(P);
 const ph2=phome377(P)||ph;
 if(leaseNeeded377()){
  const N=typeof noticeMonths27576==='function'?noticeMonths27576(s.country):1,at=T+N+1;
  s.lease27576={sig:leaseSig27576(),t0:T,at,to:'partner377',pid:P.id,n:N,cc:s.country};
  rec377(fill377(T377.recTitle,{N:P}),fill377(T377.recNotice,{N:P,C:ph2.city,X:mon377(N),D:month377(at)}));
  try{save();render();}catch(e){}
  return true;
 }
 const q=moveQ377(ph2.area);
 const moved=moveNow377(P,ph2);
 if(moved){
  delete z.wait;
  rec377(fill377(T377.recTitle,{N:P}),fill377(T377.recNow,{N:P,C:ph2.city,M:money(q.moving),H:money(hostCost377(P,ph2))}));
 }else if(typeof $==='function'&&$('#modal')?.open){
  // Прежнее окно (питомцы при съезде от родителей 291) спросило, кто поедет: переезд — по его кнопке.
  if(!pre)rec377(fill377(T377.recTitle,{N:P}),fill377(T377.recWait,{N:P,C:ph2.city}));
  z.wait={pid:P.id,t:pre?z.wait.t:T};
 }else if(typeof toast==='function')toast(toPartnerWhy377(P)||T377.failToast);
 try{save();render();}catch(e){}
 return moved;
}
// Переезд сейчас прежним moveHome('host'); запись «Новый адрес» — в нашей. true — переехали.
function moveNow377(P,ph){
 const r=quiet377(['Новый адрес'],()=>{try{return moveHome('host',ph.city,ph.area,null,P.id);}catch(e){console.error(e);return false;}});
 const ok=s.housing?.mode==='host'&&s.housing.occupant===P.id;
 if(ok)settle377(P);
 else if(r.got.length){for(const g of r.got)log(...g);}
 return ok;
}
// Живёте у партнёра: он с вами, общие расходы — договорённость family54 (как у всех путей «съехались»).
function settle377(P){
 P.cohabit=true;P.separateHome61=false;P.city18=residenceCity();
 if(s.housing?.mode==='host'&&s.housing.occupant===P.id)s.housing.host377=P.id; // у кого живёте — для записи, если хозяин уедет
 try{const z=family54();if(!z.agreements[P.id]||z.agreements[P.id].city!==residenceCity()||z.agreements[P.id].country!==s.country)z.agreements[P.id]=householdDefault54(P);}catch(e){console.error(e);}
}
function done377(P,dep){
 const ph=phome377(P);
 rec377(fill377(T377.doneTitle,{N:P}),fill377(T377.doneText,{N:P,C:ph?.city||residenceCity(),H:money(fin377(homeCost()))})+(dep||''));
}

// ======================= Входы =======================
// «Разговор · Имя» (chapter.js talk): рядом с «Предложить жить вместе» — постоянная обёртка show по заголовку.
function talkOpts377(title,opts){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!P||P.cohabit||title!=='Разговор · '+P.name||fin377(s.age)<18)return opts;
 const lab=lbl377(P);if(opts.some(o=>String(o?.label||'')===lab))return opts;
 const add=opt377(P,lab);
 const i=opts.findIndex(o=>String(o?.label||'')==='Предложить жить вместе');
 return i>=0?[...opts.slice(0,i+1),add,...opts.slice(i+1)]:[...opts,add];
}
if(B377.show)show=function(title,text,opts,...rest){
 try{if(on377()&&s&&!s.dead&&Array.isArray(opts)&&typeof title==='string'&&title.startsWith('Разговор · '))opts=talkOpts377(title,opts);}catch(e){console.error(e);}
 return B377.show.call(this,title,text,opts,...rest);
};
// Подмена show на один вызов (как 323).
function once377(test,fn,run){
 const old=show;let done=false;
 show=function(title,text,opts,...more){
  if(!done&&test(title,opts)){done=true;show=old;try{const r=fn(title,text,opts||[]);if(r&&r.opts)opts=r.opts;}catch(e){console.error(e);}}
  return old.call(this,title,text,opts,...more);
 };
 try{return run();}finally{if(!done)show=old;}
}
// Кнопка входа: открывает окно «Переехать к партнёру»; причина, из-за которой нельзя, — серой кнопкой (кроме права жить за
// границей — из окна ведёт кнопка «Документы и переезд», и «ждёт вас» — из окна ведёт «Собраться в дорогу»).
function opt377(P,label){
 const x=hint377(P),ready=farOk377(P),abroad=x.why&&x.why===abroadWhy377(P);
 const o={label:label||lbl377(P),hint:ready?fill377(T377.farReadyHint,{D:month377(rd377().far.until)}):x.hint,fn:()=>toPartnerMenu377(P.id)};
 if(x.why&&!ready&&!abroad){o.disabled=true;o.why=x.why;}
 return o;
}
function abroadWhy377(P){return fill377(T377.why.abroad,{C:typeof inCountry27536==='function'?inCountry27536(P.country):countries[P.country]?.name||''});}
// «Обсудить совместную жизнь · Имя»: у нынешнего партнёра «Переехать к этому человеку» (сразу, при доверии 45) — наш ход.
if(B377.familyHouseholdPerson270)familyHouseholdPerson270=function(id,...r){
 const P=typeof living==='function'?living(id):null;
 if(!on377()||!P||!s||s.dead||currentPartner()?.id!==P.id||P.cohabit)return B377.familyHouseholdPerson270.call(this,id,...r);
 return once377(t=>t==='Обсудить совместную жизнь · '+P.name,(t,text,opts)=>({opts:opts.map(o=>String(o?.label||'')==='Переехать к этому человеку'?opt377(P):o)}),
  ()=>B377.familyHouseholdPerson270.call(this,id,...r));
};
// «Быт и договорённости»: 323 «Переехать к партнёру · Город» (за границу) — наш ход; в своей стране — тоже.
if(B377.householdMenu54)householdMenu54=function(...args){
 const P=typeof currentPartner==='function'?currentPartner():null;
 if(!on377()||!P||!s||s.dead||P.cohabit||fin377(s.age)<18)return B377.householdMenu54.apply(this,args);
 return once377(t=>t==='Быт и договорённости',(t,text,opts)=>{
  const i=opts.findIndex(o=>/^Переехать к партнёру/.test(String(o?.label||'')));
  if(i>=0){const out=opts.slice();out[i]=opt377(P);return {opts:out};} // подпись 323 — по полу партнёра (lbl377)
  const add=opt377(P),j=opts.findIndex(o=>String(o?.label||'')==='Обсудить съезд'),k=opts.findIndex(o=>String(o?.label||'')==='Общение на расстоянии');
  const at=j>=0?j+1:k>=0?k:opts.length;
  return {opts:[...opts.slice(0,at),add,...opts.slice(at)]};
 },()=>B377.householdMenu54.apply(this,args));
};
// Предложение партнёра съехаться: ещё ответ «Лучше я к тебе» (та же проверка, число на кнопке = исход).
if(B377.initiativeMenu68)initiativeMenu68=function(id,...r){
 const q=typeof initiatives68==='function'?initiatives68().offers.find(x=>x.id===id):null,P=q&&living(q.person);
 if(!on377()||!q||!P||q.kind!=='cohabit'||!s||s.dead||currentPartner()?.id!==P.id)return B377.initiativeMenu68.call(this,id,...r);
 return once377(t=>String(t).startsWith(P.name+' '),(t,text,opts)=>{
  const why=toPartnerWhy377(P,{ini:true});
  const add={label:T377.ini,hint:why||fill377(T377.iniHint,{N:P,X:pct377(toPartnerOdds377(P,{ini:true}).p)}),disabled:!!why,why:why||undefined,noTry351:true,
   fn:()=>toPartnerAsk377(P.id,{ini:id})};
  const i=opts.findIndex(o=>String(o?.label||'')==='Согласиться');
  return {opts:i>=0?[...opts.slice(0,i+1),add,...opts.slice(i+1)]:[add,...opts]};
 },()=>B377.initiativeMenu68.call(this,id,...r));
};

// ======================= Аренда 275.76: выезд к партнёру =======================
// Куда выйдет на тике выезда: к партнёру, если он всё ещё ваш партнёр с жильём в вашем городе и хватает на переезд, иначе
// переезд не состоится — уведомление снимается, аренда продолжается (stay377). Одна функция для месяца и прогноза.
function destPartner377(n,cash){
 const P=typeof living==='function'?living(n.pid):null;
 const W=T377.why;
 if(!P||P.alive===false){const D=anyone377(n.pid);return {to:'stay377',why:D?fill377(W.goneN,{N:D}):W.gone};}
 if(currentPartner()?.id!==P.id)return {to:'stay377',why:W.partner};
 if(jailed377(P))return {to:'stay377',why:fill377(W.jail,{N:P})};
 if(P.cohabit||s.housing?.occupant===P.id)return {to:'stay377',why:W.together}; // уже съехались у вас
 const ph=phome377(P);
 if(!ph)return {to:'stay377',why:fill377(W.noHome,{N:P})};
 if(P.country!==s.country||ph.city!==residenceCity())return {to:'stay377',why:movedWhy377(P)};
 // Та же проверка, что у moveHome('host'): доверие от 45 (иначе moveHome откажет — пишем настоящую причину).
 const tr=Math.round(fin377(P.inner?.trust));
 if(tr<45)return {to:'stay377',why:fill377(W.lowTrust,{X:tr,Y:45})};
 const busy=busy377(P,t377());if(busy)return {to:'stay377',why:busy};
 const q=moveQ377(ph.area);
 if(Math.max(0,fin377(cash))+.001<fin377(q.needed))return {to:'stay377',why:fill377(W.money,{M:money(q.needed)})};
 return {to:'partner377',p:P,city:ph.city,area:ph.area,moving:fin377(q.moving)};
}
if(B377.dest27576)dest27576=function(n,cash,...r){
 if(n&&n.to==='partner377')return destPartner377(n,cash);
 return B377.dest27576.call(this,n,cash,...r);
};
// Строки месяца после выезда к партнёру: жилец у партнёра (как после moveHome('host')) — договорённость family54 и место
// партнёра (city18) на время расчёта, всё возвращается как было.
if(B377.asMoved27576)asMoved27576=function(d,fn,...r){
 if(!d||(d.to!=='partner377'&&d.to!=='stay377'))return B377.asMoved27576.call(this,d,fn,...r);
 if(d.to==='stay377')return fn();
 const h=s.housing,f=s.family17,had=f&&Object.prototype.hasOwnProperty.call(f,'household'),hh=f?.household;
 const fin=s.finance40,leases=fin?.leases,serial=fin?.leaseSerial;
 const P=d.p,pc=P.cohabit,sep=P.separateHome61,c18=P.city18;
 const hadZ=Object.prototype.hasOwnProperty.call(s,'family54'),ag=s.family54?.agreements,hadA=!!ag&&Object.prototype.hasOwnProperty.call(ag,P.id),a0=hadA?ag[P.id]:undefined;
 const nh={...h};delete nh.listing41;delete nh.maintenance41;delete nh.deposit43;
 Object.assign(nh,{mode:'host',active:true,occupant:P.id,city:d.city,area:d.area,propertyId:null,room40:false,deposit:0});
 try{
  s.housing=nh;P.cohabit=true;P.separateHome61=false;if(fin&&Array.isArray(leases))fin.leases=leases.slice();
  return fn();
 }finally{
  s.housing=h;P.cohabit=pc;P.separateHome61=sep;P.city18=c18;
  if(fin){if(Array.isArray(leases))fin.leases=leases;fin.leaseSerial=serial;}
  if(f){if(had)f.household=hh;else delete f.household;}
  if(!hadZ)delete s.family54;
  else{const z=s.family54?.agreements;if(z){if(hadA)z[P.id]=a0;else delete z[P.id];}}
 }
};
if(B377.leaseOnce27576)leaseOnce27576=function(n,tick,...r){
 if(!n||n.to!=='partner377')return B377.leaseOnce27576.call(this,n,tick,...r);
 const d=destAt27576(n);
 if(d.to==='stay377')return 0; // аренда продолжается — залог у хозяина
 let v=B377.leaseOnce27576.call(this,n,tick,...r);
 if(typeof fc27576!=='undefined'&&fc27576>0&&tick===n.at)v-=fin377(d.moving);
 return v;
};
if(B377.forecast27514)forecast27514=function(...args){
 const out=B377.forecast27514.apply(this,args);
 try{
  const n=typeof active27576==='function'?active27576():null;
  if(n&&n.to==='partner377'&&Array.isArray(out)){
   const d=destAt27576(n),none=commit27576T.lsFcNone,Pn=d.p||anyone377(n.pid);
   for(const r of out){
    if(r.tick!==n.at||!Array.isArray(r.notes))continue;
    r.notes=r.notes.filter(x=>!String(x).startsWith(none)&&!(d.to==='stay377'&&(/^вернут залог /.test(x)||x===commit27576T.lsFcEnd)));
    r.notes.push(d.to==='partner377'?fill377(T377.fcTo,{N:d.p,M:money(d.moving)}):fill377(T377.fcStay,{N:Pn||{}}));
   }
  }
 }catch(e){console.error(e);}
 return out;
};
// Месяц выезда (в начале monthlyFinance, до денег): переезд к партнёру прежним moveHome('host') или отмена.
if(B377.leaseMonth27576)leaseMonth27576=function(...a){
 const n=s?.lease27576;
 if(!n||n.to!=='partner377'||s.dead)return B377.leaseMonth27576.apply(this,a);
 if(leaseWhy27576()||leaseSig27576()!==n.sig||s.clock.ticks<n.at||stale27576(n))return B377.leaseMonth27576.apply(this,a);
 const d=dest27576(n,s.cash),dep=deposit27576(n),P=anyone377(n.pid);
 delete s.lease27576;
 if(d.to==='partner377'){
  const ok=moveNow377(d.p,{city:d.city,area:d.area});
  if(ok){
   const D=dep&&dep.amount>=1?fill377(T377.doneDep,{M:money(dep.amount),D:dep.due===n.at?'вернули':'вернут '+inM377(dep.due)}):'';
   done377(d.p,D);return;
  }
  d.why=T377.why.moveFail;
 }
 const y=String(d.why||''),Y=P&&y.startsWith(P.name)?y:y.charAt(0).toLowerCase()+y.slice(1);
 if(P)rec377(fill377(T377.cancelTitle,{N:P}),fill377(T377.cancelWhy,{N:P,Y}));
};
// Окно «Аренда» с уведомлением к партнёру: «Куда» и «Кого заденет» — нашими словами.
if(B377.leaseExitMenu27576)leaseExitMenu27576=function(...a){
 const n=typeof active27576==='function'?active27576():null;
 if(!n||n.to!=='partner377')return B377.leaseExitMenu27576.apply(this,a);
 const T=commit27576T,P=anyone377(n.pid),keep={lsNone:T.lsNone,lsWhoKidsNone:T.lsWhoKidsNone,lsWhoPetsNone:T.lsWhoPetsNone};
 try{
  T.lsNone=P?fill377(T377.lsWhere,{N:P}):T.lsNone;T.lsWhoKidsNone=T377.lsKids;T.lsWhoPetsNone=T377.lsPets;
  return B377.leaseExitMenu27576.apply(this,a);
 }finally{Object.assign(T,keep);}
};
// Карточка «Жильё и дорога» (housingBuild2734, 275.76): строка «Выезд» — «к партнёру — Имя», а не «пока без своего жилья».
if(B377.housingBuild2734)housingBuild2734=function(...a){
 const n=typeof active27576==='function'?active27576():null;
 if(!n||n.to!=='partner377')return B377.housingBuild2734.apply(this,a);
 const T=commit27576T,P=anyone377(n.pid),keep=T.lsNone;
 try{if(P)T.lsNone=fill377(T377.lsWhere,{N:P});return B377.housingBuild2734.apply(this,a);}finally{T.lsNone=keep;}
};
// «Финансы»: доля за жильё у партнёра — своей подписью.
if(B377.lines27514)lines27514=function(...a){
 const L=B377.lines27514.apply(this,a);
 try{
  const h=s.housing,P=typeof currentPartner==='function'?currentPartner():null;
  if(on377()&&h?.active&&h.mode==='host'&&P&&h.occupant===P.id){const r=(L.out||[]).find(l=>l.id==='rent');if(r)r.label=fill377(T377.rentLabel,{N:P});}
 }catch(e){console.error(e);}
 return L;
};

// ======================= Расставание, переезд в другой город, ожидание окна =======================
if(B377.endPair27579)endPair27579=function(P,...r){
 const out=B377.endPair27579.call(this,P,...r);
 try{
  if(P&&s&&!s.dead){
   const n=s.lease27576;
   if(n&&n.to==='partner377'&&n.pid===P.id){delete s.lease27576;rec377(fill377(T377.cancelTitle,{N:P}),T377.cancelBreak);}
   const z=s.move377;
   if(z?.far?.pid===P.id){delete z.far;rec377(fill377(T377.cancelTitle,{N:P}),fill377(T377.cancelFar,{N:P}));}
   if(z?.wait?.pid===P.id)delete z.wait;
  }
 }catch(e){console.error(e);}
 return out;
};
// Переезд «Близкий» к партнёру, с которым договорились: живёте вместе.
if(B377.finishMove16)finishMove16=function(t,...r){
 const z=s?.move377,P0=z?.far&&t&&t.basis==='family'&&t.source===z.far.pid&&typeof living==='function'?living(t.source):null;
 const out=B377.finishMove16.call(this,t,...r);
 try{
  if(P0&&s.housing?.mode==='host'&&s.housing.occupant===P0.id&&currentPartner()?.id===P0.id){
   delete z.far;settle377(P0);done377(P0,'');
  }else if(P0&&z.far&&P0.country===s.country&&city377(P0)===residenceCity())delete z.far; // переезд закончен иначе — согласие больше не нужно
 }catch(e){console.error(e);}
 return out;
};
// Вы живёте у партнёра (режим 'host'), а он уехал один (autonomy55: cohabit=false, occupant=null) — режим без хозяина
// навсегда (дёшево, «у близкого»). Как ensureHome при уехавшем хозяине: снимаете сами — 'rent', запись. P — кто уехал.
function hostless377(P){
 const h=s?.housing;
 if(!h||!h.active||h.mode!=='host'||h.occupant||fin377(s.age)<18)return false;
 h.mode='rent';h.occupant=null;h.propertyId=null;
 const who=P||anyone377(h.host377);
 delete h.host377;
 log(who?fill377(T377.hostGoneTitle,{N:who}):'Жилищная договоренность закончилась',who?fill377(T377.hostGone,{N:who}):T377.hostGoneAnon,'Жильё',true);
 return true;
}
if(B377.finishAdultPlan55)finishAdultPlan55=function(...a){
 const h=s?.housing,P0=on377()&&h&&h.mode==='host'&&h.occupant?anyone377(h.occupant):null;
 const out=B377.finishAdultPlan55.apply(this,a);
 try{if(P0&&s.housing.mode==='host'&&!s.housing.occupant)hostless377(P0);}catch(e){console.error(e);}
 return out;
};
// Переезд, который спросило прежнее окно (питомцы 291), закончился по его кнопке — запись о переезде к партнёру.
function wait377(){
 const z=s?.move377,w=z?.wait;if(!w||s.dead)return;
 const P=typeof living==='function'?living(w.pid):null;
 if(P&&s.housing?.mode==='host'&&s.housing.occupant===P.id){delete z.wait;settle377(P);done377(P,'');return;}
 if(t377()>fin377(w.t)+C377.wait||!P)delete z.wait;
}
if(B377.choose)choose=function(...a){
 const out=B377.choose.apply(this,a);
 try{if(s?.move377?.wait)wait377();}catch(e){console.error(e);}
 return out;
};
if(B377.advanceMonth)advanceMonth=function(...a){
 const out=B377.advanceMonth.apply(this,a);
 try{
  const z=s?.move377;
  if(z&&!s.dead){
   if(z.wait)wait377();
   if(z.far&&fin377(z.far.until)<t377()&&!moving377())delete z.far;
   const F=z.far&&anyone377(z.far.pid);
   if(z.far&&(!F||F.alive===false||(!moving377()&&F.country===s.country&&city377(F)===residenceCity())))delete z.far; // партнёр уже в вашем городе
  }
  if(on377()&&s&&!s.dead){hostless377(null);if(s.housing?.host377&&(s.housing.mode!=='host'||s.housing.occupant!==s.housing.host377))delete s.housing.host377;}
 }catch(e){console.error(e);}
 return out;
};
if(B377.transformLife274)transformLife274=function(F,O,...rest){
 const out=B377.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&typeof F==='object'){delete F.move377;if(F.lease27576?.to==='partner377')delete F.lease27576;}}catch(e){}
 return out;
};
// «Найти действие» → «Переехать к партнёру».
if(B377.actionCatalog24)actionCatalog24=function(...args){
 const list=B377.actionCatalog24.apply(this,args);
 try{
  if(on377()&&Array.isArray(list)){
   const P=typeof currentPartner==='function'?currentPartner():null,why=!P?T377.noPartner:P.cohabit?T377.why.together:'';
   list.push({id:'move377',group:'Жильё',label:T377.find,keywords:T377.findWords,reason:s?.dead?' ':why,fn:()=>{const Q=currentPartner();if(Q)toPartnerMenu377(Q.id);}});
  }
 }catch(e){console.error(e);}
 return list;
};
