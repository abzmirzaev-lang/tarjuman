'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  CheckCircle2, Send, Mail, Phone, MapPin, Users, Languages, BookOpen,
  Home, Minus, Plus, X, User, ChevronLeft, MessageCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { useLanguage } from '@/hooks/useLanguage'
import type { AppLanguage } from '@/types'
import { cn } from '@/lib/utils'
import { SAUDI_PACKAGES, SAUDI_FEATURES } from '@/lib/saudiPackages'
import {
  SOHA_SCHOOL, SPOKEN_LANGUAGES, PARENT_LANGUAGES, LANGUAGE_LEVELS, TARGET_LEVELS,
  QURAN_LEVELS, MAX_SIBLINGS, label, type Option,
} from '@/lib/sohaSchool'

// ── Styles ────────────────────────────────────────────────────────────────────

const GREEN = '#1B4332'
const INPUT = 'w-full h-12 px-4 text-base border border-[#E7E1D3] rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-4 focus:ring-[#1B4332]/10 transition-all bg-white placeholder:text-muted/70'
const TEXTAREA = 'w-full px-4 py-3 text-base border border-[#E7E1D3] rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-4 focus:ring-[#1B4332]/10 transition-all bg-white resize-y placeholder:text-muted/70'

const GMAIL_RE = /^[^\s@]+@gmail\.com$/i
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/

type PkgId = 'STANDARD' | 'VIP'
const PKG_IDS: PkgId[] = ['STANDARD', 'VIP']

// ── Small building blocks ─────────────────────────────────────────────────────

function Section({ n, icon: Icon, title, hint, children }: {
  n: string; icon: any; title: string; hint?: string; children: React.ReactNode
}) {
  return (
    <section className="bg-white rounded-2xl border border-[#ECE6D6] shadow-sm overflow-hidden mb-4">
      <div className="px-5 sm:px-6 py-4 border-b border-[#F1ECE0] flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl bg-[#1B4332]/8 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-[#1B4332]" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#8A6116] uppercase tracking-wider">{n}</p>
          <h2 className="text-base font-bold text-ink leading-tight">{title}</h2>
        </div>
      </div>
      <div className="p-5 sm:p-6 space-y-5">
        {hint && <p className="text-sm text-muted -mt-1">{hint}</p>}
        {children}
      </div>
    </section>
  )
}

function Field({ num, label, required, hint, children }: {
  num?: number; label: string; required?: boolean; hint?: string; children: React.ReactNode
}) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-semibold text-ink mb-2">
        {num != null && (
          <span className="w-6 h-6 rounded-full bg-[#1B4332] text-white text-[11px] font-bold flex items-center justify-center shrink-0">{num}</span>
        )}
        <span>{label}{required && <span className="text-red-400 ml-0.5">*</span>}</span>
      </label>
      {children}
      {hint && <p className="text-xs text-muted mt-1.5">{hint}</p>}
    </div>
  )
}

// Pill-style single choice (levels, Quran, etc.)
function Pills({ options, value, onChange, lang, cols }: {
  options: Option[]; value: string; onChange: (k: string) => void; lang: string; cols?: string
}) {
  return (
    <div className={cn('grid gap-2', cols ?? 'grid-cols-2 sm:grid-cols-3')}>
      {options.map(o => {
        const on = value === o.key
        return (
          <button key={o.key} type="button" onClick={() => onChange(o.key)} aria-pressed={on}
            className={cn(
              'min-h-11 px-3 py-2 rounded-xl border-2 text-sm font-medium transition-all text-center leading-tight',
              on ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm' : 'border-[#ECE6D6] bg-white text-ink hover:border-[#1B4332]/40'
            )}>
            {label(o, lang)}
          </button>
        )
      })}
    </div>
  )
}

// Multi-select chips
function Chips({ options, selected, onToggle, lang }: {
  options: Option[]; selected: string[]; onToggle: (k: string) => void; lang: string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => {
        const on = selected.includes(o.key)
        return (
          <button key={o.key} type="button" onClick={() => onToggle(o.key)} aria-pressed={on}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-sm font-medium border transition-all select-none',
              on ? 'bg-[#1B4332] text-white border-[#1B4332] shadow-sm' : 'bg-white text-gray-600 border-[#E7E1D3] hover:border-[#1B4332] hover:text-[#1B4332]'
            )}>
            {on && <CheckCircle2 className="w-4 h-4" />}
            {label(o, lang)}
          </button>
        )
      })}
    </div>
  )
}

