import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminAuth'
import { DOHA_COUNTRY } from '@/lib/dohaSchool'

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { data, error } = await auth.supabase
    .from('applications')
    .select('*')
    .eq('country', DOHA_COUNTRY)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Account email (the anketa also stores its own Gmail in extra_data.email)
  const userIds = Array.from(new Set((data ?? []).map(a => a.user_id).filter(Boolean)))
  const emails: Record<string, string> = {}
  if (userIds.length) {
    const { data: users } = await auth.supabase.from('users').select('id, email').in('id', userIds)
    for (const u of users ?? []) emails[u.id] = u.email
  }

  const applications = (data ?? []).map(a => ({ ...a, account_email: emails[a.user_id] ?? null }))
  return NextResponse.json({ applications })
}
