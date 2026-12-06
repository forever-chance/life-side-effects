'use strict';
// Сборка 294.3 «Богатые и бедные страны» (данные — fixes2943-data.js, правки сценария — inflation294.js «294.3»;
// CHANGES-294.txt). Реальный уровень жизни (средняя зарплата к стоимости жизни) Германии был ×1,14 к России, а к 2090-м
// Россия выходила вперёд. Теперь — уровни 2021 года поправками к индексу 294, а не правкой таблиц (у INF=off и внутри
// rawCall294 всё как до 294.3). Одна мера на всех — героя и людей:
// • om — зарплаты и жильё (idx294(cc,'w'/'h'): зарплаты economy97 и вакансии, аренда и цена м² объявлений, своё жильё,
//   плата за учёбу, countries.wage); K — ещё к countries[cc].wage (средняя зарплата страны: доходы близких, гонорары,
//   медицина, пенсии 283): была выше зарплаты economy97 в 1,02–1,87 раза — теперь везде в 1,2 раза; pi — цены вещей
//   (idx294(cc,'p'): машины, рынки 98, поездки, переезд; только br, mx, cn, id). Жильё — своя мера oh, если она есть в
//   строке (Мексика), иначе om.
// • nu (таблица) — «корзина»: countries[cc].cost (всё, что игра считает долей стоимости жизни: еда и счета героя,
//   доля в жилье у родителей и у близкого, дети, нужды людей 308, доля героя родителям, социальная помощь, пороги
//   бедности 298, расходы на детей 301, «свободные деньги» родителей) × pi × nu. В бедной стране средний человек живёт
//   скромнее немецкой корзины: зарплаты там ниже, но и тратят меньше. Аренда без объявления (homeCost по доле cost) —
//   в мере жилья (om), как объявления. Стандартная корзина (финал 309, таблица T) — cost × pi без nu.
// • Своё дело K не видит (businessW263, enterpriseMarket165, enterpriseWage155): выручка и расходы дела — в одной мере.
// • Новая жизнь (s.inf294.b2943 = 2022) — поправки целиком. Старое сохранение (b2943 = год открытия) — в год открытия
//   ничего не меняется, дальше ступени в январь за inflation2943.steps лет; номинальное в сохранении (зарплата работы —
//   её индексация 294 идёт по рядам без поправок, аренда по договору, деньги, долги) не трогается.
// • Пенсии 283: стаж до года открытия (s.pension283.x2943) — в прежней мере, стаж после и минимальные, пособие,
//   пороги 283.1, пенсии людей — в нынешней (pensionCalc283, wage283; назначенная пенсия — в мере года назначения).
// Прогноз = факт: поправка зависит только от страны и года. Отрисовка ничего не пишет, случайные числа не тратятся.

const fix2943Base={idx294,wage283:typeof wage283==='function'?wage283:null,
 pensionCalc283:typeof pensionCalc283==='function'?pensionCalc283:null,
 ensure294:typeof ensure294==='function'?ensure294:null,
 homeCost:typeof homeCost==='function'?homeCost:null,
 businessW263:typeof businessW263==='function'?businessW263:null,
 enterpriseMarket165:typeof enterpriseMarket165==='function'?enterpriseMarket165:null,
 enterpriseWage155:typeof enterpriseWage155==='function'?enterpriseWage155:null,
 lvlH309:typeof lvlH309==='function'?lvlH309:null,
 pricesText294:typeof pricesText294==='function'?pricesText294:null};
let noK2943=0,kYear2943=null,noNu2943=0;

