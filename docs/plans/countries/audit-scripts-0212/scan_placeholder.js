const {fs,path,chromium,ROOT,CC,open}=require('./common');
(async()=>{
 const rt=JSON.parse(fs.readFileSync('runtime.json','utf8'));
 const LATE=['it','au','tr','za','th','no','in','id','eg','ma','pl'];
 const tabs=rt.res.out.filter(o=>o.kind==='keys'&&Object.keys(o.cover).length>=24&&!o.path.includes('*')).map(o=>o.path);
 const browser=await chromium.launch();const {pg}=await open(browser,{});
 const res=await pg.evaluate(([tabs,CC,LATE])=>{
  const out=[];
  const leaves=(o,p,acc,d)=>{if(d>3)return;if(o===null||o===undefined)return;if(typeof o==='number'||typeof o==='string'||typeof o==='boolean'){acc[p]=o;return;}
    if(Array.isArray(o)){if(o.length<=6)o.forEach((x,i)=>leaves(x,p+'['+i+']',acc,d+1));else acc[p+'.length']=o.length;return;}
    if(typeof o==='object')for(const k of Object.keys(o).slice(0,40))leaves(o[k],p+'.'+k,acc,d+1);};
  for(const t of tabs){let o;try{o=(0,eval)(t)}catch(e){continue}
    const per={};for(const c of CC){if(!(c in o))continue;const a={};leaves(o[c],'',a,0);per[c]=a;}
    const paths=new Set(Object.values(per).flatMap(a=>Object.keys(a)));
    for(const p of paths){
      const lv=LATE.map(c=>per[c]?.[p]),ev=CC.filter(c=>!LATE.includes(c)).map(c=>per[c]?.[p]);
      const lt=lv.filter(x=>x!==undefined),et=ev.filter(x=>x!==undefined);
      const cnt={};for(const x of lt)cnt[String(x)]=(cnt[String(x)]||0)+1;
      const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
      const eDistinct=new Set(et.map(String)).size;
      // missing path in some countries
      const missing=CC.filter(c=>per[c]&&!(p in per[c]));
      if(top&&top[1]>=6&&eDistinct>=6&&String(top[0]).length>0)out.push({t,p,kind:'sameLate',val:String(top[0]).slice(0,60),n:top[1],eD:eDistinct});
      if(missing.length&&missing.length<=12&&lt.length+et.length>=13)out.push({t,p,kind:'missing',missing});
    }
  }
  return out;
 },[tabs,CC,LATE]);
 fs.writeFileSync('placeholder.json',JSON.stringify(res));
 console.log(res.length);
 for(const r of res.filter(r=>r.kind==='sameLate').slice(0,60))console.log('SAME',r.t,r.p,'=',r.val,'n',r.n,'earlyDistinct',r.eD);
 for(const r of res.filter(r=>r.kind==='missing').slice(0,80))console.log('MISS',r.t,r.p,r.missing.join(','));
 await browser.close();
})();
