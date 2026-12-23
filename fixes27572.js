'use strict';
/* 275.72: «Свои рисунки». Жалоба 05.12: у героя 0 лет (Польша) на портрете — младенец чужой рисовки (it-230-2-1, «0–2»), с клочками.
   Причина — подмены 'o' таблиц 275.38, 275.40 и 275.49/275.54: на детской стадии человеку показывали картинку ЧУЖОГО портрета
   «с той же внешностью» (донор). Доноры почти всегда из серий 226–237 (pl-230-2-5, pl-230-1-4, ma-103-01, tr-131-01, it-230-…),
   то есть ребёнок серии 162–164 или 1–5 вдруг получал младенца другой рисовки. Решение владелицы: у человека — его собственные
   рисунки. Подмен донором больше нет ни на какой стадии:
     • строка таблицы 'o' на стадии → то, что показывается этому портрету на стадии младше (по тем же таблицам: своя младшая
       стадия, если своя картинка нарисована старше); на «0–2» младше нет — своя «0–2», как нарисована;
     • строки «своя младшая стадия» ('baby'/'toddler'/'child') 275.38/275.40/275.49 и правило 275.20 — как были;
     • файл со срезанной макушкой (portraitTopCut27549) ребёнку не показывается — тогда тоже стадия младше.
   Взрослые стадии, стадия (portraitStage34), подписи, назначение портретов и сами записи людей не меняются; случайные числа не
   тратятся. У существующих людей, которым показывалась чужая картинка, теперь — своя (сохранение не трогается: подмена
   считалась при показе).
   Файлы: архив владелицы (05.12) отличается от наших в 52 детских файлах серий 162–164 (и mixed-231-1-5 «0–2») — это прежние
   файлы до «очистки обрезков» 275.20 (байт в байт). Их края вычищены тем же tools/portrait_scrap27520.py --fix (прозрачным
   становится только кусок соседней ячейки под фигурой, за пустыми строками; пиксельные квадратики-декор — часть фигуры, не
   трогаются) — результат байт в байт совпал с нынешними файлами, поэтому адреса и кэш картинок прежние. Исходники архива —
   docs/plans/portraits/archive-0512.
   Ещё 10 файлов — у нижнего края тонкая полоска (2–10 строк) с верхом головы соседа по листу, отделённая от фигуры пустыми
   строками: tools/portrait_edge27572.py --fix делает прозрачной только её (без потерь, остальные пиксели те же; полоска с
   плотным квадратиком-декором не трогается, верх и бока — тоже). Оригиналы — docs/plans/portraits/edge-0512; адрес картинки
   этих портретов — с новой версией (imageVersion '275.72'), чтобы браузер взял новый файл. */
const portraitEdge27572=['portrait-au-163-03','portrait-eg-164-03','portrait-eg-164-06','portrait-id-226-1-1','portrait-in-164-07','portrait-in-164-08','portrait-no-164-09','portrait-th-235-1-1','portrait-tr-163-04'];
/* 395.16: портрет, который владелица потом перерисовала (imageVersion 392, 3958…39516 — ставят fixes392/fixes395xx раньше этого файла), держит свою версию: иначе адрес новой картинки оставался ?v=275.72 (in-164-08 с 395.8, au-163-03) */
for(const a of portraitCatalog33)if(portraitEdge27572.includes(a.id)&&!/^39/.test(String(a.imageVersion||'')))a.imageVersion='275.72';
/*
   Подключается сразу после fixes27550.js (обёртка twins287 — снаружи, как раньше). */
const portraitKidOrder27572=['baby','toddler','child','teen'];
/* Что таблицы говорят о стадии портрета: 'o', своя стадия ('baby'/'toddler'/'child') или null — своя картинка этой стадии.
   Порядок — как у прежних обёрток: 275.49 важнее 275.40 (10–15) и 275.38 (3–9), затем правило 275.20 для серий 162–164. */
function portraitMode27572(asset,stage){
 const r49=typeof portraitAges27549!=='undefined'&&portraitAges27549[asset.id];
 if(r49&&r49[stage])return r49[stage];
 if(stage==='teen')return (typeof portraitTeens27540!=='undefined'&&portraitTeens27540[asset.id])||null;
 if(stage==='toddler'||stage==='child'){
  const k=typeof portraitKids27538!=='undefined'&&portraitKids27538[asset.id];
  if(k)return k[stage==='toddler'?0:1]||null;
  if(portraitOlderArt27520.test(asset.id)&&asset.ages?.baby)return 'baby';
 }
 return null;
}
const portraitCutSet27572=new Set((typeof portraitTopCut27549!=='undefined'?portraitTopCut27549:[]).map(x=>'portraits34/portrait-'+x+'.webp'));
/* Своя картинка детской стадии (никогда не чужая): 'o' и срезанная макушка → стадия младше. */
function portraitOwnKid27572(asset,stage){
 const at=portraitKidOrder27572.indexOf(stage);
 const mode=portraitMode27572(asset,stage);
 let file=null;
 if(mode&&mode!=='o')file=asset.ages?.[mode]||null;
 else if(!mode)file=asset.ages?.[stage]||null;
 if(file&&!portraitCutSet27572.has(file))return file;
 if(at>0)return portraitOwnKid27572(asset,portraitKidOrder27572[at-1]);
 return asset.ages?.baby||file;
}
const portraitImageBase27572=portraitImage34;
portraitImage34=function(entity,asset=portraitAsset33(entity)){
 if(!asset)return null;
 const stage=portraitStage34(entity?.age).id;
 if(portraitKidOrder27572.includes(stage)&&asset.ages){const f=portraitOwnKid27572(asset,stage);if(f)return f;}
 return portraitImageBase27572(entity,asset);
};
