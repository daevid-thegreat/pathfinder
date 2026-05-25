import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireRole, isNextResponse } from '@/lib/guard'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const settingsSchema = z.object({
  name:           z.string().min(2).max(200).optional(),
  admin_email:    z.string().email().optional(),
  primary_colour: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  retention_days: z.coerce.number().int().min(30).max(3650).optional(),
  password:       z.string().min(8).optional(),
})

export async function PUT(req: NextRequest) {
  const auth = await requireRole('admin')
  if (isNextResponse(auth)) return auth

  const body = await req.json().catch(() => null)
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }

  const { password, ...tenantFields } = parsed.data
  const tenantId = auth.user.tenant_id!

  // Update tenant fields
  if (Object.keys(tenantFields).length > 0) {
    const { error } = await supabaseAdmin
      .from('tenants')
      .update(tenantFields)
      .eq('id', tenantId)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Update password if provided
  if (password) {
    const hash = await bcrypt.hash(password, 10)
    const { error } = await supabaseAdmin
      .from('admin_users')
      .update({ password_hash: hash })
      .eq('tenant_id', tenantId)
      .eq('email', auth.user.email)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
