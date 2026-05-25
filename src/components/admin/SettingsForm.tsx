'use client'

import { useState } from 'react'

interface Tenant {
  id: string
  name: string
  subdomain: string
  admin_email: string
  primary_colour: string
  retention_days: number
  logo_url: string | null
}

interface Props {
  tenant: Tenant | null
}

export default function SettingsForm({ tenant }: Props) {
  const [name, setName]                   = useState(tenant?.name ?? '')
  const [email, setEmail]                 = useState(tenant?.admin_email ?? '')
  const [colour, setColour]               = useState(tenant?.primary_colour ?? '#1A1A18')
  const [retention, setRetention]         = useState(tenant?.retention_days ?? 365)
  const [password, setPassword]           = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving]               = useState(false)
  const [saved, setSaved]                 = useState(false)
  const [error, setError]                 = useState('')

  const handleSave = async () => {
    setError('')
    if (password && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSaving(true)

    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, admin_email: email, primary_colour: colour, retention_days: retention, password: password || undefined }),
    })

    setSaving(false)
    if (res.ok) {
      setSaved(true)
      setPassword('')
      setConfirmPassword('')
      setTimeout(() => setSaved(false), 3000)
    } else {
      const d = await res.json()
      setError(d.error ?? 'Failed to save.')
    }
  }

  return (
    <div>
      {/* Tenant info */}
      <Section label="Tenant info">
        <Field label="University name">
          <input value={name} onChange={e => setName(e.target.value)} />
        </Field>
        <Field label="Subdomain">
          <div style={{ display: 'flex', alignItems: 'center', border: '0.5px solid var(--line)', borderRadius: 4, background: 'var(--white)', overflow: 'hidden' }}>
            <input value={tenant?.subdomain ?? ''} disabled
              style={{ border: 'none', flex: 1, borderRadius: 0, background: 'transparent', color: 'var(--ink3)' }} />
            <span style={{ padding: '0 12px', fontSize: 13, color: 'var(--ink3)', borderLeft: '0.5px solid var(--line)', whiteSpace: 'nowrap' }}>
              .pathfinder.dbg
            </span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 5 }}>Subdomain cannot be changed after creation.</p>
        </Field>
        <Field label="Admin email">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
        </Field>
      </Section>

      <div className="divider" />

      {/* Branding */}
      <Section label="Branding">
        <Field label="Primary colour">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="color" value={colour} onChange={e => setColour(e.target.value)}
              style={{ width: 40, height: 36, border: '0.5px solid var(--line)', borderRadius: 4, padding: 2, cursor: 'pointer' }} />
            <input value={colour} onChange={e => setColour(e.target.value)}
              style={{ flex: 1 }} placeholder="#1A1A18" />
          </div>
        </Field>
        <Field label="Logo">
          {tenant?.logo_url && (
            <img src={tenant.logo_url} alt="Current logo"
              style={{ height: 40, marginBottom: 10, borderRadius: 4, border: '0.5px solid var(--line)', padding: 4 }} />
          )}
          <div style={{
            border: '0.5px dashed var(--line)', borderRadius: 4,
            padding: 20, textAlign: 'center', cursor: 'pointer', background: 'var(--white)',
          }}>
            <p style={{ fontSize: 13, color: 'var(--ink3)' }}>Click to upload a new logo</p>
            <p style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 4 }}>PNG or SVG, max 2MB</p>
          </div>
        </Field>
      </Section>

      <div className="divider" />

      {/* Data retention */}
      <Section label="Data retention">
        <Field label="Retain leads for (days)">
          <input type="number" value={retention} min={30} max={3650}
            onChange={e => setRetention(Number(e.target.value))} />
          <p style={{ fontSize: 11, color: 'var(--ink3)', marginTop: 5 }}>
            Leads older than this will be anonymised automatically. Default is 365 days.
          </p>
        </Field>
      </Section>

      <div className="divider" />

      {/* Change password */}
      <Section label="Change password">
        <Field label="New password">
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="Leave blank to keep current" />
        </Field>
        <Field label="Confirm new password">
          <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password" />
        </Field>
      </Section>

      {error && (
        <p style={{ fontSize: 13, color: '#D85A30', marginBottom: 16 }}>{error}</p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {saved && <p style={{ fontSize: 13, color: '#0F6E56' }}>Saved ✓</p>}
      </div>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <p style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 20 }}>
        {label}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--ink2)', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  )
}
