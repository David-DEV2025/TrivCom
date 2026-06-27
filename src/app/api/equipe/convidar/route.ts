// POST /api/equipe/convidar
// Cria usuário e envia Magic Link via Supabase Auth Admin.
// Requer SUPABASE_SERVICE_ROLE_KEY — nunca exposta ao browser.
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  // Verifica que quem está convidando é um usuário autenticado
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await request.json()
  const { email } = body

  if (!email || !String(email).includes('@')) {
    return NextResponse.json({ error: 'E-mail inválido' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email)

  if (error) {
    // Supabase retorna "User already registered" se o e-mail já existe
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ data: { id: data.user.id, email: data.user.email } })
}
