'use strict';
// 527 «Праздники мигрантской семьи» (числа и слова — fest527-data.js, окно очереди — fest527-win.js, тест —
// tools/verify527_fest.js). У семьи, чьё происхождение не страны, где вы живёте, — свой праздник в свой месяц:
//  1. Таблица «происхождение → главный праздник и когда» (fest527Origin — на все происхождения игры, с уверенностью);
//     месяц — fmonth527 (число, Праздник Ид и Курбан-байрам по лунному году, как holidayM303, Новый год по лунному
//     календарю). Праздник семьи героя — heroFest527(): первое происхождение героя (s.origins), которое здесь не местное,
//     не главный праздник страны жительства (kin339Holiday / holidayM303 — их ведёт «Праздничный стол» 339) и не праздник
//     смешанной пары 359 (mixPair359).
//  2. В месяц праздника (обёртка autonomousMonth, месяц — s.clock.month, как 359) — окно 'fest527' через шлюз:
//     герою-ребёнку 6–17, который живёт с родителями (homeParents298), — «Праздник дома» (сцены: в школе не понимают,
//     бабушка готовит, друг в гостях); взрослому, который сам приехал, — «вдали от дома» (позвать местных друзей —
//     spend231 = кнопка, позвонить родне за границей, по-своему, не отмечать); взрослому, который вырос здесь (второе
//     поколение), — «Чей это праздник»: текст по «своему ли» празднику keep527 (ось trad 383 и адаптация 437; у тех, кто
//     здесь родился, адаптации нет — cfg527.gen2Born). Шансы на кнопках = исход (chance436 по ключу окна).
//  3. Люди мира — зарисовка «Праздник у друзей · Имя»: друг или знакомый в вашем городе, чья семья не отсюда, зовёт к
//     себе в месяц своего праздника (раз в год, sketchOpen277).
// Кухня — блюдо 277m происхождения (dish527: с пометкой «праздник», по зерну). Деньги — только кнопкой. Окно — семейное
// (cfg478.fam), ждёт чужих семейных окон, они ждут его. Под navigator.webdriver без window.__fest527On всё выключено.
// Отрисовка не пишет в s; случайные числа игры не тратятся (h2752, calm282); верхних let/var нет.
const B527={};
for(const k of ['autonomousMonth','transformLife274']) B527[k]=typeof window[k]==='function'?window[k]:null;
const C527=cfg527,X527=T527;

function wd527(){try{return typeof navigator!=='undefined'&&!!navigator.webdriver;}catch(e){return false;}}
function on527(){return !wd527()||!!window.__fest527On;}
function live527(){return typeof s!=='undefined'&&!!s&&!s.dead&&!!s.clock&&on527();}
function t527(){return s?.clock?.ticks??0;}
function h527(k){return typeof h2752==='function'?h2752('527|'+k):.5;}
function fin527(v,d=0){v=Number(v);return Number.isFinite(v)?v:d;}
function cl527(v,a,b){return Math.max(a,Math.min(b,v));}
function pick527(L,k){return Array.isArray(L)?L[Math.floor(h527(k)*L.length)%L.length]:L;}
function fill527(text,o={}){
 return String(text??'').replace(/\{([A-Z][a-z]?)\}/g,(m,k)=>o[k]==null?m:typeof o[k]==='object'?(o[k].name||''):String(o[k]))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>o.g==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>o.g2==='f'?b:a)
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a);
}
function st527(){const z=s.fest527??={v:527};z.y??={};z.q??={};return z;}
function rd527(){return s?.fest527||null;}
function calm527(fn){return typeof calm282==='function'?calm282(fn):fn();}
function rel527(p,d){if(!p||p.alive===false||!d||typeof rel!=='function')return;calm527(()=>rel(p,d));}
function mood527(d){if(d&&s)s.mood=cl527(fin527(s.mood,50)+d,0,100);}
function touch527(p){try{if(p&&typeof touchContact27527==='function')touchContact27527(p,true);}catch(e){}}
function rec527(title,text,src='fest527'){
 if(!s)return false;
 const head=s.log?.[0],on=typeof ctx277!=='undefined'&&Array.isArray(ctx277);
 if(on)ctx277.push(src);
 try{log(title,text,X527.tag,false);}catch(e){console.error(e);}
 finally{if(on){const i=ctx277.lastIndexOf(src);if(i>=0)ctx277.splice(i,1);}}
 return !!s.log?.length&&s.log[0]!==head;
}
function city527(){try{return typeof residenceCity==='function'?residenceCity():null;}catch(e){return null;}}
function local527(p){return !!p&&p.alive!==false&&(p.country||s.country)===s.country&&(!p.city18||p.city18===city527());}
function busy527(p){try{return typeof busy278==='function'&&!!busy278(p,t527());}catch(e){return false;}}

