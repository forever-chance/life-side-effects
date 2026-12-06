'use strict';
// Сборка 294.3 «Богатые и бедные страны» (данные — fixes2943-data.js, правки сценария — inflation294.js «294.3»;
// CHANGES-294.txt). Реальный уровень жизни (средняя зарплата к стоимости жизни) Германии был ×1,14 к России, а к 2090-м
// Россия выходила вперёд. Теперь:
// • Уровни 2021 года — поправками к индексу 294, а не правкой таблиц (у INF=off и внутри rawCall294 всё как до 294.3):
//   pi — к ценам (idx294(cc,'p'): cost, move, рынки 98, поездки, машины), om — к зарплатам и жилью (idx294(cc,'w'/'h'):
//   зарплаты economy97 и вакансии, аренда и цена м², плата за учёбу, countries.wage), K — только к countries[cc].wage
//   (средняя зарплата страны для близких, гонораров, медицины, кошельков, бедности, финала): она была выше зарплаты
//   economy97 в 1,02–1,87 раза — теперь везде в 1,2 раза.
// • Новая жизнь (s.inf294.b2943 = 2022) — новые уровни сразу. Старое сохранение (b2943 = год открытия) — в год открытия
//   ничего не меняется, дальше поправки входят ступенями в январь за inflation2943.steps лет: номинальные суммы в
//   сохранении (зарплата нынешней работы, аренда по договору, деньги, долги) не трогаются, а новые вакансии, объявления,
//   цены и доходы близких сдвигаются понемногу; «Цены и зарплаты» в «Финансах» говорят, до какого года.
// • Своё дело K не видит (businessW263, enterpriseMarket165, enterpriseWage155): выручка и расходы дела — в одной мере.
// • Пенсии и пособия 283 в старом сохранении — в прежней мере (wage283 видит поправки года открытия, то есть никакие):
//   стаж x копился от прежней средней, иначе пенсия упала бы на поправку; у новой жизни — новые уровни.
// • Финал 309 считает уровни жизни H (lvlH309) с её поправками; переезд семьи 275.29 — по прежним зарплатам в евро.
// • Нужды людей (кошельки 308) и порог бедности семьи (298) — в мере страны: × min(1, T)^needPow (ниже).
// Прогноз = факт: поправка зависит только от страны и года (как индекс 294, at27514 подменяет s.year). Отрисовка
// ничего не пишет, случайные числа не тратятся.

const fix2943Base={idx294,wage283:typeof wage283==='function'?wage283:null,
 businessW263:typeof businessW263==='function'?businessW263:null,
 enterpriseMarket165:typeof enterpriseMarket165==='function'?enterpriseMarket165:null,
 enterpriseWage155:typeof enterpriseWage155==='function'?enterpriseWage155:null,
 lvlH309:typeof lvlH309==='function'?lvlH309:null,
 pov298:typeof pov298==='function'?pov298:null,
 wallet308:typeof wallet308==='function'?wallet308:null,
 income308:typeof income308==='function'?income308:null,
 pricesText294:typeof pricesText294==='function'?pricesText294:null};
let base2943=0,noK2943=0;

function row2943(cc){return typeof inflation2943!=='undefined'?inflation2943.rows?.[cc]||null:null;}
function full2943(cc,key){const v=row2943(cc)?.[key];return Number.isFinite(v)&&v>0?v:1;}
// Доля поправки на год Y: 1 — целиком (новая жизнь), 0 — нет (сохранение до 294.3, ещё не открытое ей; жизнь без
// состояния 294 — как индекс 294: «якорь на этот год»). Без жизни (s нет) — целиком.
function ramp2943(st,Y){
 const live=typeof s!=='undefined'&&!!s;
 const b3=st?(typeof b2943Of294==='function'?b2943Of294(st):Infinity):live?Infinity:Y0_294;
 if(b3<=Y0_294)return 1;
 if(b3===Infinity)return 0;
 const y=base2943>0?b3:(Number.isFinite(Y)?Y:(typeof s!=='undefined'&&s?s.year:b3));
 const n=Math.max(1,inflation2943.steps||1);
 return Math.max(0,Math.min(1,(y-b3)/n));
}
function facSt2943(st,cc,key,Y,val){
 const v=Number.isFinite(val)&&val>0?val:full2943(cc,key);if(v===1)return 1;
 const r=ramp2943(st,Y);
 return r>=1?v:r<=0?1:Math.pow(v,r);
}
function fac2943(cc,key,Y){return facSt2943(typeof state294==='function'?state294():null,cc,key,Y);}

// Индекс 294 с поправкой уровня страны.
idx294=function(cc,kind='p',Y){
 const v=fix2943Base.idx294.call(this,cc,kind,Y);
 if(typeof s==='undefined'||!s||off294())return v;
 return v*fac2943(cc,kind==='p'?'pi':'om',Y);
};

