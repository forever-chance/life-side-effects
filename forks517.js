// 517: «Развилки: что было бы на самом деле» (жалоба владелицы: «перечисление программ другого вуза … или „так никогда и
// не женился“ — это не развилка»). У развилки финала 309 «что было бы» — короткая история другого хода жизни героя
// (2–3 предложения, не длиннее cfg517.max), только по тому, что игра знает: зарплаты профессий и городов (payAt309,
// cityAt309, economy97), нормы стран (romance316Country.wed, wed359Country.lead, parents303Country), шансы развилки
// (r.alt[].pr), что было потом (журнал 306), и — у пары — совпадение взглядов и характеров (черты 277.2, ценности,
// оси 383, сколько детей хочет, жильё, привычки). Судьба другого человека — одной строкой после истории, а не вместо.
// Конструктор — чистая story517(L, r, v); altStory517(r, H, W) — то же по сохранению. Обёртка forkView309 — внешняя:
// её же читают «А если бы…» 476 и кнопка 439. Отрисовка не пишет в s, Math.random не тратится (выбор слов — f309h).
// Под navigator.webdriver — только с window.__forks517On.
const B517={forkView309:typeof forkView309==='function'?forkView309:null};
function on517(){
 try{if(typeof navigator!=='undefined'&&navigator.webdriver&&!window.__forks517On)return false;}catch(e){}
 return true;
}
function m517(L,key){return f309pick(L.H,T517.maybe,'517|m|'+key);}
function mo517(v,cc){return f309money(v/12,cc);}
// 517 (правка): без абсолютных сумм через десятки лет — сравнение с тем, что герой знает.
function cmp517(x,y){
 const C=T517.cmp;if(!(x>0)||!(y>0))return '';
 const k=x/y,d=Math.round(Math.abs(k-1)*100);
 if(d<cfg517.eq)return C.same;
 if(k>=2.7)return C.x3;if(k>=1.8)return C.twice;if(k<=.37)return C.third;if(k<=.56)return C.half;
 return f309fill(k>1?C.more:C.less,{D:d});
}
// Средняя зарплата города на год Y в тех же мерах, что payAt309 (профессия со множителем 1, ступень 1).
function avg517(cc,city,Y,Y0){
 let w=0;try{w=typeof wage27524==='function'?wage27524(cc,city):(countries[cc]?.wage||0);}catch(e){w=0;}
 const v=w*idxAdj309(cc,'w',Y)*deflate309(cc,Y,Y0);
 return Number.isFinite(v)&&v>0?v:null;
}
function avgCmp517(x,avg,cc){
 const A=T517.avg,IN=f309in(cc);if(!(x>0)||!(avg>0))return '';
 const k=x/avg,d=Math.round(Math.abs(k-1)*100);
 if(d<8)return f309fill(A.same,{IN});
 if(k>=1.8)return f309fill(A.twice,{IN});
 return f309fill(k>1?A.more:A.less,{D:d,IN});
}
// Разница за годы — в годовых зарплатах героя: «около 6 ваших годовых зарплат».
function salYears517(k){
 if(!(k>0))return '';
 if(k<1.5)return T517.salYears[0];
 const n=Math.round(k);
 return 'около '+n+' '+f309pl(n,T517.salForms);
}
function fin517(x){return Number.isFinite(+x)?+x:null;}
function sex517(L,t,pm){return f309sex(t,L.male,pm);}
// Части истории по приоритету: обязательная первая, дальше — пока влезает в max (без них — в hard).
function join517(parts){
 const C=cfg517,list=parts.filter(p=>p&&p.t);
 if(!list.length)return '';
 const keep=new Set([0]);
 const len=set=>list.filter((_,i)=>set.has(i)).map(p=>p.t).join(' ').length;
 const order=list.map((p,i)=>[p.pri??5,i]).filter(x=>x[1]!==0).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 for(const [pri,i] of order){const n=new Set(keep);n.add(i);if(len(n)<=(pri<=1?C.hard:C.max))keep.add(i);}
 return list.filter((_,i)=>keep.has(i)).map(p=>p.t).join(' ');
}
function profTitle517(id){const p=f309prof(id);return p?f309low(p.title):'';}
function rankTitle517(pid,months){
 try{
  const p=f309prof(pid);if(!p)return '';
  const base=(typeof baseRank27524!=='undefined'&&baseRank27524[p.id])||1,r=Math.max(base,rankOf309(months));
  if(r<=base||r<2||typeof ladderTitle27524!=='function')return '';
  return String(ladderTitle27524({professionId:p.id,title:p.title},r)||'');
 }catch(e){return '';}
}
function place517(o,abroad){return (o.city?o.city+(abroad&&o.cc?', '+f309cc(o.cc):''):f309cc(o.cc))||'';}
function nextJob517(L,t){
 return L.F.filter(q=>q.kind==='job'&&q.t>=t&&q.pick?.t).sort((a,b)=>a.t-b.t)[0]||null;
}
function months517(n){n=Math.max(1,Math.round(n));if(n<12)return f309n(n,['месяц','месяца','месяцев']);const y=Math.round(n/12);return y===1?'год':f309yrs(y);}
function wedAge517(L,cc,age){
 let w=null;
 try{const R=typeof romance316Country!=='undefined'?romance316Country[cc]:null;if(R?.wed)w=fin517(R.wed[L.male?0:1]);}catch(e){}
 if(w==null)return null;
 return Math.max(Math.round(w),Math.floor(age)+1);
}
// Близкие (родня по древу), что живут в этом месте: «мама — Нина, брат — Олег».
// «был бы / была бы / были бы» — по числу и роду.
function verb517(list){const V=T517.move.v;return list.length>1?V.pl:list[0]?.g==='m'?V.m:V.f;}
// Роль — домашним словом: «мама», «папа».
const home517={'мать':'мама','отец':'папа'};
function roleWord517(L,p){const r=f309low(role309(L,p));return home517[r]||r;}
function near517(L,o){
 if(!o?.city)return '';
 const W=L.W,out=[];
 for(const p of W.people||[]){
  if(!p||p.alive===false||p.city18!==o.city||(p.country||L.cc)!==(o.cc||L.cc))continue;
  const q=L.byId.get(p.id)||p;
  if(!relative309(L,q)||p.role==='Партнер')continue;
  const R=roleWord517(L,q);if(!R)continue;
  out.push({t:R+' — '+p.name,g:p.gender});
  if(out.length>=2)break;
 }
 return out.length?f309fill(T517.move.near,{V:verb517(out),L:out.map(x=>x.t).join(', ')}):'';
}

