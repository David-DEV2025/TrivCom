import { createClient } from '@/lib/supabase/server'
import { formatCNPJ, formatBRL } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { Users, Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'
export const dynamic = 'force-dynamic'
export default async function ContratantesPage() {
  const supabase = createClient()
  const { data: contratantes } = await supabase
    .from('trivano_contratantes').select('*').order('razao_social')
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Contratantes</h1>
          <p className="text-gray-500 text-sm">Perenyi e Ambicontrol — quem paga comissão à TRIVANO</p></div>
        <Link href="/trivano/contratantes/novo"><Button icon={<Plus size={15}/>}>Nova Contratante</Button></Link>
      </div>
      <Card>
        {(!contratantes||contratantes.length===0)
          ? <Empty icon={<Users size={40}/>} title="Nenhuma contratante cadastrada" action={<Link href="/trivano/contratantes/novo"><Button size="sm" icon={<Plus size={14}/>}>Nova Contratante</Button></Link>}/>
          : <div className="divide-y divide-gray-800">
            {contratantes.map((c:any)=>(
              <Link key={c.id} href={`/trivano/contratantes/${c.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-gray-800/40 transition-colors">
                <div>
                  <p className="font-semibold text-white">{c.razao_social}</p>
                  <p className="text-xs text-gray-500 font-mono">{formatCNPJ(c.cnpj)}</p>
                  <p className="text-xs text-gray-600 mt-1">{c.municipio}/{c.uf}</p>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <div>
                    <p className="text-xs text-gray-500">Comissão</p>
                    <Badge className={c.comissao_modo==='sem_comissao'?'bg-gray-800 text-gray-500':'bg-green-950 text-green-400'}>
                      {c.comissao_modo==='sem_comissao'?'Sem Comissão':`A:${c.comissao_ativos_pct}% I:${c.comissao_inativos_pct}% N:${c.comissao_novos_pct}%`}
                    </Badge>
                  </div>
                  <ArrowRight size={16} className="text-gray-600"/>
                </div>
              </Link>
            ))}
          </div>
        }
      </Card>
    </div>
  )
}