function row2943(cc){return typeof inflation2943!=='undefined'?inflation2943.rows?.[cc]||null:null;}
function full2943(cc,key){
 const v=row2943(cc)?.[key];return Number.isFinite(v)&&v>0?v:1;
}
// Доля поправки на год Y: 1 — целиком (новая жизнь), 0 — нет (сохранение до 294.3, ещё не открытое ей; жизнь без
// состояния 294 — как индекс 294: «якорь на этот год»). Без жизни (s нет) — целиком.
function ramp2943(st,Y){
 const live=typeof s!=='undefined'&&!!s;
 const b3=st?(typeof b2943Of294==='function'?b2943Of294(st):Infinity):live?Infinity:Y0_294;
 if(b3<=Y0_294)return 1;
 if(b3===Infinity)return 0;
 const y=Number.isFinite(Y)?Y:(live?s.year:b3);
 const n=Math.max(1,inflation2943.steps||1);
 return Math.max(0,Math.min(1,(y-b3)/n));
}
function facSt2943(st,cc,key,Y){
 const v=full2943(cc,key);if(v===1)return 1;
 const r=ramp2943(st,Y);
 return r>=1?v:r<=0?1:Math.pow(v,r);
}
function fac2943(cc,key,Y){return facSt2943(typeof state294==='function'?state294():null,cc,key,Y);}
function on2943(){return typeof s!=='undefined'&&!!s&&!off294();}
function nu2943(cc,Y){return on2943()?fac2943(cc,'nu',Y):1;}
// Ключ поправки для вида индекса 294: цены — pi, зарплаты — om, жильё — oh (своя мера, если есть в строке: Мексика), иначе om.
function kind2943(cc,kind){return kind==='p'?'pi':kind==='h'&&Number.isFinite(row2943(cc)?.oh)?'oh':'om';}

// Индекс 294 с поправкой уровня страны.
idx294=function(cc,kind='p',Y){
 const v=fix2943Base.idx294.call(this,cc,kind,Y);
 if(!on2943())return v;
 return v*fac2943(cc,kind2943(cc,kind),Y);
};

// Средняя зарплата страны: ещё K (кроме своего дела; назначенная пенсия — K года назначения).
// Стоимость жизни (корзина): ещё nu.
for(const [cc,k] of Object.entries(countries)){
 const dw=Object.getOwnPropertyDescriptor(k,'wage');
 if(dw&&dw.get&&full2943(cc,'K')!==1)Object.defineProperty(k,'wage',{configurable:true,enumerable:true,
  get(){const v=dw.get.call(this);return noK2943>0||!on2943()?v:v*fac2943(cc,'K',kYear2943??undefined);},
  set(v){dw.set.call(this,v);}});
 const dc=Object.getOwnPropertyDescriptor(k,'cost');
 if(dc&&dc.get&&full2943(cc,'nu')!==1)Object.defineProperty(k,'cost',{configurable:true,enumerable:true,
  get(){const v=dc.get.call(this);return on2943()&&noNu2943<=0?v*fac2943(cc,'nu'):v;},
  set(v){dc.set.call(this,v);}});
}
function noK2943Call(fn,self,args){noK2943++;try{return fn.apply(self,args);}finally{noK2943--;}}
if(fix2943Base.businessW263)businessW263=function(...a){return noK2943Call(fix2943Base.businessW263,this,a);};
if(fix2943Base.enterpriseMarket165)enterpriseMarket165=function(...a){return noK2943Call(fix2943Base.enterpriseMarket165,this,a);};
if(fix2943Base.enterpriseWage155)enterpriseWage155=function(...a){return noK2943Call(fix2943Base.enterpriseWage155,this,a);};

// Аренда без объявления (доля cost: без жилья, снимаете по старой записи, комната finance40) — в мере жилья, как объявления.
if(fix2943Base.homeCost)homeCost=function(...a){
 const v=fix2943Base.homeCost.apply(this,a);
 try{
  const h=s?.housing;if(!h||!on2943()||!(v>0))return v;
  if(h.active&&h.mode!=='rent')return v;
  if(h.listing41||(typeof housingListing41==='function'&&housingListing41()))return v;
  if(typeof parentLiving17==='function'&&parentLiving17())return v;
  if(s.housing42&&typeof activeStay42==='function'&&activeStay42())return v;
  const cc=s.country,f=fac2943(cc,kind2943(cc,'h'))/(fac2943(cc,'pi')*fac2943(cc,'nu'));
  return f===1?v:v*f;
 }catch(e){console.error(e);return v;}
};

