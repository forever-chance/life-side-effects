const {fs,path,chromium,ROOT,CC,open}=require('./common');
(async()=>{
 const rt=JSON.parse(fs.readFileSync('runtime.json','utf8'));
 const browser=await chromium.launch();const {pg}=await open(browser,{});
 const res=await pg.evaluate(([names,CC])=>{
  const cs=(0,eval)('countries');const ru={};for(const k of CC)ru[cs[k].name]=k;
  const isC=k=>CC.includes(k)?k:ru[k]||null;
  const out={};const seen=new WeakSet();let visits=0;
  function walk(o,p,d){
   if(!o||typeof o!=='object'||seen.has(o)||d>6||visits>2e6)return;if(o instanceof Node||o===window)return;seen.add(o);visits++;
   if(Array.isArray(o)){
     if(o.length>=3&&o.length<60000){
       const f={};let nrec=0;
       for(const r of o){if(!r||typeof r!=='object'||Array.isArray(r))continue;nrec++;
         for(const [k,v] of Object.entries(r)){
           if(Array.isArray(v)){for(const x of v)if(typeof x==='string'&&isC(x)){(f[k+'[]']??={})[isC(x)]=1;}}
           else if(v&&typeof v==='object'){const ks=Object.keys(v);const h=ks.filter(isC);if(h.length>=2)for(const x of h)(f[k+'{}']??={})[isC(x)]=1;}
           else if(typeof v==='string'&&isC(v))(f[k]??={})[isC(v)]=(f[k]?.[isC(v)]||0)+1;
         }}
       for(const [k,cov] of Object.entries(f)){if(Object.keys(cov).length>=3)out[p+'[].'+k]={n:o.length,nrec,cov:Object.keys(cov)};}
     }
     if(o.length<60000)for(let i=0;i<Math.min(o.length,25);i++)walk(o[i],p+'[]',d+1);
     return;}
   const ks=Object.keys(o);
   if(ks.length<=3000)for(const k of ks){let v;try{v=o[k]}catch(e){continue}if(v&&typeof v==='object')walk(v,p+'.'+(ks.length>25?'*':k),d+1);}
  }
  for(const n of names){let v;try{v=(0,eval)(n)}catch(e){continue}if(v&&typeof v==='object')walk(v,n,0);}
  return out;
 },[Object.keys(rt.names),CC]);
 for(const [p,o] of Object.entries(res)){const miss=CC.filter(c=>!o.cov.includes(c));console.log(p.slice(0,60).padEnd(60),'n',o.n,'cover',o.cov.length,'miss:',miss.join(','));}
 await browser.close();
})();
