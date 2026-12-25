'use strict';
// 275.77 «Командировки и поездки: кто платит» — таблицы и тексты (код — fixes27577.js). В LIVE_DATA text_audit.
//
// busProfs27577 — бывают ли у профессии командировки и какие: id профессии → вид из busKinds27577 или 0 (не бывает).
//   Профессии, которых в таблице нет, — по направлению (busFields27577): направление без вида — командировок нет.
//   У репетитора, выгульщика, продавца, повара, курьера, медсестры и других, кто работает на месте, их нет.
const busProfs27577={
 support:'support',qa16:'conf',gameqa:'conf',developer:'conf',gameplay:'conf',tools:'conf',data:'conf',sysadmin:'support',
 marketer:'client',pmm:'client',community:0,performance:'client',producer:'client',accountant:0,analyst:'client',
 doctor:'conf',surgeon:'conf',nurse:0,careworker:0,lab:0,
 teacher:'seminar',tutor:0,lecturer:'conf',researcher:'conf',researchassistant:'field',
 lawyer:'client',paralegal:'client',civil:'seminar',
 engineer:'site',energy:'site',technician:'site',electrician16:'site',mechanic16:0,welder:0,operator:0,
 designer:0,ux:'conf',artist:0,animator:0,editor:0,camera:'shoot',cinematographer:'shoot',sound16:'shoot',
 copy:0,journalist:'press',bookeditor:'fair',librarian:0,
 cook16:0,barista:0,hotel:0,retail:0,store:'office',logistics:'client',warehouse:0,hair:0,
 publishingassistant:'fair',proofreader:0,literarytranslator:'fair',literaryagent:'fair',rightsmanager:'fair',
 archiveassistant:0,archivist:'field',bookshop:0,staffwriter:0,radioeditor:'press',podcasteditor:0,
 illustrator:0,bookdesigner:0,photographer:'shoot',studioassistant:0,galleryassistant:0,curator:'field',restorer:'field',
 stagehand:'tour',lightingtech:'tour',setdesigner:'tour',stageactor:'tour',dancer:'tour',musician:'tour',
 screenwriter:0,cameraoperator:'shoot',filmdirector:'shoot',
 hrassistant:0,recruiter:'client',socialworker:0,pharmacyassistant:0,kindergarten:0,museumeducator:'seminar',
 landscaper:0,tailor:0,baker:0,cleaner:0,courier:0,dogwalker38:0,nanny54:0,
 guardianship:0 /* 371: выезды в семьи — в своём городе */,
 /* 441: рабочие — на месте; монтажник и технолог швейного производства ездят на объекты и фабрики */
 athlete:0 /* 474: сборы и выезды — часть контракта, не командировки */,seamstress:0,patternmaker:0,garmenttech:'site',plumber:0,hvac:'site',builder:0,finisher:0,carpenter:0,assembler:0,jeweler:0,
 tractor:0,farmhand:0,fisher:0,foodtech:0,oilop:0,miner:0,
 /* 440: сервис работает на месте; менеджер по туризму и организатор мероприятий ездят к партнёрам и заказчикам */
 chef:0,fastfood:0,pastrychef:0,waiter:0,bartender:0,restmanager:0,travelmanager:'client',guide:0,cosmetologist:0,manicurist:0,
 makeupartist:0,stylist:0,florist:0,eventplanner:'client',callcenter:0,fitness:0,
 /* 488: силовые — служба на месте (учения и выезды на происшествия — часть службы, не командировки) */
 police:0,investigator:0,customs:0,borderguard:0,soldier:0,firefighter:0,rescuer:0,securityguard:0,
 /* 489: транспорт — дни вне дома у пилота, бортпроводника, моряка и водителя грузовика (дальние рейсы); остальные — смены в своём городе */
 pilot:'route',flightattendant:'route',seafarer:'route',truckdriver:'route',atc:0,aviationtech:0,traindriver:0,busdriver:0,
 drivinginstructor:0,taxidriver:0,
 /* 490: суд, прокуратура, нотариат, кадры и сделки — в своём городе; аудитор и аналитик ездят к клиентам, дипломат — на переговоры */
 judge:0,prosecutor:0,notary:0,hrmanager:0,realtor:0,auditor:'client',finanalyst:'client',diplomat:'conf',
 /* 492: ИТ — конференции и запуски у клиента; дизайнеры интерьеров и промышленные — на объекты и производство; кино и сцена —
    съёмки и гастроли; ведущий — выездные эфиры; продажи, проекты, юрист компании, налоги — к клиентам; остальные — на месте */
 mlengineer:'conf',webdev:0,devops:'support',cybersec:'support',repairtech:0,tattoo:0,motion:0,interiordesigner:'site',
 industrialdesigner:'site',fashiondesigner:'client',filmproducer:'shoot',stagemakeup:'tour',choreographer:'tour',vocalist:'tour',
 presenter:'press',translator:0,interpreter:'client',prmanager:'client',officemanager:0,projectmanager:'client',banker:0,
 insurance:0,taxconsultant:'client',salesmanager:'client',buyer:'client',corplawyer:'client',
 /* 491: инженеры — выезды на объект; геолог, эколог, археолог — экспедиции; химики и биотехнологи — конференции */
 civilengineer:'site',foreman:'site',architect:'site',electronicseng:'site',automationeng:'site',petroleumeng:'site',miningeng:'site',
 processeng:'site',surveyor:'site',chemtech:'conf',biotech:'conf',geologist:'field',ecologist:'field',agronomist:'site',archaeologist:'field'
};
// Профессия не в таблице (появится позже) — по направлению.
const busFields27577={computing:'conf',business:'client',engineering:'site',science:'conf',arts:'shoot',media:'press',law:'client',
 medicine:'conf',education:'seminar'};

