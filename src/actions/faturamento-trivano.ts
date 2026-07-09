'use server'
// Server Actions — Faturamento TRIVANO (NFS-e + Boleto Inter)
// As NFS-e aqui são EXCLUSIVAMENTE da TRIVANO para Perenyi/Ambicontrol
// pelos serviços administrativos. NÃO são NFS-e dos serviços industriais.
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const nfseSchema = z.object({
  contratante_id: z.string().uuid(),
  contrato_id: z.string().uuid().optional().nullable(),
  mes_referencia: z.string().regex(/^\d{4}-\d{2}$/),
  valor_fixo: z.number().min(0),
  valor_variavel: z.number().min(0).default(0),
  valor_comissoes: z.number().min(0).default(0),
  valor_despesas: z.number().min(0).default(0),
  data_vencimento: z.string().optional().nullable(),
  comissoes_ids: z.array(z.string().uuid()).default([]),
  despesas_ids: z.array(z.string().uuid()).default([]),
  descricao_servico: z.string().optional().nullable(),
  info_complementares: z.string().optional().nullable(),
  observacoes: z.string().optional().nullable(),
})

/**
 * Cria um rascunho de NFS-e TRIVANO.
 * O rascunho consolida os valores do mês (fixo + variável + comissões + despesas).
 * A emissão efetiva é feita MANUALMENTE no portal EmissorNacional (GovBr),
 * pois o TrivCom não tem integração direta — o acesso é por credencial pessoal GovBr,
 * sem API pública disponível para automação via MEI.
 * Após emitir no portal, o usuário registra o número e código de verificação aqui.
 */
export async function criarRascunhoNFSe(data: z.infer<typeof nfseSchema>) {
  const parsed = nfseSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Verifica se já existe NFS-e para o mesmo mês/contratante
  const { data: existente } = await supabase
    .from('trivano_nfse')
    .select('id, status')
    .eq('contratante_id', parsed.data.contratante_id)
    .eq('mes_referencia', parsed.data.mes_referencia)
    .not('status', 'eq', 'cancelada')
    .maybeSingle()

  if (existente) {
    return { error: `Já existe NFS-e ${existente.status} para este contratante em ${parsed.data.mes_referencia}` }
  }

  const valor_total = Number((
    parsed.data.valor_fixo +
    parsed.data.valor_variavel +
    parsed.data.valor_comissoes +
    parsed.data.valor_despesas
  ).toFixed(2))

  // Busca a descrição padrão do contrato se não informada
  let descricao_servico = parsed.data.descricao_servico
  if (!descricao_servico && parsed.data.contrato_id) {
    const { data: contrato } = await supabase
      .from('trivano_contratos')
      .select('nfse_descricao_custom')
      .eq('id', parsed.data.contrato_id)
      .single()
    descricao_servico = contrato?.nfse_descricao_custom ?? null
  }

  // Se ainda não tem, busca o padrão do perfil TRIVANO
  if (!descricao_servico) {
    const { data: perfil } = await supabase
      .from('trivano_perfil').select('nfse_descricao_servico').single()
    descricao_servico = perfil?.nfse_descricao_servico ?? null
  }

  const { data: nfse, error } = await supabase
    .from('trivano_nfse')
    .insert({
      ...parsed.data,
      valor_total,
      descricao_servico,
      status: 'rascunho',
      status_pagamento: 'pendente',
    })
    .select().single()

  if (error) return { error: error.message }

  // Marca despesas como incluídas neste faturamento
  if (parsed.data.despesas_ids.length > 0) {
    await supabase.from('trivano_despesas')
      .update({ faturado: true, faturamento_id: nfse.id })
      .in('id', parsed.data.despesas_ids)
  }

  revalidatePath('/trivano/faturamento')
  return { data: nfse }
}

/**
 * Registra os dados da NFS-e após emissão manual no portal EmissorNacional.
 * O usuário emite no GovBr e volta aqui para registrar o número e código.
 */
export async function registrarNFSeEmitida(
  id: string,
  dados: {
    numero_nfse: string
    codigo_verificacao: string
    data_emissao: string
    pdf_url?: string | null
    xml_url?: string | null
  }
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_nfse')
    .update({
      numero_nfse: dados.numero_nfse,
      codigo_verificacao: dados.codigo_verificacao,
      data_emissao: dados.data_emissao,
      pdf_url: dados.pdf_url ?? null,
      xml_url: dados.xml_url ?? null,
      status: 'emitida',
      atualizado_em: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/faturamento')
  revalidatePath(`/trivano/faturamento/${id}`)
  return { data: true }
}

/**
 * Registra o recebimento do pagamento (confirmação de liquidação).
 */
export async function registrarPagamentoNFSe(id: string, dataPagamento: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_nfse')
    .update({
      data_pagamento: dataPagamento,
      status_pagamento: 'pago',
      atualizado_em: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/faturamento')
  return { data: true }
}

/**
 * Registra boleto emitido via Banco Inter PJ.
 * Por enquanto manual — o usuário preenche após emitir pelo app/site do Inter.
 * Quando a API do Inter estiver disponível (sandbox gratuito), integrar aqui.
 */
export async function registrarBoletoInter(
  nfseId: string,
  boleto: {
    numero: string
    linha_digitavel: string
    pix_copia_cola: string | null
    valor: number
    vencimento: string
    url: string | null
  }
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_nfse')
    .update({
      boleto_numero: boleto.numero,
      boleto_linha_digitavel: boleto.linha_digitavel,
      boleto_pix_copia_cola: boleto.pix_copia_cola,
      boleto_valor: boleto.valor,
      boleto_vencimento: boleto.vencimento,
      boleto_url: boleto.url,
      boleto_status: 'aberto',
      atualizado_em: new Date().toISOString(),
    })
    .eq('id', nfseId)

  if (error) return { error: error.message }
  revalidatePath(`/trivano/faturamento/${nfseId}`)
  return { data: true }
}