// ---------- Пенсии 283 ----------
// Средняя страны для пенсии: назначенная (pen294 — год назначения) — K того года; иначе нынешняя мера.
if(fix2943Base.wage283)wage283=function(...a){
 const Y=typeof pen294!=='undefined'&&pen294&&Number.isFinite(pen294.Y)?pen294.Y:null;
 if(Y==null)return fix2943Base.wage283.apply(this,a);
 const keep=kYear2943;kYear2943=Y;
 try{return fix2943Base.wage283.apply(this,a);}finally{kYear2943=keep;}
};
// Стаж до года открытия старого сохранения копился от прежней средней: на время расчёта его доли переводятся в нынешнюю
// меру (x0 / f, f — поправка средней на год назначения или на сейчас), пенсия за эти годы та же; стаж после — как есть.
function adjRec2943(rec,x0,f){
 const back=[];
 if(!rec||typeof rec!=='object')return back;
 for(const [cc,x] of Object.entries(x0)){
  const r=rec[cc],k=f(cc);if(!r||!(x>0)||!(k>0)||k===1||!Number.isFinite(r.x))continue;
  back.push([r,r.x]);r.x+=x*(1/k-1);
 }
 return back;
}
// Процент замещения по шкале страны (nrr283) — по непереведённой доле (как её копили), перевод — только к сумме: пенсия за
// прежние годы та же и на ступенчатом участке шкалы (br, ru, mx, us).
function nrrMap2943(rec,map){
 if(!rec||typeof rec!=='object')return;
 for(const r of Object.values(rec)){const p=r&&Number(r.p);if(!(p>0)||!Number.isFinite(r.x))continue;map.push(r);}
}
if(fix2943Base.pensionCalc283)pensionCalc283=function(...a){
 const st=typeof st283==='function'?st283():null,x0=st?.x2943;
 if(!st||!x0||!on2943())return fix2943Base.pensionCalc283.apply(this,a);
 const Y=st.ret?(typeof grantYear294==='function'?grantYear294(st.ret):s.year):s.year;
 const f=cc=>fac2943(cc,'om',Y)*fac2943(cc,'K',Y);
 const recs=[st.rec,st.ret?.rec27563,st.ret?.frz2831,st.frz2831];
 const orig=[];for(const R of recs){const m=[];nrrMap2943(R,m);for(const r of m)orig.push([r,r.x]);}
 const back=[];for(const R of recs)back.push(...adjRec2943(R,x0,f));
 // доля после перевода → доля до перевода (то же деление, что в pensionCalc283: fin283(r.x)/fin283(r.p))
 const tab=new Map();
 const fin=v=>typeof fin283==='function'?fin283(v):(Number.isFinite(v)?v:0);
 for(const [r,x] of orig){const p=fin(r.p);if(!(p>0))continue;const k=fin(r.x)/p;if(!tab.has(k))tab.set(k,fin(x)/p);}
 const nrr0=typeof nrr283==='function'?nrr283:null;
 if(nrr0)nrr283=function(T,x){return nrr0.call(this,T,tab.has(x)?tab.get(x):x);};
 try{return fix2943Base.pensionCalc283.apply(this,a);}
 finally{if(nrr0)nrr283=nrr0;for(const [r,x] of back)r.x=x;}
};
// Открытие старого сохранения: стаж до этого года — в прежней мере (снимок сумм долей по странам). Весь год открытия
// поправки нет (ступень 0), поэтому снимок верен в любой месяц этого года: его ставят открытие (ensure294 — новые
// сохранения; режим 'ls' восстанавливает жизнь раньше этого файла — тогда конец файла и открытие через «Персонажи») и
// первый месяц хода (advanceMonth).
function snapRec2943(){
 try{
  if(typeof s==='undefined'||!s)return;
  const b3=s.inf294?.b2943;
  if(!Number.isFinite(b3)||!(b3>Y0_294)||s.year!==b3)return;
  const P=s.pension283;if(!P?.rec||P.x2943)return;
  P.x2943=Object.fromEntries(Object.entries(P.rec).filter(([,r])=>r&&r.x>0).map(([cc,r])=>[cc,r.x]));
 }catch(e){console.error(e);}
}
if(fix2943Base.ensure294)ensure294=function(...a){
 const out=fix2943Base.ensure294.apply(this,a);
 snapRec2943();
 return out;
};
if(typeof advanceMonth==='function'){const am2943=advanceMonth;advanceMonth=function(...a){snapRec2943();return am2943.apply(this,a);};}
if(typeof loadCharacter==='function'){const lc2943=loadCharacter;loadCharacter=function(...a){const out=lc2943.apply(this,a);snapRec2943();return out;};}

