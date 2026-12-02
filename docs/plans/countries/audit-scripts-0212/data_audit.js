const {fs,path,chromium,ROOT,CC,open}=require('./common');
const outDir='/tmp/claude-0/aud/data';fs.mkdirSync(outDir,{recursive:true});
const only=process.argv[2]?process.argv[2].split(','):CC;
const probe=()=>{
  const cc=s.country,nm=countries[cc].name,o={cc};
  const lat=t=>(String(t).match(/[A-Za-z][A-Za-z'\-]{3,}/g)||[]);
  s.age=27;s.cash=c().cost*8;
  // vacancies by field
  o.vac={};o.vacEmp={};o.vacLatin=[];
  const fields=Object.keys(typeof fields16==='object'?fields16:{});
  for(const f of fields){
    const per={};
    for(const fmt of ['near','remote']){
      try{const v=path16().view;v.field=f;v.format=fmt;v.country=cc;v.level='bachelor';makeVacancies16();const q=path16().vacancies||[];per[fmt]=q.length;
        if(fmt==='near'){o.vacEmp[f]=[...new Set(q.map(x=>x.employer))].length;for(const x of q)for(const l of lat(x.employer+' '+x.title))o.vacLatin.push(l);}
      }catch(e){per[fmt]='ERR '+String(e).slice(0,80);}
    }
    o.vac[f]=per;
  }
  o.vacLatin=[...new Set(o.vacLatin)].slice(0,25);
  // programs
  try{const pr=programs16.filter(p=>p.country===cc);const m={};for(const p of pr){const k=p.field+'/'+p.level;m[k]=(m[k]||0)+1;}o.progKeys=Object.keys(m).length;o.progMin=Math.min(...Object.values(m));o.progTotal=pr.length;o.progLevels=[...new Set(pr.map(p=>p.level))];
    const un=new Set(pr.map(p=>p.university||p.uni||p.institution));o.progUnis=un.size;}catch(e){o.progErr=String(e).slice(0,100)}
  try{const us=unis2791.filter(u=>u.country===cc);const byCity={};for(const u of us)byCity[u.city]=(byCity[u.city]||0)+1;o.uniCity=byCity;o.uniLatin=[...new Set(us.flatMap(u=>lat(u.name)))].slice(0,15);o.uniNameSample=us.slice(0,3).map(u=>u.name);
    o.uniLang=[...new Set(us.map(u=>u.lang||u.language))]}catch(e){o.uniErr=String(e).slice(0,100)}
  // business
  try{o.biz={};for(const t of Object.keys(enterpriseTypes152))o.biz[t]=enterpriseEntries253(t).length;
    const bc=businessCatalog253.filter(b=>b.country===nm);o.bizLatin=[...new Set(bc.flatMap(b=>lat(b.name)))].slice(0,15);o.bizNames=bc.slice(0,4).map(b=>b.name);
    o.bizKinds=[...new Set(bc.map(b=>b.type))];}catch(e){o.bizErr=String(e).slice(0,100)}
  // holidays
  try{const ev=[];const cs=cities[cc];const y=s.year;for(let w=1;w<=12;w++){const set=new Set();if(localCalendar99[cc][0]===w)set.add(localCalendar99[cc][1]);const d=holidayDate178(cc,y);if(d&&d.getUTCMonth()+1===w&&addedHolidays178[cc])set.add(addedHolidays178[cc][0]);for(const city of cs){const r=regionalHoliday178(cc,city,w);if(r)set.add(r[1]);}const out=localOutings100[cc];if(out&&out[0]===w)set.add(out[1]);if(set.size)ev.push(w+':'+[...set].join('/'));}
    o.holidays=ev;o.holidayMonths=ev.length;o.named=(namedHolidays130[cc]||[]).length;}catch(e){o.holErr=String(e).slice(0,150)}
  // names
  try{const gen=g=>Array.from({length:60},()=>name(cc,g));const f=gen('f'),m=gen('m');o.nameSample=[...f.slice(0,3),...m.slice(0,3)];o.nameLatin=[...new Set([...f,...m].flatMap(lat))].slice(0,10);o.nameUniq=new Set([...f,...m]).size;}catch(e){o.nameErr=String(e).slice(0,150)}
  // economy
  try{const e=economy97.countries[cc];o.econKeys=Object.keys(e).length;o.econBad=Object.entries(e).filter(([k,v])=>typeof v==='number'&&!isFinite(v)).map(x=>x[0]);}catch(e){o.econErr=1}
  try{o.tax=taxRates266[cc]}catch(e){}
  try{o.justice=Object.keys(justiceProfiles91[cc]||{}).length;o.court=typeof courtCountries94[cc]}catch(e){}
  try{o.tourN=Object.keys(tourDestinations102[cc]||{}).length;o.gate=typeof travelGateways113[cc];o.dailyLocal=typeof travelDailyLocal100[cc]}catch(e){}
  try{o.films=filmsNow269?.(12)?.length}catch(e){}
  try{o.veh=vehicleCatalog56.filter(m=>m.weights[cc]).length}catch(e){}
  try{o.citizen=typeof citizenshipRules231[cc];o.fam=familyMean274[cc]}catch(e){}
  try{o.hours=fullHours28[cc];o.childAllow=childAllowance150[cc];o.mort=mortgageRates43[cc];o.migr=migrantOrigins17[cc]?.length;o.orig=Object.keys(origins17[cc]||{}).length}catch(e){}
  try{o.neigh=typeof neighborhood104[cc];o.streetN=(streetNotes105[cc]||[]).length;o.neighN=Array.isArray(neighborhood104[cc])?neighborhood104[cc].length:Object.keys(neighborhood104[cc]||{}).length}catch(e){}
  try{o.petNames=Object.keys(petNamePools182).filter(k=>k.startsWith(cc+'|')||k.startsWith(cc+':')).length;o.dog=typeof dogSpotlight98[cc]}catch(e){}
  try{o.bankRate=null}catch(e){}
  return o;
};
(async()=>{
 const browser=await chromium.launch();
 for(const cc of only){
  const {pg,ctx,errors}=await open(browser,{country:cc,seed:300+CC.indexOf(cc)});
  const o=await pg.evaluate(probe).catch(e=>({err:String(e).slice(0,300)}));
  o.errors=errors;fs.writeFileSync(`${outDir}/${cc}.json`,JSON.stringify(o));
  console.log(cc,o.err||('vac '+Object.values(o.vac).map(v=>v.near).join(',')+' biz '+Object.values(o.biz||{}).join(',')+' hol '+o.holidayMonths));
  await ctx.close();
 }
 await browser.close();
})();