// Виды командировок: что это (what), зачем (why — одной фразой, без «вы»), что даст (perf — результаты работы,
// mgr — отношения с руководителем; за неделю — ещё +1 к результатам). Усталость +2 и настроение +1 — как раньше
// (travel52: командировка не отдых). Числа на карточке — из busGain27577, по ним же меняются результаты.
const busKinds27577={
 conf:{what:'Профильная конференция',why:'Доклады, знакомства в профессии и встреча с командой из другого офиса',perf:3,mgr:1},
 client:{what:'Встреча с клиентами',why:'Клиент хочет видеть людей, а не письма: от встречи зависит следующий договор',perf:4,mgr:1},
 site:{what:'Выезд на объект',why:'Проверить работу на месте и подписать акты',perf:4,mgr:1},
 seminar:{what:'Семинар и обмен опытом',why:'Чужие уроки и методики, потом рассказать коллегам',perf:3,mgr:1},
 field:{what:'Экспедиция и работа с коллекцией',why:'Материал, которого нет в интернете и в отчётах',perf:3,mgr:1},
 shoot:{what:'Съёмки на выезде',why:'Проект снимают там, где он происходит',perf:4,mgr:1},
 press:{what:'Редакционная поездка',why:'Материал с места событий и интервью',perf:4,mgr:1},
 tour:{what:'Гастроли',why:'Спектакль везут к другим зрителям',perf:4,mgr:1},
 fair:{what:'Книжная ярмарка',why:'Права, авторы и договоры на следующий год',perf:3,mgr:1},
 support:{what:'Запуск у клиента',why:'Помочь другому офису запустить систему и обучить людей',perf:3,mgr:1},
 office:{what:'Совещание в головном офисе',why:'Планы продаж на сезон и новые правила сети',perf:3,mgr:1},
 route:{what:'Дальний рейс',why:'Рейс на несколько дней: работа сама уводит из дома',perf:3,mgr:1} /* 489 */
};

// Последствия отъезда для тех, кто остаётся (дни отъезда → насколько заметно). Пороги — по длине поездки:
// [дней от, напряжение]. Дети младше 12 скучают с двух недель, партнёр, который остался с детьми, устаёт с недели,
// помощник (родня, которая взяла детей или уход) — с месяца; родной человек, уход за которым на паузе, — с недели.
const away27577={
 kids:[[14,1],[60,3],[150,5]],
 partner:[[7,1],[60,3],[150,5]],
 helper:[[30,1],[60,2],[150,4]],
 elder:[[7,1],[60,3],[150,5]],
 // Помощник, который уже выручал за последние два года, соглашается реже: −0,1 к шансу за каждый раз.
 helperAgain:.1,
 // Няня на время поездки: часов в неделю, пока вас нет (дома весь день), — цена по nannyFee54.
 nannyHours:50
};

