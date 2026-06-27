import { createClient } from '@/lib/supabase/server'
import OSForm from '@/components/operacoes/OSForm'

export const dynamic = 'force-dynamic'

export default async function NovaOSPage({
  searchParams,
}: {
  searchParams: { cliente_id?: string; proposta_id?: string }
}) {
  const supabase = createClient()

  const [{ data: clientes }, { data: propostas }] = await Promise.all([
    supabase.from('clientes').select('id, razao_social').eq('ativo', true).order('razao_social'),
    supabase.from('propostas')
      .select('id, numero, cliente_id, titulo')
      .eq('status', 'aprovada')
      .order('created_at', { ascending: false }),
  ])

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Nova Ordem de Serviço</h1>
        <p className="text-gray-500 text-sm">Agende e dispare a execução operacional</p>
      </div>
      <OSForm
        clientes={clientes ?? []}
        propostas={propostas ?? []}
        clienteIdInicial={searchParams.cliente_id}
        propostaIdInicial={searchParams.proposta_id}
      />
    </div>
  )
}
