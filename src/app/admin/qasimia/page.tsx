'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Search, RefreshCw, X, Loader2, Upload, Download, Trash2,
  Eye, EyeOff, Copy, Check, Mail, Phone, Plane, Users, School,
  GraduationCap, Package as PackageIcon, FileText, Lock, Languages, Send,
  User, Instagram, Award, CreditCard,
} from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { cn, getInitials } from '@/lib/utils'
import { BACHELOR_PROGRAMS, MASTER_PROGRAMS } from '@/app/apply/alqasimia-form'
import type { AqStatus } from '@/lib/qasimiaAdmin'

// ── Types ──────────────────────────────────────────────────────────────────

interface DocEntry { file_name: string; file_path: string; file_size: number; mime_type: string | null; uploaded_at: string }

interface AqExtra {
  degree_type?: 'bachelor' | 'master'
  programs?: string[]
  package?: string
  package_price_usd?: number
  email?: string
  mobile?: string
  extra_phone?: string
  social_media?: string
  nearest_airport?: string
  father?: { name?: string; phone?: string }
  mother?: { name?: string; phone?: string }
  school_name?: string
  school_language?: string
  gpa?: string
  known_languages?: string
  portal_login?: string | null
  portal_password?: string | null
  admin_documents?: DocEntry[]
  admin_translated_documents?: DocEntry[]
  [k: string]: any
}

interface AqApp {
  id: string
  user_id: string
  full_name: string | null
  phone: string | null
  telegram: string | null
  education_level: string | null
  service_package: string
  status: AqStatus
  selected_faculties: { faculty: string }[] | null
  extra_data: AqExtra | null
  account_email: string | null
  created_at: string
  updated_at: string
}

// ── Constants ──────────────────────────────────────────────────────────────

// Same 4 stages as the Saudi board. Legacy statuses fold into the nearest column.
const COLUMNS: { status: AqStatus; also: AqStatus[]; title: string; sub: string; accent: string }[] = [
  { status: 'REGISTERED',   also: [],              title: 'Не оплатили',                      sub: 'Связаться и выставить реквизиты', accent: 'border-t-amber-400' },
  { status: 'PAID',         also: ['IN_PROGRESS'], title: 'Оплатили — ждут перевода',         sub: 'Переводим документы на арабский', accent: 'border-t-blue-400' },
  { status: 'UNDER_REVIEW', also: [],              title: 'Перевод сделан — готовы к подаче', sub: 'Подать в Al Qasimia',             accent: 'border-t-violet-400' },
  { status: 'SUBMITTED',    also: ['COMPLETED'],   title: 'Подано',                           sub: 'Заявка отправлена в университет', accent: 'border-t-emerald-400' },
]

function columnOf(status: AqStatus) {
  return COLUMNS.find(c => c.status === status || c.also.includes(status))
}

const PKG_COLOR: Record<string, string> = {
  STANDARD: 'bg-emerald-50 text-emerald-700',
  VIP:      'bg-amber-50 text-amber-800',
}
const PKG_NAME: Record<string, string> = { STANDARD: 'Standard', VIP: 'VIP' }
const PKG_PRICE: Record<string, number> = { STANDARD: 79, VIP: 99 }

const ALL_PROGRAMS = [...BACHELOR_PROGRAMS, ...MASTER_PROGRAMS]
function programRu(ar: string) {
  const p = ALL_PROGRAMS.find(x => x.ar === ar)
  return p ? `${p.ru} (${p.ar})` : ar
}

function emailOf(a: AqApp) { return a.extra_data?.email || a.account_email || '' }
function priceOf(a: AqApp) { return a.extra_data?.package_price_usd ?? PKG_PRICE[a.service_package] ?? null }
function programsOf(a: AqApp): string[] {
  if (a.extra_data?.programs?.length) return a.extra_data.programs
  return (a.selected_faculties ?? []).map(f => f.faculty).filter(Boolean)
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'только что'
  if (mins < 60) return `${mins} мин назад`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} ч назад`
  const days = Math.floor(hrs / 24)
  return `${days} дн назад`
}

function formatBytes(n: number) {
  if (n < 1024) return `${n} Б`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} КБ`
  return `${(n / (1024 * 1024)).toFixed(1)} МБ`
}

// ── Small UI bits ──────────────────────────────────────────────────────────

