'use strict';
// Дополнительный контроль бросков смертности, не прогоны целых жизней.
// Запуск из корня игры. Один профиль здоровья из verify409, среднее поведение.
// Проверяет детский риск, две границы 45q15 и средний возраст после 16.
const assert=require('node:assert/strict');
const game=require('../../plans/demography/scripts/harness').loadGame(process.cwd());
assert.deepEqual(game.loadErrors,[]);
const N=10000;
for(const gender of ['m','f']){
 game.seed('ng582-annual-463-'+gender);
 const life=game.newLife('ng',{gender});
 assert.equal(life.country,'ng');assert.equal(life.gender,gender);
 const stats=game.ev(`(()=>{
  const original=mult2581, d=-Math.log(health409Cfg.typ)/health409Cfg.beta;
  mult2581=()=>mortality2581Cfg.mulMean;
  try {
   s.people=[];s.mort2581={t0:0};
   const hist=Array(101).fill(0);
   // За пределами броска дня рождения deathChance258 даёт чистый риск 258.1/409.
   // Нельзя вызывать mortality258 без месячных шагов: так истекут планы лечения 281.
   const risk=hist.map((_,age)=>{
    s.age=age;s.clock.ticks=12*age;
    const p=deathChance258(age,ref409(age)-d);
    if(!(p>=0&&p<=1))throw Error('Риск вне диапазона: '+age);
    return p;
   });
   for(let i=0;i<${N};i++){
    for(let age=1;age<=100;age++){
     if(Math.random()<risk[age]||age===100){hist[age]++;break;}
    }
   }
   const sum=a=>a.reduce((x,y)=>x+y,0);
   const child=sum(hist.slice(0,16)), adults=sum(hist)-child;
   return {total:sum(hist), child, adults, before60:sum(hist.slice(16,60))/adults,
    through60:sum(hist.slice(16,61))/adults,
    mean:sum(hist.map((v,a)=>a<16?0:a*v))/adults,
    target:target409('ng',s.gender), q:row2581('ng')[s.gender]/1000,k:row2581('ng').k/1000};
  } finally {mult2581=original;}
 })()`);
 console.log(gender,stats);
 assert.equal(stats.total,N);
 assert(Math.abs(stats.child/N-stats.k)<4*Math.sqrt(stats.k*(1-stats.k)/N));
 assert(Math.abs(stats.through60-stats.q)<4*Math.sqrt(stats.q*(1-stats.q)/stats.adults));
 assert(Math.abs(stats.mean-stats.target)<1);
}
assert.deepEqual(game.errors,[]);
