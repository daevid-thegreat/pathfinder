'use client'

import Image from 'next/image'

interface Props {
  tenant: { name: string; logo_url: string | null; primary_colour: string }
  onStart: () => void
}

export default function LandingStep({ tenant, onStart }: Props) {
  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '64px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
        {tenant.logo_url ? (
          <Image src={tenant.logo_url} alt={tenant.name} width={36} height={36}
            style={{ borderRadius: 4, objectFit: 'contain' }} />
        ) : (
          <div style={{
            width: 36, height: 36, background: tenant.primary_colour,
            borderRadius: 4, display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 500,
          }}>
            {tenant.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <span style={{ fontSize: 14, color: 'var(--ink2)' }}>{tenant.name}</span>
      </div>

      <p className="eyebrow" style={{ marginBottom: 20 }}>Programme discovery</p>
      <h1 style={{ fontSize: 42, marginBottom: 16, color: 'var(--ink)' }}>
        Find your course<br />at {tenant.name}.
      </h1>
      <p style={{ fontSize: 16, color: 'var(--ink2)', marginBottom: 48, lineHeight: 1.7 }}>
        Answer 12 short questions and we'll match you with the
        programmes best suited to how you think.
      </p>

      <button className="btn btn-primary" onClick={onStart}>
        Begin →
      </button>
    </div>
  )
}
