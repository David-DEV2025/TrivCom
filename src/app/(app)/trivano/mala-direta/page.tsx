import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import { Card, Badge, Button, Empty } from '@/components/ui'
import { Mail, Plus, ArrowRight, Send } from 'lucide-react'
import Link from 'next/link'
export const dynamic = 'force-dynamic'

const STATUS_COR: Record<string, string> = {
  rascunho: 'bg-gray-800 text-gray-400',
  agendada: 'bg-blue-950 text-blue-400',
  enviando: 'bg-yellow-950 text-yellow-400',
  concluida: 'bg-green-950 text-green-400',
  cancelada: 'bg-red-950 text-red-400',
}

export default async function MalaDiretaPage() {
  const supabase = createClient()
  const { data: campanhas } = await supabase
    .from('mala_direta_campanhas').select('*').order('criado_em', { ascending: false })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-white">Mala Direta</h1>
          <p className="text-gray-500 text-sm">Campanhas de e-mail para leads via Resend</p></div>
        <Link href="/trivano/mala-direta/nova"><Button icon={<Plus size={15} />}>Nova Campanha</Button></Link>
      </div>

      <Card>
        {(!campanhas || campanhas.length === 0) ? (
          <Empty icon={<Mail size={40} />} title="Nenhuma campanha criada"
            description="Crie campanhas de e-mail para manter contato com os leads"
            action={<Link href="/trivano/mala-direta/nova"><Button size="sm" icon={<Plus size={14} />}>Nova Campanha</Button></Link>} />
        ) : (
          <div className="divide-y divide-gray-800">
            {campanhas.map((c: any) => (
              <Link key={c.id} href={`/trivano/mala-direta/${c.id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-800/40 transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-white">{c.titulo}</p>
                    <Badge className={STATUS_COR[c.status] || 'bg-gray-800 text-gray-400'}>
                      {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Assunto: {c.assunto_email}</p>
                  <div className="flex gap-4 mt-1 text-xs text-gray-600">
                    <span>📬 {c.total_destinatarios} dest.</span>
                    <span>✉️ {c.total_enviados} enviados</span>
                    <span>👁️ {c.total_abertos} abertos</span>
                    {c.total_optout > 0 && <span>🚫 {c.total_optout} opt-out</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-right">
                  <p className="text-xs text-gray-500">{c.enviada_em ? formatDate(c.enviada_em.slice(0, 10)) : formatDate(c.criado_em.slice(0, 10))}</p>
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
