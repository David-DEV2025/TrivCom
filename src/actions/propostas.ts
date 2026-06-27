'use server'
// Server Actions para o módulo de Propostas — CPU/PTC/CT
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { calcularValorItem, calcularValorTotalProposta } from '@/lib/pricing/engine'
import type { PropostaInsert, PropostaItemInsert, TipoDocumento } from '@/types/database'

interface ItemInput {
  ordem: number
  cod_servico: string | null
  cfop_lc116: string | null
  descricao_escopo: string
  descricao_detalhes: string | null
  mao_de_obra: string | null
  equipamentos: string | null
  unidade: string
  faixa: string | null
  tipo_preco: 'NORMAL' | 'EXTRA'
  preco_unitario_snapshot: number
  quantidade: number
  observacoes: string | null
  tpu_item_id: string | null
}

interface CriarPropostaInput {
  tipo: TipoDocumento
  cliente_id: string
  contato_id: string | null
  tpu_id: string | null
  titulo: string
  descricao_servico: string | null
  data_validade: string
  prazo_pagamento: string | null
  forma_pagamento: string | null
  observacoes: string | null
  iss_percentual: number | null
  ir_percentual: number | null
  inss_percentual: number | null
  pis_percentual: number | null
  cofins_percentual: number | null
  csll_percentual: number | null
  itens: ItemInput[]
}

/**
 * Cria uma nova proposta com seus itens, gravando o SNAPSHOT IMUTÁVEL
 * dos preços no momento da criação. Reajustes futuros na TPU de origem
 * NUNCA afetam propostas já emitidas — esta é a regra de ouro do módulo.
 */
export async function criarProposta(input: CriarPropostaInput) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  if (input.itens.length === 0) {
    return { error: 'Adicione ao menos um item à proposta' }
  }

  // Gera número sequencial do documento (CPU-NNN/AAAA)
  const ano = new Date().getFullYear()
  const { count } = await supabase
    .from('propostas')
    .select('*', { count: 'exact', head: true })
    .eq('tipo', input.tipo)
    .gte('data_emissao', `${ano}-01-01`)

  const sequencial = String((count ?? 0) + 1).padStart(3, '0')
  const numero = `${input.tipo}-${sequencial}/${ano}`

  // Calcula valores dos itens (servidor é a fonte de verdade, não confia no client)
  const itensCalculados = input.itens.map(item => ({
    ...item,
    valor_total: calcularValorItem(item.preco_unitario_snapshot, item.quantidade),
  }))
  const valorTotal = calcularValorTotalProposta(itensCalculados)

  const propostaPayload: PropostaInsert = {
    numero,
    tipo: input.tipo,
    revisao: 0,
    cliente_id: input.cliente_id,
    contato_id: input.contato_id,
    tpu_id: input.tpu_id,
    status: 'rascunho',
    titulo: input.titulo,
    descricao_servico: input.descricao_servico,
    data_emissao: new Date().toISOString().slice(0, 10),
    data_validade: input.data_validade,
    prazo_execucao: null,
    prazo_pagamento: input.prazo_pagamento,
    forma_pagamento: input.forma_pagamento,
    valor_total: valorTotal,
    observacoes: input.observacoes,
    iss_percentual: input.iss_percentual,
    ir_percentual: input.ir_percentual,
    inss_percentual: input.inss_percentual,
    pis_percentual: input.pis_percentual,
    cofins_percentual: input.cofins_percentual,
    csll_percentual: input.csll_percentual,
    criado_por: user.id,
    aprovado_por: null,
    aprovado_em: null,
  }

  const { data: proposta, error: propostaError } = await supabase
    .from('propostas')
    .insert(propostaPayload)
    .select()
    .single()

  if (propostaError || !proposta) {
    return { error: propostaError?.message ?? 'Erro ao criar proposta' }
  }

  // Insere itens vinculados, com proposta_id e valores recalculados no servidor
  const itensPayload: PropostaItemInsert[] = itensCalculados.map(item => ({
    proposta_id: proposta.id,
    ordem: item.ordem,
    cod_servico: item.cod_servico,
    cfop_lc116: item.cfop_lc116,
    descricao_escopo: item.descricao_escopo,
    descricao_detalhes: item.descricao_detalhes,
    mao_de_obra: item.mao_de_obra,
    equipamentos: item.equipamentos,
    unidade: item.unidade as any,
    faixa: item.faixa,
    tipo_preco: item.tipo_preco,
    preco_unitario_snapshot: item.preco_unitario_snapshot,
    quantidade: item.quantidade,
    valor_total: item.valor_total,
    observacoes: item.observacoes,
    tpu_item_id: item.tpu_item_id,
  }))

  const { error: itensError } = await supabase.from('proposta_itens').insert(itensPayload)

  if (itensError) {
    // Rollback manual — remove a proposta órfã
    await supabase.from('propostas').delete().eq('id', proposta.id)
    return { error: `Erro ao gravar itens: ${itensError.message}` }
  }

  revalidatePath('/propostas')
  return { data: proposta }
}
