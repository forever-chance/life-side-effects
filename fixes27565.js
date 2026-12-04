'use strict';
/* 275.65 «Противоречивые черты» (жалоба владелицы: у героини одновременно «Рассудительная — реже тянет к сигаретам» и
   «Импульсивная — легче сорваться»). Данные — fixes27565-data.js; проект — CLAUDE.md, абзац «Противоречивые черты с 275.65».
   1. Выдача новым людям: opposedMore27565 (27 пар сверх прежних 13 из характеров 43 и 2 из 277.2) — обёртка
      compatibleTraits43. Отбор черт (characterData43) считает по хешу зерна, случайных чисел не тратит, поэтому запрет
      только сдвигает выбор на следующую черту — число бросков игры то же. Хранимые черты людей и героя не трогаются.
   2. Экран: пара, которая уже есть (старое сохранение, 277.2-пары), — одно сочетание «Рассудительная, но импульсивная» и
      одна фраза про итог: в блоке героя («Характер и предпочтения»), в чипах и в строке «Характер» карточки человека.
      Только показ: отрисовка ничего не пишет, числа trait2772 не менялись (две черты и так складываются к нейтральному).
   3. Выбор черт при старте: несочетаемая вторая — серая с причиной «Не сочетается с «…»». */
const traitsBase27565={compatibleTraits43,characterHTML43,personSections42,heroRows27542,intro};

// ---------- 1. Выдача и выбор ----------
function conflictList27565(){return [...opposedTraits43,...opposedNew2772,...opposedMore27565];}
// Первая из уже выбранных черт, с которой id не сочетается (для причины на экране выбора).
function conflictWith27565(ids,id){
 for(const o of ids)if(o!==id&&conflictList27565().some(([x,y])=>x===id&&y===o||x===o&&y===id))return o;
 return null;
}
compatibleTraits43=function(ids,id){
 return traitsBase27565.compatibleTraits43(ids,id)&&!opposedMore27565.some(pair=>pair.includes(id)&&pair.some(o=>o!==id&&ids.includes(o)));
};

// ---------- 2. Сочетание на экране ----------
const mixMap27565=new Map(mixPairs27565.map(r=>[[r.a,r.b].sort().join('|'),r]));
function mixOf27565(x,y){return mixMap27565.get([x,y].sort().join('|'))||null;}
function lc27565(t){return String(t||'').toLocaleLowerCase('ru');}
// Название черты по полу (так же, как characterLabels43 и выбор при старте), без учёта «открыто / нет».
function labelOf27565(id,gender){
 const g=gender==='f'?'f':'m';
 try{return characterLabels43({gender:g,traitsOpen2772:1,character43:{ids:[id]}})[0]||characterCatalog43.find(r=>r.id===id)?.name||'';}
 catch(e){return characterCatalog43.find(r=>r.id===id)?.name||'';}
}
function mixLabel27565(row,gender){
 return labelOf27565(row.a,gender)+mixLines27565.but+(row.tail?row.tail:lc27565(labelOf27565(row.b,gender)));
}
// Черты человека по порядку: одиночные и сочетания (пара — на месте первой из двух). Показываются только открытые черты.
function units27565(p){
 if(!p||!characterCatalog43)return [];
 const all=p.character43?.ids;if(!Array.isArray(all))return [];
 const ids=p===s?all:(typeof traitsOpen2772==='function'?traitsOpen2772(p):all);
 const used=new Set(),out=[];
 for(const id of ids){
  if(used.has(id))continue;
  used.add(id);
  let mate=null,row=null;
  for(const o of ids){if(o===id||used.has(o))continue;const r=mixOf27565(id,o);if(r){mate=o;row=r;break;}}
  if(mate){used.add(mate);out.push({ids:[id,mate],row,idx:all.indexOf(id),idx2:all.indexOf(mate)});}
  else out.push({ids:[id],idx:all.indexOf(id)});
 }
 return out;
}
function gOf27565(p){return p&&p.gender==='f'?'f':'m';}
function mixText27565(row){return String(row.text||'');}

// Блок героя (275.42, строки dt/dd): строки пары — одна с подписью-сочетанием; по возрасту — как у одиночных (275.44).
heroRows27542=function(...args){
 const rows=traitsBase27565.heroRows27542.apply(this,args);
 try{
  if(!Array.isArray(rows)||!s?.character43?.ids)return rows;
  const units=units27565(s).filter(u=>u.ids.length===2);
  if(!units.length)return rows;
  const on=typeof traitsOn2772==='function'?traitsOn2772():true,age=+s.age||0,n=s.character43.ids.length;
  const drop=new Set(),put={};
  for(const u of units){
   const young=on&&age<16&&typeof adultTrait27544!=='undefined'&&(adultTrait27544.has(u.ids[0])||adultTrait27544.has(u.ids[1]));
   const text=!on?traitLines2772.offCard:young?adultTraitText27544:mixText27565(u.row);
   const at=Math.min(u.idx,u.idx2),other=Math.max(u.idx,u.idx2);
   put[at]=[esc(mixLabel27565(u.row,gOf27565(s))),esc(text)];drop.add(other);
  }
  const out=[];
  rows.forEach((r,i)=>{if(i<n){if(drop.has(i))return;out.push(put[i]||r);}else out.push(r);});
  return out;
 }catch(e){console.error(e);}
 return rows;
};

