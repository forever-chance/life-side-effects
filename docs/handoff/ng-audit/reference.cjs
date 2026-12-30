const g=require(process.cwd()+'/docs/plans/demography/scripts/harness').loadGame(process.cwd(),{openPending:false});
g.seed('ref');g.newLife('ng');
console.log(g.ev(`(()=>{
const keep=mult2581, d=-Math.log(health409Cfg.typ)/health409Cfg.beta;
mult2581=()=>mortality2581Cfg.mulMean;s.clock.ticks=12000;s.people=[];s.mort2581={t0:0};
return ['m','f'].map(g=>{
 s.gender=g;let surv=1,M=0,under,incl;
 for(let a=16;a<=100;a++){
 s.age=a;let p=a>=100?1:deathChance258(a,ref409(a)-d);
 M+=surv*p*a;surv*=1-p;
 if(a===59)under=1-surv;
 if(a===60)incl=1-surv;
 }
 return {g,M,goal:target409('ng',g),under,incl};
});
})()`))
