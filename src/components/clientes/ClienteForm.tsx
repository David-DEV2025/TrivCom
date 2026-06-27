'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarCliente, type ClienteFormData } from '@/actions/clientes'
import { Input, Select, Textarea, Button, Card, CardHeader, CardTitle, CardContent, Divider } from '@/components/ui'

const CFOP_OPTIONS = [
  { value: '', label: 'Selecione...' },
  { value: '7.09', label: '7.09 — Serviços de limpeza industrial' },
  { value: '7.10', label: '7.10 — Serviços de limpeza em embarcações' },
  { value: '16.01', label: '16.01 — Serviços de transporte de cargas' },
  { value: '1.056', label: '1.056 — Destinação de resíduos' },
]

export default function ClienteForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [form, setForm] = useState<ClienteFormData>({
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    inscricao_estadual: '',
    inscricao_municipal: '',
    iss_retido: true,
    cfop_lc116: '',
    endereco_logradouro: '',
    endereco_numero: '',
    endereco_complemento: '',
    endereco_bairro: '',
    endereco_municipio: '',
    endereco_uf: 'RJ',
    endereco_cep: '',
    ativo: true,
    observacoes: '',
  })

  function set(field: keyof ClienteFormData, value: any) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErro(null)

    // Remove máscara do CNPJ antes de enviar
    const cnpjLimpo = form.cnpj.replace(/\D/g, '')
    const result = await criarCliente({ ...form, cnpj: cnpjLimpo })

    if (result.error) {
      setErro(result.error)
      setLoading(false)
      return
    }

    router.push('/clientes')
  }

  // Formata CNPJ no input
  function handleCNPJ(raw: string) {
    const d = raw.replace(/\D/g, '').slice(0, 14)
    const fmt = d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
    set('cnpj', fmt)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && (
        <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>
      )}

      {/* Dados Empresariais */}
      <Card>
        <CardHeader><CardTitle>Dados Empresariais</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Razão Social *"
              value={form.razao_social}
              onChange={e => set('razao_social', e.target.value)}
              placeholder="Empresa Ltda."
              required
            />
            <Input
              label="Nome Fantasia"
              value={form.nome_fantasia ?? ''}
              onChange={e => set('nome_fantasia', e.target.value)}
              placeholder="Apelido comercial"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="CNPJ *"
              value={form.cnpj}
              onChange={e => handleCNPJ(e.target.value)}
              placeholder="00.000.000/0000-00"
              required
            />
            <Input
              label="Inscrição Estadual"
              value={form.inscricao_estadual ?? ''}
              onChange={e => set('inscricao_estadual', e.target.value)}
              placeholder="IE"
            />
            <Input
              label="Inscrição Municipal"
              value={form.inscricao_municipal ?? ''}
              onChange={e => set('inscricao_municipal', e.target.value)}
              placeholder="IM"
            />
          </div>
        </CardContent>
      </Card>

      {/* Dados Fiscais */}
      <Card>
        <CardHeader><CardTitle>Dados Fiscais (NFS-e)</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="CFOP LC-116 (serviço padrão)"
              value={form.cfop_lc116 ?? ''}
              onChange={e => set('cfop_lc116', e.target.value)}
            >
              {CFOP_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-gray-400">ISS Retido na Fonte</label>
              <div className="flex gap-3 pt-2">
                {[{ label: 'Sim (ISS retido)', val: true }, { label: 'Não (ISS isento)', val: false }].map(opt => (
                  <label key={String(opt.val)} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="iss_retido"
                      checked={form.iss_retido === opt.val}
                      onChange={() => set('iss_retido', opt.val)}
                      className="accent-green-500"
                    />
                    <span className="text-sm text-gray-300">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Endereço */}
      <Card>
        <CardHeader><CardTitle>Endereço</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-3">
              <Input
                label="Logradouro *"
                value={form.endereco_logradouro}
                onChange={e => set('endereco_logradouro', e.target.value)}
                placeholder="Rua, Avenida, Estrada..."
                required
              />
            </div>
            <Input
              label="Número *"
              value={form.endereco_numero}
              onChange={e => set('endereco_numero', e.target.value)}
              placeholder="10, S/N"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Complemento"
              value={form.endereco_complemento ?? ''}
              onChange={e => set('endereco_complemento', e.target.value)}
              placeholder="Sala, Bloco, Km..."
            />
            <Input
              label="Bairro *"
              value={form.endereco_bairro}
              onChange={e => set('endereco_bairro', e.target.value)}
              required
            />
            <Input
              label="CEP *"
              value={form.endereco_cep}
              onChange={e => set('endereco_cep', e.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="25213187"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Município *"
              value={form.endereco_municipio}
              onChange={e => set('endereco_municipio', e.target.value)}
              placeholder="Duque de Caxias"
              required
            />
            <Input
              label="UF *"
              value={form.endereco_uf}
              onChange={e => set('endereco_uf', e.target.value.toUpperCase().slice(0, 2))}
              placeholder="RJ"
              required
            />
          </div>
        </CardContent>
      </Card>

      {/* Observações */}
      <Card>
        <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            value={form.observacoes ?? ''}
            onChange={e => set('observacoes', e.target.value)}
            placeholder="Informações adicionais sobre o cliente, condições especiais de contrato..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Ações */}
      <div className="flex gap-3 justify-end">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancelar
        </Button>
        <Button type="submit" loading={loading}>
          Salvar Cliente
        </Button>
      </div>
    </form>
  )
}
