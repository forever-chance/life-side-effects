const S=require('../stats.json');
const k=r=>r.cc+(r.version==='main'?'':'@'+r.version);
console.log('cc|anyFB|1for|2for|anyFO|parFC|diffCit|interLoc|cityFirst|cities|home≠birth|parCity|noLocCit|weakLang|mode');
for(const r of S)console.log([k(r),r.fam_any_foreign_born,r.two_one_foreign,r.two_both_foreign,r.fam_any_foreign_origin,r.par_foreign_citizen,r.fam_diff_citizenship,r.local_pairs_interethnic,r.city_first,r.cities_used+'/'+r.cities_in_game,r.home_differs_birthcity,r.local_parent_born_in_child_city,r.child_no_local_citizenship,r.child_local_lang_weak,Object.entries(r.mode).map(x=>x[0].slice(0,3)+x[1]).join(' ')].join('|'));
