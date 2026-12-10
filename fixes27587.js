'use strict';
// 275.87 «Отношения II: чувства и повторы» (пункт 21 бэклога 05.12). Числа и тексты — fixes27587-data.js, копия текстов
// для владелицы — docs/plans/feelings/texts-feelings.md. Окна очереди открывает fixes27587-win.js (до шлюза 277b).
//  1. Дружба и влечение — разные чувства. Тепло и доверие — прежние p.inner.affection/trust; влечение человека к вам —
//     прежнее поле p.inner.desire, которое раньше задавалось по вашей ориентации всем (и родителям, и детям), нигде не
//     участвовало и только падало. Теперь `want87(p)`: у родни, ребёнка, «взрослый — подросток» и несовпадающей
//     ориентации влечения нет; оно входит в шанс симпатии на свидании и в согласие встречаться 316 (поправкой к шансу,
//     строка «Помогает / Мешает»), без него человек сам не зовёт на свидание и не предлагает встречаться; свидание с
//     искрой его поднимает, без искры — опускает. В карточке — раздел «Чувства»: дружба, влечение к вам, ваши чувства.
//  2. Безответная любовь: человек влюблён, вы — нет (окно «Больше, чем дружба? · Имя»: позвать на свидание, мягко
//     сказать, что вы друзья, сделать вид, что не замечаете); вы влюблены, а в ответ — «останемся друзьями», свидание
//     без искры или у человека другая пара (окно «Не отпускает · Имя»: отпустить, остаться рядом как друг, попробовать ещё).
//     Ваши чувства — s.feel27587.h[id] {v, t0, dt, miss, ref, why, w, let}: свидания и «Предложить встречаться» их растят.
//  3. Убывающая отдача: та же встреча с тем же человеком прибавляет меньше тепла и доверия (журнал s.feel27587.rep,
//     половина забывается за 4 мес., новая встреча — в полную силу), за месяц с одним человеком — не больше потолка;
//     в списке встреч подсказка «недавно уже было — тепла прибавится меньше».
//  4. Ребёнок: бесплатные встречи с тем же человеком — не чаще раза в 2 мес. (причина у серой кнопки с датой);
//     «Обозначить границу» — не чаще раза в 3 мес. (+6 настроения за клик без лимита).
//  5. Пара на расстоянии — режим (s.feel27587.d): без связи и без встреч растёт напряжение (причина «врозь» 275.47),
//     звонки, письма и поездки его снимают; через год — окно «Год на расстоянии · Имя» через шлюз: съехаться,
//     ещё год (уговор 275.86 — число на кнопке = исход), расстаться.
// Новые поля людей не заводятся (кроме прежних p.inner.desire и 275.84 p.no27584 по кнопке); всё — в s.feel27587, его
// пишут только месяц, законченное дело и кнопка. Отрисовка ничего не пишет; случайные числа игры не тратятся (h2752).
const B27587={};
for(const k of ['autonomousMonth','finishTask','spark316','pairOdds316','initiativeWhy68','inviteOk27584','meetingWhy53','meetingList255',
 'askPair316','personSections42','distanceMenu27543','transformLife274','show'])
 B27587[k]=typeof window[k]==='function'?window[k]:null;
