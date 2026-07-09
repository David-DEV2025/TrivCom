import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, Send, Mail, Eye, MousePointer, XCircle } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import DispararCampanhaButton from '@/components/trivano/DispararCampanhaButton'

export const dynamic = 'force-dynamic'

const STATUS_COR: Record<string, string> = {
  rascunho: 'bg-gray-800 text-gray-400',
  agendada: 'bg-blue-950 text-blue-400',
  enviando: 'bg-yellow-950 text-yellow-400',
  concluida: 'bg-green-950 text-green-400',
  cancelada: 'bg-red-950 text-red-400',
}

export default async function MalaDiretaDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: campanha }, { data: envios }] = await Promise.all([
    supabase.from('mala_direta_campanhas').select('*').eq('id', params.id).single(),
    supabase.from('mala_direta_envios')
      .select('id, email, nome, status, enviado_em, aberto_em, optout')
      .eq('campanha_id', params.id)
      .order('criado_em'),
  ])

  if (!campanha) notFound()

  const STATUS_ENVIO_COR: Record<string, string> = {
    pendente: 'bg-gray-800 text-gray-400',
    enviado: 'bg-blue-950 text-blue-400',
    aberto: 'bg-green-950 text-green-400',
    clicado: 'bg-purple-950 text-purple-400',
    erro: 'bg-red-950 text-red-400',
    optout: 'bg-orange-950 text-orange-400',
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/trivano/mala-direta">
          <Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">{campanha.titulo}</h1>
            <Badge className={STATUS_COR[campanha.status]}>{campanha.status}</Badge>
          </div>
          <p className="text-gray-500 text-sm">Assunto: {campanha.assunto_email}</p>
        </div>
        {(campanha.status === 'rascunho' || campanha.status === 'agendada') && (
          <DispararCampanhaButton campanhaId={campanha.id} />
        )}
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Destinatários', val: campanha.total_destinatarios, icon: Mail, cor: 'text-blue-400' },
          { label: 'Enviados', val: campanha.total_enviados, icon: Send, cor: 'text-green-400' },
          { label: 'Abertos', val: campanha.total_abertos, icon: Eye, cor: 'text-purple-400' },
          { label: 'Opt-out', val: campanha.total_optout, icon: XCircle, cor: 'text-orange-400' },
        ].map(m => {
          const Icon = m.icon
          return (
            <Card key={m.label}>
              <CardContent className="py-4 flex items-center gap-3">
                <Icon size={20} className={m.cor} />
                <div>
                  <p className="text-xs text-gray-500">{m.label}</p>
                  <p className="text-xl font-bold text-white">{m.val}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Taxa de abertura */}
      {campanha.total_enviados > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">Taxa de Abertura</span>
              <span className="text-sm font-bold text-white">
                {Math.round((campanha.total_abertos / campanha.total_enviados) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: `${Math.min(100, (campanha.total_abertos / campanha.total_enviados) * 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de envios */}
      <Card>
        <CardHeader><CardTitle>Destinatários ({envios?.length ?? 0})</CardTitle></CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-800">
              <th className="text-left px-5 py-3 text-xs text-gray-500 uppercase">Nome / E-mail</th>
              <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase">Enviado em</th>
              <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase">Aberto em</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-800">
              {(envios ?? []).map((e: any) => (
                <tr key={e.id} className="hover:bg-gray-800/30">
                  <td className="px-5 py-3">
                    <p className="text-white text-sm">{e.nome || '—'}</p>
                    <p className="text-gray-500 text-xs">{e.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={STATUS_ENVIO_COR[e.status] || 'bg-gray-800 text-gray-400'}>
                      {e.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {e.enviado_em ? formatDate(e.enviado_em.slice(0, 10)) : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {e.aberto_em ? formatDate(e.aberto_em.slice(0, 10)) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Preview do template */}
      <Card>
        <CardHeader><CardTitle>Preview do Template HTML</CardTitle></CardHeader>
        <CardContent>
          <div className="bg-white rounded-lg p-4 max-h-96 overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: campanha.template_html }} />
        </CardContent>
      </Card>
    </div>
  )
}
