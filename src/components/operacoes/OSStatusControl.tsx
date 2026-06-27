'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { Play, CheckCircle, XCircle } from 'lucide-react'
import { atualizarStatusOS } from '@/actions/operacoes'

interface Props {
  osId: string
  statusAtual: string
}

export default function OSStatusControl({ osId, statusAtual }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function mudar(novoStatus: string) {
    setLoading(novoStatus)
    await atualizarStatusOS(osId, novoStatus)
    setLoading(null)
    router.refresh()
  }

  if (statusAtual === 'concluida' || statusAtual === 'cancelada') return null

  return (
    <div className="flex gap-2">
      {statusAtual === 'pendente' && (
        <Button size="sm" icon={<Play size={13} />} loading={loading === 'em_execucao'} onClick={() => mudar('em_execucao')}>
          Iniciar Execução
        </Button>
      )}
      {statusAtual === 'em_execucao' && (
        <Button size="sm" icon={<CheckCircle size={13} />} loading={loading === 'concluida'} onClick={() => mudar('concluida')}>
          Concluir OS
        </Button>
      )}
      <Button size="sm" variant="danger" icon={<XCircle size={13} />} loading={loading === 'cancelada'} onClick={() => mudar('cancelada')}>
        Cancelar
      </Button>
    </div>
  )
}
