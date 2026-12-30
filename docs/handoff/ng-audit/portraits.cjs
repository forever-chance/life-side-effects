'use strict';
// Запуск из корня тестового объединения с 582, без изменения файлов игры.
const {loadGame}=require(process.cwd()+'/docs/plans/demography/scripts/harness');
const game=loadGame(process.cwd(),{openPending:false});
if(game.loadErrors.length)throw Error(JSON.stringify(game.loadErrors.slice(0,4)));
const all=game.ev('creationPool36()');
const counts=list=>list.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{});
console.log('Каталог',all.length,counts(all.map(p=>p.presentation+' '+p.tone)));
const rows=[], known=new Set(all.map(x=>x.id));
for(let i=0;i<2000;i++){
 game.seed('ng582|ng|'+i);
 const s=game.newLife('ng');
 if(s.country!=='ng')throw Error('Нигерия недоступна на стенде');
 for(const p of s.people){
  if(!['Мать','Отец'].includes(p.role)||p.birthCountry!=='ng')continue;
  if(!known.has(p.portrait33?.id))throw Error('Неизвестный портрет');
  rows.push({gender:p.gender,id:p.portrait33.id,tone:p.appearance49.tone,origin:p.origins[0]});
 }
}
if(game.errors.length)throw Error(game.errors[0]);
for(const group of [rows,rows.filter(p=>!['ливанское','индийское','китайское'].includes(p.origin))]){
 console.log('Родители',group.length,counts(group.map(p=>p.tone)));
 for(const gender of ['f','m']){
  const sample=group.filter(p=>p.gender===gender),n=sample.length;
  const ids=counts(sample.map(p=>p.id));
  const collision=Object.values(ids).reduce((a,k)=>a+k*(k-1),0)/(n*(n-1));
  console.log(gender,n,Object.keys(ids).length,collision);
 }
}
