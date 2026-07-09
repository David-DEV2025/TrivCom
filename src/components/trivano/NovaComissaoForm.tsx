'use client'
import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { criarComissao } from '@/actions/comissoes'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button } from '@/components/ui'
import { formatBRL } from '@/lib/utils'
import { calcularComissaoTRIVANO, selecionarPercentualComissao } from '@/lib/dre/engine'

interface Contratante {
  id: string; razao_social: string; nome_fantasia: string | null
  comissao_modo: string; comissao_ativos_pct: number | null
  comissao_inativos_pct: number | null; comissao_novos_pct: number | null
}
interface Posto { id: string; nome_fantasia: string | null; razao_social: string; municipio: string; uf: string }
interface Proposta { id: string; numero: string; valor_total: number }

interface Props { contratantes: Contratante[]; postos: Posto[]; propostas: Proposta[] }

export default function NovaComissaoForm({ contratantes, postos, propostas }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [form, setForm] = useState({
    contratante_id: '', proposta_id: '', posto_id: '',
    categoria_cliente: 'novo' as 'ativo' | 'inativo' | 'novo',
    valor_bruto_fatura: '', impostos_fatura: '0',
    mes_referencia: new Date().toISOString().slice(0, 7),
    data_liquidacao: '', observacoes: '',
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  const contratanteSel = contratantes.find(c => c.id === form.contratante_id)

  // Preview do cálculo em tempo real
  const preview = useMemo(() => {
    if (!contratanteSel || !form.valor_bruto_fatura) return null
    const pct = selecionarPercentualComissao(form.categoria_cliente, contratanteSel)
    return { pct, ...calcularComissaoTRIVANO(Number(form.valor_bruto_fatura), Number(form.impostos_fatura), pct) }
  }, [contratanteSel, form.categoria_cliente, form.valor_bruto_fatura, form.impostos_fatura])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!form.contratante_id) { setErro('Selecione a contratante'); return }
    if (!form.valor_bruto_fatura || Number(form.valor_bruto_fatura) <= 0) { setErro('Informe o valor da fatura'); return }
    setLoading(true)
    const result = await criarComissao({
      contratante_id: form.contratante_id,
      proposta_id: form.proposta_id || null,
      posto_id: form.posto_id || null,
      categoria_cliente: form.categoria_cliente,
      valor_bruto_fatura: Number(form.valor_bruto_fatura),
      impostos_fatura: Number(form.impostos_fatura),
      mes_referencia: form.mes_referencia,
      data_liquidacao: form.data_liquidacao || null,
      observacoes: form.observacoes || null,
    })
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push('/trivano/comissoes')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      <Card>
        <CardHeader><CardTitle>Dados da Comissão</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Contratante *" value={form.contratante_id} onChange={e => set('contratante_id', e.target.value)}>
              <option value="">Selecione...</option>
              {contratantes.map(c => <option key={c.id} value={c.id}>{c.nome_fantasia || c.razao_social}</option>)}
            </Select>
            <Input label="Mês de Referência *" type="month" value={form.mes_referencia} onChange={e => set('mes_referencia', e.target.value)} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Proposta de Origem" value={form.proposta_id} onChange={e => set('proposta_id', e.target.value)}>
              <option value="">Sem vínculo direto</option>
              {propostas.map(p => <option key={p.id} value={p.id}>{p.numero} — {formatBRL(p.valor_total)}</option>)}
            </Select>
            <Select label="Posto Referenciado" value={form.posto_id} onChange={e => set('posto_id', e.target.value)}>
              <option value="">Nenhum</option>
              {postos.map(p => <option key={p.id} value={p.id}>{p.nome_fantasia || p.razao_social} ({p.municipio})</option>)}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-400">Categoria do Cliente *</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { v: 'ativo', label: 'Cliente Ativo', cor: 'border-green-700 bg-green-950/30', pct: contratanteSel?.comissao_ativos_pct, desc: '1% a 2%' },
                { v: 'inativo', label: 'Cliente Inativo', cor: 'border-yellow-700 bg-yellow-950/30', pct: contratanteSel?.comissao_inativos_pct, desc: '3% a 5%' },
                { v: 'novo', label: 'Novo Cliente', cor: 'border-purple-700 bg-purple-950/30', pct: contratanteSel?.comissao_novos_pct, desc: '6% a 10%' },
              ].map(o => (
                <label key={o.v} className={`border rounded-xl p-3 cursor-pointer transition-all ${form.categoria_cliente === o.v ? o.cor : 'border-gray-800'}`}>
                  <input type="radio" className="sr-only" checked={form.categoria_cliente === o.v} onChange={() => set('categoria_cliente', o.v)} />
                  <p className="text-sm font-medium text-white">{o.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{o.pct != null ? `${o.pct}% configurado` : o.desc}</p>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Valor Bruto da Fatura (R$) *" type="number" step="0.01" value={form.valor_bruto_fatura}
              onChange={e => set('valor_bruto_fatura', e.target.value)} placeholder="Ex: 24501.60" />
            <Input label="Impostos sobre a Venda (R$)" type="number" step="0.01" value={form.impostos_fatura}
              onChange={e => set('impostos_fatura', e.target.value)} placeholder="ISS + outros" />
          </div>

          <Input label="Data de Liquidação (deixar vazio se ainda não pago)" type="date"
            value={form.data_liquidacao} onChange={e => set('data_liquidacao', e.target.value)} />
        </CardContent>
      </Card>

      {/* Preview do cálculo */}
      {preview && (
        <Card className="border-green-900/50">
          <CardHeader><CardTitle>Preview da Comissão</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><p className="text-gray-500 text-xs">Valor Bruto</p><p className="text-white font-mono">{formatBRL(Number(form.valor_bruto_fatura))}</p></div>
              <div><p className="text-gray-500 text-xs">Base Cálculo (líquido)</p><p className="text-white font-mono">{formatBRL(preview.valorLiquidoBase)}</p></div>
              <div><p className="text-gray-500 text-xs">Percentual Aplicado</p><p className="text-white font-bold">{preview.pct}%</p></div>
              <div><p className="text-gray-500 text-xs">Comissão TRIVANO</p><p className="text-green-400 font-bold text-lg">{formatBRL(preview.valorComissao)}</p></div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
        <CardContent>
          <Textarea value={form.observacoes} onChange={e => set('observacoes', e.target.value)} rows={2}
            placeholder="Referência ao relatório de títulos liquidados, notas adicionais..." />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Registrar Comissão</Button>
      </div>
    </form>
  )
}