// ======================= 1. Праздник по происхождению =======================
// Новый год по лунному календарю: 22 января 2023 года, дальше на 11 дней раньше каждый год (раньше 21 января — +30).
function cny527(y){
 let d=21;y=Math.round(fin527(y,2026));
 if(y>=2023)for(let k=2023;k<y;k++){d-=11;if(d<20)d+=30;}
 else for(let k=2023;k>y;k--){d+=11;if(d>50)d-=30;}
 return d>=31?1:0;
}
function lunar527(base,y){return (((base-Math.floor((fin527(y,2026)-2026)*11/30.44))%12)+12)%12;}
function fmonth527(spec,y=s?.year){
 if(typeof spec==='number')return spec;
 if(spec==='eid')return lunar527(2,y);
 if(spec==='kurb')return lunar527(4,y);
 if(spec==='cny')return cny527(y);
 return null;
}
function row527(o){
 const r=typeof fest527Origin==='object'?fest527Origin[o]:null;
 if(!r)return null;
 return {o,name:r[0],spec:r[1],c:r[2],home:String(r[3]||'').split(' ').filter(Boolean)};
}
function native527(R,cc=s.country){return R.home.includes('*')||R.home.includes(cc);}
function mainHol527(cc=s.country){return typeof kin339Holiday==='object'&&kin339Holiday?kin339Holiday[cc]||'':'';}
function mainM527(cc=s.country){try{return typeof holidayM303==='function'?holidayM303(cc,s.year):11;}catch(e){return 11;}}
function mixNames527(){
 try{if(typeof mixPair359!=='function')return [];const m=mixPair359();return m?[m.H,m.Q]:[];}catch(e){return [];}
}
// Праздник семьи для списка происхождений (герой или человек мира). null — праздник здесь не «свой отдельно».
function festOf527(origins,y=s?.year){
 const main=mainHol527(),mm=mainM527(),mix=mixNames527();
 for(const o of origins||[]){
  const R=row527(o);if(!R||native527(R))continue;
  const m=fmonth527(R.spec,y);if(m==null)continue;
  if(R.name===main||m===mm||mix.includes(R.name))continue;
  return {...R,m};
 }
 return null;
}
window.festOf527=festOf527;window.fmonth527=fmonth527;
function heroFest527(){return s&&!s.dead?festOf527(s.origins):null;}
window.heroFest527=heroFest527;
// Блюдо кухни происхождения (277m): с пометкой «праздник», по зерну.
function dish527(o,key){
 try{
  const D=typeof data277m==='function'?data277m():null;if(!D)return X527.dish||'праздничный стол';
  let v=D.origins?.[o]??(typeof fest527Cuisine==='object'?fest527Cuisine[o]:null);
  if(v&&typeof v==='object')v=v[s.country]||v.default;
  if(!v||!D.cuisines[v]){const R=row527(o);const h=R?.home?.[0];v=h&&D.cuisines[h]?h:null;}
  const rows=v?D.cuisines[v][2]||[]:[];if(!rows.length)return 'праздничный стол';
  const fest=rows.filter(r=>String(r[4]||'').split(' ').includes('праздник'));
  const r=pick527(fest.length?fest:rows,'dish|'+o+'|'+key);
  const n=String(r[1]||'');return n?n.charAt(0).toLowerCase()+n.slice(1):'праздничный стол';
 }catch(e){return 'праздничный стол';}
}
window.dish527=dish527;

// «Свой ли это праздник» (0…1): ось trad 383 и адаптация 437 (у тех, кто здесь родился, — cfg527.gen2Born).
function root527(){try{const A=typeof adapt437==='function'?adapt437():null;return A&&Number.isFinite(A.v)?A.v:C527.gen2Born;}catch(e){return C527.gen2Born;}}
function trad527(){try{return typeof heroAxes383==='function'?fin527(heroAxes383()?.trad):0;}catch(e){return 0;}}
function keep527(){return Math.round(cl527(.5+C527.keepTrad*trad527()-C527.keepRoot*(root527()-50),0,1)*1000)/1000;}
window.keep527=keep527;

