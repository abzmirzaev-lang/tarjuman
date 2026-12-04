// Al Qasimia University faculties offered on the anketa. Shared by the form,
// the public submit route and the admin board.

export interface Program {
  ar: string
  ru: string
  uz: string
}

export const BACHELOR_PROGRAMS: Program[] = [
  { ar: 'تفسير وعلوم القرآن',        ru: 'Толкование и науки Корана',        uz: 'Tafsir va Qur\'on fanlari' },
  { ar: 'اللغة العربية وآدابها',      ru: 'Арабский язык и литература',       uz: 'Arab tili va adabiyoti' },
  { ar: 'الإعلام',                    ru: 'Медиа и журналистика',              uz: 'Media va jurnalistika' },
  { ar: 'الاقتصاد',                   ru: 'Экономика',                         uz: 'Iqtisodiyot' },
  { ar: 'أصول الدين',                 ru: 'Основы религии (Акыда)',            uz: 'Din asoslari (Aqida)' },
  { ar: 'الفقه وأصوله',               ru: 'Исламское право (Фикх)',            uz: 'Islom huquqi (Fiqh)' },
  { ar: 'الحضارة والتاريخ الإسلامي',  ru: 'Исламская цивилизация и история',   uz: 'Islom sivilizatsiyasi va tarixi' },
  { ar: 'القراءات',                   ru: 'Чтение Корана (Кираат)',            uz: 'Qur\'on qiroati (Qiroat)' },
]

export const MASTER_PROGRAMS: Program[] = [
  { ar: 'اللغة العربية وآدابها', ru: 'Арабский язык и литература', uz: 'Arab tili va adabiyoti' },
  { ar: 'الفقه وأصوله',          ru: 'Исламское право (Фикх)',     uz: 'Islom huquqi (Fiqh)' },
  { ar: 'التفسير والحديث',        ru: 'Тафсир и хадисоведение',    uz: 'Tafsir va hadis ilmi' },
]
