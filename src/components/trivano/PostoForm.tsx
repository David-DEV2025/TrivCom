'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarPosto } from '@/actions/trivano'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button } from '@/components/ui'

interface Props {
  contratantes: { id: string; razao_social: string; nome_fantasia: string | null }[]
}

const BANDEIRAS = ['Shell', 'Ipiranga', 'Petrobras', 'Raízen', 'Branco', 'Ale', 'Vibra', 'Outra']

export default function PostoForm({ contratantes }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [form, setForm] = useState({
    contratante_id: '',
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    bandeira: '',
    rede: '',
    endereco: '',
    municipio: '',
    uf: 'RJ',
    cep: '',
    responsavel_nome: '',
    responsavel_cargo: '',
    responsavel_tel: '',
    responsavel_email: '',
    tipo: 'lead' as 'lead' | 'cliente',
    aceita_mala_direta: true,
    email_contato: '',
    observacoes: '',
  })

  function set(k: string, v: any) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    if (!form.contratante_id) { setErro('Selecione a contratante responsável'); return }
    if (!form.razao_social) { setErro('Razão social obrigatória'); return }
    if (!form.municipio) { setErro('Município obrigatório'); return }
    setLoading(true)
    const result = await criarPosto({
      ...form,
      cnpj: form.cnpj ? form.cnpj.replace(/\D/g, '') : undefined as any,
    } as any)
    if (result.error) { setErro(result.error); setLoading(false); return }
    router.push('/trivano/postos')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      <Card>
        <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Select label="Contratante Responsável *" value={form.contratante_id} onChange={e => set('contratante_id', e.target.value)}>
            <option value="">Selecione quem paga a comissão...</option>
            {contratantes.map(c => <option key={c.id} value={c.id}>{c.nome_fantasia || c.razao_social}</option>)}
          </Select>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Razão Social *" value={form.razao_social} onChange={e => set('razao_social', e.target.value)} />
            <Input label="Nome Fantasia (Nome do Posto)" value={form.nome_fantasia} onChange={e => set('nome_fantasia', e.target.value)} placeholder="Ex: Posto São Jorge" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="CNPJ" value={form.cnpj} onChange={e => set('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
            <Select label="Bandeira" value={form.bandeira} onChange={e => set('bandeira', e.target.value)}>
              <option value="">Selecione...</option>
              {BANDEIRAS.map(b => <option key={b} value={b}>{b}</option>)}
            </Select>
            <Input label="Rede Distribuidora" value={form.rede} onChange={e => set('rede', e.target.value)} placeholder="Ex: Raízen, Vibra, Ipiranga" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Localização</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input label="Endereço" value={form.endereco} onChange={e => set('endereco', e.target.value)} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Município *" value={form.municipio} onChange={e => set('municipio', e.target.value)} />
            <Input label="UF" value={form.uf} onChange={e => set('uf', e.target.value.toUpperCase().slice(0, 2))} />
            <Input label="CEP" value={form.cep} onChange={e => set('cep', e.target.value.replace(/\D/g, '').slice(0, 8))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Responsável no Posto</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nome" value={form.responsavel_nome} onChange={e => set('responsavel_nome', e.target.value)} />
            <Input label="Cargo" value={form.responsavel_cargo} onChange={e => set('responsavel_cargo', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Telefone / WhatsApp" value={form.responsavel_tel} onChange={e => set('responsavel_tel', e.target.value)} />
            <Input label="E-mail de Contato" type="email" value={form.email_contato} onChange={e => { set('responsavel_email', e.target.value); set('email_contato', e.target.value) }} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Classificação Comercial</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            {[{ l: 'Lead (prospecto)', v: 'lead' }, { l: 'Cliente ativo', v: 'cliente' }].map(o => (
              <label key={o.v} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={form.tipo === o.v} onChange={() => set('tipo', o.v)} className="accent-green-500" />
                <span className="text-sm text-gray-300">{o.l}</span>
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.aceita_mala_direta} onChange={e => set('aceita_mala_direta', e.target.checked)} className="accent-green-500" />
            <span className="text-sm text-gray-300">Aceita receber mala direta por e-mail</span>
          </label>
          {form.tipo === 'lead' && (
            <div className="bg-yellow-950/30 border border-yellow-900/50 rounded-lg p-3 text-xs text-yellow-400">
              Como Lead, o TrivCom sugerirá o envio de mala direta para manter o relacionamento ativo.
            </div>
          )}
          <Textarea label="Observações" value={form.observacoes} onChange={e => set('observacoes', e.target.value)} rows={2} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Cadastrar Posto</Button>
      </div>
    </form>
  )
}
