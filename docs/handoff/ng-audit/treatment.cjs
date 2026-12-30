'use strict';
// Дополнительный стенд для 281: одинаковая траектория здоровья, среднее
// поведение, календарь и автоматическое лечение. Прочие системы не шагают.
// Не заменяет полные жизни calibrate_death.js.
const assert=require('node:assert/strict');
const game=require('../../plans/demography/scripts/harness').loadGame(process.cwd());
assert.deepEqual(game.loadErrors,[]);
const N=1000;
for(const gender of ['m','f']){
 game.seed('ng582-treatment-'+gender);
 const life=game.newLife('ng',{gender});
 assert.equal(life.country,'ng');assert.equal(life.gender,gender);
 const stats=game.ev(`(()=>{
  const original=mult2581, d=-Math.log(health409Cfg.typ)/health409Cfg.beta;
  mult2581=()=>mortality2581Cfg.mulMean;
  try {
   if(!on281())throw Error('281 отключена');
   s.people=[]; s.pending=[]; s.log=[];
   const template=JSON.stringify(s), hist=Array(101).fill(0);
   let plans=0,stale=0;
   for(let i=0;i<${N};i++){
    s=JSON.parse(template);s.visualSeed33='ng582-treatment-'+s.gender+'-'+i;
    s.mort2581={t0:0};s.ill281=null;
    for(let age=1;age<=100;age++){
     for(let m=1;m<=12;m++){
      s.clock.ticks=(age-1)*12+m;
      s.clock.month=m%12;
      if(s.ill281?.plan)month281();
     }
     s.year++;s.age=age;
     s.health=s.healthTrend258=ref409(age)-d;
     if(mortality258()||age===100){
      hist[age]++;
      plans+=s.ill281?.n||0;
      stale+=s.ill281?.hist?.filter(h=>h.out==='stale').length||0;
      break;
     }
    }
   }
   const sum=a=>a.reduce((x,y)=>x+y,0);
   const child=sum(hist.slice(0,16)), adults=sum(hist)-child;
   return {total:sum(hist), child, adults, before60:sum(hist.slice(16,60))/adults,
    through60:sum(hist.slice(16,61))/adults,plans,stale,
    mean:sum(hist.map((v,a)=>a<16?0:a*v))/adults,
    target:target409('ng',s.gender), q:row2581('ng')[s.gender]/1000};
  } finally {mult2581=original;}
 })()`);
 console.log(gender,stats);
 assert.equal(stats.total,N);
 assert(stats.plans>0);
 assert.equal(stats.stale,0);
}
assert.deepEqual(game.errors,[]);
