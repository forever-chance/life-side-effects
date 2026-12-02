const {fs,path,chromium,ROOT,CC,open}=require('./common');
(async()=>{
 const rt=JSON.parse(fs.readFileSync('runtime.json','utf8'));
 const browser=await chromium.launch();const {pg}=await open(browser,{});
 const tabs=rt.res.out.filter(o=>o.kind==='keys'&&Object.keys(o.cover).length>=11&&!o.path.includes('*')&&!o.path.includes('[]')).map(o=>o.path);
 const res=await pg.evaluate(([tabs,CC])=>{
  const out={};
  for(const p of tabs){
   let o;try{o=(0,eval)(p)}catch(e){continue}
   if(!o||typeof o!=='object')continue;
   const keys=CC.filter(c=>c in o);
   const kinds={};const fieldCount={};const lens={};const empties=[];
   for(const c of keys){const v=o[c];
     const t=v===null?'null':v===undefined?'undef':Array.isArray(v)?'array':typeof v;kinds[t]=(kinds[t]||0)+1;
     if(Array.isArray(v)){lens[c]=v.length;if(!v.length)empties.push(c);}
     else if(v&&typeof v==='object'){const ks=Object.keys(v);lens[c]=ks.length;if(!ks.length)empties.push(c);for(const k of ks)(fieldCount[k]??=[]).push(c);}
     else if(typeof v==='string'){lens[c]=v.length;if(!v)empties.push(c)}
     else if(v==null||(typeof v==='number'&&!isFinite(v)))empties.push(c);
   }
   const partial={};for(const [k,cs] of Object.entries(fieldCount)){if(cs.length<keys.length&&cs.length>=1)partial[k]=CC.filter(c=>keys.includes(c)&&!cs.includes(c));}
   out[p]={ncc:keys.length,kinds,lens,empties,partial,nonCC:Object.keys(o).filter(k=>!CC.includes(k)).slice(0,10)};
  }
  return out;
 },[tabs,CC]);
 fs.writeFileSync('shape.json',JSON.stringify(res));
 await browser.close();
 for(const [p,v] of Object.entries(res)){
   const parts=[];
   if(v.empties.length)parts.push('EMPTY:'+v.empties.join(','));
   const pk=Object.entries(v.partial).filter(([k,m])=>m.length);
   if(pk.length)parts.push('partial fields: '+pk.map(([k,m])=>k+'(no:'+m.join(',')+')').join('; ').slice(0,400));
   if(Object.keys(v.kinds).length>1)parts.push('kinds '+JSON.stringify(v.kinds));
   console.log(p.padEnd(34),v.ncc,parts.join(' | '));
 }
})();
