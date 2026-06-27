import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate, corStatusProposta, labelStatusProposta } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { FileText, Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function PropostasPage({
  searchParams
}: {
  searchParams: { status?: string; tipo?: string }
}) {
  const supabase = createClient()

  let query = supabase
    .from('propostas')
    .select('id, numero, tipo, status, valor_total, data_emissao, data_validade, titulo, cliente:clientes(razao_social)')
    .order('created_at', { ascending: false })

  if (searchParams.status) query = query.eq('status', searchParams.status)
  if (searchParams.tipo) query = query.eq('tipo', searchParams.tipo)

  const { data: propostas } = await query

  const tipoLabel: Record<string, string> = {
    CPU: 'Cotação de Preço Unitário',
    PTC: 'Proposta Técnica Comercial',
    CT: 'Contrato',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Propostas</h1>
          <p className="text-gray-500 text-sm">{propostas?.length ?? 0} documentos</p>
        </div>
        <Link href="/propostas/nova">
          <Button icon={<Plus size={15} />}>Nova Proposta</Button>
        </Link>
      </div>

      {/* Filtros rápidos */}
      <div className="flex gap-2 flex-wrap">
        {[
          { label: 'Todas', href: '/propostas' },
          { label: 'Rascunho', href: '/propostas?status=rascunho' },
          { label: 'Enviadas', href: '/propostas?status=enviada' },
          { label: 'Aprovadas', href: '/propostas?status=aprovada' },
          { label: 'CPU', href: '/propostas?tipo=CPU' },
          { label: 'PTC', href: '/propostas?tipo=PTC' },
          { label: 'CT', href: '/propostas?tipo=CT' },
        ].map(f => (
          <Link
            key={f.label}
            href={f.href}
            className="px-3 py-1 text-xs rounded-full border border-gray-700 text-gray-400 hover:border-green-600 hover:text-green-400 transition-colors"
          >
            {f.label}
          </Link>
        ))}
      </div>

      <Card>
        {(!propostas || propostas.length === 0) ? (
          <Empty
            icon={<FileText size={40} />}
            title="Nenhuma proposta encontrada"
            description="Crie a primeira proposta a partir de uma TPU"
            action={
              <Link href="/propostas/nova">
                <Button icon={<Plus size={14} />} size="sm">Nova Proposta</Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Documento</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cliente</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Valor</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Emissão</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Validade</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {propostas.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-800/40 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-mono font-medium text-white text-xs">{p.numero}</p>
                      <Badge className="bg-gray-800 text-gray-500 text-[10px] mt-0.5">{p.tipo}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-300 text-sm">
                      <p className="truncate max-w-48">{p.cliente?.razao_social}</p>
                    </td>
                    <td className="px-4 py-3 font-mono font-medium text-white">
                      {formatBRL(p.valor_total)}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(p.data_emissao)}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(p.data_validade)}</td>
                    <td className="px-4 py-3">
                      <Badge className={corStatusProposta(p.status)}>
                        {labelStatusProposta(p.status)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/propostas/${p.id}`}
                        className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1 justify-end">
                        Abrir <ArrowRight size={12} />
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
