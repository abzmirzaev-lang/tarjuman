'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  CheckCircle2, ChevronLeft, Send, GraduationCap
} from 'lucide-react'
import { supabase } from '@/lib/supabase/client'
import type { AppLanguage } from '@/types'
import { SAUDI_PACKAGES, SAUDI_FEATURES } from '@/lib/saudiPackages'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

// ── Language options ──────────────────────────────────────────────────────────

const LANGUAGE_OPTIONS = [
  { key: 'arabic',   ru: 'Арабский',    uz: 'Arab tili',    en: 'Arabic' },
  { key: 'russian',  ru: 'Русский',     uz: 'Rus tili',     en: 'Russian' },
  { key: 'uzbek',    ru: 'Узбекский',   uz: 'O\'zbek tili', en: 'Uzbek' },
  { key: 'english',  ru: 'Английский',  uz: 'Ingliz tili',  en: 'English' },
  { key: 'kazakh',   ru: 'Казахский',   uz: 'Qozoq tili',   en: 'Kazakh' },
  { key: 'tajik',    ru: 'Таджикский',  uz: 'Tojik tili',   en: 'Tajik' },
  { key: 'turkish',  ru: 'Турецкий',    uz: 'Turk tili',    en: 'Turkish' },
  { key: 'french',   ru: 'Французский', uz: 'Fransuz tili', en: 'French' },
  { key: 'german',   ru: 'Немецкий',    uz: 'Nemis tili',   en: 'German' },
  { key: 'other',    ru: 'Другой',      uz: 'Boshqa',       en: 'Other' },
]

// ── Programs ─────────────────────────────────────────────────────────────────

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

// ── Styles ────────────────────────────────────────────────────────────────────

const INPUT = "w-full h-12 px-4 text-base border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all bg-white"
const SELECT = "w-full h-12 px-4 text-base border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all bg-white appearance-none"

// ── Helpers ───────────────────────────────────────────────────────────────────

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  )
}

