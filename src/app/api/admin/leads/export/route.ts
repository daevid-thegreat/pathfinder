import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireRole, isNextResponse } from '@/lib/guard'

export async function GET(req: NextRequest) {
  const auth = await requireRole('admin')
  if (isNextResponse(auth)) return auth

  const { tenant_id } = auth.user
  const p = req.nextUrl.searchParams

  let query = supabaseAdmin
    .from('leads')
    .select('name,email,phone_raw,education_level,recommendations_json,scores_json,status,created_at,utm_json,internal_note')
    .eq('tenant_id', tenant_id!)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (p.get('status'))    query = query.eq('status', p.get('status')!)
  if (p.get('date_from')) query = query.gte('created_at', p.get('date_from')!)
  if (p.get('date_to'))   query = query.lte('created_at', p.get('date_to')!)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const headers = ['Name','Email','Phone','Education','Programme','Confidence','Status','Date','UTM Source','Notes']
  const rows = (data ?? []).map(l => {
    const rec = (l.recommendations_json as any[])?.[0]
    return [
      l.name, l.email, l.phone_raw, l.education_level,
      rec?.name ?? '', rec?.score ?? '',
      l.status, l.created_at?.split('T')[0] ?? '',
      (l.utm_json as any)?.utm_source ?? '',
      l.internal_note ?? '',
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
  })

  const csv = [headers.join(','), ...rows].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type':        'text/csv',
      'Content-Disposition': `attachment; filename="leads-${new Date().toISOString().split('T')[0]}.csv"`,
    },
  })
}
