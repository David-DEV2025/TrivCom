'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { criarProposta } from '@/actions/propostas'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button, Badge, Divider } from '@/components/ui'
import { Plus, Trash2, Calculator } from 'lucide-react'
import { formatBRL } from '@/lib/utils'
import { calcularImpostosNFSe } from '@/lib/utils'
import { calcularValorItem, calcularValorTotalProposta } from '@/lib/pricing/engine'
import type { TPUItem } from '@/types/database'

interface Cliente {
  id: string
  razao_social: string
  cnpj: string
  cfop_lc116: string | null
  iss_retido: boolean
}
interface TPUOption {
  id: string
  numero: string
  descricao: string
  cliente_id: string | null
}

interface ItemForm {
  ordem: number
  cod_servico: string
  cfop_lc116: string
  descricao_escopo: string
  descricao_detalhes: string
  mao_de_obra: string
  equipamentos: string
  unidade: string
  faixa: string
  tipo_preco: 'NORMAL' | 'EXTRA'
  preco_unitario_snapshot: number
  quantidade: number
  tpu_item_id: string | null
}

const novoItemVazio = (ordem: number): ItemForm => ({
  ordem,
  cod_servico: '',
  cfop_lc116: '',
  descricao_escopo: '',
  descricao_detalhes: '',
  mao_de_obra: '',
  equipamentos: '',
  unidade: 'DIA',
  faixa: '',
  tipo_preco: 'NORMAL',
  preco_unitario_snapshot: 0,
  quantidade: 1,
  tpu_item_id: null,
})

interface Props {
  clientes: Cliente[]
  tpus: TPUOption[]
}

