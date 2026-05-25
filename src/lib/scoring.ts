import type { Cluster, ClusterScores, OptionKey, Question, Programme, Recommendation } from '@/types'

// ─── Option → cluster deltas ──────────────────────────────────────────────────

interface ClusterDelta {
  primary: number
  opposite: number
}

const OPTION_DELTAS: Record<OptionKey, ClusterDelta> = {
  strongly_agree:    { primary: +3, opposite: -1 },
  agree:             { primary: +1, opposite:  0 },
  disagree:          { primary: -1, opposite:  0 },
  strongly_disagree: { primary: -3, opposite: +1 },
}

// ─── Score computation ────────────────────────────────────────────────────────

export function computeRawScores(
  answers: { question_id: string; option_key: OptionKey }[],
  questions: Question[],
): ClusterScores {
  const raw: ClusterScores = { Analytical: 0, Creative: 0, Social: 0, Enterprising: 0 }

  for (const answer of answers) {
    const q = questions.find(q => q.id === answer.question_id)
    if (!q) continue
    const delta = OPTION_DELTAS[answer.option_key]
    raw[q.primary_cluster] += delta.primary
    if (q.opposite_cluster) raw[q.opposite_cluster] += delta.opposite
  }

  return raw
}

/**
 * Normalize raw cluster scores to 0–100.
 * Max possible per-cluster raw = 12 questions × +3 = +36
 * Min possible = 12 × -3 = -36  →  range = 72
 * normalised = (raw + 36) / 72 × 100
 */
export function normalizeScores(raw: ClusterScores): ClusterScores {
  const MIN = -36
  const RANGE = 72

  const normalize = (v: number) =>
    Math.round(Math.min(100, Math.max(0, ((v - MIN) / RANGE) * 100)))

  return {
    Analytical:  normalize(raw.Analytical),
    Creative:    normalize(raw.Creative),
    Social:      normalize(raw.Social),
    Enterprising: normalize(raw.Enterprising),
  }
}

// ─── Confidence ───────────────────────────────────────────────────────────────

export function computeConfidence(scores: ClusterScores): number {
  const vals = Object.values(scores).sort((a, b) => b - a)
  const top = vals[0]
  const second = vals[1] ?? 0
  if (top === 0) return 0
  return Math.round(((top - second) / top) * 100)
}

// ─── Recommendations ──────────────────────────────────────────────────────────

export function buildRecommendations(
  scores: ClusterScores,
  programmes: Programme[],
): Recommendation[] {
  // Sort clusters highest → lowest
  const ranked = (Object.entries(scores) as [Cluster, number][])
    .sort((a, b) => b[1] - a[1])

  const recs: Recommendation[] = []

  for (const [cluster] of ranked) {
    if (recs.length >= 3) break
    // Find best programme for this cluster not yet chosen (by priority asc)
    const candidates = programmes
      .filter(p => p.primary_cluster === cluster)
      .sort((a, b) => a.priority - b.priority)

    for (const p of candidates) {
      if (recs.length >= 3) break
      if (!recs.find(r => r.programme_id === p.id)) {
        recs.push({
          programme_id:      p.id,
          name:              p.name,
          cluster:           p.primary_cluster,
          score:             scores[p.primary_cluster],
          short_description: p.short_description,
          url:               p.url,
        })
      }
    }
  }

  return recs
}
