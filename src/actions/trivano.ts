'use server'
// Server Actions — Módulo TRIVANO
// Perfil da empresa, contratantes (Perenyi/Ambicontrol), contratos e postos
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { TrivanoPerfilUpdate } from '@/types/trivano'

// ─── PERFIL TRIVANO ───────────────────────────────────────────────────────────
export async function salvarPerfilTRIVANO(data: TrivanoPerfilUpdate) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  // Verifica se já existe perfil
  const { data: existente } = await supabase
    .from('trivano_perfil').select('id').single()

  let result
  if (existente) {
    result = await supabase.from('trivano_perfil')
      .update({ ...data, atualizado_em: new Date().toISOString() })
      .eq('id', existente.id)
      .select().single()
  } else {
    result = await supabase.from('trivano_perfil').insert(data).select().single()
  }

  if (result.error) return { error: result.error.message }
  revalidatePath('/trivano')
  return { data: result.data }
}

// ─── CONTRATANTES ─────────────────────────────────────────────────────────────
const contratanteSchema = z.object({
  razao_social: z.string().min(3),
  nome_fantasia: z.string().optional().nullable(),
  cnpj: z.string().regex(/^\d{14}$/, 'CNPJ inválido — apenas 14 dígitos'),
  inscricao_estadual: z.string().optional().nullable(),
  iss_retido: z.boolean().default(false),
  endereco: z.string().min(5),
  municipio: z.string().min(2),
  uf: z.string().length(2),
  cep: z.string().optional().nullable(),
  contato_nome: z.string().optional().nullable(),
  contato_cargo: z.string().optional().nullable(),
  contato_email: z.string().email().optional().nullable(),
  contato_telefone: z.string().optional().nullable(),
  comissao_modo: z.enum(['faixas', 'sem_comissao']),
  comissao_ativos_pct: z.number().min(0).max(100).optional().nullable(),
  comissao_inativos_pct: z.number().min(0).max(100).optional().nullable(),
  comissao_novos_pct: z.number().min(0).max(100).optional().nullable(),
  comissao_obs: z.string().optional().nullable(),
})

export async function criarContratante(data: z.infer<typeof contratanteSchema>) {
  const parsed = contratanteSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: contratante, error } = await supabase
    .from('trivano_contratantes').insert(parsed.data).select().single()

  if (error) {
    if (error.code === '23505') return { error: 'CNPJ já cadastrado' }
    return { error: error.message }
  }
  revalidatePath('/trivano/contratantes')
  return { data: contratante }
}

export async function atualizarContratante(
  id: string,
  data: Partial<z.infer<typeof contratanteSchema>>
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_contratantes')
    .update({ ...data, atualizado_em: new Date().toISOString() }).eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/contratantes')
  revalidatePath(`/trivano/contratantes/${id}`)
  return { data: true }
}

// ─── CONTRATOS ────────────────────────────────────────────────────────────────
const contratoSchema = z.object({
  contratante_id: z.string().uuid(),
  numero_contrato: z.string().optional().nullable(),
  data_inicio: z.string().min(10),
  data_fim: z.string().optional().nullable(),
  objeto: z.string().min(10),
  valor_fixo_mensal: z.number().min(0),
  adicional_produtividade_pct: z.number().min(0).max(100).optional().nullable(),
  despesas_por_conta_trivano: z.boolean().default(false),
  recursos_contratante: z.string().optional().nullable(),
  recursos_trivano: z.string().optional().nullable(),
  nfse_descricao_custom: z.string().optional().nullable(),
  status: z.enum(['ativo', 'encerrado', 'suspenso']).default('ativo'),
  observacoes: z.string().optional().nullable(),
})

export async function criarContrato(data: z.infer<typeof contratoSchema>) {
  const parsed = contratoSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: contrato, error } = await supabase
    .from('trivano_contratos').insert(parsed.data).select().single()

  if (error) return { error: error.message }
  revalidatePath('/trivano/contratos')
  return { data: contrato }
}

export async function atualizarContrato(
  id: string,
  data: Partial<z.infer<typeof contratoSchema>>
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_contratos')
    .update({ ...data, atualizado_em: new Date().toISOString() }).eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/contratos')
  return { data: true }
}

// ─── POSTOS ───────────────────────────────────────────────────────────────────
const postoSchema = z.object({
  contratante_id: z.string().uuid(),
  razao_social: z.string().min(3),
  nome_fantasia: z.string().optional().nullable(),
  cnpj: z.string().regex(/^\d{14}$/).optional().nullable(),
  bandeira: z.string().optional().nullable(),
  rede: z.string().optional().nullable(),
  endereco: z.string().optional().nullable(),
  municipio: z.string().min(2),
  uf: z.string().length(2),
  cep: z.string().optional().nullable(),
  responsavel_nome: z.string().optional().nullable(),
  responsavel_cargo: z.string().optional().nullable(),
  responsavel_tel: z.string().optional().nullable(),
  responsavel_email: z.string().email().optional().nullable(),
  tipo: z.enum(['lead', 'cliente']).default('lead'),
  aceita_mala_direta: z.boolean().default(true),
  email_contato: z.string().email().optional().nullable(),
  observacoes: z.string().optional().nullable(),
})

export async function criarPosto(data: z.infer<typeof postoSchema>) {
  const parsed = postoSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: posto, error } = await supabase
    .from('trivano_postos').insert(parsed.data).select().single()

  if (error) return { error: error.message }
  revalidatePath('/trivano/postos')
  return { data: posto }
}

export async function converterPostoEmCliente(id: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('trivano_postos')
    .update({ tipo: 'cliente', data_conversao: new Date().toISOString().slice(0, 10) })
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/trivano/postos')
  return { data: true }
}
