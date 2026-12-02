const {fs,path,chromium,ROOT,CC,open}=require('./common');
(async()=>{
 const rt=JSON.parse(fs.readFileSync('runtime.json','utf8'));
 const browser=await chromium.launch();const {pg}=await open(browser,{});
 const roots=[...new Set(rt.res.out.map(o=>o.root))];
 const allNames=Object.keys(rt.names);
 const res=await pg.evaluate(([names,CC])=>{
  const cityOf={};const cityCountry={};
  for(const c of CC){cityOf[c]=cities[c]||[];for(const n of cityOf[c])(cityCountry[n]??=[]).push(c);}
  const allCities=new Set(Object.keys(cityCountry));
  const out=[];const seen=new WeakSet();let visits=0;
  function walk(o,p,d){
   if(!o||typeof o!=='object'||seen.has(o)||d>8||visits>3e6)return;if(o instanceof Node||o===window)return;seen.add(o);visits++;
   if(Array.isArray(o)){if(o.length<=4000)for(let i=0;i<Math.min(o.length,30);i++)walk(o[i],p+'[]',d+1);return;}
   const ks=Object.keys(o);const hit=ks.filter(k=>allCities.has(k));
   if(hit.length>=3&&hit.length>=ks.length*0.5){ // city-keyed
     out.push({path:p,n:ks.length,hit:hit.length,countries:[...new Set(hit.flatMap(k=>cityCountry[k]))]});
   }
   for(const k of ks){let v;try{v=o[k]}catch(e){continue}walk(v,p+'.'+(ks.length>25?'*':k),d+1);}
  }
  for(const n of names){let v;try{v=(0,eval)(n)}catch(e){continue}if(v&&typeof v==='object')walk(v,n,0);}
  // merge by path
  const m={};for(const o of out){const k=o.path;if(!m[k])m[k]={path:k,items:0,hit:0,n:0,countries:new Set()};m[k].items++;m[k].hit+=o.hit;m[k].n+=o.n;for(const c of o.countries)m[k].countries.add(c);}
  const cnt=Object.fromEntries(CC.map(c=>[c,cityOf[c].length]));
  return {tabs:Object.values(m).map(x=>({...x,countries:[...x.countries]})),cnt};
 },[allNames,CC]);
 fs.writeFileSync('city.json',JSON.stringify(res));
 console.log(JSON.stringify(res.cnt));
 for(const t of res.tabs){const miss=CC.filter(c=>!t.countries.includes(c));console.log(t.path.padEnd(48),'items',t.items,'hit',t.hit,'cc',t.countries.length,'miss:',miss.join(','));}
 await browser.close();
})();
