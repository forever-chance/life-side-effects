const fs=require('fs');const CC=['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
const lat=t=>String(t).match(/(?:^|[^A-Za-z])([A-Za-z][A-Za-z'\-]{3,}(?: [A-Za-z][A-Za-z'\-]+)*)/g)||[];
const agg={};
for(const c of CC)for(const per of ['adult','child']){const j=JSON.parse(fs.readFileSync(`game/${c}-${per}.json`));
 const texts=j.run?.texts||[];
 const L={};for(const x of texts){for(const part of [x.title,x.text]){for(const m of lat(part)){const w=m.replace(/^[^A-Za-z]/,'');L[w]=(L[w]||0)+1;}}}
 agg[c+'-'+per]={n:texts.length,L};
}
const global={};
for(const [k,v] of Object.entries(agg)){for(const w of Object.keys(v.L)){(global[w]??=new Set()).add(k.split('-')[0]);}}
const rows=Object.entries(global).sort((a,b)=>b[1].size-a[1].size);
console.log('texts per run',CC.map(c=>c+':'+agg[c+'-adult'].n+'/'+agg[c+'-child'].n).join(' '));
for(const [w,set] of rows.slice(0,80))console.log(w.padEnd(34),set.size,[...set].join(','));