// ---------- Как бы жилось: черты, ценности, взгляды, дети, жильё, привычки ----------
function ids517(p){return Array.isArray(p?.character43?.ids)?p.character43.ids:[];}
function label517(p,id){
 try{const i=ids517(p).indexOf(id);const L=typeof characterLabels43==='function'?characterLabels43(p):[];if(i>=0&&L[i])return f309low(L[i]);}catch(e){}
 try{return f309low(characterCatalog43.find(x=>x.id===id)?.name||'');}catch(e){return '';}
}
function kidsN517(p,hero,L){
 try{
  const st=p?.prefs2772;
  if(st&&typeof st.kids==='number'&&Number.isFinite(st.kids))return st.kids;
  if(L.H!==s)return null; // чужая жизнь из «Персонажей»: предпочтение по зерну считается от открытой — не годится
  if(hero){const k=typeof prefs2772==='function'?prefs2772(s)?.kids:null;return typeof k==='number'&&Number.isFinite(k)?k:null;}
  if(typeof wantKids27547==='function'){const w=wantKids27547(p);return w&&!w.later&&Number.isFinite(w.n)?w.n:null;}
 }catch(e){}
 return null;
}
function kw517(n,list){n=Math.round(n);return n>=1?list[Math.min(n,list.length)-1]:'';}
function fit517(L,p){
 if(!p)return null;
 const F=T517.fit,C=cfg517.fit,H=L.H,me=ids517(H),you=ids517(p),bad=[],good=[];
 const add=(arr,s0,t,k)=>{if(t)arr.push({s:s0,t,k});};
 const has=(a,id)=>a.includes(id);
 if(has(you,'trait-15'))add(bad,has(me,'trait-11')?3.5:3,has(me,'trait-11')?F.jealousSoc:F.jealous,'jealous');
 if(has(you,'trait-51'))add(bad,has(me,'trait-17')||has(me,'trait-36')?3.2:2.5,has(me,'trait-17')||has(me,'trait-36')?F.bossFree:F.boss,'boss');
 if(has(you,'trait-19'))add(bad,has(me,'trait-19')?3:2,has(me,'trait-19')?F.conflictBoth:F.conflict,'conflict');
 let pairs=[];try{pairs=[...(typeof opposedTraits43!=='undefined'?opposedTraits43:[]),...(typeof opposedNew2772!=='undefined'?opposedNew2772:[])];}catch(e){}
 for(const [x,y] of pairs){
  const a=has(me,x)&&has(you,y)?[x,y]:has(me,y)&&has(you,x)?[y,x]:null;
  if(!a)continue;
  const A=label517(H,a[0]),B=label517(p,a[1]);
  if(A&&B){add(bad,2.2,f309fill(F.opposed,{A,B}),'opposed');break;}
 }
 // Дети: сколько хочет человек против того, сколько хотели вы.
 const kn=kidsN517(p,false,L),hn=kidsN517(H,true,L);
 if(kn!=null&&hn!=null){
  if(kn===0&&hn>=1)add(bad,2.6,f309fill(F.kidsNone,{H:kw517(hn,T517.kidsAcc)}),'kids');
  else if(hn===0&&kn>=1)add(bad,2.6,f309fill(F.kidsYou0,{KD:kw517(kn,T517.kidsLoc)}),'kids');
  else if(kn-hn>=C.kidsDiff)add(bad,2+(kn-hn)*.3,f309fill(F.kidsMore,{KD:kw517(kn,T517.kidsLoc),H:kw517(hn,T517.kidsAcc)}),'kids');
  else if(kn===hn&&kn>=1)add(good,1.6,f309fill(F.kidsSame,{H:kw517(hn,T517.kidsAcc)}),'kids');
 }
 // Взгляды 383: самая разошедшаяся ось.
 try{
  if(L.H===s&&typeof personAxes383==='function'&&typeof gap383==='function'){
   const ha=H.view383?.f!=null&&H.view383.ax?H.view383.ax:(typeof heroAxes383==='function'?heroAxes383():null);
   const pa=personAxes383(p);const pax=pa?.ax||pa;
   if(ha&&pax){
    const g=gap383(ha,pax);
    if(g>=C.gapBad){
     let best=null,bd=0;for(const k of Object.keys(F.axis)){const d=Math.abs((+ha[k]||0)-(+pax[k]||0));if(d>bd){bd=d;best=k;}}
     if(best)add(bad,2+g,f309fill(F.views,{X:F.axis[best]}),'views');
    }else if(g<=C.gapGood)add(good,2,F.viewsSame,'views');
   }
  }
 }catch(e){}
 // Где жить.
 const hp=H.prefs2772?.home||(L.H===s&&typeof prefs2772==='function'?prefs2772(s)?.home:null);
 const pp=p.prefs2772?.home||(L.H===s&&typeof prefs2772==='function'?prefs2772(p)?.home:null);
 if(hp&&pp){
  if(F.homeArea[hp.area]&&F.homeArea[pp.area]&&hp.area!==pp.area)add(bad,1.6,f309fill(F.home,{A:F.homeArea[hp.area],B:F.homeArea[pp.area]}),'home');
  else if(F.homeCity[hp.city]&&F.homeCity[pp.city]&&hp.city!==pp.city)add(bad,1.5,f309fill(F.home,{A:F.homeCity[hp.city],B:F.homeCity[pp.city]}),'home');
 }
 // Привычки: человек курит или выпивает, вы — нет.
 try{
  if(L.H===s&&typeof npcHabit2811==='function'){
   const reg=k=>(H.habits78?.[k]?.strength||0)>=3;
   if(npcHabit2811(p,'smoke')&&!reg('smoke'))add(bad,1.7,F.smoke,'smoke');
   else if(npcHabit2811(p,'drink')&&!reg('drink'))add(bad,1.6,F.drink,'drink');
  }
 }catch(e){}
 // Совпадения.
 try{
  if(L.H===s&&typeof values2772==='function'){
   const va=values2772(H),vb=values2772(p),same=va.filter(v=>vb.includes(v));
   if(same.length&&typeof valueNames2772==='object')add(good,1.5+.3*same.length,f309fill(F.values,{V:same.map(v=>valueNames2772[v]).filter(Boolean).join(' и ')}),'values');
  }
 }catch(e){}
 if(has(you,'trait-16'))add(good,1.7,F.loyal,'loyal');
 if((has(you,'trait-20')||has(you,'trait-29'))&&!has(you,'trait-19'))add(good,has(me,'trait-19')?2:1.5,F.calm,'calm');
 const by=a=>a.sort((x,y)=>y.s-x.s)[0]||null;
 const B=by(bad),G=by(good),pm=p.gender==='m';
 if(B&&B.s>=C.bad&&(!G||B.s>=G.s))return {k:'bad',r:B.k,t:sex517(L,f309fill(f309pick(H,F.bad,'517|fitB|'+p.id),{X:B.t}),pm)};
 if(G&&G.s>=C.good)return {k:'good',r:G.k,t:sex517(L,f309fill(f309pick(H,F.good,'517|fitG|'+p.id),{X:G.t}),pm)};
 return null;
}

