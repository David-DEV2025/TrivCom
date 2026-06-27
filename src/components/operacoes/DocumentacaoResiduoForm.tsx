'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input, Button } from '@/components/ui'
import { registrarDocumentacaoResiduo } from '@/actions/operacoes'
import { Lock, Save } from 'lucide-react'

interface Props {
  osId: string
  numeroCdfAtual: string | null
  numeroManifestoAtual: string | null
  quantidadeAtual: number | null
  statusOS: string
}

/**
 * CDF (Certificado de Destinação Final) e Manifesto de Resíduos só existem
 * fisicamente após o material ser entregue ao destinatário — ou seja, depois
 * da OS concluída. Bloqueamos o preenchimento antes disso para evitar
 * registro de números de documentos que ainda não foram emitidos.
 */
export default function DocumentacaoResiduoForm({
  osId, numeroCdfAtual, numeroManifestoAtual, quantidadeAtual, statusOS,
}: Props) {
  const router = useRouter()
  const [cdf, setCdf] = useState(numeroCdfAtual ?? '')
  const [manifesto, setManifesto] = useState(numeroManifestoAtual ?? '')
  const [quantidade, setQuantidade] = useState(quantidadeAtual?.toString() ?? '')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const bloqueado = statusOS !== 'concluida'

  async function handleSalvar() {
    setErro(null)
    setLoading(true)

    const result = await registrarDocumentacaoResiduo(osId, {
      numero_cdf: cdf || null,
      numero_manifesto: manifesto || null,
      residuo_quantidade_ton: quantidade ? Number(quantidade) : null,
    })

    if (result.error) {
      setErro(result.error)
      setLoading(false)
      return
    }

    setLoading(false)
    router.refresh()
  }

  if (bloqueado) {
    return (
      <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-900 rounded-lg p-3 border border-gray-800">
        <Lock size={13} />
        Documentação de CDF/Manifesto liberada após a conclusão da OS
      </div>
    )
  }

  return (
    <div className="space-y-3 pt-3 border-t border-gray-800">
      <p className="text-xs text-gray-500">Registrar documentação ambiental pós-execução</p>
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-xs rounded-lg px-3 py-2">{erro}</div>}
      <div className="grid grid-cols-2 gap-3">
        <Input label="Nº CDF" value={cdf} onChange={e => setCdf(e.target.value)} placeholder="CDF-0001/2026" />
        <Input label="Nº Manifesto" value={manifesto} onChange={e => setManifesto(e.target.value)} placeholder="MTR-0001/2026" />
      </div>
      <Input
        label="Quantidade Final (ton)"
        type="number"
        step="0.001"
        value={quantidade}
        onChange={e => setQuantidade(e.target.value)}
        placeholder="Conforme ticket de pesagem"
      />
      <Button size="sm" icon={<Save size={13} />} loading={loading} onClick={handleSalvar}>
        Salvar Documentação
      </Button>
    </div>
  )
}
