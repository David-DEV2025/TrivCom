import { createClient } from '@/lib/supabase/server'
import { formatDate, corStatusOS } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Empty } from '@/components/ui'
import { Wrench, Plus, AlertTriangle, Clock } from 'lucide-react'
import Link from 'next/link'
import OSKanban from '@/components/operacoes/OSKanban'

export const dynamic = 'force-dynamic'

export default async function OperacoesPage() {
  const supabase = createClient()

  const { data: ordens } = await supabase
    .from('ordens_servico')
    .select('*, cliente:clientes(razao_social)')
    .order('data_agendada', { ascending: true, nullsFirst: false })

  const pendentes = ordens?.filter(o => o.status === 'pendente') ?? []
  const emExecucao = ordens?.filter(o => o.status === 'em_execucao') ?? []
  const concluidas = ordens?.filter(o => o.status === 'concluida').slice(0, 10) ?? []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Ordens de Serviço</h1>
          <p className="text-gray-500 text-sm">{ordens?.length ?? 0} total · {pendentes.length + emExecucao.length} em aberto</p>
        </div>
        <Link href="/operacoes/nova">
          <Button icon={<Plus size={15} />}>Nova OS</Button>
        </Link>
      </div>

      {/* Kanban */}
      <OSKanban pendentes={pendentes} emExecucao={emExecucao} concluidas={concluidas} />
    </div>
  )
}