// Чипы под портретом (характерные «ярлычки»): два чипа пары — один.
characterHTML43=function(p,...a){
 let html=traitsBase27565.characterHTML43.call(this,p,...a);
 try{
  const units=units27565(p).filter(u=>u.ids.length===2);
  if(!units.length)return html;
  const on=typeof traitsOn2772==='function'?traitsOn2772():true,g=gOf27565(p);
  for(const u of units){
   const s1='<span>'+esc(labelOf27565(u.ids[0],g))+'</span>',s2='<span>'+esc(labelOf27565(u.ids[1],g))+'</span>';
   if(!html.includes(s1)||!html.includes(s2))continue;
   const title=on?' title="'+esc(mixText27565(u.row))+'"':'';
   html=html.replace(s1,'<span class="trait-mix27565"'+title+'>'+esc(mixLabel27565(u.row,g))+'</span>').replace(s2,'');
  }
 }catch(e){console.error(e);}
 return html;
};

// Карточка человека: строка «Характер» — сочетание вместо двух слов; фраза про итог — рядом с репликой.
personSections42=function(p,...a){
 const sections=traitsBase27565.personSections42.call(this,p,...a);
 try{
  if(!Array.isArray(sections)||!p||p===s)return sections;
  const units=units27565(p),pairs=units.filter(u=>u.ids.length===2);
  if(!pairs.length)return sections;
  const g=gOf27565(p),on=typeof traitsOn2772==='function'?traitsOn2772():true;
  const label=u=>u.ids.length===2?mixLabel27565(u.row,g):labelOf27565(u.ids[0],g);
  let at=null;
  for(const sec of sections)for(const row of sec.rows||[])if(row.label==='Характер'){row.value=units.map(label).join(' · ');at=at||{sec,row};}
  if(on){
   // 275.67: «Сочетание черт» — сразу под строкой «Характер» (раньше — в «Характерной реплике», далеко от неё).
   const mix=fact20(mixLines27565.row,pairs.map(u=>mixText27565(u.row)).join(' '));
   if(at&&Array.isArray(at.sec.rows))at.sec.rows.splice(at.sec.rows.indexOf(at.row)+1,0,mix);
   else{const sec=sections.find(x=>x&&x.title==='Характерная реплика');if(sec&&Array.isArray(sec.rows))sec.rows.push(mix);}
  }
 }catch(e){console.error(e);}
 return sections;
};

// ---------- 3. Выбор черт при старте ----------
// Серая вторая: подпись и подсказка «Не сочетается с «…»». Максимум трёх (P.max) остаётся без причины — как было.
function pickReasons27565(){
 try{
  const box=document.querySelector('.traits-pick2772');if(!box)return;
  const checked=[...box.querySelectorAll('input:checked')].map(x=>x.value);
  const nameOf=id=>box.querySelector('input[value="'+id+'"]')?.closest('label')?.querySelector('.tp-name27544')?.textContent
   ||characterCatalog43.find(r=>r.id===id)?.name||'';
  for(const inp of box.querySelectorAll('input[type=checkbox]')){
   const lab=inp.closest('label');if(!lab)continue;
   let why=lab.querySelector('.tp-why27565');
   const other=!inp.checked&&inp.disabled?conflictWith27565(checked,inp.value):null;
   lab.classList.toggle('tp-off27565',!!other);
   if(other){
    const text=mixLines27565.why.replace('{X}',nameOf(other));
    if(!why){why=document.createElement('span');why.className='tp-why27565';lab.append(why);}
    why.textContent=text;lab.title=text;
   }else{
    if(why)why.remove();
    if(lab.title&&lab.title.startsWith('Не сочетается'))lab.removeAttribute('title');
   }
  }
 }catch(e){console.error(e);}
}
function pickerReasons27565(){
 try{
  const box=document.querySelector('.traits-pick2772');if(!box)return;
  if(!box.dataset.p27565){
   box.dataset.p27565='1';
   // После обработчиков 275.44 и выбора (они ставят disabled и имена) — на следующем такте.
   box.addEventListener('change',()=>setTimeout(pickReasons27565,0));
   document.getElementById('gender')?.addEventListener('change',()=>setTimeout(pickReasons27565,0));
  }
  pickReasons27565();
 }catch(e){console.error(e);}
}
intro=function(...args){
 const out=traitsBase27565.intro.apply(this,args);
 pickerReasons27565();
 return out;
};
pickerReasons27565();

(function style27565(){
 if(typeof document==='undefined'||document.getElementById('fixes27565-style'))return;
 const st=document.createElement('style');st.id='fixes27565-style';
 st.textContent='.traits-pick2772 .tp-grid2772 label.tp-off27565{flex-wrap:wrap;opacity:.6}.tp-why27565{flex-basis:100%;margin-left:22px;font-size:12px;line-height:1.3;opacity:.85}';
 (document.head||document.documentElement).appendChild(st);
})();