export default function NovaPropostaForm({ clientes, tpus }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [tipo, setTipo] = useState<'CPU' | 'PTC' | 'CT'>('CPU')
  const [clienteId, setClienteId] = useState('')
  const [tpuId, setTpuId] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descricaoServico, setDescricaoServico] = useState('')
  const [dataValidade, setDataValidade] = useState('')
  const [prazoPagamento, setPrazoPagamento] = useState('')
  const [formaPagamento, setFormaPagamento] = useState('NFS-e')
  const [observacoes, setObservacoes] = useState('')
  const [aplicarImpostos, setAplicarImpostos] = useState(true)

  const [tpuItens, setTpuItens] = useState<TPUItem[]>([])
  const [itens, setItens] = useState<ItemForm[]>([novoItemVazio(1)])

  const clienteSelecionado = clientes.find(c => c.id === clienteId)

  async function carregarItensTPU(id: string) {
    setTpuId(id)
    if (!id) { setTpuItens([]); return }
    const supabase = createClient()
    const { data } = await supabase.from('tpu_itens').select('*').eq('tpu_id', id).order('ordem')
    setTpuItens(data ?? [])
  }

  function aplicarItemTPU(index: number, tpuItemId: string) {
    const tpuItem = tpuItens.find(i => i.id === tpuItemId)
    if (!tpuItem) return

    setItens(prev => prev.map((item, i) => {
      if (i !== index) return item
      const preco = item.tipo_preco === 'EXTRA' ? tpuItem.preco_extra : tpuItem.preco_normal
      return {
        ...item,
        tpu_item_id: tpuItem.id,
        descricao_escopo: tpuItem.escopo,
        descricao_detalhes: tpuItem.detalhes,
        mao_de_obra: tpuItem.mao_de_obra ?? '',
        unidade: tpuItem.unidade,
        faixa: tpuItem.faixa ?? '',
        cfop_lc116: tpuItem.cfop_lc116 ?? '',
        preco_unitario_snapshot: preco,
      }
    }))
  }

  function alternarTipoPreco(index: number) {
    setItens(prev => prev.map((item, i) => {
      if (i !== index || !item.tpu_item_id) return item
      const tpuItem = tpuItens.find(t => t.id === item.tpu_item_id)
      if (!tpuItem) return item
      const novoTipo = item.tipo_preco === 'NORMAL' ? 'EXTRA' : 'NORMAL'
      return {
        ...item,
        tipo_preco: novoTipo,
        preco_unitario_snapshot: novoTipo === 'EXTRA' ? tpuItem.preco_extra : tpuItem.preco_normal,
      }
    }))
  }

  function updateItem(index: number, field: keyof ItemForm, value: any) {
    setItens(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  function addItem() {
    setItens(prev => [...prev, novoItemVazio(prev.length + 1)])
  }

  function removeItem(index: number) {
    setItens(prev => prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, ordem: i + 1 })))
  }

  const valorTotal = useMemo(() => {
    return calcularValorTotalProposta(
      itens.map(i => ({ valor_total: calcularValorItem(i.preco_unitario_snapshot, i.quantidade) }))
    )
  }, [itens])

  const impostosPreview = useMemo(() => {
    if (!aplicarImpostos || !clienteSelecionado) return null
    return calcularImpostosNFSe(valorTotal, clienteSelecionado.cfop_lc116, clienteSelecionado.iss_retido)
  }, [valorTotal, clienteSelecionado, aplicarImpostos])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)

    if (!clienteId) { setErro('Selecione um cliente'); return }
    if (!titulo.trim()) { setErro('Informe um título para a proposta'); return }
    if (!dataValidade) { setErro('Informe a data de validade'); return }
    if (itens.some(i => !i.descricao_escopo.trim() || i.preco_unitario_snapshot <= 0)) {
      setErro('Todos os itens precisam de escopo e preço válido')
      return
    }

    setLoading(true)

    const result = await criarProposta({
      tipo,
      cliente_id: clienteId,
      contato_id: null,
      tpu_id: tpuId || null,
      titulo,
      descricao_servico: descricaoServico || null,
      data_validade: dataValidade,
      prazo_pagamento: prazoPagamento || null,
      forma_pagamento: formaPagamento || null,
      observacoes: observacoes || null,
      iss_percentual: impostosPreview ? impostosPreview.iss / valorTotal : null,
      ir_percentual: aplicarImpostos ? 0.01 : null,
      inss_percentual: aplicarImpostos ? 0.11 : null,
      pis_percentual: aplicarImpostos ? 0.0065 : null,
      cofins_percentual: aplicarImpostos ? 0.03 : null,
      csll_percentual: aplicarImpostos ? 0.01 : null,
      itens: itens.map(i => ({
        ordem: i.ordem,
        cod_servico: i.cod_servico || null,
        cfop_lc116: i.cfop_lc116 || null,
        descricao_escopo: i.descricao_escopo,
        descricao_detalhes: i.descricao_detalhes || null,
        mao_de_obra: i.mao_de_obra || null,
        equipamentos: i.equipamentos || null,
        unidade: i.unidade,
        faixa: i.faixa || null,
        tipo_preco: i.tipo_preco,
        preco_unitario_snapshot: i.preco_unitario_snapshot,
        quantidade: i.quantidade,
        observacoes: null,
        tpu_item_id: i.tpu_item_id,
      })),
    })

    if (result.error) {
      setErro(result.error)
      setLoading(false)
      return
    }

    router.push(`/propostas/${result.data!.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      {/* Tipo e cliente */}
      <Card>
        <CardHeader><CardTitle>Documento</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select label="Tipo de Documento *" value={tipo} onChange={e => setTipo(e.target.value as any)}>
              <option value="CPU">CPU — Cotação de Preço Unitário</option>
              <option value="PTC">PTC — Proposta Técnica Comercial</option>
              <option value="CT">CT — Contrato</option>
            </Select>
            <Select label="Cliente *" value={clienteId} onChange={e => setClienteId(e.target.value)}>
              <option value="">Selecione...</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.razao_social}</option>)}
            </Select>
            <Select label="TPU de Referência" value={tpuId} onChange={e => carregarItensTPU(e.target.value)}>
              <option value="">Sem referência</option>
              {tpus.map(t => <option key={t.id} value={t.id}>{t.numero}</option>)}
            </Select>
          </div>

          <Input label="Título da Proposta *" value={titulo} onChange={e => setTitulo(e.target.value)}
            placeholder="Ex.: Limpeza Industrial — Galeria de Águas Pluviais" />

          <Textarea label="Descrição do Serviço" value={descricaoServico} onChange={e => setDescricaoServico(e.target.value)}
            placeholder="Descreva o escopo geral do serviço..." rows={2} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Validade *" type="date" value={dataValidade} onChange={e => setDataValidade(e.target.value)} />
            <Input label="Prazo de Pagamento" value={prazoPagamento} onChange={e => setPrazoPagamento(e.target.value)}
              placeholder="30 DDL, 45 DIAS..." />
            <Select label="Forma de Cobrança" value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)}>
              <option value="NFS-e">NFS-e</option>
              <option value="Boleto CEF">Boleto CEF</option>
              <option value="Recibo">Recibo</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Itens */}
      <Card>
        <CardHeader>
          <CardTitle>Itens do Serviço</CardTitle>
          <Button type="button" size="sm" variant="secondary" icon={<Plus size={13} />} onClick={addItem}>
            Adicionar Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {itens.map((item, idx) => (
            <div key={idx} className="border border-gray-800 rounded-xl p-4 space-y-3 bg-gray-950/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-gray-500">Item #{item.ordem}</span>
                {itens.length > 1 && (
                  <button type="button" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              {tpuItens.length > 0 && (
                <Select label="Importar da TPU" value={item.tpu_item_id ?? ''} onChange={e => aplicarItemTPU(idx, e.target.value)}>
                  <option value="">— preencher manualmente —</option>
                  {tpuItens.map(ti => (
                    <option key={ti.id} value={ti.id}>
                      {ti.escopo} · {ti.detalhes.slice(0, 40)} {ti.faixa ? `(${ti.faixa})` : ''}
                    </option>
                  ))}
                </Select>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input label="Escopo *" value={item.descricao_escopo}
                  onChange={e => updateItem(idx, 'descricao_escopo', e.target.value)} />
                <Input label="Cód. Serviço" value={item.cod_servico}
                  onChange={e => updateItem(idx, 'cod_servico', e.target.value)} placeholder="1.024" />
              </div>

              <Textarea label="Detalhes" value={item.descricao_detalhes}
                onChange={e => updateItem(idx, 'descricao_detalhes', e.target.value)} rows={2} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input label="Mão de Obra" value={item.mao_de_obra}
                  onChange={e => updateItem(idx, 'mao_de_obra', e.target.value)} placeholder="ER-1+4 / 01 SUP / 04 AUX" />
                <Input label="Equipamentos" value={item.equipamentos}
                  onChange={e => updateItem(idx, 'equipamentos', e.target.value)} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end">
                <Select label="Unidade" value={item.unidade} onChange={e => updateItem(idx, 'unidade', e.target.value)}>
                  {['DIA', 'TQ', 'M3', 'TON', 'MES', 'HR', 'UN'].map(u => <option key={u} value={u}>{u}</option>)}
                </Select>
                <Input label="Quantidade" type="number" min={1} value={item.quantidade}
                  onChange={e => updateItem(idx, 'quantidade', Number(e.target.value))} />
                <Input label="Preço Unitário (R$)" type="number" step="0.01" value={item.preco_unitario_snapshot}
                  onChange={e => updateItem(idx, 'preco_unitario_snapshot', Number(e.target.value))} />
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-gray-400">Tipo</label>
                  <button
                    type="button"
                    onClick={() => alternarTipoPreco(idx)}
                    disabled={!item.tpu_item_id}
                    className="w-full"
                  >
                    <Badge className={item.tipo_preco === 'EXTRA' ? 'bg-orange-950 text-orange-400 w-full justify-center py-2' : 'bg-gray-800 text-gray-400 w-full justify-center py-2'}>
                      {item.tipo_preco === 'EXTRA' ? 'EXTRA +30%' : 'NORMAL'}
                    </Badge>
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Total Item</p>
                  <p className="text-sm font-bold text-white">{formatBRL(calcularValorItem(item.preco_unitario_snapshot, item.quantidade))}</p>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Impostos e Total */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Calculator size={15} /> Resumo Financeiro</CardTitle>
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
            <input type="checkbox" checked={aplicarImpostos} onChange={e => setAplicarImpostos(e.target.checked)} className="accent-green-500" />
            Calcular retenções NFS-e
          </label>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center text-lg mb-3">
            <span className="text-gray-400">Valor Bruto</span>
            <span className="font-bold text-white">{formatBRL(valorTotal)}</span>
          </div>

          {impostosPreview && (
            <>
              <Divider className="mb-3" />
              <div className="grid grid-cols-3 gap-3 text-xs mb-3">
                {[
                  { label: 'ISS', val: impostosPreview.iss },
                  { label: 'IR', val: impostosPreview.ir },
                  { label: 'INSS', val: impostosPreview.inss },
                  { label: 'PIS', val: impostosPreview.pis },
                  { label: 'COFINS', val: impostosPreview.cofins },
                  { label: 'CSLL', val: impostosPreview.csll },
                ].map(i => (
                  <div key={i.label} className="bg-gray-800 rounded-lg p-2">
                    <p className="text-gray-500">{i.label}</p>
                    <p className="text-gray-300 font-mono">{formatBRL(i.val)}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm text-orange-400">
                <span>Total Retenções</span>
                <span className="font-mono">{formatBRL(impostosPreview.totalRetencoes)}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Observações / Considerações Gerais</CardTitle></CardHeader>
        <CardContent>
          <Textarea value={observacoes} onChange={e => setObservacoes(e.target.value)}
            placeholder="Cláusulas especiais, condições de cancelamento, prazos de execução..." rows={3} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Criar Proposta</Button>
      </div>
    </form>
  )
}
