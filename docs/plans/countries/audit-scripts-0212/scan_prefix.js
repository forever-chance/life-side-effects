const {fs,path,chromium,ROOT,CC,open}=require('./common');
(async()=>{
 const rt=JSON.parse(fs.readFileSync('runtime.json','utf8'));
 const browser=await chromium.launch();const {pg}=await open(browser,{});
 const res=await pg.evaluate(([names,CC])=>{
  const cs=(0,eval)('countries');const ru={};for(const k of CC)ru[cs[k].name]=k;
  const out=[];const seen=new WeakSet();let visits=0;
  const re=new RegExp('^('+CC.join('|')+')[|:_/-]');
  function walk(o,p,d){
   if(!o||typeof o!=='object'||seen.has(o)||d>6||visits>2e6)return;if(o instanceof Node||o===window)return;seen.add(o);visits++;
   if(Array.isArray(o)){
     // array of records with id strings prefixed
     return;}
   const ks=Object.keys(o);
   const pre={};let n=0;for(const k of ks){const m=re.exec(k);if(m){pre[m[1]]=(pre[m[1]]||0)+1;n++;}}
   if(n>=8&&Object.keys(pre).length>=4)out.push({path:p,n:ks.length,pre});
   const rn={};for(const k of ks){const i=k.indexOf('|');if(i>0&&ru[k.slice(0,i)])rn[ru[k.slice(0,i)]]=(rn[ru[k.slice(0,i)]]||0)+1;}
   if(Object.keys(rn).length>=4)out.push({path:p+'(ru|)',n:ks.length,pre:rn});
   if(ks.length<=3000)for(const k of ks){let v;try{v=o[k]}catch(e){continue}if(v&&typeof v==='object')walk(v,p+'.'+(ks.length>25?'*':k),d+1);}
  }
  for(const n of names){let v;try{v=(0,eval)(n)}catch(e){continue}if(v&&typeof v==='object')walk(v,n,0);}
  return out;
 },[Object.keys(rt.names),CC]);
 for(const o of res){const miss=CC.filter(c=>!(c in o.pre));console.log(o.path,'n',o.n,'cover',Object.keys(o.pre).length,'miss:',miss.join(','),JSON.stringify(o.pre).slice(0,200));}
 await browser.close();
})();
