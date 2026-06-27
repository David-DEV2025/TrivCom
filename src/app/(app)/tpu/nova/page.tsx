import { createClient } from '@/lib/supabase/server'
import TPUForm from '@/components/tpu/TPUForm'

export const dynamic = 'force-dynamic'

export default async function NovaTPUPage() {
  const supabase = createClient()

  const { data: clientes } = await supabase
    .from('clientes')
    .select('id, razao_social')
    .eq('ativo', true)
    .order('razao_social')

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold text-white">Nova Tabela de Preços (TPU)</h1>
        <p className="text-gray-500 text-sm">
          Itens publicados aqui são imutáveis — reajustes futuros exigem uma nova revisão
        </p>
      </div>
      <TPUForm clientes={clientes ?? []} />
    </div>
  )
}
