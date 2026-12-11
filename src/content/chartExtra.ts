import type { Lang } from "@/i18n";
import type { PlanetKey } from "@shared/astro";

/** Language-neutral sign symbols: modern ruler, weekday of the traditional ruler (0 = Monday). */
export const SIGN_SYMBOLS: { ruler: PlanetKey; day: number }[] = [
  { ruler: "Mars", day: 1 },    // Aries — Tuesday
  { ruler: "Venus", day: 4 },   // Taurus — Friday
  { ruler: "Mercury", day: 2 }, // Gemini — Wednesday
  { ruler: "Moon", day: 0 },    // Cancer — Monday
  { ruler: "Sun", day: 6 },     // Leo — Sunday
  { ruler: "Mercury", day: 2 }, // Virgo — Wednesday
  { ruler: "Venus", day: 4 },   // Libra — Friday
  { ruler: "Pluto", day: 1 },   // Scorpio — Tuesday (Mars)
  { ruler: "Jupiter", day: 3 }, // Sagittarius — Thursday
  { ruler: "Saturn", day: 5 },  // Capricorn — Saturday
  { ruler: "Uranus", day: 5 },  // Aquarius — Saturday (Saturn)
  { ruler: "Neptune", day: 3 }, // Pisces — Thursday (Jupiter)
];

export interface ChartExtra {
  /** Three short traits per sign, shown as keywords. */
  keywords: [string, string, string][];
  colors: string[];
  stones: string[];
  weekdays: string[]; // Monday first
  ui: {
    navSummary: string; navWho: string; navLove: string; navWork: string; navNumbers: string; navLight: string; navDetails: string;
    summaryEyebrow: string; summaryTitle: string; summaryIntro: string;
    trioSun: string; trioMoon: string; trioRising: string; trioRisingHidden: string;
    takeawaysTitle: string; tStrength: string; tNeed: string; tLesson: string; tLove: string;
    symbolsTitle: string; symbolsIntro: string; sElement: string; sRuler: string; sDay: string; sColor: string; sStone: string;
    whoEyebrow: string; whoTitle: string; mindSub: string;
    loveEyebrow: string; workEyebrow: string; workTitle: string;
    luckSub: string; lessonSub: string; pathSub: string;
    numbersEyebrow: string; lightEyebrow: string;
    takeaway: string; lifeArea: string;
    kLoveWith: string; kLoveNeed: string; kWorkGrow: string; kWorkLesson: string; kWhoCore: string; kWhoBalance: string;
    detailsEyebrow: string; detailsTitle: string; detailsIntro: string; detailsOpen: string; detailsClose: string;
    planetsTitle: string; aspectsTitle: string; modalitiesTitle: string;
  };
}