// ======================= Люди вокруг =======================
function parents527(){try{return typeof homeParents298==='function'?homeParents298():[];}catch(e){return [];}}
function allParents527(){return (s.people||[]).filter(p=>p&&p.alive!==false&&['Мать','Отец'].includes(p.role));}
function grandma527(){return (s.people||[]).find(p=>p&&p.alive!==false&&p.role==='Бабушка'&&local527(p)&&!busy527(p))||null;}
function kidFriend527(){
 const a=fin527(s.age);
 return (s.people||[]).filter(p=>p&&p.alive!==false&&['Друг','Знакомый'].includes(p.role)&&Math.abs(fin527(p.age)-a)<=3&&fin527(p.bond)>=C527.friendBond&&local527(p)&&!busy527(p))
  .sort((x,y)=>fin527(y.bond)-fin527(x.bond))[0]||null;
}
function friends527(){
 return (s.people||[]).filter(p=>p&&p.alive!==false&&['Друг','Знакомый'].includes(p.role)&&fin527(p.age)>=16&&fin527(p.bond)>=C527.friendBond&&local527(p)&&!busy527(p))
  .sort((x,y)=>fin527(y.bond)-fin527(x.bond)).slice(0,3);
}
function relKin527(p){try{return typeof relative2757==='function'&&!!relative2757(p);}catch(e){return false;}}
function kinAbroad527(F){
 const home=F?.home||[];
 return (s.people||[]).filter(p=>p&&p.alive!==false&&relKin527(p)&&p.country&&p.country!==s.country)
  .sort((x,y)=>(home.includes(y.country)-home.includes(x.country))||fin527(y.bond)-fin527(x.bond))[0]||null;
}
function role527(p){return p?.role==='Отец'?X527.roles.dad:X527.roles.mom;}
function partyCost527(){try{const v=c().cost*C527.party;return Math.max(10,Math.round(v/10)*10);}catch(e){return 0;}}
function money527(v){try{return typeof money==='function'?money(v):String(v);}catch(e){return String(v);}}

