import { MANAGER_REF_RE } from '@/lib/managerRef'

/**
 * Copy of a new application for the Telegram manager (separate Cloudflare Worker).
 * @tarjuman_admin_bot stays the main channel: call this only AFTER the admin was notified.
 * Never throws and gives up after 3 seconds, so the client's submission cannot fail because of it.
 *
 * Only what is needed to recognise the client is sent. Do not add phones, emails,
 * passport data, documents or answers from the anketa.
 */
export interface ManagerNotice {
  id:        string | null
  form:      'qasimia' | 'saudi' | 'doha' | 'general'
  package:   string
  price:     number | null
  name:      string
  telegram?: unknown
  ref?:      unknown
}

export async function notifyManager(n: ManagerNotice): Promise<void> {
  const url = process.env.MANAGER_URL?.trim().replace(/\/+$/, '')
  const secret = process.env.MANAGER_SECRET?.trim()
  if (!url || !secret) return // not connected yet

  const nick = typeof n.telegram === 'string'
    ? n.telegram.trim().replace(/^(?:https?:\/\/)?(?:t\.me\/|@)/i, '')
    : ''

  try {
    const res = await fetch(`${url}/site-form`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
      body: JSON.stringify({
        v: 1,
        id: n.id,
        at: new Date().toISOString(),
        form: n.form,
        package: n.package,
        price: n.price,
        name: n.name.slice(0, 200),
        telegram: /^\w{4,32}$/.test(nick) ? nick : null,
        ref: typeof n.ref === 'string' && MANAGER_REF_RE.test(n.ref) ? n.ref : null,
      }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) console.error('manager notify: HTTP', res.status)
  } catch (err) {
    console.error('manager notify failed:', err instanceof Error ? err.name : 'unknown')
  }
}