const az: ChartExtra = {
  keywords: [
    ["cəsarətli", "enerjili", "açıqsözlü"], ["səbirli", "etibarlı", "zövqlü"], ["maraqcıl", "hazırcavab", "çevik"],
    ["qayğıkeş", "həssas", "sədaqətli"], ["səxavətli", "yaradıcı", "özünəinamlı"], ["diqqətli", "praktik", "zəhmətkeş"],
    ["zərif", "ədalətli", "diplomatik"], ["dərin", "ehtiraslı", "iradəli"], ["azadlıqsevər", "nikbin", "səmimi"],
    ["məsuliyyətli", "məqsədyönlü", "dözümlü"], ["orijinal", "müstəqil", "insanpərvər"], ["mərhəmətli", "xəyalpərvər", "intuitiv"],
  ],
  colors: ["qırmızı", "yaşıl", "sarı", "gümüşü", "qızılı", "tünd göy", "çəhrayı", "tünd albalı", "bənövşəyi", "tünd qəhvəyi", "elektrik mavisi", "dəniz yaşılı"],
  stones: ["yaqut", "zümrüd", "əqiq", "mirvari", "kəhrəba", "sapfir", "opal", "topaz", "firuzə", "lal (qranat)", "ametist", "akvamarin"],
  weekdays: ["bazar ertəsi", "çərşənbə axşamı", "çərşənbə", "cümə axşamı", "cümə", "şənbə", "bazar"],
  ui: {
    navSummary: "Qısaca", navWho: "Kimsən", navLove: "Sevgi", navWork: "İş və məqsəd", navNumbers: "Rəqəmlər", navLight: "Güclü tərəflər", navDetails: "Ətraflı",
    summaryEyebrow: "Bir dəqiqəyə", summaryTitle: "Qısaca sənin haqqında", summaryIntro: "Xəritənin ən vacib üç nöqtəsi və onlardan çıxan əsas fikirlər. Ətraflısı aşağıdadır.",
    trioSun: "Mahiyyətin", trioMoon: "Hisslərin", trioRising: "İlk təəssüratın", trioRisingHidden: "Doğum saatı lazımdır",
    takeawaysTitle: "Əsas fikirlər", tStrength: "Ən güclü tərəfin", tNeed: "Səni nə rahatladır", tLesson: "Həyat dərsin", tLove: "Sevgidə",
    symbolsTitle: "Sənin simvolların", symbolsIntro: "Günəş bürcünün ənənəvi simvolları.", sElement: "Element", sRuler: "Hami planet", sDay: "Uğurlu gün", sColor: "Rəng", sStone: "Daş",
    whoEyebrow: "1 · Kimsən", whoTitle: "Xarakterin", mindSub: "Necə düşünürsən — Merkuri {{sign}}",
    loveEyebrow: "2 · Sevgi", workEyebrow: "3 · İş və məqsəd", workTitle: "Çağırışın və böyümə yolun",
    luckSub: "Şansın harada — Yupiter {{sign}}", lessonSub: "Əsas sınağın — Saturn {{sign}}", pathSub: "Hara doğru böyüyürsən — Şimal Düyünü {{sign}}",
    numbersEyebrow: "4 · Rəqəmlər", lightEyebrow: "5 · Yekun",
    takeaway: "Əsas fikir", lifeArea: "Həyat sahəsi",
    kLoveWith: "Sənə yaxın olanlar", kLoveNeed: "Sənə lazım olan", kWorkGrow: "Şansın gəldiyi sahələr", kWorkLesson: "Öyrənməli olduğun", kWhoCore: "Üç sözlə", kWhoBalance: "Əsas enerjin",
    detailsEyebrow: "Astrologiyanı sevənlər üçün", detailsTitle: "Bütün planetlər və aspektlər", detailsIntro: "Dərəcələr, evlər, retroqrad planetlər, nəsil planetləri və planetlər arasındakı əlaqələr.", detailsOpen: "Göstər", detailsClose: "Gizlət",
    planetsTitle: "Planetlər", aspectsTitle: "Aspektlər — planetlər arasındakı əlaqələr", modalitiesTitle: "Keyfiyyətlər",
  },
};

const ru: ChartExtra = {
  keywords: [
    ["смелость", "энергия", "прямота"], ["терпение", "надёжность", "чувственность"], ["любопытство", "остроумие", "гибкость"],
    ["забота", "чуткость", "преданность"], ["щедрость", "творчество", "уверенность"], ["внимательность", "практичность", "трудолюбие"],
    ["изящество", "справедливость", "дипломатия"], ["глубина", "страсть", "сила воли"], ["свобода", "оптимизм", "искренность"],
    ["ответственность", "целеустремлённость", "стойкость"], ["оригинальность", "независимость", "человечность"], ["сострадание", "мечтательность", "интуиция"],
  ],
  colors: ["красный", "зелёный", "жёлтый", "серебристый", "золотой", "тёмно-синий", "розовый", "бордовый", "фиолетовый", "тёмно-коричневый", "электрик", "цвет морской волны"],
  stones: ["рубин", "изумруд", "агат", "жемчуг", "янтарь", "сапфир", "опал", "топаз", "бирюза", "гранат", "аметист", "аквамарин"],
  weekdays: ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"],
  ui: {
    navSummary: "Кратко", navWho: "Кто ты", navLove: "Любовь", navWork: "Дело и путь", navNumbers: "Числа", navLight: "Сильные стороны", navDetails: "Подробно",
    summaryEyebrow: "За одну минуту", summaryTitle: "Коротко о тебе", summaryIntro: "Три главные точки карты и основные выводы из них. Подробности — ниже.",
    trioSun: "Твоя суть", trioMoon: "Твои чувства", trioRising: "Первое впечатление", trioRisingHidden: "Нужно время рождения",
    takeawaysTitle: "Главное", tStrength: "Твоя сильная сторона", tNeed: "Что тебя успокаивает", tLesson: "Урок жизни", tLove: "В любви",
    symbolsTitle: "Твои символы", symbolsIntro: "Традиционные символы твоего знака Солнца.", sElement: "Стихия", sRuler: "Управитель", sDay: "Удачный день", sColor: "Цвет", sStone: "Камень",
    whoEyebrow: "1 · Кто ты", whoTitle: "Твой характер", mindSub: "Как ты думаешь — Меркурий {{sign}}",
    loveEyebrow: "2 · Любовь", workEyebrow: "3 · Дело и путь", workTitle: "Призвание и путь роста",
    luckSub: "Где твоя удача — Юпитер {{sign}}", lessonSub: "Главное испытание — Сатурн {{sign}}", pathSub: "Куда ты растёшь — Северный узел {{sign}}",
    numbersEyebrow: "4 · Числа", lightEyebrow: "5 · Итог",
    takeaway: "Главная мысль", lifeArea: "Сфера жизни",
    kLoveWith: "Тебе подходят", kLoveNeed: "Тебе нужно", kWorkGrow: "Где приходит удача", kWorkLesson: "Чему учиться", kWhoCore: "В трёх словах", kWhoBalance: "Твоя главная энергия",
    detailsEyebrow: "Для любителей астрологии", detailsTitle: "Все планеты и аспекты", detailsIntro: "Градусы, дома, ретроградные планеты, планеты поколения и связи между планетами.", detailsOpen: "Показать", detailsClose: "Скрыть",
    planetsTitle: "Планеты", aspectsTitle: "Аспекты — связи между планетами", modalitiesTitle: "Кресты",
  },
};