// ======================= 2. Окно =======================
function queued527(){
 if(!s)return false;
 return (s.pending||[]).some(q=>q?.type==='fest527')||(s.director277?.g?.held||[]).some(h=>(h?.q||h)?.type==='fest527');
}
// Семейные окна (свои у каждой сборки) — 527 ждёт их в очереди и у шлюза, как они ждут окна 527.
const famRe527=/(289|291|298|300|303|307|311|324|334|337|338|339|342|359|361|363|379|390|410|445|446|447|452|459|461|477|494|495|497|498|520|523)$|2781$|^dx281$|^adopt499$/;
function famWait527(){
 if(!s)return false;
 const fam=q=>{const t=String(q?.type||'');if(!t||t==='fest527')return false;if(famRe527.test(t))return true;try{return typeof cfg478==='object'&&cfg478.fam instanceof RegExp&&cfg478.fam.test(t);}catch(e){return false;}};
 return (s.pending||[]).some(fam)||(s.director277?.g?.held||[]).some(h=>fam(h?.q||h));
}
function freq527(){try{return typeof freq277==='function'?freq277('fest527'):1;}catch(e){return 1;}}
function away527(){
 try{if(typeof heroAway416==='function'&&heroAway416(t527()))return true;}catch(e){}
 try{if(typeof sickNow92==='function'&&sickNow92())return true;}catch(e){}
 return false;
}
// Какое окно у героя сейчас: 'kid' | 'g1' | 'g2' | null.
function kind527(){
 const a=fin527(s.age);
 if(a>=C527.kidAge[0]&&a<=C527.kidAge[1])return parents527().length?'kid':null;
 if(a<C527.adult)return null;
 return s.birthCountry&&s.birthCountry!==s.country?'g1':'g2';
}
function kidScene527(F,y){
 const L=['school'];
 if(grandma527())L.push('grand');
 if(kidFriend527())L.push('friend');
 return pick527(L,'scene|'+y+'|'+F.o);
}
function festMonth527(z,T){
 const F=heroFest527();if(!F)return false;
 const y=s.year,m=fin527(s.clock.month);
 if(F.m!==m||z.q[y]||z.y[y])return false;
 const k=kind527();if(!k||away527())return false;
 if((s.pending||[]).length||queued527()||famWait527())return false;
 const p=(k==='kid'?C527.kidP:C527.adultP)*freq527();
 z.q[y]=T;
 if(h527('win|'+y+'|'+F.o)>=p)return false;
 const q={type:'fest527',k,o:F.o,y,t:T};
 if(k==='kid')q.sc=kidScene527(F,y);
 s.pending.push(q);
 return true;
}
// Зарисовка: друг или знакомый в вашем городе зовёт на свой праздник.
function sketchMonth527(z,T){
 if(fin527(s.age)<C527.sketchAge)return false;
 const S=C527.sketch;
 if(fin527(z.sk,-1e9)>T-S.gap)return false;
 if(away527())return false;
 try{if(typeof sketchOpen277==='function'&&!sketchOpen277())return false;}catch(e){}
 const m=fin527(s.clock.month),mine=heroFest527()?.name;
 const L=(s.people||[]).filter(p=>p&&p.alive!==false&&['Друг','Знакомый'].includes(p.role)&&fin527(p.bond)>=S.bond&&local527(p)&&!busy527(p)&&!relKin527(p))
  .map(p=>({p,F:festOf527(p.origins)})).filter(x=>x.F&&x.F.m===m&&x.F.name!==mine);
 if(!L.length)return false;
 if(h527('sk|'+T)>=S.p*freq527())return false;
 const x=pick527(L,'skp|'+T);
 const o={N:x.p,g:x.p.gender,H:x.F.name,D:dish527(x.F.o,T)};
 const ok=rec527(fill527(X527.sketch.title,o),fill527(pick527(X527.sketch.text,'skt|'+T),o),'fest527s');
 if(ok){z.sk=T;rel527(x.p,C527.fx.sketch.fr);touch527(x.p);}
 return ok;
}
function month527(){
 if(!live527())return;
 const T=t527(),z0=rd527();
 if(z0&&z0.mt===T)return;
 const z=st527();z.mt=T;
 for(const y of Object.keys(z.q))if(+y<s.year-2)delete z.q[y];
 for(const y of Object.keys(z.y))if(+y<s.year-2)delete z.y[y];
 if(festMonth527(z,T))return;
 sketchMonth527(z,T);
}
if(B527.autonomousMonth)autonomousMonth=function(...a){
 const out=B527.autonomousMonth.apply(this,a);
 try{month527();}catch(e){window.__err527=String(e&&e.stack||e);console.error(e);}
 return out;
};

