import type { Lang } from "@/i18n";

/** Extra texts for the "life's big periods" section of the numerology page. */
export interface CycleText {
  ui: {
    years: (from: number, to: number | null) => string;
    stageNames: [string, string, string, string];
    stageIntros: [string, string, string, string];
    opportunity: string; doL: string; test: string; tipL: string;
    nextIn: (years: number) => string; past: string; ahead: string;
  };
  /** What to lean into when a number is the theme of a period: 1–9, 11, 22, 33. */
  pinnacleDo: Record<number, string>;
  /** How to work with a challenge number 0–8. */
  challengeTip: Record<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, string>;
}

const az: CycleText = {
  ui: {
    years: (f, t) => (t === null ? `${f} ildən` : `${f}–${t}`),
    stageNames: ["Formalaşma dövrü", "Yetkinləşmə dövrü", "Məhsul dövrü", "Müdriklik dövrü"],
    stageIntros: [
      "Uşaqlıq və gənclik: kim olduğunu, nəyi sevdiyini və dünyada necə yer tutduğunu kəşf etdiyin illər. Bu dövrün mövzusu çox vaxt ailədən və ilk seçimlərdən gəlir.",
      "Öz həyatını qurmağa başladığın illər: peşə, münasibətlər, ilk ciddi qərarlar. Burada başqalarının gözləntisindən öz yoluna keçirsən.",
      "Əkdiklərinin bar verdiyi illər. Təcrübən artıq var, indi onu daha məqsədli istifadə edə bilərsən — çox vaxt ən məhsuldar dövr budur.",
      "Həyatın son və ən uzun dövrü: topladığın təcrübəni ötürmək, sakit güc və daha dərin məna axtarışı. Bu mövzu ömrün sonuna qədər səninlə qalır.",
    ],
    opportunity: "Dövrün imkanı", doL: "Nə etmək faydalıdır", test: "Dövrün sınağı", tipL: "Necə öhdəsindən gəlmək olar",
    nextIn: (y) => `Növbəti dövr təxminən ${y} ildən sonra başlayır.`, past: "keçib", ahead: "qarşıda",
  },
  pinnacleDo: {
    1: "Qərarları özün ver, öz layihəni başlat, başqasının icazəsini gözləmə. Bu illərdə müstəqillik sənə sonradan uzun müddət dayaq olacaq.",
    2: "Tələsmə: yaxşı tərəfdaşlar, dostlar və müttəfiqlər tap. Danışıqlar, birgə işlər və münasibətlərə qoyulan səbir bu dövrdə ən çox bəhrə verir.",
    3: "Yarat, yaz, danış, özünü göstər. Hobbi kimi başlayan şey burada peşəyə çevrilə bilər — dostluqlar və sosial çevrə də çox şey qazandırır.",
    4: "Bünövrə qoy: təhsil, peşə bacarığı, ev, sağlamlıq vərdişləri. Bu illərdə görülən səbirli iş sonrakı dövrlərin hamısını daşıyır.",
    5: "Yeni şeyləri sına: səyahət, köçmək, yeni peşə, yeni insanlar. Dəyişikliyə açıq ol, amma hər şeyi yarımçıq qoymamaq üçün bir lövbər saxla.",
    6: "Ailəyə, evə və sevdiklərinə vaxt ayır. Başqalarına qayğı göstərmək bu dövrdə sənə də güc verir — sadəcə özünü unutmamaq şərtilə.",
    7: "Oxu, öyrən, təklikdə düşün. Dərin bilik, mütəxəssislik və daxili sakitlik bu dövrün ən böyük qazancıdır; hər şeyi tələsik bitirməyə çalışma.",
    8: "Karyerana, pula və nüfuzuna ciddi yanaş. Böyük məqsəd qoy, idarəetməni öyrən — bu illərdə əməyin maddi nəticəyə ən asan çevrilir.",
    9: "Köhnə, artıq sənə xidmət etməyən şeyləri burax. Səxavət, xeyriyyə, başqalarına öyrətmək və dünyaya açılmaq bu dövrdə ürəyini doldurur.",
    11: "Sezginə qulaq as və ilham verdiyin insanların sayını artır. Ruhani və yaradıcı işlər, müəllimlik və ictimai çıxışlar üçün güclü dövrdür; əsəblərini qoru.",
    22: "Böyük plan qur və onu addım-addım gerçəkləşdir. Komandalar, təşkilatlar, uzunmüddətli layihələr — bu illərdə qurduğun şey səndən sonra da qala bilər.",
    33: "Qayğını və biliyini bölüş: müəllimlik, şəfa, dəstək. Başqalarını qaldırarkən öz sərhədlərini də qorumağı unutma.",
  },
  challengeTip: {
    0: "Özünə tez-tez sual ver: \"Hazırda məni nə məhdudlaşdırır?\" Cavab dövrdən-dövrə dəyişə bilər — çevik qal.",
    1: "Öz fikrini sakit tonla, amma aydın de. \"Xeyr\" deməyi öyrən, eyni zamanda başqalarını dinləməyi unutma.",
    2: "Hər tənqidi şəxsən götürmə; öz ehtiyaclarını adlandır. Gündəlik yazmaq və yaxın bir insanla danışmaq çox kömək edir.",
    3: "Bir işi seç və sona çatdır. Səni tənqid edən daxili səsə qarşı yaratdıqlarını göstərmək ən yaxşı cavabdır.",
    4: "Kiçik, amma hər gün təkrarlanan vərdişlər qur. Plan yaz və onu hissələrə böl — nizam burada azadlıq verir.",
    5: "Bir neçə sabit öhdəlik saxla. Yeniliyə can at, amma ifrat və tələsik qərarlardan əvvəl bir gün gözlə.",
    6: "Kömək etməzdən əvvəl soruş: \"Bu, həqiqətən məndən istənilir?\" Mükəmməl yox, kifayət qədər yaxşı olmaq bəs edir.",
    7: "Etibar etməyi kiçik addımlarla öyrən. Təklik vacibdir, amma özünü insanlardan tam təcrid etmə.",
    8: "Uğuru təkcə pulla ölçmə. İş, ailə və sağlamlıq arasında balans saxla; gücü idarə etmək üçün işlət, nəzarət üçün yox.",
  },
};

