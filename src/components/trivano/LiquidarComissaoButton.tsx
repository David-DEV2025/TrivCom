'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { CheckCircle } from 'lucide-react'
import { liquidarComissao } from '@/actions/comissoes'

export default function LiquidarComissaoButton({ id }: { id: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  async function handle() {
    setLoading(true)
    await liquidarComissao(id, new Date().toISOString().slice(0, 10))
    setLoading(false)
    router.refresh()
  }
  return (
    <Button size="sm" variant="secondary" icon={<CheckCircle size={12} />} loading={loading} onClick={handle}>
      Liquidar
    </Button>
  )
}
