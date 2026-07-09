import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui'
import { ArrowLeft, Mail, Phone, MapPin, Send } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
export const dynamic = 'force-dynamic'
export default async function PostoDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: posto } = await supabase
    .from('trivano_postos')
    .select('*, contratante:trivano_contratantes(razao_social, nome_fantasia)')
    .eq('id', params.id).single()
  if (!posto) notFound()
  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/trivano/postos"><Button variant="ghost" size="sm" icon={<ArrowLeft size={14} />}>Voltar</Button></Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white">{posto.nome_fantasia || posto.razao_social}</h1>
            <Badge className={posto.tipo === 'lead' ? 'bg-yellow-950 text-yellow-400' : 'bg-green-950 text-green-400'}>
              {posto.tipo === 'lead' ? 'Lead' : 'Cliente'}
            </Badge>
          </div>
          {posto.bandeira && <p className="text-gray-500 text-sm">{posto.bandeira}{posto.rede ? ` · ${posto.rede}` : ''}</p>}
        </div>
        {posto.tipo === 'lead' && posto.email_contato && (
          <Link href={`/trivano/mala-direta/nova?posto_id=${posto.id}`}>
            <Button size="sm" variant="secondary" icon={<Send size={13} />}>Enviar Mala Direta</Button>
          </Link>
        )}
      </div>
      <Card><CardContent className="pt-4 space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Contratante</span><span className="text-white">{(posto.contratante as any)?.nome_fantasia}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">CNPJ</span><span className="text-white font-mono">{posto.cnpj || '—'}</span></div>
        <div className="flex items-center gap-1 text-gray-400"><MapPin size={12} /><span>{posto.endereco ? `${posto.endereco}, ` : ''}{posto.municipio}/{posto.uf}</span></div>
        {posto.responsavel_nome && <div className="pt-2 border-t border-gray-800">
          <p className="text-white font-medium">{posto.responsavel_nome}</p>
          <p className="text-gray-500 text-xs">{posto.responsavel_cargo}</p>
          <div className="flex gap-3 mt-1">
            {posto.responsavel_tel && <span className="flex items-center gap-1 text-xs text-gray-500"><Phone size={10} />{posto.responsavel_tel}</span>}
            {posto.email_contato && <span className="flex items-center gap-1 text-xs text-gray-500"><Mail size={10} />{posto.email_contato}</span>}
          </div>
        </div>}
        {posto.observacoes && <p className="text-xs text-gray-500 pt-2 border-t border-gray-800">{posto.observacoes}</p>}
      </CardContent></Card>
    </div>
  )
}
