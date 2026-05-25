// ─── Enums ────────────────────────────────────────────────────────────────────

export type Cluster = 'Analytical' | 'Creative' | 'Social' | 'Enterprising'
export type EducationLevel = 'UG' | 'PG'
export type LeadStatus = 'New' | 'Contacted' | 'Followed up' | 'Enrolled'
export type AdminRole = 'admin' | 'super_admin'

// ─── DB row types ─────────────────────────────────────────────────────────────

export interface Tenant {
  id: string
  name: string
  subdomain: string
  admin_email: string
  logo_blob_id: string | null
  logo_url: string | null
  primary_colour: string
  retention_days: number
  created_at: string
  active: boolean
}

export interface Question {
  id: string
  tenant_id: string
  order: number
  text: string
  primary_cluster: Cluster
  opposite_cluster: Cluster | null
}

export interface Programme {
  id: string
  tenant_id: string
  name: string
  primary_cluster: Cluster
  url: string
  short_description: string
  priority: number
  brochure_url: string | null
}

export interface Lead {
  id: string
  tenant_id: string
  name: string
  email: string
  phone_raw: string
  phone_normalized: string | null
  education_level: EducationLevel
  track: string | null
  previous_degree: string | null
  job_role: string | null
  scores_json: ClusterScores
  recommendations_json: Recommendation[]
  actions_json: LeadActions
  status: LeadStatus
  utm_json: Record<string, string>
  consent_granted: boolean
  consent_policy_version: string
  consent_timestamp: string
  created_at: string
  deleted_at: string | null
  internal_note: string | null
}

export interface LeadAnswer {
  id: string
  lead_id: string
  question_id: string
  option_key: OptionKey
  option_label: string
}

export interface AdminUser {
  id: string
  tenant_id: string | null
  email: string
  role: AdminRole
  created_at: string
}

// ─── Quiz / Scoring ───────────────────────────────────────────────────────────

export type OptionKey = 'strongly_agree' | 'agree' | 'disagree' | 'strongly_disagree'

export interface ClusterScores {
  Analytical: number
  Creative: number
  Social: number
  Enterprising: number
}

export interface Recommendation {
  programme_id: string
  name: string
  cluster: Cluster
  score: number
  short_description: string
  url: string
}

export interface LeadActions {
  brochure_requested: boolean
  contact_requested: boolean
}

// ─── API payloads ─────────────────────────────────────────────────────────────

export interface QuizSubmitPayload {
  tenant_id: string
  name: string
  email: string
  phone_raw: string
  education_level: EducationLevel
  track?: string
  previous_degree?: string
  job_role?: string
  consent_granted: boolean
  consent_policy_version: string
  answers: { question_id: string; option_key: OptionKey }[]
  utm: Record<string, string>
  client_meta: { ip?: string; user_agent?: string }
}

export interface QuizSubmitResponse {
  lead_id: string
  recommendations: Recommendation[]
  confidence: number
}

// ─── Admin filter params ──────────────────────────────────────────────────────

export interface LeadFilters {
  programme?: string
  confidence_min?: number
  confidence_max?: number
  status?: LeadStatus
  date_from?: string
  date_to?: string
  page?: number
  page_size?: number
}
