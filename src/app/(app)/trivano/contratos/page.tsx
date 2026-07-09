import { createClient } from '@/lib/supabase/server'
import { formatBRL, formatDate } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { FileText, Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'
export const dynamic = 'force-dynamic'
export default async function ContratosPage() {
  const supabase = createClient()
  const { data: contratos } = await supabase
    .from('trivano_contratos')
    .select('*, contratante:trivano_contratantes(razao_social, nome_fantasia)')
    .order('data_inicio', { ascending: false })

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Contratos</h1>
          <p className="text-gray-500 text-sm">Contratos TRIVANO × Grupo Perenyi</p></div>
        <Link href="/trivano/contratos/novo"><Button icon={<Plus size={15}/>}>Novo Contrato</Button></Link>
      </div>
      <Card>
        {(!contratos||contratos.length===0)
          ? <Empty icon={<FileText size={40}/>} title="Nenhum contrato cadastrado"/>
          : <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800">
                <th className="text-left px-5 py-3 text-xs text-gray-500 uppercase">Contratante</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase">Objeto</th>
                <th className="text-right px-4 py-3 text-xs text-gray-500 uppercase">Valor Fixo/Mês</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase">Início</th>
                <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3"/>
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {contratos.map((c:any)=>(
                  <tr key={c.id} className="hover:bg-gray-800/40">
                    <td className="px-5 py-3 text-white font-medium">{(c.contratante as any)?.nome_fantasia||'—'}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs max-w-xs truncate">{c.objeto}</td>
                    <td className="px-4 py-3 text-right font-mono text-white">{formatBRL(c.valor_fixo_mensal)}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(c.data_inicio)}</td>
                    <td className="px-4 py-3">
                      <Badge className={c.status==='ativo'?'text-green-400 bg-green-950':'text-gray-500 bg-gray-800'}>
                        {c.status==='ativo'?'Ativo':c.status==='encerrado'?'Encerrado':'Suspenso'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/trivano/contratos/${c.id}`} className="text-green-400 hover:text-green-300 text-xs flex items-center gap-1 justify-end">
                        Ver <ArrowRight size={12}/>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </Card>
    </div>
  )
}