function skip527(){
 s.pending.shift();try{save();}catch(e){}
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 try{render();}catch(e){}
}
function done527(q,fn){return (...x)=>{if(s.pending[0]!==q)return;s.pending.shift();try{fn(...x);}catch(e){console.error(e);}try{save();}catch(e){}};}
function card527(title,sub,opts,nMain){
 if(typeof nextCard273!=='undefined'){
  nextCard273={kind:'fest527',area:X527.tag,build:()=>({rows:[],need:[],more:[],main:opts.filter(o=>!o.disabled).slice(0,nMain).map(o=>o.label),foot:[],text:false,sub,mainSecondary:true,moreHint:''})};
  try{return show(title,'',opts);}finally{nextCard273=null;}
 }
 return show(title,sub,opts);
}
function chance527(key,p){
 try{if(typeof chance436==='function')return chance436('527|'+key,p);}catch(e){}
 const n=Math.round(cl527(p,0,1)*100);return {p,n,pct:n+'%',ok:h527(key)<p};
}
function apply527(fx,ctx){
 if(!fx)return;
 if(fx.mood)mood527(fx.mood);
 if(fx.par)for(const p of ctx.par||[])rel527(p,fx.par);
 if(fx.gm)rel527(ctx.gm,fx.gm);
 if(fx.fr)for(const p of [].concat(ctx.fr||[]))rel527(p,fx.fr);
 if(fx.kin)rel527(ctx.kin,fx.kin);
}
function valid527(q){
 if(!q||!live527())return null;
 const F=heroFest527();
 if(!F||F.o!==q.o||kind527()!==q.k)return null;
 if(t527()-fin527(q.t)>C527.wait)return null;
 return F;
}
function openWin527(q){
 const F=valid527(q);
 if(!F)return skip527();
 const z=st527(),T=t527(),y=q.y;
 z.y[y]={k:q.k,t:T};
 const D=dish527(F.o,y),H=F.name,fx=C527.fx;
 const end=(text,o,ctx,f)=>()=>{apply527(f,ctx);rec527(fill527(q.k==='kid'?X527.kid[q.sc||'school'].title:q.k==='g1'?X527.adult.title:X527.gen2.title,{H}),fill527(text,o));z.y[y].a=1;};
 if(q.k==='kid'){
  const par=parents527(),P=par[0],R=role527(P),Rc=R.charAt(0).toUpperCase()+R.slice(1);
  const o={H,D,R,g:P?.gender};
  if(q.sc==='grand'){
   const gm=grandma527(),K=X527.kid.grand;
   if(!gm)return skip527();
   const ctx={gm,par};
   return card527(fill527(K.title,o),fill527(K.text,o),[
    {label:K.help,noTry351:true,fn:done527(q,end(K.rHelp,o,ctx,fx.grand))},
    {label:K.learn,noTry351:true,fn:done527(q,()=>{end(K.rLearn,o,ctx,fx.learn)();try{if(typeof remember==='function')remember(gm,'учила готовить: '+D);}catch(e){}})},
    {label:K.run,noTry351:true,fn:done527(q,end(K.rRun,o,ctx,fx.run))}
   ],2);
  }
  if(q.sc==='friend'){
   const fr=kidFriend527(),K=X527.kid.friend;
   if(!fr)return skip527();
   const p=cl527(C527.friendLike.base+(fin527(fr.bond,50)-50)*C527.friendLike.bond,C527.friendLike.lo,C527.friendLike.hi);
   const ch=chance527('friend|'+fr.id+'|'+y,p),oo={H,D,F:fr,g2:fr.gender,P:ch.pct};
   const ctx={fr,par};
   return card527(fill527(K.title,oo),fill527(K.text,oo),[
    {label:fill527(K.ask,oo),hint:fill527(K.askHint,oo),noTry351:true,fn:done527(q,()=>{const ok=ch.ok;end(ok?K.rOk:K.rNo,oo,ctx,ok?fx.friend.ok:fx.friend.no)();touch527(fr);})},
    {label:K.solo,noTry351:true,fn:done527(q,end(K.rSolo,oo,ctx,fx.family))}
   ],2);
  }
  const K=X527.kid.school,r=root527();
  const p=cl527(C527.school.base+(r-50)*C527.school.adapt,C527.school.lo,C527.school.hi);
  const ch=chance527('school|'+y,p),o2={...o,R:Rc,Rl:R,P:ch.pct},ctx={par};
  return card527(fill527(K.title,o2),fill527(K.text,o),[
   {label:K.tell,hint:fill527(K.tellHint,o2),noTry351:true,fn:done527(q,()=>end(ch.ok?K.rTell:K.rTellNo,o2,ctx,ch.ok?fx.tell.ok:fx.tell.no)())},
   {label:K.home,noTry351:true,fn:done527(q,end(K.rHome,o2,ctx,fx.home))},
   {label:K.skip,noTry351:true,fn:done527(q,end(K.rSkip,o2,ctx,fx.skip))}
  ],2);
 }
 const S=partyCost527(),fr=friends527(),why=!fr.length?X527.adult.partyNo:(fin527(s.cash)<S?'Не хватает денег: нужно '+money527(S):'');
 const party=(K,text)=>({label:fill527(K.party,{S:money527(S)}),hint:why||fill527(K.partyHint,{D}),disabled:!!why,why:why||undefined,noTry351:true,
  fn:done527(q,()=>{if(typeof spend231==='function'&&!spend231(S,'Праздник'))return;end(text,{H,D},{fr},fx.party)();for(const p of fr)touch527(p);})});
 if(q.k==='g1'){
  const K=X527.adult,kin=kinAbroad527(F),o={H,D};
  const opts=[party(K,K.rParty)];
  if(kin){const ok={H,D,N:kin,g:kin.gender};opts.push({label:fill527(K.call,ok),noTry351:true,fn:done527(q,()=>{end(K.rCall,ok,{kin},fx.call)();touch527(kin);})});}
  else opts.push({label:fill527(K.call,{N:''}).replace(/ · $/,''),disabled:true,why:K.callNo,hint:K.callNo,noTry351:true,fn:()=>{}});
  opts.push({label:K.own,noTry351:true,fn:done527(q,end(K.rOwn,o,{},fx.own))});
  opts.push({label:K.none,noTry351:true,fn:done527(q,()=>end(K.rNone,o,{},{mood:trad527()>.2?fx.none.moodTrad:0})())});
  return card527(fill527(K.title,o),fill527(K.text,o),opts,2);
 }
 const K=X527.gen2,keep=keep527(),o={H,D};
 const text=fill527(keep>=C527.keepHi?K.hi:keep<C527.keepLo?K.lo:K.mid,o);
 const all=allParents527(),near=all.filter(p=>local527(p)&&!busy527(p));
 const atHome=s.housing?.mode==='parents';
 const opts=[];
 if(near.length)opts.push({label:atHome?K.parentsHome:K.parents,noTry351:true,fn:done527(q,()=>{end(K.rParents,o,{par:near},fx.parents)();for(const p of near)touch527(p);})});
 else if(all.length){const P=all.sort((a,b)=>fin527(b.bond)-fin527(a.bond))[0],oc={H,D,N:P,g:P.gender};opts.push({label:fill527(K.callMom,oc),noTry351:true,fn:done527(q,()=>{end(K.rCall,oc,{kin:P},fx.call)();touch527(P);})});}
 opts.push(party(K,K.rParty));
 opts.push({label:K.skip,noTry351:true,fn:done527(q,()=>{
  const hi=keep>=C527.keepHi;
  if(hi)mood527(fx.gen2Skip.moodKeep);
  for(const p of all)rel527(p,{strain:fx.gen2Skip.parStrain});
  rec527(fill527(K.title,o),fill527(hi?K.rSkipHi:K.rSkip,o));z.y[y].a=1;
 })});
 return card527(fill527(K.title,o),text,opts,2);
}
window.openWin527=openWin527;

