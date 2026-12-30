'use strict';
// Game estimates, nominal local currency at the 2021 baseline.
// Pairs: new city car, pedigree dog from a breeder.
const marketBaselines98 = {"nl":[17360,1350],"rs":[1950400,70560],"ru":[1203160,55450],"us":[15450,1812],"uk":[14070,1218],"fr":[16280,1280],"de":[15960,1350],"es":[15500,1050],"ca":[22760,2231],"br":[118350,4733],"mx":[398180,16660],"jp":[1980470,202090],"kr":[19199380,1615660],"cn":[98480,5920],"it":[16580,1100],"au":[27210,2563],"tr":[401400,10660],"za":[312780,12970],"th":[698460,21960],"no":[201270,17480],"in":[1083970,40440],"id":[280596800,8889880],"eg":[369710,8010],"ma":[192040,5250],"pl":[72680,4137],"kz":[6500000,250000],"ke":[1600000,30000], /* 358: Казахстан — новая городская машина ≈ 6,5 млн ₸, щенок от заводчика ≈ 250 тыс. ₸ (2021, С) */
 "ar":[1900000,60000], /* 374 */
 "ae":[70000,5000], /* 384 */
 "ph":[850000,15000], /* 397 */
 "pe":[65000,2000], /* 570 */
 "ng":[30000000,150000], /* 569: C: городская машина (подержанная «токунбо» и новая) ≈ 25–35 млн ₦, щенок породы ≈ 150 тыс. ₦ */
 "jm":[3000000,60000], /* 572: C: городская машина (подержанная из Японии) ≈ 3 млн J$, щенок породы ≈ 60 тыс. J$ */
 "mn":[60000000,1100000], /* 573: C: новая городская машина (Accent) ≈ 60 млн ₮ в деньгах 2021 (по проверке: было 90 млн — дороже Corolla 275.9), щенок породы ≈ 1,1 млн ₮ */
 nz:[34000,2500], /* 571: машина и щенок, NZ$ (C) */
 "sg":[150000,3000] /* 580 */,
 "tz":[30000000,400000] /* 581: C: городская машина (подержанная японская) ≈ 25–35 млн TSh, щенок породы ≈ 400 тыс. TSh */,
 np:[1800000,30000] /* 583: C: новая городская машина (Alto) ≈ 1,8 млн рупий в деньгах 2021, щенок породы ≈ 30 тыс. */
};

function carPrice98(model,country,used,condition,age) {
 const baseline=economyLocal97(marketBaselines98[country][0],country);
 const role=model.roles?.[country] ?? Object.values(model.roles||{})[0] ?? 1;
 const local=!!model.weights[country];
 const classFactor=[.78,1,1.65,3.5,1.1][role] || 1;
 const modelFactor=Math.max(.8,Math.min(1.35,model.price/[.42,.7,1.15,2.6,1.05][role]));
 const exotic=model.name==='Ferrari Roma'?7.5:1;
 const typicalAge=role===0?12:role===4?18:7;
 const ageFactor=Math.max(.5,Math.min(1.55,Math.pow(.94,(age??typicalAge)-typicalAge)));
 const resale=used?(role===0?.30:role===4?.55:.44)*condition/100*ageFactor:1;
 return Math.round(baseline*classFactor*modelFactor*exotic*resale*(local?1:1.18));
}

function dogCareFactor98(country) {
 const eur=marketBaselines98[country][1]/economy97.countries[country].fx;
 return Math.max(.72,Math.min(1.45,.65+eur/3300));
}

function petMonthly98(kind,country=s.country,city=country===s.country?residenceCity():null) {
 const localFactor=city?cityExpenseFactor126(country,city,.16):1;
 return countries[country].cost*petKinds[kind].monthly/12*localFactor*(['dog','cat'].includes(kind)?dogCareFactor98(country):1);
}

function breederMarket179(breed,country=s.country){
 return typeof petBreedPrices179==='object'?petBreedPrices179[breed.id]?.[country]:null;
}
function breederAvailability179(breed,country=s.country){
 return ({common:'часто у заводчиков',uncommon:'встречается у заводчиков',rare:'редкая порода',import_only:'под заказ или импорт'})[breederMarket179(breed,country)?.[1]]||'';
}
function breederPrice98(breed,country=s.country) {
 const market=breederMarket179(breed,country);
 if(market)return Math.round(economyLocal97(market[0],country));
 if(breed.kind!=='dog') return Math.round(countries[country].cost*breed.price*
  (breed.kind==='cat'?dogCareFactor98(country):1));
 const baseline=economyLocal97(marketBaselines98[country][1],country);
 const typical=petBreeds38.filter(b=>b.kind==='dog'&&!breederMarket179(b,country)).map(b=>b.price).sort((a,b)=>a-b);
 const median=typical[Math.floor(typical.length/2)];
 return Math.round(baseline*Math.max(.55,Math.min(2.35,breed.price/median)));
}

function petSetupFraction98(q) {
 const breed=q.source38==='breeder'&&petBreed38(q.breed38);
 if(breed) return breederPrice98(breed)/c().cost;
 if(q.source38==='rehoming')return 0;
 return petKinds[q.kind].adopt*(q.kind==='dog'&&q.source38==='shelter'?dogCareFactor98(s.country):1);
}

const dogSpotlight98 = {
 nl:['labrador','schipperke'],rs:['german-shepherd','labrador'],ru:['samoyed','husky'],
 us:['labrador','poodle'],uk:['corgi','labrador'],fr:['french-bulldog','poodle'],
 de:['german-shepherd','dachshund'],es:['poodle','labrador'],ca:['labrador','husky'],
 br:['poodle','french-bulldog'],mx:['chihuahua','pug'],jp:['shiba','poodle'],
 kr:['poodle','pug'],cn:['pug','poodle'],it:['poodle','labrador'],
 au:['labrador','poodle'],tr:['german-shepherd','rottweiler'],za:['rottweiler','labrador'],
 th:['poodle','pug'],no:['husky','samoyed'],in:['labrador','pug'],
 id:['poodle','shiba'],eg:['saluki','german-shepherd'],ma:['saluki','german-shepherd'],
 pl:['german-shepherd','dachshund'],
 kz:['german-shepherd','husky'],ke:['german-shepherd','rottweiler'], /* 360: Казахстан */
 ar:['labrador','german-shepherd'], /* 374 */
 ae:['labrador','husky'], /* 384 */
 ph:['shih_tzu','poodle'] /* 397 */,
 pe:['shih_tzu','labrador'], /* 570 */
 ng:['german-shepherd','rottweiler'], /* 569: C: сторожевые собаки — как в ke */
 jm:['german-shepherd','rottweiler'], /* 572: C: сторожевые собаки во дворе */
 mn:['german-shepherd','husky'] /* 573: C */,
 nz:['labrador','border_collie'], /* 571: лабрадор, бордер-колли (хантавея в каталоге нет; C) */
 sg:['shih_tzu','poodle'] /* 580 */,
 tz:['german-shepherd','rottweiler'] /* 581: копия ke */,
 np:['labrador','german-shepherd'] /* 583: C */
};

function breederBreeds98(kind,country=s.country) {
 const featured=kind==='dog' ? dogSpotlight98[country] || [] : [];
 return petBreeds38.filter(b=>b.kind===kind).sort((a,b)=>Number(featured.includes(b.id))-Number(featured.includes(a.id)));
}
