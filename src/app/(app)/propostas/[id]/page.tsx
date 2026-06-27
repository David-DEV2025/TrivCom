import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate, formatDateExtended, corStatusProposta, labelStatusProposta } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, Download, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import PropostaStatusActions from '@/components/propostas/PropostaStatusActions'

export const dynamic = 'force-dynamic'

export default async function PropostaDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: proposta }, { data: itens }] = await Promise.all([
    supabase.from('propostas')
      .select('*, cliente:clientes(*), contato:contatos(*)')
      .eq('id', params.id)
      .single(),
    supabase.from('proposta_itens')
      .select('*')
      .eq('proposta_id', params.id)
      .order('ordem'),
  ])

  if (!proposta) notFound()

  const cliente = proposta.cliente as any
  const contato = proposta.contato as any

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Barra de ações */}
      <div className="flex items-center gap-3">
        <Link href="/propostas">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1" />
        <Link href={`/api/propostas/${params.id}/pdf`} target="_blank">
          <Button variant="secondary" size="sm" icon={<Download size={14} />}>
            Gerar PDF
          </Button>
        </Link>
        <PropostaStatusActions propostaId={params.id} statusAtual={proposta.status} />
      </div>

      {/* Cabeçalho do documento */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold font-mono text-white">{proposta.numero}</h1>
                <Badge className={`text-sm px-3 py-1 ${corStatusProposta(proposta.status)}`}>
                  {labelStatusProposta(proposta.status)}
                </Badge>
              </div>
              <p className="text-gray-400">{proposta.titulo}</p>
              <p className="text-gray-600 text-sm mt-1">
                Tipo: <span className="text-gray-400">{proposta.tipo}</span>
                {' · '}Rev. {proposta.revisao}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-white">{formatBRL(proposta.valor_total)}</p>
              <p className="text-gray-500 text-sm">Valor Total</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dados grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Cliente */}
        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Contratante</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p className="text-white font-semibold">{cliente?.razao_social}</p>
            <p className="text-gray-500 text-sm">
              CNPJ {cliente?.cnpj} · {cliente?.cfop_lc116 ? `CFOP ${cliente.cfop_lc116}` : 'CFOP não definido'}
            </p>
            <p className="text-gray-500 text-sm">
              {cliente?.endereco_logradouro}, {cliente?.endereco_numero} — {cliente?.endereco_municipio}/{cliente?.endereco_uf}
            </p>
            {contato && (
              <p className="text-gray-400 text-sm mt-2">
                Att.: {contato.nome}
                {contato.cargo && ` — ${contato.cargo}`}
                {contato.email && ` · ${contato.email}`}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Datas e pagamento */}
        <Card>
          <CardHeader><CardTitle>Condições</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Emissão</span>
              <span className="text-white">{formatDate(proposta.data_emissao)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Validade</span>
              <span className="text-white">{formatDate(proposta.data_validade)}</span>
            </div>
            {proposta.prazo_pagamento && (
              <div className="flex justify-between">
                <span className="text-gray-500">Pagamento</span>
                <span className="text-white">{proposta.prazo_pagamento}</span>
              </div>
            )}
            {proposta.forma_pagamento && (
              <div className="flex justify-between">
                <span className="text-gray-500">Forma</span>
                <span className="text-white">{proposta.forma_pagamento}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tabela de itens */}
      <Card>
        <CardHeader>
          <CardTitle>Itens do Serviço</CardTitle>
          <span className="text-xs text-gray-600">{itens?.length} itens · preços gravados em snapshot imutável</span>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/50">
                <th className="text-left px-4 py-2.5 text-xs text-gray-500 w-8">#</th>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500">Cód.</th>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500">Escopo / Descrição</th>
                <th className="text-left px-4 py-2.5 text-xs text-gray-500">Equipamentos</th>
                <th className="text-center px-4 py-2.5 text-xs text-gray-500">UN</th>
                <th className="text-right px-4 py-2.5 text-xs text-gray-500">Qtd</th>
                <th className="text-right px-4 py-2.5 text-xs text-gray-500">Unit.</th>
                <th className="text-right px-4 py-2.5 text-xs text-gray-500">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {itens?.map(item => (
                <tr key={item.id} className="hover:bg-gray-800/20">
                  <td className="px-4 py-3 text-gray-600 text-xs">{item.ordem}</td>
                  <td className="px-4 py-3">
                    {item.cod_servico && (
                      <Badge className="bg-gray-800 text-gray-400 text-[10px]">{item.cod_servico}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-white font-medium">{item.descricao_escopo}</p>
                    {item.descricao_detalhes && (
                      <p className="text-gray-500 text-xs mt-0.5">{item.descricao_detalhes}</p>
                    )}
                    {item.mao_de_obra && (
                      <p className="text-gray-600 text-xs">{item.mao_de_obra}</p>
                    )}
                    {item.faixa && (
                      <Badge className="bg-blue-950 text-blue-400 text-[10px] mt-1">{item.faixa}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-xs">
                    <p className="whitespace-pre-line">{item.equipamentos ?? '—'}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Badge className="bg-gray-800 text-gray-400">{item.unidade}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">{item.quantidade}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400">
                    {formatBRL(item.preco_unitario_snapshot)}
                    {item.tipo_preco === 'EXTRA' && (
                      <Badge className="bg-orange-950 text-orange-400 text-[10px] ml-1">EXTRA</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-white">
                    {formatBRL(item.valor_total)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-700 bg-gray-900/50">
                <td colSpan={7} className="px-4 py-3 text-right text-sm font-semibold text-gray-400">
                  VALOR TOTAL
                </td>
                <td className="px-4 py-3 text-right font-mono font-bold text-xl text-white">
                  {formatBRL(proposta.valor_total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      {/* Impostos snapshot */}
      {(proposta.iss_percentual || proposta.ir_percentual) && (
        <Card>
          <CardHeader><CardTitle>Impostos (snapshot da emissão)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6 text-sm">
              {[
                { label: 'ISS', val: proposta.iss_percentual },
                { label: 'IR', val: proposta.ir_percentual },
                { label: 'INSS', val: proposta.inss_percentual },
                { label: 'PIS', val: proposta.pis_percentual },
                { label: 'COFINS', val: proposta.cofins_percentual },
                { label: 'CSLL', val: proposta.csll_percentual },
              ].filter(i => i.val != null).map(i => (
                <div key={i.label}>
                  <p className="text-gray-500 text-xs">{i.label}</p>
                  <p className="text-white font-medium">{(i.val! * 100).toFixed(2)}%</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {proposta.observacoes && (
        <Card>
          <CardHeader><CardTitle>Observações / Considerações Gerais</CardTitle></CardHeader>
          <CardContent>
            <p className="text-gray-300 text-sm whitespace-pre-line">{proposta.observacoes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
