import { createClient } from '@/lib/supabase/server'
import { formatCNPJ, formatDate } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { Users, Plus, Building2, Search } from 'lucide-react'
import Link from 'next/link'
import ClientesSearchFilter from '@/components/clientes/ClientesSearchFilter'

export const dynamic = 'force-dynamic'

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string }
}) {
  const supabase = createClient()

  let query = supabase
    .from('clientes')
    .select('id, razao_social, nome_fantasia, cnpj, endereco_municipio, endereco_uf, ativo, cfop_lc116, iss_retido, created_at')
    .order('razao_social', { ascending: true })

  if (searchParams.q) {
    query = query.ilike('razao_social', `%${searchParams.q}%`)
  }
  if (searchParams.status === 'ativo') {
    query = query.eq('ativo', true)
  } else if (searchParams.status === 'inativo') {
    query = query.eq('ativo', false)
  }

  const { data: clientes } = await query

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Clientes</h1>
          <p className="text-gray-500 text-sm">{clientes?.length ?? 0} registros</p>
        </div>
        <Link href="/clientes/novo">
          <Button icon={<Plus size={15} />}>Novo Cliente</Button>
        </Link>
      </div>

      {/* Filtros */}
      <ClientesSearchFilter />

      {/* Tabela */}
      <Card>
        {(!clientes || clientes.length === 0) ? (
          <Empty
            icon={<Users size={40} />}
            title="Nenhum cliente encontrado"
            description="Cadastre o primeiro cliente para começar"
            action={
              <Link href="/clientes/novo">
                <Button icon={<Plus size={14} />} size="sm">Novo Cliente</Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cliente</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">CNPJ</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Município</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">CFOP</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">ISS</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {clientes.map(c => (
                  <tr key={c.id} className="hover:bg-gray-800/40 transition-colors">
                    <td className="px-5 py-3">
                      <Link href={`/clientes/${c.id}`} className="group">
                        <p className="font-medium text-white group-hover:text-green-400 transition-colors">{c.razao_social}</p>
                        {c.nome_fantasia && (
                          <p className="text-xs text-gray-500">{c.nome_fantasia}</p>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{formatCNPJ(c.cnpj)}</td>
                    <td className="px-4 py-3 text-gray-400">{c.endereco_municipio}/{c.endereco_uf}</td>
                    <td className="px-4 py-3">
                      {c.cfop_lc116 ? (
                        <Badge className="bg-gray-800 text-gray-300">{c.cfop_lc116}</Badge>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={c.iss_retido ? 'text-orange-400 bg-orange-950' : 'text-gray-500 bg-gray-800'}>
                        {c.iss_retido ? 'Retido' : 'Isento'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={c.ativo ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
                        {c.ativo ? 'Ativo' : 'Inativo'}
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
