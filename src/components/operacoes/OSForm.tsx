'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { criarOrdemServico } from '@/actions/operacoes'
import { Card, CardHeader, CardTitle, CardContent, Input, Select, Textarea, Button } from '@/components/ui'
import { AlertTriangle } from 'lucide-react'

interface Cliente {
  id: string
  razao_social: string
}
interface Proposta {
  id: string
  numero: string
  cliente_id: string
  titulo: string
}

const TIPOS_SERVICO = [
  { value: 'limpeza_industrial', label: 'Limpeza Industrial' },
  { value: 'locacao_equipamento', label: 'Locação de Equipamento' },
  { value: 'transporte_residuos', label: 'Transporte de Resíduos' },
  { value: 'destinacao_residuos', label: 'Destinação de Resíduos' },
]

interface Props {
  clientes: Cliente[]
  propostas: Proposta[]
  clienteIdInicial?: string
  propostaIdInicial?: string
}

export default function OSForm({ clientes, propostas, clienteIdInicial, propostaIdInicial }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [clienteId, setClienteId] = useState(clienteIdInicial ?? '')
  const [propostaId, setPropostaId] = useState(propostaIdInicial ?? '')
  const [tipoServico, setTipoServico] = useState('limpeza_industrial')
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [dataAgendada, setDataAgendada] = useState('')
  const [localLogradouro, setLocalLogradouro] = useState('')
  const [localMunicipio, setLocalMunicipio] = useState('')
  const [localUf, setLocalUf] = useState('RJ')

  // Campos de resíduos — só fazem sentido para destinação/transporte
  const [residuoTipo, setResiduoTipo] = useState('')
  const [residuoQtd, setResiduoQtd] = useState('')
  const [residuoDestinatario, setResiduoDestinatario] = useState('')

  const [observacoes, setObservacoes] = useState('')

  // Filtra propostas pelo cliente selecionado, para evitar vincular OS a
  // uma proposta de outro contratante
  const propostasDoCliente = useMemo(
    () => propostas.filter(p => !clienteId || p.cliente_id === clienteId),
    [propostas, clienteId]
  )

  const exigeResiduo = tipoServico === 'destinacao_residuos' || tipoServico === 'transporte_residuos'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)

    if (!clienteId) { setErro('Selecione um cliente'); return }
    if (!titulo.trim()) { setErro('Informe um título para a OS'); return }

    setLoading(true)

    const result = await criarOrdemServico({
      cliente_id: clienteId,
      proposta_id: propostaId || null,
      tipo_servico: tipoServico as any,
      titulo,
      descricao: descricao || null,
      data_agendada: dataAgendada || null,
      local_logradouro: localLogradouro || null,
      local_municipio: localMunicipio || null,
      local_uf: localUf || null,
      residuo_tipo: residuoTipo || null,
      residuo_quantidade_ton: residuoQtd ? Number(residuoQtd) : null,
      residuo_destinatario: residuoDestinatario || null,
      observacoes: observacoes || null,
    })

    if (result.error) {
      setErro(result.error)
      setLoading(false)
      return
    }

    router.push('/operacoes')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-lg px-4 py-3">{erro}</div>}

      <Card>
        <CardHeader><CardTitle>Vinculação</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Cliente *"
              value={clienteId}
              onChange={e => { setClienteId(e.target.value); setPropostaId('') }}
            >
              <option value="">Selecione...</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.razao_social}</option>)}
            </Select>
            <Select label="Proposta de Origem" value={propostaId} onChange={e => setPropostaId(e.target.value)}>
              <option value="">Sem vínculo direto</option>
              {propostasDoCliente.map(p => (
                <option key={p.id} value={p.id}>{p.numero} — {p.titulo}</option>
              ))}
            </Select>
          </div>

          <Select label="Tipo de Serviço *" value={tipoServico} onChange={e => setTipoServico(e.target.value)}>
            {TIPOS_SERVICO.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>

          <Input
            label="Título *"
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            placeholder="Ex.: Limpeza de tanque de combustível — Galeria principal"
          />

          <Textarea
            label="Descrição"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            placeholder="Detalhamento do serviço a ser executado..."
            rows={2}
          />

          <Input
            label="Data Agendada"
            type="datetime-local"
            value={dataAgendada}
            onChange={e => setDataAgendada(e.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Local de Execução</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Logradouro"
            value={localLogradouro}
            onChange={e => setLocalLogradouro(e.target.value)}
            placeholder="Rua, Avenida, Estrada, Rodovia..."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Município"
              value={localMunicipio}
              onChange={e => setLocalMunicipio(e.target.value)}
              placeholder="Duque de Caxias"
            />
            <Input
              label="UF"
              value={localUf}
              onChange={e => setLocalUf(e.target.value.toUpperCase().slice(0, 2))}
              placeholder="RJ"
            />
          </div>
        </CardContent>
      </Card>

      {exigeResiduo && (
        <Card className="border-orange-900/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-400">
              <AlertTriangle size={15} /> Rastreabilidade de Resíduos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-gray-500">
              Campos exigidos pela legislação ambiental (CDF/Manifesto) para transporte e destinação final
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Tipo de Resíduo"
                value={residuoTipo}
                onChange={e => setResiduoTipo(e.target.value)}
                placeholder="F099 — Resíduos oleosos de limpeza de tanque"
              />
              <Input
                label="Quantidade Estimada (ton)"
                type="number"
                step="0.001"
                value={residuoQtd}
                onChange={e => setResiduoQtd(e.target.value)}
                placeholder="10"
              />
            </div>
            <Input
              label="Destinatário Final"
              value={residuoDestinatario}
              onChange={e => setResiduoDestinatario(e.target.value)}
              placeholder="Essencis S/A — Coprocessamento"
            />
            <p className="text-[10px] text-gray-600">
              Número do CDF e Manifesto são preenchidos após a conclusão do serviço, na tela de detalhe da OS.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            value={observacoes}
            onChange={e => setObservacoes(e.target.value)}
            placeholder="Instruções especiais para a equipe de campo..."
            rows={3}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancelar</Button>
        <Button type="submit" loading={loading}>Criar Ordem de Serviço</Button>
      </div>
    </form>
  )
}
