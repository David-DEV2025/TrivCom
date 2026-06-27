'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarTPU } from '@/actions/tpu'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button, Badge } from '@/components/ui'
import { Plus, Trash2, Copy } from 'lucide-react'
import { formatBRL } from '@/lib/utils'

interface Cliente {
  id: string
  razao_social: string
}

interface ItemForm {
  ordem: number
  escopo: string
  detalhes: string
  mao_de_obra: string
  unidade: string
  faixa: string
  faixa_min: string
  faixa_max: string
  preco_normal: string
  preco_extra: string
  cfop_lc116: string
}

const CFOP_OPTIONS = ['', '7.09', '7.10', '16.01', '1.056']
const UNIDADES = ['DIA', 'TQ', 'M3', 'TON', 'MES', 'HR', 'UN']

const novoItemVazio = (ordem: number): ItemForm => ({
  ordem,
  escopo: '',
  detalhes: '',
  mao_de_obra: '',
  unidade: 'DIA',
  faixa: '',
  faixa_min: '',
  faixa_max: '',
  preco_normal: '',
  preco_extra: '',
  cfop_lc116: '',
})

/**
 * Calcula automaticamente o preço extraordinário (+30%) a partir do preço
 * normal, seguindo a regra padrão da Perenyi para serviços fora do horário
 * comercial / fins de semana / feriados. O usuário pode sobrescrever manualmente.
 */
function calcularPrecoExtraSugerido(precoNormal: string): string {
  const valor = parseFloat(precoNormal)
  if (isNaN(valor)) return ''
  return (valor * 1.3).toFixed(2)
}

