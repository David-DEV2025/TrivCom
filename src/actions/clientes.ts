'use server'
// Server Actions para o módulo CRM — executadas no servidor, nunca expostas ao cliente
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { ClienteInsert, ContatoInsert } from '@/types/database'

const clienteSchema = z.object({
  razao_social: z.string().min(3, 'Razão social obrigatória'),
  nome_fantasia: z.string().optional().nullable(),
  cnpj: z.string().regex(/^\d{14}$/, 'CNPJ inválido (somente dígitos, 14 chars)'),
  inscricao_estadual: z.string().optional().nullable(),
  inscricao_municipal: z.string().optional().nullable(),
  iss_retido: z.boolean().default(true),
  cfop_lc116: z.string().optional().nullable(),
  endereco_logradouro: z.string().min(3),
  endereco_numero: z.string().min(1),
  endereco_complemento: z.string().optional().nullable(),
  endereco_bairro: z.string().min(2),
  endereco_municipio: z.string().min(2),
  endereco_uf: z.string().length(2, 'UF deve ter 2 caracteres'),
  endereco_cep: z.string().regex(/^\d{8}$/, 'CEP inválido'),
  ativo: z.boolean().default(true),
  observacoes: z.string().optional().nullable(),
})

export type ClienteFormData = z.infer<typeof clienteSchema>

export async function criarCliente(data: ClienteFormData) {
  const parsed = clienteSchema.safeParse(data)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: cliente, error } = await supabase
    .from('clientes')
    .insert(parsed.data as ClienteInsert)
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/clientes')
  return { data: cliente }
}

export async function atualizarCliente(id: string, data: Partial<ClienteFormData>) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: cliente, error } = await supabase
    .from('clientes')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/clientes')
  revalidatePath(`/clientes/${id}`)
  return { data: cliente }
}

export async function criarContato(data: Omit<ContatoInsert, 'created_at'>) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: contato, error } = await supabase
    .from('contatos')
    .insert(data)
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath(`/clientes/${data.cliente_id}`)
  return { data: contato }
}
