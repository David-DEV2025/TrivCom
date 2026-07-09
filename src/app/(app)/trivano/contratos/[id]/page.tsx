import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, FileText, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function ContratoDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: contrato } = await supabase
    .from('trivano_contratos')
    .select('*, contratante:trivano_contratantes(razao_social, nome_fantasia, cnpj)')
    .eq('id', params.id).single()

  if (!contrato) notFound()
  const contratante = contrato.contratante as any

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/trivano/contratos"><Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button></Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">{contrato.numero_contrato || 'Contrato'}</h1>
            <Badge className={contrato.status === 'ativo' ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
              {contrato.status === 'ativo' ? 'Ativo' : contrato.status === 'encerrado' ? 'Encerrado' : 'Suspenso'}
            </Badge>
          </div>
          <p className="text-gray-500 text-sm">{contratante?.nome_fantasia || contratante?.razao_social}</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Dados do Contrato</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-gray-500 text-xs">Contratante</p><p className="text-white">{contratante?.razao_social}</p></div>
            <div><p className="text-gray-500 text-xs">Início</p><p className="text-white">{formatDate(contrato.data_inicio)}</p></div>
            <div><p className="text-gray-500 text-xs">Término</p><p className="text-white">{contrato.data_fim ? formatDate(contrato.data_fim) : 'Indeterminado'}</p></div>
            <div><p className="text-gray-500 text-xs">Valor Fixo/Mês</p><p className="text-green-400 font-bold">{formatBRL(contrato.valor_fixo_mensal)}</p></div>
          </div>
          <div className="pt-2 border-t border-gray-800">
            <p className="text-gray-500 text-xs mb-1">Objeto</p>
            <p className="text-gray-300 leading-relaxed">{contrato.objeto}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <CardHeader><CardTitle>Recursos — Contratante</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-300">{contrato.recursos_contratante || '—'}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recursos — TRIVANO</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-300">{contrato.recursos_trivano || '—'}</p></CardContent>
        </Card>
      </div>

      {contrato.nfse_descricao_custom && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><FileText size={14} />Descrição NFS-e Customizada</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-300 whitespace-pre-line">{contrato.nfse_descricao_custom}</p></CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-3">
        <Link href={`/trivano/faturamento/nova?contrato_id=${contrato.id}&contratante_id=${contrato.contratante_id}`}>
          <Button icon={<FileText size={14} />}>Emitir NFS-e deste Contrato</Button>
        </Link>
      </div>
    </div>
  )
}
