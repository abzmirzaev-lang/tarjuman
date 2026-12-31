import { NextRequest, NextResponse } from 'next/server'
import { sendTelegram } from '@/lib/telegram'
import { notifyManager } from '@/lib/managerNotify'
import { PACKAGES } from '@/types'
import type { ServicePackage } from '@/types'

const ADMIN_CHAT = process.env.TELEGRAM_ADMIN_CHAT_ID

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { full_name, phone, telegram, country, pkg, citizenship, education_level, university_name, notes, ref } = body

    if (!full_name || !phone || !country || !pkg) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const countryLabel = country === 'SA' ? '🇸🇦 Саудовская Аравия' : country === 'AE' ? '🇦🇪 ОАЭ' : country
    const p = PACKAGES[pkg as ServicePackage]
    const pkgLabel = p ? `${p.name_ru} — $${p.priceUSD}` : pkg

    const msg =
      `🌐 Новая заявка (гость)\n\n` +
      `Имя: ${full_name}\n` +
      `Телефон: ${phone}\n` +
      `Telegram: ${telegram ? `@${telegram.replace('@', '')}` : '—'}\n` +
      `Страна: ${countryLabel}\n` +
      `Образование: ${education_level || '—'}\n` +
      `Университет: ${university_name || '—'}\n` +
      `Тариф: ${pkgLabel}\n` +
      `Заметки: ${notes || '—'}\n\n` +
      `Без аккаунта — свяжитесь вручную`

    await sendTelegram(msg, undefined, ADMIN_CHAT)
    await notifyManager({
      id: null, form: 'general', package: String(pkg), price: p?.priceUSD ?? null,
      name: String(full_name), telegram, ref,
    })

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    console.error('guest apply error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}