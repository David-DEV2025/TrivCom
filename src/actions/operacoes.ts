'use server'
// Server Actions para o módulo M4 — Operações (Ordens de Serviço)
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { OrdemServicoInsert, TipoServico } from '@/types/database'

const osSchema = z.object({
  cliente_id: z.string().uuid('Selecione um cliente'),
  proposta_id: z.string().uuid().nullable(),
  tipo_servico: z.enum(['limpeza_industrial', 'locacao_equipamento', 'transporte_residuos', 'destinacao_residuos']),
  titulo: z.string().min(3, 'Título obrigatório'),
  descricao: z.string().optional().nullable(),
  data_agendada: z.string().optional().nullable(),
  local_logradouro: z.string().optional().nullable(),
  local_municipio: z.string().optional().nullable(),
  local_uf: z.string().optional().nullable(),
  residuo_tipo: z.string().optional().nullable(),
  residuo_quantidade_ton: z.number().optional().nullable(),
  residuo_destinatario: z.string().optional().nullable(),
  observacoes: z.string().optional().nullable(),
})

export type OSFormData = z.infer<typeof osSchema>

/**
 * Gera o próximo número sequencial de OS no formato OS-NNNN/AAAA.
 * Contagem por ano corrente para reiniciar a sequência anualmente,
 * seguindo o mesmo padrão de numeração das propostas (CPU/PTC/CT).
 */
async function gerarNumeroOS(supabase: ReturnType<typeof createClient>): Promise<string> {
  const ano = new Date().getFullYear()
  const { count } = await supabase
    .from('ordens_servico')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', `${ano}-01-01`)

  const sequencial = String((count ?? 0) + 1).padStart(4, '0')
  return `OS-${sequencial}/${ano}`
}

export async function criarOrdemServico(data: OSFormData) {
  const parsed = osSchema.safeParse(data)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const numero = await gerarNumeroOS(supabase)

  const payload: OrdemServicoInsert = {
    numero,
    proposta_id: parsed.data.proposta_id,
    cliente_id: parsed.data.cliente_id,
    status: 'pendente',
    tipo_servico: parsed.data.tipo_servico as TipoServico,
    titulo: parsed.data.titulo,
    descricao: parsed.data.descricao ?? null,
    data_agendada: parsed.data.data_agendada ?? null,
    data_inicio: null,
    data_conclusao: null,
    local_logradouro: parsed.data.local_logradouro ?? null,
    local_municipio: parsed.data.local_municipio ?? null,
    local_uf: parsed.data.local_uf ?? null,
    equipe_ids: [],
    equipamento_ids: [],
    numero_cdf: null,
    numero_manifesto: null,
    residuo_tipo: parsed.data.residuo_tipo ?? null,
    residuo_quantidade_ton: parsed.data.residuo_quantidade_ton ?? null,
    residuo_destinatario: parsed.data.residuo_destinatario ?? null,
    observacoes: parsed.data.observacoes ?? null,
    criado_por: user.id,
  }

  const { data: os, error } = await supabase
    .from('ordens_servico')
    .insert(payload)
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/operacoes')
  return { data: os }
}

/**
 * Atualiza o status de uma OS, gravando automaticamente os timestamps de
 * início/conclusão correspondentes. Centralizado aqui (em vez de no client)
 * para garantir que `data_inicio`/`data_conclusao` usem o relógio do
 * servidor, não o do navegador do operador de campo.
 */
export async function atualizarStatusOS(id: string, novoStatus: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const agora = new Date().toISOString()
  const updatePayload: Record<string, unknown> = { status: novoStatus }

  if (novoStatus === 'em_execucao') updatePayload.data_inicio = agora
  if (novoStatus === 'concluida') updatePayload.data_conclusao = agora

  const { error } = await supabase.from('ordens_servico').update(updatePayload).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/operacoes')
  revalidatePath(`/operacoes/${id}`)
  return { data: true }
}

const documentacaoResiduoSchema = z.object({
  numero_cdf: z.string().min(1, 'Informe o número do CDF').optional().nullable(),
  numero_manifesto: z.string().min(1, 'Informe o número do Manifesto').optional().nullable(),
  residuo_quantidade_ton: z.number().min(0).optional().nullable(),
})

/**
 * Registra a documentação ambiental (CDF — Certificado de Destinação Final,
 * e Manifesto de Transporte de Resíduos) após a conclusão física do serviço.
 * Esses documentos só existem depois que o resíduo chega ao destinatário —
 * por isso são preenchidos em uma etapa separada da criação da OS.
 */
export async function registrarDocumentacaoResiduo(
  id: string,
  data: { numero_cdf?: string | null; numero_manifesto?: string | null; residuo_quantidade_ton?: number | null }
) {
  const parsed = documentacaoResiduoSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase
    .from('ordens_servico')
    .update({
      numero_cdf: parsed.data.numero_cdf ?? null,
      numero_manifesto: parsed.data.numero_manifesto ?? null,
      ...(parsed.data.residuo_quantidade_ton != null
        ? { residuo_quantidade_ton: parsed.data.residuo_quantidade_ton }
        : {}),
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath(`/operacoes/${id}`)
  return { data: true }
}
