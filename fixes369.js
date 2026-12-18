'use strict';
// Сборка 369 (сверка №21): находки длинных жизней.
// 1) Свадьбы людей мира смотрят на закон страны о браке пар одного пола (law27580, 275.80): пара одного пола
//    женится только при 'marry'; при 'union' — гражданский союз (та же свадьба 270, запись говорит о союзе);
//    при 'none' и 'cert' (Япония — только сертификат) свадьбы нет, пара живёт вместе, как раньше.
//    Закрыто в одной точке на каждом шаге: weddingEligible132 (приглашения events54 и fixes2755, план 270),
//    planWeddingSoc270 (и kinUnion359 359), marrySoc270 (свадьба, запланированная раньше, — отменяется).
//    «Живут одной семьёй» generationPairs58 — не свадьба, не тронуто.
// 2) Хранимые роли, которые не годятся для текста («Знакомство», «Сиблинг», «Дед», «Партнер близкого»…), roleWord2731
//    переводит по полу — их читают kinLabel2757 и итоги года 277 («умер знакомый — Имя»).
// Случайные числа игры не тратятся, отрисовка не пишет.
const B369={weddingEligible132,planWeddingSoc270,marrySoc270,roleWord2731:typeof roleWord2731==='function'?roleWord2731:null}; /* 369: без people2731.js (verify2731 BASE) — файл грузится, роль не трогаем */

// ---------- 1. Закон о браке для пары людей мира ----------
function pairLaw369(a,b){
 if(!a||!b||!a.gender||!b.gender||a.gender!==b.gender)return 'marry';
 const cc=a.country||b.country||s.country;
 return typeof law27580==='function'?law27580(cc,s.year):'none';
}
/* 369.1: почему свадьбы не будет — по закону страны пары */
function lawWhy369(a,b,v){
 const cc=a?.country||b?.country||s.country,where=typeof inCountry27536==='function'?inCountry27536(cc):'в '+(countries[cc]?.name||cc);
 return v==='cert'?where+' паре одного пола дают только сертификат партнёрства, брак не заключают':where+' брак для пары одного пола не заключают';
}
function canWed369(a,b){const v=pairLaw369(a,b);return v==='marry'||v==='union';}
function partnerOf369(host){try{return host&&typeof npcPartner55==='function'?npcPartner55(host):null;}catch(e){return null;}}

weddingEligible132=function(host,...a){
 if(!B369.weddingEligible132.call(this,host,...a))return false;
 const P=partnerOf369(host);
 return !P||canWed369(host,P);
};
planWeddingSoc270=function(host,...a){
 const P=host?.alive&&partnerOf369(host);
 if(P&&!canWed369(host,P))return null;
 return B369.planWeddingSoc270.call(this,host,...a);
};
// Гражданский союз: та же свадьба 270, но в тексте — союз, а не брак.
function unionText369(t){
 return String(t??'').replace(/ поженились\./g,' заключили гражданский союз.').replace(/вступили в брак\./g,'заключили гражданский союз.')
  .replace(/^Поженились: /,'Гражданский союз: ').replace(/ теперь жена /g,' теперь партнёрша ').replace(/ теперь муж /g,' теперь партнёр ');
}
marrySoc270=function(host,partner,w=null,q=null,...a){
 const v=pairLaw369(host,partner);
 if(v==='marry')return B369.marrySoc270.call(this,host,partner,w,q,...a);
 if(v!=='union'){
  // Закон не даёт этой паре жениться (свадьба запланирована раньше 369 или закон сменился) — свадьбы нет.
  if(w&&w.status==='planned'){
   if(typeof cancelWeddingSoc270==='function')cancelWeddingSoc270(w,q,lawWhy369(host,partner,v));else w.status='cancelled'; /* 369.1: с причиной по закону */
  }
  return;
 }
 const L=log,N=typeof notice61==='function'?notice61:null,R=remember;
 log=function(title,text,...r){return L.call(this,title,unionText369(text),...r);};
 if(N)notice61=function(kind,title,text,...r){return N.call(this,kind,kind==='parentWedding132'?'Гражданский союз родителя':title,unionText369(text),...r);};
 remember=function(p,text,...r){return R.call(this,p,unionText369(text),...r);};
 try{return B369.marrySoc270.call(this,host,partner,w,q,...a);}
 finally{log=L;if(N)notice61=N;remember=R;}
};

// ---------- 2. Хранимые роли в тексте ----------
const roles369={
 'Знакомство':['Знакомый','Знакомая'],
 'Сиблинг':['Брат','Сестра'],
 'Дед':['Дедушка','Бабушка'],
 'Партнер близкого':['Партнёр близкого','Партнёрша близкого'],
 'Племянник':['Племянник','Племянница'],
 'Пара ребёнка':['Партнёр ребёнка','Партнёрша ребёнка'],
 'Приёмный опекун':['Приёмный опекун','Приёмная опекунша']
};
if(B369.roleWord2731)roleWord2731=function(p,...a){
 const r=B369.roleWord2731.call(this,p,...a),m=roles369[String(p?.role||'')];
 return m&&r===p.role?m[p.gender==='f'?1:0]:r;
};
