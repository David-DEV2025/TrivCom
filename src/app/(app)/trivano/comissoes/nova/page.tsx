import { createClient } from '@/lib/supabase/server'
import NovaComissaoForm from '@/components/trivano/NovaComissaoForm'
export const dynamic = 'force-dynamic'
export default async function NovaComissaoPage() {
  const supabase = createClient()
  const [{ data: contratantes }, { data: postos }, { data: propostas }] = await Promise.all([
    supabase.from('trivano_contratantes').select('id, razao_social, nome_fantasia, comissao_modo, comissao_ativos_pct, comissao_inativos_pct, comissao_novos_pct').eq('ativa', true),
    supabase.from('trivano_postos').select('id, nome_fantasia, razao_social, municipio, uf').eq('ativo', true).order('razao_social'),
    supabase.from('propostas').select('id, numero, valor_total').eq('status', 'aprovada').order('created_at', { ascending: false }).limit(50),
  ])
  return (
    <div className="space-y-5 max-w-2xl">
      <div><h1 className="text-xl font-bold text-white">Registrar Comissão</h1>
        <p className="text-gray-500 text-sm">O percentual é aplicado automaticamente conforme o contrato da contratante</p></div>
      <NovaComissaoForm contratantes={contratantes ?? []} postos={postos ?? []} propostas={propostas ?? []} />
    </div>
  )
}
