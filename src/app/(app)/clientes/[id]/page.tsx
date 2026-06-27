import { createClient } from '@/lib/supabase/server'
import { formatCNPJ, formatCEP, formatBRL, formatDate, corStatusProposta, labelStatusProposta } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, Mail, Phone, FileText, Plus } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function ClienteDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: cliente }, { data: contatos }, { data: propostas }] = await Promise.all([
    supabase.from('clientes').select('*').eq('id', params.id).single(),
    supabase.from('contatos').select('*').eq('cliente_id', params.id).order('principal', { ascending: false }),
    supabase.from('propostas').select('id, numero, tipo, status, valor_total, data_emissao')
      .eq('cliente_id', params.id).order('created_at', { ascending: false }).limit(10),
  ])

  if (!cliente) notFound()

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-4">
        <Link href="/clientes">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">{cliente.razao_social}</h1>
            <Badge className={cliente.ativo ? 'text-green-400 bg-green-950' : 'text-gray-500 bg-gray-800'}>
              {cliente.ativo ? 'Ativo' : 'Inativo'}
            </Badge>
          </div>
          {cliente.nome_fantasia && <p className="text-gray-500 text-sm">{cliente.nome_fantasia}</p>}
        </div>
        <Link href={`/propostas/nova`}>
          <Button icon={<Plus size={14} />} size="sm">Nova Proposta</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Dados fiscais */}
        <Card>
          <CardHeader><CardTitle>Dados Fiscais</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">CNPJ</span><span className="text-white font-mono">{formatCNPJ(cliente.cnpj)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">I.E.</span><span className="text-white">{cliente.inscricao_estadual ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">I.M.</span><span className="text-white">{cliente.inscricao_municipal ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">CFOP LC-116</span><span className="text-white">{cliente.cfop_lc116 ?? '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">ISS</span>
              <Badge className={cliente.iss_retido ? 'text-orange-400 bg-orange-950' : 'text-gray-500 bg-gray-800'}>
                {cliente.iss_retido ? 'Retido' : 'Isento'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Endereço */}
        <Card>
          <CardHeader><CardTitle>Endereço</CardTitle></CardHeader>
          <CardContent className="text-sm text-gray-300 space-y-1">
            <p>{cliente.endereco_logradouro}, {cliente.endereco_numero} {cliente.endereco_complemento}</p>
            <p>{cliente.endereco_bairro}</p>
            <p>{cliente.endereco_municipio}/{cliente.endereco_uf}</p>
            <p className="text-gray-500">CEP {formatCEP(cliente.endereco_cep)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Contatos */}
      <Card>
        <CardHeader><CardTitle>Contatos</CardTitle></CardHeader>
        <CardContent>
          {contatos?.length === 0 ? (
            <p className="text-gray-600 text-sm">Nenhum contato cadastrado</p>
          ) : (
            <div className="space-y-3">
              {contatos?.map(c => (
                <div key={c.id} className="flex items-center justify-between border-b border-gray-800 pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-white text-sm font-medium">{c.nome} {c.principal && <Badge className="bg-green-950 text-green-400 ml-1 text-[10px]">Principal</Badge>}</p>
                    <p className="text-gray-500 text-xs">{c.cargo}</p>
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500">
                    {c.email && <span className="flex items-center gap-1"><Mail size={11} />{c.email}</span>}
                    {c.telefone && <span className="flex items-center gap-1"><Phone size={11} />{c.telefone}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Histórico de propostas */}
      <Card>
        <CardHeader><CardTitle>Histórico de Propostas</CardTitle></CardHeader>
        <CardContent className="p-0">
          {propostas?.length === 0 ? (
            <p className="text-gray-600 text-sm px-5 py-6">Nenhuma proposta para este cliente</p>
          ) : (
            <div className="divide-y divide-gray-800">
              {propostas?.map(p => (
                <Link key={p.id} href={`/propostas/${p.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-800/40">
                  <div className="flex items-center gap-2">
                    <FileText size={14} className="text-gray-600" />
                    <span className="text-sm text-white font-mono">{p.numero}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400">{formatBRL(p.valor_total)}</span>
                    <Badge className={corStatusProposta(p.status)}>{labelStatusProposta(p.status)}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {cliente.observacoes && (
        <Card>
          <CardHeader><CardTitle>Observações</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-300">{cliente.observacoes}</p></CardContent>
        </Card>
      )}
    </div>
  )
}