const en: ChartExtra = {
  keywords: [
    ["brave", "energetic", "direct"], ["patient", "loyal", "sensual"], ["curious", "witty", "adaptable"],
    ["caring", "sensitive", "devoted"], ["generous", "creative", "confident"], ["attentive", "practical", "hard-working"],
    ["graceful", "fair", "diplomatic"], ["deep", "passionate", "strong-willed"], ["free-spirited", "optimistic", "honest"],
    ["responsible", "ambitious", "resilient"], ["original", "independent", "humane"], ["compassionate", "dreamy", "intuitive"],
  ],
  colors: ["red", "green", "yellow", "silver", "gold", "navy blue", "pink", "burgundy", "purple", "dark brown", "electric blue", "sea green"],
  stones: ["ruby", "emerald", "agate", "pearl", "amber", "sapphire", "opal", "topaz", "turquoise", "garnet", "amethyst", "aquamarine"],
  weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  ui: {
    navSummary: "In short", navWho: "Who you are", navLove: "Love", navWork: "Work & purpose", navNumbers: "Numbers", navLight: "Strengths", navDetails: "Details",
    summaryEyebrow: "In one minute", summaryTitle: "You, in short", summaryIntro: "The three most important points of your chart and what they say. The details are below.",
    trioSun: "Your core", trioMoon: "Your feelings", trioRising: "First impression", trioRisingHidden: "Needs birth time",
    takeawaysTitle: "Key takeaways", tStrength: "Your greatest strength", tNeed: "What calms you", tLesson: "Your life lesson", tLove: "In love",
    symbolsTitle: "Your symbols", symbolsIntro: "The traditional symbols of your Sun sign.", sElement: "Element", sRuler: "Ruling planet", sDay: "Lucky day", sColor: "Colour", sStone: "Stone",
    whoEyebrow: "1 · Who you are", whoTitle: "Your character", mindSub: "How you think — Mercury {{sign}}",
    loveEyebrow: "2 · Love", workEyebrow: "3 · Work & purpose", workTitle: "Your calling and how you grow",
    luckSub: "Where your luck is — Jupiter {{sign}}", lessonSub: "Your main test — Saturn {{sign}}", pathSub: "Where you're growing — North Node {{sign}}",
    numbersEyebrow: "4 · Numbers", lightEyebrow: "5 · Summing up",
    takeaway: "Key takeaway", lifeArea: "Life area",
    kLoveWith: "Right for you", kLoveNeed: "What you need", kWorkGrow: "Where luck comes", kWorkLesson: "What to learn", kWhoCore: "In three words", kWhoBalance: "Your main energy",
    detailsEyebrow: "For astrology lovers", detailsTitle: "All planets & aspects", detailsIntro: "Degrees, houses, retrograde planets, generational planets and the links between planets.", detailsOpen: "Show", detailsClose: "Hide",
    planetsTitle: "Planets", aspectsTitle: "Aspects — links between planets", modalitiesTitle: "Modalities",
  },
};

const EXTRA: Record<Lang, ChartExtra> = { az, ru, en };
export const getChartExtra = (lang: Lang): ChartExtra => EXTRA[lang];