const C87=cfg27587,T87=T27587;
function t87(){return s?.clock?.ticks??0;}
function h87(k){return typeof h2752==='function'?h2752('27587|'+k):.5;}
function cl87(x,a,b){return Math.max(a,Math.min(b,x));}
function fin87(v){v=Number(v);return Number.isFinite(v)?v:0;}
function r287(x){return Math.round(x*100)/100;}
function r487(x){return Math.round(x*1e4)/1e4;}
function st87(){return s.feel27587??={};}
function rd87(){return s?.feel27587||{};}
function person87(id){return (s?.people||[]).find(p=>p&&p.id===id)||null;}
function partner87(){try{return currentPartner()||null;}catch(e){return null;}}
function pick87(a,key){return a[Math.floor(h87(key)*a.length)%a.length];}
function since87(t){try{if(typeof sinceMonth273==='function')return sinceMonth273(t);}catch(e){}return 'позже';}
function inM87(t){try{if(typeof inMonth273==='function')return inMonth273(t);}catch(e){}return 'позже';}
function freq87(){try{return typeof freq277==='function'?freq277('feel27587'):1;}catch(e){return 1;}}
function pct87(x){return String(Math.round(fin87(x)*100));}
function span87(n){
 n=Math.max(0,Math.round(n));if(n<12)return n+' мес.';
 const y=Math.floor(n/12),m=n%12,w=y%10===1&&y%100!==11?'год':y%10>=2&&y%10<=4&&(y%100<10||y%100>=20)?'года':'лет';
 return (y===1?'':y+' ')+w+(m?' и '+m+' мес.':''); /* 275.89: «уже год», не «уже 1 год» */
}
// Разметка: [м|ж] — герой, <м|ж> — человек N; подстановки {N} {C} {X} {S} {Y} {W} {Z} {D} {M}.
function tx87(str,v={}){
 const N=v.N&&typeof v.N==='object'?v.N:null;
 return String(str??'')
  .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,(m,a,b)=>s?.gender==='f'?b:a)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g,(m,a,b)=>N?.gender==='f'?b:a)
  .replace(/\{([A-Z])\}/g,(m,k)=>{const x=v[k];if(x&&typeof x==='object')return x.name||'';return x??'';});
}
function calm87(key,fn){
 const keep=Math.random;let a=(Math.floor(h87('calm|'+key)*4294967296))>>>0;
 Math.random=function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
 try{return fn();}finally{Math.random=keep;}
}
function rel87(p,d,why){
 if(!p||p.alive===false)return;
 calm87('rel|'+p.id+'|'+t87()+'|'+Object.keys(d).join(','),()=>{
  if(why&&typeof withCause27547==='function')withCause27547(why,rel,null,[p,d]);else rel(p,d);
 });
}
function rec87(title,text,tag='Отношения'){try{return log(title,text,tag,true);}catch(e){console.error(e);}}
function remember87(p,t){try{if(typeof remember==='function')remember(p,t);}catch(e){}}

// ---------- 1. Влечение ----------
function romRole87(p){return p&&(['Партнер','Бывший партнер'].includes(p.role)||p.married===true||partner87()?.id===p.id);}
function want87(p){
 if(!p||p===s||p.id==='player'||p.alive===false||!p.inner)return 0;
 if(!romRole87(p)){
  try{if(typeof kin27==='function'&&kin27(p))return 0;}catch(e){}
  try{if(typeof relative2757==='function'&&relative2757(p))return 0;}catch(e){}
 }
 const a=fin87(p.age),h=fin87(s?.age);
 if(a<14||h<14||(a<18)!==(h<18))return 0;
 try{if(typeof compatible==='function'&&!compatible(p))return 0;}catch(e){}
 return cl87(Number.isFinite(p.inner.desire)?p.inner.desire:50,0,100);
}
window.want87=want87;
if(typeof romance316Texts==='object'&&romance316Texts.factor)Object.assign(romance316Texts.factor,T87.factor);
if(B27587.spark316)spark316=function(p,o={},...r){
 const out=B27587.spark316.call(this,p,o,...r);
 try{
  if(!out||!p||!Number.isFinite(out.p)||typeof romance316Cfg!=='object')return out;
  const W=C87.want,d=r487(cl87((want87(p)-55)/W.spark,W.sparkMin,W.sparkMax));
  if(!d)return out;
  const S=romance316Cfg.spark;
  return {...out,p:r487(cl87(out.p+d,S.min,S.max)),f:[...(out.f||[]),['want87',d]]};
 }catch(e){console.error(e);return out;}
};
if(B27587.pairOdds316)pairOdds316=function(p,...r){
 const out=B27587.pairOdds316.call(this,p,...r);
 try{
  if(!out||out.ini||!p||!Number.isFinite(out.yes)||typeof romance316Cfg!=='object')return out;
  const W=C87.want,d=r487(cl87((want87(p)-55)/W.pair,W.pairMin,W.pairMax));
  if(!d)return out;
  const S=romance316Cfg.pair;
  return {...out,yes:r487(cl87(out.yes+d,S.min,S.max)),f:[...(out.f||[]),['want87',d]]};
 }catch(e){console.error(e);return out;}
};
// Свидание и «встречаться» от человека (не партнёра) — только с влечением.
if(B27587.initiativeWhy68)initiativeWhy68=function(p,kind,...r){
 const w=B27587.initiativeWhy68.call(this,p,kind,...r);
 try{if(!w&&p&&(kind==='date'||kind==='pair')&&partner87()?.id!==p.id&&want87(p)<C87.want.ini)return T87.iniNo;}catch(e){}
 return w;
};
if(B27587.inviteOk27584)inviteOk27584=function(p,...r){
 const ok=B27587.inviteOk27584.call(this,p,...r);
 try{if(ok&&p&&partner87()?.id!==p.id&&want87(p)<C87.want.ini)return false;}catch(e){}
 return ok;
};

