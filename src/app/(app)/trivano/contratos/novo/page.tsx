import { createClient } from '@/lib/supabase/server'
import ContratoForm from '@/components/trivano/ContratoForm'
export const dynamic = 'force-dynamic'
export default async function NovoContratoPage() {
  const supabase = createClient()
  const { data: contratantes } = await supabase
    .from('trivano_contratantes').select('id, razao_social, nome_fantasia').eq('ativa', true)
  return (
    <div className="space-y-5 max-w-4xl">
      <div><h1 className="text-xl font-bold text-white">Novo Contrato</h1>
        <p className="text-gray-500 text-sm">Configure o contrato entre a TRIVANO e uma Contratante do Grupo Perenyi</p></div>
      <ContratoForm contratantes={contratantes ?? []} />
    </div>
  )
}
