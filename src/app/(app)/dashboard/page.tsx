import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate, corStatusProposta, labelStatusProposta } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui'
import {
  Users, FileText, Wrench, TrendingUp,
  AlertTriangle, CheckCircle, Clock, ArrowRight
} from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getDashboardData() {
  const supabase = createClient()

  const [
    { count: totalClientes },
    { count: totalPropostas },
    { count: osAbertas },
    { data: propostasRecentes },
    { data: osRecentes },
    { data: metricas },
  ] = await Promise.all([
    supabase.from('clientes').select('*', { count: 'exact', head: true }).eq('ativo', true),
    supabase.from('propostas').select('*', { count: 'exact', head: true }),
    supabase.from('ordens_servico').select('*', { count: 'exact', head: true })
      .in('status', ['pendente', 'em_execucao']),
    supabase.from('propostas')
      .select('id, numero, tipo, status, valor_total, data_emissao, cliente:clientes(razao_social)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('ordens_servico')
      .select('id, numero, status, titulo, data_agendada, cliente:clientes(razao_social)')
      .in('status', ['pendente', 'em_execucao'])
      .order('data_agendada', { ascending: true })
      .limit(5),
    supabase.from('propostas')
      .select('valor_total, status')
      .gte('data_emissao', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10)),
  ])

  const receitaMes = metricas
    ?.filter(p => p.status === 'aprovada')
    .reduce((acc, p) => acc + (p.valor_total ?? 0), 0) ?? 0

  const propostasAprovadas = metricas?.filter(p => p.status === 'aprovada').length ?? 0
  const propostasMes = metricas?.length ?? 0

  return {
    totalClientes: totalClientes ?? 0,
    totalPropostas: totalPropostas ?? 0,
    osAbertas: osAbertas ?? 0,
    receitaMes,
    taxaConversao: propostasMes > 0 ? Math.round((propostasAprovadas / propostasMes) * 100) : 0,
    propostasRecentes: propostasRecentes ?? [],
    osRecentes: osRecentes ?? [],
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  const KPIS = [
    {
      label: 'Clientes Ativos',
      value: data.totalClientes,
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-950',
      href: '/clientes',
    },
    {
      label: 'Total de Propostas',
      value: data.totalPropostas,
      icon: FileText,
      color: 'text-purple-400',
      bg: 'bg-purple-950',
      href: '/propostas',
    },
    {
      label: 'OS em Aberto',
      value: data.osAbertas,
      icon: Wrench,
      color: 'text-yellow-400',
      bg: 'bg-yellow-950',
      href: '/operacoes',
    },
    {
      label: 'Receita do Mês',
      value: formatBRL(data.receitaMes),
      icon: TrendingUp,
      color: 'text-green-400',
      bg: 'bg-green-950',
      href: '/relatorios',
      isMonetary: true,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Visão geral operacional — {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map(kpi => {
          const Icon = kpi.icon
          return (
            <Link href={kpi.href} key={kpi.label}>
              <Card className="hover:border-gray-700 transition-colors cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{kpi.label}</p>
                      <p className={`text-2xl font-bold mt-1 ${kpi.isMonetary ? 'text-lg' : ''} text-white`}>
                        {kpi.value}
                      </p>
                    </div>
                    <div className={`${kpi.bg} p-2 rounded-lg`}>
                      <Icon size={18} className={kpi.color} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Taxa de conversão banner */}
      <Card className="border-green-900/50 bg-green-950/20">
        <CardContent className="py-3 px-5">
          <div className="flex items-center gap-3">
            <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
            <p className="text-sm text-gray-300">
              Taxa de conversão de propostas no mês:{' '}
              <span className="text-green-400 font-bold">{data.taxaConversao}%</span>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tabelas lado a lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Propostas Recentes */}
        <Card>
          <CardHeader>
            <CardTitle>Últimas Propostas</CardTitle>
            <Link href="/propostas" className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1">
              Ver todas <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <div className="divide-y divide-gray-800">
            {data.propostasRecentes.length === 0 && (
              <div className="px-5 py-8 text-center text-gray-600 text-sm">Nenhuma proposta ainda</div>
            )}
            {data.propostasRecentes.map((p: any) => (
              <Link key={p.id} href={`/propostas/${p.id}`}
                className="flex items-center gap-3 px-5 py-3 hover:bg-gray-800/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{p.numero}</p>
                  <p className="text-xs text-gray-500 truncate">{p.cliente?.razao_social}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-medium text-white">{formatBRL(p.valor_total)}</p>
                  <Badge className={corStatusProposta(p.status)}>
                    {labelStatusProposta(p.status)}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        {/* OS em Aberto */}
        <Card>
          <CardHeader>
            <CardTitle>OS em Aberto</CardTitle>
            <Link href="/operacoes" className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1">
              Ver kanban <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <div className="divide-y divide-gray-800">
            {data.osRecentes.length === 0 && (
              <div className="px-5 py-8 text-center text-gray-600 text-sm">Nenhuma OS em aberto</div>
            )}
            {data.osRecentes.map((os: any) => {
              const urgente = os.data_agendada && new Date(os.data_agendada) <= new Date()
              return (
                <Link key={os.id} href={`/operacoes/${os.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-gray-800/50 transition-colors">
                  <div className={`w-1.5 h-8 rounded-full flex-shrink-0 ${os.status === 'em_execucao' ? 'bg-blue-500' : 'bg-yellow-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{os.numero}</p>
                    <p className="text-xs text-gray-500 truncate">{os.titulo}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    {os.data_agendada && (
                      <div className={`flex items-center gap-1 text-xs ${urgente ? 'text-red-400' : 'text-gray-500'}`}>
                        {urgente && <AlertTriangle size={10} />}
                        <Clock size={10} />
                        {formatDate(os.data_agendada)}
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
