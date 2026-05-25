import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireRole, isNextResponse } from '@/lib/guard'
import { leadUpdateSchema } from '@/lib/validation'

export async function GET(req: NextRequest) {
  const auth = await requireRole('admin')
  if (isNextResponse(auth)) return auth

  const { tenant_id } = auth.user
  const p = req.nextUrl.searchParams

  let query = supabaseAdmin
    .from('leads')
    .select('*', { count: 'exact' })
    .eq('tenant_id', tenant_id!)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (p.get('status'))         query = query.eq('status', p.get('status')!)
  if (p.get('date_from'))      query = query.gte('created_at', p.get('date_from')!)
  if (p.get('date_to'))        query = query.lte('created_at', p.get('date_to')!)
  if (p.get('confidence_min')) query = query.gte('confidence', Number(p.get('confidence_min')))
  if (p.get('confidence_max')) query = query.lte('confidence', Number(p.get('confidence_max')))

  const page = Math.max(0, Number(p.get('page') ?? 0))
  const size = Math.min(100, Number(p.get('page_size') ?? 25))
  query = query.range(page * size, (page + 1) * size - 1)

  const { data, count, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ leads: data, total: count, page, page_size: size })
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole('admin')
  if (isNextResponse(auth)) return auth

  const body = await req.json().catch(() => null)
  const parsed = leadUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { lead_id, status, internal_note } = parsed.data
  const update: Record<string, unknown> = {}
  if (status)                      update.status        = status
  if (internal_note !== undefined) update.internal_note = internal_note

  const { error } = await supabaseAdmin
    .from('leads')
    .update(update)
    .eq('id', lead_id)
    .eq('tenant_id', auth.user.tenant_id!)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
