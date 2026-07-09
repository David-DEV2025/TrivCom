// GET /api/mala-direta/optout?token=...
// Rota pública — sem autenticação — processa opt-out de mala direta (LGPD)
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')

  if (!token) {
    return new NextResponse(
      '<html><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>Link inválido</h2></body></html>',
      { status: 400, headers: { 'Content-Type': 'text/html' } }
    )
  }

  const supabase = createClient()
  const { data: envio } = await supabase
    .from('mala_direta_envios')
    .select('id, email, optout')
    .eq('optout_token', token)
    .single()

  if (!envio) {
    return new NextResponse(
      '<html><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>Token inválido ou expirado</h2></body></html>',
      { status: 404, headers: { 'Content-Type': 'text/html' } }
    )
  }

  if (envio.optout) {
    return new NextResponse(
      `<html><body style="font-family:sans-serif;text-align:center;padding:40px;color:#333">
        <h2>Você já está descadastrado</h2>
        <p>O e-mail <strong>${envio.email}</strong> já não receberá mais comunicações.</p>
      </body></html>`,
      { headers: { 'Content-Type': 'text/html' } }
    )
  }

  await supabase.from('mala_direta_envios').update({
    optout: true,
    optout_em: new Date().toISOString(),
    status: 'optout',
  }).eq('id', envio.id)

  // Atualiza contagem da campanha
  const { data: envioAtualizado } = await supabase
    .from('mala_direta_envios').select('campanha_id').eq('id', envio.id).single()

  if (envioAtualizado?.campanha_id) {
    const { count } = await supabase
      .from('mala_direta_envios')
      .select('*', { count: 'exact', head: true })
      .eq('campanha_id', envioAtualizado.campanha_id)
      .eq('optout', true)

    await supabase.from('mala_direta_campanhas')
      .update({ total_optout: count ?? 0 })
      .eq('id', envioAtualizado.campanha_id)
  }

  return new NextResponse(
    `<html><body style="font-family:sans-serif;text-align:center;padding:40px;color:#333">
      <h2 style="color:#16a34a">✅ Descadastramento realizado</h2>
      <p>O e-mail <strong>${envio.email}</strong> foi removido da nossa lista de comunicações.</p>
      <p style="color:#888;font-size:14px;margin-top:24px">Perenyi Serviços Técnicos de Limpeza Industrial Ltda — Duque de Caxias/RJ</p>
    </body></html>`,
    { headers: { 'Content-Type': 'text/html' } }
  )
}
