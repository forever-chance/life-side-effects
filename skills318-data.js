'use strict';
// Сборка 318 «Навыки профессий» — числа и тексты (код — skills318.js). В LIVE_DATA text_audit.
//
// skills318Prof — словарь: профессия игры → навык (специальность словаря 290, prof290Data.specs). Где специальность
// выпускает профессию (поле g), берётся она; где таких несколько — та, что ближе по направлению профессии; профессиям
// без специальности в словаре (продавец, склад, курьер, уборка, садовник, няня, репетитор) — ближайшая по смыслу.
// Новая профессия игры — строка здесь (тест найдёт пропуск); алиас 290 берёт навык основной профессии.
const skills318Prof={
 support:'netsys',qa16:'qa',gameqa:'qa',developer:'swe',gameplay:'gamedev',tools:'swe',data:'dsai',sysadmin:'netsys',
 marketer:'marketing',pmm:'marketing',performance:'marketing',producer:'management',accountant:'accounting',analyst:'bizinf',
 civil:'publicadmin',store:'trade',logistics:'logistics',hrassistant:'hr',recruiter:'hr',
 community:'digitalmedia',copy:'philology',journalist:'journalism',bookeditor:'philology',librarian:'library',
 publishingassistant:'publishing',proofreader:'philology',literarytranslator:'translation',literaryagent:'publishing',
 rightsmanager:'publishing',archiveassistant:'archives',archivist:'archives',bookshop:'publishing',staffwriter:'philology',
 radioeditor:'journalism',podcasteditor:'journalism',
 doctor:'genmed',surgeon:'genmed',nurse:'nursing',careworker:'caregiving',socialworker:'socialwork',pharmacyassistant:'pharmtech',
 nanny54:'preschool',
 lab:'labdiag',researcher:'natsci',researchassistant:'natsci',
 teacher:'subjectteaching',tutor:'subjectteaching',lecturer:'subjectteaching',kindergarten:'preschool',museumeducator:'arthistory',
 lawyer:'law',paralegal:'paralegalc',
 engineer:'mecheng',energy:'power',
 technician:'machining',electrician16:'electrical',mechanic16:'automech',welder:'welding',operator:'machining',landscaper:'agronomy',
 tailor:'sewing',
 designer:'graphic',ux:'graphic',artist:'finearts',animator:'animation',editor:'film',camera:'film',cameraOperator:'film',
 cinematographer:'film',sound16:'sound',illustrator:'finearts',bookdesigner:'graphic',photographer:'photo',studioassistant:'photo',
 galleryassistant:'arthistory',curator:'arthistory',restorer:'arthistory',stagehand:'stagecraft',lightingtech:'stagecraft',
 setdesigner:'stagecraft',stageactor:'acting',dancer:'choreo',musician:'music',screenwriter:'film',cameraoperator:'film',
 filmdirector:'film',
 cook16:'cooking',barista:'restaurant',hotel:'hotel',retail:'trade',shiftManager:'trade',warehouse:'logistics',hair:'hairdressing',
 dogwalker38:'grooming',groomer38:'grooming',baker:'pastry',cleaner:'hotel',courier:'logistics',
 // 346: медицина и уход
 pediatrician:'pediatrics',obgyn:'genmed',anesthesiologist:'genmed',psychiatrist:'genmed',radiologist:'genmed',dentist:'dentistry',
 pharmacist:'pharmacy',vet:'vet',publichealth:'publichealth',orderly:'nursing',midwife:'midwifery',paramedic:'paramedic',physio:'physio',
 masseur:'physio',psychologist:'psychology',clinpsych:'psychology',dentaltech:'dentaltech',vetassistant:'vettech',radiographer:'imaging',
 // 368: педагогика
 primaryteacher:'primary',speechtherapist:'speech',coach:'pe',langteacher:'langteach',extracurricular:'artsped',principal:'eduadmin',
 teachingassistant:'primary',
 // 371: третья пачка
 inclusiontutor:'inclusive',schoolpsych:'edpsych',socialpedagogue:'socialped',guardianship:'socialwork',
 // 441: рабочие
 seamstress:'sewing',patternmaker:'sewing',garmenttech:'sewing',plumber:'plumbing',hvac:'plumbing',builder:'construction',
 finisher:'construction',carpenter:'construction',assembler:'machining',jeweler:'jewelry',tractor:'agrimach',farmhand:'agrimach',
 fisher:'fishing',foodtech:'food',oilop:'mining',miner:'mining',
 /* 488: силовые */ police:'police',investigator:'criminal',customs:'customs',borderguard:'military',soldier:'military',
 firefighter:'rescue',rescuer:'rescue',securityguard:'guarding',
 // 440: сервис (оператору колл-центра своей специальности нет — гостиничное дело: работа с гостями)
 chef:'cooking',fastfood:'cooking',pastrychef:'pastry',waiter:'restaurant',bartender:'restaurant',restmanager:'restaurant',
 travelmanager:'tourism',guide:'tourism',cosmetologist:'cosmetology',manicurist:'cosmetology',makeupartist:'makeup',stylist:'makeup',
 florist:'floristry',eventplanner:'events',callcenter:'hotel',fitness:'pe',athlete:'pe' /* 474 */,
 // 489: транспорт
 pilot:'flight',atc:'atc',aviationtech:'aircraftmaint',traindriver:'rail',seafarer:'navigation',busdriver:'driving',
 truckdriver:'driving',drivinginstructor:'driving',taxidriver:'driving',flightattendant:'cabin',
 // 490: право и бизнес (риелтора выпускает «Торговля и мерчандайзинг»)
 judge:'law',prosecutor:'law',notary:'law',finanalyst:'finance',auditor:'accounting',hrmanager:'hr',realtor:'trade',diplomat:'intrel',
 // 492: искусство, ИТ, медиа, бизнес и право — навык той специальности, что выпускает профессию
 mlengineer:'dsai',webdev:'webdev',devops:'netsys',cybersec:'cybersec',repairtech:'repair',tattoo:'finearts',motion:'animation',
 interiordesigner:'interior',industrialdesigner:'industrial',fashiondesigner:'fashion',filmproducer:'film',stagemakeup:'stagecraft',
 choreographer:'choreo',vocalist:'music',presenter:'journalism',translator:'translation',interpreter:'translation',prmanager:'pr',
 officemanager:'management',projectmanager:'management',banker:'finance',insurance:'finance',taxconsultant:'accounting',
 salesmanager:'marketing',buyer:'trade',corplawyer:'law',
 // 491: инженерия и наука
 civilengineer:'civileng',foreman:'civileng',architect:'architecture',electronicseng:'electronics',automationeng:'mechatronics',
 petroleumeng:'mining',miningeng:'mining',processeng:'processeng',surveyor:'geodesy',chemtech:'chem',biotech:'bio',geologist:'geology',
 ecologist:'ecology',agronomist:'agronomy',archaeologist:'history'
};

