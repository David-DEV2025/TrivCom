import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, CardContent, Badge, Button, Empty } from '@/components/ui'
import { Receipt, Plus, ArrowRight, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const STATUS_COR: Record<string, string> = {
  rascunho: 'bg-gray-800 text-gray-400',
  emitida: 'bg-green-950 text-green-400',
  cancelada: 'bg-red-950 text-red-400',
}
const PGTO_COR: Record<string, string> = {
  pendente: 'bg-yellow-950 text-yellow-400',
  pago: 'bg-green-950 text-green-400',
  vencido: 'bg-red-950 text-red-400',
}

export default async function FaturamentoPage({ searchParams }: { searchParams: { mes?: string } }) {
  const supabase = createClient()
  const mes = searchParams.mes || new Date().toISOString().slice(0, 7)

  const { data: notas } = await supabase
    .from('trivano_nfse')
    .select('*, contratante:trivano_contratantes(nome_fantasia, razao_social)')
    .eq('mes_referencia', mes)
    .order('criado_em', { ascending: false })

  const totalEmitido = notas?.filter(n => n.status === 'emitida').reduce((a, n) => a + n.valor_total, 0) ?? 0
  const totalRecebido = notas?.filter(n => n.status_pagamento === 'pago').reduce((a, n) => a + n.valor_total, 0) ?? 0
  const totalPendente = notas?.filter(n => n.status_pagamento === 'pendente').reduce((a, n) => a + n.valor_total, 0) ?? 0

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Faturamento TRIVANO</h1>
          <p className="text-gray-500 text-sm">NFS-e emitidas pela TRIVANO para Perenyi/Ambicontrol</p>
        </div>
        <Link href="/trivano/faturamento/nova">
          <Button icon={<Plus size={15} />}>Nova NFS-e</Button>
        </Link>
      </div>

      {/* Filtro mês */}
      <div className="flex items-center gap-3">
        <label className="text-xs text-gray-500">Mês:</label>
        <form method="GET">
          <input type="month" name="mes" defaultValue={mes}
            onChange={e => e.currentTarget.form?.submit()}
            className="bg-gray-900 border border-gray-800 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-500" />
        </form>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="py-4">
          <p className="text-xs text-gray-500 uppercase">Total Emitido</p>
          <p className="text-xl font-bold text-white mt-1">{formatBRL(totalEmitido)}</p>
        </CardContent></Card>
        <Card><CardContent className="py-4">
          <p className="text-xs text-gray-500 uppercase">Recebido</p>
          <p className="text-xl font-bold text-green-400 mt-1">{formatBRL(totalRecebido)}</p>
        </CardContent></Card>
        <Card><CardContent className="py-4">
          <p className="text-xs text-gray-500 uppercase">A Receber</p>
          <p className="text-xl font-bold text-yellow-400 mt-1">{formatBRL(totalPendente)}</p>
        </CardContent></Card>
      </div>

      {/* Aviso emissão manual */}
      <div className="bg-blue-950/30 border border-blue-900/50 rounded-xl px-4 py-3 flex items-start gap-2">
        <AlertTriangle size={14} className="text-blue-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-300">
          A emissão da NFS-e é feita manualmente no{' '}
          <a href="https://www.nfse.gov.br/EmissorNacional/" target="_blank" rel="noopener noreferrer"
            className="underline hover:text-blue-200">Portal EmissorNacional (GovBr)</a>.
          Crie o rascunho aqui, emita no portal, depois registre o número e código de verificação.
        </p>
      </div>

      <Card>
        {(!notas || notas.length === 0) ? (
          <Empty icon={<Receipt size={40} />} title="Nenhuma NFS-e neste mês"
            action={<Link href="/trivano/faturamento/nova"><Button size="sm" icon={<Plus size={14} />}>Nova NFS-e</Button></Link>} />
        ) : (
          <div className="divide-y divide-gray-800">
            {notas.map((n: any) => (
              <Link key={n.id} href={`/trivano/faturamento/${n.id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-800/40 transition-colors">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-white">{(n.contratante as any)?.nome_fantasia}</p>
                    <Badge className={STATUS_COR[n.status]}>{n.status}</Badge>
                    <Badge className={PGTO_COR[n.status_pagamento]}>{n.status_pagamento}</Badge>
                  </div>
                  {n.numero_nfse && <p className="text-xs text-gray-500 font-mono">NFS-e {n.numero_nfse}</p>}
                  <p className="text-xs text-gray-600">Venc: {n.data_vencimento ? formatDate(n.data_vencimento) : '—'}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-lg font-bold font-mono text-white">{formatBRL(n.valor_total)}</p>
                  <ArrowRight size={14} className="text-gray-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
