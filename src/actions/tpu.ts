'use server'
// Server Actions para o módulo M2 — TPU (Tabelas de Preços Unitários)
// REGRA CRÍTICA: itens de TPU já publicados são IMUTÁVEIS. Reajustes de preço
// exigem criar uma NOVA TPU (nova revisão), nunca um update direto nos itens.
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { TPUInsert, TPUItemInsert, UnidadeMedida } from '@/types/database'

const tpuItemSchema = z.object({
  ordem: z.number().int().positive(),
  escopo: z.string().min(3, 'Escopo obrigatório'),
  detalhes: z.string().min(3, 'Detalhes obrigatórios'),
  mao_de_obra: z.string().optional().nullable(),
  unidade: z.enum(['DIA', 'TQ', 'M3', 'TON', 'MES', 'HR', 'UN']),
  faixa: z.string().optional().nullable(),
  faixa_min: z.number().optional().nullable(),
  faixa_max: z.number().optional().nullable(),
  preco_normal: z.number().min(0, 'Preço normal não pode ser negativo'),
  preco_extra: z.number().min(0, 'Preço extra não pode ser negativo'),
  cfop_lc116: z.string().optional().nullable(),
  observacoes: z.string().optional().nullable(),
})

const tpuSchema = z.object({
  numero: z.string().regex(/^(TPU|CPU|PTC|CT)-\d{3}\/\d{4}$/, 'Formato esperado: TPU-NNN/AAAA'),
  revisao: z.number().int().min(0).default(0),
  cliente_id: z.string().uuid().nullable(),
  descricao: z.string().min(5, 'Descrição obrigatória'),
  vigencia_inicio: z.string().min(10, 'Data de início obrigatória'),
  vigencia_fim: z.string().optional().nullable(),
  ativa: z.boolean().default(true),
  doc_fiscal_padrao: z.string().optional().nullable(),
  observacoes_gerais: z.string().optional().nullable(),
  itens: z.array(tpuItemSchema).min(1, 'Adicione ao menos um item à TPU'),
})

export type TPUFormData = z.infer<typeof tpuSchema>

/**
 * Cria uma TPU completa com todos os itens em uma única transação lógica.
 * Caso o insert de itens falhe, a TPU recém-criada é removida (rollback manual)
 * para não deixar registro órfão sem itens — Supabase client não suporta
 * transações multi-tabela nativamente neste contexto.
 */
export async function criarTPU(data: TPUFormData) {
  const parsed = tpuSchema.safeParse(data)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Verifica duplicidade de número+revisão (constraint UNIQUE no banco, mas
  // validar antes evita uma viagem desnecessária ao banco em caso de erro óbvio)
  const { data: existente } = await supabase
    .from('tpu')
    .select('id')
    .eq('numero', parsed.data.numero)
    .eq('revisao', parsed.data.revisao)
    .maybeSingle()

  if (existente) {
    return { error: `Já existe uma TPU ${parsed.data.numero} Rev.${parsed.data.revisao}` }
  }

  const tpuPayload: TPUInsert = {
    numero: parsed.data.numero,
    revisao: parsed.data.revisao,
    cliente_id: parsed.data.cliente_id,
    descricao: parsed.data.descricao,
    vigencia_inicio: parsed.data.vigencia_inicio,
    vigencia_fim: parsed.data.vigencia_fim ?? null,
    ativa: parsed.data.ativa,
    doc_fiscal_padrao: parsed.data.doc_fiscal_padrao ?? null,
    observacoes_gerais: parsed.data.observacoes_gerais ?? null,
    criado_por: user.id,
  }

  const { data: tpu, error: tpuError } = await supabase
    .from('tpu')
    .insert(tpuPayload)
    .select()
    .single()

  if (tpuError || !tpu) {
    return { error: tpuError?.message ?? 'Erro ao criar TPU' }
  }

  const itensPayload: TPUItemInsert[] = parsed.data.itens.map(item => ({
    tpu_id: tpu.id,
    ordem: item.ordem,
    escopo: item.escopo,
    detalhes: item.detalhes,
    mao_de_obra: item.mao_de_obra ?? null,
    unidade: item.unidade as UnidadeMedida,
    faixa: item.faixa ?? null,
    faixa_min: item.faixa_min ?? null,
    faixa_max: item.faixa_max ?? null,
    preco_normal: item.preco_normal,
    preco_extra: item.preco_extra,
    cfop_lc116: item.cfop_lc116 ?? null,
    observacoes: item.observacoes ?? null,
  }))

  const { error: itensError } = await supabase.from('tpu_itens').insert(itensPayload)

  if (itensError) {
    // Rollback manual — remove a TPU órfã sem itens
    await supabase.from('tpu').delete().eq('id', tpu.id)
    return { error: `Erro ao gravar itens: ${itensError.message}` }
  }

  revalidatePath('/tpu')
  return { data: tpu }
}

/**
 * Encerra a vigência de uma TPU (soft — não apaga histórico).
 * Usado quando uma nova revisão substitui a tabela vigente.
 */
export async function encerrarVigenciaTPU(id: string, dataFim: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase
    .from('tpu')
    .update({ vigencia_fim: dataFim, ativa: false })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/tpu')
  revalidatePath(`/tpu/${id}`)
  return { data: true }
}
