import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, CardContent, Badge, Button, Empty } from '@/components/ui'
import { Receipt, Plus } from 'lucide-react'
import Link from 'next/link'
export const dynamic = 'force-dynamic'

const CAT_LABEL: Record<string, string> = {
  abastecimento: '⛽ Abastecimento', hospedagem: '🏨 Hospedagem',
  refeicao: '🍽️ Refeição', pedagio: '🛣️ Pedágio', outro: '📌 Outro',
}

export default async function DespesasPage({ searchParams }: { searchParams: { mes?: string } }) {
  const supabase = createClient()
  const mes = searchParams.mes || new Date().toISOString().slice(0, 7)

  const { data: despesas } = await supabase
    .from('trivano_despesas')
    .select('*, contratante:trivano_contratantes(nome_fantasia)')
    .eq('mes_referencia', mes)
    .order('data_despesa', { ascending: false })

  const totalFaturavel = despesas?.filter(d => d.faturavel && !d.faturado).reduce((a, d) => a + d.valor, 0) ?? 0
  const totalTrivano = despesas?.filter(d => d.responsavel === 'trivano').reduce((a, d) => a + d.valor, 0) ?? 0

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Despesas de Representação</h1>
          <p className="text-gray-500 text-sm">Abastecimentos, hospedagens, refeições, pedágios e outros</p></div>
        <Link href="/trivano/despesas/nova"><Button icon={<Plus size={15} />}>Nova Despesa</Button></Link>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-xs text-gray-500">Mês:</label>
        <form method="GET"><input type="month" name="mes" defaultValue={mes}
          onChange={e => e.currentTarget.form?.submit()}
          className="bg-gray-900 border border-gray-800 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-500" /></form>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="py-4">
          <p className="text-xs text-gray-500 uppercase">A Faturar (pendente)</p>
          <p className="text-xl font-bold text-orange-400 mt-1">{formatBRL(totalFaturavel)}</p>
        </CardContent></Card>
        <Card><CardContent className="py-4">
          <p className="text-xs text-gray-500 uppercase">Controle TRIVANO</p>
          <p className="text-xl font-bold text-gray-400 mt-1">{formatBRL(totalTrivano)}</p>
        </CardContent></Card>
      </div>

      <Card>
        {(!despesas || despesas.length === 0) ? (
          <Empty icon={<Receipt size={40} />} title="Nenhuma despesa neste mês" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800">
                {['Data', 'Categoria', 'Descrição', 'Responsável', 'Valor', 'Faturável', 'Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-500 uppercase">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {despesas.map((d: any) => (
                  <tr key={d.id} className="hover:bg-gray-800/30">
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(d.data_despesa)}</td>
                    <td className="px-4 py-3 text-xs text-gray-300">{CAT_LABEL[d.categoria] || d.categoria}</td>
                    <td className="px-4 py-3 text-white">{d.descricao}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {d.responsavel === 'trivano' ? '🏢 TRIVANO' : (d.contratante as any)?.nome_fantasia || '—'}
                    </td>
                    <td className="px-4 py-3 font-mono font-medium text-white">{formatBRL(d.valor)}</td>
                    <td className="px-4 py-3">
                      {d.responsavel === 'trivano'
                        ? <Badge className="bg-gray-800 text-gray-500">Só controle</Badge>
                        : <Badge className={d.faturavel ? 'bg-blue-950 text-blue-400' : 'bg-gray-800 text-gray-500'}>{d.faturavel ? 'Sim' : 'Não'}</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      {d.faturado
                        ? <Badge className="bg-green-950 text-green-400">Faturado</Badge>
                        : d.faturavel
                        ? <Badge className="bg-yellow-950 text-yellow-400">Pendente</Badge>
                        : <span className="text-gray-700 text-xs">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
