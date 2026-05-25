import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { NextResponse } from 'next/server'
import type { AdminRole } from '@/types'

interface GuardedSession {
  user: {
    email: string
    role: AdminRole
    tenant_id: string | null
  }
}

/**
 * Verifies the session exists and the role matches.
 * Returns the typed session or a 401/403 NextResponse.
 */
export async function requireRole(
  requiredRole: AdminRole,
): Promise<GuardedSession | NextResponse> {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = session.user as GuardedSession['user']

  if (requiredRole === 'super_admin' && user.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (requiredRole === 'admin' && !['admin', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return { user }
}

export function isNextResponse(v: unknown): v is NextResponse {
  return v instanceof NextResponse
}
