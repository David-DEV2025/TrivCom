import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, Plus } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function TPUDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: tpu }, { data: itens }] = await Promise.all([
    supabase.from('tpu').select('*, cliente:clientes(razao_social)').eq('id', params.id).single(),
    supabase.from('tpu_itens').select('*').eq('tpu_id', params.id).order('ordem'),
  ])

  if (!tpu) notFound()

  // Agrupa itens por escopo para exibição em tabela expandível
  const agrupados: Record<string, typeof itens> = {}
  itens?.forEach(item => {
    if (!agrupados[item.escopo]) agrupados[item.escopo] = []
    agrupados[item.escopo]!.push(item)
  })

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex items-start gap-4">
        <Link href="/tpu">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white font-mono">{tpu.numero}</h1>
            <Badge className={tpu.ativa ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
              {tpu.ativa ? 'Ativa' : 'Inativa'}
            </Badge>
          </div>
          <p className="text-gray-500 text-sm mt-0.5">{tpu.descricao}</p>
        </div>
      </div>

      {/* Metadados */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Cliente', value: (tpu.cliente as any)?.razao_social ?? 'Global' },
          { label: 'Vigência Início', value: formatDate(tpu.vigencia_inicio) },
          { label: 'Vigência Fim', value: formatDate(tpu.vigencia_fim) },
          { label: 'Revisão', value: `Rev.${tpu.revisao}` },
        ].map(m => (
          <Card key={m.label}>
            <CardContent className="py-3 px-4">
              <p className="text-xs text-gray-500 uppercase tracking-wide">{m.label}</p>
              <p className="text-sm font-medium text-white mt-0.5">{m.value ?? '—'}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Itens agrupados por escopo */}
      {Object.entries(agrupados).map(([escopo, items]) => (
        <Card key={escopo}>
          <CardHeader>
            <CardTitle className="text-green-400">{escopo}</CardTitle>
            <span className="text-xs text-gray-600">{items?.length} itens</span>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/50">
                  <th className="text-left px-4 py-2.5 text-xs text-gray-500 uppercase">Detalhes</th>
                  <th className="text-left px-4 py-2.5 text-xs text-gray-500 uppercase">Mão de Obra</th>
                  <th className="text-left px-4 py-2.5 text-xs text-gray-500 uppercase">UN</th>
                  <th className="text-left px-4 py-2.5 text-xs text-gray-500 uppercase">Faixa</th>
                  <th className="text-right px-4 py-2.5 text-xs text-gray-500 uppercase">Normal</th>
                  <th className="text-right px-4 py-2.5 text-xs text-gray-500 uppercase">Extra (+30%)</th>
                  <th className="text-left px-4 py-2.5 text-xs text-gray-500 uppercase">CFOP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {items?.map(item => (
                  <tr key={item.id} className="hover:bg-gray-800/20">
                    <td className="px-4 py-2.5 text-gray-300 text-xs max-w-xs">
                      <p>{item.detalhes}</p>
                    </td>
                    <td className="px-4 py-2.5 text-gray-500 text-xs whitespace-pre-line">{item.mao_de_obra ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <Badge className="bg-gray-800 text-gray-400">{item.unidade}</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-gray-400 text-xs">{item.faixa ?? '—'}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-white font-medium">
                      {formatBRL(item.preco_normal)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-orange-400">
                      {formatBRL(item.preco_extra)}
                    </td>
                    <td className="px-4 py-2.5 text-gray-600 text-xs">{item.cfop_lc116 ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      {itens?.length === 0 && (
        <Card>
          <CardContent className="text-center py-12 text-gray-600">
            Nenhum item cadastrado nesta TPU
          </CardContent>
        </Card>
      )}
    </div>
  )
}