// Числа.
//  w — перенос между навыками (доля своего навыка, которая засчитывается соседнему): общий выпуск (одна специальность
//   выпускает ту же профессию, что другая) — shared, смежные через курс (поле a словаря 290) — adj, одно направление — field,
//   связанные направления (fields16.related) — related. Берётся наибольшее, переносы не складываются.
//  practice — «Практика · навык»: месяцы, часы в неделю, прибавка к прикладному навыку, с какого возраста.
//  refresh — «Курс-обновление»: месяцы, часы, цена — доля годовых расходов страны (c().cost), с какого возраста.
//  age — старение: прикладной навык и опыт направления после idle месяцев без дела в навыке теряют долю a в месяц,
//   но не ниже floorA от наибольшего; подготовка (учёба) — после idleP месяцев долю p, не ниже floorP.
//  work — сколько навыка за месяц работы на полную ставку (как прежде у направления: 0,2) — доля прибавки направления,
//   которая уходит в навык профессии.
//  where — сколько профессий показывать в «Куда можно с вашим опытом» в каждой группе.
//  track — профиль творческого направления (прежний profileScore46: 0–100 без общей подготовки) в единицах навыка: профиль
//   55 у выпускника бакалавриата — это 55 × 0,35 ≈ 19 сверх общей подготовки (навык около 60, а не 100).
//  practice — «Практика · навык», практика студента (pathSkill) и обучение у работодателя: навык профессии +gain (как
//   прежняя практика направления: +8 к допуску); у навыка с творческим профилем профиль растёт на gainTrack (прежняя
//   профильная практика давала +10, практика направления профиль не трогала — середина), остальное до +gain — направлению.
const skills318Cfg={
 w:{shared:.6,adj:.5,field:.4,related:.15},
 track:.35,
 practice:{months:3,hours:4,gain:8,gainTrack:9,age:16},
 refresh:{months:2,hours:4,fee:.03,age:18},
 age:{idle:24,a:.01,floorA:.5,idleP:36,p:.005,floorP:.7},
 work:.2,
 // academic — профессии, которые выпускают многие специальности (исследователь, преподаватель вуза): общий выпуск через них
 //  переносом 0,6 не считается (врач не даёт инженеру 60%).
 academic:['researcher','lecturer','researchassistant'],
 where:{max:12}
};

