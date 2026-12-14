// Islamic school Doha: shared constants for the public anketa (/apply/doha),
// its submit route (/api/apply-doha) and the admin board (/admin/doha).
// Applications live in public.applications with country = DOHA_COUNTRY;
// anketa answers and admin documents are kept in extra_data (no migration).

export const DOHA_COUNTRY = 'DOHA'

// Display name of the school. Change it here and every page follows.
export const DOHA_SCHOOL = {
  ru: 'Исламская школа в Дохе',
  uz: 'Dohadagi islom maktabi',
  en: 'Islamic School in Doha',
  admin: 'Исламская школа в Дохе',
}

export type DohaStatus = 'REGISTERED' | 'PAID' | 'IN_PROGRESS' | 'UNDER_REVIEW' | 'SUBMITTED' | 'COMPLETED' | 'REJECTED'

// Allowed board moves: to ← from (same 4 stages as Saudi and Al Qasimia)
export const DOHA_TRANSITIONS: Record<string, DohaStatus[]> = {
  PAID:         ['REGISTERED'],
  UNDER_REVIEW: ['PAID', 'IN_PROGRESS'],
  SUBMITTED:    ['UNDER_REVIEW'],
}

export const DOHA_DOC_KEYS = {
  original:   'admin_documents',
  translated: 'admin_translated_documents',
} as const

export type DohaDocCategory = keyof typeof DOHA_DOC_KEYS

export interface Option { key: string; ru: string; uz: string; en: string }

export const label = (o: Option | undefined, lang: string) =>
  !o ? '' : lang === 'uz' ? o.uz : lang === 'en' ? o.en : o.ru

// ── Language levels ─────────────────────────────────────────────────────────

// Levels for "which languages do you speak" (no "none": the language is picked)
export const LANGUAGE_LEVELS: Option[] = [
  { key: 'native',       ru: 'Родной',                uz: 'Ona tili',               en: 'Native' },
  { key: 'fluent',       ru: 'Свободно (C2)',         uz: 'Erkin (C2)',             en: 'Fluent (C2)' },
  { key: 'advanced',     ru: 'Продвинутый (C1)',      uz: 'Yuqori (C1)',            en: 'Advanced (C1)' },
  { key: 'intermediate', ru: 'Средний (B1–B2)',       uz: 'O\'rta (B1–B2)',         en: 'Intermediate (B1–B2)' },
  { key: 'beginner',     ru: 'Начальный (A1–A2)',     uz: 'Boshlang\'ich (A1–A2)',  en: 'Beginner (A1–A2)' },
]

// Levels for Arabic / English (adds "don't know")
export const TARGET_LEVELS: Option[] = [
  { key: 'none',         ru: 'Не знаю',               uz: 'Bilmayman',              en: 'None' },
  { key: 'beginner',     ru: 'Начальный (A1–A2)',     uz: 'Boshlang\'ich (A1–A2)',  en: 'Beginner (A1–A2)' },
  { key: 'intermediate', ru: 'Средний (B1–B2)',       uz: 'O\'rta (B1–B2)',         en: 'Intermediate (B1–B2)' },
  { key: 'advanced',     ru: 'Продвинутый (C1)',      uz: 'Yuqori (C1)',            en: 'Advanced (C1)' },
  { key: 'fluent',       ru: 'Свободно (C2)',         uz: 'Erkin (C2)',             en: 'Fluent (C2)' },
]

// Languages for "which languages do you speak" and "parents' language".
// Arabic and English levels are asked separately, so they are not in SPOKEN.
export const SPOKEN_LANGUAGES: Option[] = [
  { key: 'uzbek',   ru: 'Узбекский',   uz: 'O\'zbek tili',  en: 'Uzbek' },
  { key: 'russian', ru: 'Русский',     uz: 'Rus tili',      en: 'Russian' },
  { key: 'tajik',   ru: 'Таджикский',  uz: 'Tojik tili',    en: 'Tajik' },
  { key: 'kazakh',  ru: 'Казахский',   uz: 'Qozoq tili',    en: 'Kazakh' },
  { key: 'kyrgyz',  ru: 'Киргизский',  uz: 'Qirg\'iz tili', en: 'Kyrgyz' },
  { key: 'turkmen', ru: 'Туркменский', uz: 'Turkman tili',  en: 'Turkmen' },
  { key: 'turkish', ru: 'Турецкий',    uz: 'Turk tili',     en: 'Turkish' },
  { key: 'persian', ru: 'Персидский',  uz: 'Fors tili',     en: 'Persian' },
  { key: 'other',   ru: 'Другой',      uz: 'Boshqa',        en: 'Other' },
]

export const PARENT_LANGUAGES: Option[] = [
  ...SPOKEN_LANGUAGES.filter(l => l.key !== 'other'),
  { key: 'arabic',  ru: 'Арабский',    uz: 'Arab tili',     en: 'Arabic' },
  { key: 'english', ru: 'Английский',  uz: 'Ingliz tili',   en: 'English' },
  { key: 'other',   ru: 'Другой',      uz: 'Boshqa',        en: 'Other' },
]

// ── Quran memorisation ──────────────────────────────────────────────────────

export const QURAN_LEVELS: Option[] = [
  { key: 'none',     ru: 'Пока не заучивал',        uz: 'Hali yodlamagan',          en: 'Not yet' },
  { key: 'surahs',   ru: 'Несколько сур',           uz: 'Bir nechta sura',          en: 'A few surahs' },
  { key: 'juz_1_2',  ru: '1–2 джуза',               uz: '1–2 pora',                 en: '1–2 juz' },
  { key: 'juz_3_5',  ru: '3–5 джузов',              uz: '3–5 pora',                 en: '3–5 juz' },
  { key: 'juz_6_10', ru: '6–10 джузов',             uz: '6–10 pora',                en: '6–10 juz' },
  { key: 'juz_11_20',ru: '11–20 джузов',            uz: '11–20 pora',               en: '11–20 juz' },
  { key: 'juz_21_29',ru: '21–29 джузов',            uz: '21–29 pora',               en: '21–29 juz' },
  { key: 'hafiz',    ru: 'Весь Коран (хафиз)',      uz: 'To\'liq Qur\'on (hofiz)',  en: 'Whole Quran (hafiz)' },
]

// ── Family ──────────────────────────────────────────────────────────────────

export const MAX_SIBLINGS = 15
export const MAX_BIRTH_ORDER = 16

export const findOpt = (list: Option[], key: string | undefined | null) => list.find(o => o.key === key)

// ── Price ───────────────────────────────────────────────────────────────────

// One tariff for this school. Stored as service_package 'STANDARD' (existing enum value).
export const DOHA_PRICE_USD = 110
export const DOHA_FEATURES: Option[] = [
  { key: 'translation', ru: 'Перевод документов на арабский', uz: 'Hujjatlarni arab tiliga tarjima qilish', en: 'Document translation into Arabic' },
  { key: 'submission',  ru: 'Подача документов в школу',      uz: 'Maktabga hujjat topshirish',            en: 'Submission to the school' },
  { key: 'support',     ru: 'Личный менеджер на связи',       uz: 'Shaxsiy menejer aloqada',              en: 'Dedicated personal manager' },
]
