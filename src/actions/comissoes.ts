'use server'
// Server Actions — Comissões e Despesas de Representação TRIVANO
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { calcularComissaoTRIVANO, selecionarPercentualComissao } from '@/lib/dre/engine'

// ─── COMISSÕES ────────────────────────────────────────────────────────────────
const comissaoSchema = z.object({
  contratante_id: z.string().uuid(),
  proposta_id: z.string().uuid().optional().nullable(),
  posto_id: z.string().uuid().optional().nullable(),
  categoria_cliente: z.enum(['ativo', 'inativo', 'novo']),
  valor_bruto_fatura: z.number().min(0),
  impostos_fatura: z.number().min(0).default(0),
  mes_referencia: z.string().regex(/^\d{4}-\d{2}$/, 'Formato: AAAA-MM'),
  data_liquidacao: z.string().optional().nullable(),
  observacoes: z.string().optional().nullable(),
})

/**
 * Cria um registro de comissão a receber pela TRIVANO.
 * O percentual é buscado automaticamente do cadastro do contratante
 * conforme a categoria do cliente — nunca informado manualmente,
 * para garantir conformidade com o Anexo I do contrato.
 */
export async function criarComissao(data: z.infer<typeof comissaoSchema>) {
  const parsed = comissaoSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Busca o contratante para obter os percentuais configurados
  const { data: contratante } = await supabase
    .from('trivano_contratantes')
    .select('comissao_modo, comissao_ativos_pct, comissao_inativos_pct, comissao_novos_pct')
    .eq('id', parsed.data.contratante_id)
    .single()

  if (!contratante) return { error: 'Contratante não encontrado' }

  const percentual = selecionarPercentualComissao(
    parsed.data.categoria_cliente,
    contratante
  )

  const { valorLiquidoBase, valorComissao } = calcularComissaoTRIVANO(
    parsed.data.valor_bruto_fatura,
    parsed.data.impostos_fatura,
    percentual
  )

  const { data: comissao, error } = await supabase
    .from('trivano_comissoes')
    .insert({
      ...parsed.data,
      percentual_aplicado: percentual,
      valor_liquido_base: valorLiquidoBase,
      valor_comissao: valorComissao,
      status: parsed.data.data_liquidacao ? 'liquidado' : 'pendente',
    })
    .select().single()

  if (error) return { error: error.message }
  revalidatePath('/trivano/comissoes')
  return { data: comissao }
}

export async function liquidarComissao(id: string, dataLiquidacao: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_comissoes')
    .update({ status: 'liquidado', data_liquidacao: dataLiquidacao,
               atualizado_em: new Date().toISOString() })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/comissoes')
  return { data: true }
}

// ─── DESPESAS DE REPRESENTAÇÃO ────────────────────────────────────────────────
const despesaSchema = z.object({
  responsavel: z.string().min(1),     // 'trivano' | uuid do contratante
  contratante_id: z.string().uuid().optional().nullable(),
  categoria: z.enum(['abastecimento', 'hospedagem', 'refeicao', 'pedagio', 'outro']),
  descricao: z.string().min(3),
  data_despesa: z.string().min(10),
  valor: z.number().positive(),
  faturavel: z.boolean().default(true),
  mes_referencia: z.string().regex(/^\d{4}-\d{2}$/),
  observacoes: z.string().optional().nullable(),
})

export async function criarDespesa(data: z.infer<typeof despesaSchema>) {
  const parsed = despesaSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Se responsável é 'trivano', despesa não é faturável para nenhum contratante
  const faturavel = parsed.data.responsavel === 'trivano' ? false : parsed.data.faturavel

  const { data: despesa, error } = await supabase
    .from('trivano_despesas')
    .insert({ ...parsed.data, faturavel })
    .select().single()

  if (error) return { error: error.message }
  revalidatePath('/trivano/despesas')
  return { data: despesa }
}

export async function marcarDespesaFaturada(id: string, faturamentoId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_despesas')
    .update({ faturado: true, faturamento_id: faturamentoId })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/despesas')
  return { data: true }
}
