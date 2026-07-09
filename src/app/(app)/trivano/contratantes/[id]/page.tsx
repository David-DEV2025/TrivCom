import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ContratanteForm from '@/components/trivano/ContratanteForm'
import { Button } from '@/components/ui'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
export const dynamic = 'force-dynamic'
export default async function EditarContratantePage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: contratante } = await supabase.from('trivano_contratantes').select('*').eq('id', params.id).single()
  if (!contratante) notFound()
  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/trivano/contratantes"><Button variant="ghost" size="sm" icon={<ArrowLeft size={14}/>}>Voltar</Button></Link>
        <div><h1 className="text-xl font-bold text-white">{contratante.nome_fantasia||contratante.razao_social}</h1>
          <p className="text-gray-500 text-sm">Editar dados da contratante</p></div>
      </div>
      <ContratanteForm contratante={contratante as any} />
    </div>
  )
}
