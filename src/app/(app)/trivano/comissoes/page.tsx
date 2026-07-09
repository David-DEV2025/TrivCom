import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, CardContent, Badge, Button, Empty } from '@/components/ui'
import { DollarSign, Plus, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import LiquidarComissaoButton from '@/components/trivano/LiquidarComissaoButton'

export const dynamic = 'force-dynamic'

export default async function ComissoesPage({ searchParams }: { searchParams: { status?: string } }) {
  const supabase = createClient()

  let query = supabase
    .from('trivano_comissoes')
    .select('*, contratante:trivano_contratantes(nome_fantasia), posto:trivano_postos(nome_fantasia, razao_social)')
    .order('mes_referencia', { ascending: false })

  if (searchParams.status) query = query.eq('status', searchParams.status)

  const { data: comissoes } = await query

  const totalPendente = comissoes?.filter(c => c.status === 'pendente').reduce((a, c) => a + c.valor_comissao, 0) ?? 0
  const totalLiquidado = comissoes?.filter(c => c.status === 'liquidado').reduce((a, c) => a + c.valor_comissao, 0) ?? 0

  const CATEGORIA_LABEL: Record<string, string> = { ativo: 'Ativo', inativo: 'Inativo', novo: 'Novo' }
  const CATEGORIA_COR: Record<string, string> = {
    ativo: 'bg-green-950 text-green-400',
    inativo: 'bg-yellow-950 text-yellow-400',
    novo: 'bg-purple-950 text-purple-400',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Comissões</h1>
          <p className="text-gray-500 text-sm">Base: Valor Líquido Faturado (bruto - impostos)</p>
        </div>
        <Link href="/trivano/comissoes/nova"><Button icon={<Plus size={15} />}>Registrar Comissão</Button></Link>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 uppercase">A Receber (pendente)</p>
            <p className="text-2xl font-bold text-yellow-400 mt-1">{formatBRL(totalPendente)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-xs text-gray-500 uppercase">Recebido (liquidado)</p>
            <p className="text-2xl font-bold text-green-400 mt-1">{formatBRL(totalLiquidado)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2">
        {[
          { label: 'Todas', href: '/trivano/comissoes' },
          { label: 'Pendentes', href: '/trivano/comissoes?status=pendente' },
          { label: 'Liquidadas', href: '/trivano/comissoes?status=liquidado' },
        ].map(f => (
          <Link key={f.label} href={f.href}
            className="px-3 py-1 text-xs rounded-full border border-gray-700 text-gray-400 hover:border-green-600 hover:text-green-400 transition-colors">
            {f.label}
          </Link>
        ))}
      </div>

      <Card>
        {(!comissoes || comissoes.length === 0) ? (
          <Empty icon={<DollarSign size={40} />} title="Nenhuma comissão registrada" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800">
                {['Mês/Ref', 'Contratante', 'Posto', 'Categoria', 'Base Cálculo', '%', 'Comissão', 'Status', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-500 uppercase">{h}</th>
                ))}
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {comissoes.map((c: any) => (
                  <tr key={c.id} className="hover:bg-gray-800/30">
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{c.mes_referencia}</td>
                    <td className="px-4 py-3 text-white text-sm">{(c.contratante as any)?.nome_fantasia}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{(c.posto as any)?.nome_fantasia || '—'}</td>
                    <td className="px-4 py-3"><Badge className={CATEGORIA_COR[c.categoria_cliente]}>{CATEGORIA_LABEL[c.categoria_cliente]}</Badge></td>
                    <td className="px-4 py-3 font-mono text-gray-300">{formatBRL(c.valor_liquido_base)}</td>
                    <td className="px-4 py-3 text-gray-400">{c.percentual_aplicado}%</td>
                    <td className="px-4 py-3 font-mono font-bold text-white">{formatBRL(c.valor_comissao)}</td>
                    <td className="px-4 py-3">
                      <Badge className={c.status === 'liquidado' ? 'bg-green-950 text-green-400' : c.status === 'pendente' ? 'bg-yellow-950 text-yellow-400' : 'bg-gray-800 text-gray-500'}>
                        {c.status === 'liquidado' ? 'Liquidado' : c.status === 'pendente' ? 'Pendente' : 'Cancelado'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {c.status === 'pendente' && <LiquidarComissaoButton id={c.id} />}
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
