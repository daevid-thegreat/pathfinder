'use client'

import { useState } from 'react'
import type { Lead, LeadStatus } from '@/types'

const STATUS_COLOURS: Record<LeadStatus, { color: string; border: string }> = {
  'New':         { color: '#1A1A18', border: '#C8C5BC' },
  'Contacted':   { color: '#185FA5', border: '#B5D4F4' },
  'Followed up': { color: '#854F0B', border: '#FAC775' },
  'Enrolled':    { color: '#0F6E56', border: '#9FE1CB' },
}

interface Props {
  leads: Partial<Lead>[]
  total: number
}

export default function LeadsTable({ leads, total }: Props) {
  const [selected, setSelected] = useState<Partial<Lead> | null>(null)
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all')

  const visible = filter === 'all' ? leads : leads.filter(l => l.status === filter)

  return (
    <>
      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {(['all', 'New', 'Contacted', 'Followed up', 'Enrolled'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 14px', borderRadius: 20, fontSize: 12, cursor: 'pointer',
            border: `0.5px solid ${filter === s ? 'var(--ink)' : 'var(--line)'}`,
            background: filter === s ? 'var(--paper)' : 'var(--white)',
            color: filter === s ? 'var(--ink)' : 'var(--ink2)',
          }}>
            {s === 'all' ? `All ${total}` : s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', border: '0.5px solid var(--line)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {['Name', 'Email', 'Programme', 'Conf.', 'Status', 'Date'].map(h => (
                <th key={h} style={{
                  fontSize: 11, letterSpacing: '0.07em', textTransform: 'uppercase',
                  color: 'var(--ink3)', padding: '10px 16px', borderBottom: '0.5px solid var(--line)',
                  textAlign: 'left', fontWeight: 400,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map(lead => {
              const topRec = (lead.recommendations_json as any[])?.[0]
              const s = lead.status as LeadStatus
              const sc = STATUS_COLOURS[s] ?? STATUS_COLOURS['New']
              return (
                <tr key={lead.id} onClick={() => setSelected(lead)}
                  style={{ cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--paper)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '13px 16px', fontSize: 13, fontWeight: 500, borderBottom: '0.5px solid var(--line)' }}>{lead.name}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--ink3)', borderBottom: '0.5px solid var(--line)' }}>{lead.email}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--ink2)', borderBottom: '0.5px solid var(--line)' }}>{topRec?.name ?? '—'}</td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--ink2)', borderBottom: '0.5px solid var(--line)' }}>
                    {topRec ? `${topRec.score}%` : '—'}
                  </td>
                  <td style={{ padding: '13px 16px', borderBottom: '0.5px solid var(--line)' }}>
                    <span style={{
                      display: 'inline-block', padding: '2px 8px', borderRadius: 10,
                      fontSize: 11, border: `0.5px solid ${sc.border}`, color: sc.color,
                    }}>{s}</span>
                  </td>
                  <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--ink3)', borderBottom: '0.5px solid var(--line)' }}>
                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div style={{ padding: '12px 16px', borderTop: '0.5px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--ink3)' }}>Showing {visible.length} of {total} leads</span>
        </div>
      </div>

      {/* Lead detail modal */}
      {selected && (
        <div onClick={e => e.target === e.currentTarget && setSelected(null)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(26,26,24,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
          }}>
          <div style={{
            background: 'var(--white)', borderRadius: 'var(--radius-md)', width: 520,
            maxHeight: '85vh', overflowY: 'auto', padding: 32,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <h3 style={{ fontSize: 22 }}>{selected.name}</h3>
                <p style={{ fontSize: 13, color: 'var(--ink2)' }}>{selected.email} · {selected.phone_raw}</p>
              </div>
              <button onClick={() => setSelected(null)}
                style={{ background: 'none', border: 'none', fontSize: 20, color: 'var(--ink2)', cursor: 'pointer' }}>✕</button>
            </div>

            <SectionLabel>Cluster scores</SectionLabel>
            {Object.entries((selected.scores_json as any) ?? {}).map(([cluster, score]) => (
              <div key={cluster} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--ink2)', width: 90 }}>{cluster}</span>
                <div style={{ flex: 1, height: 2, background: 'var(--line)', borderRadius: 1 }}>
                  <div style={{ height: '100%', width: `${score}%`, background: 'var(--ink)', borderRadius: 1 }} />
                </div>
                <span style={{ fontSize: 12, color: 'var(--ink2)', width: 28, textAlign: 'right' }}>{score as number}</span>
              </div>
            ))}

            <div className="divider" />
            <SectionLabel>Recommendations</SectionLabel>
            {((selected.recommendations_json as any[]) ?? []).map((r: any, i: number) => (
              <div key={r.programme_id} style={{
                padding: '10px 14px', border: `0.5px solid ${i === 0 ? 'var(--ink)' : 'var(--line)'}`,
                borderRadius: 4, marginBottom: 8, display: 'flex', justifyContent: 'space-between',
              }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500 }}>{r.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--ink2)' }}>{r.cluster}</p>
                </div>
                <p style={{ fontSize: 11, color: 'var(--ink3)', textAlign: 'right' }}>#{i + 1}<br />{r.score}%</p>
              </div>
            ))}

            <div className="divider" />
            <SectionLabel>Update status</SectionLabel>
            <LeadStatusUpdate lead={selected} onClose={() => setSelected(null)} />
          </div>
        </div>
      )}
    </>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 12 }}>{children}</p>
}

function LeadStatusUpdate({ lead, onClose }: { lead: Partial<Lead>; onClose: () => void }) {
  const [status, setStatus] = useState<LeadStatus>(lead.status as LeadStatus ?? 'New')
  const [note, setNote] = useState(lead.internal_note ?? '')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    await fetch('/api/admin/leads', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lead_id: lead.id, status, internal_note: note }),
    })
    setSaving(false)
    onClose()
  }

  return (
    <>
      <select value={status} onChange={e => setStatus(e.target.value as LeadStatus)} style={{ marginBottom: 12 }}>
        {['New', 'Contacted', 'Followed up', 'Enrolled'].map(s => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <SectionLabel>Internal notes</SectionLabel>
      <textarea value={note} onChange={e => setNote(e.target.value)}
        placeholder="Add a note…" style={{ minHeight: 80, marginBottom: 16, resize: 'vertical' }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </>
  )
}
