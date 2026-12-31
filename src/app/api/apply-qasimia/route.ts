import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { notifyAdmin, sendTelegram } from '@/lib/telegram'
import { notifyManager } from '@/lib/managerNotify'
import { SAUDI_PACKAGES } from '@/lib/saudiPackages'
import { BACHELOR_PROGRAMS, MASTER_PROGRAMS } from '@/lib/qasimiaPrograms'

// Public Al Qasimia anketa endpoint. Works without an account (like /api/apply-saudi);
// if the visitor is signed in, the application is linked to their account.
// Writes with the service role, never returns anything but the new id.

const GMAIL_RE = /^[^\s@]+@gmail\.com$/i
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/
const MAX = 200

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

function str(v: unknown, required: boolean): string | null | undefined {
  if (v === undefined || v === null || v === '') return required ? undefined : null
  if (typeof v !== 'string') return undefined
  const s = v.trim()
  if (!s) return required ? undefined : null
  if (s.length > MAX) return undefined
  return s
}

export async function POST(req: NextRequest) {
  try {
    const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
    if (rateLimited(ip)) return NextResponse.json({ error: 'too_many_requests' }, { status: 429 })

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') return NextResponse.json({ error: 'invalid_body' }, { status: 400 })

    // Honeypot: real users never see or fill this field
    if (body.website) return NextResponse.json({ ok: true })

    const f = {
      full_name:       str(body.full_name, true),
      email:           str(body.email, true),
      phone:           str(body.phone, true),
      extra_phone:     str(body.extra_phone, false),
      social_media:    str(body.social_media, false),
      nearest_airport: str(body.nearest_airport, true),
      father_name:     str(body.father_name, true),
      father_phone:    str(body.father_phone, true),
      mother_name:     str(body.mother_name, true),
      mother_phone:    str(body.mother_phone, true),
      friend_name:     str(body.friend_name, true),
      friend_phone:    str(body.friend_phone, true),
      school_name:     str(body.school_name, true),
      school_language: str(body.school_language, true),
      gpa:             str(body.gpa, true),
      known_languages: str(body.known_languages, true),
    }
    const bad = Object.entries(f).find(([, v]) => v === undefined)
    if (bad) return NextResponse.json({ error: `invalid_${bad[0]}` }, { status: 400 })
    if ((f.full_name as string).length < 3) return NextResponse.json({ error: 'invalid_full_name' }, { status: 400 })
    if (!GMAIL_RE.test(f.email as string)) return NextResponse.json({ error: 'invalid_email' }, { status: 400 })
    for (const k of ['phone', 'father_phone', 'mother_phone', 'friend_phone', 'extra_phone'] as const) {
      if (f[k] && !PHONE_RE.test(f[k] as string)) return NextResponse.json({ error: `invalid_${k}` }, { status: 400 })
    }

    const degree = body.degree_type
    if (degree !== 'bachelor' && degree !== 'master') return NextResponse.json({ error: 'invalid_degree' }, { status: 400 })
    const allowed = (degree === 'bachelor' ? BACHELOR_PROGRAMS : MASTER_PROGRAMS).map(p => p.ar)
    const programs = body.programs
    if (!Array.isArray(programs) || programs.length !== 2 || new Set(programs).size !== 2 ||
        !programs.every((p: unknown) => typeof p === 'string' && allowed.includes(p))) {
      return NextResponse.json({ error: 'invalid_programs' }, { status: 400 })
    }

    if (!PACKAGES.includes(body.package)) return NextResponse.json({ error: 'invalid_package' }, { status: 400 })
    const pkg = body.package as Pkg
    const price = SAUDI_PACKAGES[pkg].priceUSD // price always resolved server-side

    const supabase = getSupabase()

    // Optional: link to the signed-in account
    let userId: string | null = null
    const token = req.headers.get('Authorization')?.replace('Bearer ', '')
    if (token) {
      const { data } = await supabase.auth.getUser(token)
      userId = data.user?.id ?? null
    }

    const extraData = {
      university: 'Al Qasimia University',
      degree_type: degree,
      programs,
      package: pkg,
      package_price_usd: price,
      email: (f.email as string).toLowerCase(),
      mobile: f.phone,
      extra_phone: f.extra_phone,
      social_media: f.social_media,
      nearest_airport: f.nearest_airport,
      father: { name: f.father_name, phone: f.father_phone },
      mother: { name: f.mother_name, phone: f.mother_phone },
      friend: { name: f.friend_name, phone: f.friend_phone },
      school_name: f.school_name,
      school_language: f.school_language,
      gpa: f.gpa,
      known_languages: f.known_languages,
      lang: typeof body.lang === 'string' ? body.lang.slice(0, 5) : null,
      guest: !userId,
    }

    const { data: app, error } = await supabase
      .from('applications')
      .insert({
        user_id:            userId,
        country:            'AE',
        service_package:    pkg,
        status:             'REGISTERED',
        full_name:          f.full_name,
        phone:              f.phone,
        education_level:    degree,
        guardian_name:      f.father_name,
        guardian_phone:     f.father_phone,
        selected_faculties: programs.map((p: string) => ({
          university_id: 'alqasimia', university_name: 'Al Qasimia University', faculty: p,
        })),
        extra_data:         extraData,
      })
      .select('id')
      .single()

    if (error || !app) {
      console.error('apply-qasimia insert error:', error)
      return NextResponse.json({ error: 'internal_error' }, { status: 500 })
    }

    await notifyAdmin(
      `🇦🇪 Новая заявка — Al Qasimia\n\n` +
      `Имя: ${f.full_name}\n` +
      `Gmail: ${extraData.email}\n` +
      `Телефон: ${f.phone}\n` +
      `Знакомый: ${f.friend_name}, ${f.friend_phone}\n` +
      `Уровень: ${degree === 'master' ? 'Магистратура' : 'Бакалавриат'}\n` +
      `Факультеты: ${programs.join(', ')}\n` +
      `Тариф: ${pkg === 'VIP' ? 'VIP' : 'Standard'} — $${price}\n` +
      `${userId ? 'С аккаунтом' : 'Без аккаунта'}\n` +
      `ID: ${app.id.slice(0, 8)}\n\n` +
      `https://tarjumanedu.com/admin/qasimia`
    ).catch(console.error)

    if (userId) {
      const { data: u } = await supabase.from('users').select('telegram_chat_id').eq('id', userId).single()
      if (u?.telegram_chat_id) {
        await sendTelegram(
          `✅ Заявка принята!\n\nЗдравствуйте, ${f.full_name}!\n\n` +
          `Ваша заявка в Al Qasimia University успешно отправлена.\n` +
          `Тариф: ${pkg === 'VIP' ? 'VIP' : 'Standard'} — $${price}\n\n` +
          `Наш менеджер свяжется с вами в течение 24 часов.`,
          undefined,
          String(u.telegram_chat_id)
        ).catch(console.error)
      }
    }

    await notifyManager({ id: app.id, form: 'qasimia', package: pkg, price, name: f.full_name as string, ref: body.ref })

    return NextResponse.json({ ok: true, id: app.id })
  } catch (err) {
    console.error('apply-qasimia error:', err)
    return NextResponse.json({ error: 'internal_error' }, { status: 500 })
  }
}
