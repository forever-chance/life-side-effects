'use strict';
/* 275.20: «Портрет по возрасту». Картинки стадий «3–5 лет» и «6–9 лет» у серий портретов 162–164 нарисованы подростками
   или взрослыми (у трёхлетней дочери на карточке — взрослая девушка), а «0–2 года» тех же серий — по-детски. Для этих
   серий детские стадии берут картинку «0–2 года»: ближайшая по возрасту не взрослая. Стадия (portraitStage34), подпись
   «3–5 лет» и сами файлы не меняются; остальные портреты — как раньше. Подключается после portraits33.js. */
const portraitOlderArt27520=/^portrait-[a-z]+-16[234]-/;
function portraitImage34(entity,asset=portraitAsset33(entity)){
 if(!asset)return null;
 const stage=portraitStage34(entity?.age).id;
 if((stage==='toddler'||stage==='child')&&portraitOlderArt27520.test(asset.id)&&asset.ages?.baby)return asset.ages.baby;
 if(asset.ages?.[stage])return asset.ages[stage];
 // Нет нужной стадии: ближайшая по возрасту, сначала младшая (ребёнку — не взрослая).
 const at=portraitStages34.findIndex(x=>x.id===stage),idx=portraitStages34.map((x,i)=>i);
 const younger=idx.filter(i=>i<at).reverse(),older=idx.filter(i=>i>at);
 const adultUp=at>=portraitStages34.findIndex(x=>x.id==='adult');
 const order=adultUp?[...younger,...older].sort((x,y)=>Math.abs(x-at)-Math.abs(y-at)||x-y):[...younger,...older];
 for(const i of order){const f=asset.ages?.[portraitStages34[i].id];if(f)return f;}
 return null;
}
/* Файлы этих портретов исправлены (обрезки соседних ячеек убраны) — кэш браузера обновляется по новой версии адреса. */
const portraitCut27520=["portrait-eg-164-01","portrait-eg-164-02","portrait-eg-164-03","portrait-eg-164-06","portrait-eg-164-07","portrait-eg-164-08","portrait-eg-164-09","portrait-id-163-05","portrait-in-164-04","portrait-in-164-07","portrait-in-164-10","portrait-mixed-231-1-5","portrait-no-164-02","portrait-no-164-03","portrait-no-164-08","portrait-no-164-09","portrait-no-164-10","portrait-za-164-01","portrait-za-164-04","portrait-za-164-07","portrait-za-164-09"];
for(const a of portraitCatalog33)if(portraitCut27520.includes(a.id)&&!a.imageVersion)a.imageVersion='275.20';
