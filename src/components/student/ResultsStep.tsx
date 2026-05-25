'use client'

import type { Recommendation } from '@/types'

interface Props {
  tenant: { name: string; primary_colour: string }
  recommendations: Recommendation[]
  confidence: number
  onRestart: () => void
}

export default function ResultsStep({ recommendations, confidence, onRestart }: Props) {
  const [top, ...alts] = recommendations

  const handleAction = async (action: 'brochure' | 'contact') => {
    // In production: PATCH /api/quiz/actions with lead_id
    alert(action === 'brochure' ? 'Brochure request sent!' : 'Admissions team will be in touch.')
  }

  return (
    <div style={{ maxWidth: 580, margin: '0 auto', padding: '64px 24px' }}>
      <p className="eyebrow" style={{ marginBottom: 16 }}>Your results</p>
      <h2 style={{ fontSize: 28, marginBottom: 8 }}>Your programme matches</h2>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px',
        border: '0.5px solid var(--line)', borderRadius: 20, fontSize: 12,
        color: 'var(--ink2)', marginBottom: 32,
      }}>
        ◎ {confidence}% confidence match
      </div>

      {/* Top recommendation */}
      {top && (
        <div className="card" style={{ borderColor: 'var(--ink)', marginBottom: 12 }}>
          <p style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 6 }}>
            Top recommendation
          </p>
          <h3 style={{ fontSize: 22, marginBottom: 4 }}>{top.name}</h3>
          <p style={{ fontSize: 13, color: 'var(--ink2)', marginBottom: 14 }}>{top.cluster} cluster · {top.short_description}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href={top.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: 12, padding: '7px 14px' }}>
              View programme ↗
            </a>
            <button className="btn" style={{ fontSize: 12, padding: '7px 14px' }} onClick={() => handleAction('brochure')}>
              Request brochure
            </button>
            <button className="btn" style={{ fontSize: 12, padding: '7px 14px' }} onClick={() => handleAction('contact')}>
              Speak to admissions
            </button>
          </div>
        </div>
      )}

      {/* Alternatives */}
      {alts.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
          {alts.map((r, i) => (
            <div key={r.programme_id} className="card">
              <p style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 6 }}>
                {i + 2}{i === 0 ? 'nd' : 'rd'} match
              </p>
              <h3 style={{ fontSize: 17, marginBottom: 4 }}>{r.name}</h3>
              <p style={{ fontSize: 12, color: 'var(--ink2)' }}>{r.cluster} cluster</p>
            </div>
          ))}
        </div>
      )}

      <div className="divider" />

      {/* Cluster scores */}
      <p style={{ fontSize: 12, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 16 }}>
        Your cluster scores
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
        {(['Analytical', 'Enterprising', 'Creative', 'Social'] as const).map(cluster => {
          const rec = recommendations.find(r => r.cluster === cluster)
          const score = rec?.score ?? 0
          return (
            <div key={cluster} className="card" style={{ padding: '14px 16px' }}>
              <p style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 8 }}>
                {cluster}
              </p>
              <div style={{ height: 3, background: 'var(--line)', borderRadius: 2, marginBottom: 8 }}>
                <div style={{ height: '100%', width: `${score}%`, background: 'var(--ink)', borderRadius: 2 }} />
              </div>
              <p style={{ fontSize: 22, fontWeight: 300, letterSpacing: -0.5 }}>{score}</p>
            </div>
          )
        })}
      </div>

      <button className="btn" onClick={onRestart}>← Start over</button>
    </div>
  )
}