// ---------- Финал 309 ----------
// Уровни жизни H — с её поправками (суммы); сравнение стран — стандартная корзина (без nu) и K жизни H.
if(fix2943Base.lvlH309)lvlH309=function(H,cc,kind,Y,...rest){
 const v=fix2943Base.lvlH309.call(this,H,cc,kind,Y,...rest);
 if(v==null||off294())return v;
 return v*facSt2943(H?.inf294,cc,kind2943(cc,kind),Y);
};
// «На среднюю зарплату можно купить»: средняя зарплата / стандартная корзина страны c0 в год Y жизни H.
function stdBuy2943(H,c0,Y){
 const B=typeof countryBase294!=='undefined'?countryBase294[c0]:null;if(!B||!(B.wage>0)||!(B.cost>0))return null;
 if(off294())return B.wage/B.cost;
 const st=H?.inf294,lw=fix2943Base.lvlH309?fix2943Base.lvlH309(H,c0,'w',Y):null,lp=fix2943Base.lvlH309?fix2943Base.lvlH309(H,c0,'p',Y):null;
 const w=B.wage*(lw??1)*facSt2943(st,c0,'om',Y)*facSt2943(st,c0,'K',Y),p=B.cost*(lp??1)*facSt2943(st,c0,'pi',Y);
 return w>0&&p>0?w/p:null;
}

// ---------- «Цены и зарплаты» ----------
// В старом сохранении, пока поправка входит, — что меняется каждый январь сверх обычного роста цен и зарплат.
function ramp2943Line(cc){
 if(!on2943())return '';
 const st=typeof state294==='function'?state294():null,b3=st&&typeof b2943Of294==='function'?b2943Of294(st):Infinity;
 if(!(b3>Y0_294)||b3===Infinity)return '';
 const n=Math.max(1,inflation2943.steps||1),end=b3+n;
 if(!(s.year<end))return '';
 const pct=v=>{const d=Math.round((Math.pow(v,1/n)-1)*100);return d===0?'':(d>0?'+':'−')+Math.abs(d)+'%';};
 const w=pct(full2943(cc,'om')),c=pct(full2943(cc,'pi')*full2943(cc,'nu')),k=pct(full2943(cc,'K')*full2943(cc,'om'));
 const h=pct(full2943(cc,kind2943(cc,'h'))),parts=[];
 if(h===w){if(w)parts.push('зарплаты на новых местах и аренда — примерно '+w);}
 else{if(w)parts.push('зарплаты на новых местах — примерно '+w);if(h)parts.push('аренда — '+h);}
 if(c)parts.push('повседневные расходы — '+c);
 if(k&&k!==w)parts.push('доходы близких — '+k);
 if(!parts.length)return '';
 return 'До января '+end+' года каждый январь сверх обычного роста цен и зарплат: '+parts.join(', ')+'. Ваша нынешняя зарплата и аренда по договору растут как прежде.';
}
if(fix2943Base.pricesText294)pricesText294=function(...a){
 const t=fix2943Base.pricesText294.apply(this,a);
 try{const line=ramp2943Line(s.country);if(line&&typeof t==='string')return t+(t?' ':'')+line;}catch(e){console.error(e);}
 return t;
};

// ---------- Банк = игра ----------
// Доход партнёра для банка (fixes2759): шкала «зарплата страны против городской» была страховкой, пока зарплата страны
// где-то была выше городской в разы. С 294.3 средняя страны везде выше зарплат economy97 в одну и ту же меру, и игра
// платит партнёру от неё — банк считает то же, без шкалы.
if(typeof partnerScale2759==='function'){const ps2943=partnerScale2759;partnerScale2759=function(...a){return on2943()?1:ps2943.apply(this,a);};}