// ---------- 2. Ваши чувства ----------
function crush87(p){
 if(!p||(s.age??0)<14)return null;
 const H=st87().h??={},tk=t87();
 let h=H[p.id];
 if(!h)h=H[p.id]={v:0,t0:tk};
 if(h.let!=null){for(const k of ['let','ref','why','w','fr'])delete h[k];h.t0=tk;}
 return h;
}
function crushAdd87(p,dv){
 if(!p||partner87()?.id===p.id||want87(p)<=0&&!romRole87(p))return;
 const h=crush87(p);if(!h)return;
 h.v=Math.min(100,fin87(h.v)+dv);
}
if(B27587.askPair316)askPair316=function(id,...r){
 const out=B27587.askPair316.call(this,id,...r);
 try{if(out!==false&&s&&!s.dead){const p=person87(id);if(p&&partner87()?.id!==p.id)crushAdd87(p,C87.crush.ask);}}catch(e){console.error(e);}
 return out;
};

// ---------- 3. Убывающая отдача ----------
function repN87(pid,key,tk){
 const L=rd87().rep?.[pid];if(!Array.isArray(L))return 0;
 let n=0;for(const [k,t] of L)if(k===key&&tk>=t)n+=Math.pow(.5,(tk-t)/C87.rep.half);
 return n;
}
function repFactor87(pid,key,tk){return Math.max(C87.rep.min,1/(1+C87.rep.k*repN87(pid,key,tk)));}
function kidFree87(cfg){return !!cfg&&!cfg.romantic&&!cfg.intimate&&!cfg.couple&&!(cfg.fee>0)&&Number.isFinite(cfg.minAge);}
function kidLast87(pid){
 const L=rd87().rep?.[pid];if(!Array.isArray(L)||typeof meetingKinds53!=='object')return null;
 let t=null;for(const [k,x] of L)if(/^m:/.test(k)&&kidFree87(meetingKinds53[k.slice(2)])&&(t==null||x>t))t=x;
 return t;
}
function kindByName87(label){
 if(typeof meetingKinds53!=='object'||!label)return null;
 for(const [k,c] of Object.entries(meetingKinds53))if(c&&c.name===label)return k;
 return null;
}
// Законченная встреча: отдача по журналу, потолок месяца, влечение, ваши чувства, отметки пары на расстоянии.
function after87(t,p,key,pre){
 const S=st87(),tk=t87(),I=p.inner,R=C87.rep;
 const f=repFactor87(p.id,key,tk);
 const da=fin87(I.affection)-pre.a,dt=fin87(I.trust)-pre.tr,ds=fin87(I.strain)-pre.st,db=fin87(p.bond)-pre.b;
 if(f<1){
  if(da>0)I.affection=r287(pre.a+da*f);
  if(dt>0)I.trust=r287(pre.tr+dt*f);
  if(ds<0)I.strain=r287(pre.st+ds*f);
  if(db>0)p.bond=Math.round(pre.b+db*f);
 }
 const m=S.mon&&S.mon.t===tk?S.mon:(S.mon={t:tk,g:{}});
 const ga=Math.max(0,fin87(I.affection)-pre.a)+Math.max(0,fin87(I.trust)-pre.tr),used=fin87(m.g[p.id]),room=Math.max(0,R.cap-used);
 if(ga>room&&ga>0){
  const k=room/ga;
  if(I.affection>pre.a)I.affection=r287(pre.a+(I.affection-pre.a)*k);
  if(I.trust>pre.tr)I.trust=r287(pre.tr+(I.trust-pre.tr)*k);
  if(p.bond>pre.b)p.bond=Math.round(pre.b+(p.bond-pre.b)*k);
 }
 m.g[p.id]=r287(used+Math.min(ga,room));
 if(p.bond!==pre.b)p.lastBond=p.bond;
 const L=(S.rep??={})[p.id]??=[];
 L.push([key,tk]);
 while(L.length&&(tk-L[0][1]>R.keep||L.length>R.max))L.shift();
 // Влечение — после свидания.
 const cfg=t.kind==='meeting53'&&typeof meetingKinds53==='object'?meetingKinds53[t.meeting53]:null;
 const isP=partner87()?.id===p.id,G=C87.want.grow;
 if(cfg&&want87(p)>0){
  let dd=0;
  if(cfg.romantic&&t.rom316)dd=t.rom316.ok?G.ok:-G.miss;
  else if(cfg.intimate)dd=G.intimate;
  else if(isP&&(cfg.couple||cfg.romantic))dd=G.couple;
  if(dd)I.desire=cl87(fin87(Number.isFinite(I.desire)?I.desire:50)+dd,0,100);
 }
 // Ваши чувства: романтическое свидание не с партнёром.
 if(cfg&&cfg.romantic&&!isP&&(s.age??0)>=14){
  const h=crush87(p);
  if(h){
   h.v=Math.min(100,fin87(h.v)+C87.crush.date);h.dt=tk;
   if(t.rom316&&!t.rom316.ok)h.miss=tk;
   else if(t.rom316&&t.rom316.ok&&h.ref!=null){for(const k of ['ref','why','w','miss'])delete h[k];}
  }
 }
 // Пара на расстоянии: звонок — связь, встреча — вживую.
 const d=S.d;
 if(d&&d.pid===p.id){if(key==='talk'||key==='call')d.call=tk;else d.seen=tk;}
}
if(B27587.finishTask)finishTask=function(t,...a){
 const kind=t?.kind;
 if(kind!=='meeting53'&&kind!=='visit'&&kind!=='talk')return B27587.finishTask.call(this,t,...a);
 let pre=null,p=null,key=null;
 try{
  const id=kind==='meeting53'?t.person53:t.targetId;
  p=id&&s?person87(id):null;
  const was=t.state;
  if(p&&p.inner&&was!=='completed'&&was!=='cancelled'){
   key=kind==='meeting53'?'m:'+t.meeting53:kind==='talk'&&t.call27543?'call':kind;
   pre={a:fin87(p.inner.affection),tr:fin87(p.inner.trust),st:fin87(p.inner.strain),b:fin87(p.bond)};
  }
 }catch(e){pre=null;}
 const out=B27587.finishTask.call(this,t,...a);
 try{if(pre&&t.state==='completed'&&s&&!s.dead)after87(t,p,key,pre);}catch(e){console.error(e);}
 return out;
};
// Ребёнок: бесплатные встречи с тем же человеком — не чаще раза в 2 мес.
if(B27587.meetingWhy53)meetingWhy53=function(p,kind,...r){
 const why=B27587.meetingWhy53.call(this,p,kind,...r);
 try{
  if(!Array.isArray(why)||!p||!s||(s.age??99)>=18||typeof meetingKinds53!=='object')return why;
  if(!kidFree87(meetingKinds53[kind]))return why;
  const last=kidLast87(p.id);
  if(last!=null&&t87()-last<C87.kid.gap){
   const msg=tx87(T87.rep.kid,{D:since87(last+C87.kid.gap)});
   if(!why.includes(msg))return [...why,msg];
  }
 }catch(e){console.error(e);}
 return why;
};
// Подсказка в списке встреч: та же встреча недавно уже была.
if(B27587.meetingList255)meetingList255=function(id,romantic,...r){
 const p=person87(id);
 if(!p||!s)return B27587.meetingList255.call(this,id,romantic,...r);
 const real=show;
 show=function(title,text,opts,...x){
  show=real;
  try{
   if(Array.isArray(opts))opts=opts.map(o=>{
    const k=kindByName87(o?.label);if(!k||o.disabled)return o;
    return repN87(p.id,'m:'+k,t87())>=C87.rep.hint?{...o,hint:(o.hint?o.hint+' · ':'')+T87.rep.hint}:o;
   });
  }catch(e){console.error(e);}
  return real.call(this,title,text,opts,...x);
 };
 try{return B27587.meetingList255.call(this,id,romantic,...r);}finally{if(show!==real)show=real;}
};
// «Обозначить границу» — не чаще раза в 3 мес.
if(B27587.show)show=function(title,text,opts,...r){
 try{
  if(Array.isArray(opts)&&s&&/^Разговор · /.test(String(title||''))){
   const i=opts.findIndex(o=>o&&o.label==='Обозначить границу'&&typeof o.fn==='function');
   if(i>=0){
    const last=rd87().bd,o=opts[i];
    opts=opts.slice();
    if(Number.isFinite(last)&&t87()-last<C87.bd.gap&&!o.disabled)opts[i]={...o,disabled:true,hint:tx87(T87.bd.hint,{D:since87(last+C87.bd.gap)}),fn:()=>{}};
    else if(!o.disabled){const f=o.fn;opts[i]={...o,fn:(...x)=>{const h0=s.log?.[0];const out=f(...x);try{const e=s.log?.[0];if(s&&!s.dead&&e&&e!==h0&&e.title==='Это решение останется вашим')st87().bd=t87();}catch(e){}return out;}};}
   }
  }
 }catch(e){console.error(e);}
 return B27587.show.call(this,title,text,opts,...r);
};