export default function TPUForm({ clientes }: { clientes: Cliente[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [numero, setNumero] = useState('')
  const [revisao, setRevisao] = useState(0)
  const [clienteId, setClienteId] = useState('')
  const [descricao, setDescricao] = useState('')
  const [vigenciaInicio, setVigenciaInicio] = useState('')
  const [vigenciaFim, setVigenciaFim] = useState('')
  const [docFiscal, setDocFiscal] = useState('NFS-e DANFE')
  const [observacoesGerais, setObservacoesGerais] = useState('')

  const [itens, setItens] = useState<ItemForm[]>([novoItemVazio(1)])

  function updateItem(index: number, field: keyof ItemForm, value: string) {
    setItens(prev => prev.map((item, i) => {
      if (i !== index) return item
      const atualizado = { ...item, [field]: value }
      // Auto-sugere o preço extra (+30%) ao digitar o preço normal,
      // mas só se o campo extra ainda não tiver sido preenchido manualmente
      if (field === 'preco_normal' && !item.preco_extra) {
        atualizado.preco_extra = calcularPrecoExtraSugerido(value)
      }
      return atualizado
    }))
  }

  function addItem() {
    setItens(prev => [...prev, novoItemVazio(prev.length + 1)])
  }

  function duplicarItem(index: number) {
    setItens(prev => {
      const copia = { ...prev[index], ordem: prev.length + 1 }
      return [...prev, copia]
    })
  }

  function removeItem(index: number) {
    setItens(prev => prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, ordem: i + 1 })))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)

    if (!numero.trim()) { setErro('Informe o número da TPU (ex: TPU-012/2026)'); return }
    if (!descricao.trim()) { setErro('Informe a descrição da TPU'); return }
    if (!vigenciaInicio) { setErro('Informe a data de início de vigência'); return }
    if (itens.some(i => !i.escopo.trim() || !i.detalhes.trim() || !i.preco_normal)) {
      setErro('Todos os itens precisam de escopo, detalhes e preço normal preenchidos')
      return
    }

    setLoading(true)

    const result = await criarTPU({
      numero: numero.trim(),
      revisao,
      cliente_id: clienteId || null,
      descricao,
      vigencia_inicio: vigenciaInicio,
      vigencia_fim: vigenciaFim || null,
      ativa: true,
      doc_fiscal_padrao: docFiscal || null,
      observacoes_gerais: observacoesGerais || null,
      itens: itens.map(i => ({
        ordem: i.ordem,
        escopo: i.escopo,
        detalhes: i.detalhes,
        mao_de_obra: i.mao_de_obra || null,
        unidade: i.unidade as any,
        faixa: i.faixa || null,
        faixa_min: i.faixa_min ? Number(i.faixa_min) : null,
        faixa_max: i.faixa_max ? Number(i.faixa_max) : null,
        preco_normal: Number(i.preco_normal),
        preco_extra: Number(i.preco_extra || calcularPrecoExtraSugerido(i.preco_normal)),
        cfop_lc116: i.cfop_lc116 || null,
        observacoes: null,
      })),
    })

    if (result.error) {
      setErro(result.error)
      setLoading(false)
      return
    }

    router.push(`/tpu/${result.data!.id}`)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      {/* Cabeçalho da TPU */}
      <Card>
        <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Número *"
              value={numero}
              onChange={e => setNumero(e.target.value)}
              placeholder="TPU-012/2026"
            />
            <Input
              label="Revisão"
              type="number"
              min={0}
              value={revisao}
              onChange={e => setRevisao(Number(e.target.value))}
            />
            <Select label="Cliente (vazio = global)" value={clienteId} onChange={e => setClienteId(e.target.value)}>
              <option value="">Global / Interna</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.razao_social}</option>)}
            </Select>
          </div>

          <Input
            label="Descrição *"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            placeholder="Ex.: Wilson Sons Serviços Marítimos — Serviços e Locação"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Vigência Início *"
              type="date"
              value={vigenciaInicio}
              onChange={e => setVigenciaInicio(e.target.value)}
            />
            <Input
              label="Vigência Fim"
              type="date"
              value={vigenciaFim}
              onChange={e => setVigenciaFim(e.target.value)}
            />
            <Select label="Doc. Fiscal Padrão" value={docFiscal} onChange={e => setDocFiscal(e.target.value)}>
              <option value="NFS-e DANFE">NFS-e DANFE</option>
              <option value="NFS-e">NFS-e</option>
              <option value="Recibo">Recibo</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Itens da TPU */}
      <Card>
        <CardHeader>
          <CardTitle>Itens de Preço</CardTitle>
          <Button type="button" size="sm" variant="secondary" icon={<Plus size={13} />} onClick={addItem}>
            Adicionar Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {itens.map((item, idx) => (
            <div key={idx} className="border border-gray-800 rounded-xl p-4 space-y-3 bg-gray-950/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-gray-500">Item #{item.ordem}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => duplicarItem(idx)} className="text-gray-500 hover:text-gray-300" title="Duplicar item">
                    <Copy size={13} />
                  </button>
                  {itens.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-400" title="Remover item">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  label="Escopo *"
                  value={item.escopo}
                  onChange={e => updateItem(idx, 'escopo', e.target.value)}
                  placeholder="SERVIÇOS DE LIMPEZA INDUSTRIAL ONSHORE/OFFSHORE"
                />
                <Select label="CFOP LC-116" value={item.cfop_lc116} onChange={e => updateItem(idx, 'cfop_lc116', e.target.value)}>
                  {CFOP_OPTIONS.map(c => <option key={c} value={c}>{c || 'Não definido'}</option>)}
                </Select>
              </div>

              <Textarea
                label="Detalhes *"
                value={item.detalhes}
                onChange={e => updateItem(idx, 'detalhes', e.target.value)}
                placeholder="TANQUE INSTALADO NA PLANTA — 01 conjugado, 01 utilitário, EPI/EPC"
                rows={2}
              />

              <Input
                label="Mão de Obra"
                value={item.mao_de_obra}
                onChange={e => updateItem(idx, 'mao_de_obra', e.target.value)}
                placeholder="ER-1+4 / 01 supervisor / 04 auxiliares / motorista op."
              />

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Select label="Unidade *" value={item.unidade} onChange={e => updateItem(idx, 'unidade', e.target.value)}>
                  {UNIDADES.map(u => <option key={u} value={u}>{u}</option>)}
                </Select>
                <Input
                  label="Faixa (texto)"
                  value={item.faixa}
                  onChange={e => updateItem(idx, 'faixa', e.target.value)}
                  placeholder="ATÉ 500 BBL OU 80 m³"
                />
                <Input
                  label="Faixa Mín."
                  type="number"
                  step="0.01"
                  value={item.faixa_min}
                  onChange={e => updateItem(idx, 'faixa_min', e.target.value)}
                  placeholder="0"
                />
                <Input
                  label="Faixa Máx."
                  type="number"
                  step="0.01"
                  value={item.faixa_max}
                  onChange={e => updateItem(idx, 'faixa_max', e.target.value)}
                  placeholder="80"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-end">
                <Input
                  label="Preço Normal (R$) *"
                  type="number"
                  step="0.01"
                  value={item.preco_normal}
                  onChange={e => updateItem(idx, 'preco_normal', e.target.value)}
                  placeholder="4397.10"
                />
                <div>
                  <Input
                    label="Preço Extra +30% (R$)"
                    type="number"
                    step="0.01"
                    value={item.preco_extra}
                    onChange={e => updateItem(idx, 'preco_extra', e.target.value)}
                    placeholder="Sugerido automaticamente"
                  />
                  <p className="text-[10px] text-gray-600 mt-1">Sugestão automática: +30% sobre o normal</p>
                </div>
                {item.preco_normal && (
                  <div className="bg-gray-800 rounded-lg p-2.5 text-center">
                    <p className="text-[10px] text-gray-500 uppercase">Diferença Extra</p>
                    <p className="text-sm font-mono text-orange-400">
                      +{formatBRL(Number(item.preco_extra || calcularPrecoExtraSugerido(item.preco_normal)) - Number(item.preco_normal))}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Observações gerais */}
      <Card>
        <CardHeader><CardTitle>Considerações Gerais</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            value={observacoesGerais}
            onChange={e => setObservacoesGerais(e.target.value)}
            placeholder="Ex.: Serviços extraordinários (18h-7h, fins de semana, feriados) sofrem acréscimo de 30% sem rateio. Retenção de tributos: ISS 2%/3%, IR 1%, INSS 11% (base 50%), PIS 0,65%, COFINS 3%, CSLL 1%."
            rows={4}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Publicar TPU</Button>
      </div>
    </form>
  )
}
