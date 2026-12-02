const fs=require('fs');const CC=['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
const R={};for(const f of fs.readdirSync('game')){const j=JSON.parse(fs.readFileSync('game/'+f));R[j.cc+'-'+j.persona]=j;}
const names=['story','plans','people','world','work','education','applications','vacancies','languages','mobility','finance','housing','rent','buy','bizOpen','travel','actions','health','clubs','pets','citizenship','household','romance','careerm','hobby'];
// 1. errors / bad tokens
for(const [k,j] of Object.entries(R)){
  for(const b of ['pre','post']) for(const p of j[b]||[]){ if(p.err) console.log('ERR',k,b,p.name,p.err.slice(0,150)); if(p.bad&&p.bad.length) console.log('BAD',k,b,p.name,JSON.stringify(p.bad).slice(0,200)); }
  if(j.run?.issues?.length) console.log('ISSUES',k,JSON.stringify(j.run.issues).slice(0,400));
  if(j.pageErrors?.length) console.log('PAGEERR',k,j.pageErrors.slice(0,3));
  if(j.run?.err) console.log('RUNERR',k,j.run.err);
}
// 2. text length / buttons by probe, per country (adult pre) matrix flags: outliers
for(const n of names){
  const rows=CC.map(c=>R[c+'-adult']?.pre.find(p=>p.name===n)).filter(Boolean);
  const lens=rows.map(r=>r.len).sort((a,b)=>a-b),med=lens[Math.floor(lens.length/2)];
  const b=rows.map(r=>r.btn).sort((a,b)=>a-b),mb=b[Math.floor(b.length/2)];
  const out=rows.filter(r=>r.len<med*.6||r.len>med*1.5||r.btn!==mb&&n!=='rent'&&n!=='buy').map(r=>{const c=CC.find(c=>R[c+'-adult'].pre.includes(r));return c+':'+r.len+'/'+r.btn;});
  console.log(n.padEnd(12),'med len',med,'btn',mb,'outliers',out.join(' '));
}
