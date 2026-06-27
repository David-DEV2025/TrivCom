'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarEquipamento, type EquipamentoFormData } from '@/actions/equipamentos'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button } from '@/components/ui'
import { ShieldCheck } from 'lucide-react'

const TIPOS_EQUIPAMENTO = [
  'Caminhão Vácuo', 'Caminhão Toco', 'Carreta Tanque', 'Isotanque',
  'Veículo de Apoio', 'Hidrojato', 'Martelete', 'Outro',
]

export default function EquipamentoForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [form, setForm] = useState<EquipamentoFormData>({
    codigo: '',
    descricao: '',
    tipo: TIPOS_EQUIPAMENTO[0],
    placa: '',
    capacidade: '',
    ano_fabricacao: undefined,
    ativo: true,
    cert_inmetro_validade: '',
    cert_antt_validade: '',
    cert_ibama_validade: '',
    cert_cipp_validade: '',
    observacoes: '',
  })

  function set<K extends keyof EquipamentoFormData>(field: K, value: EquipamentoFormData[K]) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    setLoading(true)

    const result = await criarEquipamento(form)

    if (result.error) {
      setErro(result.error)
      setLoading(false)
      return
    }

    router.push('/equipamentos')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      <Card>
        <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Código *" value={form.codigo} onChange={e => set('codigo', e.target.value)} placeholder="CV-001" />
            <Select label="Tipo *" value={form.tipo} onChange={e => set('tipo', e.target.value)}>
              {TIPOS_EQUIPAMENTO.map(t => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <Input label="Descrição *" value={form.descricao} onChange={e => set('descricao', e.target.value)}
            placeholder="Caminhão Toco com sistema de vácuo e tanque inox 10m³" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Placa" value={form.placa ?? ''} onChange={e => set('placa', e.target.value.toUpperCase())} placeholder="ABC1D23" />
            <Input label="Capacidade" value={form.capacidade ?? ''} onChange={e => set('capacidade', e.target.value)} placeholder="10 m³" />
            <Input label="Ano de Fabricação" type="number" value={form.ano_fabricacao ?? ''} onChange={e => set('ano_fabricacao', e.target.value ? Number(e.target.value) : undefined)} placeholder="2022" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ShieldCheck size={15} /> Certificações</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-gray-500">
            Datas de validade — o sistema gera alertas automáticos a 90 e 30 dias do vencimento
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="INMETRO (CIPP) — Validade" type="date" value={form.cert_inmetro_validade ?? ''}
              onChange={e => set('cert_inmetro_validade', e.target.value)} />
            <Input label="ANTT — Validade" type="date" value={form.cert_antt_validade ?? ''}
              onChange={e => set('cert_antt_validade', e.target.value)} />
            <Input label="IBAMA — Validade" type="date" value={form.cert_ibama_validade ?? ''}
              onChange={e => set('cert_ibama_validade', e.target.value)} />
            <Input label="CIPP (Teste de Carga) — Validade" type="date" value={form.cert_cipp_validade ?? ''}
              onChange={e => set('cert_cipp_validade', e.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
        <CardContent>
          <Textarea value={form.observacoes ?? ''} onChange={e => set('observacoes', e.target.value)}
            placeholder="Histórico de manutenção, restrições de uso..." rows={3} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Salvar Equipamento</Button>
      </div>
    </form>
  )
}
