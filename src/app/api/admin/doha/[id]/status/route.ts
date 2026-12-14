import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminAuth'
import { DOHA_COUNTRY, DOHA_TRANSITIONS } from '@/lib/dohaSchool'

// Moves a Doha school application one column forward on the board.
// Body: { to: 'PAID' | 'UNDER_REVIEW' | 'SUBMITTED' }
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { to } = await req.json().catch(() => ({}))
  const allowedFrom = typeof to === 'string' ? DOHA_TRANSITIONS[to] : undefined
  if (!allowedFrom) return NextResponse.json({ error: 'invalid_status' }, { status: 400 })

  const { data: app } = await auth.supabase
    .from('applications')
    .select('id, status')
    .eq('id', params.id)
    .eq('country', DOHA_COUNTRY)
    .single()

  if (!app) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (!allowedFrom.includes(app.status)) {
    return NextResponse.json({ error: 'wrong_status' }, { status: 400 })
  }

  const update: Record<string, unknown> = { status: to, updated_at: new Date().toISOString() }
  if (to === 'SUBMITTED') update.submitted_at = new Date().toISOString()

  const { error } = await auth.supabase.from('applications').update(update).eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