// ---------- Истории по видам ----------
function jobStory517(L,r){
 const A=r.alt||[],pick=r.pick||{},k=r.kind,T=T517.job,H=L.H,cc=L.cc;
 const best=A.find(a=>a&&!a.none&&(a.p||a.t));if(!best?.p)return null;
 const mine=k==='job'?pick:(pick.stay?pick:null);
 const ccA=best.cc||r.ctx?.cc||cc,cityA=best.city||r.ctx?.city||H.housing?.city;
 const ccM=mine?.cc||r.ctx?.cc||cc,cityM=mine?.city||r.ctx?.city||H.housing?.city;
 const {months,Y}=stint309(L,r),Y0=r.y??L.yearAt(r.t);
 const a=payAt309(best.p,ccA,cityA,months,Y,Y0);if(!a)return null;
 const b=mine?.p?payAt309(mine.p,ccM,cityM,months,Y,Y0):null;
 const E=best.e?' ('+best.e+')':'';
 const V=f309fill(k==='nojob'?T.pick.nojob:best.stay?T.pick.stay:T.pick.job,{T:jobTitle309(best.t||a.title),E});
 const rk=rankTitle517(best.p,months);
 const C=b&&ccA===ccM?cmp517(a.v,b.v):'',Tm=mine?jobTitle309(mine.t||b?.title||''):'';
 const R=C?f309fill(rk?T.rankCmp:T.plainCmp,{P:rk,C,T:Tm}):rk?f309fill(T.rank,{P:rk}):T.plain;
 // Старт — в деньгах года развилки: это игрок может сопоставить с тем, что получал.
 const cS=best.loc?best.cc:(r.ctx?.cc||cc),sA=fin517(best.loc??best.sal),sM=mine?fin517(mine.loc??mine.sal):null,cM=mine?.loc?mine.cc:(r.ctx?.cc||cc);
 const START=sA>0?(sM>0&&cM===cS?f309fill(T.start,{S:mo517(sA,cS),S0:mo517(sM,cM)}):f309fill(T.start1,{S:mo517(sA,cS)})):'';
 const main=f309fill(T.main,{V,START,Y,M:m517(L,r.k),R});
 let tail='';
 if(ccA&&ccM&&ccA!==ccM)tail=f309fill(T.country,{IN:f309in(ccA)});
 else if(cityA&&cityM&&cityA!==cityM)tail=f309fill(T.city,{C:cityA,C0:cityM});
 return {what:join517([{t:main},{t:tail,pri:1}]),money:false};
}
function nopromoStory517(L,r){
 const a=r.alt?.[0],pick=r.pick||{};if(!a||!(a.sal>0)||!(pick.sal>0)||a.sal<=pick.sal)return null;
 const cc=r.ctx?.cc||L.cc,{months}=stint309(L,r),d=Math.round((a.sal/pick.sal-1)*100);if(d<=0)return null;
 const yrs=Math.max(1,Math.round(months/12));
 return {what:f309fill(T517.nopromo,{T:jobTitle309(a.t||''),D:d,S:mo517(a.sal,cc),S0:mo517(pick.sal,cc),N:f309yrs(yrs),M:m517(L,r.k),X:salYears517((a.sal-pick.sal)*yrs/pick.sal)}),money:false};
}
function quitStory517(L,r){
 const a=r.alt?.[0];if(!a?.p)return null;
 const {months,Y}=stint309(L,r),cc=r.ctx?.cc||L.cc,Y0=r.y??L.yearAt(r.t);
 const p=payAt309(a.p,cc,r.ctx?.city||L.H.housing?.city,months,Y,Y0);if(!p)return null;
 const rk=rankTitle517(a.p,months),Q=T517.quit;
 const main=f309fill(Q.main,{T:jobTitle309(a.t||p.title),N:months517(months),R:rk?f309fill(Q.rank,{M:m517(L,r.k),P:rk}):''});
 const nx=nextJob517(L,r.t);let after='';
 if(nx){
  const n=nx.t-r.t,q=nx.pick?.p&&nx.pick.p!==a.p?payAt309(nx.pick.p,nx.pick.cc||cc,nx.pick.city||r.ctx?.city||L.H.housing?.city,Math.max(0,months-n),Y,Y0):null;
  const C=q&&(nx.pick.cc||cc)===cc?cmp517(q.v,p.v):'';
  after=f309fill(n<1?Q.now:Q.after,{N:months517(n),T:jobTitle309(nx.pick.t),C:C?f309fill(Q.cmp,{C}):''});
 }
 return {what:join517([{t:main},{t:after,pri:2}]),money:false};
}
function moveStory517(L,r,v){
 const k=r.kind,stay=k==='stay',a=r.alt?.[0]||{},pick=r.pick||{},H=L.H,M=T517.move;
 const from=stay?{cc:pick.cc||r.ctx?.cc,city:r.ctx?.city}:{cc:a.cc||r.ctx?.cc,city:a.city||r.ctx?.city};
 const to=stay?{cc:a.cc,city:a.city}:{cc:pick.cc,city:pick.city};
 // Семья уехала без города в записи: куда — туда, где живёт тот, за кем не поехали.
 if(stay&&!to.city&&r.who?.[0]){const p=(inW309(L,r.who[0])?.hero?null:inW309(L,r.who[0]))||L.byId.get(r.who[0]);if(p?.city18&&(!to.cc||(p.country||L.cc)===to.cc)){to.city=p.city18;to.cc=to.cc||p.country||L.cc;}}
 const abroad=from.cc&&to.cc&&from.cc!==to.cc;
 const FROM=place517(from,abroad),TO=place517(to,abroad);if(!FROM||!TO)return null;
 const alt=stay?to:from,Y=H.year;
 let main='';
 const a1=cityAt309(from.cc,from.city,Y),a2=cityAt309(to.cc,to.city,Y);
 if(a1&&a2&&!abroad&&a1.w>0&&a2.w>0){
  const x=stay?a2:a1,y=stay?a1:a2,d=Math.round((x.w/y.w-1)*100);
  const WD=Math.abs(d)<cfg517.eq?M.same:f309fill(d>0?M.more:M.less,{D:Math.abs(d)});
  main=f309fill(stay?M.go:v?.back?M.never:M.stay,{FROM,TO,WD,R1:Math.round(a1.r/a1.w*100),R2:Math.round(a2.r/a2.w*100)});
 }else if(abroad){
  const buy=c0=>{if(typeof stdBuy2943==='function')return stdBuy2943(H,c0,Y);const C=countries?.[c0];return C&&C.wage>0&&C.cost>0?(C.wage*idxAdj309(c0,'w',Y))/(C.cost*idxAdj309(c0,'p',Y)):null;};
  const b1=buy(from.cc),b2=buy(to.cc);
  if(b1&&b2){
   const K=stay?b2/b1:b1/b2;
   if(Math.abs(K-1)>=.1){
    let INTO='';try{INTO=typeof intoCountry27536==='function'?intoCountry27536(to.cc):'в '+f309cc(to.cc);}catch(e){INTO='в '+f309cc(to.cc);}
    main=f309fill(stay?M.goC:M.stayC,{IN:f309in(from.cc),INTO,K:f309x(K>=1?K:1/K),MORE:K>=1?'больше':'меньше'});
   }
  }
 }
 const near=near517(L,alt);
 if(!main&&near)main=f309fill(stay?M.goP:M.stayP,{FROM,TO,M:m517(L,r.k)});
 // Семья уехала, вы остались: рядом был бы тот, за кем не поехали.
 if(!main&&stay&&r.who?.[0]){const p=L.byId.get(r.who[0]),R=p?roleWord517(L,p):'';if(p?.name)main=f309fill(M.goWho,{TO,M:m517(L,r.k),V:verb517([{g:p.gender}]),L:(R?R+' — ':'')+p.name});}
 if(!main)return null;
 const parts=[{t:main},{t:near,pri:1}];
 const other=stay?r.who?.[0]:null;
 if(other){
  const f=fate309(L,other,r.y??L.yearAt(r.t),{noWed:true}),p=L.byId.get(other);
  if(f&&f.text){const R=role309(L,p);parts.push({t:f309fill(finaleWhatIf309.person,{R:R?f309cap(R)+' — ':'',N:f.name,X:f.text}),pri:2});}
 }
 return {what:join517(parts),money:false};
}
function studyStory517(L,r){
 const k=r.kind,A=r.alt||[],pick=r.pick||{},o=A[0]||null,H=L.H,T=T517.study;
 const own=L.career?.lastProf;
 if(k==='study'&&!o){
  const P=progName309(pick.pr,pick.sp,pick.u);if(!P.spec)return null;
  const g=grads309(P.sp);if(!g.length)return null;
  const did=L.F.filter(q=>q.kind==='job'&&q.t>r.t).map(q=>q.pick?.p).find(pid=>g.some(x=>x.id===pid));
  const SP=P.spName,G=f309low(g[0].title);
  const t=did?f309fill(T.youDid,{SP,G,P:profTitle517(did)}):own?f309fill(T.youNot,{SP,G,P:profTitle517(own)}):f309fill(T.youNone,{SP,G});
  return {what:t,label:finaleUi309.outcome,money:false};
 }
 const target=k==='study'?o:A[0];if(!target)return null;
 const Q=progName309(target.pr,target.sp,target.u);if(!Q.spec)return null;
 const g=grads309(Q.sp);if(!g.length)return null;
 // Профессия по этой специальности: ваша, если она среди выпускников, иначе первая.
 const gp=g.find(x=>x.id===own)||g[0];
 const ccQ=Q.p?.country||target.cc||L.cc,cityQ=Q.p?.city||target.city||H.housing?.city;
 const {months,Y}=stint309(L,r),Y0=r.y??L.yearAt(r.t);
 const mo=fin517(target.mo)||fin517(Q.p?.months);
 const done=k==='studyx'||k==='transfer';
 const left=done?Math.max(1,(mo||0)-(fin517(target.prog)||0)):(mo||0);
 const pay=payAt309(gp.id,ccQ,cityQ,Math.max(0,months-(done?left:mo||0)),Y,Y0);if(!pay)return null;
 const G=f309low(gp.title),M=m517(L,r.k);
 // Сравнение — с вашей профессией, иначе со средней зарплатой страны; без сумм через десятки лет.
 let D='';
 if(own&&own!==gp.id&&H.country===ccQ){
  const m=payAt309(own,ccQ,H.housing?.city||cityQ,months,Y,Y0),C=m?cmp517(pay.v,m.v):'';
  if(C)D=f309fill(T.own,{Y,C,P:f309low(m.title)});
 }
 if(!D){const C=avgCmp517(pay.v,avg517(ccQ,cityQ,Y,Y0),ccQ);if(C)D=f309fill(T.avg,{Y,C});}
 if(done)return {what:f309fill(T.x,{N:months517(left),M,G,D}),money:false};
 const U=Q.title&&Q.title!==Q.spName?' ('+Q.title+')':'';
 const main=f309fill(k==='nostudy'?T.no:T.main,{SP:Q.spName,U,N:mo>0?months517(mo):'несколько лет',M,G,D});
 // Где были бы: город программы против того, где вы учились (выбранная программа) или жили.
 let C0='';
 if(k==='study'){const P=progName309(pick.pr,pick.sp,pick.u);C0=P.p?.city||pick.city||'';}else C0=r.ctx?.city||'';
 const tail=cityQ&&C0&&cityQ!==C0?f309fill(T.city,{C:cityQ,C0}):'';
 return {what:join517([{t:main},{t:tail,pri:1}]),money:false};
}
function pairStory517(L,r,v){
 const k=r.kind,id=r.who?.[0];if(!id)return null;
 const q=inW309(L,id),P=L.byId.get(id),N=q?.hero?q.hero.name:q?.name||P?.name||'';if(!N)return null;
 const pm=(q?.gender||P?.gender)==='m',H=L.H,T=T517.pair,cc=r.ctx?.cc||L.cc;
 const age=r.a??L.ageAt(r.t),M=m517(L,r.k);
 const wA=wedAge517(L,cc,age),Tm=f309pick(H,T.months,'517|mo|'+r.k);
 let main='';
 if(k==='split'&&!(r.alt?.[0]?.wed)){
  main=wA!=null&&wA-age<=8?f309fill(T.split,{N,M,A:f309dat(wA)}):f309fill(T.splitLate,{N,M});
 }else if(k==='divorce'||k==='split'){
  const since=fin517(P?.partnerSince);
  let endY=L.yearAt(L.now);if(P?.alive===false&&fin517(P?.died54?.year))endY=Math.min(endY,P.died54.year);
  if(since==null||endY-since<1)return null;
  main=f309fill(T.divorce,{N,Y:endY,L:f309yrs(endY-since)});
 }else if(k==='ini'||k==='ask316'){
  const what=k==='ask316'?(r.pick?.ask==='marry'?'marry':'pair'):r.pick?.no;
  if(!['pair','cohabit','marry'].includes(what))return null;
  let lead=4;try{const W=typeof wed359Country!=='undefined'?wed359Country[cc]:null;lead=fin517(W?.lead)??(typeof wed359Def!=='undefined'?fin517(wed359Def.lead):null)??4;}catch(e){}
  if(k==='ask316'){
   const pr=fin517(r.alt?.find(x=>x&&x.ans==='yes')?.pr);if(pr==null)return null;
   const P0=pr<=1?Math.round(pr*100):Math.round(pr);
   if(what==='marry')main=f309fill(T.askMarry,{N,P:P0,M,T:months517(lead),A:f309yrs(Math.floor(age+lead/12))});
   else{if(wA==null)return null;main=f309fill(T.askPair,{N,P:P0,M,T:Tm,A:f309dat(Math.max(wA,Math.floor(age)+1))});}
  }else if(what==='marry')main=f309fill(T.iniMarry,{M,T:months517(lead),A:f309yrs(Math.floor(age+lead/12))});
  else if(what==='cohabit'){if(wA==null)return null;main=f309fill(T.iniCo,{A1:f309gen(Math.floor(age)),A:f309dat(wA)});}
  else{if(wA==null)return null;main=f309fill(T.iniPair,{M,T:Tm,A:f309dat(wA)});}
 }else return null;
 main=sex517(L,main,pm);
 const fit=fit517(L,P);
 // Что было на самом деле: следующая пара героя с другим человеком.
 let after='';
 const nx=L.F.filter(x=>x.kind==='pair'&&x.t>r.t&&x.who?.[0]&&x.who[0]!==id).sort((a,b)=>a.t-b.t)[0];
 if(nx){
  const p2=L.byId.get(nx.who[0]);
  if(p2?.name)after=f309fill(T.after,{N:months517(nx.t-r.t),X:f309fill(p2.gender==='m'?T.afterM:T.afterF,{M:p2.name})});
 }
 // Судьба человека — одной строкой, из прежнего «что было бы» (fate309).
 const fate=v?.what&&!/^Если бы/.test(v.what)?v.what:'';
 return {what:join517([{t:main},{t:fit?.t,pri:1},{t:after,pri:3},{t:fate,pri:2}]),fit:fit?.k||null,fitR:fit?.r||null,money:false};
}
function nokidsStory517(L,r,v){
 const id=r.who?.[0],P=L.byId.get(id);if(!P)return null;
 const pm=P.gender==='m',N=P.name,parts=[{t:v?.what||''}];
 const kids=L.kids.filter(x=>(x.bio27?.parents||[]).includes(id)),all=L.kids;
 const want=kidsN517(P,false,L);
 if(P.noKids27561?.ok==='hurt'&&want!=null&&want>kids.length)parts.push({t:sex517(L,f309fill(T517.nokids.more,{M:m517(L,r.k),N,K:kw517(want,T517.kidsAcc)}),pm),pri:1});
 if(kids.length)parts.push({t:f309fill(T517.nokids.left,{X:f309kids(kids.length)+' — '+f309list(kids.map(x=>x.name))}),pri:2});
 else if(all.length)parts.push({t:f309fill(T517.nokids.later,{X:f309list(all.map(x=>x.name))}),pri:2});
 else parts.push({t:T517.nokids.none,pri:2});
 if(!parts[0].t)return null;
 return {what:join517(parts),label:finaleUi309.outcome,money:false};
}
function bzStory517(L,r,v){
 if(!v?.what)return null;
 const parts=[{t:v.what}];
 if(r.kind==='bz'&&r.ctx?.prof){
  const {months,Y}=stint309(L,r),cc=r.ctx.cc||L.cc,Y0=r.y??L.yearAt(r.t);
  const p=f309prof(r.ctx.prof),rk=rankTitle517(r.ctx.prof,months),s0=fin517(r.ctx.sal);
  if(p)parts.push({t:f309fill(T517.bz,{M:m517(L,r.k),T:jobTitle309(r.ctx.job||p.title),S:s0>0?f309fill(T517.bzSal,{S:mo517(s0,cc)}):'',R:rk?f309fill(T517.bzRank,{Y,P:rk}):''}),pri:1});
 }
 if(r.kind==='bzx'){const nx=nextJob517(L,r.t);if(nx)parts.push({t:f309fill(T517.bzx.after,{N:months517(Math.max(1,nx.t-r.t)),T:jobTitle309(nx.pick.t)}),pri:1});}
 return {what:join517(parts),label:finaleUi309.outcome,money:false};
}
function parentStory517(L,r,v){
 if(!v?.what)return null;
 const pr=fin517(r.pick?.pr);
 const t=pr!=null&&pr>0&&pr<=1?v.what+f309fill(T517.parent,{P:Math.max(1,Math.round(pr*100))}):v.what;
 return {what:t,label:v.label,money:v.money};
}
// Ушли от родителей и вернулись к ним: базовое forkView309 их не показывало.
function homeView517(L,r){
 const k=r.kind,age=r.a??L.ageAt(r.t);if(age<16||r.by!=='player')return null;
 const H=L.H,cc=r.ctx?.cc||L.cc,city=r.pick?.city||r.ctx?.city||H.housing?.city;if(!city)return null;
 const c=cityAt309(cc,city,H.year);if(!c||!(c.w>0)||!(c.r>0))return null;
 const P0=Math.round(c.r/c.w*100);
 const v={head:f309fill(finaleForkTexts309.head,{Y:r.y??L.yearAt(r.t),A:f309yrs(age)}),pick:'',alt:[],what:'',label:finaleUi309.whatIf,who:null,r:!!r.r,money:false};
 if(k==='leave'){
  if(r.pick?.home==='parents'||r.alt?.[0]?.home!=='parents')return null;
  const host=L.byId.get(r.who?.[0]);
  let R=T517.leave.parents;try{if(host&&typeof roleGenitive268==='function'){const g=roleGenitive268(host);if(g&&g!==host.role)R=g;}}catch(e){}
  v.pick=f309fill(T517.leave.pick,{C:city});
  const main=f309fill(T517.leave.main,{G:R,P:P0,C:city});
  let norm='';
  try{const N=typeof parents303Country!=='undefined'?parents303Country[cc]:null,a=fin517(N?.[L.male?'m':'f']);if(a!=null&&age<a)norm=f309fill(T517.leave.norm,{A:f309dat(Math.round(a)),M:m517(L,r.k)});}catch(e){}
  v.what=join517([{t:main},{t:norm,pri:1}]);
 }else{
  if(r.pick?.home!=='parents')return null;
  v.pick=f309fill(T517.back.pick,{C:city});
  const nx=L.F.filter(q=>q.kind==='leave'&&q.t>r.t).sort((a,b)=>a.t-b.t)[0];
  v.what=join517([{t:f309fill(T517.back.main,{P:P0,C:city})},{t:nx?f309fill(T517.back.after,{N:months517(nx.t-r.t)}):'',pri:1}]);
 }
 v.story517=v.what;
 return v;
}
function story517(L,r,v){
 const k=r?.kind;
 if(k==='job'||k==='nojob')return jobStory517(L,r);
 if(k==='nopromo')return nopromoStory517(L,r);
 if(k==='quit')return quitStory517(L,r);
 if(k==='move'||k==='moveCity'||k==='stay')return moveStory517(L,r,v);
 if(['study','nostudy','studyx','transfer'].includes(k))return studyStory517(L,r);
 if(['split','divorce','ini','ask316'].includes(k))return pairStory517(L,r,v);
 if(k==='nokids')return nokidsStory517(L,r,v);
 if(k==='bz'||k==='bzx')return bzStory517(L,r,v);
 if(k==='parent')return parentStory517(L,r,v);
 // pair/wed/cohabit (что вышло вместе), болезнь 281, карьера 315, права 326/327 — прежний текст уже о герое.
 if(v?.what)return {what:v.what,label:v.label,money:v.money,keep:1};
 return null;
}
if(B517.forkView309)forkView309=function(L,r,...a){
 if(!on517())return B517.forkView309.call(this,L,r,...a);
 if(r&&(r.kind==='leave'||r.kind==='back')){try{return homeView517(L,r);}catch(e){console.error(e);return null;}}
 const v=B517.forkView309.call(this,L,r,...a);
 if(!v||!v.pick)return v;
 try{
  const st=story517(L,r,v);
  if(!st||!st.what)return v.what?{...v,story517:v.what}:v;
  const out={...v,what:st.what,story517:st.what};
  if(st.label)out.label=st.label;
  if(st.money!=null)out.money=!!st.money;
  if(st.fit)out.fit517=st.fit;
  if(st.fitR)out.fitR517=st.fitR;
  // Отвергнутое — не перечнем: одна строка, а если история его называет — без строки.
  out.alt=cfg517.drop.includes(r.kind)?[]:st.keep?(v.alt||[]):(v.alt||[]).slice(0,1);
  return out;
 }catch(e){console.error(e);return v;}
};
// То же по сохранению: история другого хода жизни у развилки r жизни H (W — мир продолжения, если есть).
function altStory517(r,H,W){
 if(!r||!H||typeof life309!=='function')return null;
 let keep=null,set=false;
 try{if(typeof finaleH309!=='undefined'){keep=finaleH309;finaleH309=H;set=true;}}catch(e){}
 try{const v=forkView309(life309(H,W||H),r);return v&&v.what?String(v.story517||v.what):null;}
 catch(e){return null;}
 finally{if(set)finaleH309=keep;}
}
