import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import LeadsTable from '@/components/admin/LeadsTable'

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Record<string, string>
}) {
  const session = await getServerSession(authOptions)
  const tenantId = (session?.user as any)?.tenant_id

  let query = supabaseAdmin
    .from('leads')
    .select('id, name, email, phone_raw, recommendations_json, scores_json, status, created_at', { count: 'exact' })
    .eq('tenant_id', tenantId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(0, 24)

  if (searchParams.status) query = query.eq('status', searchParams.status)
  if (searchParams.date_from) query = query.gte('created_at', searchParams.date_from)
  if (searchParams.date_to)   query = query.lte('created_at', searchParams.date_to)

  const { data: leads, count } = await query

  return (
    <div style={{ padding: '32px 36px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 26 }}>Leads</h1>
        <a href="/api/admin/leads/export" className="btn" style={{ fontSize: 13 }}>
          ↓ Export CSV
        </a>
      </div>
      <LeadsTable leads={leads ?? []} total={count ?? 0} />
    </div>
  )
}
