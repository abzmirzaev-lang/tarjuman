import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { notifyAdmin } from '@/lib/telegram'
import { SAUDI_PACKAGES } from '@/lib/saudiPackages'
import {
  SOHA_COUNTRY, SOHA_SCHOOL, SPOKEN_LANGUAGES, PARENT_LANGUAGES, LANGUAGE_LEVELS,
  TARGET_LEVELS, QURAN_LEVELS, MAX_SIBLINGS, MAX_BIRTH_ORDER, findOpt,
} from '@/lib/sohaSchool'

// Public anketa endpoint for the Soha Islamic school. Works without an account
// (like /api/apply-qasimia); writes with the service role and returns only the new id.

const GMAIL_RE = /^[^\s@]+@gmail\.com$/i
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/
const MAX = 200
const MAX_ADDRESS = 500

const PACKAGES = ['STANDARD', 'VIP'] as const
type Pkg = typeof PACKAGES[number]

// Best-effort per-instance rate limit: 5 submissions per IP per 10 minutes
const hits = new Map<string, number[]>()
function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 5
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

function str(v: unknown, required: boolean, max = MAX): string | null | undefined {
  if (v === undefined || v === null || v === '') return required ? undefined : null
  if (typeof v !== 'string') return undefined
  const s = v.trim()
  if (!s) return required ? undefined : null
  if (s.length > max) return undefined
  return s
}

function int(v: unknown, min: number, max: number): number | undefined {
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max ? n : undefined
}

const bad = (field: string) => NextResponse.json({ error: `invalid_${field}` }, { status: 400 })

export async function POST(req: NextRequest) {
  try {
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
    if (rateLimited(ip)) return NextResponse.json({ error: 'too_many_requests' }, { status: 429 })

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') return NextResponse.json({ error: 'invalid_body' }, { status: 400 })

    // Honeypot: real users never see or fill this field
    if (body.website) return NextResponse.json({ ok: true })

    const f = {
      full_name:   str(body.full_name, true),
      email:       str(body.email, true),
      whatsapp:    str(body.whatsapp, true),
      extra_phone: str(body.extra_phone, false),
      address:     str(body.address, true, MAX_ADDRESS),
      quran_note:  str(body.quran_note, false),
    }
    const missing = Object.entries(f).find(([, v]) => v === undefined)
    if (missing) return bad(missing[0])
    if ((f.full_name as string).length < 3) return bad('full_name')
    if (!GMAIL_RE.test(f.email as string)) return bad('email')
    if (!PHONE_RE.test(f.whatsapp as string)) return bad('whatsapp')
    if (f.extra_phone && !PHONE_RE.test(f.extra_phone)) return bad('extra_phone')

    // Family
    const brothers = int(body.brothers, 0, MAX_SIBLINGS)
    const sisters = int(body.sisters, 0, MAX_SIBLINGS)
    if (brothers === undefined) return bad('brothers')
    if (sisters === undefined) return bad('sisters')
    const birthOrder = int(body.birth_order, 1, MAX_BIRTH_ORDER)
    if (birthOrder === undefined || birthOrder > brothers + sisters + 1) return bad('birth_order')

    // Spoken languages with levels
    const langs = body.languages
    if (!Array.isArray(langs) || langs.length < 1 || langs.length > SPOKEN_LANGUAGES.length) return bad('languages')
    const languages: { key: string; level: string; name: string | null }[] = []
    for (const l of langs) {
      if (!l || typeof l !== 'object') return bad('languages')
      if (!findOpt(SPOKEN_LANGUAGES, l.key) || !findOpt(LANGUAGE_LEVELS, l.level)) return bad('languages')
      if (languages.some(x => x.key === l.key)) return bad('languages')
      const name = l.key === 'other' ? str(l.name, true, 60) : null
      if (name === undefined) return bad('languages')
      languages.push({ key: l.key, level: l.level, name })
    }

    if (!findOpt(TARGET_LEVELS, body.arabic_level)) return bad('arabic_level')
    if (!findOpt(TARGET_LEVELS, body.english_level)) return bad('english_level')
    if (!findOpt(QURAN_LEVELS, body.quran_level)) return bad('quran_level')

    // Parents' language(s)
    const pl = body.parent_languages
    if (!Array.isArray(pl) || pl.length < 1 || new Set(pl).size !== pl.length ||
        !pl.every((k: unknown) => typeof k === 'string' && findOpt(PARENT_LANGUAGES, k))) {
      return bad('parent_languages')
    }
    const parentOther = pl.includes('other') ? str(body.parent_language_other, true, 60) : null
    if (parentOther === undefined) return bad('parent_language_other')

    if (!PACKAGES.includes(body.package)) return bad('package')
    const pkg = body.package as Pkg
    const price = SAUDI_PACKAGES[pkg].priceUSD // price always resolved server-side

    const supabase = getSupabase()

    const extraData = {
      university: SOHA_SCHOOL.en,
      school: 'soha',
      package: pkg,
      package_price_usd: price,
      email: (f.email as string).toLowerCase(),
      whatsapp: f.whatsapp,
      extra_phone: f.extra_phone,
      address: f.address,
      birth_order: birthOrder,
      brothers,
      sisters,
      languages,
      arabic_level: body.arabic_level,
      english_level: body.english_level,
      quran_level: body.quran_level,
      quran_note: f.quran_note,
      parent_languages: pl,
      parent_language_other: parentOther,
      lang: typeof body.lang === 'string' ? body.lang.slice(0, 5) : null,
      guest: true,
    }

    const { data: app, error } = await supabase
      .from('applications')
      .insert({
        user_id:         null,
        country:         SOHA_COUNTRY,
        university_name: SOHA_SCHOOL.en,
        service_package: pkg,
        status:          'REGISTERED',
        full_name:       f.full_name,
        phone:           f.whatsapp,
        extra_data:      extraData,
      })
      .select('id')
      .single()

    if (error || !app) {
      console.error('apply-soha insert error:', error)
      return NextResponse.json({ error: 'internal_error' }, { status: 500 })
    }

    const ru = (list: typeof QURAN_LEVELS, k: string) => findOpt(list, k)?.ru ?? k
    await notifyAdmin(
      `🕌 Новая заявка — ${SOHA_SCHOOL.admin}\n\n` +
      `Имя: ${f.full_name}\n` +
      `Gmail: ${extraData.email}\n` +
      `WhatsApp: ${f.whatsapp}\n` +
      `Арабский: ${ru(TARGET_LEVELS, body.arabic_level)}\n` +
      `Английский: ${ru(TARGET_LEVELS, body.english_level)}\n` +
      `Коран: ${ru(QURAN_LEVELS, body.quran_level)}\n` +
      `Тариф: ${pkg === 'VIP' ? 'VIP' : 'Standard'} — $${price}\n` +
      `ID: ${app.id.slice(0, 8)}\n\n` +
      `https://tarjumanedu.com/admin/soha`
    ).catch(console.error)

    return NextResponse.json({ ok: true, id: app.id })
  } catch (err) {
    console.error('apply-soha error:', err)
    return NextResponse.json({ error: 'internal_error' }, { status: 500 })
  }
}
