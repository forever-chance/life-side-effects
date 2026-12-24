'use strict';
// 453.1: в списке «Место рождения» на экране новой жизни страны сгруппированы по частям света (группы <optgroup>),
// внутри группы — по алфавиту. Часть света — countryRegistry356.meta[cc].region. Только экран: s не пишется,
// значения вариантов прежние, «Случайная страна» — первой.
const regions4531={order:['eu','asia','africa','na','sa','oceania'],name:{eu:'Европа',asia:'Азия',africa:'Африка',na:'Северная Америка',sa:'Южная Америка',oceania:'Австралия и Океания'},other:'Другие'};
function group4531(){
  const sel=document.getElementById('country');if(!sel||sel.dataset.g4531)return;
  const R=typeof countryRegistry356==='object'?countryRegistry356:null;if(!R)return;
  const val=sel.value,opts=[...sel.querySelectorAll('option')],rnd=opts.filter(o=>o.value==='random'),rest=opts.filter(o=>o.value!=='random');
  const by={};rest.forEach(o=>{const m=R.meta&&R.meta[o.value],g=m&&regions4531.name[m.region]?m.region:'other';(by[g]=by[g]||[]).push(o);});
  const frag=document.createDocumentFragment();rnd.forEach(o=>frag.appendChild(o));
  regions4531.order.concat(['other']).forEach(g=>{const L=by[g];if(!L||!L.length)return;
    const og=document.createElement('optgroup');og.label=regions4531.name[g]||regions4531.other;
    L.sort((a,b)=>a.textContent.localeCompare(b.textContent,'ru')).forEach(o=>og.appendChild(o));frag.appendChild(og);});
  sel.innerHTML='';sel.appendChild(frag);sel.value=val;sel.dataset.g4531='1';
}
{const B4531={intro};intro=function(){const r=B4531.intro.apply(this,arguments);try{group4531()}catch(e){console.warn('453.1',e)}return r;};}
