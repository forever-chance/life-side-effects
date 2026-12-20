/* 393.9: шкалы персонажа — сегменты из прототипа: кривые «квадратики» разной высоты, хвост осыпается. Форма — по названию шкалы и номеру сегмента (не меняется от перерисовки), число сегментов — по проценту. Только вид, в сохранение ничего, Math.random не тратится. */
(function(){
  var SLOTS=14;
  function h(str){ var x=2166136261; for(var i=0;i<str.length;i++){ x^=str.charCodeAt(i); x=Math.imul(x,16777619); } x^=x>>>16; x=Math.imul(x,0x85ebca6b); x^=x>>>13; x=Math.imul(x,0xc2b2ae35); x^=x>>>16; return (x>>>0)/4294967296; }
  function seg(label,n){
    var f=Math.round(n*SLOTS/100), out='';
    for(var i=0;i<SLOTS;i++){
      if(i<f){
        var hh=7+Math.floor(h(label+'|h|'+i)*4), r=((h(label+'|r|'+i)*7)-3.5).toFixed(1);
        out+='<i style="--h:'+hh+'px;--r:'+r+'deg"></i>';
        if(i===f-1 && n<100){
          for(var k=0;k<3;k++){ var w=3+Math.floor(h(label+'|w|'+k)*3), op=(0.4+h(label+'|o|'+k)*0.5).toFixed(2); out+='<i class="cr" style="--w:'+w+'px;--op:'+op+'"></i>'; }
        }
      } else out+='<i class="o"></i>';
    }
    if(f===0 && n>0){ out='<i class="cr" style="--w:4px;--op:.8"></i>'+out; }
    return out;
  }
  function tidy(){
    document.querySelectorAll('.profile-meters188>div').forEach(function(d){
      var m=d.querySelector('.profile-meter188');
      if(!m) return;
      var n=+m.getAttribute('aria-valuenow')||0, label=m.getAttribute('aria-label')||'';
      if(m.getAttribute('data-sg3939')===String(n)) return;
      m.setAttribute('data-sg3939',String(n));
      m.classList.add('sg3939');
      m.innerHTML='<span class="sg" aria-hidden="true">'+seg(label,n)+'</span><em class="n3939" aria-hidden="true">'+n+'</em>';
    });
  }
  var base=window.render;
  window.render=function(){ var r=base.apply(this,arguments); try{ if(document.documentElement.classList.contains('oil393')) tidy(); }catch(e){} return r; };
  try{ if(document.documentElement.classList.contains('oil393')) tidy(); }catch(e){}
})();