// ---------- Карточка: «Чувства» ----------
function known87(p){
 if(romRole87(p))return true;
 if(fin87(p.romance18?.dates)>0||rd87().p?.[p.id]?.love!=null)return true;
 return fin87(p.inner?.trust)>=C87.want.known;
}
function feelSection87(p){
 if(!p||p.alive===false||!p.inner||!s||s.dead||typeof section20!=='function')return null;
 if(fin87(p.age)<16||fin87(s.age)<16)return null;
 const w=want87(p),h=rd87().h?.[p.id],K=T87.card;
 const you=h&&h.v>=C87.crush.v?(h.ref!=null&&h.let==null?K.youW.hurt:K.youW.crush):h&&h.let!=null?K.youW.free:'';
 if(!(w>0&&known87(p))&&!you)return null;
 const a=fin87(p.inner.affection),rows=[fact20(K.friend,K.friendW[a<20?0:a<40?1:a<60?2:a<80?3:4])];
 if(w>0&&known87(p))rows.push(fact20(K.want,K.wantW[w<20?0:w<45?1:w<70?2:3]));
 if(you)rows.push(fact20(K.you,you));
 return section20(K.title,rows,K.note);
}
if(B27587.personSections42)personSections42=function(p,...r){
 const sections=B27587.personSections42.call(this,p,...r);
 try{const sec=feelSection87(p);if(sec&&Array.isArray(sections))sections.push(sec);}catch(e){console.error(e);}
 return sections;
};

