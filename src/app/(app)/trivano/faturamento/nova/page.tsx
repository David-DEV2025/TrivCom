import { createClient } from '@/lib/supabase/server'
import NovaFaturaForm from '@/components/trivano/NovaFaturaForm'

export const dynamic = 'force-dynamic'

export default async function NovaFaturaPage({
  searchParams,
}: {
  searchParams: { contratante_id?: string; contrato_id?: string }
}) {
  const supabase = createClient()

  const [
    { data: contratantes },
    { data: contratos },
    { data: comissoesPendentes },
    { data: despesasPendentes },
  ] = await Promise.all([
    supabase.from('trivano_contratantes').select('id, razao_social, nome_fantasia').eq('ativa', true),
    supabase.from('trivano_contratos')
      .select('id, numero_contrato, contratante_id, valor_fixo_mensal, nfse_descricao_custom, status')
      .eq('status', 'ativo'),
    supabase.from('trivano_comissoes')
      .select('id, contratante_id, valor_comissao, mes_referencia, posto:trivano_postos(nome_fantasia)')
      .eq('status', 'liquidado')
      .is('data_prevista_nfse', null),
    supabase.from('trivano_despesas')
      .select('id, contratante_id, descricao, valor, categoria')
      .eq('faturavel', true)
      .eq('faturado', false)
      .not('contratante_id', 'is', null),
  ])

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white">Nova NFS-e</h1>
        <p className="text-gray-500 text-sm">
          Rascunho para emissão no{' '}
          <a href="https://www.nfse.gov.br/EmissorNacional/" target="_blank" rel="noopener noreferrer"
            className="text-green-400 hover:text-green-300 underline">
            Portal EmissorNacional (GovBr)
          </a>
        </p>
      </div>
      <NovaFaturaForm
        contratantes={contratantes ?? []}
        contratos={contratos ?? []}
        comissoesPendentes={comissoesPendentes ?? []}
        despesasPendentes={despesasPendentes ?? []}
        contratanteIdInicial={searchParams.contratante_id}
        contratoIdInicial={searchParams.contrato_id}
      />
    </div>
  )
}
