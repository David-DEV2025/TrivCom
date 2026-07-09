'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { CheckCircle } from 'lucide-react'
import { registrarPagamentoNFSe } from '@/actions/faturamento-trivano'

export default function RegistrarPagamentoButton({ nfseId }: { nfseId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(new Date().toISOString().slice(0, 10))

  async function handle() {
    if (!confirm(`Confirma o recebimento do pagamento em ${data}?`)) return
    setLoading(true)
    await registrarPagamentoNFSe(nfseId, data)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="flex items-center gap-3">
      <input
        type="date"
        value={data}
        onChange={e => setData(e.target.value)}
        className="bg-gray-800 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-green-500"
      />
      <Button icon={<CheckCircle size={14} />} loading={loading} onClick={handle}>
        Confirmar Pagamento Recebido
      </Button>
    </div>
  )
}
