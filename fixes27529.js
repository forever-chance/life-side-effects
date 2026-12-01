'use strict';
// 275.29: семья переезжает за границу реже и не в случайную страну.
// Было (family-school.js:autonomousFamilyMove): раз в год 6% — переезд родителей в любую из 24 стран поровну;
// к 18 годам почти половина детей жила не в стране рождения. Стало: 0,7% в год в богатой стране … 1,6% в бедной
// (по средней зарплате economy97 в евро), страна — по весам: родина родителя, связанные страны migrantOrigins17
// (в обе стороны), страны богаче (тянут сильнее, чем беднее), остальные — немного. Прежние правила остались:
// раз в год, не чаще раза в 5 лет, родитель младше 70, очередь пуста; дальше — beginFamilyMove (family17.js) как было.
// Случайных чисел тратится столько же: бросок шанса и один выбор страны.

function salaryEur27529(cc){
 const e=typeof economy97!=='undefined'?economy97.countries?.[cc]:null;
 if(e&&e.salary>0&&e.fx>0)return e.salary/e.fx;
 return 1500;
}
// Доля «бедности» страны: 0 — от 2000 €/мес., 1 — 450 € и ниже.
function poverty27529(cc){return Math.max(0,Math.min(1,(2000-salaryEur27529(cc))/1550));}
function familyMoveRate27529(cc){return .007+.009*poverty27529(cc);}
function familyMoveWeights27529(from,parent){
 const links=typeof migrantOrigins17!=='undefined'?migrantOrigins17:{};
 const home=new Set(s.people.filter(p=>p.alive&&['Мать','Отец'].includes(p.role)&&p.country===from).map(p=>p.birthCountry).filter(cc=>cc&&cc!==from&&countries[cc]));
 if(parent?.birthCountry&&parent.birthCountry!==from&&countries[parent.birthCountry])home.add(parent.birthCountry);
 const base=salaryEur27529(from);
 return Object.keys(countries).filter(cc=>cc!==from).map(cc=>{
  let w=.25;
  if(home.has(cc))w+=6;
  if(links[cc]===from||links[from]===cc)w+=3;
  const r=salaryEur27529(cc)/base;
  if(r>1)w+=Math.min(3,1.5*(r-1));
  return [cc,w];
 });
}
function pickFamilyCountry27529(from,parent){
 const list=familyMoveWeights27529(from,parent),total=list.reduce((a,x)=>a+x[1],0);
 let roll=Math.random()*total;
 for(const [cc,w] of list){roll-=w;if(roll<0)return cc;}
 return list[list.length-1][0];
}
autonomousFamilyMove=function(){
 familySchoolState();
 if(s.clock.ticks%12!==0||s.clock.ticks-s.mobility.lastFamilyTick<60||s.pending.length)return;
 const parent=s.people.find(p=>p.alive&&['Мать','Отец'].includes(p.role)&&p.age<70);
 if(!chance(familyMoveRate27529(parent?.country||s.country)))return;
 if(parent)beginFamilyMove(parent,pickFamilyCountry27529(parent.country,parent));
};