// Средняя зарплата страны: ещё K (кроме своего дела и мер «как без индекса»).
for(const [cc,k] of Object.entries(countries)){
 if(full2943(cc,'K')===1)continue;
 const d=Object.getOwnPropertyDescriptor(k,'wage');if(!d||!d.get)continue;
 Object.defineProperty(k,'wage',{configurable:true,enumerable:true,
  get(){const v=d.get.call(this);return noK2943>0||off294()?v:v*fac2943(cc,'K');},
  set(v){d.set.call(this,v);}});
}
function noK2943Call(fn,self,args){noK2943++;try{return fn.apply(self,args);}finally{noK2943--;}}
if(fix2943Base.businessW263)businessW263=function(...a){return noK2943Call(fix2943Base.businessW263,this,a);};
if(fix2943Base.enterpriseMarket165)enterpriseMarket165=function(...a){return noK2943Call(fix2943Base.enterpriseMarket165,this,a);};
if(fix2943Base.enterpriseWage155)enterpriseWage155=function(...a){return noK2943Call(fix2943Base.enterpriseWage155,this,a);};

// Пенсии и пособия: поправки года, с которого действует 294.3 (старое сохранение — никакие, новая жизнь — все).
if(fix2943Base.wage283)wage283=function(...a){base2943++;try{return fix2943Base.wage283.apply(this,a);}finally{base2943--;}};

// Финал 309: уровни жизни H — с её поправками.
if(fix2943Base.lvlH309)lvlH309=function(H,cc,kind,Y,...rest){
 const v=fix2943Base.lvlH309.call(this,H,cc,kind,Y,...rest);
 if(v==null||off294())return v;
 const st=H?.inf294;
 return v*facSt2943(st,cc,kind==='p'?'pi':'om',Y);
};

// Переезд семьи за границу (275.29) — по-прежнему по зарплатам economy97 2021 года в евро (salaryEur27529, rawCall294):
// веса стран откалиброваны на них; уровни 294.3 его не трогают.

// Нужды людей в бедной стране (кошельки 308, бедность семьи 298): «корзина» игры — по ценам страны, а уровень жизни ниже:
// средний человек там тратит меньше немецкой корзины. Нужды × nu = min(1, T)^needPow (Германия и богаче — как было; Индия
// 0,30 → ×0,43, Россия 0,55 → ×0,66), со ступенями старого сохранения. Иначе средний взрослый в Индии, Египте, Индонезии
// тратил бы больше, чем зарабатывает, и не копил бы ничего. Расходы героя и цены не меняются.
function nu2943(cc){
 if(typeof s==='undefined'||!s||off294())return 1;
 const T=row2943(cc)?.T,g=inflation2943.needPow;
 if(!(T>0)||T>=1||!(g>0))return 1;
 return facSt2943(typeof state294==='function'?state294():null,cc,'_need',undefined,Math.pow(T,g));
}
// Кошелёк человека (308): нужды — в мере его страны (одна функция для месяца и прогноза — прогноз = факт).
if(fix2943Base.wallet308)wallet308=function(p,cash,I,need,...rest){
 const f=p&&countries[p.country]?nu2943(p.country):1;
 return fix2943Base.wallet308.call(this,p,cash,I,f===1?need:fin294(need)*f,...rest);
};
if(fix2943Base.income308)income308=function(p,...rest){
 const o=fix2943Base.income308.call(this,p,...rest),f=p&&countries[p.country]?nu2943(p.country):1;
 return o&&f!==1?{...o,N:o.N*f}:o;
};
// Бедность семьи героя-ребёнка (298): нужды, пособие на детей и пол социальной помощи — в той же мере (cost страны × nu на
// время расчёта; доход — как был). Средняя семья бедной страны — «туго», а не «тяжело»; низкий достаток — по-прежнему
// тяжело. Деньги семьи не меняются — только ступень сцен и мыслей.
let need2943=0;
for(const [cc,k] of Object.entries(countries)){
 const d=Object.getOwnPropertyDescriptor(k,'cost');if(!d||!d.get)continue;
 Object.defineProperty(k,'cost',{configurable:true,enumerable:true,
  get(){const v=d.get.call(this);return need2943>0?v*nu2943(cc):v;},
  set(v){d.set.call(this,v);}});
}
if(fix2943Base.pov298)pov298=function(...a){need2943++;try{return fix2943Base.pov298.apply(this,a);}finally{need2943--;}};

// «Цены и зарплаты»: в старом сохранении, пока поправка входит, — до какого года.
function ramp2943Line(cc){
 if(typeof s==='undefined'||!s||off294())return '';
 const st=typeof state294==='function'?state294():null,b3=st&&typeof b2943Of294==='function'?b2943Of294(st):Infinity;
 if(!(b3>Y0_294)||b3===Infinity)return '';
 const n=Math.max(1,inflation2943.steps||1),end=b3+n;
 if(!(s.year<end))return '';
 const real=full2943(cc,'om')/full2943(cc,'pi');
 if(Math.abs(Math.log(real))<.005)return '';
 const pct=Math.round(Math.abs(Math.pow(real,1/n)-1)*100);
 if(!pct)return '';
 return real<1
  ?'До января '+end+' года зарплаты на новых местах и аренда будут каждый год отставать от цен примерно на '+pct+'%.'
  :'До января '+end+' года зарплаты на новых местах и аренда будут каждый год обгонять цены примерно на '+pct+'%.';
}
if(fix2943Base.pricesText294)pricesText294=function(...a){
 const t=fix2943Base.pricesText294.apply(this,a);
 try{const line=ramp2943Line(s.country);if(line&&typeof t==='string')return t+(t?' ':'')+line;}catch(e){console.error(e);}
 return t;
};