const trips27577T={
 // Командировка. Разметка рода — {м|ж} по человеку строки.
 busArea:'Работа',
 busWhat:'Что',busWhy:'Зачем',busWhen:'Сколько',busEmployer:'Платит работодатель',busEmployerV:'дорога, жильё и питание — {M}',
 busOwn:'Из своего кармана',busOwnNone:'ничего',busGives:'Что даст',
 busGivesV:'результаты +{P}, отношения с руководителем +{G}',busGivesN:'усталость примерно +2, настроение примерно +1; зарплата сохраняется, отпуск не тратится',
 busDays:'{D} · отъезд {W}',
 busPets:'уход за питомцами {M}',busNanny:'няня на время поездки {M}',busElder:'помощник по уходу {M}',
 busKids:'{K}: договоритесь о присмотре',busKidsWhen:'после согласия — в карточке поездки',
 busDone:' Результаты +{P}, отношения с руководителем +{G}.',
 // Дома, пока вас нет (строка карточки и дописка к записи о возвращении)
 homeRow:'Дома, пока вас нет',
 kidsWith:'{K}: присмотрит {W}',kidsPartner:'партнёр',kidsNanny:'няня',kidsNone:'{K}: присмотр не решён',
 elderWith:'{N}: уход — {W}',elderPause:'{N}: уход на паузе',elderPaid:'помощник за ваш счёт',
 missKids:'дети будут скучать',missPartner:'партнёр устанет',missHelper:'помощник устанет',missElder:'{N} обидится',
 back:' Дома: {T}.',
 backKids:'{K} скучали',backKid:'{K} {скучал|скучала}',backPartner:'{N} {устал один|устала одна}',
 backHelper:'{N} {выручил|выручила}',backElder:'{N} {обиделся|обиделась}, что уход стоял',
 // Уход за родными, пока вас нет
 elTitle:'Уход, пока вас нет · {N}',
 elText:'Вы помогаете сами {H} ч/нед. На время поездки или курсов уход переходит к тому, кого вы выберете, а после возвращения — снова к вам.',
 elRel:'Попросить · {N}',elRelHint:'{R}, живёт рядом',
 elPaid:'Помощник за ваш счёт · {M}/мес.',elPaidHint:'за короткую поездку — по дням',
 elPause:'Пусть справится {сам|сама}',elPauseHint:'уход на паузе; чем дольше, тем обиднее',
 elNow:'сейчас: {W}',elOpt:'Уход, пока вас нет · {N}',
 // Кто останется с детьми (языковая программа)
 kTitle:'С кем останутся дети',
 kText:'Программа идёт {M}. Детям младше 12 лет нужен взрослый, который останется с ними в городе.',
 kAsk:'Попросить · {N}',kYes:'согласится',kNo:'откажет: {W}',kNoBusy:'слишком долго',kNoTrust:'не настолько близки',kNoAgain:'недавно уже выручали',
 kNanny:'Няня, пока вас нет · {M}/мес.',kNannyHint:'{H} ч/нед., оплата каждый месяц программы',
 kPartner:'Партнёр останется с детьми',kHome:'дома остаётся взрослый — договариваться не нужно',kOpt:'С кем останутся дети · {W}',kOptNone:'не решено',
 kWhy:'Дети младше 12 лет: договоритесь, кто останется с ними',
 kGone:'Детей не с кем оставить: {N} больше не может помочь',
 kNannyPay:'Няне нечем платить — пришлось вернуться домой',
 kNannyMoney:'Не хватает на программу и первый месяц няни',
 elMiss:'Пока вас не было, на помощника не хватило денег: в этот месяц уход стоял.',
 lnTitle:'Языковая программа: детей не с кем оставить',lnNote:'до отъезда — решите, кто останется с детьми',
 nannyTrip:'Няня на время поездки · {M}',nannyTripHint:'{D}, весь день; оплата при отъезде',
 nannyLine:'Няня на время поездки',nannyLang:'Няня, пока вас нет',elderLine:'Уход за родными · пока вас нет',
 // Клубы после языковой программы
 clubBack:' Клубы снова идут: {L}.',
 // Кто платит (поездка с другими)
 payTitle:'Кто платит',
 payText:'Как поделить поездку. Ответ людей зависит от отношений, денег и того, кто кого позвал.',
 payAll:'Я оплачиваю всю поездку',payAllHint:'вы платите {M} — как тот, кто зовёт',
 payEven:'Поровну · по {M}',
 paySplit:'Взрослые за себя, я — за себя и своих детей',
 payAsk:'Попросить оплатить · {N}',payAskHint:'{M} за всех',
 payYes:'{N}: {согласен|согласна}',payNoMoney:'{N}: не хватает денег',payNoWill:'{N}: не {согласен|согласна}',
 payWhyNo:'{N}: не {согласен|согласна} так платить',
 payRowEven:'Поровну между взрослыми',payRowAsk:'Платит {N}',
 back2:'Назад'
};
