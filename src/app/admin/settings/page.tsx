import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'
import SettingsForm from '@/components/admin/SettingsForm'

export default async function SettingsPage() {
  const session = await getServerSession(authOptions)
  const tenantId = (session?.user as any)?.tenant_id

  const { data: tenant } = await supabaseAdmin
    .from('tenants')
    .select('id, name, subdomain, admin_email, primary_colour, retention_days, logo_url')
    .eq('id', tenantId)
    .single()

  return (
    <div style={{ padding: '32px 36px', maxWidth: 640 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>Settings</h1>
      <p style={{ fontSize: 14, color: 'var(--ink2)', marginBottom: 36 }}>
        Manage your tenant configuration.
      </p>
      <SettingsForm tenant={tenant} />
    </div>
  )
}
