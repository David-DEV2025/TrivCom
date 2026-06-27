'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatDate, corStatusOS } from '@/lib/utils'
import { Badge, Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { Clock, AlertTriangle, Wrench, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { OrdemServico } from '@/types/database'

type OSComCliente = OrdemServico & { cliente?: { razao_social: string } }

interface Props {
  pendentes: OSComCliente[]
  emExecucao: OSComCliente[]
  concluidas: OSComCliente[]
}

const COLUNAS = [
  { key: 'pendente', label: 'Pendente', icon: Clock, cor: 'text-yellow-400', borda: 'border-yellow-900/50' },
  { key: 'em_execucao', label: 'Em Execução', icon: Wrench, cor: 'text-blue-400', borda: 'border-blue-900/50' },
  { key: 'concluida', label: 'Concluídas', icon: CheckCircle, cor: 'text-green-400', borda: 'border-green-900/50' },
]

function OSCard({ os, onMover }: { os: OSComCliente; onMover: (id: string, status: string) => void }) {
  const hoje = new Date()
  const agendada = os.data_agendada ? new Date(os.data_agendada) : null
  const atrasada = agendada && agendada < hoje && os.status !== 'concluida'

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2.5 hover:border-gray-700 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/operacoes/${os.id}`} className="group">
          <p className="text-xs font-mono text-gray-500 group-hover:text-green-400">{os.numero}</p>
          <p className="text-sm font-medium text-white mt-0.5 leading-tight group-hover:text-green-400">{os.titulo}</p>
        </Link>
        {atrasada && (
          <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
        )}
      </div>

      <p className="text-xs text-gray-500 truncate">{os.cliente?.razao_social}</p>

      {os.data_agendada && (
        <div className={`flex items-center gap-1.5 text-xs ${atrasada ? 'text-red-400' : 'text-gray-500'}`}>
          <Clock size={11} />
          {formatDate(os.data_agendada)}
        </div>
      )}

      {os.residuo_tipo && (
        <Badge className="bg-orange-950 text-orange-400 text-[10px]">
          {os.residuo_tipo}
        </Badge>
      )}

      {/* Ações de mover */}
      {os.status === 'pendente' && (
        <button
          onClick={() => onMover(os.id, 'em_execucao')}
          className="w-full text-xs text-blue-400 hover:text-blue-300 border border-blue-900/50 hover:border-blue-700
                     rounded-lg py-1.5 transition-colors mt-1"
        >
          → Iniciar Execução
        </button>
      )}
      {os.status === 'em_execucao' && (
        <button
          onClick={() => onMover(os.id, 'concluida')}
          className="w-full text-xs text-green-400 hover:text-green-300 border border-green-900/50 hover:border-green-700
                     rounded-lg py-1.5 transition-colors mt-1"
        >
          ✓ Concluir OS
        </button>
      )}
    </div>
  )
}

export default function OSKanban({ pendentes, emExecucao, concluidas }: Props) {
  const router = useRouter()
  const [movendo, setMovendo] = useState<string | null>(null)

  const mapaOrdens: Record<string, OSComCliente[]> = {
    pendente: pendentes,
    em_execucao: emExecucao,
    concluida: concluidas,
  }

  async function moverOS(id: string, novoStatus: string) {
    setMovendo(id)
    const supabase = createClient()
    await supabase
      .from('ordens_servico')
      .update({
        status: novoStatus,
        ...(novoStatus === 'em_execucao' ? { data_inicio: new Date().toISOString() } : {}),
        ...(novoStatus === 'concluida' ? { data_conclusao: new Date().toISOString() } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
    setMovendo(null)
    router.refresh()
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {COLUNAS.map(col => {
        const Icon = col.icon
        const items = mapaOrdens[col.key] ?? []
        return (
          <div key={col.key} className={`bg-gray-900/50 border ${col.borda} rounded-xl p-4`}>
            {/* Cabeçalho da coluna */}
            <div className="flex items-center gap-2 mb-4">
              <Icon size={15} className={col.cor} />
              <span className="text-sm font-semibold text-white">{col.label}</span>
              <span className="ml-auto bg-gray-800 text-gray-400 text-xs font-medium px-2 py-0.5 rounded-full">
                {items.length}
              </span>
            </div>

            {/* Cards */}
            <div className="space-y-3">
              {items.length === 0 && (
                <p className="text-center text-gray-700 text-xs py-8">Nenhuma OS</p>
              )}
              {items.map(os => (
                <OSCard
                  key={os.id}
                  os={os}
                  onMover={moverOS}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
