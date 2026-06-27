'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input, Button } from '@/components/ui'
import { atualizarEquipamento } from '@/actions/equipamentos'
import { RefreshCw } from 'lucide-react'

interface Props {
  equipamentoId: string
  certInmetro: string | null
  certAntt: string | null
  certIbama: string | null
  certCipp: string | null
}

export default function EquipamentoCertificacoesForm({ equipamentoId, certInmetro, certAntt, certIbama, certCipp }: Props) {
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [inmetro, setInmetro] = useState(certInmetro ?? '')
  const [antt, setAntt] = useState(certAntt ?? '')
  const [ibama, setIbama] = useState(certIbama ?? '')
  const [cipp, setCipp] = useState(certCipp ?? '')

  async function handleSalvar() {
    setErro(null)
    setLoading(true)
    const result = await atualizarEquipamento(equipamentoId, {
      cert_inmetro_validade: inmetro || null,
      cert_antt_validade: antt || null,
      cert_ibama_validade: ibama || null,
      cert_cipp_validade: cipp || null,
    })
    if (result.error) { setErro(result.error); setLoading(false); return }
    setLoading(false)
    setAberto(false)
    router.refresh()
  }

  if (!aberto) {
    return (
      <Button type="button" variant="secondary" size="sm" icon={<RefreshCw size={13} />} onClick={() => setAberto(true)}>
        Atualizar Validades
      </Button>
    )
  }

  return (
    <div className="space-y-3 border border-gray-700 rounded-xl p-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Atualizar validades</p>
      {erro && <div className="bg-red-950 border border-red-800 text-red-300 text-xs rounded-lg px-3 py-2">{erro}</div>}
      <div className="grid grid-cols-2 gap-3">
        <Input label="INMETRO / CIPP" type="date" value={inmetro} onChange={e => setInmetro(e.target.value)} />
        <Input label="ANTT" type="date" value={antt} onChange={e => setAntt(e.target.value)} />
        <Input label="IBAMA" type="date" value={ibama} onChange={e => setIbama(e.target.value)} />
        <Input label="CIPP" type="date" value={cipp} onChange={e => setCipp(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <Button size="sm" loading={loading} onClick={handleSalvar}>Salvar</Button>
        <Button size="sm" variant="ghost" onClick={() => setAberto(false)}>Cancelar</Button>
      </div>
    </div>
  )
}
