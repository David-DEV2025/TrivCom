'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { CheckCircle, XCircle, Send, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  propostaId: string
  statusAtual: string
}

export default function PropostaStatusActions({ propostaId, statusAtual }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function mudarStatus(novoStatus: string) {
    setLoading(novoStatus)
    const supabase = createClient()
    await supabase
      .from('propostas')
      .update({ status: novoStatus, updated_at: new Date().toISOString() })
      .eq('id', propostaId)
    setLoading(null)
    router.refresh()
  }

  return (
    <div className="flex gap-2">
      {statusAtual === 'rascunho' && (
        <Button
          size="sm"
          variant="secondary"
          icon={<Send size={13} />}
          loading={loading === 'enviada'}
          onClick={() => mudarStatus('enviada')}
        >
          Enviar
        </Button>
      )}
      {(statusAtual === 'rascunho' || statusAtual === 'enviada') && (
        <>
          <Button
            size="sm"
            icon={<CheckCircle size={13} />}
            loading={loading === 'aprovada'}
            onClick={() => mudarStatus('aprovada')}
          >
            Aprovar
          </Button>
          <Button
            size="sm"
            variant="danger"
            icon={<XCircle size={13} />}
            loading={loading === 'reprovada'}
            onClick={() => mudarStatus('reprovada')}
          >
            Reprovar
          </Button>
        </>
      )}
    </div>
  )
}