// ---------- Месяц ----------
function busy87(){
 if((s.pending||[]).some(q=>q&&/27587$/.test(String(q.type||''))))return true;
 return (s.director277?.g?.held||[]).some(h=>/27587$/.test(String(h?.q?.type||'')));
}
function crushMonth87(){
 const H=rd87().h;if(!H)return;
 const tk=t87(),P=partner87(),C=C87.crush;
 for(const id of Object.keys(H)){
  const h=H[id],p=person87(id);
  if(!p||p.alive===false||P&&P.id===id||p.role==='Партнер'){delete H[id];continue;}
  if(h.dt!==tk)h.v=Math.max(0,fin87(h.v)-C.decay);
  if(fin87(h.v)>=C.v&&h.ref==null&&h.let==null){
   const pr=p.rom316?.pair;
   if(pr&&pr.ans==='friends'&&fin87(pr.t)>=fin87(h.t0)){h.ref=pr.t;h.why='friends';}
   else if(h.miss!=null&&tk-h.miss<=2){h.ref=h.miss;h.why='miss';}
   else if(typeof taken27584==='function'&&taken27584(p)){h.ref=tk;h.why='taken';}
  }
  if(h.ref!=null&&h.let==null&&fin87(h.v)>=C.v&&tk>h.ref&&tk-h.ref<=C.moodMonths)s.mood=cl87(fin87(s.mood)-C.mood,0,100);
  if(fin87(h.v)<=0&&(h.ref==null||tk-h.ref>12))delete H[id];
 }
}
function crushWin87(){
 const H=rd87().h;if(!H||(s.age??0)<14)return false;
 const tk=t87(),C=C87.crush;
 for(const id of Object.keys(H).sort()){
  const h=H[id];
  if(h.ref==null||h.w!=null||h.let!=null||fin87(h.v)<C.v*.75||tk-h.ref<C.after)continue;
  if(h.q!=null&&tk-h.q<3)continue;
  if(h87('cr|'+id+'|'+tk)>=C.rate*freq87())continue;
  h.q=tk;s.pending.push({type:'crush27587',id,t:tk,r:h.ref});
  return true;
 }
 return false;
}
function loveCands87(){
 const S=rd87(),tk=t87(),C=C87.love,P=partner87();
 return (s.people||[]).filter(p=>{
  if(!p||p.alive===false||!p.inner||P&&P.id===p.id||p.role==='Бывший партнер')return false;
  if(fin87(p.age)<18||!['Друг','Знакомый','Знакомство'].includes(p.role))return false;
  if(typeof romanceEligible18==='function'&&!romanceEligible18(p))return false;
  if(want87(p)<C.want||fin87(p.inner.affection)<C.aff||fin87(p.bond)<C.bond)return false;
  if(fin87(p.romance18?.dates)>0)return false;
  if(typeof declined27584==='function'&&declined27584(p))return false;
  if(typeof taken27584==='function'&&taken27584(p))return false;
  const was=S.p?.[p.id]?.love;if(was!=null&&tk-was<C.person)return false;
  if(fin87(S.h?.[p.id]?.v)>=C87.crush.v)return false;
  return true;
 });
}
function loveWin87(){
 if((s.age??0)<18)return false;
 const S=rd87(),tk=t87(),C=C87.love;
 if(S.lw!=null&&tk-S.lw<C.year)return false;
 if(S.lq!=null&&tk-S.lq<3)return false;
 if(h87('lv|'+tk)>=C.rate*freq87())return false;
 const L=loveCands87();if(!L.length)return false;
 L.sort((a,b)=>want87(b)-want87(a)||h87('lp|'+a.id+'|'+tk)-h87('lp|'+b.id+'|'+tk));
 st87().lq=tk;s.pending.push({type:'love27587',id:L[0].id,t:tk});
 return true;
}
// Пара на расстоянии.
function far87(P){
 if(!P||P.alive===false||(s.age??0)<18||fin87(P.age)<18||P.cohabit||s.housing?.occupant===P.id)return false;
 try{if(typeof coupleLocal54==='function')return !coupleLocal54(P);}catch(e){}
 return P.country!==s.country;
}
function contact87(P,d){
 let c=-Infinity;
 try{if(typeof contactTick27527==='function')c=contactTick27527(P);}catch(e){}
 if(Number.isFinite(d.call))c=Math.max(c,d.call);
 if(Number.isFinite(d.seen))c=Math.max(c,d.seen);
 return Number.isFinite(c)?c:d.t0;
}
function seen87(P,d){
 let v=Number.isFinite(d.seen)?d.seen:d.t0;
 const pl=P.personalLast27527;
 if(Number.isFinite(pl)&&pl!==d.call&&pl>v)v=pl;
 return v;
}
function distMonth87(busy){
 const P=partner87(),S=rd87();
 if(!far87(P)){if(S.d)delete s.feel27587.d;return false;}
 const tk=t87(),W=st87(),C=C87.dist;
 let d=W.d;
 if(!d||d.pid!==P.id){
  d=W.d={pid:P.id,t0:tk,next:tk+C.fork,f:0};
  if(Number.isFinite(P.personalLast27527)&&tk-P.personalLast27527<C.noMeet)d.seen=P.personalLast27527;
  return false;
 }
 const nc=tk-contact87(P,d),nm=tk-seen87(P,d);
 if(nc>=C.noContact){rel87(P,{strain:C.contact},'apart');P.inner.desire=cl87(fin87(P.inner.desire)-C.desire,0,100);}
 else if(nm>=C.noMeet){rel87(P,{strain:C.meet},'apart');P.inner.desire=cl87(fin87(P.inner.desire)-C.desire,0,100);}
 if(nm>=C.noMeet&&d.rare==null){d.rare=tk;rec87(tx87(T87.dist.rare.title,{N:P}),tx87(T87.dist.rare.text,{N:P}));}
 if(!busy&&tk>=d.next&&!(d.q!=null&&tk-d.q<3)){d.q=tk;s.pending.push({type:'dist27587',id:P.id,t:tk});return true;}
 return false;
}
function month87(){
 if(!s||s.dead||!Array.isArray(s.people))return;
 crushMonth87();
 const busy=busy87();
 let put=distMonth87(busy);
 if(busy||put)return;
 put=crushWin87();
 if(!put)loveWin87();
}
if(B27587.autonomousMonth)autonomousMonth=function(...a){
 const out=B27587.autonomousMonth.apply(this,a);
 try{month87();}catch(e){console.error(e);}
 return out;
};

