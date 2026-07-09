'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { Send } from 'lucide-react'
import { dispararCampanha } from '@/actions/mala-direta'

export default function DispararCampanhaButton({ campanhaId }: { campanhaId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ enviados: number; erros: number } | null>(null)

  async function handle() {
    if (!confirm('Confirma o disparo da campanha? Os e-mails serão enviados agora.')) return
    setLoading(true)
    const res = await dispararCampanha(campanhaId)
    setLoading(false)
    if (res.data) setResult(res.data)
    router.refresh()
  }

  if (result) {
    return (
      <div className="text-xs text-green-400 bg-green-950 border border-green-800 rounded-lg px-3 py-2">
        ✅ {result.enviados} enviados · {result.erros} erros
      </div>
    )
  }

  return (
    <Button icon={<Send size={13} />} loading={loading} onClick={handle}>
      Disparar Campanha
    </Button>
  )
}