// ---------- Цены не корзиной ----------
// Корзина (nu) — то, как живёт средний человек страны. Машина (ремонт, топливо, стоянка, износ, паром, перевоз), лагерь за
// границей, уход за питомцем в поездке и билеты гастролёров — вещи по ценам (pi), без nu; ЭКО, донорские клетки и
// усыновление — как лечение price284 (по зарплатам: om, без pi и nu).
function noNu2943Call(fn,self,args){noNu2943++;try{return fn.apply(self,args);}finally{noNu2943--;}}
function costW2943(cc){
 if(!on2943())return 1;
 cc=cc||s.country;
 const v=fac2943(cc,'om')/(fac2943(cc,'pi')*fac2943(cc,'nu'));
 return Number.isFinite(v)&&v>0?v:1;
}
if(typeof vehicleCost56==='function'){const f=vehicleCost56;vehicleCost56=function(...a){return noNu2943Call(f,this,a);};}
if(typeof vehicleRepairQuote56==='function'){const f=vehicleRepairQuote56;vehicleRepairQuote56=function(...a){return noNu2943Call(f,this,a);};}
if(typeof transportMoveQuote56==='function'){const f=transportMoveQuote56;transportMoveQuote56=function(...a){return noNu2943Call(f,this,a);};}
if(typeof journeyCarQuote57==='function'){const f=journeyCarQuote57;journeyCarQuote57=function(...a){return noNu2943Call(f,this,a);};}
if(typeof journeyPetFee57==='function'){const f=journeyPetFee57;journeyPetFee57=function(...a){return noNu2943Call(f,this,a);};}
if(typeof price307==='function'){const f=price307;price307=function(sh,...a){return sh?.fmt==='abroad'?noNu2943Call(f,this,[sh,...a]):f.call(this,sh,...a);};}
if(typeof price292==='function'){const f=price292;price292=function(con,...a){return con?.foreign?noNu2943Call(f,this,[con,...a]):f.call(this,con,...a);};}
// Клиника дома (за границей — цены той страны в евро, как были).
function clinicW2943(q){
 try{
  if(!q||!on2943()||q.dest!==s.country||!(q.clinic>0))return q;
  const k=costW2943();if(k===1)return q;
  const c0=q.clinic;q.clinic=Math.round(c0*k);q.cost=(q.cost||0)+q.clinic-c0;
 }catch(e){console.error(e);}
 return q;
}
if(typeof donorQuote27519==='function'){const f=donorQuote27519;donorQuote27519=function(...a){return clinicW2943(f.apply(this,a));};}
if(typeof eggQuote27562==='function'){const f=eggQuote27562;eggQuote27562=function(...a){return clinicW2943(f.apply(this,a));};}
if(typeof adoptQuote27519==='function'){const f=adoptQuote27519;adoptQuote27519=function(...a){const q=f.apply(this,a);if(q&&Number.isFinite(q.cost))q.cost*=costW2943();return q;};}

// ---------- Цель «Запас» 314 ----------
// Запас — месяцы своих расходов (корзина): в старом сохранении, пока поправка входит, нужная сумма идёт и за nu.
function reserve2943(x){return !!x&&/^m\d/.test(String(x.what||''));}
if(typeof setGoal296==='function'){const f=setGoal296;setGoal296=function(key,kind,ctx,...a){
 if(kind==='save'&&reserve2943(ctx)&&on2943())ctx={...ctx,nu2943:nu2943(ctx.cc||s.country)};
 return f.call(this,key,kind,ctx,...a);
};}
if(typeof need314==='function'){const f=need314;need314=function(goal,...a){
 const out=f.call(this,goal,...a);
 try{
  const x=goal?.ctx;
  if(!out||!reserve2943(x)||!on2943()||!(out.need>0))return out;
  const k=nu2943(x.cc||s.country)/(x.nu2943>0?x.nu2943:1);
  if(Number.isFinite(k)&&k>0&&k!==1)out.need*=k;
 }catch(e){console.error(e);}
 return out;
};}

snapRec2943();