// ---------- Окна ----------
function wrapQ87(q,opts){
 return opts.map(o=>o&&typeof o.fn==='function'&&!o.disabled?{...o,fn:(...x)=>{if(q&&s.pending[0]===q)s.pending.shift();return o.fn(...x);}}:o);
}
function skip87(){
 s.pending.shift();if(typeof save==='function')save();
 if(s.pending.length)return resolvePending();
 if(!$('#modal').open&&typeof settleChoice==='function'){window.__gateRestore277=1;try{settleChoice();}finally{window.__gateRestore277=0;}return;}
 if(typeof render==='function')render();
}
function dateWhy87(P){
 try{
  if(typeof friends316==='function'&&friends316(P)&&typeof why316==='function')return why316(P,'pair')||'';
  const w=typeof meetingWhy53==='function'?meetingWhy53(P,'dateWalk'):[];
  return Array.isArray(w)&&w.length?w.join('; '):'';
 }catch(e){return '';}
}
function spark87(P){try{return pct87(spark316(P,{}).p);}catch(e){return '';}}
function loveMenu87(q,P){
 const L=T87.love,tk=t87(),S=st87(),key=P.id+'|'+q.t;
 S.lw=tk;((S.p??={})[P.id]??={}).love=tk;
 const lines=[tx87(pick87(L.open,'lo|'+key),{N:P})];
 if(partner87())lines.push(tx87(L.partner,{N:P}));
 const why=dateWhy87(P);
 const opts=[
  {label:L.btn.date,hint:why||tx87(L.hint.date,{S:spark87(P)}),disabled:!!why,fn:()=>{if(typeof meetingsMenu53==='function')meetingsMenu53(P.id);}},
  {label:L.btn.friends,hint:tx87(L.hint.friends,{N:P}),fn:()=>{
   if(P.inner)P.inner.desire=cl87(fin87(P.inner.desire)-C87.love.cut,0,100);
   rel87(P,{trust:2,strain:2});
   try{if(typeof decline27584==='function'){decline27584(P);P.no27584.until=Math.max(P.no27584.until,tk+C87.love.friends);}}catch(e){}
   remember87(P,L.mem);
   rec87(tx87(L.rec.title,{N:P}),tx87(pick87(L.rec.text,'lr|'+key),{N:P}));
   if(typeof save==='function')save();
  }},
  {label:L.btn.ignore,hint:L.hint.ignore,fn:()=>{if(P.inner)P.inner.desire=cl87(fin87(P.inner.desire)-C87.love.ignore,0,100);if(typeof save==='function')save();}}
 ];
 return show(tx87(L.title,{N:P}),lines.join('\n'),wrapQ87(q,opts));
}
function crushMenu87(q,P,h){
 const K=T87.crush,tk=t87(),key=P.id+'|'+q.t;
 h.w=tk;
 const taken=typeof taken27584==='function'&&taken27584(P);
 const why=taken?tx87(K.hint.taken,{N:P}):dateWhy87(P);
 const opts=[
  {label:K.btn.let,hint:K.hint.let,fn:()=>{
   h.let=t87();h.v=0;s.mood=cl87(fin87(s.mood)+2,0,100);
   rec87(tx87(K.rec.let.title,{N:P}),tx87(pick87(K.rec.let.text,'cl|'+key),{N:P}));
   if(typeof save==='function')save();
  }},
  {label:K.btn.friend,hint:K.hint.friend,fn:()=>{
   h.fr=t87();h.v=Math.max(0,fin87(h.v)-C87.crush.friendCut);
   rec87(tx87(K.rec.friend.title,{N:P}),tx87(pick87(K.rec.friend.text,'cf|'+key),{N:P}));
   if(typeof save==='function')save();
  }},
  {label:K.btn.again,hint:why||tx87(K.hint.again,{S:spark87(P)}),disabled:!!why,fn:()=>{if(typeof meetingsMenu53==='function')meetingsMenu53(P.id);}}
 ];
 return show(tx87(K.title,{N:P}),tx87(K.open[h.why]||K.open.miss,{N:P}),wrapQ87(q,opts));
}
function city87(P){try{return typeof personCity62==='function'&&personCity62(P)||P.city18||'';}catch(e){return P.city18||'';}}
function distMenu87(q,P,d){
 const D=T87.dist,tk=t87(),C=C87.dist,I=P.inner||{};
 const where=[city87(P),P.country!==s.country&&countries?.[P.country]?.name].filter(Boolean).join(', ');
 const lines=[tx87(D.open,{N:P,C:where,X:span87(tk-d.t0)})];
 const mood=fin87(I.strain)>=55?'hard':fin87(I.strain)>=30?'tired':'calm';
 lines.push(tx87(D.line[mood],{N:P}));
 const res=typeof persuade27586==='function'?persuade27586(P,'apart87',{key:String(d.f)}):null;
 const y=res?Math.round(res.yes*100):50,w=res?Math.max(0,Math.round(res.comp*100)):0;
 const opts=[];
 if(P.country===s.country)opts.push({label:D.btn.move,hint:D.hint.move,fn:()=>{d.next=tk+C.again;if(typeof householdMenu54==='function')householdMenu54();}});
 else{
  let why='';try{why=typeof followWhy61==='function'?followWhy61(P,familyDestination61()):'';}catch(e){}
  opts.push({label:tx87(D.btn.invite,{N:P}),hint:why||D.hint.invite,disabled:!!why,fn:()=>{d.next=tk+C.again;if(typeof familyMoveMenu61==='function')familyMoveMenu61(P.id);}});
 }
 opts.push({label:D.btn.stay,hint:tx87(D.hint.stay,{N:P,Y:String(y),W:String(w),Z:String(Math.max(0,100-y-w))}),fn:()=>{
  const out=res?res.out:'yes';
  if(res&&typeof commitPersuade27586==='function')commitPersuade27586(P,res,'apart');
  if(out==='yes'){d.next=tk+C.fork;d.f=fin87(d.f)+1;rec87(tx87(D.rec.yes.title,{N:P}),tx87(D.rec.yes.text,{N:P}));}
  else if(out==='comp'){d.next=tk+C.comp;d.f=fin87(d.f)+1;rec87(tx87(D.rec.comp.title,{N:P}),tx87(D.rec.comp.text,{N:P}));}
  else{d.next=tk+C.again;rel87(P,{strain:C.noStrain},'apart');rec87(tx87(D.rec.no.title,{N:P}),tx87(D.rec.no.text,{N:P}));}
  if(typeof save==='function')save();
 }});
 opts.push({label:D.btn.split,hint:D.hint.split,fn:()=>{d.next=tk+C.again;if(typeof breakup==='function')breakup(P.id);}});
 return show(tx87(d.f>0?D.titleAgain:D.title,{N:P}),lines.join('\n'),wrapQ87(q,opts));
}
// Окно берёт человека в момент показа: отложенное шлюзом могло устареть.
function openWin27587(q){
 if(!s||s.dead)return skip87();
 const P=person87(q.id);
 try{
  if(P&&P.alive!==false){
   if(q.type==='love27587'){
    const S=rd87();
    const ok=partner87()?.id!==P.id&&want87(P)>=C87.love.want-10&&!(typeof declined27584==='function'&&declined27584(P))&&!(S.lw!=null&&t87()-S.lw<C87.love.year&&S.lw!==q.t);
    if(ok)return loveMenu87(q,P);
   }
   if(q.type==='crush27587'){
    const h=rd87().h?.[P.id];
    if(h&&h.ref===q.r&&h.let==null&&h.w==null&&partner87()?.id!==P.id)return crushMenu87(q,P,h);
   }
   if(q.type==='dist27587'){
    const d=rd87().d;
    if(d&&d.pid===P.id&&partner87()?.id===P.id&&far87(P))return distMenu87(q,P,d);
   }
  }
 }catch(e){console.error(e);}
 return skip87();
}
window.openWin27587=openWin27587;

