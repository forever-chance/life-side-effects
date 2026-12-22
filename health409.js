'use strict';
// Сборка 409 «Здоровье и продолжительность жизни».
//
// Было: риск смерти «от здоровья» (health259.js, deathChance258) — 3,8% в 80 лет при сглаженном здоровье 65, +7% за год
// возраста и +11% за очко здоровья ниже 65. Но здоровье само держится у потолка, а потолок у всех одинаков и после 70
// падает на 2 очка в год — значит, риск у всех рос примерно на 27% в год (удвоение за 2,6 года). Почти все, кто дожил
// до старости, умирали в 79–83, в любой стране и любого пола: японка и россиянин — в одном и том же возрасте, разница
// полов — только во внешней части 258.1 до 70 лет; долгожителей не было.
//
// Стало: тот же один бросок в день рождения (Math.random в mortality258, поток случайных чисел не сдвигается), другой
// порог здоровья:
//   риск = at · e^(b·(возраст − A)) · e^(beta·(обычное − сглаженное здоровье)),  не больше 0,9;
//  • A — по стране и полу (health409Age, подобрано по траекториям): возраст, в котором у обычного человека этой страны
//    риск равен at (5%); цель подбора — средний возраст смерти доживших до 16 (health409Country, e0 — по памяти);
//  • b — рост с возрастом (мужчины +16%, женщины +18,5% в год при том же здоровье — удвоение за 4–4,5 года, а не за
//    2,6): возрасты смерти расходятся, есть 95+; разброс здоровья между людьми добавляет своё, как у людей;
//  • обычное здоровье — то, к которому сглаженное здоровье приходит у человека на потолке с обычной формой
//    (health259: ageCeiling259, форма 20); выше обычного (форма, отдых, лечение) — риск ниже, ниже (болезни,
//    привычки 261, выгорание, хроника) — выше: +7% за очко (было +11% вместе с возрастом — смесь возраста и здоровья).
// Потолок здоровья (health259) не тронут: привычки, выгорание, травмы 315, болезни 281 читают его как раньше.
//
// Внешняя часть 258.1 (mortality2581.js) достраивала 45q15 страны поверх того, что до 60 даёт здоровье «у обычного
// игрока» — одним числом на все страны (cfg.health). Теперь здоровье до 60 своё у каждой страны и пола (part409) —
// scale2581 считает внешнюю часть от него: 45q15 страны остаётся целью 258.1.
//
// Болезнь с предупреждением 281 берёт риск здоровья через mortality2581Base.deathChance258 — здесь он и заменён:
// план болезни считает его так же, на возрасте A+k. Старые сохранения: здоровье не меняется, при открытии ничего не
// пишется — меняется только порог броска с ближайшего дня рождения. Продолжение 274 — как было (страна и пол нового героя).
// window.__health409Off — прежний риск (стенды «до/после»). Тесты, которые ставят deathChance258 = () => 0, выключают всё.
// Подключается после mortality2581.js (подменяет свойство mortality2581Base.deathChance258 и функцию scale2581).

const health409Base={
 deathChance258:typeof mortality2581Base==='object'&&mortality2581Base?mortality2581Base.deathChance258:(typeof deathChance258==='function'?deathChance258:null),
 scale2581:typeof scale2581==='function'?scale2581:null
};

function off409(){return typeof window!=='undefined'&&!!window.__health409Off;}
function g409(g){return g==='f'?'f':'m';}
function ceil409(age){
 const C=health409Cfg,base=typeof ageCeiling259==='function'?ageCeiling259(age):(age<=30?100:age<=50?100-.6*(age-30):age<=70?88-1.2*(age-50):Math.max(5,64-2*(age-70)));
 return base+(100-base)*.5*C.fitRef/100;
}
// Обычное сглаженное здоровье по возрасту: та же сглаживающая (30% нового в год), что в mortality258, от потолка с
// обычной формой. Память страницы (не s; объект, а не верхний let — проба 351 верхние let/var сохраняет).
const ref409M={a:null};
function ref409(age){
 let ref409Memo=ref409M.a;
 if(!ref409Memo){
  ref409Memo=ref409M.a=[];let t=ceil409(0);
  for(let a=0;a<=120;a++){t+=.3*(ceil409(a)-t);ref409Memo[a]=t;}
 }
 const a=Math.max(0,Math.min(120,Math.round(+age||0)));
 return ref409Memo[a];
}
function age409(cc,g){
 const r=health409Age[cc],G=g409(g);
 const v=r?.[G];
 return Number.isFinite(v)?v:health409Cfg.def[G];
}
// Риск здоровья за год в возрасте age при сглаженном здоровье trend (страна и пол — явно; без них — герой).
function health409(age,trend,cc=s?.country,g=s?.gender){
 if(!(age>=16))return 0;
 const C=health409Cfg;
 const t=Number.isFinite(trend)?trend:ref409(age);
 const b=g409(g)==='f'&&Number.isFinite(C.bf)?C.bf:C.b;
 const v=C.at*Math.exp(b*(age-age409(cc,g)))*Math.exp(C.beta*(ref409(age)-t));
 return Number.isFinite(v)?Math.min(.9,Math.max(0,v)):0;
}
// Цель подбора: средний возраст смерти доживших до 16, из e0 — без младенческой и детской смертности страны.
// e0 = (1 − q)·M16 + q·a, q — умерших до 16 (q0 и 15q1), a — их средний возраст (младенцы — около 0,3 года, дети — 6).
function target409(cc,g){
 const r=health409Country[cc];if(!r)return null;
 const e0=r[g409(g)],q0=(+r.q0||0)/1000,k=(typeof mortality2581Country==='object'&&mortality2581Country[cc]?.k||0)/1000;
 const q=q0+(1-q0)*k,a=q>0?(q0*.3+(1-q0)*k*6)/q:0;
 return (e0-q*a)/(1-q);
}
// Сколько «накопленного риска» с 16 до 60 даёт здоровье у обычного игрока этой страны и пола (для 258.1).
const part409Memo={};
function part409(cc,g){
 const key=cc+'|'+g409(g);if(key in part409Memo)return part409Memo[key];
 let H=0;
 for(let a=16;a<=60;a++)H+=-Math.log(1-Math.min(.9,health409Cfg.typ*health409(a,ref409(a),cc,g)));
 return part409Memo[key]=H;
}

if(typeof mortality2581Base==='object'&&mortality2581Base&&health409Base.deathChance258){
 mortality2581Base.deathChance258=function(age,trend){
  if(off409())return health409Base.deathChance258.apply(this,arguments);
  try{return health409(age,trend);}catch(e){console.error(e);return health409Base.deathChance258.apply(this,arguments);}
 };
}

// 258.1: внешняя часть достраивает 45q15 страны поверх здоровья этой страны и пола (а не одного числа на всех).
const scale409Memo={};
if(health409Base.scale2581)scale2581=function(cc,g){
 if(off409())return health409Base.scale2581.apply(this,arguments);
 const G=g409(g),key=cc+'|'+G;if(key in scale409Memo)return scale409Memo[key];
 const C=mortality2581Cfg,row=typeof row2581==='function'?row2581(cc):(mortality2581Country[cc]||{m:120,f:60});
 const T=row[G]/1000,H=-Math.log(1-T),ext=Math.max(C.minShare*H,H-part409(cc,G));
 let sum=0;for(let a=16;a<=60;a++)sum+=shape2581(a,G);
 return scale409Memo[key]=ext/(sum*C.mulMean);
};
