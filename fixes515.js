/* 515 «Частые окна: 8–12 вариантов» (тексты — fixes515-data.js; копия — docs/plans/texts/variants-515.md). Окна частых событий
   каталога (245 со словами 273.9 и 275.22, свои события 451, 500, 525, 526) приходили из жизни в жизнь с одной и той же рамкой
   текста. Обёртка show(): если в тексте окна стоит прежняя рамка события (её берём из таблицы самого события, а не копией),
   она заменяется одной из 9 (прежняя + 8 новых) с теми же значениями меток и тем же «по полу». Подписи кнопок, заголовок,
   порядок вариантов и choose(i) не меняются (по ним ловят решения 382 и тесты), числа — тоже. Выбор рамки — чистое чтение:
   h2752 по событию + номер этого случая события в s.catalog245.events, так что два случая подряд — разные рамки, а то же окно,
   открытое снова, — та же. Отрисовка s не пишет, случайные числа игры не тратятся.
   Под navigator.webdriver — только с window.__fix515On (без флага окна побайтово как без файлов). */
const B515={show:show};
const Z515={rx:{}};
function on515(){try{return !(typeof navigator!=='undefined'&&navigator.webdriver)||!!window.__fix515On;}catch(e){return false;}}
// Прежняя рамка события — из таблицы самого события (если сборки нет или ключ пропал — null, окно не трогаем).
const SRC515={
 E0031:()=>win2739T.cat.E0031.t,E0033:()=>win2739T.cat.E0033.t,E0036:()=>win2739T.cat.E0036.t,E0037:()=>win2739T.cat.E0037.t,
 E0038:()=>win2739T.cat.E0038.t,E0039:()=>win2739T.cat.E0039.t,E0040:()=>win2739T.cat.E0040.t,E0091:()=>win2739T.cat.E0091.t,
 E0092:()=>win2739T.cat.E0092.t,E0096:()=>extra27522.E0096.t,
 E0108:()=>T451.ev.E0108.text,E0109:()=>T451.ev.E0109.text,E0112:()=>T451.ev.E0112.text,
 E0120:()=>T500.ev.E0120.text,E0126:()=>T500.ev.E0126.text,E0131:()=>T500.ev.E0131.text,
 E0135:()=>T525.ev.E0135.text,E0140:()=>T525.ev.E0140.text,
 E0146:()=>T526.ev.E0146.text,E0151:()=>T526.ev.E0151.text,E0152:()=>T526.ev.E0152.text
};
const TOK515=/\{([A-Za-z]+)\}|\{([^{}|]*)\|([^{}]*)\}|\[([^\[\]|]*)\|([^\[\]]*)\]|<([^<>|]*)\|([^<>]*)>/g;
function esc515(t){return String(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
// Рамка → регулярка: метка — строка без перевода строки (повтор — та же группа), «по полу» — обе формы (запоминаем вид скобок).
function rx515(tpl){
 const out=[],groups=[],seen={};let last=0,m,g=0;TOK515.lastIndex=0;
 const toks=[];while((m=TOK515.exec(tpl)))toks.push({i:m.index,e:TOK515.lastIndex,m:m.slice()});
 toks.forEach((k,j)=>{
  out.push(esc515(tpl.slice(last,k.i)));last=k.e;
  const x=k.m,end=j===toks.length-1&&k.e===tpl.length;
  if(x[1]){
   if(seen[x[1]]){out.push('\\'+seen[x[1]]);return;}
   g++;seen[x[1]]=g;groups.push({n:x[1]});out.push(end?'([^\\n]+)':'([^\\n]+?)');
  }else{
   const t=x[2]!=null||x[3]!=null?'{':x[4]!=null||x[5]!=null?'[':'<';
   const a=x[2]??x[4]??x[6]??'',b=x[3]??x[5]??x[7]??'';
   g++;groups.push({t,a,b});out.push('('+esc515(a)+'|'+esc515(b)+')');
  }
 });
 out.push(esc515(tpl.slice(last)));
 return {re:new RegExp(out.join('')),groups};
}
function fill515(tpl,vals,sex){
 return tpl.replace(TOK515,(all,n,a1,b1,a2,b2,a3,b3)=>{
  if(n)return vals[n]!=null?vals[n]:all;
  const t=a1!=null||b1!=null?'{':a2!=null||b2!=null?'[':'<';
  const a=a1??a2??a3??'',b=b1??b2??b3??'';
  return sex[t]?b:a;
 });
}
function frame515(id){
 try{const t=SRC515[id]&&SRC515[id]();return typeof t==='string'&&t?t:null;}catch(e){return null;}
}
// Номер варианта: зерно жизни + сколько раз это событие уже случалось (последний случай — текущий).
function pick515(id,n){
 let k=0;try{for(const q of s.catalog245?.events||[])if(q&&q.event===id)k++;}catch(e){}
 return (Math.floor(h2752('515|'+id)*n)+k)%n;
}
function swap515(text){
 for(const id of Object.keys(SRC515)){
  const vars=T515[id];if(!vars||!vars.length)continue;
  const tpl=frame515(id);if(!tpl)continue;
  let R=Z515.rx[id];if(!R||R.tpl!==tpl){R=rx515(tpl);R.tpl=tpl;Z515.rx[id]=R;}
  const m=R.re.exec(text);if(!m)continue;
  const vals={},sex={};
  R.groups.forEach((gr,i)=>{const v=m[i+1];if(gr.n)vals[gr.n]=v;else if(!(gr.t in sex))sex[gr.t]=gr.a!==gr.b&&v===gr.b;});
  const list=[tpl,...vars],i=pick515(id,list.length);
  if(i===0)return text;
  return text.slice(0,m.index)+fill515(list[i],vals,sex)+text.slice(m.index+m[0].length);
 }
 return text;
}
show=function(title,text,...rest){
 if(typeof text==='string'&&text&&on515()&&typeof s!=='undefined'&&s)try{text=swap515(text);}catch(e){console.error(e);}
 return B515.show.call(this,title,text,...rest);
};