function SectionHeader({ title, optional, lang }: { title: string; optional?: boolean; lang: string }) {
  const ru = lang === 'ru'; const uz = lang === 'uz'
  return (
    <div className="px-4 sm:px-6 py-3 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
      <p className="text-xs font-semibold text-muted uppercase tracking-wider">{title}</p>
      {optional && <span className="text-[11px] text-muted bg-gray-100 px-2 py-0.5 rounded-full">{ru ? 'Необязательно' : uz ? 'Ixtiyoriy' : 'Optional'}</span>}
    </div>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-3">{children}</div>
}

// ── Main component ────────────────────────────────────────────────────────────

interface AlQasimiaFormProps {
  degreeType: 'bachelor' | 'master'
  lang: AppLanguage
  user: any
  onBack: () => void
}

const PROGRAMS_TO_PICK = 2

// Same Standard ($79) / VIP ($99) packages as the Saudi anketa
type AqPackageId = 'STANDARD' | 'VIP'
const AQ_PACKAGE_IDS: AqPackageId[] = ['STANDARD', 'VIP']

export function AlQasimiaForm({ degreeType, lang, user, onBack }: AlQasimiaFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [appId, setAppId] = useState<string | null>(null)
  const [successModal, setSuccessModal] = useState(false)
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([])
  const [pkg, setPkg] = useState<AqPackageId | ''>('')
  const [showOffer, setShowOffer] = useState(false)

  const ru = lang === 'ru'
  const uz = lang === 'uz'
  const t = (ruText: string, uzText: string, enText: string) =>
    ru ? ruText : uz ? uzText : enText

  const [form, setForm] = useState({
    email: '',
    phone: '',
    extra_phone: '',
    social_media: '',
    nearest_airport: '',
    father_name: '',
    father_phone: '',
    mother_name: '',
    mother_phone: '',
    school_name: '',
    school_language: '',
    gpa: '',
    known_languages: '',
  })

  const setF = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  const programs = degreeType === 'bachelor' ? BACHELOR_PROGRAMS : MASTER_PROGRAMS

  // ── Validation ──────────────────────────────────────────────────────────────

  const validate = () => {
    const required: string[] = [
      form.email, form.phone, form.nearest_airport,
      form.father_name, form.father_phone,
      form.mother_name, form.mother_phone,
      form.school_name, form.school_language, form.gpa, form.known_languages,
    ]
    if (required.some(v => !v.trim())) {
      toast.error(t(
        'Заполните все обязательные поля',
        'Barcha majburiy maydonlarni to\'ldiring',
        'Fill all required fields'
      ))
      return false
    }
    if (!form.email.toLowerCase().trim().endsWith('@gmail.com')) {
      toast.error(t('Укажите Gmail адрес (@gmail.com)', 'Gmail manzil kiriting (@gmail.com)', 'Please enter a Gmail address (@gmail.com)'))
      return false
    }
    if (selectedPrograms.length !== PROGRAMS_TO_PICK) {
      toast.error(t('Выберите 2 факультета', '2 ta fakultet tanlang', 'Select 2 faculties'))
      return false
    }
    if (!pkg) {
      toast.error(t('Выберите пакет услуг', 'Xizmat paketini tanlang', 'Choose a service package'))
      return false
    }
    return true
  }

  const progLabel = (prog: Program) => ru ? prog.ru : uz ? prog.uz : prog.ar
  const progKey   = (prog: Program) => prog.ar

  const toggleProgram = (prog: Program) => {
    const key = progKey(prog)
    if (selectedPrograms.includes(key)) {
      setSelectedPrograms(p => p.filter(x => x !== key))
      return
    }
    if (selectedPrograms.length >= PROGRAMS_TO_PICK) {
      toast.error(t('Можно выбрать только 2 факультета', 'Faqat 2 ta fakultet tanlash mumkin', 'You can select only 2 faculties'))
      return
    }
    setSelectedPrograms(p => [...p, key])
  }

  // ── Submit ──────────────────────────────────────────────────────────────────

  // Validates the form and opens the public-offer modal; the application is
  // only saved once the client clicks "I accept" there.
  const handleSubmitClick = () => {
    if (!validate()) return
    setShowOffer(true)
  }

  const handleSubmit = async () => {
    if (!user || loading || !pkg) return
    if (!validate()) { setShowOffer(false); return }
    setLoading(true)
    try {
      const meta = user.user_metadata ?? {}
      const accountName: string = meta.full_name || meta.name || user.email || form.email

      const extraData = {
        university: 'Al Qasimia University',
        degree_type: degreeType,
        programs: selectedPrograms,
        package: pkg,
        package_price_usd: SAUDI_PACKAGES[pkg].priceUSD,
        email: form.email.trim(),
        mobile: form.phone,
        extra_phone: form.extra_phone,
        social_media: form.social_media,
        nearest_airport: form.nearest_airport,
        father: { name: form.father_name, phone: form.father_phone },
        mother: { name: form.mother_name, phone: form.mother_phone },
        school_name: form.school_name,
        school_language: form.school_language,
        gpa: form.gpa,
        known_languages: form.known_languages,
      }

      const { data: app, error: appErr } = await supabase
        .from('applications')
        .insert({
          user_id:            user.id,
          country:            'AE',
          service_package:    pkg,
          status:             'REGISTERED',
          full_name:          accountName,
          citizenship:        null,
          date_of_birth:      null,
          phone:              form.phone,
          telegram:           null,
          education_level:    degreeType,
          gender:             null,
          marital_status:     null,
          arabic_level:       null,
          english_level:      null,
          guardian_name:      form.father_name || null,
          guardian_phone:     form.father_phone || null,
          guardian_email:     null,
          selected_faculties: selectedPrograms.map(p => ({
            university_id:   'alqasimia',
            university_name: 'Al Qasimia University',
            faculty:         p,
          })),
          extra_data: extraData,
        })
        .select()
        .single()

      if (appErr) throw appErr
      setAppId(app.id)

      // Notify admin about new application
      fetch('/api/notifications/new-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: app.id }),
      }).catch(() => {})

      setSuccessModal(true)
    } catch (err: any) {
      toast.error(err.message || 'Error')
      setLoading(false)
    }
  }

  const phonePlaceholder = '+998901234567'
  const latinHint = t('Латинскими буквами', 'Lotin harflarida', 'In Latin letters')

  // ── RENDER ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#1B4332] rounded-xl flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted leading-none">{t('Заявка в', 'Ariza:', 'Application to')}</p>
              <p className="text-sm font-bold text-ink leading-tight">Al Qasimia University</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#1B4332] bg-[#1B4332]/10 px-3 py-1 rounded-full">
            {degreeType === 'bachelor' ? t('Бакалавриат', 'Bakalavr', 'Bachelor') : t('Магистратура', 'Magistratura', "Master's")}
          </span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 pb-32">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-ink">{t('Анкета', 'Anketa', 'Application form')}</h1>
            <p className="text-muted mt-1 text-sm">{t('Заполните поля и выберите 2 факультета', 'Maydonlarni to\'ldiring va 2 ta fakultet tanlang', 'Fill in the fields and choose 2 faculties')}</p>
          </div>

          {/* Контакты */}
          <Card>
            <SectionHeader title={t('Контакты', 'Aloqa', 'Contacts')} lang={lang} />
            <div className="p-4 sm:p-6 space-y-4">
              <Field label="Gmail" required>
                <input type="email" value={form.email} onChange={e => setF('email', e.target.value)}
                  placeholder="example@gmail.com" className={INPUT} />
              </Field>
              <Field label={t('Номер телефона', 'Telefon raqami', 'Phone number')} required>
                <input type="tel" value={form.phone} onChange={e => setF('phone', e.target.value)}
                  placeholder={phonePlaceholder} className={INPUT} />
              </Field>
              <Field label={t('Дополнительный номер', 'Qo\'shimcha raqam', 'Additional number')}>
                <input type="tel" value={form.extra_phone} onChange={e => setF('extra_phone', e.target.value)}
                  placeholder={phonePlaceholder} className={INPUT} />
              </Field>
              <Field label="Instagram / Facebook">
                <input value={form.social_media} onChange={e => setF('social_media', e.target.value)}
                  placeholder={t('@username или ссылка', '@username yoki havola', '@username or link')} className={INPUT} />
              </Field>
              <Field label={t('Ближайший аэропорт', 'Eng yaqin aeroport', 'Nearest airport')} required>
                <input value={form.nearest_airport} onChange={e => setF('nearest_airport', e.target.value)}
                  placeholder={t('Ташкент (TAS)', 'Toshkent (TAS)', 'Tashkent (TAS)')} className={INPUT} />
              </Field>
            </div>
          </Card>

          {/* Родители */}
          <Card>
            <SectionHeader title={t('Родители', 'Ota-ona', 'Parents')} lang={lang} />
            <div className="p-4 sm:p-6 space-y-4">
              <Field label={t('Фамилия и имя отца (на английском)', 'Otasining familiyasi va ismi (inglizcha)', "Father's last and first name (in English)")} required>
                <input value={form.father_name} onChange={e => setF('father_name', e.target.value)}
                  placeholder="Karimov Akmal" className={INPUT} />
                <p className="text-xs text-muted mt-1">{latinHint}</p>
              </Field>
              <Field label={t('Номер отца', 'Otasining raqami', "Father's phone")} required>
                <input type="tel" value={form.father_phone} onChange={e => setF('father_phone', e.target.value)}
                  placeholder={phonePlaceholder} className={INPUT} />
              </Field>
              <Field label={t('Фамилия и имя матери (на английском)', 'Onasining familiyasi va ismi (inglizcha)', "Mother's last and first name (in English)")} required>
                <input value={form.mother_name} onChange={e => setF('mother_name', e.target.value)}
                  placeholder="Karimova Dilnoza" className={INPUT} />
                <p className="text-xs text-muted mt-1">{latinHint}</p>
              </Field>
              <Field label={t('Номер матери', 'Onasining raqami', "Mother's phone")} required>
                <input type="tel" value={form.mother_phone} onChange={e => setF('mother_phone', e.target.value)}
                  placeholder={phonePlaceholder} className={INPUT} />
              </Field>
            </div>
          </Card>

          {/* Образование */}
          <Card>
            <SectionHeader title={t('Образование', 'Ta\'lim', 'Education')} lang={lang} />
            <div className="p-4 sm:p-6 space-y-4">
              <Field label={t('Название школы, где учились', 'O\'qigan maktabingiz nomi', 'Name of your school')} required>
                <input value={form.school_name} onChange={e => setF('school_name', e.target.value)} className={INPUT} />
              </Field>
              <Field label={t('Язык обучения', 'O\'qitish tili', 'Language of instruction')} required>
                <select value={form.school_language} onChange={e => setF('school_language', e.target.value)} className={SELECT}>
                  <option value="">{t('Выберите...', 'Tanlang...', 'Select...')}</option>
                  {LANGUAGE_OPTIONS.map(opt => (
                    <option key={opt.key} value={opt.en}>{ru ? opt.ru : uz ? opt.uz : opt.en}</option>
                  ))}
                </select>
              </Field>
              <Field label={t('Средний балл (GPA)', 'O\'rtacha ball (GPA)', 'GPA / average grade')} required>
                <input value={form.gpa} onChange={e => setF('gpa', e.target.value)}
                  placeholder="4.5 / 5.0" className={INPUT} />
              </Field>

              {/* Языки */}
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">
                  {t('Какие языки знаете?', 'Qanday tillarni bilasiz?', 'Languages you know')}
                  <span className="text-red-400 ml-1">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.map(opt => {
                    const label = ru ? opt.ru : uz ? opt.uz : opt.en
                    const selected = form.known_languages.split(',').map(s => s.trim()).filter(Boolean).includes(opt.key)
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          const current = form.known_languages.split(',').map(s => s.trim()).filter(Boolean)
                          const next = selected ? current.filter(k => k !== opt.key) : [...current, opt.key]
                          setF('known_languages', next.join(', '))
                        }}
                        className={cn(
                          'px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 select-none',
                          selected
                            ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-sm'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-[#1B4332] hover:text-[#1B4332]'
                        )}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </Card>

          {/* Факультеты */}
          <Card>
            <SectionHeader
              title={t('Выберите 2 факультета', '2 ta fakultet tanlang', 'Choose 2 faculties')}
              lang={lang}
            />
            <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-3">
              <p className="text-xs text-amber-700">
                {t('Отметьте 2 факультета, на которые хотите подать.', 'Ariza topshirmoqchi bo\'lgan 2 ta fakultetni belgilang.', 'Mark the 2 faculties you want to apply to.')}
              </p>
              <span className="text-xs font-bold text-amber-700 shrink-0">{selectedPrograms.length}/{PROGRAMS_TO_PICK}</span>
            </div>
            <div className="p-4 grid grid-cols-1 gap-2">
              {programs.map(prog => {
                const key = progKey(prog)
                const selected = selectedPrograms.includes(key)
                return (
                  <button key={key} type="button" onClick={() => toggleProgram(prog)}
                    className={cn(
                      'flex items-center gap-3 p-4 rounded-xl border-2 transition-all w-full text-left',
                      selected ? 'bg-[#1B4332]/5 border-[#1B4332]/30 text-[#1B4332]' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-ink'
                    )}
                  >
                    <span className={cn(
                      'w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all',
                      selected ? 'bg-[#1B4332] border-[#1B4332]' : 'border-gray-300'
                    )}>
                      {selected && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </span>
                    <div className="flex-1">
                      <span className="text-base font-medium block">{progLabel(prog)}</span>
                      <span className="text-xs text-muted" dir="rtl">{prog.ar}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Пакет услуг */}
          <Card>
            <SectionHeader title={t('Выберите пакет услуг', 'Xizmat paketini tanlang', 'Choose a service package')} lang={lang} />
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AQ_PACKAGE_IDS.map(id => {
                const p = SAUDI_PACKAGES[id]
                const isSelected = pkg === id
                return (
                  <button key={id} type="button" onClick={() => setPkg(id)}
                    className={cn(
                      'text-left rounded-2xl border-2 p-4 transition-all',
                      isSelected ? 'border-[#1B4332] bg-[#1B4332]/5 shadow-md' : 'border-gray-100 bg-white hover:border-gray-200'
                    )}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={cn('w-4 h-4 rounded-full border-2 flex items-center justify-center',
                          isSelected ? 'border-[#1B4332] bg-[#1B4332]' : 'border-gray-300')}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span className="font-bold text-ink">{ru ? p.name_ru : uz ? p.name_uz : p.name_en}</span>
                      </div>
                      <span className="text-2xl font-bold text-ink">${p.priceUSD}</span>
                    </div>
                    <p className="text-xs text-muted mb-3">{ru ? p.tagline_ru : uz ? p.tagline_uz : p.tagline_en}</p>
                    <div className="space-y-1.5">
                      {SAUDI_FEATURES.filter(f => p.features[f.key]).map(f => (
                        <div key={f.key} className="flex items-center gap-2 text-xs text-ink">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                          {ru ? f.label_ru : uz ? f.label_uz : f.label_en}
                        </div>
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Nav */}
          <div className="flex gap-3 mt-6">
            <button type="button" onClick={onBack} className="flex items-center justify-center gap-1.5 px-4 py-3.5 bg-white border border-gray-200 text-ink text-sm font-medium rounded-xl hover:bg-gray-50 transition-all shrink-0">
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t('Назад', 'Orqaga', 'Back')}</span>
            </button>
            <button type="button" onClick={handleSubmitClick} disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#1B4332] text-white text-sm font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all shadow-sm disabled:opacity-60">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><Send className="w-4 h-4" /> {t('Отправить заявку', 'Arizani yuborish', 'Submit application')}</>}
            </button>
          </div>
        </motion.div>
      </div>

      {/* ── Public offer confirmation modal ── */}
      {showOffer && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 py-6"
          onClick={() => !loading && setShowOffer(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl border border-[#ECE6D6] shadow-modal max-h-[85vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-[#1B4332] to-[#2F6B53] shrink-0" />
            <div className="p-6 sm:p-7 overflow-y-auto">
              <h2 className="text-xl font-bold text-ink mb-3">
                {t('ПУБЛИЧНАЯ ОФЕРТА', 'OMMAVIY OFERTA', 'PUBLIC OFFER')}
              </h2>
              <p className="text-sm text-ink leading-relaxed mb-4">
                {t(
                  'Отправляя заявку и производя оплату услуг TARJUMAN EDU, вы подтверждаете, что ознакомились с условиями и полностью принимаете их:',
                  'Ariza yuborib va TARJUMAN EDU xizmatlari uchun to\'lov qilib, siz shartlar bilan tanishganingizni va ularni to\'liq qabul qilishingizni tasdiqlaysiz:',
                  'By submitting an application and paying for TARJUMAN EDU services, you confirm that you have read the terms and fully accept them:'
                )}
              </p>
              <ol className="space-y-3 text-sm text-ink leading-relaxed list-decimal list-outside pl-5">
                {[
                  [
                    t('Отсутствие возврата средств.', 'Pul qaytarilmaydi.', 'No refunds.'),
                    t(
                      'После оплаты и начала оказания услуги денежные средства возврату не подлежат.',
                      'To\'lov qilingandan va xizmat ko\'rsatish boshlangandan so\'ng pul qaytarilmaydi.',
                      'Once payment is made and the service has started, the funds are non-refundable.'
                    ),
                  ],
                  [
                    t('Отсутствие гарантии поступления.', 'Qabul kafolatlanmaydi.', 'No guarantee of admission.'),
                    t(
                      'TARJUMAN EDU не гарантирует зачисление в университет. Решение о приёме или отказе принимает исключительно университет.',
                      'TARJUMAN EDU universitetga qabul qilinishni kafolatlamaydi. Qabul qilish yoki rad etish to\'g\'risidagi qarorni faqat universitet qabul qiladi.',
                      'TARJUMAN EDU does not guarantee enrollment at the university. The decision to admit or reject is made solely by the university.'
                    ),
                  ],
                  [
                    t('Срок подачи заявки.', 'Ariza topshirish muddati.', 'Application submission date.'),
                    t(
                      'Ваша заявка будет подана после официального открытия приёма документов университетом. Предполагаемая дата открытия — 17 января 2027 года (ориентировочно). Дата может измениться по решению университета.',
                      'Arizangiz universitet hujjat qabulini rasman ochganidan so\'ng topshiriladi. Taxminiy ochilish sanasi — 2027-yil 17-yanvar (taxminan). Sana universitet qaroriga ko\'ra o\'zgarishi mumkin.',
                      'Your application will be submitted after the university officially opens admissions. The expected opening date is January 17, 2027 (approximate). The date may change at the university\'s discretion.'
                    ),
                  ],
                  [
                    t('Согласие с условиями.', 'Shartlarga rozilik.', 'Acceptance of terms.'),
                    t(
                      'Отправка заявки и оплата услуг означают ваше согласие со всеми перечисленными условиями.',
                      'Ariza yuborish va xizmatlar uchun to\'lov qilish yuqoridagi barcha shartlarga roziligingizni bildiradi.',
                      'Submitting an application and paying for the services constitute your agreement to all of the above terms.'
                    ),
                  ],
                ].map(([title, text], i) => (
                  <li key={i}><span className="font-semibold">{title}</span> {text}</li>
                ))}
              </ol>
              <p className="text-sm text-ink font-medium mt-5">
                {t('Благодарим за доверие к TARJUMAN EDU!', 'TARJUMAN EDU\'ga bildirgan ishonchingiz uchun rahmat!', 'Thank you for trusting TARJUMAN EDU!')}
              </p>
            </div>
            <div className="p-5 sm:p-6 border-t border-[#ECE6D6] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
              <button type="button" onClick={() => setShowOffer(false)} disabled={loading}
                className="flex-1 h-12 rounded-xl border-2 border-[#E7E1D3] text-sm font-semibold text-ink hover:border-[#1B4332]/30 transition-all disabled:opacity-60">
                {t('Отмена', 'Bekor qilish', 'Cancel')}
              </button>
              <button type="button" onClick={handleSubmit} disabled={loading}
                className="flex-1 h-14 sm:h-12 flex items-center justify-center gap-2 rounded-xl text-white text-base sm:text-sm font-bold sm:font-semibold shadow-md transition-all disabled:opacity-60 hover:-translate-y-0.5"
                style={{ background: '#1B4332' }}>
                {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {t('Принимаю', 'Qabul qilaman', 'I accept')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success modal */}
      {successModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-ink mb-2">{t('Заявка принята!', 'Ariza qabul qilindi!', 'Application accepted!')}</h3>
            <p className="text-muted text-sm leading-relaxed mb-4">
              {t(
                'Ваша заявка в Al Qasimia University принята. Менеджер скоро свяжется с вами.',
                "Al Qasimia University uchun arizangiz qabul qilindi. Menejer tez orada siz bilan bog'lanadi.",
                'Your application to Al Qasimia University has been received. A manager will contact you soon.'
              )}
            </p>
            <a
              href="https://t.me/TARJUMAN_EDU"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#229ED9] text-white font-semibold hover:bg-[#1a8fc4] transition-colors mb-3"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.17 13.37l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.978.189z"/>
              </svg>
              {t('Написать менеджеру в Telegram', 'Menejerga Telegram\'da yozish', 'Message manager on Telegram')}
            </a>
            <a
              href="https://t.me/tarjumanedu"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-gray-200 text-ink text-sm font-medium hover:bg-gray-50 transition-colors mb-3"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.17 13.37l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.978.189z"/>
              </svg>
              {t('Подписаться на канал @tarjumanedu', '@tarjumanedu kanaliga obuna bo\'lish', 'Subscribe to @tarjumanedu')}
            </a>
            <button
              onClick={() => router.push(`/dashboard?app=${appId}`)}
              className="w-full py-3 rounded-xl border border-border text-muted text-sm font-medium hover:bg-surface transition-colors"
            >
              {t('Перейти в личный кабинет', "Shaxsiy kabinetga o'tish", 'Go to Dashboard')}
            </button>
          </motion.div>
        </div>
      )}

    </div>
  )
}
