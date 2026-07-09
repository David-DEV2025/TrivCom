import { createClient } from '@/lib/supabase/server'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { Truck, Plus, ArrowRight, MapPin } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function PostosPage({ searchParams }: { searchParams: { tipo?: string } }) {
  const supabase = createClient()

  let query = supabase
    .from('trivano_postos')
    .select('*, contratante:trivano_contratantes(nome_fantasia)')
    .eq('ativo', true)
    .order('razao_social')

  if (searchParams.tipo) query = query.eq('tipo', searchParams.tipo)

  const { data: postos } = await query
  const leads = postos?.filter(p => p.tipo === 'lead').length ?? 0
  const clientes = postos?.filter(p => p.tipo === 'cliente').length ?? 0

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Postos de Combustível</h1>
          <p className="text-gray-500 text-sm">{leads} leads · {clientes} clientes</p>
        </div>
        <Link href="/trivano/postos/novo"><Button icon={<Plus size={15} />}>Novo Posto</Button></Link>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        {[
          { label: 'Todos', href: '/trivano/postos' },
          { label: 'Leads', href: '/trivano/postos?tipo=lead' },
          { label: 'Clientes', href: '/trivano/postos?tipo=cliente' },
        ].map(f => (
          <Link key={f.label} href={f.href}
            className="px-3 py-1 text-xs rounded-full border border-gray-700 text-gray-400 hover:border-green-600 hover:text-green-400 transition-colors">
            {f.label}
          </Link>
        ))}
      </div>

      <Card>
        {(!postos || postos.length === 0) ? (
          <Empty icon={<Truck size={40} />} title="Nenhum posto cadastrado"
            description="Cadastre postos de combustível como leads ou clientes"
            action={<Link href="/trivano/postos/novo"><Button size="sm" icon={<Plus size={14} />}>Novo Posto</Button></Link>} />
        ) : (
          <div className="divide-y divide-gray-800">
            {postos.map((p: any) => (
              <Link key={p.id} href={`/trivano/postos/${p.id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-800/40 transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-white">{p.nome_fantasia || p.razao_social}</p>
                    <Badge className={p.tipo === 'lead' ? 'bg-yellow-950 text-yellow-400 text-[10px]' : 'bg-green-950 text-green-400 text-[10px]'}>
                      {p.tipo === 'lead' ? 'Lead' : 'Cliente'}
                    </Badge>
                  </div>
                  {p.bandeira && <p className="text-xs text-gray-500">{p.bandeira}{p.rede ? ` · ${p.rede}` : ''}</p>}
                  <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                    <MapPin size={10} />{p.municipio}/{p.uf}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-xs text-gray-500">{(p.contratante as any)?.nome_fantasia}</p>
                  <ArrowRight size={14} className="text-gray-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
