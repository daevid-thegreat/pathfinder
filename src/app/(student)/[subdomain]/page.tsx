import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase'
import QuizShell from '@/components/student/QuizShell'

interface Props {
  params: Promise<{ subdomain: string }>
}

export default async function TenantPage({ params }: Props) {
  const { subdomain } = await params

  const { data: tenant } = await supabaseAdmin
    .from('tenants')
    .select('id, name, logo_url, primary_colour')
    .eq('subdomain', subdomain)
    .eq('active', true)
    .single()

  if (!tenant) notFound()

  const { data: questions } = await supabaseAdmin
    .from('questions')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('order')

  const { data: programmes } = await supabaseAdmin
    .from('programmes')
    .select('*')
    .eq('tenant_id', tenant.id)
    .order('priority')

  return (
    <QuizShell
      tenant={tenant}
      questions={questions ?? []}
      programmes={programmes ?? []}
    />
  )
}
