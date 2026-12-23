/* 436: «Общий помощник шанса и правило повтора».
   chance436(ключ, вероятность) — «число на кнопке = исход»: {p, n, pct, about, ok, say(слово)}; ok = h2752(ключ) < p,
   тот же бросок, что прежние сборки писали руками (h2752 по ключу попытки), случайные числа игры не тратятся.
   chanceOpt436(подпись, ключ, вероятность, fn(ok,r), о) — вариант окна с подсказкой «согласится — N%» и noTry351.
   pct436(p) — «45%», n436(p) — 45 (p приводится к 0…1, нечисло — 0).
   since436(тик) — «с марта 2040» (sinceMonth273), retry436 — «когда снова можно» по ключу тема|человек в s.retry436:
   at/why/hint — только читают (отрисовка не пишет), set/after/clear — пишут (только по нажатию или в ходе месяца),
   прошедшие сроки снимаются при записи и после хода месяца. Без верхних let/var. */
function n436(p){return Math.round(Math.max(0,Math.min(1,Number(p)||0))*100);}
function pct436(p,o){const x=Math.max(0,Math.min(1,Number(p)||0));if(o&&o.fine&&x>0&&x<.0095)return T436.small;return fill436(T436.pct,{N:n436(x)});}
function fill436(t,v){return String(t).replace(/\{([A-Z])\}/g,(m,k)=>v[k]!=null?String(v[k]):m);}
function roll436(key){return typeof h2752==='function'?h2752(key):.5;}
function chance436(key,p,o){
 const x=Math.max(0,Math.min(1,Number(p)||0)),n=n436(x),pct=pct436(x,o);
 const r={key:String(key),p:x,n,pct,about:fill436(T436.about,{N:n}),ok:roll436(key)<x};
 r.say=w=>fill436(T436.hint,{W:w||T436.yes,P:pct});
 return r;
}
function chanceOpt436(label,key,p,fn,o){
 o=o||{};const r=chance436(key,p,o);
 const opt={label,hint:o.hint!=null?o.hint:r.say(o.word),noTry351:true,fn:()=>fn(r.ok,r)};
 if(o.why){opt.disabled=true;opt.why=o.why;opt.hint=o.why;}
 return opt;
}
function now436(){return s&&s.clock&&Number.isFinite(s.clock.ticks)?s.clock.ticks:0;}
function since436(t){try{if(typeof sinceMonth273==='function')return sinceMonth273(t);}catch(e){}return fill436(T436.fallback,{N:Math.max(1,t-now436())});}
const retry436={
 key(topic,id){return String(topic)+(id!=null&&id!==''?'|'+id:'');},
 at(topic,id){const z=s&&s.retry436,t=z?z[this.key(topic,id)]:null;return Number.isFinite(t)&&t>now436()?t:0;},
 left(topic,id){const t=this.at(topic,id);return t?t-now436():0;},
 why(topic,id,tpl){const t=this.at(topic,id);return t?fill436(tpl||T436.since,{D:since436(t)}):'';},
 hint(topic,id){return this.why(topic,id,T436.sinceHint);},
 set(topic,id,until){if(!s)return;const z=s.retry436||(s.retry436={});this.sweep();if(Number.isFinite(until)&&until>now436())z[this.key(topic,id)]=until;else delete z[this.key(topic,id)];},
 after(topic,id,months){this.set(topic,id,now436()+Math.max(0,Math.round(Number(months)||0)));},
 clear(topic,id){if(s&&s.retry436)delete s.retry436[this.key(topic,id)];},
 sweep(){const z=s&&s.retry436;if(!z)return;const t=now436();for(const k of Object.keys(z))if(!(z[k]>t))delete z[k];}
};
if(typeof advanceMonth==='function'){const base436={advanceMonth};advanceMonth=function(){const r=base436.advanceMonth.apply(this,arguments);try{if(s&&s.retry436)retry436.sweep();}catch(e){}return r;};}
