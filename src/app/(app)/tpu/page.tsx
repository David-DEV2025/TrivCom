import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { Table2, Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function TPUPage() {
  const supabase = createClient()

  const { data: tpus } = await supabase
    .from('tpu')
    .select('*, cliente:clientes(razao_social)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Tabelas de Preço (TPU)</h1>
          <p className="text-gray-500 text-sm">Preços unitários por escopo de serviço</p>
        </div>
        <Link href="/tpu/nova">
          <Button icon={<Plus size={15} />}>Nova TPU</Button>
        </Link>
      </div>

      <Card>
        {(!tpus || tpus.length === 0) ? (
          <Empty
            icon={<Table2 size={40} />}
            title="Nenhuma TPU cadastrada"
            description="Crie a primeira tabela de preços unitários"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Número</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Descrição</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cliente</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Vigência</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {tpus.map((t: any) => (
                  <tr key={t.id} className="hover:bg-gray-800/40 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-mono font-medium text-white text-xs">{t.numero}</p>
                      <p className="text-xs text-gray-600">Rev.{t.revisao}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-300 max-w-xs">
                      <p className="truncate">{t.descricao}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {(t.cliente as any)?.razao_social ?? <span className="text-gray-600">Global / Interna</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {formatDate(t.vigencia_inicio)}
                      {t.vigencia_fim && <> → {formatDate(t.vigencia_fim)}</>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={t.ativa ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
                        {t.ativa ? 'Ativa' : 'Inativa'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/tpu/${t.id}`}
                        className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1 justify-end">
                        Ver itens <ArrowRight size={12} />
                      </Link>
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
