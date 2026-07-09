'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarContratante, atualizarContratante } from '@/actions/trivano'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button, Divider } from '@/components/ui'
import type { TrivanoContratante } from '@/types/trivano'

interface Props { contratante?: TrivanoContratante }

export default function ContratanteForm({ contratante }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const editando = !!contratante

  const [form, setForm] = useState({
    razao_social: contratante?.razao_social ?? '',
    nome_fantasia: contratante?.nome_fantasia ?? '',
    cnpj: contratante?.cnpj ?? '',
    inscricao_estadual: contratante?.inscricao_estadual ?? '',
    iss_retido: contratante?.iss_retido ?? false,
    endereco: contratante?.endereco ?? '',
    municipio: contratante?.municipio ?? '',
    uf: contratante?.uf ?? 'RJ',
    cep: contratante?.cep ?? '',
    contato_nome: contratante?.contato_nome ?? '',
    contato_cargo: contratante?.contato_cargo ?? '',
    contato_email: contratante?.contato_email ?? '',
    contato_telefone: contratante?.contato_telefone ?? '',
    comissao_modo: contratante?.comissao_modo ?? 'faixas',
    comissao_ativos_pct: contratante?.comissao_ativos_pct ?? 1.5,
    comissao_inativos_pct: contratante?.comissao_inativos_pct ?? 4,
    comissao_novos_pct: contratante?.comissao_novos_pct ?? 8,
    comissao_obs: contratante?.comissao_obs ?? '',
  })

  function set(field: string, value: any) { setForm(f => ({ ...f, [field]: value })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setLoading(true)
    const payload = { ...form, cnpj: form.cnpj.replace(/\D/g,'') }
    const result = editando
      ? await atualizarContratante(contratante!.id, payload)
      : await criarContratante(payload as any)
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push('/trivano/contratantes')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      <Card>
        <CardHeader><CardTitle>Dados da Empresa</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Razão Social *" value={form.razao_social} onChange={e=>set('razao_social',e.target.value)} required/>
            <Input label="Nome Fantasia" value={form.nome_fantasia} onChange={e=>set('nome_fantasia',e.target.value)}/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="CNPJ *" value={form.cnpj} onChange={e=>set('cnpj',e.target.value)} required placeholder="00.000.000/0000-00"/>
            <Input label="Inscrição Estadual" value={form.inscricao_estadual} onChange={e=>set('inscricao_estadual',e.target.value)}/>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-400">ISS Retido na Fonte</label>
              <div className="flex gap-3 pt-2">
                {[{l:'Sim',v:true},{l:'Não / Isento',v:false}].map(o=>(
                  <label key={String(o.v)} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={form.iss_retido===o.v} onChange={()=>set('iss_retido',o.v)} className="accent-green-500"/>
                    <span className="text-sm text-gray-300">{o.l}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2"><Input label="Endereço" value={form.endereco} onChange={e=>set('endereco',e.target.value)}/></div>
            <Input label="Município" value={form.municipio} onChange={e=>set('municipio',e.target.value)}/>
            <Input label="UF" value={form.uf} onChange={e=>set('uf',e.target.value.toUpperCase().slice(0,2))}/>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Contato Principal</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nome" value={form.contato_nome} onChange={e=>set('contato_nome',e.target.value)}/>
            <Input label="Cargo" value={form.contato_cargo} onChange={e=>set('contato_cargo',e.target.value)}/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="E-mail" type="email" value={form.contato_email} onChange={e=>set('contato_email',e.target.value)}/>
            <Input label="Telefone / WhatsApp" value={form.contato_telefone} onChange={e=>set('contato_telefone',e.target.value)}/>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Regras de Comissão (Anexo I — Contrato TRIVANO)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-gray-500">
            Base de cálculo: Valor Líquido Faturado (bruto - impostos incidentes sobre a venda).
            Liquidação condicionada ao pagamento efetivo do cliente final.
          </p>
          <div className="flex gap-4">
            {[{l:'Faixas por categoria',v:'faixas'},{l:'Sem comissão (contrato fixo)',v:'sem_comissao'}].map(o=>(
              <label key={o.v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={form.comissao_modo===o.v} onChange={()=>set('comissao_modo',o.v)} className="accent-green-500"/>
                <span className="text-sm text-gray-300">{o.l}</span>
              </label>
            ))}
          </div>

          {form.comissao_modo==='faixas' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-900 border border-green-900/50 rounded-xl p-4 space-y-2">
                <p className="text-xs font-semibold text-green-400">Clientes Ativos</p>
                <p className="text-[10px] text-gray-500">Manutenção de relacionamento e upselling (ex: 1% a 2%)</p>
                <Input type="number" step="0.01" min={0} max={100} value={form.comissao_ativos_pct}
                  onChange={e=>set('comissao_ativos_pct',parseFloat(e.target.value))} label="% Comissão"/>
              </div>
              <div className="bg-gray-900 border border-yellow-900/50 rounded-xl p-4 space-y-2">
                <p className="text-xs font-semibold text-yellow-400">Clientes Inativos</p>
                <p className="text-[10px] text-gray-500">Resgate e reativação de pedidos (ex: 3% a 5%)</p>
                <Input type="number" step="0.01" min={0} max={100} value={form.comissao_inativos_pct}
                  onChange={e=>set('comissao_inativos_pct',parseFloat(e.target.value))} label="% Comissão"/>
              </div>
              <div className="bg-gray-900 border border-purple-900/50 rounded-xl p-4 space-y-2">
                <p className="text-xs font-semibold text-purple-400">Novos Clientes</p>
                <p className="text-[10px] text-gray-500">Captação e fechamento de novos negócios (ex: 6% a 10%)</p>
                <Input type="number" step="0.01" min={0} max={100} value={form.comissao_novos_pct}
                  onChange={e=>set('comissao_novos_pct',parseFloat(e.target.value))} label="% Comissão"/>
              </div>
            </div>
          )}
          <Textarea label="Observações sobre o contrato de comissão" value={form.comissao_obs}
            onChange={e=>set('comissao_obs',e.target.value)} rows={2}/>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={()=>router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>{editando?'Salvar Alterações':'Criar Contratante'}</Button>
      </div>
    </form>
  )
}
