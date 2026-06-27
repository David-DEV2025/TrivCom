import { createClient } from '@/lib/supabase/server'
import NovaPropostaForm from '@/components/propostas/NovaPropostaForm'

export const dynamic = 'force-dynamic'

export default async function NovaPropostaPage() {
  const supabase = createClient()

  const [{ data: clientes }, { data: tpus }] = await Promise.all([
    supabase.from('clientes').select('id, razao_social, cnpj, cfop_lc116, iss_retido').eq('ativo', true).order('razao_social'),
    supabase.from('tpu').select('id, numero, descricao, cliente_id').eq('ativa', true).order('numero'),
  ])

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold text-white">Nova Proposta</h1>
        <p className="text-gray-500 text-sm">Selecione a TPU de referência e monte os itens do serviço</p>
      </div>
      <NovaPropostaForm clientes={clientes ?? []} tpus={tpus ?? []} />
    </div>
  )
}
