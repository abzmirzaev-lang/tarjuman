import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminAuth'
import { AQ_COUNTRY, AQ_TRANSITIONS } from '@/lib/qasimiaAdmin'

// Moves an Al Qasimia application one column forward on the board.
// Body: { to: 'PAID' | 'UNDER_REVIEW' | 'SUBMITTED', login?, password? }
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { to, login, password } = await req.json().catch(() => ({}))
  const allowedFrom = typeof to === 'string' ? AQ_TRANSITIONS[to] : undefined
  if (!allowedFrom) return NextResponse.json({ error: 'invalid_status' }, { status: 400 })

  const { data: app } = await auth.supabase
    .from('applications')
    .select('id, status, extra_data')
    .eq('id', params.id)
    .eq('country', AQ_COUNTRY)
    .single()

  if (!app) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (!allowedFrom.includes(app.status)) {
    return NextResponse.json({ error: 'wrong_status' }, { status: 400 })
  }

  const update: Record<string, unknown> = { status: to, updated_at: new Date().toISOString() }
  if (to === 'SUBMITTED') update.submitted_at = new Date().toISOString()

  // Optional Al Qasimia portal access, saved when translation is marked ready
  if (to === 'UNDER_REVIEW' && (typeof login === 'string' || typeof password === 'string')) {
    update.extra_data = {
      ...(app.extra_data ?? {}),
      portal_login: typeof login === 'string' ? login.trim() : null,
      portal_password: typeof password === 'string' ? password.trim() : null,
    }
  }

  const { error } = await auth.supabase.from('applications').update(update).eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, extra_data: update.extra_data ?? app.extra_data })
}