// Тексты. {N} — название навыка, {X}/{Y} — числа, {P} — профессия, {M} — месяцы, {H} — часы, {C} — цена.
const skills318T={
 ped:'Педагогическое мастерство',
 title:'Профессиональные навыки',
 area:'Навыки',
 intro:'Навык профессии — это общая подготовка плюс своё: учёба даёт подготовку, практика и работа — прикладной навык. Соседние навыки засчитываются частично. Без дела прикладной навык со временем слабеет.',
 general:'Общая подготовка',
 generalNote:'засчитывается в любом навыке',
 strongest:'Сильнее всего',
 fading:'Слабеет без практики',
 none:'Своих навыков пока нет: работает общая подготовка.',
 rowHint:'учёба {X} · практика и работа {Y}',
 rowFrom:'из навыка «{N}»',
 rowField:'опыт направления +{X}',
 rowFade:'слабеет',
 where:'Куда можно с вашим опытом',
 whereHint:'профессии, куда можно сейчас, и те, где не хватает одного шага',
 mentoring:'Наставничество и мастер-классы',
 courses:'Курсы и контракты',
 profile:'Профильная подготовка и практика',
 close:'Закрыть',
 back:'Назад к навыкам',
 // карточка навыка
 now:'Сейчас',
 nowValue:'{X} из 100',
 nowGeneral:'общая подготовка {X}',
 nowOwn:'своё {X}: учёба {P}, практика и работа {Y}',
 nowFrom:'перенос из навыка «{N}» {X}',
 nowField:'опыт направления «{N}» {X}',
 need:'Где нужен',
 needNone:'Профессий с этим навыком пока нет' /* 275.89 */,
 needMin:'{P} — от {X}',
 fade:'Без практики',
 fadeOk:'навык держится, пока вы им пользуетесь',
 fadeLost:'ослаб на {X}: было {Y}',
 fadeIdle:'без дела {M} — прикладной навык начнёт слабеть',
 practice:'Практика · {N}',
 practiceHint:'{M} мес. · {H} ч/нед. · +{X} к навыку, станет около {Y}',
 practiceRun:'практика идёт, закончится',
 practiceStop:'практика стоит — в неделе нет свободных часов',
 refresh:'Курс-обновление · {N}',
 refreshHint:'{M} мес. · {H} ч/нед. · {C} сразу · станет около {Y}',
 refreshRun:'курс-обновление идёт, закончится',
 study:'Где учиться',
 studyHint:'программы направления «{N}»',
 // причины серых кнопок
 young:'С {X} лет',
 busy:'Уже идёт',
 money:'Не хватает {C} — сейчас доступно {X}',
 fresh:'Навык не ослаб — обновлять нечего',
 // требование
 reqText:'Навык «{N}»: сейчас {X}, нужно {Y}',
 reqShort:'сначала навык {Y}',
 reqMore:'одной практики мало: станет около {X}',
 // записи
 doneTitle:'Практика завершена · {N}',
 doneText:'Навык «{N}»: было {X}, стало {Y}. Практика даёт прикладной навык; без дела он со временем слабеет.',
 refTitle:'Навык обновлён · {N}',
 refText:'Курс-обновление закончился: навык «{N}» снова {Y} (было {X}).',
 // «Куда можно с вашим опытом»
 whereTitle:'Куда можно с вашим опытом',
 whereIntro:'По вашим навыкам, дипломам, языку и допускам. Профессия, где уже работаете, не показана.',
 whereNow:'Можно откликаться',
 whereOne:'Не хватает одного шага',
 whereNowHint:'навык {X} · можно откликаться',
 whereMore:'И ещё {X}: там не хватает двух шагов и больше.',
 whereEmpty:'Пока нигде: везде не хватает двух шагов и больше.',
 whereYoung:'Работа — с 16 лет.',
 practiceTask:'Практика · {N}',
 refreshTask:'Курс-обновление · {N}',
 refreshPay:'Курс-обновление',
 rowsLabel:'Ваши навыки'
};
