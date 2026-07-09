import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, FileText, CreditCard, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import RegistrarNFSeForm from '@/components/trivano/RegistrarNFSeForm'
import RegistrarBoletoForm from '@/components/trivano/RegistrarBoletoForm'
import RegistrarPagamentoButton from '@/components/trivano/RegistrarPagamentoButton'
import DREChart from '@/components/trivano/DREChart'
import { calcularDRE } from '@/lib/dre/engine'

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

export default async function FaturamentoDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const { data: nfse } = await supabase
    .from('trivano_nfse')
    .select('*, contratante:trivano_contratantes(razao_social, nome_fantasia, cnpj, municipio, uf), contrato:trivano_contratos(numero_contrato, objeto)')
    .eq('id', params.id)
    .single()

  if (!nfse) notFound()

  const contratante = nfse.contratante as any
  const contrato = nfse.contrato as any

  // DRE preview baseado nos valores desta NFS-e
  const dreResultado = calcularDRE({
    receita_operacional: nfse.valor_total,
    receita_residuos: 0,
    custo_mao_obra: 0,
    custo_combustivel: 0,
    custo_pedagio: 0,
    custo_equipamento: 0,
    custo_repasse_residuos: 0,
  })

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/trivano/faturamento">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">
              {nfse.numero_nfse ? `NFS-e ${nfse.numero_nfse}` : 'Rascunho NFS-e'}
            </h1>
            <Badge className={STATUS_COR[nfse.status]}>{nfse.status}</Badge>
            <Badge className={PGTO_COR[nfse.status_pagamento]}>{nfse.status_pagamento}</Badge>
          </div>
          <p className="text-gray-500 text-sm">
            {contratante?.nome_fantasia} · {nfse.mes_referencia}
          </p>
        </div>
      </div>

      {/* Dados da NFS-e */}
      <Card>
        <CardHeader><CardTitle>Dados da Nota Fiscal</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div><p className="text-gray-500 text-xs">Tomador</p><p className="text-white font-medium">{contratante?.razao_social}</p></div>
            <div><p className="text-gray-500 text-xs">CNPJ Tomador</p><p className="text-white font-mono">{contratante?.cnpj}</p></div>
            <div><p className="text-gray-500 text-xs">Município Tomador</p><p className="text-white">{contratante?.municipio}/{contratante?.uf}</p></div>
            {nfse.numero_nfse && <div><p className="text-gray-500 text-xs">Número NFS-e</p><p className="text-white font-mono">{nfse.numero_nfse}</p></div>}
            {nfse.codigo_verificacao && <div><p className="text-gray-500 text-xs">Código Verificação</p><p className="text-white font-mono">{nfse.codigo_verificacao}</p></div>}
            {nfse.data_emissao && <div><p className="text-gray-500 text-xs">Data Emissão</p><p className="text-white">{formatDate(nfse.data_emissao)}</p></div>}
            <div><p className="text-gray-500 text-xs">Vencimento</p><p className="text-white">{nfse.data_vencimento ? formatDate(nfse.data_vencimento) : '—'}</p></div>
            {nfse.data_pagamento && <div><p className="text-gray-500 text-xs">Data Pagamento</p><p className="text-green-400">{formatDate(nfse.data_pagamento)}</p></div>}
          </div>

          {contrato && (
            <div className="pt-2 border-t border-gray-800">
              <p className="text-gray-500 text-xs">Contrato</p>
              <p className="text-white">{contrato.numero_contrato || 'Contrato ativo'}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Composição do valor */}
      <Card>
        <CardHeader><CardTitle>Composição do Faturamento</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {[
            { label: 'Honorários fixos', val: nfse.valor_fixo },
            { label: 'Adicional por produtividade', val: nfse.valor_variavel },
            { label: 'Comissões do período', val: nfse.valor_comissoes },
            { label: 'Despesas faturáveis', val: nfse.valor_despesas },
          ].filter(r => r.val > 0).map(r => (
            <div key={r.label} className="flex justify-between">
              <span className="text-gray-400">{r.label}</span>
              <span className="text-white font-mono">{formatBRL(r.val)}</span>
            </div>
          ))}
          <div className="flex justify-between pt-2 border-t border-gray-700">
            <span className="font-bold text-white">Total da NFS-e</span>
            <span className="font-bold text-white font-mono text-lg">{formatBRL(nfse.valor_total)}</span>
          </div>

          {/* Info MEI */}
          <div className="mt-3 bg-gray-800 rounded-lg px-3 py-2">
            <p className="text-xs text-gray-500">
              📋 Emitente MEI — Optante pelo Simples Nacional. Não são retidos tributos conforme Decreto 8.264/2014.
              CTN: {nfse.descricao_servico ? '170202' : '170202'} · NBS: 118064000
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Descrição do serviço */}
      {nfse.descricao_servico && (
        <Card>
          <CardHeader><CardTitle>Descrição do Serviço</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-gray-300 whitespace-pre-line">{nfse.descricao_servico}</p>
            {nfse.info_complementares && (
              <p className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-800">{nfse.info_complementares}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Ações — Emissão NFS-e */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText size={15} />Emissão NFS-e</CardTitle>
        </CardHeader>
        <CardContent>
          <RegistrarNFSeForm nfseId={nfse.id} statusAtual={nfse.status} />
        </CardContent>
      </Card>

      {/* Ações — Boleto Inter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CreditCard size={15} />Cobrança — Boleto Banco Inter</CardTitle>
        </CardHeader>
        <CardContent>
          <RegistrarBoletoForm
            nfseId={nfse.id}
            valorTotal={nfse.valor_total}
            boletoExistente={{
              numero: nfse.boleto_numero,
              linha_digitavel: nfse.boleto_linha_digitavel,
              pix_copia_cola: nfse.boleto_pix_copia_cola,
              vencimento: nfse.boleto_vencimento,
              status: nfse.boleto_status,
            }}
          />
        </CardContent>
      </Card>

      {/* Confirmar pagamento */}
      {nfse.status === 'emitida' && nfse.status_pagamento !== 'pago' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CheckCircle size={15} />Confirmar Recebimento</CardTitle>
          </CardHeader>
          <CardContent>
            <RegistrarPagamentoButton nfseId={nfse.id} />
          </CardContent>
        </Card>
      )}

      {/* DRE desta NFS-e */}
      <Card>
        <CardHeader><CardTitle>DRE — Esta Competência</CardTitle></CardHeader>
        <CardContent>
          <DREChart resultado={dreResultado} />
        </CardContent>
      </Card>
    </div>
  )
}