// ======================= Продолжение, семейные окна =======================
if(B527.transformLife274)transformLife274=function(F,O,...r){
 try{return B527.transformLife274.call(this,F,O,...r);}
 finally{try{if(F&&F!==O&&typeof F==='object')delete F.fest527;}catch(e){}}
};
// Окно 527 — семейное для 445–452 (cfg478.fam), ключ записей 527 — весь заголовок (cfg478.key).
try{
 if(typeof cfg478==='object'&&cfg478){
  if(cfg478.fam instanceof RegExp&&!/fest527/.test(cfg478.fam.source))cfg478.fam=new RegExp(cfg478.fam.source.replace(/\)\$$/,'|fest527)$'));
  if(Array.isArray(cfg478.key))for(const k of ['fest527','fest527s'])if(!cfg478.key.includes(k))cfg478.key.push(k);
 }
}catch(e){console.error(e);}
// Сборки со своим списком семейных окон (не через cfg478.fam) тоже ждут окна 527.
function famHas527(){try{return on527()&&queued527();}catch(e){return false;}}
try{
 const reAdd=re=>{try{return on527()&&re instanceof RegExp&&!/fest527/.test(re.source)?new RegExp(re.source.replace(/\)\$$/,'|fest527)$')):re;}catch(e){return re;}};
 if(typeof busyRe363==='function'){const b=busyRe363;busyRe363=function(...a){return reAdd(b.apply(this,a));};}
 if(typeof busyRe446==='function'){const b=busyRe446;busyRe446=function(...a){return reAdd(b.apply(this,a));};}
 if(typeof busyRe498==='function'){const b=busyRe498;busyRe498=function(...a){return reAdd(b.apply(this,a));};}
 for(const k of ['famWaits390','famWaits410','famWaits459','famWaits494','famWaits495','famWait523']){
  if(typeof window[k]==='function'){const b=window[k];window[k]=function(...a){return b.apply(this,a)||famHas527();};}
 }
 if(typeof waitsRe342==='function'&&typeof famRe342!=='undefined'){const b=waitsRe342;waitsRe342=function(re,...a){return b.call(this,re,...a)||(re===famRe342&&famHas527());};}
 if(typeof waitsRe379==='function'&&typeof famRe379!=='undefined'){const b=waitsRe379;waitsRe379=function(re,...a){return b.call(this,re,...a)||(re===famRe379&&famHas527());};}
 if(typeof waitsRe477==='function'&&typeof famRe477!=='undefined'){const b=waitsRe477;waitsRe477=function(re,...a){return b.call(this,re,...a)||(re===famRe477&&famHas527());};}
 if(typeof waits499a==='function'&&typeof famRe499a!=='undefined'){const b=waits499a;waits499a=function(re,...a){return b.call(this,re,...a)||(re===famRe499a&&famHas527());};}
}catch(e){console.error(e);}
