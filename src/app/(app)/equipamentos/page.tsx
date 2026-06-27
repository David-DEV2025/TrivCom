import { createClient } from '@/lib/supabase/server'
import { verificarVencimento, formatDate } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { Truck, Plus, AlertTriangle, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const CERTIFICACOES = [
  { key: 'cert_inmetro_validade', label: 'INMETRO' },
  { key: 'cert_antt_validade', label: 'ANTT' },
  { key: 'cert_ibama_validade', label: 'IBAMA' },
  { key: 'cert_cipp_validade', label: 'CIPP' },
] as const

export default async function EquipamentosPage() {
  const supabase = createClient()

  const { data: equipamentos } = await supabase
    .from('equipamentos')
    .select('*')
    .order('codigo')

  // Verificação é feita aqui, em runtime de requisição — nunca em nível de
  // módulo, para que "hoje" seja sempre o dia real e não uma data congelada
  // no momento do build/deploy do servidor.
  const comAlerta = equipamentos?.filter(eq =>
    CERTIFICACOES.some(c => {
      const data = (eq as any)[c.key] as string | null
      return data && verificarVencimento(data).nivel !== 'ok'
    })
  ) ?? []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Equipamentos</h1>
          <p className="text-gray-500 text-sm">{equipamentos?.length ?? 0} cadastrados</p>
        </div>
        <Link href="/equipamentos/novo">
          <Button icon={<Plus size={15} />}>Novo Equipamento</Button>
        </Link>
      </div>

      {comAlerta.length > 0 && (
        <Card className="border-red-900/50 bg-red-950/20">
          <div className="px-5 py-3 flex items-center gap-2">
            <AlertTriangle size={15} className="text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-300">
              <span className="font-semibold">{comAlerta.length}</span> equipamento(s) com certificação vencida ou a vencer em até 90 dias
            </p>
          </div>
        </Card>
      )}

      <Card>
        {(!equipamentos || equipamentos.length === 0) ? (
          <Empty
            icon={<Truck size={40} />}
            title="Nenhum equipamento cadastrado"
            description="Cadastre caminhões, carretas e isotanques da frota"
            action={
              <Link href="/equipamentos/novo">
                <Button icon={<Plus size={14} />} size="sm">Novo Equipamento</Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Descrição</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Placa</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Certificações</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {equipamentos.map(eq => (
                  <tr key={eq.id} className="hover:bg-gray-800/40 transition-colors">
                    <td className="px-5 py-3">
                      <Link href={`/equipamentos/${eq.id}`} className="font-mono text-white text-xs hover:text-green-400">
                        {eq.codigo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-300">{eq.descricao}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{eq.tipo}</td>
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{eq.placa ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {CERTIFICACOES.map(c => {
                          const data = (eq as any)[c.key] as string | null
                          if (!data) return null
                          const alerta = verificarVencimento(data)
                          const cor = alerta.nivel === 'critico' ? 'bg-red-950 text-red-400'
                            : alerta.nivel === 'atencao' ? 'bg-yellow-950 text-yellow-400'
                            : 'bg-green-950 text-green-400'
                          return (
                            <span key={c.key} title={`${c.label}: ${formatDate(data)}`}>
                              <Badge className={`${cor} text-[10px]`}>
                                {c.label}
                                {alerta.nivel !== 'ok' && <AlertTriangle size={9} className="ml-1 inline" />}
                              </Badge>
                            </span>
                          )
                        })}
                        {CERTIFICACOES.every(c => !(eq as any)[c.key]) && (
                          <span className="text-gray-700 text-xs">Sem certificações cadastradas</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={eq.ativo ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
                        {eq.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
