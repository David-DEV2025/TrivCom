'use server'
// Server Actions — Mala Direta (Resend)
// Campanhas de e-mail para leads (postos de combustível)
// Provedor: Resend — gratuito até 100 e-mails/dia, 3.000/mês
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import crypto from 'crypto'

const campanhaSchema = z.object({
  titulo: z.string().min(3),
  assunto_email: z.string().min(3),
  template_html: z.string().min(10),
  agendada_para: z.string().optional().nullable(),
})

export async function criarCampanha(data: z.infer<typeof campanhaSchema>) {
  const parsed = campanhaSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: campanha, error } = await supabase
    .from('mala_direta_campanhas')
    .insert({ ...parsed.data, criado_por: user.id })
    .select().single()

  if (error) return { error: error.message }
  revalidatePath('/trivano/mala-direta')
  return { data: campanha }
}

/**
 * Adiciona postos (leads) como destinatários de uma campanha.
 * Respeita o opt-out já registrado no banco.
 */
export async function adicionarDestinatarios(
  campanhaId: string,
  postoIds: string[]
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Busca postos que aceitam mala direta e têm e-mail
  const { data: postos } = await supabase
    .from('trivano_postos')
    .select('id, email_contato, nome_fantasia, razao_social')
    .in('id', postoIds)
    .eq('aceita_mala_direta', true)
    .not('email_contato', 'is', null)

  if (!postos?.length) return { error: 'Nenhum posto elegível (sem e-mail ou opt-out)' }

  const destinatarios = postos.map(p => ({
    campanha_id: campanhaId,
    posto_id: p.id,
    email: p.email_contato!,
    nome: p.nome_fantasia ?? p.razao_social,
    optout_token: crypto.randomBytes(32).toString('hex'),
    status: 'pendente',
  }))

  const { error } = await supabase.from('mala_direta_envios').insert(destinatarios)
  if (error) return { error: error.message }

  // Atualiza contagem
  await supabase.from('mala_direta_campanhas')
    .update({ total_destinatarios: destinatarios.length })
    .eq('id', campanhaId)

  revalidatePath(`/trivano/mala-direta/${campanhaId}`)
  return { data: { adicionados: destinatarios.length } }
}

/**
 * Dispara os e-mails via Resend.
 * Processa em lotes de 50 para respeitar o rate limit da API.
 * Cada e-mail inclui link de opt-out único.
 */
export async function dispararCampanha(campanhaId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const RESEND_API_KEY = process.env.RESEND_API_KEY
  if (!RESEND_API_KEY) return { error: 'RESEND_API_KEY não configurada' }

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://triv-com.vercel.app'

  // Busca campanha e destinatários pendentes
  const [{ data: campanha }, { data: envios }] = await Promise.all([
    supabase.from('mala_direta_campanhas').select('*').eq('id', campanhaId).single(),
    supabase.from('mala_direta_envios')
      .select('*').eq('campanha_id', campanhaId)
      .eq('status', 'pendente').eq('optout', false),
  ])

  if (!campanha) return { error: 'Campanha não encontrada' }
  if (!envios?.length) return { error: 'Nenhum destinatário pendente' }

  // Marca campanha como enviando
  await supabase.from('mala_direta_campanhas')
    .update({ status: 'enviando' }).eq('id', campanhaId)

  let enviados = 0
  let erros = 0

  // Processa em lotes de 50
  const LOTE = 50
  for (let i = 0; i < envios.length; i += LOTE) {
    const lote = envios.slice(i, i + LOTE)

    for (const envio of lote) {
      // Insere link de opt-out no HTML
      const htmlComOptout = campanha.template_html.replace(
        '{{OPTOUT_LINK}}',
        `${APP_URL}/api/mala-direta/optout?token=${envio.optout_token}`
      )

      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'TRIVANO <contato@trivano.com.br>',
            to: [envio.email],
            subject: campanha.assunto_email,
            html: htmlComOptout,
          }),
        })

        const json = await res.json()

        if (res.ok) {
          await supabase.from('mala_direta_envios').update({
            status: 'enviado',
            resend_email_id: json.id,
            enviado_em: new Date().toISOString(),
          }).eq('id', envio.id)
          enviados++
        } else {
          await supabase.from('mala_direta_envios').update({
            status: 'erro',
            erro_msg: json.message ?? 'Erro desconhecido',
          }).eq('id', envio.id)
          erros++
        }
      } catch (err) {
        await supabase.from('mala_direta_envios').update({
          status: 'erro', erro_msg: String(err),
        }).eq('id', envio.id)
        erros++
      }
    }
  }

  // Atualiza métricas da campanha
  await supabase.from('mala_direta_campanhas').update({
    status: 'concluida',
    enviada_em: new Date().toISOString(),
    total_enviados: enviados,
    total_erros: erros,
  }).eq('id', campanhaId)

  revalidatePath('/trivano/mala-direta')
  return { data: { enviados, erros } }
}
