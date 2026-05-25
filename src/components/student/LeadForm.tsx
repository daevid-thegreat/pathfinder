'use client'

import { useState } from 'react'

interface LeadData {
  name: string
  email: string
  phone_raw: string
  education_level: 'UG' | 'PG'
  track?: string
  previous_degree?: string
  job_role?: string
}

interface Props {
  onSubmit: (data: LeadData) => void
  onBack: () => void
}

export default function LeadForm({ onSubmit, onBack }: Props) {
  const [data, setData] = useState<LeadData>({
    name: '', email: '', phone_raw: '', education_level: 'UG',
  })
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: keyof LeadData, v: string) =>
    setData(prev => ({ ...prev, [k]: v }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!data.name.trim())  e.name  = 'Required'
    if (!data.email.includes('@')) e.email = 'Valid email required'
    if (data.phone_raw.length < 6) e.phone = 'Valid phone required'
    if (!consent) e.consent = 'Consent is required to continue'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    onSubmit(data)
  }

  const inputStyle = (field: string): React.CSSProperties => ({
    borderColor: errors[field] ? '#D85A30' : undefined,
  })

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '64px 24px' }}>
      <p className="eyebrow" style={{ marginBottom: 16 }}>Your details</p>
      <h2 style={{ fontSize: 28, marginBottom: 32 }}>Before we start</h2>

      <label style={labelStyle}>Full name</label>
      <input placeholder="Amara Okonkwo" value={data.name}
        onChange={e => set('name', e.target.value)} style={inputStyle('name')} />
      {errors.name && <FieldError msg={errors.name} />}

      <div style={{ marginTop: 16 }}>
        <label style={labelStyle}>Email</label>
        <input type="email" placeholder="amara@email.com" value={data.email}
          onChange={e => set('email', e.target.value)} style={inputStyle('email')} />
        {errors.email && <FieldError msg={errors.email} />}
      </div>

      <div style={{ marginTop: 16 }}>
        <label style={labelStyle}>Phone</label>
        <input type="tel" placeholder="+234 800 000 0000" value={data.phone_raw}
          onChange={e => set('phone_raw', e.target.value)} style={inputStyle('phone')} />
        {errors.phone && <FieldError msg={errors.phone} />}
      </div>

      <div style={{ marginTop: 16 }}>
        <label style={labelStyle}>Education level</label>
        <select value={data.education_level}
          onChange={e => set('education_level', e.target.value as 'UG' | 'PG')}>
          <option value="UG">Undergraduate</option>
          <option value="PG">Postgraduate</option>
        </select>
      </div>

      {data.education_level === 'UG' && (
        <div style={{ marginTop: 16 }}>
          <label style={labelStyle}>Track (optional)</label>
          <select value={data.track ?? ''} onChange={e => set('track', e.target.value)}>
            <option value="">Select track</option>
            <option value="Sciences">Sciences</option>
            <option value="Arts">Arts</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>
      )}

      {data.education_level === 'PG' && (
        <>
          <div style={{ marginTop: 16 }}>
            <label style={labelStyle}>Previous degree</label>
            <select value={data.previous_degree ?? ''} onChange={e => set('previous_degree', e.target.value)}>
              <option value="">Select degree</option>
              <option>BSc</option><option>BA</option><option>BEng</option><option>LLB</option><option>MBBS</option>
            </select>
          </div>
          <div style={{ marginTop: 16 }}>
            <label style={labelStyle}>Current job role</label>
            <input placeholder="e.g. Software Engineer" value={data.job_role ?? ''}
              onChange={e => set('job_role', e.target.value)} />
          </div>
        </>
      )}

      <div style={{
        display: 'flex', gap: 12, alignItems: 'flex-start', marginTop: 24, marginBottom: 28,
        padding: 16, background: 'var(--white)', border: '0.5px solid var(--line)',
        borderRadius: 'var(--radius-sm)', borderColor: errors.consent ? '#D85A30' : undefined,
      }}>
        <input type="checkbox" id="consent" checked={consent} onChange={e => setConsent(e.target.checked)}
          style={{ width: 'auto', marginTop: 2, flexShrink: 0 }} />
        <label htmlFor="consent" style={{ fontSize: 12, color: 'var(--ink2)', lineHeight: 1.6, cursor: 'pointer' }}>
          I consent to DBG and this university storing my information for up to 1 year
          to contact me about admissions and related services.
        </label>
      </div>
      {errors.consent && <FieldError msg={errors.consent} />}

      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-primary" onClick={handleSubmit}>Continue →</button>
        <button className="btn" onClick={onBack}>Back</button>
      </div>
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 11, letterSpacing: '0.07em',
  textTransform: 'uppercase', color: 'var(--ink2)', marginBottom: 6,
}

function FieldError({ msg }: { msg: string }) {
  return <p style={{ fontSize: 12, color: '#D85A30', marginTop: 4 }}>{msg}</p>
}
