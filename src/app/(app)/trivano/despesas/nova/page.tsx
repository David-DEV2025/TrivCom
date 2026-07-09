import { createClient } from '@/lib/supabase/server'
import NovaDespesaForm from '@/components/trivano/NovaDespesaForm'
export const dynamic = 'force-dynamic'
export default async function NovaDespesaPage() {
  const supabase = createClient()
  const { data: contratantes } = await supabase.from('trivano_contratantes').select('id, razao_social, nome_fantasia').eq('ativa', true)
  return (
    <div className="space-y-5 max-w-xl">
      <div><h1 className="text-xl font-bold text-white">Nova Despesa</h1>
        <p className="text-gray-500 text-sm">Abastecimento, hospedagem, refeição, pedágio ou outro</p></div>
      <NovaDespesaForm contratantes={contratantes ?? []} />
    </div>
  )
}
