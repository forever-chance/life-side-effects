const {fs,path,chromium,ROOT,CC,open}=require('./common');
(async()=>{
 const html=fs.readFileSync(ROOT+'/index.html','utf8');
 const files=[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
 const names={};
 for(const f of files){const t=fs.readFileSync(path.join(ROOT,f),'utf8');
  const re=/(?:^|[;\n}{)])\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g;let m;
  while((m=re.exec(t)))(names[m[1]]??=[]).push(f);
  const re2=/(?:^|[;\n}])\s*(?:window\.([A-Za-z_$][\w$]*))\s*=[^=]/g;while((m=re2.exec(t)))(names[m[1]]??=[]).push(f);
 }
 const browser=await chromium.launch();
 const {pg,errors}=await open(browser,{});
 const res=await pg.evaluate(([names,CC])=>{
  const RU=null;
  const cs=(0,eval)('countries');const ruName={};for(const k of CC)ruName[cs[k].name]=k;
  const out=[];const seen=new WeakSet();let visits=0;
  const isCC=k=>CC.includes(k)?k:(ruName[k]||null);
  function walk(o,p,d,root){
   if(!o||typeof o!=='object'||seen.has(o)||d>8||visits>6000000)return;
   if(o instanceof Node||o===window)return;seen.add(o);visits++;
   if(Array.isArray(o)){
     if(o.length>3){ // array of records with country field
       const fields={};let n=0;
       for(const r of o.slice(0,5000)){if(r&&typeof r==='object'&&!Array.isArray(r)){n++;for(const [k,v] of Object.entries(r)){if(typeof v==='string'){const c=isCC(v);if(c)(fields[k]??={})[c]=(fields[k][c]||0)+1;}}}}
       for(const [k,v] of Object.entries(fields)){if(Object.keys(v).length>=4)out.push({root,path:p+'[].'+k,kind:'records',total:o.length,cover:v});}
     }
     if(o.length<=3000)for(let i=0;i<Math.min(o.length,40);i++)walk(o[i],p+'[]',d+1,root);
     return;}
   const ks=Object.keys(o);
   const hit=ks.map(isCC).filter(Boolean);
   if(hit.length>=4){const cover={};for(const k of ks){const c=isCC(k);if(c)cover[c]=(()=>{try{const v=o[k];return Array.isArray(v)?v.length:(v&&typeof v==='object'?Object.keys(v).length:typeof v==='string'?v.length:1)}catch(e){return 1}})();}
     out.push({root,path:p,kind:'keys',nkeys:ks.length,cover});}
   // do not descend into leaf-heavy big maps beyond first 60 keys unless country-keyed
   const lim=ks.length;
   for(let i=0;i<lim;i++){let v;try{v=o[ks[i]]}catch(e){continue}walk(v,p+'.'+(ks.length>25?'*':ks[i]),d+1,root);}
  }
  const errs=[];
  for(const n of names){let v;try{v=(0,eval)(n)}catch(e){continue}
   if(v&&typeof v==='object')walk(v,n,0,n);else if(typeof v==='function'){try{for(const k of Object.keys(v))walk(v[k],n+'.'+k,1,n)}catch(e){}}}
  // also window own props
  for(const k of Object.getOwnPropertyNames(window)){if(names.includes(k))continue;let v;try{v=window[k]}catch(e){continue}if(v&&typeof v==='object'&&!(v instanceof Node)&&!['window','document','self','top','parent','frames','location','history','navigator','localStorage','sessionStorage','performance','screen','crypto'].includes(k))walk(v,'window.'+k,0,k);}
  const m={};for(const o of out){const k=o.path+'|'+o.kind;if(!m[k])m[k]={...o,n:1,cover:{...o.cover},zero:{}};else{m[k].n++;for(const [c,v] of Object.entries(o.cover))m[k].cover[c]=(m[k].cover[c]||0)+v;}}for(const o of Object.values(m)){for(const c of Object.keys(o.cover))if(!o.cover[c])o.zero[c]=1;}return {out:Object.values(m),visits};
 },[Object.keys(names),CC]);
 fs.writeFileSync('/tmp/claude-0/aud/runtime.json',JSON.stringify({res,names},null,0));
 console.log(res.out.length,res.visits,errors);
 await browser.close();
})();
