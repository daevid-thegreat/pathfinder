import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { quizSubmitSchema } from '@/lib/validation'
import { computeRawScores, normalizeScores, computeConfidence, buildRecommendations } from '@/lib/scoring'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })

  const parsed = quizSubmitSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const d = parsed.data

  const [{ data: questions }, { data: programmes }] = await Promise.all([
    supabaseAdmin.from('questions').select('*').eq('tenant_id', d.tenant_id).order('order'),
    supabaseAdmin.from('programmes').select('*').eq('tenant_id', d.tenant_id).order('priority'),
  ])

  if (!questions?.length || !programmes?.length) {
    return NextResponse.json({ error: 'Tenant not configured' }, { status: 404 })
  }

  const raw    = computeRawScores(d.answers, questions)
  const scores = normalizeScores(raw)
  const recs   = buildRecommendations(scores, programmes)
  const conf   = computeConfidence(scores)

  const { data: lead, error: leadErr } = await supabaseAdmin
    .from('leads')
    .insert({
      tenant_id:               d.tenant_id,
      name:                    d.name,
      email:                   d.email,
      phone_raw:               d.phone_raw,
      education_level:         d.education_level,
      track:                   d.track ?? null,
      previous_degree:         d.previous_degree ?? null,
      job_role:                d.job_role ?? null,
      scores_json:             scores,
      recommendations_json:    recs,
      actions_json:            { brochure_requested: false, contact_requested: false },
      status:                  'New',
      utm_json:                d.utm,
      consent_granted:         true,
      consent_policy_version:  d.consent_policy_version,
      consent_timestamp:       new Date().toISOString(),
    })
    .select('id')
    .single()

  if (leadErr || !lead) {
    console.error(leadErr)
    return NextResponse.json({ error: 'Failed to save lead' }, { status: 500 })
  }

  await supabaseAdmin.from('lead_answers').insert(
    d.answers.map(a => ({
      lead_id:      lead.id,
      question_id:  a.question_id,
      option_key:   a.option_key,
      option_label: a.option_key.replace(/_/g, ' '),
    }))
  )

  return NextResponse.json({ lead_id: lead.id, recommendations: recs, confidence: conf })
}
