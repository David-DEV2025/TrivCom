'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarDespesa } from '@/actions/comissoes'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button } from '@/components/ui'

interface Contratante { id: string; razao_social: string; nome_fantasia: string | null }
interface Props { contratantes: Contratante[] }

const CATEGORIAS = [
  { v: 'abastecimento', l: '⛽ Abastecimento' },
  { v: 'hospedagem', l: '🏨 Hospedagem' },
  { v: 'refeicao', l: '🍽️ Refeição' },
  { v: 'pedagio', l: '🛣️ Pedágio' },
  { v: 'outro', l: '📌 Outro' },
]

export default function NovaDespesaForm({ contratantes }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [form, setForm] = useState({
    responsavel: 'trivano',
    contratante_id: '',
    categoria: 'abastecimento',
    descricao: '',
    data_despesa: new Date().toISOString().slice(0, 10),
    valor: '',
    faturavel: true,
    mes_referencia: new Date().toISOString().slice(0, 7),
    observacoes: '',
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!form.descricao) { setErro('Informe a descrição'); return }
    if (!form.valor || Number(form.valor) <= 0) { setErro('Informe o valor'); return }
    if (form.responsavel !== 'trivano' && !form.contratante_id) { setErro('Selecione a contratante'); return }
    setLoading(true)
    const result = await criarDespesa({
      ...form,
      contratante_id: form.responsavel === 'trivano' ? null : form.contratante_id,
      valor: Number(form.valor),
    } as any)
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push('/trivano/despesas')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}
      <Card>
        <CardHeader><CardTitle>Responsabilidade da Despesa</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-gray-400">De quem é essa despesa?</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { v: 'trivano', l: '🏢 TRIVANO', desc: 'Só controle interno' },
                ...(contratantes.map(c => ({ v: c.id, l: `🏭 ${c.nome_fantasia || c.razao_social}`, desc: 'Será faturado' }))),
              ].slice(0, 3).map(o => (
                <label key={o.v} className={`border rounded-xl p-3 cursor-pointer transition-all ${form.responsavel === o.v ? 'border-green-700 bg-green-950/30' : 'border-gray-800'}`}>
                  <input type="radio" className="sr-only" checked={form.responsavel === o.v}
                    onChange={() => { set('responsavel', o.v); if (o.v !== 'trivano') set('contratante_id', o.v) }} />
                  <p className="text-sm font-medium text-white">{o.l}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{o.desc}</p>
                </label>
              ))}
            </div>
            {contratantes.length > 2 && form.responsavel !== 'trivano' && (
              <Select label="Contratante" value={form.contratante_id} onChange={e => { set('contratante_id', e.target.value); set('responsavel', e.target.value) }}>
                {contratantes.map(c => <option key={c.id} value={c.id}>{c.nome_fantasia || c.razao_social}</option>)}
              </Select>
            )}
          </div>

          {form.responsavel !== 'trivano' && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.faturavel} onChange={e => set('faturavel', e.target.checked)} className="accent-green-500" />
              <span className="text-sm text-gray-300">Incluir no faturamento (NFS-e) da contratante</span>
            </label>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Detalhes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Select label="Categoria *" value={form.categoria} onChange={e => set('categoria', e.target.value)}>
            {CATEGORIAS.map(c => <option key={c.v} value={c.v}>{c.l}</option>)}
          </Select>
          <Input label="Descrição *" value={form.descricao} onChange={e => set('descricao', e.target.value)}
            placeholder="Ex: Abastecimento Posto Petrobrás — BR-101 Km 120" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Data *" type="date" value={form.data_despesa} onChange={e => set('data_despesa', e.target.value)} />
            <Input label="Valor (R$) *" type="number" step="0.01" value={form.valor} onChange={e => set('valor', e.target.value)} placeholder="0,00" />
            <Input label="Mês Referência" type="month" value={form.mes_referencia} onChange={e => set('mes_referencia', e.target.value)} />
          </div>
          <Textarea label="Observações" value={form.observacoes} onChange={e => set('observacoes', e.target.value)} rows={2} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Salvar Despesa</Button>
      </div>
    </form>
  )
}
