'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatBRL } from '@/lib/utils'
import type { DREResultado } from '@/types/trivano'

interface Props {
  resultado: DREResultado
  titulo?: string
}

const CORES = ['#16a34a', '#dc2626', '#2563eb', '#d97706']

const LABELS = ['Lucro Líquido', 'Custos Diretos', 'Taxa Administrativa', 'Tributos']

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-white font-semibold text-sm">{item.name}</p>
      <p className="text-white font-mono mt-1">{formatBRL(item.value)}</p>
      <p className="text-gray-400 text-xs">{item.payload.pct}%</p>
    </div>
  )
}

const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, pct }: any) => {
  if (pct < 5) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {pct}%
    </text>
  )
}

export default function DREChart({ resultado, titulo }: Props) {
  const total = resultado.receita_total || 1

  const data = [
    { name: LABELS[0], value: Math.max(0, resultado.pizza.lucro_liquido), pct: Math.max(0, Math.round((resultado.pizza.lucro_liquido / total) * 100)) },
    { name: LABELS[1], value: resultado.pizza.custos_diretos, pct: Math.round((resultado.pizza.custos_diretos / total) * 100) },
    { name: LABELS[2], value: resultado.pizza.taxa_administrativa, pct: Math.round((resultado.pizza.taxa_administrativa / total) * 100) },
    { name: LABELS[3], value: resultado.pizza.tributos, pct: Math.round((resultado.pizza.tributos / total) * 100) },
  ].filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      {titulo && <h3 className="text-sm font-semibold text-white">{titulo}</h3>}

      {/* Gráfico pizza */}
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={110}
              innerRadius={55}
              dataKey="value"
              labelLine={false}
              label={<CustomLabel />}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={CORES[i % CORES.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => <span className="text-gray-300 text-xs">{value}</span>}
              iconType="circle"
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Tabela detalhada */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-500 px-1 pb-1 border-b border-gray-800">
          <span>Componente</span>
          <div className="flex gap-8">
            <span>Valor</span>
            <span className="w-12 text-right">%</span>
          </div>
        </div>

        {[
          { label: 'Receita Operacional', val: resultado.receita_operacional, cor: 'text-white' },
          { label: 'Receita Resíduos', val: resultado.receita_residuos, cor: 'text-white' },
          { label: '(-) Custos Diretos', val: -resultado.custo_direto_total, cor: 'text-red-400' },
          { label: '(-) Taxa Administrativa (10%)', val: -resultado.taxa_administrativa_val, cor: 'text-blue-400' },
          { label: '(-) Tributos (21,93%)', val: -resultado.tributos_val, cor: 'text-orange-400' },
          { label: '(+) Margem Resíduos', val: resultado.margem_residuos, cor: 'text-purple-400' },
        ].map(row => (
          <div key={row.label} className="flex justify-between items-center px-1 py-0.5">
            <span className="text-xs text-gray-400">{row.label}</span>
            <span className={`text-xs font-mono ${row.cor}`}>{formatBRL(Math.abs(row.val))}</span>
          </div>
        ))}

        <div className="flex justify-between items-center px-1 py-2 border-t-2 border-gray-700 mt-2">
          <span className="text-sm font-bold text-white">Lucro Líquido Real</span>
          <div className="text-right">
            <span className="text-lg font-bold font-mono text-green-400">{formatBRL(resultado.lucro_liquido_real)}</span>
            <span className="text-xs text-gray-500 ml-2">{resultado.margem_pct}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
