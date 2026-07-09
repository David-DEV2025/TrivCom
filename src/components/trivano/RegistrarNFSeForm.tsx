'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { registrarNFSeEmitida } from '@/actions/faturamento-trivano'
import { Input, Button } from '@/components/ui'
import { FileText, ExternalLink } from 'lucide-react'

interface Props {
  nfseId: string
  statusAtual: string
}

/**
 * Formulário pós-emissão manual no Portal EmissorNacional (GovBr).
 * O fluxo é:
 *  1. Usuário cria rascunho aqui no TrivCom
 *  2. Acessa portal.nfse.gov.br e emite manualmente
 *  3. Volta aqui e registra o número e código de verificação
 *
 * O TrivCom não emite a NFS-e automaticamente porque o EmissorNacional
 * exige autenticação pessoal via GovBr (conta prata ou ouro) — sem API
 * pública disponível para MEI neste fluxo.
 */
export default function RegistrarNFSeForm({ nfseId, statusAtual }: Props) {
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [numero, setNumero] = useState('')
  const [codigo, setCodigo] = useState('')
  const [dataEmissao, setDataEmissao] = useState(new Date().toISOString().slice(0, 10))

  // Só pode registrar se ainda não emitida
  if (statusAtual === 'emitida') {
    return (
      <div className="flex items-center gap-2 text-xs text-green-400">
        <FileText size={13} />
        NFS-e já registrada como emitida
      </div>
    )
  }

  if (statusAtual === 'cancelada') return null

  if (!aberto) {
    return (
      <div className="flex gap-2">
        <a
          href="https://www.nfse.gov.br/EmissorNacional/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600 transition-colors"
        >
          <ExternalLink size={12} />
          Abrir EmissorNacional (GovBr)
        </a>
        <Button size="sm" variant="secondary" icon={<FileText size={13} />} onClick={() => setAberto(true)}>
          Registrar NFS-e Emitida
        </Button>
      </div>
    )
  }

  async function handleSalvar() {
    setErro(null)
    if (!numero.trim()) { setErro('Informe o número da NFS-e'); return }
    if (!codigo.trim()) { setErro('Informe o código de verificação'); return }
    if (!dataEmissao) { setErro('Informe a data de emissão'); return }
    setLoading(true)
    const result = await registrarNFSeEmitida(nfseId, {
      numero_nfse: numero,
      codigo_verificacao: codigo,
      data_emissao: dataEmissao,
    })
    if (result.error) { setErro(result.error); setLoading(false); return }
    setLoading(false)
    setAberto(false)
    router.refresh()
  }

  return (
    <div className="space-y-3 border border-green-900/50 rounded-xl p-4 bg-green-950/10">
      <p className="text-xs font-semibold text-green-400 uppercase tracking-wide">
        Registrar dados da NFS-e emitida no EmissorNacional
      </p>
      <p className="text-xs text-gray-500">
        Após emitir no portal GovBr, registre os dados abaixo para vincular ao rascunho.
      </p>
      {erro && (
        <div className="bg-red-950 border border-red-800 text-red-300 text-xs rounded-lg px-3 py-2">{erro}</div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Input
          label="Número da NFS-e *"
          value={numero}
          onChange={e => setNumero(e.target.value)}
          placeholder="Ex: 000042"
        />
        <Input
          label="Código de Verificação *"
          value={codigo}
          onChange={e => setCodigo(e.target.value)}
          placeholder="Ex: ABC123XY"
        />
        <Input
          label="Data de Emissão *"
          type="date"
          value={dataEmissao}
          onChange={e => setDataEmissao(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button size="sm" loading={loading} onClick={handleSalvar} icon={<FileText size={13} />}>
          Salvar e Marcar como Emitida
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setAberto(false)}>Cancelar</Button>
      </div>
    </div>
  )
}
