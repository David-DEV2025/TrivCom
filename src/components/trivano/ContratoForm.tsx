'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarContrato } from '@/actions/trivano'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button } from '@/components/ui'

interface Props {
  contratantes: { id: string; razao_social: string; nome_fantasia: string | null }[]
}

export default function ContratoForm({ contratantes }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [form, setForm] = useState({
    contratante_id: '',
    numero_contrato: '',
    data_inicio: '',
    data_fim: '',
    objeto: 'Prestação de serviços de apoio administrativo, suporte operacional de expediente e representação comercial, executado de forma remota, sem exclusividade e sem cessão ou locação de mão de obra.',
    valor_fixo_mensal: 2500,
    adicional_produtividade_pct: 0,
    despesas_por_conta_trivano: false,
    recursos_contratante: 'Veículo, Notebook, Celular corporativo, E-mail corporativo, Mesa de trabalho, Impressora',
    recursos_trivano: 'Sala comercial, Computadores, Acesso à internet, Mesas e cadeiras, Materiais de escritório',
    nfse_descricao_custom: '',
    observacoes: '',
  })

  function set(field: string, value: any) { setForm(f => ({ ...f, [field]: value })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!form.contratante_id) { setErro('Selecione a contratante'); return }
    if (!form.data_inicio) { setErro('Informe a data de início'); return }
    setLoading(true)
    const result = await criarContrato({ ...form, status: 'ativo' } as any)
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push('/trivano/contratos')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      <Card>
        <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Select label="Contratante *" value={form.contratante_id} onChange={e=>set('contratante_id',e.target.value)}>
                <option value="">Selecione...</option>
                {contratantes.map(c=><option key={c.id} value={c.id}>{c.nome_fantasia||c.razao_social}</option>)}
              </Select>
            </div>
            <Input label="Número do Contrato" value={form.numero_contrato} onChange={e=>set('numero_contrato',e.target.value)} placeholder="CT-001/2026"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Data de Início *" type="date" value={form.data_inicio} onChange={e=>set('data_inicio',e.target.value)}/>
            <Input label="Data de Término (vazio = indeterminado)" type="date" value={form.data_fim} onChange={e=>set('data_fim',e.target.value)}/>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Objeto e Valores</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Textarea label="Objeto do Contrato *" value={form.objeto} onChange={e=>set('objeto',e.target.value)} rows={3}/>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Valor Fixo Mensal (R$) *" type="number" step="0.01" value={form.valor_fixo_mensal} onChange={e=>set('valor_fixo_mensal',parseFloat(e.target.value))}/>
            <Input label="Adicional por Produtividade (%)" type="number" step="0.01" value={form.adicional_produtividade_pct} onChange={e=>set('adicional_produtividade_pct',parseFloat(e.target.value))}/>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-gray-400">Despesas de Representação por conta da TRIVANO?</label>
            <div className="flex gap-4">
              {[{l:'Sim — TRIVANO assume',v:true},{l:'Não — por conta da Contratante',v:false}].map(o=>(
                <label key={String(o.v)} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={form.despesas_por_conta_trivano===o.v} onChange={()=>set('despesas_por_conta_trivano',o.v)} className="accent-green-500"/>
                  <span className="text-sm text-gray-300">{o.l}</span>
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recursos das Partes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Textarea label="Recursos de Responsabilidade da Contratante" value={form.recursos_contratante}
            onChange={e=>set('recursos_contratante',e.target.value)} rows={2}
            placeholder="Ex: Veículo, Notebook, Celular, E-mail, Mesa, Impressora"/>
          <Textarea label="Recursos de Responsabilidade da TRIVANO" value={form.recursos_trivano}
            onChange={e=>set('recursos_trivano',e.target.value)} rows={2}
            placeholder="Ex: Sala comercial, Computadores, Internet, Mesas e cadeiras"/>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Configuração NFS-e</CardTitle></CardHeader>
        <CardContent>
          <Textarea label="Descrição personalizada do serviço para este contratante (opcional — sobrepõe o padrão do perfil TRIVANO)"
            value={form.nfse_descricao_custom} onChange={e=>set('nfse_descricao_custom',e.target.value)} rows={4}
            placeholder="Se deixado em branco, usa a descrição padrão configurada no perfil TRIVANO..."/>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={()=>router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Criar Contrato</Button>
      </div>
    </form>
  )
}
