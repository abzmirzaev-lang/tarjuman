import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminAuth'
import { DOHA_COUNTRY, DOHA_DOC_KEYS, DohaDocCategory } from '@/lib/dohaSchool'

function docKey(category: unknown) {
  return typeof category === 'string' && category in DOHA_DOC_KEYS
    ? DOHA_DOC_KEYS[category as DohaDocCategory]
    : null
}

async function loadApp(supabase: any, id: string) {
  const { data } = await supabase
    .from('applications')
    .select('id, extra_data')
    .eq('id', id)
    .eq('country', DOHA_COUNTRY)
    .single()
  return data as { id: string; extra_data: Record<string, any> | null } | null
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  const category = form?.get('category')
  const key = docKey(category)
  if (!(file instanceof File) || !key) {
    return NextResponse.json({ error: 'file_and_category_required' }, { status: 400 })
  }

  const app = await loadApp(auth.supabase, params.id)
  if (!app) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filePath = `doha/${params.id}/${category}/${Date.now()}_${safeName}`

  const { error: uploadError } = await auth.supabase.storage
    .from('documents')
    .upload(filePath, file, { upsert: true, contentType: file.type || undefined })
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 })

  const docEntry = {
    file_name: file.name,
    file_path: filePath,
    file_size: file.size,
    mime_type: file.type || null,
    uploaded_at: new Date().toISOString(),
  }

  // Re-read right before writing so a parallel upload isn't lost
  const fresh = await loadApp(auth.supabase, params.id)
  const extra = fresh?.extra_data ?? {}
  const updated = [...(extra[key] ?? []), docEntry]
  const newExtra = { ...extra, [key]: updated }

  const { error } = await auth.supabase.from('applications').update({ extra_data: newExtra }).eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, extra_data: newExtra })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req)
  if (!auth.ok) return auth.response

  const { path, category } = await req.json().catch(() => ({}))
  const key = docKey(category)
  if (typeof path !== 'string' || !path.startsWith(`doha/${params.id}/`) || !key) {
    return NextResponse.json({ error: 'path_and_category_required' }, { status: 400 })
  }

  const app = await loadApp(auth.supabase, params.id)
  if (!app) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  await auth.supabase.storage.from('documents').remove([path]).catch(() => {})

  const extra = app.extra_data ?? {}
  const updated = ((extra[key] ?? []) as Array<{ file_path: string }>).filter(d => d.file_path !== path)
  const newExtra = { ...extra, [key]: updated }

  const { error } = await auth.supabase.from('applications').update({ extra_data: newExtra }).eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, extra_data: newExtra })
}
