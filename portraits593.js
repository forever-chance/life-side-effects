// 593: внешность по происхождению. Правило отбора портрета (compatiblePortraits49) получает профиль для каждого происхождения игры:
// тон кожи — строгий фильтр, волосы и черты лица — следом. Уже назначенные портреты не меняются.
(function(){
 if(typeof originProfiles49!=='function')return;
 const on=()=>!(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__portrait593On;
 const T={l:'light',m:'medium',d:'deep'},H={k:['dark','brown'],b:['blond'],r:['red']};
 const prof=o=>{let r=portraits593Origins[o];if(typeof r==='string')r=portraits593Groups[r];if(!r)return null;
  const p={tones:[...r.t].map(c=>T[c]),hair:[...r.h].flatMap(c=>H[c])};p.shape=r.e?'east-asian':'varied';return p;};
 window.portraitProfile593=prof;
 const B={originProfiles49};
 originProfiles49=function(origins){
  if(!on())return B.originProfiles49.apply(this,arguments);
  const out=[];for(const o of origins||[]){const p=prof(String(o).toLowerCase());if(p)out.push(p);else out.push(...B.originProfiles49([o]));}
  return out;
 };
})();