const ru: CycleText = {
  ui: {
    years: (f, t) => (t === null ? `с ${f}` : `${f}–${t}`),
    stageNames: ["Период становления", "Период взросления", "Период урожая", "Период мудрости"],
    stageIntros: [
      "Детство и юность: годы, когда ты узнаёшь, кто ты, что любишь и как занимаешь своё место в мире. Тема этого периода часто приходит из семьи и первых выборов.",
      "Годы, когда ты начинаешь строить свою жизнь: профессия, отношения, первые серьёзные решения. Здесь ты переходишь от чужих ожиданий к своему пути.",
      "Годы, когда посеянное приносит плоды. Опыт уже есть, теперь его можно применять осознанно — часто это самый продуктивный период.",
      "Последний и самый долгий период: передача опыта, спокойная сила и поиск более глубокого смысла. Эта тема остаётся с тобой до конца жизни.",
    ],
    opportunity: "Возможность периода", doL: "Что полезно делать", test: "Испытание периода", tipL: "Как с ним справиться",
    nextIn: (y) => `Следующий период начнётся примерно через ${y} ${y % 10 === 1 && y % 100 !== 11 ? "год" : y % 10 >= 2 && y % 10 <= 4 && (y % 100 < 12 || y % 100 > 14) ? "года" : "лет"}.`, past: "позади", ahead: "впереди",
  },
  pinnacleDo: {
    1: "Принимай решения сам, начни своё дело, не жди чужого разрешения. Самостоятельность этих лет станет опорой надолго.",
    2: "Не спеши: найди хороших партнёров, друзей и союзников. Переговоры, совместные дела и терпение в отношениях в этот период окупаются больше всего.",
    3: "Создавай, пиши, выступай, показывай себя. То, что начиналось как хобби, здесь может стать профессией — дружба и круг общения тоже многое дают.",
    4: "Закладывай фундамент: образование, профессиональные навыки, дом, здоровые привычки. Терпеливый труд этих лет держит все следующие периоды.",
    5: "Пробуй новое: путешествия, переезд, новая профессия, новые люди. Будь открыт к переменам, но оставь себе якорь, чтобы не бросать всё на полпути.",
    6: "Уделяй время семье, дому и близким. Забота о других в этот период даёт силы и тебе — при условии, что ты не забываешь о себе.",
    7: "Читай, учись, размышляй в тишине. Глубокие знания, экспертность и внутренний покой — главный выигрыш этого периода; не пытайся всё ускорить.",
    8: "Серьёзно займись карьерой, деньгами и репутацией. Ставь большие цели, учись управлять — в эти годы труд легче всего превращается в результат.",
    9: "Отпусти старое, что тебе больше не служит. Щедрость, благотворительность, наставничество и открытость миру наполняют сердце в этот период.",
    11: "Слушай интуицию и вдохновляй больше людей. Сильный период для духовной и творческой работы, преподавания и публичных выступлений; береги нервы.",
    22: "Строй большой план и воплощай его шаг за шагом. Команды, организации, долгие проекты — созданное в эти годы может пережить тебя.",
    33: "Делись заботой и знаниями: преподавание, исцеление, поддержка. Поднимая других, не забывай охранять свои границы.",
  },
  challengeTip: {
    0: "Чаще спрашивай себя: «Что меня сейчас ограничивает?» Ответ может меняться от периода к периоду — оставайся гибким.",
    1: "Говори своё мнение спокойно, но ясно. Учись говорить «нет» и не забывай при этом слушать других.",
    2: "Не принимай каждую критику на свой счёт; называй свои потребности вслух. Очень помогают дневник и разговор с близким человеком.",
    3: "Выбери одно дело и доведи его до конца. Лучший ответ внутреннему критику — показать то, что ты создал.",
    4: "Строй маленькие, но ежедневные привычки. Записывай план и дели его на части — здесь порядок даёт свободу.",
    5: "Сохрани несколько постоянных обязательств. Стремись к новому, но перед крайними и поспешными решениями подожди день.",
    6: "Прежде чем помогать, спроси: «Этого действительно ждут от меня?» Достаточно быть не идеальным, а достаточно хорошим.",
    7: "Учись доверять маленькими шагами. Уединение важно, но не отгораживайся от людей полностью.",
    8: "Не измеряй успех только деньгами. Держи баланс между работой, семьёй и здоровьем; используй силу, чтобы управлять, а не контролировать.",
  },
};