function Avatar({ email }: { email: string }) {
  const colors = ['bg-violet-100 text-violet-700', 'bg-emerald-100 text-emerald-700', 'bg-blue-100 text-blue-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700']
  const color = colors[(email?.charCodeAt(0) ?? 0) % colors.length]
  return (
    <div className={cn('w-9 h-9 rounded-full flex items-center justify-center font-semibold shrink-0 text-sm', color)}>
      {getInitials(email.split('@')[0])}
    </div>
  )
}

function PasswordField({ value }: { value: string }) {
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-sm">{show ? value : '••••••••'}</span>
      <button type="button" onClick={() => setShow(s => !s)} className="text-muted hover:text-ink p-1">
        {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
      <button
        type="button"
        onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
        className="text-muted hover:text-ink p-1"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  )
}

// ── Document list (used for both original + translated) ────────────────────

function DocSection({
  title, docs, uploading, onUpload, onDownload, onDelete,
}: {
  title: string
  docs: DocEntry[]
  uploading: boolean
  onUpload: (file: File) => void
  onDownload: (path: string) => void
  onDelete: (path: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline disabled:opacity-50"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          Загрузить
        </button>
        <input
          ref={inputRef} type="file" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) onUpload(f); e.target.value = '' }}
        />
      </div>
      {docs.length === 0 ? (
        <p className="text-sm text-muted">Пока нет файлов</p>
      ) : (
        <div className="space-y-1.5">
          {docs.map(d => (
            <div key={d.file_path} className="flex items-center gap-2 rounded-lg border border-[#E7E1D3] px-3 py-2">
              <FileText className="w-4 h-4 text-muted shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm truncate">{d.file_name}</p>
                <p className="text-xs text-muted">{formatBytes(d.file_size)}</p>
              </div>
              <button type="button" onClick={() => onDownload(d.file_path)} className="p-1.5 text-muted hover:text-ink">
                <Download className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => onDelete(d.file_path)} className="p-1.5 text-muted hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Detail row ─────────────────────────────────────────────────────────────

function Row({ icon: Icon, label, value, wide }: { icon: any; label: string; value?: string | null; wide?: boolean }) {
  return (
    <div className={cn('flex items-start gap-2', wide && 'sm:col-span-2')}>
      <Icon className="w-4 h-4 text-muted mt-0.5 shrink-0" />
      <div className="min-w-0"><p className="text-xs text-muted">{label}</p><p className="text-sm text-ink break-words" dir="auto">{value?.toString().trim() || '—'}</p></div>
    </div>
  )
}

// ── Main page ────────────────────────────────────────────────────────────

export default function AdminQasimiaPage() {
  const router = useRouter()
  const [checking, setChecking] = useState(true)
  const [apps, setApps] = useState<AqApp[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const [selected, setSelected] = useState<AqApp | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const [credModalFor, setCredModalFor] = useState<AqApp | null>(null)
  const [credLogin, setCredLogin] = useState('')
  const [credPassword, setCredPassword] = useState('')
  const [credSaving, setCredSaving] = useState(false)

  const [busyId, setBusyId] = useState<string | null>(null)
  const [uploadingCategory, setUploadingCategory] = useState<'original' | 'translated' | null>(null)

  // ── Auth ──
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { router.push('/login'); return }
      supabase.from('users').select('is_admin').eq('id', data.session.user.id).single()
        .then(({ data: u }) => {
          if (!u?.is_admin) { router.push('/dashboard'); return }
          setChecking(false)
          loadData()
        })
    })
  }, [router])

  async function authFetch(path: string, options: RequestInit = {}) {
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    return fetch(path, {
      ...options,
      headers: {
        ...(options.headers ?? {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
  }

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await authFetch('/api/admin/qasimia')
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Ошибка загрузки')
      setApps(json.applications ?? [])
    } catch (e: any) {
      toast.error(e.message ?? 'Ошибка загрузки')
    }
    setLoading(false)
  }, [])

  function patchApp(id: string, patch: Partial<AqApp>) {
    setApps(prev => prev.map(a => a.id === id ? { ...a, ...patch } : a))
    setSelected(prev => prev?.id === id ? { ...prev, ...patch } : prev)
  }

  async function moveTo(app: AqApp, to: AqStatus, extra: Record<string, string> = {}) {
    const res = await authFetch(`/api/admin/qasimia/${app.id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, ...extra }),
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error ?? 'Ошибка')
    patchApp(app.id, { status: to, extra_data: json.extra_data ?? app.extra_data })
  }

  async function markPaid(app: AqApp) {
    setBusyId(app.id)
    try { await moveTo(app, 'PAID'); toast.success('Отмечено как оплачено') }
    catch (e: any) { toast.error(e.message ?? 'Ошибка') }
    setBusyId(null)
  }

  function openCredModal(app: AqApp) {
    setCredModalFor(app)
    setCredLogin(app.extra_data?.portal_login ?? '')
    setCredPassword(app.extra_data?.portal_password ?? '')
  }

  async function saveTranslationReady() {
    if (!credModalFor) return
    setCredSaving(true)
    try {
      await moveTo(credModalFor, 'UNDER_REVIEW', { login: credLogin.trim(), password: credPassword.trim() })
      toast.success('Перевод готов — клиент перемещён')
      setCredModalFor(null)
    } catch (e: any) { toast.error(e.message ?? 'Ошибка') }
    setCredSaving(false)
  }

  async function markSubmitted(app: AqApp) {
    setBusyId(app.id)
    try { await moveTo(app, 'SUBMITTED'); toast.success('Подача завершена 🎉') }
    catch (e: any) { toast.error(e.message ?? 'Ошибка') }
    setBusyId(null)
  }

  async function uploadDoc(app: AqApp, category: 'original' | 'translated', file: File) {
    setUploadingCategory(category)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('category', category)
      const res = await authFetch(`/api/admin/qasimia/${app.id}/documents`, { method: 'POST', body: form })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Ошибка загрузки')
      patchApp(app.id, { extra_data: json.extra_data })
      toast.success('Файл загружен')
    } catch (e: any) { toast.error(e.message ?? 'Ошибка загрузки') }
    setUploadingCategory(null)
  }

  async function downloadDoc(app: AqApp, path: string) {
    try {
      const res = await authFetch(`/api/admin/qasimia/${app.id}/documents/download`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Ошибка')
      window.open(json.url, '_blank')
    } catch (e: any) { toast.error(e.message ?? 'Не удалось скачать') }
  }

  async function deleteDoc(app: AqApp, category: 'original' | 'translated', path: string) {
    try {
      const res = await authFetch(`/api/admin/qasimia/${app.id}/documents`, {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, category }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Ошибка')
      patchApp(app.id, { extra_data: json.extra_data })
      toast.success('Файл удалён')
    } catch (e: any) { toast.error(e.message ?? 'Ошибка') }
  }

  function openDetail(app: AqApp) {
    setSelected(app)
    setDetailOpen(true)
  }

  const filtered = apps.filter(a => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    const ex = a.extra_data ?? {}
    return [a.full_name, emailOf(a), a.account_email, a.phone, ex.extra_phone, ex.father?.name, ex.mother?.name, ex.social_media]
      .some(v => (v ?? '').toString().toLowerCase().includes(q))
  })

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted" /></div>
  }

  const ex: AqExtra = selected?.extra_data ?? {}

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-[#E7E1D3]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center gap-3">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-[#F5F1E8] text-muted hover:text-ink shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-[140px]">
            <h1 className="text-base sm:text-lg font-bold text-ink truncate">🇦🇪 Подача в Al Qasimia (ОАЭ)</h1>
            <p className="text-xs text-muted">{apps.length} заявок всего</p>
          </div>
          <button onClick={loadData} className="p-2 rounded-lg hover:bg-[#F5F1E8] text-muted hover:text-ink shrink-0 order-2 sm:order-3" title="Обновить">
            <RefreshCw className={cn('w-5 h-5', loading && 'animate-spin')} />
          </button>
          <div className="relative w-full sm:w-64 order-3 sm:order-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Поиск по имени, фамилии, email, телефону..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#E7E1D3] text-sm bg-[#FAF8F3] focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map(col => {
            const colApps = filtered.filter(a => a.status === col.status || col.also.includes(a.status))
            return (
              <div key={col.status} className={cn('bg-white rounded-2xl border border-[#E7E1D3] border-t-4 flex flex-col md:min-h-[320px]', col.accent)}>
                <div className="px-4 py-3 border-b border-[#E7E1D3]">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-ink">{col.title}</h2>
                    <span className="text-xs font-semibold text-muted bg-[#F5F1E8] rounded-full px-2 py-0.5">{colApps.length}</span>
                  </div>
                  <p className="text-xs text-muted mt-0.5">{col.sub}</p>
                </div>
                <div className="p-3 space-y-2.5 flex-1 md:overflow-y-auto md:max-h-[70vh]">
                  {loading ? (
                    <div className="flex items-center justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted" /></div>
                  ) : colApps.length === 0 ? (
                    <p className="text-sm text-muted text-center py-8">Пусто</p>
                  ) : colApps.map(app => {
                    const email = emailOf(app)
                    const price = priceOf(app)
                    return (
                      <div key={app.id} className="rounded-xl border border-[#E7E1D3] p-3 hover:border-brand/40 transition-colors cursor-pointer" onClick={() => openDetail(app)}>
                        <div className="flex items-start gap-2.5">
                          <Avatar email={app.full_name || email || '?'} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-ink truncate">{app.full_name || email}</p>
                            <p className="text-xs text-muted truncate">{email || app.phone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2.5">
                          <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded-full', PKG_COLOR[app.service_package] ?? 'bg-slate-100 text-slate-700')}>{PKG_NAME[app.service_package] ?? app.service_package}</span>
                          {price != null && <span className="text-[11px] text-muted">${price}</span>}
                          <span className="text-[11px] text-muted ml-auto">{timeAgo(app.created_at)}</span>
                        </div>
                        {col.status === 'REGISTERED' && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); markPaid(app) }}
                            disabled={busyId === app.id}
                            className="mt-3 w-full h-8 rounded-lg bg-[#1B4332] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-1.5"
                          >
                            {busyId === app.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5" />}
                            Оплатил
                          </button>
                        )}
                        {col.status === 'PAID' && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); openCredModal(app) }}
                            className="mt-3 w-full h-8 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1.5"
                          >
                            <Languages className="w-3.5 h-3.5" />
                            Перевод готов
                          </button>
                        )}
                        {col.status === 'UNDER_REVIEW' && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); markSubmitted(app) }}
                            disabled={busyId === app.id}
                            className="mt-3 w-full h-8 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-1.5"
                          >
                            {busyId === app.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                            Подача завершена
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Translation-ready modal (stage 2 → 3), portal access optional */}
      <AnimatePresence>
        {credModalFor && (
          <motion.div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCredModalFor(null)}>
            <motion.div
              className="bg-white rounded-2xl p-6 w-full max-w-sm" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-base font-bold text-ink mb-1">Перевод готов</h3>
              <p className="text-xs text-muted mb-4">Если есть доступ к порталу Al Qasimia — сохраните логин и пароль (необязательно)</p>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-muted">Логин</label>
                  <input value={credLogin} onChange={e => setCredLogin(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-[#E7E1D3] text-sm focus:outline-none focus:ring-2 focus:ring-brand/30" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted">Пароль</label>
                  <input value={credPassword} onChange={e => setCredPassword(e.target.value)} className="mt-1 w-full h-10 px-3 rounded-lg border border-[#E7E1D3] text-sm focus:outline-none focus:ring-2 focus:ring-brand/30" />
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setCredModalFor(null)} className="flex-1 h-10 rounded-lg border border-[#E7E1D3] text-sm font-semibold text-ink">Отмена</button>
                <button onClick={saveTranslationReady} disabled={credSaving} className="flex-1 h-10 rounded-lg bg-[#1B4332] text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5">
                  {credSaving && <Loader2 className="w-4 h-4 animate-spin" />} Сохранить
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail modal */}
      <AnimatePresence>
        {detailOpen && selected && (
          <motion.div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDetailOpen(false)}>
            <motion.div
              className="bg-white rounded-none sm:rounded-2xl w-full h-full sm:h-auto sm:max-w-2xl sm:max-h-[88vh] overflow-y-auto" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-[#E7E1D3] px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-3 z-10">
                <Avatar email={selected.full_name || emailOf(selected) || '?'} />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-ink truncate">{selected.full_name || emailOf(selected)}</p>
                  <p className="text-xs text-muted">{columnOf(selected.status)?.title ?? selected.status}</p>
                </div>
                <button onClick={() => setDetailOpen(false)} className="p-2 rounded-lg hover:bg-[#F5F1E8] text-muted shrink-0"><X className="w-5 h-5" /></button>
              </div>

              <div className="p-4 sm:p-6 space-y-5">
                {/* Contacts */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Контакты</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Row icon={User} label="Имя (аккаунт)" value={selected.full_name} wide />
                    <Row icon={Mail} label="Gmail (из анкеты)" value={ex.email} />
                    <Row icon={Mail} label="Email аккаунта" value={selected.account_email} />
                    <Row icon={Phone} label="Номер телефона" value={ex.mobile || selected.phone} />
                    <Row icon={Phone} label="Дополнительный номер" value={ex.extra_phone} />
                    <Row icon={Instagram} label="Instagram / Facebook" value={ex.social_media} />
                    <Row icon={Plane} label="Ближайший аэропорт" value={ex.nearest_airport} />
                  </div>
                </div>

                {/* Parents */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Родители</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Row icon={Users} label="Отец (фамилия и имя)" value={ex.father?.name} />
                    <Row icon={Phone} label="Номер отца" value={ex.father?.phone} />
                    <Row icon={Users} label="Мать (фамилия и имя)" value={ex.mother?.name} />
                    <Row icon={Phone} label="Номер матери" value={ex.mother?.phone} />
                  </div>
                </div>

                {/* Education */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Образование</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Row icon={School} label="Школа" value={ex.school_name} wide />
                    <Row icon={Languages} label="Язык обучения" value={ex.school_language} />
                    <Row icon={Award} label="Средний балл (GPA)" value={ex.gpa} />
                    <Row icon={Languages} label="Какие языки знает" value={ex.known_languages} wide />
                  </div>
                </div>

                {/* Programs */}
                <div className="flex items-start gap-2">
                  <GraduationCap className="w-4 h-4 text-muted mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted mb-1.5">
                      Факультеты · {(ex.degree_type || selected.education_level) === 'master' ? 'Магистратура' : 'Бакалавриат'}
                    </p>
                    {programsOf(selected).length ? (
                      <div className="space-y-1">
                        {programsOf(selected).map((p, i) => (
                          <div key={i} className="text-sm text-ink flex gap-2">
                            <span className="text-muted">{i + 1}.</span>
                            <span dir="auto">{programRu(p)}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted italic">Не указано</p>
                    )}
                  </div>
                </div>

                {/* Package */}
                <div className="flex items-center gap-2">
                  <PackageIcon className="w-4 h-4 text-muted shrink-0" />
                  <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full', PKG_COLOR[selected.service_package] ?? 'bg-slate-100 text-slate-700')}>
                    {PKG_NAME[selected.service_package] ?? selected.service_package}
                  </span>
                  {priceOf(selected) != null && <span className="text-sm text-muted">${priceOf(selected)}</span>}
                </div>

                {/* Portal credentials */}
                {(ex.portal_login || ex.portal_password) && (
                  <div className="rounded-xl bg-[#F5F1E8] p-4">
                    <div className="flex items-center gap-2 mb-2"><Lock className="w-4 h-4 text-muted" /><p className="text-xs font-semibold uppercase tracking-wide text-muted">Портал Al Qasimia — доступ</p></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div><p className="text-xs text-muted mb-0.5">Логин</p><p className="text-sm font-mono text-ink">{ex.portal_login}</p></div>
                      <div><p className="text-xs text-muted mb-0.5">Пароль</p>{ex.portal_password && <PasswordField value={ex.portal_password} />}</div>
                    </div>
                  </div>
                )}

                {/* Documents */}
                <DocSection
                  title="Документы"
                  docs={ex.admin_documents ?? []}
                  uploading={uploadingCategory === 'original'}
                  onUpload={f => uploadDoc(selected, 'original', f)}
                  onDownload={p => downloadDoc(selected, p)}
                  onDelete={p => deleteDoc(selected, 'original', p)}
                />
                <DocSection
                  title="Переведённые документы"
                  docs={ex.admin_translated_documents ?? []}
                  uploading={uploadingCategory === 'translated'}
                  onUpload={f => uploadDoc(selected, 'translated', f)}
                  onDownload={p => downloadDoc(selected, p)}
                  onDelete={p => deleteDoc(selected, 'translated', p)}
                />
              </div>

              {/* Footer action */}
              <div className="sticky bottom-0 bg-white border-t border-[#E7E1D3] px-4 sm:px-6 py-3 sm:py-4">
                {selected.status === 'REGISTERED' && (
                  <button onClick={() => markPaid(selected)} disabled={busyId === selected.id} className="w-full h-11 rounded-xl bg-[#1B4332] text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                    {busyId === selected.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />} Отметить как оплачено
                  </button>
                )}
                {(selected.status === 'PAID' || selected.status === 'IN_PROGRESS') && (
                  <button onClick={() => openCredModal(selected)} className="w-full h-11 rounded-xl bg-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-2">
                    <Languages className="w-4 h-4" /> Перевод готов
                  </button>
                )}
                {selected.status === 'UNDER_REVIEW' && (
                  <button onClick={() => markSubmitted(selected)} disabled={busyId === selected.id} className="w-full h-11 rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                    {busyId === selected.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Подача завершена
                  </button>
                )}
                {(selected.status === 'SUBMITTED' || selected.status === 'COMPLETED') && (
                  <div className="w-full h-11 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" /> Заявка подана
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
