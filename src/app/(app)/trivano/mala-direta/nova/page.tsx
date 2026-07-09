import { createClient } from '@/lib/supabase/server'
import MalaDiretaForm from '@/components/trivano/MalaDiretaForm'
export const dynamic = 'force-dynamic'

export default async function NovaMalaDiretaPage({ searchParams }: { searchParams: { posto_id?: string } }) {
  const supabase = createClient()
  const { data: postos } = await supabase
    .from('trivano_postos')
    .select('id, nome_fantasia, razao_social, email_contato, municipio, uf, aceita_mala_direta')
    .eq('ativo', true)
    .eq('aceita_mala_direta', true)
    .not('email_contato', 'is', null)
    .order('razao_social')

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Nova Campanha de Mala Direta</h1>
        <p className="text-gray-500 text-sm">Envio de e-mail em massa via Resend · Inclui link de opt-out (LGPD)</p>
      </div>
      <MalaDiretaForm postos={postos ?? []} postoIdInicial={searchParams.posto_id} />
    </div>
  )
}