const en: CycleText = {
  ui: {
    years: (f, t) => (t === null ? `from ${f}` : `${f}–${t}`),
    stageNames: ["The forming years", "The growing-up years", "The harvest years", "The wisdom years"],
    stageIntros: [
      "Childhood and youth: the years when you discover who you are, what you love and how you take your place in the world. Its theme often comes through family and first choices.",
      "The years when you start building your own life: work, relationships, the first serious decisions. Here you move from other people's expectations to your own path.",
      "The years when what you planted bears fruit. You have experience now and can use it with purpose — often the most productive period of all.",
      "The last and longest period: passing on what you've learned, quiet strength and a search for deeper meaning. This theme stays with you for the rest of your life.",
    ],
    opportunity: "The period's opportunity", doL: "What helps", test: "The period's test", tipL: "How to handle it",
    nextIn: (y) => `The next period starts in about ${y} year${y === 1 ? "" : "s"}.`, past: "behind you", ahead: "ahead",
  },
  pinnacleDo: {
    1: "Make your own decisions, start your own thing, don't wait for permission. The independence you build now will hold you up for years.",
    2: "Don't rush: find good partners, friends and allies. Negotiation, shared projects and patience in relationships pay off most in this period.",
    3: "Create, write, speak, be seen. What starts as a hobby can turn into work here — and friendships and your social circle bring a lot too.",
    4: "Lay foundations: education, professional skills, a home, healthy habits. The patient work of these years carries every period after it.",
    5: "Try new things: travel, moving, a new career, new people. Stay open to change, but keep one anchor so you don't leave everything half-done.",
    6: "Make time for family, home and the people you love. Caring for others gives you strength in this period — as long as you don't forget yourself.",
    7: "Read, study, think in quiet. Deep knowledge, expertise and inner calm are this period's biggest gains; don't try to hurry it.",
    8: "Take your career, money and reputation seriously. Set big goals and learn to lead — in these years effort turns into results most easily.",
    9: "Let go of what no longer serves you. Generosity, giving back, mentoring and opening up to the world fill your heart in this period.",
    11: "Listen to your intuition and inspire more people. A strong period for spiritual and creative work, teaching and speaking in public; look after your nerves.",
    22: "Draw up a big plan and build it step by step. Teams, organisations, long projects — what you create in these years can outlast you.",
    33: "Share your care and your knowledge: teaching, healing, support. While lifting others, remember to protect your own limits.",
  },
  challengeTip: {
    0: "Ask yourself often: \"What is holding me back right now?\" The answer can change from period to period — stay flexible.",
    1: "Say what you think calmly but clearly. Learn to say \"no\", and keep listening to others while you do.",
    2: "Don't take every criticism personally; name your own needs out loud. A journal and talking to someone close help a lot.",
    3: "Pick one thing and finish it. The best answer to your inner critic is showing what you've made.",
    4: "Build small habits you repeat every day. Write the plan down and break it into parts — here, order gives you freedom.",
    5: "Keep a few steady commitments. Go after the new, but wait a day before any extreme or hasty decision.",
    6: "Before helping, ask: \"Is this really mine to carry?\" Good enough is enough; it doesn't have to be perfect.",
    7: "Learn to trust in small steps. Time alone matters, but don't cut yourself off from people completely.",
    8: "Don't measure success by money alone. Balance work, family and health; use power to lead, not to control.",
  },
};

const CYCLES: Record<Lang, CycleText> = { az, ru, en };
export const getCycleText = (lang: Lang): CycleText => CYCLES[lang];
