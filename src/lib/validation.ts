import { z } from 'zod'

export const quizSubmitSchema = z.object({
  tenant_id:               z.string().uuid(),
  name:                    z.string().min(1).max(200),
  email:                   z.string().email(),
  phone_raw:               z.string().min(6).max(30),
  education_level:         z.enum(['UG', 'PG']),
  track:                   z.string().optional(),
  previous_degree:         z.string().optional(),
  job_role:                z.string().optional(),
  consent_granted:         z.literal(true, { message: 'Consent is required' }),
  consent_policy_version:  z.string().min(1),
  answers: z.array(z.object({
    question_id: z.string().uuid(),
    option_key:  z.enum(['strongly_agree', 'agree', 'disagree', 'strongly_disagree']),
  })).length(12),
  utm:         z.record(z.string(), z.string()).default({}),
  client_meta: z.object({
    ip:         z.string().optional(),
    user_agent: z.string().optional(),
  }).default({}),
})

export const leadUpdateSchema = z.object({
  lead_id:       z.string().uuid(),
  status:        z.enum(['New', 'Contacted', 'Followed up', 'Enrolled']).optional(),
  internal_note: z.string().max(2000).optional(),
})

export const createTenantSchema = z.object({
  name:           z.string().min(2).max(200),
  subdomain:      z.string().min(2).max(60).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers and hyphens only'),
  admin_email:    z.string().email(),
  primary_colour: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#1A1A18'),
  retention_days: z.coerce.number().int().min(30).max(3650).default(365),
})
