'use client'

import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/admin',          label: 'Leads' },
  { href: '/admin/settings', label: 'Settings' },
]

export default function AdminSidebar() {
  const path = usePathname()

  return (
    <aside style={{
      width: 200, flexShrink: 0, borderRight: '0.5px solid var(--line)',
      background: 'var(--white)', display: 'flex', flexDirection: 'column',
      padding: '28px 0', minHeight: '100vh',
    }}>
      <div style={{ padding: '0 24px 20px', borderBottom: '0.5px solid var(--line)', marginBottom: 20 }}>
        <p style={{ fontSize: 11, color: 'var(--ink3)', marginBottom: 2 }}>Pathfinder by DBG</p>
        <p style={{ fontSize: 13, fontWeight: 500 }}>Admin Portal</p>
      </div>

      <nav style={{ padding: '0 12px', flex: 1 }}>
        {NAV.map(item => (
          <Link key={item.href} href={item.href} style={{
            display: 'block', padding: '9px 12px', borderRadius: 'var(--radius-sm)',
            fontSize: 13, color: path === item.href ? 'var(--ink)' : 'var(--ink2)',
            background: path === item.href ? 'var(--paper)' : 'transparent',
            fontWeight: path === item.href ? 500 : 400,
            marginBottom: 2, transition: 'all 0.12s',
          }}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div style={{ padding: '0 12px', borderTop: '0.5px solid var(--line)', paddingTop: 16 }}>
        <button onClick={() => signOut()} style={{
          display: 'block', width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-sm)',
          fontSize: 13, color: 'var(--ink2)', background: 'none', border: 'none',
          textAlign: 'left', cursor: 'pointer', transition: 'all 0.12s',
        }}>
          Sign out
        </button>
      </div>
    </aside>
  )
}