function Stepper({ value, onChange, min, max, title }: {
  value: number; onChange: (n: number) => void; min: number; max: number; title: string
}) {
  return (
    <div className="flex-1 rounded-xl border border-[#E7E1D3] bg-white px-3 py-2.5">
      <p className="text-xs text-muted mb-1.5">{title}</p>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}
          aria-label="−" className="w-9 h-9 rounded-lg border border-[#E7E1D3] flex items-center justify-center text-ink disabled:opacity-30 hover:bg-[#F5F1E8]">
          <Minus className="w-4 h-4" />
        </button>
        <span className="text-xl font-bold text-ink tabular-nums">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}
          aria-label="+" className="w-9 h-9 rounded-lg border border-[#E7E1D3] flex items-center justify-center text-ink disabled:opacity-30 hover:bg-[#F5F1E8]">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

interface SpokenLang { key: string; level: string; name: string }

export default function ApplySohaPage() {
  const [lang, setLang] = useLanguage()
  const ru = lang === 'ru'; const uz = lang === 'uz'
  const t = (r: string, u: string, e: string) => (ru ? r : uz ? u : e)
  const school = ru ? SOHA_SCHOOL.ru : uz ? SOHA_SCHOOL.uz : SOHA_SCHOOL.en

  const [form, setForm] = useState({
    full_name: '', email: '', whatsapp: '', extra_phone: '', address: '',
    arabic_level: '', english_level: '', quran_level: '', quran_note: '',
    parent_language_other: '',
  })
  const setF = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  const [brothers, setBrothers] = useState(0)
  const [sisters, setSisters] = useState(0)
  const [birthOrder, setBirthOrder] = useState(0) // 0 = not chosen
  const [languages, setLanguages] = useState<SpokenLang[]>([])
  const [parentLangs, setParentLangs] = useState<string[]>([])
  const [pkg, setPkg] = useState<PkgId | ''>('')
  const [honeypot, setHoneypot] = useState('')

  const [loading, setLoading] = useState(false)
  const [showOffer, setShowOffer] = useState(false)
  const [done, setDone] = useState(false)

  const childrenTotal = brothers + sisters + 1
  // Keep birth order inside the family size when siblings change
  const order = birthOrder > childrenTotal ? 0 : birthOrder

  const toggleLanguage = (key: string) =>
    setLanguages(ls => ls.some(l => l.key === key) ? ls.filter(l => l.key !== key) : [...ls, { key, level: '', name: '' }])
  const patchLanguage = (key: string, patch: Partial<SpokenLang>) =>
    setLanguages(ls => ls.map(l => l.key === key ? { ...l, ...patch } : l))
  const toggleParentLang = (key: string) =>
    setParentLangs(ls => ls.includes(key) ? ls.filter(k => k !== key) : [...ls, key])

  // Progress: 10 questions + name + package
  const progress = useMemo(() => {
    const checks = [
      form.full_name.trim().length >= 3,
      GMAIL_RE.test(form.email.trim()),
      PHONE_RE.test(form.whatsapp.trim()),
      true, // second number is optional
      form.address.trim().length > 0,
      order > 0,
      languages.length > 0 && languages.every(l => l.level && (l.key !== 'other' || l.name.trim())),
      !!form.arabic_level,
      !!form.english_level,
      !!form.quran_level,
      parentLangs.length > 0 && (!parentLangs.includes('other') || form.parent_language_other.trim().length > 0),
      !!pkg,
    ]
    return Math.round((checks.filter(Boolean).length / checks.length) * 100)
  }, [form, order, languages, parentLangs, pkg])

  const orderLabel = (n: number) =>
    ru ? `${n}-й` : uz ? `${n}-farzand` : n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`

  const validate = () => {
    const err = (m: string) => { toast.error(m); return false }
    if (form.full_name.trim().length < 3) return err(t('Укажите ФИО ученика', 'O\'quvchining F.I.Sh.ni kiriting', 'Enter the student\'s full name'))
    if (!GMAIL_RE.test(form.email.trim())) return err(t('Укажите почту Gmail (@gmail.com)', 'Gmail manzilini kiriting (@gmail.com)', 'Enter a Gmail address (@gmail.com)'))
    if (!PHONE_RE.test(form.whatsapp.trim())) return err(t('Укажите номер WhatsApp', 'WhatsApp raqamini kiriting', 'Enter your WhatsApp number'))
    if (form.extra_phone.trim() && !PHONE_RE.test(form.extra_phone.trim())) return err(t('Проверьте второй номер', 'Ikkinchi raqamni tekshiring', 'Check the second number'))
    if (!form.address.trim()) return err(t('Укажите полный адрес проживания', 'To\'liq yashash manzilini kiriting', 'Enter your full home address'))
    if (!order) return err(t('Укажите, каким по счёту ребёнком он является в семье', 'Oilada nechanchi farzand ekanini belgilang', 'Choose the child\'s birth order'))
    if (!languages.length) return err(t('Выберите языки, которыми владеет ученик', 'O\'quvchi biladigan tillarni tanlang', 'Choose the languages the student speaks'))
    if (languages.some(l => !l.level)) return err(t('Укажите уровень для каждого языка', 'Har bir til uchun darajani tanlang', 'Choose a level for each language'))
    if (languages.some(l => l.key === 'other' && !l.name.trim())) return err(t('Напишите название другого языка', 'Boshqa til nomini yozing', 'Name the other language'))
    if (!form.arabic_level) return err(t('Выберите уровень арабского', 'Arab tili darajasini tanlang', 'Choose the Arabic level'))
    if (!form.english_level) return err(t('Выберите уровень английского', 'Ingliz tili darajasini tanlang', 'Choose the English level'))
    if (!form.quran_level) return err(t('Укажите, сколько знает из Корана наизусть', 'Qur\'ondan qancha yod bilishini belgilang', 'Choose how much of the Quran is memorised'))
    if (!parentLangs.length) return err(t('Выберите язык общения родителей', 'Ota-onaning muloqot tilini tanlang', 'Choose the parents\' language'))
    if (parentLangs.includes('other') && !form.parent_language_other.trim()) return err(t('Напишите язык родителей', 'Ota-ona tilini yozing', 'Name the parents\' language'))
    if (!pkg) return err(t('Выберите пакет услуг', 'Xizmat paketini tanlang', 'Choose a service package'))
    return true
  }

  const handleSubmitClick = () => { if (validate()) setShowOffer(true) }

  const handleSubmit = async () => {
    if (loading || !validate()) return
    setLoading(true)
    try {
      const res = await fetch('/api/apply-soha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          brothers, sisters, birth_order: order,
          languages: languages.map(l => ({ key: l.key, level: l.level, name: l.key === 'other' ? l.name : undefined })),
          parent_languages: parentLangs,
          package: pkg,
          lang,
          website: honeypot,
        }),
      })
      if (!res.ok) {
        throw new Error(res.status === 429
          ? t('Слишком много попыток, попробуйте позже', 'Juda ko\'p urinish, keyinroq urinib ko\'ring', 'Too many attempts, try again later')
          : t('Проверьте поля анкеты и попробуйте ещё раз', 'Anketa maydonlarini tekshirib, qayta urinib ko\'ring', 'Check the form fields and try again'))
      }
      setShowOffer(false)
      setDone(true)
    } catch (e: any) {
      toast.error(e.message || 'Error')
    }
    setLoading(false)
  }

  const phonePh = '+998 90 123 45 67'
  const spokenAvailable = SPOKEN_LANGUAGES

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur border-b border-[#ECE6D6] sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: GREEN }} aria-label="TARJUMAN EDU">
              <BookOpen className="w-5 h-5 text-white" />
            </Link>
            <div className="min-w-0">
              <p className="text-xs text-muted leading-none">{t('Заявка в', 'Ariza:', 'Application to')}</p>
              <p className="text-sm font-bold text-ink leading-tight truncate">{school}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-[#F5F1E8] rounded-full p-1 shrink-0">
            {(['ru', 'uz', 'en'] as AppLanguage[]).map(l => (
              <button key={l} type="button" onClick={() => setLang(l)}
                className={cn('px-2.5 h-7 rounded-full text-xs font-semibold uppercase transition-all',
                  lang === l ? 'bg-white text-[#1B4332] shadow-sm' : 'text-muted hover:text-ink')}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="h-1 bg-[#F1ECE0]">
          <div className="h-full bg-gradient-to-r from-[#1B4332] to-[#2F6B53] transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 pb-32">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {/* Hero */}
          <div className="relative overflow-hidden rounded-3xl mb-6 p-6 sm:p-8 text-white" style={{ background: `linear-gradient(135deg, ${GREEN} 0%, #2F6B53 100%)` }}>
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute -right-4 bottom-0 w-24 h-24 rounded-full bg-[#C9922A]/20" />
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E9C77B] mb-2">TARJUMAN EDU</p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{t('Анкета для поступления', 'Qabul uchun anketa', 'Admission form')}</h1>
            <p className="text-white/80 mt-1 text-base">{school}</p>
            <p className="text-white/70 mt-4 text-sm">
              {t('Заполнение займёт около 3 минут. Поля со звёздочкой обязательны.',
                 'To\'ldirish taxminan 3 daqiqa oladi. Yulduzchali maydonlar majburiy.',
                 'It takes about 3 minutes. Fields with an asterisk are required.')}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold bg-white/10 rounded-full px-3 py-1.5">
              {t('Заполнено', 'To\'ldirildi', 'Completed')}: {progress}%
            </div>
          </div>

          {/* Student + contacts */}
          <Section n={t('Шаг 1', '1-qadam', 'Step 1')} icon={User} title={t('Ученик и контакты', 'O\'quvchi va aloqa', 'Student and contacts')}>
            <Field label={t('ФИО ученика (как в паспорте)', 'O\'quvchining F.I.Sh. (pasportdagidek)', 'Student\'s full name (as in passport)')} required
              hint={t('Латинскими буквами', 'Lotin harflarida', 'In Latin letters')}>
              <input value={form.full_name} onChange={e => setF('full_name', e.target.value)} placeholder="Karimov Akmal" className={INPUT} maxLength={200} autoComplete="name" />
            </Field>
            {/* Honeypot for bots: hidden from people */}
            <input type="text" name="website" value={honeypot} onChange={e => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <Field num={1} label={t('Почта Gmail', 'Gmail pochta', 'Gmail address')} required>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
                <input type="email" value={form.email} onChange={e => setF('email', e.target.value)} placeholder="example@gmail.com" className={cn(INPUT, 'pl-11')} maxLength={200} autoComplete="email" />
              </div>
            </Field>
            <Field num={2} label={t('Номер WhatsApp', 'WhatsApp raqami', 'WhatsApp number')} required>
              <div className="relative">
                <MessageCircle className="w-4 h-4 text-[#25D366] absolute left-4 top-1/2 -translate-y-1/2" />
                <input type="tel" value={form.whatsapp} onChange={e => setF('whatsapp', e.target.value)} placeholder={phonePh} className={cn(INPUT, 'pl-11')} maxLength={20} autoComplete="tel" />
              </div>
            </Field>
            <Field num={3} label={t('Второй номер', 'Ikkinchi raqam', 'Second number')}
              hint={t('Необязательно: номер родителя или другой номер для связи', 'Ixtiyoriy: ota-ona yoki boshqa aloqa raqami', 'Optional: a parent\'s or another contact number')}>
              <div className="relative">
                <Phone className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
                <input type="tel" value={form.extra_phone} onChange={e => setF('extra_phone', e.target.value)} placeholder={phonePh} className={cn(INPUT, 'pl-11')} maxLength={20} />
              </div>
            </Field>
            <Field num={4} label={t('Полный адрес проживания', 'To\'liq yashash manzili', 'Full home address')} required
              hint={t('Страна, область, город/район, улица, дом', 'Davlat, viloyat, shahar/tuman, ko\'cha, uy', 'Country, region, city/district, street, house')}>
              <div className="relative">
                <MapPin className="w-4 h-4 text-muted absolute left-4 top-4" />
                <textarea value={form.address} onChange={e => setF('address', e.target.value)} rows={3} maxLength={500}
                  placeholder={t('Узбекистан, Ферганская обл., г. Фергана, ул. Мустакиллик, 12', 'O\'zbekiston, Farg\'ona vil., Farg\'ona sh., Mustaqillik ko\'ch., 12', 'Uzbekistan, Fergana region, Fergana, Mustaqillik st. 12')}
                  className={cn(TEXTAREA, 'pl-11')} />
              </div>
            </Field>
          </Section>

          {/* Family */}
          <Section n={t('Шаг 2', '2-qadam', 'Step 2')} icon={Home} title={t('Семья', 'Oila', 'Family')}>
            <Field num={5} label={t('Сколько у него братьев и сестёр, и какой он по счёту в семье?', 'Nechta aka-uka va opa-singlisi bor, oilada nechanchi farzand?', 'How many brothers and sisters, and what is his birth order?')} required>
              <div className="flex gap-3">
                <Stepper title={t('Братья', 'Aka-ukalar', 'Brothers')} value={brothers} onChange={setBrothers} min={0} max={MAX_SIBLINGS} />
                <Stepper title={t('Сёстры', 'Opa-singillar', 'Sisters')} value={sisters} onChange={setSisters} min={0} max={MAX_SIBLINGS} />
              </div>
              <p className="text-xs text-muted mt-4 mb-2">
                {t(`Всего детей в семье: ${childrenTotal}. Каким по счёту родился ученик?`,
                   `Oiladagi farzandlar soni: ${childrenTotal}. O'quvchi nechanchi farzand?`,
                   `Children in the family: ${childrenTotal}. Which child is the student?`)}
              </p>
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: childrenTotal }, (_, i) => i + 1).map(n => (
                  <button key={n} type="button" onClick={() => setBirthOrder(n)} aria-pressed={order === n}
                    className={cn('min-w-12 h-11 px-3 rounded-xl border-2 text-sm font-semibold transition-all',
                      order === n ? 'border-[#1B4332] bg-[#1B4332] text-white shadow-sm' : 'border-[#ECE6D6] bg-white text-ink hover:border-[#1B4332]/40')}>
                    {orderLabel(n)}
                  </button>
                ))}
              </div>
            </Field>
          </Section>

          {/* Languages */}
          <Section n={t('Шаг 3', '3-qadam', 'Step 3')} icon={Languages} title={t('Языки', 'Tillar', 'Languages')}>
            <Field num={6} label={t('Какими языками владеет?', 'Qaysi tillarni biladi?', 'Which languages does he speak?')} required
              hint={t('Выберите языки и для каждого укажите уровень. Арабский и английский — в вопросах 7 и 8.', 'Tillarni tanlang va har biriga darajani belgilang. Arab va ingliz tili — 7 va 8-savollarda.', 'Pick languages and set a level for each. Arabic and English are questions 7 and 8.')}>
              <Chips options={spokenAvailable} selected={languages.map(l => l.key)} onToggle={toggleLanguage} lang={lang} />
              {languages.length > 0 && (
                <div className="mt-4 space-y-3">
                  {languages.map(l => {
                    const opt = SPOKEN_LANGUAGES.find(o => o.key === l.key)
                    return (
                      <div key={l.key} className="rounded-xl border border-[#ECE6D6] bg-[#FDFCF8] p-3.5">
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          {l.key === 'other' ? (
                            <input value={l.name} onChange={e => patchLanguage(l.key, { name: e.target.value })} maxLength={60}
                              placeholder={t('Название языка', 'Til nomi', 'Language name')} className={cn(INPUT, 'h-10 text-sm')} />
                          ) : (
                            <p className="text-sm font-bold text-ink">{label(opt, lang)}</p>
                          )}
                          <button type="button" onClick={() => toggleLanguage(l.key)} aria-label={t('Убрать', 'Olib tashlash', 'Remove')}
                            className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 shrink-0">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {LANGUAGE_LEVELS.map(lv => (
                            <button key={lv.key} type="button" onClick={() => patchLanguage(l.key, { level: lv.key })} aria-pressed={l.level === lv.key}
                              className={cn('px-3 h-8 rounded-full text-xs font-semibold border transition-all',
                                l.level === lv.key ? 'bg-[#1B4332] text-white border-[#1B4332]' : 'bg-white text-gray-600 border-[#E7E1D3] hover:border-[#1B4332]/50')}>
                              {label(lv, lang)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Field>

            <Field num={7} label={t('Уровень арабского языка', 'Arab tili darajasi', 'Arabic level')} required>
              <Pills options={TARGET_LEVELS} value={form.arabic_level} onChange={k => setF('arabic_level', k)} lang={lang} />
            </Field>

            <Field num={8} label={t('Уровень английского языка', 'Ingliz tili darajasi', 'English level')} required>
              <Pills options={TARGET_LEVELS} value={form.english_level} onChange={k => setF('english_level', k)} lang={lang} />
            </Field>
          </Section>

          {/* Quran */}
          <Section n={t('Шаг 4', '4-qadam', 'Step 4')} icon={BookOpen} title={t('Коран', 'Qur\'on', 'Quran')}>
            <Field num={9} label={t('Сколько знает из Корана наизусть?', 'Qur\'ondan qancha yod biladi?', 'How much of the Quran has he memorised?')} required>
              <Pills options={QURAN_LEVELS} value={form.quran_level} onChange={k => setF('quran_level', k)} lang={lang} cols="grid-cols-2" />
              <input value={form.quran_note} onChange={e => setF('quran_note', e.target.value)} maxLength={200}
                placeholder={t('Уточнение (необязательно): например, «Аль-Бакара и 30-й джуз»', 'Izoh (ixtiyoriy): masalan, «Baqara va 30-pora»', 'Details (optional): e.g. "Al-Baqarah and juz 30"')}
                className={cn(INPUT, 'mt-3')} />
            </Field>
          </Section>

          {/* Parents */}
          <Section n={t('Шаг 5', '5-qadam', 'Step 5')} icon={Users} title={t('Родители', 'Ota-ona', 'Parents')}>
            <Field num={10} label={t('На каком языке общаются его родители?', 'Ota-onasi qaysi tilda muloqot qiladi?', 'What language do his parents speak?')} required
              hint={t('Можно выбрать несколько', 'Bir nechtasini tanlash mumkin', 'You can pick several')}>
              <Chips options={PARENT_LANGUAGES} selected={parentLangs} onToggle={toggleParentLang} lang={lang} />
              {parentLangs.includes('other') && (
                <input value={form.parent_language_other} onChange={e => setF('parent_language_other', e.target.value)} maxLength={60}
                  placeholder={t('Какой язык?', 'Qaysi til?', 'Which language?')} className={cn(INPUT, 'mt-3')} />
              )}
            </Field>
          </Section>

          {/* Package */}
          <Section n={t('Шаг 6', '6-qadam', 'Step 6')} icon={CheckCircle2} title={t('Пакет услуг', 'Xizmat paketi', 'Service package')}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PKG_IDS.map(id => {
                const p = SAUDI_PACKAGES[id]
                const on = pkg === id
                return (
                  <button key={id} type="button" onClick={() => setPkg(id)} aria-pressed={on}
                    className={cn('text-left rounded-2xl border-2 p-4 transition-all',
                      on ? 'border-[#1B4332] bg-[#1B4332]/5 shadow-md' : 'border-[#ECE6D6] bg-white hover:border-[#1B4332]/30')}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={cn('w-4 h-4 rounded-full border-2 flex items-center justify-center', on ? 'border-[#1B4332] bg-[#1B4332]' : 'border-gray-300')}>
                          {on && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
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
          </Section>

          {/* Submit */}
          <div className="flex gap-3 mt-6">
            <Link href="/" className="flex items-center justify-center gap-1.5 px-4 py-3.5 bg-white border border-[#E7E1D3] text-ink text-sm font-medium rounded-xl hover:bg-[#F5F1E8] transition-all shrink-0">
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t('На главную', 'Bosh sahifa', 'Home')}</span>
            </Link>
            <button type="button" onClick={handleSubmitClick} disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 text-white text-base font-semibold rounded-xl hover:opacity-95 transition-all shadow-md disabled:opacity-60"
              style={{ background: GREEN }}>
              <Send className="w-4 h-4" /> {t('Отправить заявку', 'Arizani yuborish', 'Submit application')}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Public offer */}
      {showOffer && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm px-4 py-6" onClick={() => !loading && setShowOffer(false)}>
          <div className="w-full max-w-lg bg-white rounded-3xl border border-[#ECE6D6] shadow-modal max-h-[85vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="h-1 w-full bg-gradient-to-r from-[#1B4332] to-[#2F6B53] shrink-0" />
            <div className="p-6 sm:p-7 overflow-y-auto">
              <h2 className="text-xl font-bold text-ink mb-3">{t('ПУБЛИЧНАЯ ОФЕРТА', 'OMMAVIY OFERTA', 'PUBLIC OFFER')}</h2>
              <p className="text-sm text-ink leading-relaxed mb-4">
                {t('Отправляя заявку и производя оплату услуг TARJUMAN EDU, вы подтверждаете, что ознакомились с условиями и полностью принимаете их:',
                   'Ariza yuborib va TARJUMAN EDU xizmatlari uchun to\'lov qilib, siz shartlar bilan tanishganingizni va ularni to\'liq qabul qilishingizni tasdiqlaysiz:',
                   'By submitting an application and paying for TARJUMAN EDU services, you confirm that you have read the terms and fully accept them:')}
              </p>
              <ol className="space-y-3 text-sm text-ink leading-relaxed list-decimal list-outside pl-5">
                {[
                  [t('Отсутствие возврата средств.', 'Pul qaytarilmaydi.', 'No refunds.'),
                   t('После оплаты и начала оказания услуги денежные средства возврату не подлежат.', 'To\'lov qilingandan va xizmat ko\'rsatish boshlangandan so\'ng pul qaytarilmaydi.', 'Once payment is made and the service has started, the funds are non-refundable.')],
                  [t('Отсутствие гарантии поступления.', 'Qabul kafolatlanmaydi.', 'No guarantee of admission.'),
                   t('TARJUMAN EDU не гарантирует зачисление. Решение о приёме или отказе принимает исключительно учебное заведение.', 'TARJUMAN EDU qabul qilinishni kafolatlamaydi. Qabul yoki rad etish to\'g\'risidagi qarorni faqat o\'quv muassasasi qabul qiladi.', 'TARJUMAN EDU does not guarantee enrollment. The decision to admit or reject is made solely by the school.')],
                  [t('Согласие с условиями.', 'Shartlarga rozilik.', 'Acceptance of terms.'),
                   t('Отправка заявки и оплата услуг означают ваше согласие со всеми перечисленными условиями.', 'Ariza yuborish va xizmatlar uchun to\'lov qilish yuqoridagi barcha shartlarga roziligingizni bildiradi.', 'Submitting an application and paying for the services constitute your agreement to all of the above terms.')],
                ].map(([title, text], i) => (
                  <li key={i}><span className="font-semibold">{title}</span> {text}</li>
                ))}
              </ol>
              <p className="text-sm text-ink font-medium mt-5">{t('Благодарим за доверие к TARJUMAN EDU!', 'TARJUMAN EDU\'ga bildirgan ishonchingiz uchun rahmat!', 'Thank you for trusting TARJUMAN EDU!')}</p>
            </div>
            <div className="p-5 sm:p-6 border-t border-[#ECE6D6] flex flex-col-reverse sm:flex-row gap-3 shrink-0">
              <button type="button" onClick={() => setShowOffer(false)} disabled={loading}
                className="flex-1 h-12 rounded-xl border-2 border-[#E7E1D3] text-sm font-semibold text-ink hover:border-[#1B4332]/30 transition-all disabled:opacity-60">
                {t('Отмена', 'Bekor qilish', 'Cancel')}
              </button>
              <button type="button" onClick={handleSubmit} disabled={loading}
                className="flex-1 h-14 sm:h-12 flex items-center justify-center gap-2 rounded-xl text-white text-base sm:text-sm font-bold sm:font-semibold shadow-md transition-all disabled:opacity-60"
                style={{ background: GREEN }}>
                {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {t('Принимаю', 'Qabul qilaman', 'I accept')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success */}
      {done && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-ink mb-2">{t('Заявка принята!', 'Ariza qabul qilindi!', 'Application accepted!')}</h3>
            <p className="text-muted text-sm leading-relaxed mb-5">
              {t(`Ваша заявка в ${SOHA_SCHOOL.ru} принята. Менеджер скоро свяжется с вами в WhatsApp.`,
                 `${SOHA_SCHOOL.uz} uchun arizangiz qabul qilindi. Menejer tez orada WhatsApp orqali bog'lanadi.`,
                 `Your application to ${SOHA_SCHOOL.en} has been received. A manager will contact you on WhatsApp soon.`)}
            </p>
            <a href="https://t.me/TARJUMAN_EDU" target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#229ED9] text-white font-semibold hover:bg-[#1a8fc4] transition-colors mb-3">
              {t('Написать менеджеру в Telegram', 'Menejerga Telegram\'da yozish', 'Message manager on Telegram')}
            </a>
            <Link href="/" className="block w-full py-3 rounded-xl border border-[#E7E1D3] text-ink text-sm font-medium hover:bg-[#F5F1E8] transition-colors">
              {t('На главную', 'Bosh sahifa', 'Home')}
            </Link>
          </motion.div>
        </div>
      )}
    </div>
  )
}
