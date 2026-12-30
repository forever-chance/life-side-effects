// Только в памяти тестового стенда. Сравнение на 500 одинаковых зернах.
const g=require(process.cwd()+'/docs/plans/demography/scripts/harness').loadGame(process.cwd(),{openPending:false});
if(g.loadErrors.length)throw Error(g.loadErrors);
g.ev(`window.info=[];window.factor=1;const cpBase=choosePortrait96;choosePortrait96=function(p,pool,parents,used,key){
 let x;
 if(factor>1&&!parents.length&&['Бабушка','Дедушка'].includes(p.role)&&s.country==='ng'&&p.origins?.some(o=>['йоруба','игбо','хауса','нигерийское'].includes(o))){
 const w=pool.map(a=>(a.tone==='deep'?factor:a.tone==='medium'?4:1)/(1+3*(used[a.id]||0)));
 let q=visualHash49(key+':face')*w.reduce((a,b)=>a+b,0);x=pool.find((_,i)=>(q-=w[i])<0)||pool.at(-1);
 }else x=cpBase(...arguments);
 if(['Мать','Отец','Бабушка','Дедушка'].includes(p.role))info.push([p.role,p.origins[0],parents.length,pool.filter(a=>a.tone==='deep').length,x.id,x.tone]);
 return x}`);
for(let factor of [1,40]){
 const out=[]; g.ev('factor='+factor)
 for(let i=0;i<500;i++){
 g.seed('ng582|ng|'+i);const s=g.newLife('ng');
 out.push([g.ev('info.splice(0)'),s.appearance49?.tone,s.people.filter(p=>['Мать','Отец'].includes(p.role)&&p.birthCountry==='ng').map(p=>p.portrait33.id)]);
 }
 if(g.errors.length) throw Error(g.errors[0]);
 const P=out.flatMap(([trace,_,local])=>trace.filter(x=>['Мать','Отец'].includes(x[0])&&local.includes(x[4])));
 const same=role=>{
  const ids=P.filter(x=>x[0]===role).map(x=>x[4]);
  const c=ids.reduce((m,id)=>(m[id]=(m[id]||0)+1,m),{});
  return Object.values(c).reduce((a,n)=>a+n*(n-1),0)/ids.length/(ids.length-1);
 };
 console.log({factor,parents:P.length,hasParents:P.filter(x=>x[2]===2).length,noDeep:P.filter(x=>!x[3]).length,
  deep:P.filter(x=>x[5]==='deep').length,light:P.filter(x=>x[5]==='light').length,
  mother:same('Мать'),father:same('Отец'),playerDeep:out.filter(x=>x[1]==='deep').length});
}
