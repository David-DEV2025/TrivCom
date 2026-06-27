import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate, labelStatusProposta, corStatusProposta } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui'
import ReceitaChart from '@/components/dashboard/ReceitaChart'
import ExportarCSVButton from '@/components/relatorios/ExportarCSVButton'

export const dynamic = 'force-dynamic'

async function getRelatorioData() {
  const supabase = createClient()
  const anoAtual = new Date().getFullYear()

  const [
    { data: todasPropostas },
    { data: todasOS },
    { data: equipamentos },
  ] = await Promise.all([
    supabase.from('propostas')
      .select('id, numero, tipo, status, valor_total, data_emissao, cliente:clientes(razao_social)')
      .order('data_emissao', { ascending: false }),
    supabase.from('ordens_servico')
      .select('id, numero, status, tipo_servico, data_agendada, data_conclusao, cliente:clientes(razao_social)')
      .order('created_at', { ascending: false }),
    supabase.from('equipamentos')
      .select('cert_inmetro_validade, cert_antt_validade, cert_ibama_validade, cert_cipp_validade')
      .eq('ativo', true),
  ])

  const propostas = todasPropostas ?? []

  // KPIs gerais
  const totalPropostas = propostas.length
  const aprovadas = propostas.filter(p => p.status === 'aprovada')
  const receitaTotal = aprovadas.reduce((acc, p) => acc + (p.valor_total ?? 0), 0)
  const ticketMedio = aprovadas.length > 0 ? receitaTotal / aprovadas.length : 0
  const taxaConversao = totalPropostas > 0 ? (aprovadas.length / totalPropostas) * 100 : 0

  // Receita por mês (ano corrente)
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const receitaPorMes = meses.map((mes, i) => ({
    mes,
    receita: aprovadas
      .filter(p => {
        const d = new Date(p.data_emissao)
        return d.getFullYear() === anoAtual && d.getMonth() === i
      })
      .reduce((acc, p) => acc + (p.valor_total ?? 0), 0),
  }))

  // Contagem por status
  const porStatus = ['rascunho', 'enviada', 'aprovada', 'reprovada', 'cancelada'].map(s => ({
    status: s,
    count: propostas.filter(p => p.status === s).length,
    valor: propostas.filter(p => p.status === s).reduce((a, p) => a + (p.valor_total ?? 0), 0),
  }))

  // OS concluídas no mês
  const osConcluidas = (todasOS ?? []).filter(o => o.status === 'concluida')

  return {
    receitaTotal, ticketMedio, taxaConversao, totalPropostas,
    receitaPorMes, porStatus, propostas, osConcluidas,
    anoAtual,
  }
}

export default async function RelatoriosPage() {
  const dados = await getRelatorioData()

  // Dados formatados para CSV — serializado server-side, sem informação sensível
  const csvPropostas = dados.propostas.map((p: any) => ({
    Numero: p.numero,
    Tipo: p.tipo,
    Cliente: p.cliente?.razao_social ?? '',
    Status: labelStatusProposta(p.status),
    Valor: p.valor_total,
    Emissao: formatDate(p.data_emissao),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Relatórios</h1>
          <p className="text-gray-500 text-sm">Análise comercial e operacional</p>
        </div>
        <ExportarCSVButton dados={csvPropostas} nomeArquivo="propostas-trivcom.csv" />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Receita Total (aprovadas)', valor: formatBRL(dados.receitaTotal), cor: 'text-green-400' },
          { label: 'Ticket Médio', valor: formatBRL(dados.ticketMedio), cor: 'text-blue-400' },
          { label: 'Taxa de Conversão', valor: `${dados.taxaConversao.toFixed(1)}%`, cor: 'text-purple-400' },
          { label: 'Total de Propostas', valor: String(dados.totalPropostas), cor: 'text-white' },
        ].map(k => (
          <Card key={k.label}>
            <CardContent className="py-4 px-5">
              <p className="text-xs text-gray-500 uppercase tracking-wide">{k.label}</p>
              <p className={`text-xl font-bold mt-1 ${k.cor}`}>{k.valor}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Gráfico de receita */}
      <Card>
        <CardHeader>
          <CardTitle>Receita Aprovada por Mês — {dados.anoAtual}</CardTitle>
        </CardHeader>
        <CardContent><ReceitaChart data={dados.receitaPorMes} /></CardContent>
      </Card>

      {/* Distribuição por status */}
      <Card>
        <CardHeader><CardTitle>Propostas por Status</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {dados.porStatus.map(s => {
              const pct = dados.totalPropostas > 0 ? (s.count / dados.totalPropostas) * 100 : 0
              return (
                <div key={s.status} className="flex items-center gap-3">
                  <Badge className={`${corStatusProposta(s.status)} w-24 justify-center flex-shrink-0`}>
                    {labelStatusProposta(s.status)}
                  </Badge>
                  <div className="flex-1 bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-green-600 h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 w-8 text-right">{s.count}</span>
                  <span className="text-xs text-gray-600 w-28 text-right">{formatBRL(s.valor)}</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Últimas OS concluídas */}
      <Card>
        <CardHeader><CardTitle>OS Concluídas</CardTitle></CardHeader>
        <div className="divide-y divide-gray-800">
          {dados.osConcluidas.length === 0 && (
            <p className="px-5 py-6 text-gray-600 text-sm text-center">Nenhuma OS concluída ainda</p>
          )}
          {dados.osConcluidas.slice(0, 10).map((os: any) => (
            <div key={os.id} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-mono text-white">{os.numero}</p>
                <p className="text-xs text-gray-500">{os.cliente?.razao_social}</p>
              </div>
              <p className="text-xs text-gray-500">{os.data_conclusao ? formatDate(os.data_conclusao.slice(0, 10)) : '—'}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