// «Общение · Имя» у партнёра на расстоянии — сколько уже врозь и когда решать.
if(B27587.distanceMenu27543)distanceMenu27543=function(id,...r){
 const d=rd87().d,P=person87(id);
 if(!d||!P||d.pid!==id)return B27587.distanceMenu27543.call(this,id,...r);
 const real=show;
 show=function(title,text,opts,...x){
  show=real;
  try{text=String(text||'')+'\n'+tx87(T87.dist.menu,{N:P,X:span87(t87()-d.t0),M:inM87(Math.max(t87(),d.next))});}catch(e){}
  return real.call(this,title,text,opts,...x);
 };
 try{return B27587.distanceMenu27543.call(this,id,...r);}finally{if(show!==real)show=real;}
};
// Уговор «ещё год на расстоянии» — через «Уговорить» 275.86.
if(typeof cfg27586==='object'&&cfg27586.persuade){
 const P=cfg27586.persuade,D=C87.dist.persuade;
 P.imp.apart87??=D.imp;P.comp.apart87??=D.comp;P.shift.apart87??=D.shift;
}
// Продолжение 274: чувства и журнал прежнего героя новому не переходят.
if(B27587.transformLife274)transformLife274=function(F,O,...rest){
 const out=B27587.transformLife274.call(this,F,O,...rest);
 try{if(F&&F!==O&&F.feel27587)delete F.feel27587;}catch(e){console.error(e);}
 return out;
};
