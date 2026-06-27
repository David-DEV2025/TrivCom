'use server'
// Server Actions para o cadastro de Equipamentos (frota, certificações)
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { EquipamentoInsert } from '@/types/database'

const equipamentoSchema = z.object({
  codigo: z.string().min(1, 'Código obrigatório'),
  descricao: z.string().min(3, 'Descrição obrigatória'),
  tipo: z.string().min(2, 'Tipo obrigatório'),
  placa: z.string().optional().nullable(),
  capacidade: z.string().optional().nullable(),
  ano_fabricacao: z.number().int().optional().nullable(),
  ativo: z.boolean().default(true),
  cert_inmetro_validade: z.string().optional().nullable(),
  cert_antt_validade: z.string().optional().nullable(),
  cert_ibama_validade: z.string().optional().nullable(),
  cert_cipp_validade: z.string().optional().nullable(),
  observacoes: z.string().optional().nullable(),
})

export type EquipamentoFormData = z.infer<typeof equipamentoSchema>

export async function criarEquipamento(data: EquipamentoFormData) {
  const parsed = equipamentoSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const payload: EquipamentoInsert = {
    codigo: parsed.data.codigo,
    descricao: parsed.data.descricao,
    tipo: parsed.data.tipo,
    placa: parsed.data.placa ?? null,
    capacidade: parsed.data.capacidade ?? null,
    ano_fabricacao: parsed.data.ano_fabricacao ?? null,
    ativo: parsed.data.ativo,
    cert_inmetro_validade: parsed.data.cert_inmetro_validade ?? null,
    cert_antt_validade: parsed.data.cert_antt_validade ?? null,
    cert_ibama_validade: parsed.data.cert_ibama_validade ?? null,
    cert_cipp_validade: parsed.data.cert_cipp_validade ?? null,
    observacoes: parsed.data.observacoes ?? null,
  }

  const { data: equipamento, error } = await supabase
    .from('equipamentos')
    .insert(payload)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') return { error: `Já existe um equipamento com o código "${parsed.data.codigo}"` }
    return { error: error.message }
  }

  revalidatePath('/equipamentos')
  return { data: equipamento }
}

export async function atualizarEquipamento(id: string, data: Partial<EquipamentoFormData>) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { error } = await supabase.from('equipamentos').update(data).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/equipamentos')
  return { data: true }
}
