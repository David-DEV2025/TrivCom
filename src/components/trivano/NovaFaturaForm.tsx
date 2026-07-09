'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { criarRascunhoNFSe } from '@/actions/faturamento-trivano'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button, Badge, Divider } from '@/components/ui'
import { formatBRL } from '@/lib/utils'
import { FileText, Plus } from 'lucide-react'

interface Contratante { id: string; razao_social: string; nome_fantasia: string | null }
interface Contrato {
  id: string; numero_contrato: string | null; contratante_id: string
  valor_fixo_mensal: number; nfse_descricao_custom: string | null
}
interface Comissao { id: string; contratante_id: string; valor_comissao: number; mes_referencia: string; posto?: any }
interface Despesa { id: string; contratante_id: string; descricao: string; valor: number; categoria: string }

interface Props {
  contratantes: Contratante[]; contratos: Contrato[]
  comissoesPendentes: Comissao[]; despesasPendentes: Despesa[]
  contratanteIdInicial?: string; contratoIdInicial?: string
}

export default function NovaFaturaForm({
  contratantes, contratos, comissoesPendentes, despesasPendentes,
  contratanteIdInicial, contratoIdInicial,
}: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [contratanteId, setContratanteId] = useState(contratanteIdInicial ?? '')
  const [contratoId, setContratoId] = useState(contratoIdInicial ?? '')
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7))
  const [valorVariavel, setValorVariavel] = useState('0')
  const [dataVencimento, setDataVencimento] = useState('')
  const [descricaoCustom, setDescricaoCustom] = useState('')
  const [infoCompl, setInfoCompl] = useState('')

  // Comissões e despesas selecionadas
  const [comissoesSel, setComissoesSel] = useState<string[]>([])
  const [despesasSel, setDespesasSel] = useState<string[]>([])

  const contratoSel = contratos.find(c => c.id === contratoId)
  const contratosDaContratante = contratos.filter(c => c.contratante_id === contratanteId)
  const comissoesDaContratante = comissoesPendentes.filter(c => c.contratante_id === contratanteId)
  const despesasDaContratante = despesasPendentes.filter(d => d.contratante_id === contratanteId)

  const valorFixo = contratoSel?.valor_fixo_mensal ?? 0
  const valorComissoes = comissoesPendentes.filter(c => comissoesSel.includes(c.id)).reduce((a, c) => a + c.valor_comissao, 0)
  const valorDespesas = despesasPendentes.filter(d => despesasSel.includes(d.id)).reduce((a, d) => a + d.valor, 0)
  const valorTotal = valorFixo + Number(valorVariavel) + valorComissoes + valorDespesas

  function toggleComissao(id: string) {
    setComissoesSel(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }
  function toggleDespesa(id: string) {
    setDespesasSel(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!contratanteId) { setErro('Selecione a contratante'); return }
    if (!mes) { setErro('Informe o mês de referência'); return }
    if (valorTotal <= 0) { setErro('O valor total não pode ser zero'); return }
    setLoading(true)
    const result = await criarRascunhoNFSe({
      contratante_id: contratanteId,
      contrato_id: contratoId || null,
      mes_referencia: mes,
      valor_fixo: valorFixo,
      valor_variavel: Number(valorVariavel),
      valor_comissoes: valorComissoes,
      valor_despesas: valorDespesas,
      data_vencimento: dataVencimento || null,
      comissoes_ids: comissoesSel,
      despesas_ids: despesasSel,
      descricao_servico: descricaoCustom || null,
      info_complementares: infoCompl || null,
    })
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push(`/trivano/faturamento/${result.data!.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      {/* Identificação */}
      <Card>
        <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select label="Contratante *" value={contratanteId}
              onChange={e => { setContratanteId(e.target.value); setContratoId(''); setComissoesSel([]); setDespesasSel([]) }}>
              <option value="">Selecione...</option>
              {contratantes.map(c => <option key={c.id} value={c.id}>{c.nome_fantasia || c.razao_social}</option>)}
            </Select>
            <Select label="Contrato de Referência" value={contratoId} onChange={e => setContratoId(e.target.value)}>
              <option value="">Sem vínculo direto</option>
              {contratosDaContratante.map(c => (
                <option key={c.id} value={c.id}>{c.numero_contrato || 'Contrato'} — {formatBRL(c.valor_fixo_mensal)}/mês</option>
              ))}
            </Select>
            <Input label="Mês de Referência *" type="month" value={mes} onChange={e => setMes(e.target.value)} />
          </div>
          <Input label="Data de Vencimento" type="date" value={dataVencimento} onChange={e => setDataVencimento(e.target.value)} />
        </CardContent>
      </Card>

      {/* Composição do faturamento */}
      <Card>
        <CardHeader><CardTitle>Composição do Faturamento</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {/* Honorários fixos */}
          <div className="flex items-center justify-between py-2 px-3 bg-gray-800 rounded-lg">
            <div>
              <p className="text-sm font-medium text-white">Honorários de Apoio Administrativo (fixo)</p>
              {contratoSel && <p className="text-xs text-gray-500">Conforme contrato {contratoSel.numero_contrato || ''}</p>}
            </div>
            <p className="text-white font-mono font-bold">{formatBRL(valorFixo)}</p>
          </div>

          {/* Adicional produtividade */}
          <div className="grid grid-cols-2 gap-4">
            <Input label="Adicional por Produtividade (variável) R$" type="number" step="0.01"
              value={valorVariavel} onChange={e => setValorVariavel(e.target.value)} />
          </div>

          {/* Comissões liquidadas */}
          {comissoesDaContratante.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                Comissões Liquidadas (pendentes de faturamento)
              </p>
              <div className="space-y-1.5">
                {comissoesDaContratante.map(c => (
                  <label key={c.id} className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer transition-all ${comissoesSel.includes(c.id) ? 'border-green-700 bg-green-950/20' : 'border-gray-800'}`}>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={comissoesSel.includes(c.id)} onChange={() => toggleComissao(c.id)} className="accent-green-500" />
                      <span className="text-sm text-gray-300">{c.mes_referencia} · {c.posto?.nome_fantasia || 'Comissão'}</span>
                    </div>
                    <span className="text-white font-mono text-sm">{formatBRL(c.valor_comissao)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Despesas */}
          {despesasDaContratante.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                Despesas Faturáveis (não incluídas ainda)
              </p>
              <div className="space-y-1.5">
                {despesasDaContratante.map(d => (
                  <label key={d.id} className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer transition-all ${despesasSel.includes(d.id) ? 'border-blue-700 bg-blue-950/20' : 'border-gray-800'}`}>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={despesasSel.includes(d.id)} onChange={() => toggleDespesa(d.id)} className="accent-blue-500" />
                      <span className="text-sm text-gray-300">{d.descricao}</span>
                    </div>
                    <span className="text-white font-mono text-sm">{formatBRL(d.valor)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <Divider />

          {/* Total */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Fixo: {formatBRL(valorFixo)}</p>
              {Number(valorVariavel) > 0 && <p className="text-sm text-gray-400">Variável: {formatBRL(Number(valorVariavel))}</p>}
              {valorComissoes > 0 && <p className="text-sm text-gray-400">Comissões: {formatBRL(valorComissoes)}</p>}
              {valorDespesas > 0 && <p className="text-sm text-gray-400">Despesas: {formatBRL(valorDespesas)}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">TOTAL DA NFS-e</p>
              <p className="text-3xl font-bold text-white">{formatBRL(valorTotal)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Descrição NFS-e */}
      <Card>
        <CardHeader><CardTitle>Descrição do Serviço (NFS-e)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-gray-500">
            Se deixado em branco, usa a descrição do contrato ou o padrão configurado no perfil TRIVANO.
            Preencha apenas para customizar nesta emissão específica.
          </p>
          <Textarea label="Descrição personalizada (opcional)" value={descricaoCustom}
            onChange={e => setDescricaoCustom(e.target.value)} rows={4}
            placeholder="Prestação de serviços de apoio administrativo..." />
          <Textarea label="Informações Complementares (PIX, etc.)" value={infoCompl}
            onChange={e => setInfoCompl(e.target.value)} rows={2}
            placeholder="PIX - CNPJ: 32527395000171 - BANCO INTER - FAVORECIDO: ANDREIA SOARES BATISTA DE FREITAS" />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading} icon={<FileText size={14} />}>Criar Rascunho NFS-e</Button>
      </div>
    </form>
  )
}
