const {fs,path,chromium,ROOT,CC,open}=require('./common');
const harness=fs.readFileSync(ROOT+'/tools/harness.js','utf8');
const only=process.argv[2]?process.argv[2].split(','):CC;
const personas=(process.argv[3]||'adult,child').split(',');
const MONTHS=+(process.argv[4]||24);
const outDir='/tmp/claude-0/aud/game';fs.mkdirSync(outDir,{recursive:true});

function helpers(){
  window.__flat=t=>String(t||'').replace(/\s+/g,' ').trim();
  window.__bad=t=>{const r=[];const m=String(t).match(/.{0,50}(undefined|NaN|\[object Object\]|\bnull\b|Infinity|\$\{|\bfalse\b).{0,50}/g);if(m)r.push(...m.slice(0,4));return r;};
  window.__latin=t=>{const m=String(t).match(/[A-Za-z][A-Za-z'\-]{3,}(?:\s+[A-Za-z][A-Za-z'\-]+)*/g)||[];return [...new Set(m)].slice(0,12);};
  window.__probe=(name,fn)=>{
    const o={name,err:null};
    try{
      if(typeof closeModal==='function'&&$('#modal').open)closeModal();
      const r=fn();o.ret=r===undefined?null:r;
      const d=document.getElementById('modal');
      let text='',btns=[];
      if(d&&d.open){text=__flat(d.textContent);btns=[...d.querySelectorAll('button')].map(b=>({l:__flat(b.textContent).slice(0,70),d:b.disabled}));o.kind='modal';}
      else{const mn=document.querySelector('#app main')||document.getElementById('app');text=__flat(mn.innerText);o.kind='app';}
      o.len=text.length;o.text=text.slice(0,1200);o.bad=__bad(text);o.latin=__latin(text);o.btn=btns.length;o.btnOff=btns.filter(b=>b.d).length;o.btns=btns.slice(0,14);
      if(d&&d.open)closeModal();
    }catch(e){o.err=String(e&&e.stack||e).slice(0,400);try{if($('#modal').open)closeModal();}catch(_){}}
    return o;
  };
  window.__section=sec=>{path16().view.section=sec;tab='trajectory';s.ui05.panel='center';render();return null;};
  window.__tab=t=>{try{setTab(t)}catch(e){tab=t;render();}return null;};
}
const dataProbe=()=>{
  const cc=s.country,out={cc},nm=countries[cc].name;
  const cs=cities[cc]||[];out.cities=cs;
  out.unis=(typeof unis2791!=='undefined'?unis2791:[]).filter(u=>u.country===cc).length;
  out.unisOld=universities16.filter(u=>u.country===cc&&!u.retired2791).length;
  out.programsNew=(typeof programs16!=='undefined'?programs16:[]).filter(p=>p.country===cc).length;
  try{makeVacancies16();const v=path16().vacancies||[];out.vac=v.length;out.vacBad=v.filter(q=>!q.employer&&!q.company||!Number.isFinite(q.salary??q.wage??1)).length;out.vacSample=v.slice(0,3).map(q=>[q.title||q.profession,q.employer||q.company,q.salary||q.wage,q.city].join(' | '));
    out.vacLatin=[...new Set(v.flatMap(q=>__latin([q.title,q.employer,q.company].join(' '))))].slice(0,12);
    out.vacFields=Object.fromEntries(Object.entries(v.reduce((a,q)=>{a[q.field||'?']=(a[q.field||'?']||0)+1;return a},{})));
  }catch(e){out.vacErr=String(e).slice(0,200);}
  try{out.bizTypes={};for(const t of Object.keys(enterpriseTypes152))out.bizTypes[t]=enterpriseEntries253(t).length;out.bizBlock=enterpriseBlock152();}catch(e){out.bizErr=String(e).slice(0,200);}
  try{out.bizCatalog=(businessCatalog253||[]).filter(b=>b.country===nm).length;}catch(e){}
  try{out.rent={};out.buy={};for(const city of cs){out.rent[city]=market41('rent','flat',city).listings.length+'/'+market41('rent','room',city).listings.length;out.buy[city]=market41('buy','flat',city).listings.length+'/'+market41('buy','house',city).listings.length;}}catch(e){out.mktErr=String(e).slice(0,200);}
  try{out.cal=localCalendar99[cc]?.slice(0,2);out.outing=localOutings100[cc]?.slice(0,2);}catch(e){}
  try{out.langs=country16[cc];out.langNames=(country16[cc]||[]).map(l=>lang16[l]);}catch(e){}
  try{out.films=filmCatalog269.filter(f=>f.origin===nm).length;out.filmsAll=filmCatalog269.length;}catch(e){out.filmErr=String(e).slice(0,100)}
  try{out.books=catalog245.books.filter(b=>b.country===nm).length;out.plays=catalog245.plays.filter(b=>b.country===nm).length;}catch(e){}
  try{out.theatres=(theatres27528||[]).filter(b=>b.country===nm).length}catch(e){}
  try{out.tour=(tourDestinations102[cc]||[]).length;out.holidaysFn=typeof holidayDate178==='function'?String(holidayDate178(cc,s.year)):null;}catch(e){out.tourErr=String(e).slice(0,100)}
  try{out.cars=(carRows56[cc]||[]).length;out.mort=mortgageRates43[cc];}catch(e){}
  try{out.cityNotes=cs.filter(c=>cityNotes87&&cityNotes87[c]).length}catch(e){}
  return out;
};
(async()=>{
 const browser=await chromium.launch();
 for(const cc of only){
  for(const persona of personas){
   const t0=Date.now();
   const {pg,ctx,errors}=await open(browser,{country:cc,seed:100+CC.indexOf(cc)});
   try{
    await pg.evaluate(helpers);
    await pg.evaluate(new Function('return '+JSON.stringify(harness)));
   }catch(e){}
   await pg.evaluate(harness);
   await pg.evaluate(helpers);
   const age=persona==='adult'?27:9;
   await pg.evaluate(age=>{
     for(const p of s.people){if(['Мать','Отец','Сиблинг','Сестра','Брат'].includes(p.role)&&p.age!=null&&age>0&&p.role!=='Сиблинг'&&p.role!=='Сестра'&&p.role!=='Брат')p.age+=age;}
     s.age=age;s.birthYear=s.year-age;s.cash=c().cost*8;s.clock.running=false;s.pending=[];
     try{if(typeof activateHome==='function')activateHome();}catch(e){}
     try{for(const a of agreements21().agreements)a.status='ended';}catch(e){}
   },age);
   const R={cc,persona,age,pre:[],post:[]};
   const probes=[
     ['story',()=>__tab('story')],['plans',()=>__tab('plans')],['people',()=>__tab('people')],['world',()=>__tab('world')],
     ['work',()=>__section('work')],['education',()=>__section('education')],['applications',()=>__section('applications')],['vacancies',()=>__section('vacancies58')],['languages',()=>__section('languages')],['mobility',()=>__section('mobility')],
     ['finance',()=>financialSummary32()],['housing',()=>housingMenu()],['rent',()=>{housingSearch41&&housingSearch41('rent')}],['buy',()=>{housingSearch41&&housingSearch41('buy')}],
     ['bizOpen',()=>enterpriseOpeningMenu168()],['travel',()=>travelMenu52()],['actions',()=>shortcuts23()],['health',()=>healthMenu()],['clubs',()=>clubsMenu19()],['pets',()=>petMenu()],['citizenship',()=>citizenshipMenu231()],['household',()=>householdMenu()],['romance',()=>romanceMenu()],['careerm',()=>careerMenu18()],['hobby',()=>(s.age>=18?hobbyMenu():childActivities23())]
   ];
   const runProbes=async(bucket)=>{
     for(const [n,fn] of probes){
       R[bucket].push(await pg.evaluate(([n,fnsrc])=>__probe(n,eval('('+fnsrc+')')),[n,fn.toString()]));
     }
   };
   await runProbes('pre');
   R.data=await pg.evaluate(dataProbe);
   // run months
   await pg.evaluate(()=>{s.clock.running=false;});
   const runInfo=await pg.evaluate(([m])=>{
     const t=Date.now();let months0=__H.months;const r=[];
     let guard=0;while(__H.months-months0<m&&guard++<4000){const res=__H.run(2,0.25);if(s.dead)break;}
     const d=__H.dump();
     return {months:__H.months-months0,dead:s.dead,age:s.age,year:s.year,issues:d.issues,texts:d.texts.map(x=>({src:x.src,title:x.title,text:x.text.slice(0,300),opts:(x.opts||[]).slice(0,8)})),cash:s.cash,ms:Date.now()-t};
   },[MONTHS]).catch(e=>({err:String(e).slice(0,300)}));
   R.run=runInfo;
   await pg.evaluate(helpers);
   try{await runProbes('post');}catch(e){R.postErr=String(e)}
   R.pageErrors=errors;R.ms=Date.now()-t0;
   fs.writeFileSync(`${outDir}/${cc}-${persona}.json`,JSON.stringify(R));
   const bad=[...R.pre,...R.post].filter(p=>p.err||p.bad?.length);
   console.log(cc,persona,'ms',R.ms,'months',runInfo.months,'dead',runInfo.dead,'issues',runInfo.issues?.length,'pageErrors',errors.length,'badProbes',bad.map(p=>p.name).join(','));
   await ctx.close();
  }
 }
 await browser.close();
})();
